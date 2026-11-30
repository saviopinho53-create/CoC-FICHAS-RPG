/* ==========================================================================
   LÓGICA DO APLICATIVO — DOSSIÊ ARCANO (CoC 7ª EDIÇÃO)
   Arquitetura preparada para persistência local + futura integração Firebase
   ========================================================================== */

const App = {
  state: {
    investigators: [],
    currentId: null,
    campaigns: [],
    customMonsters: [],
    firebaseConfig: null
  },

  STORAGE_KEYS: {
    INVESTIGATORS: "coc7e_investigators_v2",
    CAMPAIGNS: "coc7e_campaigns_v2",
    MONSTERS: "coc7e_custom_monsters_v2",
    FIREBASE: "coc7e_firebase_config_v1"
  },

  init() {
    this.loadState();
    this.populateOccupationSelect();
    this.renderQuickRules();
    this.renderMythosBook();
    this.renderBestiary();
    this.renderInvestigatorList();
    this.renderCampaignList();
    this.updateHomeCounters();
  },

  loadState() {
    try {
      this.state.investigators = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.INVESTIGATORS)) || [];
      this.state.campaigns = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CAMPAIGNS)) || [];
      this.state.customMonsters = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.MONSTERS)) || [];
      this.state.firebaseConfig = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.FIREBASE)) || null;
    } catch (e) {
      console.error("Erro ao carregar dados locais:", e);
    }
  },

  saveState() {
    localStorage.setItem(this.STORAGE_KEYS.INVESTIGATORS, JSON.stringify(this.state.investigators));
    localStorage.setItem(this.STORAGE_KEYS.CAMPAIGNS, JSON.stringify(this.state.campaigns));
    localStorage.setItem(this.STORAGE_KEYS.MONSTERS, JSON.stringify(this.state.customMonsters));
    this.updateHomeCounters();
    // Hook futuro para sincronização com Firebase Firestore
    if (this.state.firebaseConfig && window.syncToFirebase) {
      window.syncToFirebase(this.state);
    }
  },

  updateHomeCounters() {
    document.getElementById("home-inv-count").textContent = `${this.state.investigators.length} ficha(s) salva(s)`;
    const totalMonsters = COC_DATA.bestiary.length + this.state.customMonsters.length;
    document.getElementById("home-bestiary-count").textContent = `${totalMonsters} ameaças catalogadas`;
    document.getElementById("home-camp-count").textContent = `${this.state.campaigns.length} campanha(s) ativa(s)`;
  },

  navigate(viewId) {
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    const target = document.getElementById(`view-${viewId}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === viewId || (viewId === "sheet" && btn.dataset.view === "investigators"));
    });

    if (viewId === "investigators") this.renderInvestigatorList();
    if (viewId === "bestiary") this.renderBestiary();
    if (viewId === "campaigns") this.renderCampaignList();
  },

  /* ==================== CÁLCULOS OFICIAIS CoC 7e ==================== */
  rollDice(count, sides) {
    let total = 0;
    for (let i = 0; i < count; i++) total += Math.floor(Math.random() * sides) + 1;
    return total;
  },

  half(val) {
    return Math.floor((Number(val) || 0) / 2);
  },

  fifth(val) {
    return Math.floor((Number(val) || 0) / 5);
  },

  calcDamageBonusAndBuild(forVal, tamVal) {
    const sum = (Number(forVal) || 0) + (Number(tamVal) || 0);
    if (sum <= 64) return { db: "-2", build: -2 };
    if (sum <= 84) return { db: "-1", build: -1 };
    if (sum <= 124) return { db: "Nenhum", build: 0 };
    if (sum <= 164) return { db: "+1D4", build: 1 };
    if (sum <= 204) return { db: "+1D6", build: 2 };
    if (sum <= 284) return { db: "+2D6", build: 3 };
    if (sum <= 364) return { db: "+3D6", build: 4 };
    if (sum <= 444) return { db: "+4D6", build: 5 };
    return { db: "+5D6", build: 6 };
  },

  calcMOV(forVal, desVal, tamVal, age) {
    let mov = 8;
    if (desVal < tamVal && forVal < tamVal) mov = 7;
    else if (forVal > tamVal && desVal > tamVal) mov = 9;

    const a = Number(age) || 25;
    if (a >= 80) mov -= 5;
    else if (a >= 70) mov -= 4;
    else if (a >= 60) mov -= 3;
    else if (a >= 50) mov -= 2;
    else if (a >= 40) mov -= 1;
    return Math.max(1, mov);
  },

  calcOccPointsMax(occId, attrs) {
    const occ = COC_DATA.occupations.find(o => o.id === occId) || COC_DATA.occupations[0];
    const { EDU, APA, DES, FOR, POD } = attrs;
    switch (occ.formula) {
      case "EDU*4": return EDU * 4;
      case "EDU*2 + APA*2": return EDU * 2 + APA * 2;
      case "EDU*2 + DES*2": return EDU * 2 + DES * 2;
      case "EDU*2 + max(APA,DES,FOR)*2": return EDU * 2 + Math.max(APA, DES, FOR) * 2;
      case "EDU*2 + max(POD,DES)*2": return EDU * 2 + Math.max(POD, DES) * 2;
      case "EDU*2 + max(DES,FOR)*2": return EDU * 2 + Math.max(DES, FOR) * 2;
      case "EDU*2 + max(APA,POD)*2": return EDU * 2 + Math.max(APA, POD) * 2;
      default: return EDU * 4;
    }
  },

  calcFinances(nc, era) {
    const val = Number(nc) || 0;
    if (era === "modern") {
      if (val <= 0) return { tier: "Pobretão", spending: "$10", cash: "$10", assets: "Nenhum" };
      if (val <= 9) return { tier: "Pobre", spending: "$40", cash: `$${val * 20}`, assets: `$${val * 200}` };
      if (val <= 49) return { tier: "Médio", spending: "$200", cash: `$${val * 40}`, assets: `$${(val * 1000).toLocaleString("pt-BR")}` };
      if (val <= 89) return { tier: "Abastado", spending: "$1.000", cash: `$${(val * 100).toLocaleString("pt-BR")}`, assets: `$${(val * 10000).toLocaleString("pt-BR")}` };
      if (val <= 98) return { tier: "Rico", spending: "$5.000", cash: `$${(val * 400).toLocaleString("pt-BR")}`, assets: `$${(val * 40000).toLocaleString("pt-BR")}` };
      return { tier: "Ricaço", spending: "$100.000", cash: "$1 milhão", assets: "$100 milhões+" };
    } else {
      if (val <= 0) return { tier: "Pobretão", spending: "$0,50", cash: "$0,50", assets: "Nenhum" };
      if (val <= 9) return { tier: "Pobre", spending: "$2", cash: `$${val * 1}`, assets: `$${val * 10}` };
      if (val <= 49) return { tier: "Médio", spending: "$10", cash: `$${val * 2}`, assets: `$${(val * 50).toLocaleString("pt-BR")}` };
      if (val <= 89) return { tier: "Abastado", spending: "$50", cash: `$${val * 5}`, assets: `$${(val * 500).toLocaleString("pt-BR")}` };
      if (val <= 98) return { tier: "Rico", spending: "$250", cash: `$${(val * 20).toLocaleString("pt-BR")}`, assets: `$${(val * 2000).toLocaleString("pt-BR")}` };
      return { tier: "Ricaço", spending: "$5.000", cash: "$50.000", assets: "$5M+" };
    }
  },

  /* ==================== GERENCIAMENTO DE FICHAS ==================== */
  populateOccupationSelect() {
    const sel = document.getElementById("f-occupation");
    sel.innerHTML = COC_DATA.occupations.map(o => `<option value="${o.id}">${o.name}</option>`).join("");
  },

  createInvestigator(randomized = false) {
    const attrs = randomized ? {
      FOR: this.rollDice(3, 6) * 5,
      CON: this.rollDice(3, 6) * 5,
      TAM: (this.rollDice(2, 6) + 6) * 5,
      DES: this.rollDice(3, 6) * 5,
      APA: this.rollDice(3, 6) * 5,
      INT: (this.rollDice(2, 6) + 6) * 5,
      POD: this.rollDice(3, 6) * 5,
      EDU: (this.rollDice(2, 6) + 6) * 5
    } : { FOR: 50, CON: 50, TAM: 50, DES: 50, APA: 50, INT: 50, POD: 50, EDU: 60 };

    const luck = randomized ? this.rollDice(3, 6) * 5 : 50;
    const hpMax = Math.floor((attrs.CON + attrs.TAM) / 10);
    const mpMax = this.fifth(attrs.POD);
    const sanStart = attrs.POD;
    const mov = this.calcMOV(attrs.FOR, attrs.DES, attrs.TAM, 28);

    const skills = {};
    COC_DATA.baseSkills.forEach(s => {
      let baseVal = s.base;
      if (baseVal === "HALF_DES") baseVal = this.half(attrs.DES);
      if (baseVal === "EDU") baseVal = attrs.EDU;
      skills[s.name] = { value: baseVal, base: baseVal, checked: false };
    });

    const newInv = {
      id: "inv_" + Date.now(),
      era: "1920",
      name: randomized ? "Investigador Gerado" : "Novo Investigador",
      player: "",
      occupationId: "detetive",
      age: 28,
      gender: "",
      residence: "Arkham, MA",
      birthplace: "",
      attrs,
      hpCurrent: hpMax,
      sanCurrent: sanStart,
      mpCurrent: mpMax,
      luck,
      mov,
      majorWound: false,
      unconscious: false,
      dying: false,
      tempInsane: false,
      indefInsane: false,
      skills,
      weapons: [
        { name: "Desarmado", skill: "Lutar (Briga)", damage: "1D3+DX", range: "Toque", attacks: "1", ammo: "—", malf: "—" }
      ],
      spells: [],
      tomes: [],
      backstory: {
        personalDesc: "",
        ideology: "",
        significantPeople: "",
        meaningfulLocations: "",
        treasuredPossessions: "",
        traits: "",
        injuriesScars: "",
        phobiasManias: ""
      },
      keyConnection: "significantPeople",
      equipment: "",
      notes: ""
    };

    this.state.investigators.unshift(newInv);
    this.saveState();
    this.openSheet(newInv.id);
  },

  deleteInvestigator(id, event) {
    if (event) event.stopPropagation();
    if (!confirm("Tem certeza que deseja excluir esta ficha permanentemente?")) return;
    this.state.investigators = this.state.investigators.filter(i => i.id !== id);
    this.saveState();
    this.renderInvestigatorList();
  },

  renderInvestigatorList() {
    const container = document.getElementById("investigator-list");
    if (!this.state.investigators.length) {
      container.innerHTML = `<div class="empty-state"><h3>Nenhum Investigador Arquivado</h3><p>Clique em <strong>+ Nova Ficha em Branco</strong> ou <strong>Gerar Aleatório</strong> para começar.</p></div>`;
      return;
    }

    container.innerHTML = this.state.investigators.map(inv => {
      const occ = COC_DATA.occupations.find(o => o.id === inv.occupationId);
      const hpMax = Math.floor((inv.attrs.CON + inv.attrs.TAM) / 10);
      return `
        <article class="dossier-card">
          <div>
            <small class="monster-cat">${inv.era === "modern" ? "Era Moderna" : "Anos 1920"} • ${occ ? occ.name : "Sem Ocupação"}</small>
            <h3>${this.escapeHtml(inv.name || "Sem Nome")}</h3>
            <p class="hint">Jogador: ${this.escapeHtml(inv.player || "—")} | Idade: ${inv.age}</p>
            <p style="margin-top:0.5rem; font-size:0.9rem;">
              <strong>PV:</strong> ${inv.hpCurrent}/${hpMax} &bull;
              <strong>SAN:</strong> ${inv.sanCurrent} &bull;
              <strong>PM:</strong> ${inv.mpCurrent} &bull;
              <strong>Sorte:</strong> ${inv.luck}
            </p>
          </div>
          <div class="btn-group">
            <button class="btn btn-sm btn-primary" onclick="App.openSheet('${inv.id}')">Abrir Dossiê</button>
            <button class="btn btn-sm btn-danger" onclick="App.deleteInvestigator('${inv.id}', event)">Excluir</button>
          </div>
        </article>
      `;
    }).join("");
  },

  getCurrentInvestigator() {
    return this.state.investigators.find(i => i.id === this.state.currentId);
  },

  openSheet(id) {
    this.state.currentId = id;
    const inv = this.getCurrentInvestigator();
    if (!inv) return;

    document.getElementById("sheet-era").value = inv.era || "1920";
    document.getElementById("f-name").value = inv.name || "";
    document.getElementById("f-player").value = inv.player || "";
    document.getElementById("f-occupation").value = inv.occupationId || "detetive";
    document.getElementById("f-age").value = inv.age || 28;
    document.getElementById("f-gender").value = inv.gender || "";
    document.getElementById("f-residence").value = inv.residence || "";
    document.getElementById("f-birthplace").value = inv.birthplace || "";
    document.getElementById("f-equipment").value = inv.equipment || "";
    document.getElementById("f-notes").value = inv.notes || "";

    document.getElementById("f-major-wound").checked = !!inv.majorWound;
    document.getElementById("f-unconscious").checked = !!inv.unconscious;
    document.getElementById("f-dying").checked = !!inv.dying;
    document.getElementById("f-temp-insane").checked = !!inv.tempInsane;
    document.getElementById("f-indef-insane").checked = !!inv.indefInsane;

    this.renderAttributes();
    this.recalcDerived();
    this.renderSkills();
    this.renderWeapons();
    this.renderSheetMagic();
    this.renderBackstory();
    this.navigate("sheet");
  },

  switchSheetTab(tabId) {
    document.querySelectorAll(".stab").forEach(b => b.classList.toggle("active", b.dataset.stab === tabId));
    document.querySelectorAll(".stab-content").forEach(c => c.classList.toggle("active", c.id === `stab-${tabId}`));
  },

  updateSheetField(field, value) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv[field] = value;
    if (field === "age") inv.mov = this.calcMOV(inv.attrs.FOR, inv.attrs.DES, inv.attrs.TAM, inv.age);
    this.recalcDerived();
    this.saveState();
  },

  changeOccupation(occId) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.occupationId = occId;
    this.renderSkills();
    this.saveState();
  },

  renderAttributes() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const labels = {
      FOR: "Força", CON: "Constituição", TAM: "Tamanho", DES: "Destreza",
      APA: "Aparência", INT: "Inteligência", POD: "Poder", EDU: "Educação"
    };
    const grid = document.getElementById("attributes-grid");
    grid.innerHTML = Object.keys(labels).map(key => {
      const val = inv.attrs[key];
      return `
        <div class="attr-box">
          <label>${key} <small>(${labels[key]})</small></label>
          <input type="number" min="0" max="200" value="${val}" oninput="App.updateAttribute('${key}', parseInt(this.value)||0)">
          <div class="attr-fractions">
            <span>½: <strong>${this.half(val)}</strong></span>
            <span>⅕: <strong>${this.fifth(val)}</strong></span>
          </div>
        </div>
      `;
    }).join("");
  },

  updateAttribute(key, value) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.attrs[key] = value;
    if (key === "DES" && inv.skills["Esquivar"]) {
      const newBase = this.half(value);
      if (inv.skills["Esquivar"].value === inv.skills["Esquivar"].base) {
        inv.skills["Esquivar"].value = newBase;
      }
      inv.skills["Esquivar"].base = newBase;
    }
    if (key === "EDU" && inv.skills["Língua (Nativa)"]) {
      if (inv.skills["Língua (Nativa)"].value === inv.skills["Língua (Nativa)"].base) {
        inv.skills["Língua (Nativa)"].value = value;
      }
      inv.skills["Língua (Nativa)"].base = value;
    }
    inv.mov = this.calcMOV(inv.attrs.FOR, inv.attrs.DES, inv.attrs.TAM, inv.age);
    this.renderAttributes();
    this.recalcDerived();
    this.renderSkills();
    this.saveState();
  },

  recalcDerived() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const hpMax = Math.floor((inv.attrs.CON + inv.attrs.TAM) / 10);
    const mpMax = this.fifth(inv.attrs.POD);
    const mythosVal = inv.skills["Mythos de Cthulhu"] ? inv.skills["Mythos de Cthulhu"].value : 0;
    const sanMax = Math.max(0, 99 - mythosVal);

    document.getElementById("f-hp-max").value = hpMax;
    document.getElementById("f-hp-cur").value = inv.hpCurrent;
    document.getElementById("f-san-start").value = inv.attrs.POD;
    document.getElementById("f-san-max").value = sanMax;
    document.getElementById("f-san-cur").value = inv.sanCurrent;
    document.getElementById("f-mp-max").value = mpMax;
    document.getElementById("f-mp-cur").value = inv.mpCurrent;
    document.getElementById("f-luck").value = inv.luck;
    document.getElementById("f-mov").value = inv.mov;

    const { db, build } = this.calcDamageBonusAndBuild(inv.attrs.FOR, inv.attrs.TAM);
    document.getElementById("c-db").textContent = db;
    document.getElementById("c-build").textContent = build;
    document.getElementById("c-dodge").textContent = `${inv.skills["Esquivar"] ? inv.skills["Esquivar"].value : this.half(inv.attrs.DES)}%`;
    document.getElementById("c-brawl").textContent = `${inv.skills["Lutar (Briga)"] ? inv.skills["Lutar (Briga)"].value : 25}%`;

    const nc = inv.skills["Nível de Crédito"] ? inv.skills["Nível de Crédito"].value : 0;
    const fin = this.calcFinances(nc, inv.era);
    document.getElementById("fin-tier").textContent = fin.tier;
    document.getElementById("fin-spending").textContent = fin.spending;
    document.getElementById("fin-cash").textContent = fin.cash;
    document.getElementById("fin-assets").textContent = fin.assets;
  },

  /* ==================== PERÍCIAS ==================== */
  renderSkills() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;

    const occ = COC_DATA.occupations.find(o => o.id === inv.occupationId) || COC_DATA.occupations[0];
    document.getElementById("occ-name-display").textContent = occ.name;
    document.getElementById("occ-skills-hint").textContent = `Perícias Ocupacionais: ${occ.skills.join(", ")} + Nível de Crédito (${occ.credit[0]}–${occ.credit[1]}%)`;
    document.getElementById("nc-range-hint").textContent = `${occ.credit[0]}–${occ.credit[1]}%`;

    const occMax = this.calcOccPointsMax(inv.occupationId, inv.attrs);
    const intMax = inv.attrs.INT * 2;
    document.getElementById("pts-occ-max").textContent = occMax;
    document.getElementById("pts-int-max").textContent = intMax;

    let occUsed = 0;
    let intUsed = 0;
    Object.keys(inv.skills).forEach(name => {
      const sk = inv.skills[name];
      const delta = Math.max(0, sk.value - sk.base);
      if (occ.skills.includes(name) || name === "Nível de Crédito") occUsed += delta;
      else intUsed += delta;
    });
    document.getElementById("pts-occ-used").textContent = occUsed;
    document.getElementById("pts-int-used").textContent = intUsed;

    const search = (document.getElementById("skill-search").value || "").toLowerCase();
    const onlyOcc = document.getElementById("skill-only-occ").checked;
    const onlyMod = document.getElementById("skill-only-modified").checked;

    const names = Object.keys(inv.skills).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const grid = document.getElementById("skills-grid");

    grid.innerHTML = names.filter(name => {
      const isOcc = occ.skills.includes(name) || name === "Nível de Crédito";
      if (onlyOcc && !isOcc) return false;
      if (onlyMod && inv.skills[name].value <= inv.skills[name].base) return false;
      if (search && !name.toLowerCase().includes(search)) return false;
      return true;
    }).map(name => {
      const sk = inv.skills[name];
      const isOcc = occ.skills.includes(name) || name === "Nível de Crédito";
      const meta = COC_DATA.baseSkills.find(b => b.name === name);
      const canCheck = !meta || !meta.noDev;
      return `
        <div class="skill-row ${isOcc ? "occ-skill" : ""}">
          <div class="skill-name-wrap">
            ${canCheck ? `<input type="checkbox" title="Marcar para Fase de Desenvolvimento" ${sk.checked ? "checked" : ""} onchange="App.toggleSkillCheck('${this.escapeAttr(name)}', this.checked)">` : `<span style="width:13px"></span>`}
            <span title="${this.escapeAttr(name)} (${sk.base}%)">${this.escapeHtml(name)} <small class="hint">(${sk.base}%)</small></span>
          </div>
          <div class="skill-vals">
            <input type="number" min="0" max="99" value="${sk.value}" oninput="App.updateSkillValue('${this.escapeAttr(name)}', parseInt(this.value)||0)">
            <span class="skill-frac">${this.half(sk.value)}/${this.fifth(sk.value)}</span>
          </div>
        </div>
      `;
    }).join("");
  },

  updateSkillValue(name, val) {
    const inv = this.getCurrentInvestigator();
    if (!inv || !inv.skills[name]) return;
    inv.skills[name].value = val;
    this.recalcDerived();
    this.renderSkills();
    this.saveState();
  },

  toggleSkillCheck(name, checked) {
    const inv = this.getCurrentInvestigator();
    if (!inv || !inv.skills[name]) return;
    inv.skills[name].checked = checked;
    this.saveState();
  },

  addCustomSkill() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const name = prompt("Nome da nova especialização (ex: Ciência (Arqueologia Subaquática), Língua (Latim)):");
    if (!name || !name.trim()) return;
    const base = parseInt(prompt("Chance básica inicial (%):", "1"), 10) || 1;
    inv.skills[name.trim()] = { value: base, base, checked: false };
    this.renderSkills();
    this.saveState();
  },

  /* ==================== ARMAS & COMBATE ==================== */
  renderWeapons() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const wrap = document.getElementById("weapons-list");
    wrap.innerHTML = `
      <table class="weapons-table">
        <thead>
          <tr>
            <th>Arma</th>
            <th>Perícia</th>
            <th>Regular / ½ / ⅕</th>
            <th>Dano</th>
            <th>Alcance</th>
            <th>Atq/Rod</th>
            <th>Munição</th>
            <th>Defeito</th>
            <th class="no-print"></th>
          </tr>
        </thead>
        <tbody>
          ${inv.weapons.map((w, idx) => {
            const skVal = inv.skills[w.skill] ? inv.skills[w.skill].value : 25;
            return `
              <tr>
                <td><input type="text" value="${this.escapeAttr(w.name)}" oninput="App.updateWeapon(${idx}, 'name', this.value)"></td>
                <td><input type="text" value="${this.escapeAttr(w.skill)}" oninput="App.updateWeapon(${idx}, 'skill', this.value)"></td>
                <td><strong>${skVal}%</strong> (${this.half(skVal)}/${this.fifth(skVal)})</td>
                <td><input type="text" style="width:85px" value="${this.escapeAttr(w.damage)}" oninput="App.updateWeapon(${idx}, 'damage', this.value)"></td>
                <td><input type="text" style="width:75px" value="${this.escapeAttr(w.range)}" oninput="App.updateWeapon(${idx}, 'range', this.value)"></td>
                <td><input type="text" style="width:55px" value="${this.escapeAttr(w.attacks)}" oninput="App.updateWeapon(${idx}, 'attacks', this.value)"></td>
                <td><input type="text" style="width:65px" value="${this.escapeAttr(w.ammo)}" oninput="App.updateWeapon(${idx}, 'ammo', this.value)"></td>
                <td><input type="text" style="width:55px" value="${this.escapeAttr(w.malf)}" oninput="App.updateWeapon(${idx}, 'malf', this.value)"></td>
                <td class="no-print"><button class="btn btn-sm btn-danger" onclick="App.removeWeapon(${idx})">&times;</button></td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    `;
  },

  addWeapon() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.weapons.push({ name: "Revólver .38", skill: "Armas de Fogo (Pistolas)", damage: "1D10", range: "15m", attacks: "1 (3)", ammo: "6", malf: "100" });
    this.renderWeapons();
    this.saveState();
  },

  updateWeapon(idx, key, val) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.weapons[idx][key] = val;
    this.renderWeapons();
    this.saveState();
  },

  removeWeapon(idx) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.weapons.splice(idx, 1);
    this.renderWeapons();
    this.saveState();
  },

  /* ==================== GRIMÓRIO & TOMOS NA FICHA ==================== */
  renderSheetMagic() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.spells = inv.spells || [];
    inv.tomes = inv.tomes || [];

    const spellsDiv = document.getElementById("sheet-spells-list");
    spellsDiv.innerHTML = inv.spells.length ? inv.spells.map((sp, idx) => `
      <div class="mythos-card">
        <div style="display:flex; justify-content:space-between; align-items:start;">
          <h4>${this.escapeHtml(sp.name)}</h4>
          <button class="btn btn-sm btn-danger no-print" onclick="App.removeSheetSpell(${idx})">&times;</button>
        </div>
        <p class="monster-cat">Custo: ${this.escapeHtml(sp.cost)} • Tempo: ${this.escapeHtml(sp.time)}</p>
        <p style="font-size:0.9rem; margin-top:0.35rem;">${this.escapeHtml(sp.desc)}</p>
      </div>
    `).join("") : `<div class="empty-state"><p>Nenhum feitiço ou ritual aprendido ainda.</p></div>`;

    const tomesDiv = document.getElementById("sheet-tomes-list");
    tomesDiv.innerHTML = inv.tomes.length ? inv.tomes.map((tm, idx) => `
      <div class="mythos-card">
        <div style="display:flex; justify-content:space-between; align-items:start;">
          <h4>${this.escapeHtml(tm.name)}</h4>
          <button class="btn btn-sm btn-danger no-print" onclick="App.removeSheetTome(${idx})">&times;</button>
        </div>
        <p style="font-size:0.9rem; margin-top:0.35rem;">${this.escapeHtml(tm.notes)}</p>
      </div>
    `).join("") : `<div class="empty-state"><p>Nenhum tomo arcano ou artefato registrado na ficha.</p></div>`;
  },

  openSpellPicker() {
    const html = `
      <p class="hint" style="margin-bottom:0.75rem;">Selecione um feitiço do Livro dos Mythos para adicionar à ficha do investigador:</p>
      <div style="display:flex; flex-direction:column; gap:0.5rem;">
        ${COC_DATA.mythosBook.spells.map((sp, i) => `
          <div class="skill-row">
            <div>
              <strong>${this.escapeHtml(sp.name)}</strong> <small class="hint">(${this.escapeHtml(sp.cost)})</small>
              <div style="font-size:0.84rem;">${this.escapeHtml(sp.desc)}</div>
            </div>
            <button class="btn btn-sm btn-primary" onclick="App.importSpellToSheet(${i})">Adicionar</button>
          </div>
        `).join("")}
      </div>
    `;
    this.openModal("Grimório do Livro do Guardião", html);
  },

  importSpellToSheet(spellIdx) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.spells = inv.spells || [];
    inv.spells.push({ ...COC_DATA.mythosBook.spells[spellIdx] });
    this.renderSheetMagic();
    this.saveState();
    this.closeModal();
  },

  addCustomSpell() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const name = prompt("Nome do Feitiço ou Ritual:");
    if (!name) return;
    const cost = prompt("Custo (PM e Perda de SAN):", "4 PM, 1D4 SAN") || "—";
    const time = prompt("Tempo de Conjuração:", "Instantâneo") || "—";
    const desc = prompt("Efeito e mecânica:") || "";
    inv.spells = inv.spells || [];
    inv.spells.push({ name, cost, time, desc });
    this.renderSheetMagic();
    this.saveState();
  },

  removeSheetSpell(idx) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.spells.splice(idx, 1);
    this.renderSheetMagic();
    this.saveState();
  },

  addSheetTome() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const name = prompt("Título do Tomo ou Artefato:");
    if (!name) return;
    const notes = prompt("Progresso de leitura, ganho de Mythos ou propriedades:") || "";
    inv.tomes = inv.tomes || [];
    inv.tomes.push({ name, notes });
    this.renderSheetMagic();
    this.saveState();
  },

  removeSheetTome(idx) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.tomes.splice(idx, 1);
    this.renderSheetMagic();
    this.saveState();
  },

  /* ==================== ANTECEDENTES ==================== */
  renderBackstory() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const fields = [
      { key: "personalDesc", label: "Descrição Pessoal", canKey: true },
      { key: "ideology", label: "Ideologia / Crenças", canKey: true },
      { key: "significantPeople", label: "Pessoas Significativas", canKey: true },
      { key: "meaningfulLocations", label: "Locais Importantes", canKey: true },
      { key: "treasuredPossessions", label: "Pertences Queridos", canKey: true },
      { key: "traits", label: "Características", canKey: true },
      { key: "injuriesScars", label: "Ferimentos & Cicatrizes", canKey: false },
      { key: "phobiasManias", label: "Fobias & Manias", canKey: false }
    ];

    document.getElementById("backstory-grid").innerHTML = fields.map(f => {
      const isKey = f.canKey && inv.keyConnection === f.key;
      return `
        <div class="backstory-item ${isKey ? "key-connection" : ""}">
          <div class="backstory-head">
            <label>${f.label}</label>
            ${f.canKey ? `<button class="star-btn ${isKey ? "active" : ""}" title="Definir como Conexão-Chave" onclick="App.setKeyConnection('${f.key}')">★</button>` : ""}
          </div>
          <textarea rows="3" oninput="App.updateBackstory('${f.key}', this.value)">${this.escapeHtml(inv.backstory[f.key] || "")}</textarea>
        </div>
      `;
    }).join("");
  },

  updateBackstory(key, val) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.backstory[key] = val;
    this.saveState();
  },

  setKeyConnection(key) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.keyConnection = key;
    this.renderBackstory();
    this.saveState();
  },

  /* ==================== MODIFICADORES DE IDADE & DESENVOLVIMENTO ==================== */
  openAgeModal() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const html = `
      <p>Idade atual: <strong>${inv.age} anos</strong>. Segundo o Capítulo 3 (pág. 32):</p>
      <ul style="margin:0.75rem 0 1rem 1.2rem; font-size:0.92rem;">
        <li><strong>15–19 anos:</strong> -5 pts entre FOR/TAM, -5 EDU, jogue Sorte 2× e use o maior.</li>
        <li><strong>20–39 anos:</strong> 1 verificação de melhoria em EDU.</li>
        <li><strong>40–49 anos:</strong> 2 melhorias em EDU, -5 pts entre FOR/CON/DES, -5 APA, -1 MOV.</li>
        <li><strong>50–59 anos:</strong> 3 melhorias em EDU, -10 pts entre FOR/CON/DES, -10 APA, -2 MOV.</li>
        <li><strong>60–69 anos:</strong> 4 melhorias em EDU, -20 pts entre FOR/CON/DES, -15 APA, -3 MOV.</li>
        <li><strong>70–79 anos:</strong> 4 melhorias em EDU, -40 pts entre FOR/CON/DES, -20 APA, -4 MOV.</li>
        <li><strong>80–90 anos:</strong> 4 melhorias em EDU, -80 pts entre FOR/CON/DES, -25 APA, -5 MOV.</li>
      </ul>
      <button class="btn btn-primary" onclick="App.rollEduImprovement()">Rolar Verificação de Melhoria de EDU (1D100 > ${inv.attrs.EDU})</button>
      <div id="edu-roll-result" style="margin-top:0.75rem; font-weight:700;"></div>
    `;
    this.openModal("Modificadores de Idade", html);
  },

  rollEduImprovement() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const roll = this.rollDice(1, 100);
    const out = document.getElementById("edu-roll-result");
    if (roll > inv.attrs.EDU) {
      const gain = this.rollDice(1, 10);
      inv.attrs.EDU = Math.min(99, inv.attrs.EDU + gain);
      this.renderAttributes();
      this.renderSkills();
      this.saveState();
      out.textContent = `Tirou ${roll} (> ${inv.attrs.EDU - gain}): Sucesso! EDU aumentou em +${gain} para ${inv.attrs.EDU}%.`;
    } else {
      out.textContent = `Tirou ${roll} (≤ ${inv.attrs.EDU}): Sem melhoria em EDU.`;
    }
  },

  openDevPhaseModal() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const checked = Object.keys(inv.skills).filter(k => inv.skills[k].checked);
    if (!checked.length) {
      this.openModal("Fase de Desenvolvimento", "<p>Nenhuma perícia está marcada com caixa de verificação na ficha.</p>");
      return;
    }
    const html = `
      <p>Perícias marcadas (${checked.length}): jogue <code>1D100 > perícia</code> para ganhar <code>+1D10%</code> (e <code>+2D6 SAN</code> ao atingir 90%+).</p>
      <button class="btn btn-primary" style="margin:0.75rem 0;" onclick="App.runDevelopmentRolls()">Rolar Desenvolvimento para Todas</button>
      <div id="dev-results"></div>
    `;
    this.openModal("Fase de Desenvolvimento dos Investigadores", html);
  },

  runDevelopmentRolls() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const checked = Object.keys(inv.skills).filter(k => inv.skills[k].checked);
    const logs = [];
    checked.forEach(name => {
      const sk = inv.skills[name];
      const roll = this.rollDice(1, 100);
      if (roll > sk.value || roll >= 96) {
        const gain = this.rollDice(1, 10);
        const oldVal = sk.value;
        sk.value = Math.min(99, sk.value + gain);
        let extra = "";
        if (oldVal < 90 && sk.value >= 90) {
          const sanGain = this.rollDice(2, 6);
          inv.sanCurrent += sanGain;
          extra = ` (Maestria 90%+! +${sanGain} SAN)`;
        }
        logs.push(`<li><strong>${this.escapeHtml(name)}:</strong> Tirou ${roll} &rarr; <strong>+${gain}%</strong> (Novo: ${sk.value}%)${extra}</li>`);
      } else {
        logs.push(`<li><strong>${this.escapeHtml(name)}:</strong> Tirou ${roll} (≤ ${sk.value}%) &rarr; Sem aumento.</li>`);
      }
      sk.checked = false;
    });
    this.renderSkills();
    this.recalcDerived();
    this.saveState();
    document.getElementById("dev-results").innerHTML = `<ul style="margin-left:1.2rem;">${logs.join("")}</ul>`;
  },

  /* ==================== EXPORT / IMPORT JSON ==================== */
  exportCurrentInvestigator() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const blob = new Blob([JSON.stringify(inv, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(inv.name || "investigador").toLowerCase().replace(/\s+/g, "_")}.json`;
    a.click();
  },

  importInvestigatorJSON(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const data = JSON.parse(e.target.result);
        data.id = "inv_" + Date.now();
        this.state.investigators.unshift(data);
        this.saveState();
        this.renderInvestigatorList();
      } catch (err) {
        alert("Arquivo JSON inválido.");
      }
    };
    reader.readAsText(file);
  },

  /* ==================== BESTIÁRIO ==================== */
  renderBestiary() {
    const search = (document.getElementById("bestiary-search").value || "").toLowerCase();
    const cat = document.getElementById("bestiary-cat").value;
    const all = [...COC_DATA.bestiary, ...this.state.customMonsters];

    const filtered = all.filter(m => {
      if (cat !== "all" && m.category !== cat) return false;
      if (search && !m.name.toLowerCase().includes(search) && !(m.attacks || "").toLowerCase().includes(search)) return false;
      return true;
    });

    const grid = document.getElementById("bestiary-grid");
    grid.innerHTML = filtered.map(m => `
      <article class="monster-card">
        <span class="monster-cat">${this.escapeHtml(m.category)}</span>
        <h3>${this.escapeHtml(m.name)}</h3>
        <table class="monster-stats-table">
          <thead>
            <tr><th>FOR</th><th>CON</th><th>TAM</th><th>DES</th><th>INT</th><th>POD</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>${m.FOR} <small>(${this.half(m.FOR)}/${this.fifth(m.FOR)})</small></td>
              <td>${m.CON} <small>(${this.half(m.CON)}/${this.fifth(m.CON)})</small></td>
              <td>${m.TAM} <small>(${this.half(m.TAM)}/${this.fifth(m.TAM)})</small></td>
              <td>${m.DES} <small>(${this.half(m.DES)}/${this.fifth(m.DES)})</small></td>
              <td>${m.INT} <small>(${this.half(m.INT)}/${this.fifth(m.INT)})</small></td>
              <td>${m.POD} <small>(${this.half(m.POD)}/${this.fifth(m.POD)})</small></td>
            </tr>
          </tbody>
        </table>
        <div class="monster-meta">
          <strong>PV:</strong> ${m.HP} &bull; <strong>PM:</strong> ${m.MP} &bull; <strong>DX:</strong> ${m.DX} &bull; <strong>Corpo:</strong> ${m.Corpo} &bull; <strong>MOV:</strong> ${m.MOV}<br>
          <strong>Ataques:</strong> ${this.escapeHtml(m.attacks)}<br>
          <strong>Armadura:</strong> ${this.escapeHtml(m.armor)}<br>
          <strong>Perda de SAN:</strong> ${this.escapeHtml(m.sanLoss)}
        </div>
      </article>
    `).join("");
  },

  openCustomMonsterModal() {
    const html = `
      <form onsubmit="App.saveCustomMonster(event)" style="display:flex; flex-direction:column; gap:0.6rem;">
        <label>Nome da Ameaça <input type="text" id="cm-name" required></label>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:0.4rem;">
          <label>FOR <input type="number" id="cm-for" value="80"></label>
          <label>CON <input type="number" id="cm-con" value="70"></label>
          <label>TAM <input type="number" id="cm-tam" value="80"></label>
          <label>DES <input type="number" id="cm-des" value="60"></label>
          <label>INT <input type="number" id="cm-int" value="50"></label>
          <label>POD <input type="number" id="cm-pod" value="60"></label>
          <label>PV <input type="number" id="cm-hp" value="15"></label>
          <label>PM <input type="number" id="cm-mp" value="12"></label>
          <label>MOV <input type="text" id="cm-mov" value="8"></label>
        </div>
        <label>Ataques <input type="text" id="cm-attacks" placeholder="Garras 50% (1D6+DX)"></label>
        <label>Armadura <input type="text" id="cm-armor" placeholder="2 pontos"></label>
        <label>Perda de Sanidade <input type="text" id="cm-san" placeholder="1 / 1D6"></label>
        <button type="submit" class="btn btn-primary">Salvar no Bestiário</button>
      </form>
    `;
    this.openModal("Nova Ameaça Customizada", html);
  },

  saveCustomMonster(e) {
    e.preventDefault();
    const forVal = parseInt(document.getElementById("cm-for").value, 10) || 50;
    const tamVal = parseInt(document.getElementById("cm-tam").value, 10) || 50;
    const { db, build } = this.calcDamageBonusAndBuild(forVal, tamVal);
    this.state.customMonsters.unshift({
      category: "Customizada",
      name: document.getElementById("cm-name").value,
      FOR: forVal,
      CON: parseInt(document.getElementById("cm-con").value, 10) || 50,
      TAM: tamVal,
      DES: parseInt(document.getElementById("cm-des").value, 10) || 50,
      INT: parseInt(document.getElementById("cm-int").value, 10) || 50,
      POD: parseInt(document.getElementById("cm-pod").value, 10) || 50,
      HP: parseInt(document.getElementById("cm-hp").value, 10) || 10,
      MP: parseInt(document.getElementById("cm-mp").value, 10) || 10,
      DX: db,
      Corpo: build,
      MOV: document.getElementById("cm-mov").value || "8",
      attacks: document.getElementById("cm-attacks").value || "—",
      armor: document.getElementById("cm-armor").value || "Nenhuma",
      sanLoss: document.getElementById("cm-san").value || "0 / 1D6"
    });
    this.saveState();
    this.renderBestiary();
    this.closeModal();
  },

  /* ==================== LIVRO DOS MYTHOS ==================== */
  renderMythosBook() {
    const mb = COC_DATA.mythosBook;
    document.getElementById("mtab-rules-magic").innerHTML = `<div class="rules-grid">${mb.magicRules.map(r => `
      <div class="rule-box">
        <h3>${r.title}</h3>
        <ul>${r.items.map(i => `<li>${i}</li>`).join("")}</ul>
      </div>
    `).join("")}</div>`;

    document.getElementById("mtab-tomes").innerHTML = `<div class="mythos-grid">${mb.tomes.map(t => `
      <article class="mythos-card">
        <h3>${t.name}</h3>
        <p class="monster-cat">${t.lang} • Estudo: ${t.studyWeeks}</p>
        <p style="font-size:0.9rem; margin-top:0.4rem;">
          <strong>Perda de SAN:</strong> ${t.sanLoss}<br>
          <strong>Ganho de Mythos:</strong> ${t.mythosGain}<br>
          <strong>Feitiços Contidos:</strong> ${t.spells}
        </p>
      </article>
    `).join("")}</div>`;

    document.getElementById("mtab-grimoire").innerHTML = `<div class="mythos-grid">${mb.spells.map(s => `
      <article class="mythos-card">
        <h3>${s.name}</h3>
        <p class="monster-cat">Custo: ${s.cost} • Conjuração: ${s.time}</p>
        <p style="font-size:0.92rem; margin-top:0.4rem;">${s.desc}</p>
      </article>
    `).join("")}</div>`;

    document.getElementById("mtab-artifacts").innerHTML = `<div class="mythos-grid">${mb.artifacts.map(a => `
      <article class="mythos-card">
        <h3>${a.name}</h3>
        <p class="monster-cat">Origem: ${a.origin}</p>
        <p style="font-size:0.92rem; margin-top:0.4rem;">${a.effect}</p>
      </article>
    `).join("")}</div>`;
  },

  switchMythosTab(tabId) {
    document.querySelectorAll(".mtab").forEach(b => b.classList.toggle("active", b.dataset.mtab === tabId));
    document.querySelectorAll(".mtab-content").forEach(c => c.classList.toggle("active", c.id === `mtab-${tabId}`));
  },

  /* ==================== CAMPANHAS (PRONTO PARA FIREBASE) ==================== */
  createCampaign() {
    const title = prompt("Título da Campanha / Cenário:");
    if (!title || !title.trim()) return;
    const era = prompt("Ambientação (ex: Anos 1920, Velho Oeste 1899, Era Moderna):", "Anos 1920") || "Anos 1920";
    this.state.campaigns.unshift({
      id: "camp_" + Date.now(),
      title: title.trim(),
      era,
      synopsis: "",
      clues: "",
      investigatorIds: []
    });
    this.saveState();
    this.renderCampaignList();
  },

  renderCampaignList() {
    const container = document.getElementById("campaigns-list");
    if (!this.state.campaigns.length) {
      container.innerHTML = `<div class="empty-state"><h3>Nenhuma Campanha Criada</h3><p>Clique em <strong>+ Nova Campanha</strong> para estruturar sua mesa. Quando conectar o Firebase, seus dados sincronizarão aqui.</p></div>`;
      return;
    }

    container.innerHTML = this.state.campaigns.map((c, idx) => `
      <article class="dossier-card">
        <div>
          <span class="monster-cat">${this.escapeHtml(c.era)}</span>
          <h3>${this.escapeHtml(c.title)}</h3>
          <label style="display:block; margin-top:0.5rem; font-size:0.85rem; font-weight:700;">Sinopse &amp; Pistas da Mesa
            <textarea rows="4" style="width:100%;" oninput="App.updateCampaignField(${idx}, 'clues', this.value)">${this.escapeHtml(c.clues || "")}</textarea>
          </label>
        </div>
        <div class="btn-group">
          <button class="btn btn-sm btn-danger" onclick="App.deleteCampaign(${idx})">Remover Campanha</button>
        </div>
      </article>
    `).join("");
  },

  updateCampaignField(idx, field, val) {
    this.state.campaigns[idx][field] = val;
    this.saveState();
  },

  deleteCampaign(idx) {
    if (!confirm("Remover esta campanha?")) return;
    this.state.campaigns.splice(idx, 1);
    this.saveState();
    this.renderCampaignList();
  },

  openFirebaseModal() {
    const html = `
      <p>O módulo de persistência em <code>app.js</code> já possui o método <code>saveState()</code> preparado para chamar <code>window.syncToFirebase(state)</code>.</p>
      <p style="margin-top:0.6rem; font-size:0.92rem;">Quando criar o projeto no console do Firebase, basta colar o objeto <code>firebaseConfig</code> abaixo ou importar o SDK do Firestore no <code>index.html</code>.</p>
      <textarea id="fb-config-input" rows="7" style="width:100%; margin:0.75rem 0;" placeholder='{"apiKey": "...", "authDomain": "...", "projectId": "..."}'>${this.state.firebaseConfig ? JSON.stringify(this.state.firebaseConfig, null, 2) : ""}</textarea>
      <button class="btn btn-primary" onclick="App.saveFirebaseConfig()">Salvar Configuração</button>
    `;
    this.openModal("Integração Firebase Firestore", html);
  },

  saveFirebaseConfig() {
    try {
      const raw = document.getElementById("fb-config-input").value.trim();
      this.state.firebaseConfig = raw ? JSON.parse(raw) : null;
      localStorage.setItem(this.STORAGE_KEYS.FIREBASE, JSON.stringify(this.state.firebaseConfig));
      document.getElementById("storage-badge").textContent = this.state.firebaseConfig ? "Firebase Configurado" : "Local • JSON";
      this.closeModal();
    } catch (e) {
      alert("JSON de configuração inválido.");
    }
  },

  /* ==================== REGRAS RÁPIDAS & MODAL ==================== */
  renderQuickRules() {
    document.getElementById("quick-rules-container").innerHTML = COC_DATA.quickRules.map(r => `
      <div class="rule-box">
        <h3>${r.title}</h3>
        <ul>${r.bullets.map(b => `<li>${b}</li>`).join("")}</ul>
      </div>
    `).join("");
  },

  openModal(title, bodyHtml) {
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = bodyHtml;
    document.getElementById("modal-backdrop").classList.remove("hidden");
  },

  closeModal() {
    document.getElementById("modal-backdrop").classList.add("hidden");
  },

  escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  },

  escapeAttr(str) {
    return String(str).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
};

document.addEventListener("DOMContentLoaded", () => App.init());
