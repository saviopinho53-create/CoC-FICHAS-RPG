/* ==========================================================================
   LÓGICA DO APLICATIVO — DOSSIÊ ARCANO (CoC 7ª EDIÇÃO)
   Suporte a conta logada (Firebase Auth/Firestore) + Convite de Campanhas por Link
   ========================================================================== */

const App = {
  state: {
    user: null, // { uid, email, displayName }
    investigators: [],
    currentId: null,
    campaigns: [],
    customMonsters: [],
    pendingJoinCampaignId: null
  },

  STORAGE_KEYS: {
    INVESTIGATORS: "coc7e_investigators_v3",
    CAMPAIGNS: "coc7e_campaigns_v3",
    MONSTERS: "coc7e_custom_monsters_v3"
  },

  init() {
    this.loadLocalState();
    this.populateOccupationSelect();
    this.renderQuickRules();
    this.renderMythosBook();
    this.renderBestiary();
    this.renderInvestigatorList();
    this.renderCampaignList();
    this.updateHomeCounters();

    // Verifica se abriu o app através de um link de convite (?join=camp_xxx)
    const params = new URLSearchParams(window.location.search);
    const joinId = params.get("join");
    if (joinId) {
      this.state.pendingJoinCampaignId = joinId;
      this.handlePendingCampaignJoin();
    }
  },

  loadLocalState() {
    try {
      this.state.investigators = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.INVESTIGATORS)) || [];
      this.state.campaigns = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CAMPAIGNS)) || [];
      this.state.customMonsters = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.MONSTERS)) || [];
    } catch (e) {
      console.error("Erro ao carregar cache local:", e);
    }
  },

  saveState(skipCloud = false) {
    localStorage.setItem(this.STORAGE_KEYS.INVESTIGATORS, JSON.stringify(this.state.investigators));
    localStorage.setItem(this.STORAGE_KEYS.CAMPAIGNS, JSON.stringify(this.state.campaigns));
    localStorage.setItem(this.STORAGE_KEYS.MONSTERS, JSON.stringify(this.state.customMonsters));
    this.updateHomeCounters();

    if (!skipCloud && this.state.user && window.FirebaseService) {
      window.FirebaseService.saveUserData(this.state.user.uid, {
        investigators: this.state.investigators,
        customMonsters: this.state.customMonsters
      });
    }
  },

  onAuthChanged(user) {
    this.state.user = user;
    const badge = document.getElementById("storage-badge");
    const authBtn = document.getElementById("auth-btn");

    if (user) {
      badge.textContent = user.email || "Conta Conectada";
      authBtn.textContent = "Minha Conta";
      if (window.FirebaseService) {
        window.FirebaseService.loadUserData(user.uid);
        window.FirebaseService.subscribeUserCampaigns(user.uid);
      }
      if (this.state.pendingJoinCampaignId) {
        this.handlePendingCampaignJoin();
      }
    } else {
      badge.textContent = "Modo Offline";
      authBtn.textContent = "Entrar / Conta";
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

  /* ==================== AUTENTICAÇÃO (MODAL) ==================== */
  openAuthModal() {
    if (this.state.user) {
      const html = `
        <p>Conectado como: <strong>${this.escapeHtml(this.state.user.email)}</strong></p>
        <p class="hint" style="margin:0.5rem 0 1rem;">Suas fichas são sincronizadas automaticamente na nuvem e podem ser vinculadas às campanhas em que você entrar.</p>
        <button class="btn btn-danger" onclick="window.FirebaseService && window.FirebaseService.logout()">Sair da Conta</button>
      `;
      this.openModal("Conta do Investigador / Guardião", html);
      return;
    }

    const html = `
      <p class="hint" style="margin-bottom:0.85rem;">Entre com sua conta para salvar suas fichas na nuvem e participar de campanhas via link de convite.</p>
      <button class="btn btn-secondary" style="width:100%; justify-content:center; margin-bottom:1rem;" onclick="window.FirebaseService && window.FirebaseService.loginGoogle()">
        Entrar com Google
      </button>
      <hr style="border:0; border-top:1px dashed var(--border-ink); margin-bottom:1rem;">
      <form onsubmit="App.handleEmailAuth(event, 'login')" style="display:flex; flex-direction:column; gap:0.6rem;">
        <label>E-mail <input type="email" id="auth-email" required placeholder="investigador@arkham.edu"></label>
        <label>Senha <input type="password" id="auth-pass" required minlength="6" placeholder="Mínimo 6 caracteres"></label>
        <div class="btn-group" style="margin-top:0.4rem;">
          <button type="submit" class="btn btn-primary">Entrar com E-mail</button>
          <button type="button" class="btn btn-outline" onclick="App.handleEmailAuth(event, 'register')">Criar Nova Conta</button>
        </div>
      </form>
      <div id="auth-feedback" style="margin-top:0.75rem; color:var(--accent-crimson); font-size:0.9rem;"></div>
    `;
    this.openModal("Acessar Conta — Dossiê Arcano", html);
  },

  async handleEmailAuth(e, mode) {
    e.preventDefault();
    const email = document.getElementById("auth-email").value.trim();
    const pass = document.getElementById("auth-pass").value;
    const fb = document.getElementById("auth-feedback");
    if (!window.FirebaseService) {
      fb.textContent = "Configure suas chaves do Firebase em firebase-service.js primeiro.";
      return;
    }
    try {
      fb.textContent = "Autenticando...";
      if (mode === "register") await window.FirebaseService.registerEmail(email, pass);
      else await window.FirebaseService.loginEmail(email, pass);
      this.closeModal();
    } catch (err) {
      fb.textContent = "Erro: " + (err.message || "Falha na autenticação.");
    }
  },

  /* ==================== CÁLCULOS OFICIAIS CoC 7e ==================== */
  rollDice(count, sides) {
    let total = 0;
    for (let i = 0; i < count; i++) total += Math.floor(Math.random() * sides) + 1;
    return total;
  },

  half(val) { return Math.floor((Number(val) || 0) / 2); },
  fifth(val) { return Math.floor((Number(val) || 0) / 5); },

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
      ownerUid: this.state.user ? this.state.user.uid : "local",
      ownerEmail: this.state.user ? this.state.user.email : "",
      era: "1920",
      name: randomized ? "Investigador Gerado" : "Novo Investigador",
      player: this.state.user ? (this.state.user.displayName || this.state.user.email.split("@")[0]) : "",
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
        personalDesc: "", ideology: "", significantPeople: "", meaningfulLocations: "",
        treasuredPossessions: "", traits: "", injuriesScars: "", phobiasManias: ""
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
    this.syncInvestigatorToJoinedCampaigns(inv);
    this.saveState();
  },

  changeOccupation(occId) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.occupationId = occId;
    this.renderSkills();
    this.syncInvestigatorToJoinedCampaigns(inv);
    this.saveState();
  },

  renderAttributes() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const labels = {
      FOR: "Força", CON: "Constituição", TAM: "Tamanho", DES: "Destreza",
      APA: "Aparência", INT: "Inteligência", POD: "Poder", EDU: "Educação"
    };
    document.getElementById("attributes-grid").innerHTML = Object.keys(labels).map(key => {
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
      if (inv.skills["Esquivar"].value === inv.skills["Esquivar"].base) inv.skills["Esquivar"].value = newBase;
      inv.skills["Esquivar"].base = newBase;
    }
    if (key === "EDU" && inv.skills["Língua (Nativa)"]) {
      if (inv.skills["Língua (Nativa)"].value === inv.skills["Língua (Nativa)"].base) inv.skills["Língua (Nativa)"].value = value;
      inv.skills["Língua (Nativa)"].base = value;
    }
    inv.mov = this.calcMOV(inv.attrs.FOR, inv.attrs.DES, inv.attrs.TAM, inv.age);
    this.renderAttributes();
    this.recalcDerived();
    this.renderSkills();
    this.syncInvestigatorToJoinedCampaigns(inv);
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
    document.getElementById("skills-grid").innerHTML = names.filter(name => {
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
    this.syncInvestigatorToJoinedCampaigns(inv);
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
    document.getElementById("weapons-list").innerHTML = `
      <table class="weapons-table">
        <thead>
          <tr>
            <th>Arma</th><th>Perícia</th><th>Regular / ½ / ⅕</th><th>Dano</th><th>Alcance</th><th>Atq/Rod</th><th>Munição</th><th>Defeito</th><th class="no-print"></th>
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

    document.getElementById("sheet-spells-list").innerHTML = inv.spells.length ? inv.spells.map((sp, idx) => `
      <div class="mythos-card">
        <div style="display:flex; justify-content:space-between; align-items:start;">
          <h4>${this.escapeHtml(sp.name)}</h4>
          <button class="btn btn-sm btn-danger no-print" onclick="App.removeSheetSpell(${idx})">&times;</button>
        </div>
        <p class="monster-cat">Custo: ${this.escapeHtml(sp.cost)} • Tempo: ${this.escapeHtml(sp.time)}</p>
        <p style="font-size:0.9rem; margin-top:0.35rem;">${this.escapeHtml(sp.desc)}</p>
      </div>
    `).join("") : `<div class="empty-state"><p>Nenhum feitiço ou ritual aprendido ainda.</p></div>`;

    document.getElementById("sheet-tomes-list").innerHTML = inv.tomes.length ? inv.tomes.map((tm, idx) => `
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
      <p class="hint" style="margin-bottom:0.75rem;">Selecione um feitiço do Livro dos Mythos para adicionar à ficha:</p>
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
    this.syncInvestigatorToJoinedCampaigns(inv);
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

    document.getElementById("bestiary-grid").innerHTML = filtered.map(m => `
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

  /* ==================== CAMPANHAS & CONVITE POR LINK ==================== */
  async createCampaign() {
    if (!this.state.user) {
      alert("Faça login na sua conta primeiro para criar campanhas compartilháveis por link.");
      this.openAuthModal();
      return;
    }
    const title = prompt("Título da Campanha / Cenário:");
    if (!title || !title.trim()) return;
    const era = prompt("Ambientação (ex: Anos 1920, Velho Oeste 1899, Era Moderna):", "Anos 1920") || "Anos 1920";

    const camp = {
      id: "camp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      keeperUid: this.state.user.uid,
      keeperEmail: this.state.user.email,
      memberUids: [this.state.user.uid],
      title: title.trim(),
      era,
      clues: "",
      roster: [] // [{ investigatorId, ownerUid, ownerEmail, snapshot }]
    };

    if (window.FirebaseService) {
      await window.FirebaseService.saveCampaign(camp);
    } else {
      this.state.campaigns.unshift(camp);
      this.saveState();
      this.renderCampaignList();
    }
  },

  getCampaignInviteLink(campId) {
    const base = window.location.origin + window.location.pathname;
    return `${base}?join=${encodeURIComponent(campId)}`;
  },

  copyInviteLink(campId) {
    const link = this.getCampaignInviteLink(campId);
    navigator.clipboard.writeText(link).then(() => {
      alert(`Link de convite copiado! Envie aos jogadores:\n\n${link}`);
    }).catch(() => {
      prompt("Copie o link de convite abaixo:", link);
    });
  },

  joinCampaignByPrompt() {
    const input = prompt("Cole o link de convite ou o ID da campanha (ex: camp_...):");
    if (!input || !input.trim()) return;
    let campId = input.trim();
    if (campId.includes("join=")) {
      try {
        campId = new URL(campId).searchParams.get("join") || campId;
      } catch (e) {
        campId = campId.split("join=")[1].split("&")[0];
      }
    }
    this.state.pendingJoinCampaignId = campId;
    this.handlePendingCampaignJoin();
  },

  async handlePendingCampaignJoin() {
    const campId = this.state.pendingJoinCampaignId;
    if (!campId) return;

    if (!this.state.user) {
      this.openAuthModal();
      return;
    }

    if (!window.FirebaseService) {
      alert("Conecte o Firebase em firebase-service.js para entrar em campanhas online.");
      return;
    }

    const camp = await window.FirebaseService.getCampaignById(campId);
    if (!camp) {
      alert("Campanha não encontrada ou link inválido.");
      this.state.pendingJoinCampaignId = null;
      return;
    }

    // Limpa o parâmetro ?join da URL sem recarregar
    window.history.replaceState({}, document.title, window.location.pathname);
    this.state.pendingJoinCampaignId = null;
    this.openJoinCampaignModal(camp);
  },

  openJoinCampaignModal(camp) {
    const invOptions = this.state.investigators.length
      ? this.state.investigators.map(i => `<option value="${i.id}">${this.escapeHtml(i.name)} (${i.era})</option>`).join("")
      : `<option value="">Nenhum investigador criado ainda</option>`;

    const html = `
      <p>Você foi convidado para a campanha <strong>${this.escapeHtml(camp.title)}</strong> (${this.escapeHtml(camp.era)}), narrada por <em>${this.escapeHtml(camp.keeperEmail)}</em>.</p>
      <label style="display:block; margin:1rem 0;">Escolha qual investigador da sua conta deseja adicionar à mesa:
        <select id="join-inv-select" style="width:100%;">${invOptions}</select>
      </label>
      <div class="btn-group">
        ${this.state.investigators.length ? `<button class="btn btn-primary" onclick="App.confirmJoinCampaign('${camp.id}')">Entrar na Campanha com este Investigador</button>` : ""}
        <button class="btn btn-secondary" onclick="App.closeModal(); App.navigate('investigators');">Criar Investigador Primeiro</button>
      </div>
    `;
    this.openModal("Convite para Campanha", html);
  },

  async confirmJoinCampaign(campId) {
    const invId = document.getElementById("join-inv-select").value;
    const inv = this.state.investigators.find(i => i.id === invId);
    if (!inv || !this.state.user || !window.FirebaseService) return;

    await window.FirebaseService.joinCampaignWithInvestigator(campId, this.state.user, inv);
    this.closeModal();
    this.navigate("campaigns");
  },

  async syncInvestigatorToJoinedCampaigns(inv) {
    if (!this.state.user || !window.FirebaseService) return;
    for (const camp of this.state.campaigns) {
      if ((camp.roster || []).some(r => r.investigatorId === inv.id && r.ownerUid === this.state.user.uid)) {
        await window.FirebaseService.updateRosterSnapshot(camp.id, this.state.user.uid, inv);
      }
    }
  },

  renderCampaignList() {
    const container = document.getElementById("campaigns-list");
    if (!this.state.campaigns.length) {
      container.innerHTML = `<div class="empty-state"><h3>Nenhuma Campanha Ativa</h3><p>Faça login e clique em <strong>+ Nova Campanha</strong> para criar uma mesa e gerar seu link de convite, ou entre usando o link de um Guardião.</p></div>`;
      return;
    }

    const myUid = this.state.user ? this.state.user.uid : "";
    container.innerHTML = this.state.campaigns.map((c, idx) => {
      const isKeeper = c.keeperUid === myUid;
      const rosterHtml = (c.roster || []).length
        ? (c.roster || []).map(r => {
            const snap = r.snapshot || {};
            const hpMax = snap.attrs ? Math.floor((snap.attrs.CON + snap.attrs.TAM) / 10) : "?";
            return `
              <div class="skill-row" style="margin-top:0.35rem;">
                <div>
                  <strong>${this.escapeHtml(snap.name || "Investigador")}</strong> <small class="hint">(${this.escapeHtml(r.ownerEmail || "")})</small><br>
                  <small>PV: ${snap.hpCurrent ?? "?"}/${hpMax} • SAN: ${snap.sanCurrent ?? "?"} • PM: ${snap.mpCurrent ?? "?"}</small>
                </div>
                ${isKeeper ? `<button class="btn btn-sm btn-outline" onclick="App.inspectRosterSheet('${c.id}', '${r.investigatorId}')">Ver Ficha</button>` : ""}
              </div>
            `;
          }).join("")
        : `<p class="hint">Nenhum investigador vinculado ainda.</p>`;

      return `
        <article class="dossier-card">
          <div>
            <span class="monster-cat">${this.escapeHtml(c.era)} • ${isKeeper ? "Você é o Guardião" : "Jogador"}</span>
            <h3>${this.escapeHtml(c.title)}</h3>
            <div style="margin-top:0.65rem;">
              <strong style="font-size:0.88rem;">Investigadores na Mesa:</strong>
              ${rosterHtml}
            </div>
            <label style="display:block; margin-top:0.75rem; font-size:0.85rem; font-weight:700;">Diário &amp; Pistas da Campanha
              <textarea rows="3" style="width:100%;" ${!isKeeper ? "readonly" : ""} oninput="App.updateCampaignField(${idx}, 'clues', this.value)">${this.escapeHtml(c.clues || "")}</textarea>
            </label>
          </div>
          <div class="btn-group">
            <button class="btn btn-sm btn-secondary" onclick="App.copyInviteLink('${c.id}')">🔗 Copiar Link de Convite</button>
            ${!isKeeper ? `<button class="btn btn-sm btn-primary" onclick="App.openJoinCampaignModal(App.state.campaigns[${idx}])">Trocar Meu Investigador</button>` : ""}
            ${isKeeper ? `<button class="btn btn-sm btn-danger" onclick="App.deleteCampaign('${c.id}')">Excluir</button>` : ""}
          </div>
        </article>
      `;
    }).join("");
  },

  inspectRosterSheet(campId, invId) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    if (!camp) return;
    const entry = (camp.roster || []).find(r => r.investigatorId === invId);
    if (!entry || !entry.snapshot) return;
    const s = entry.snapshot;
    const skillsList = Object.entries(s.skills || {})
      .filter(([, v]) => v.value > v.base)
      .map(([k, v]) => `<li>${this.escapeHtml(k)}: <strong>${v.value}%</strong> (${this.half(v.value)}/${this.fifth(v.value)})</li>`)
      .join("");

    const html = `
      <p><strong>Jogador:</strong> ${this.escapeHtml(s.player || entry.ownerEmail)} | <strong>Idade:</strong> ${s.age}</p>
      <p style="margin:0.5rem 0;">
        <strong>FOR:</strong> ${s.attrs.FOR} | <strong>CON:</strong> ${s.attrs.CON} | <strong>TAM:</strong> ${s.attrs.TAM} | <strong>DES:</strong> ${s.attrs.DES}<br>
        <strong>APA:</strong> ${s.attrs.APA} | <strong>INT:</strong> ${s.attrs.INT} | <strong>POD:</strong> ${s.attrs.POD} | <strong>EDU:</strong> ${s.attrs.EDU}
      </p>
      <p><strong>PV:</strong> ${s.hpCurrent} | <strong>SAN:</strong> ${s.sanCurrent} | <strong>PM:</strong> ${s.mpCurrent} | <strong>Sorte:</strong> ${s.luck}</p>
      <h4 style="margin-top:0.75rem;">Perícias Treinadas</h4>
      <ul style="margin-left:1.2rem; font-size:0.9rem;">${skillsList || "<li>Nenhuma perícia acima do valor base.</li>"}</ul>
    `;
    this.openModal(`Ficha de ${s.name}`, html);
  },

  async updateCampaignField(idx, field, val) {
    const camp = this.state.campaigns[idx];
    if (!camp) return;
    camp[field] = val;
    if (window.FirebaseService && this.state.user) {
      await window.FirebaseService.saveCampaign(camp);
    } else {
      this.saveState();
    }
  },

  async deleteCampaign(campId) {
    if (!confirm("Excluir esta campanha permanentemente?")) return;
    if (window.FirebaseService && this.state.user) {
      await window.FirebaseService.deleteCampaign(campId);
    } else {
      this.state.campaigns = this.state.campaigns.filter(c => c.id !== campId);
      this.saveState();
      this.renderCampaignList();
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
