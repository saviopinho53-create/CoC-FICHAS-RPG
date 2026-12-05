/* ==========================================================================
   BIBLIOTECA DE INVESTIGADORES & FICHA COMPLETA (CoC 7e)
   ========================================================================== */

window.CoCSheetMethods = {
  deleteInvestigator(id, event) {
    if (event) event.stopPropagation();
    if (!confirm("Excluir esta ficha permanentemente?")) return;
    this.state.investigators = this.state.investigators.filter(i => i.id !== id);
    this.saveState();
    this.renderInvestigatorList();
  },

  renderInvestigatorList() {
    const container = document.getElementById("investigator-list");
    if (!this.state.investigators.length) {
      container.innerHTML = `<div class="empty-state"><h3>Nenhum Investigador Arquivado</h3><p>Clique em <strong>+ Criar Investigador (Wizard 5 Etapas)</strong> para montar sua primeira ficha.</p></div>`;
      return;
    }

    container.innerHTML = this.state.investigators.map(inv => {
      const occ = COC_DATA.occupations.find(o => o.id === inv.occupationId);
      const arq = inv.mode === "pulp" ? COC_DATA.pulpArchetypes.find(a => a.id === inv.archetypeId) : null;
      const hpMax = this.calcMaxHP(inv);
      const modeTag = inv.mode === "pulp" ? "Pulp" : (inv.mode === "ddt" ? "Velho Oeste" : (inv.era === "modern" ? "Era Moderna" : "Anos 1920"));
      return `
        <article class="dossier-card">
          <div>
            <small class="monster-cat">${modeTag}${arq ? ` • ${arq.name.split(" (")[0]}` : ""} • ${occ ? occ.name : "Sem Ocupação"}</small>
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
            <button class="btn btn-sm btn-primary" onclick="App.openSheet('${inv.id}')">Abrir Ficha</button>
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

    this.refreshSheetHeader(inv);
    document.getElementById("f-equipment").value = inv.equipment || "";
    document.getElementById("f-notes").value = inv.notes || "";

    document.getElementById("f-major-wound").checked = !!inv.majorWound;
    document.getElementById("f-unconscious").checked = !!inv.unconscious;
    document.getElementById("f-dying").checked = !!inv.dying;
    document.getElementById("f-temp-insane").checked = !!inv.tempInsane;
    document.getElementById("f-indef-insane").checked = !!inv.indefInsane;

    if (typeof inv.sanDayStart !== "number") inv.sanDayStart = inv.sanCurrent ?? inv.attrs.POD;
    if (!Array.isArray(inv.phobiasList)) inv.phobiasList = [];
    this.renderAttributes();
    this.recalcDerived();
    this.renderSanityTracker();
    this.renderSkills();
    this.renderWeapons();
    this.renderSheetMagic();
    this.renderMountsAndVehicles();
    this.renderBackstory();
    this.navigate("sheet");
  },

  refreshSheetHeader(inv) {
    const occ = COC_DATA.occupations.find(o => o.id === inv.occupationId);
    const arq = inv.mode === "pulp" ? COC_DATA.pulpArchetypes.find(a => a.id === inv.archetypeId) : null;
    const eraLabel = inv.era === "1870" ? "VELHO OESTE (1870s)" : (inv.era === "1930" ? "ANOS 1930" : (inv.era === "modern" ? "ERA MODERNA" : "ANOS 1920"));
    document.getElementById("sheet-era-stamp").textContent = `${this.getModeLabel(inv.mode)} • ${eraLabel}`;
    document.getElementById("sheet-title-name").textContent = inv.name || "Investigador Sem Nome";
    document.getElementById("sheet-subtitle-meta").textContent = `${arq ? arq.name + " • " : ""}${occ ? occ.name : "Sem Ocupação"} • ${inv.age} anos • Jogador: ${inv.player || "—"} • Residência: ${inv.residence || "—"}`;
  },

  openIdentityEditorModal() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const html = `
      <form onsubmit="App.saveIdentityEditor(event)" class="identity-grid">
        <label>Modo
          <select id="ed-mode">
            <option value="standard" ${(inv.mode||"standard")==="standard"?"selected":""}>Padrão (7ª Edição)</option>
            <option value="pulp" ${inv.mode==="pulp"?"selected":""}>Pulp Cthulhu</option>
            <option value="ddt" ${inv.mode==="ddt"?"selected":""}>Down Darker Trails (Velho Oeste)</option>
          </select>
        </label>
        <label>Ambientação
          <select id="ed-era">
            <option value="1870" ${inv.era==="1870"?"selected":""}>Velho Oeste (1870s)</option>
            <option value="1920" ${inv.era==="1920"?"selected":""}>Anos 1920</option>
            <option value="1930" ${inv.era==="1930"?"selected":""}>Anos 1930 (Pulp)</option>
            <option value="modern" ${inv.era==="modern"?"selected":""}>Era Moderna</option>
          </select>
        </label>
        <label>Nome <input type="text" id="ed-name" value="${this.escapeAttr(inv.name)}"></label>
        <label>Jogador <input type="text" id="ed-player" value="${this.escapeAttr(inv.player)}"></label>
        <label>Ocupação
          <select id="ed-occ">
            ${COC_DATA.occupations.map(o => `<option value="${o.id}" ${o.id===inv.occupationId?"selected":""}>${o.name}</option>`).join("")}
          </select>
        </label>
        <label>Idade <input type="text" inputmode="numeric" id="ed-age" value="${inv.age}"></label>
        <label>Gênero <input type="text" id="ed-gender" value="${this.escapeAttr(inv.gender)}"></label>
        <label>Residência <input type="text" id="ed-res" value="${this.escapeAttr(inv.residence)}"></label>
        <label>Local de Nasc. <input type="text" id="ed-birth" value="${this.escapeAttr(inv.birthplace)}"></label>
        <label style="grid-column:1/-1;"><input type="checkbox" id="ed-double-hp" ${inv.doubleHp || inv.mode==="pulp" ? "checked" : ""}> Usar PV Dobrados ((CON+TAM)÷5)</label>
        <div style="grid-column:1/-1; margin-top:0.5rem;">
          <button type="submit" class="btn btn-primary">Salvar Identidade</button>
        </div>
      </form>
    `;
    this.openModal("Editar Identidade do Personagem", html);
  },

  saveIdentityEditor(e) {
    e.preventDefault();
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.mode = document.getElementById("ed-mode").value;
    inv.era = document.getElementById("ed-era").value;
    inv.name = document.getElementById("ed-name").value;
    inv.player = document.getElementById("ed-player").value;
    inv.occupationId = document.getElementById("ed-occ").value;
    inv.age = this.readDigitsOnly(document.getElementById("ed-age").value) ?? 28;
    inv.gender = document.getElementById("ed-gender").value;
    inv.residence = document.getElementById("ed-res").value;
    inv.birthplace = document.getElementById("ed-birth").value;
    inv.doubleHp = document.getElementById("ed-double-hp").checked;
    inv.mov = this.calcMOV(inv.attrs.FOR, inv.attrs.DES, inv.attrs.TAM, inv.age, inv.mode);

    this.refreshSheetHeader(inv);
    this.recalcDerived();
    this.renderSkills();
    this.syncInvestigatorToJoinedCampaigns(inv);
    this.saveState();
    this.closeModal();
  },

  openAttributesEditorModal() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const keys = ["FOR", "CON", "TAM", "DES", "APA", "INT", "POD", "EDU"];
    const html = `
      <form onsubmit="App.saveAttributesEditor(event)" class="attr-grid">
        ${keys.map(k => `
          <div class="attr-box">
            <label>${k}</label>
            <input type="text" inputmode="numeric" id="ed-attr-${k}" value="${inv.attrs[k]}">
          </div>
        `).join("")}
        <div style="grid-column:1/-1; margin-top:0.5rem;">
          <button type="submit" class="btn btn-primary">Salvar Atributos</button>
        </div>
      </form>
    `;
    this.openModal("Editar Atributos", html);
  },

  saveAttributesEditor(e) {
    e.preventDefault();
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    ["FOR", "CON", "TAM", "DES", "APA", "INT", "POD", "EDU"].forEach(k => {
      inv.attrs[k] = this.readDigitsOnly(document.getElementById(`ed-attr-${k}`).value) ?? 0;
    });
    if (inv.skills["Esquivar"]) inv.skills["Esquivar"].base = this.half(inv.attrs.DES);
    if (inv.skills["Língua (Nativa)"]) inv.skills["Língua (Nativa)"].base = inv.attrs.EDU;
    inv.mov = this.calcMOV(inv.attrs.FOR, inv.attrs.DES, inv.attrs.TAM, inv.age, inv.mode);

    if (typeof inv.sanDayStart !== "number") inv.sanDayStart = inv.sanCurrent ?? inv.attrs.POD;
    if (!Array.isArray(inv.phobiasList)) inv.phobiasList = [];
    this.renderAttributes();
    this.recalcDerived();
    this.renderSanityTracker();
    this.renderSkills();
    this.syncInvestigatorToJoinedCampaigns(inv);
    this.saveState();
    this.closeModal();
  },

  switchSheetTab(tabId) {
    document.querySelectorAll(".stab").forEach(b => b.classList.toggle("active", b.dataset.stab === tabId));
    document.querySelectorAll(".stab-content").forEach(c => c.classList.toggle("active", c.id === `stab-${tabId}`));
  },

  handleSheetNumInput(field, inputEl, fallback = 0, min = 0, max = 999) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const parsed = this.readDigitsOnly(inputEl.value);
    let val = parsed === null ? fallback : parsed;
    if (val < min) val = min;
    if (val > max) val = max;
    inv[field] = val;
    this.recalcDerived();
    this.syncInvestigatorToJoinedCampaigns(inv);
    this.saveState();
  },

  updateSheetField(field, value) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv[field] = value;
    this.recalcDerived();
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
    const coreHtml = Object.keys(labels).map(key => {
      const val = inv.attrs[key];
      const isCore = inv.mode === "pulp" && inv.coreAttr === key;
      return `
        <div class="attr-box" style="${isCore ? "border:2px solid var(--accent-gold);" : ""}">
          <div class="attr-box-head">
            <label>${key} <small>(${labels[key]})</small></label>
            <button type="button" class="roll-mini-btn no-print" title="Rolar ${key} (${val}%)" onclick="CoCDice.openRoller({ label: '${key} (${labels[key]})', target: ${val}, kind: 'attribute' })">🎲</button>
          </div>
          <div class="attr-big-val">${val}</div>
          <div class="attr-fractions">
            <span>½: <strong>${this.half(val)}</strong></span>
            <span>⅕: <strong>${this.fifth(val)}</strong></span>
          </div>
        </div>
      `;
    }).join("");

    const talents = (inv.talents || []).map(tid => COC_DATA.pulpTalents.find(t => t.id === tid)).filter(Boolean);
    const talentsBlock = talents.length ? `
      <div class="finance-box" style="margin-bottom:1.15rem; border-left:4px solid var(--accent-gold);">
        <div class="section-subbar" style="margin-bottom:0.4rem;">
          <h4>Talentos Pulp / Velho Oeste</h4>
          <button class="btn btn-sm btn-outline no-print" onclick="App.openTalentsEditorModal()">Gerenciar Talentos</button>
        </div>
        <div class="cards-grid">
          ${talents.map(t => `
            <div class="derived-card" style="padding:0.6rem;">
              <strong>${this.escapeHtml(t.name)}</strong> <small class="hint">[${t.category}]</small>
              <p style="font-size:0.86rem; margin-top:0.25rem;">${this.escapeHtml(t.desc)}</p>
            </div>
          `).join("")}
        </div>
      </div>
    ` : (inv.mode === "pulp" || inv.mode === "ddt" ? `
      <div style="margin-bottom:1rem;" class="no-print">
        <button class="btn btn-sm btn-outline" onclick="App.openTalentsEditorModal()">+ Adicionar Talentos Pulp / Velho Oeste</button>
      </div>
    ` : "");

    const gridEl = document.getElementById("attributes-grid");
    gridEl.innerHTML = coreHtml;
    let existingTalentsBox = document.getElementById("sheet-talents-box");
    if (!existingTalentsBox) {
      existingTalentsBox = document.createElement("div");
      existingTalentsBox.id = "sheet-talents-box";
      gridEl.insertAdjacentElement("afterend", existingTalentsBox);
    }
    existingTalentsBox.innerHTML = talentsBlock;
  },

  openTalentsEditorModal() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const selected = inv.talents || [];
    const html = `
      <p class="hint" style="margin-bottom:0.65rem;">Marque os talentos do personagem:</p>
      <div style="display:flex; flex-direction:column; gap:0.45rem;">
        ${COC_DATA.pulpTalents.map(t => `
          <label class="skill-row" style="cursor:pointer;">
            <div class="skill-name-wrap" style="white-space:normal;">
              <input type="checkbox" ${selected.includes(t.id) ? "checked" : ""} onchange="App.toggleSheetTalent('${t.id}', this.checked)">
              <div>
                <strong>${this.escapeHtml(t.name)}</strong> <small class="hint">[${t.category}]</small>
                <div style="font-size:0.82rem;">${this.escapeHtml(t.desc)}</div>
              </div>
            </div>
          </label>
        `).join("")}
      </div>
    `;
    this.openModal("Talentos Pulp & Velho Oeste", html);
  },

  toggleSheetTalent(talentId, checked) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.talents = inv.talents || [];
    if (checked && !inv.talents.includes(talentId)) inv.talents.push(talentId);
    if (!checked) inv.talents = inv.talents.filter(t => t !== talentId);
    this.renderAttributes();
    this.syncInvestigatorToJoinedCampaigns(inv);
    this.saveState();
  },

  recalcDerived() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const hpMax = this.calcMaxHP(inv);
    const mpMax = this.fifth(inv.attrs.POD);
    const mythosVal = inv.skills["Mythos de Cthulhu"] ? inv.skills["Mythos de Cthulhu"].value : 0;
    const sanMax = Math.max(0, 99 - mythosVal);

    const setIfNotFocused = (id, val) => {
      const el = document.getElementById(id);
      if (el && document.activeElement !== el) el.value = val;
    };
    document.getElementById("f-hp-max").value = hpMax;
    setIfNotFocused("f-hp-cur", inv.hpCurrent);
    document.getElementById("f-san-start").value = inv.attrs.POD;
    document.getElementById("f-san-max").value = sanMax;
    setIfNotFocused("f-san-cur", inv.sanCurrent);
    document.getElementById("f-mp-max").value = mpMax;
    setIfNotFocused("f-mp-cur", inv.mpCurrent);
    setIfNotFocused("f-luck", inv.luck);
    setIfNotFocused("f-mov", inv.mov);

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
    this.renderSanityTracker();
  },

  /* ==================== PERÍCIAS ==================== */
  renderSkills() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;

    const occ = COC_DATA.occupations.find(o => o.id === inv.occupationId) || COC_DATA.occupations[0];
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
      const enc = encodeURIComponent(name);
      return `
        <div class="skill-row ${isOcc ? "occ-skill" : ""}">
          <div class="skill-name-wrap">
            ${canCheck ? `<input type="checkbox" title="Marcar para Fase de Desenvolvimento" ${sk.checked ? "checked" : ""} onchange="App.toggleSkillCheck('${this.escapeAttr(name)}', this.checked)">` : `<span style="width:13px"></span>`}
            <span title="${this.escapeAttr(name)} (${sk.base}%)">${this.escapeHtml(name)} <small class="hint">(${sk.base}%)</small></span>
          </div>
          <div class="skill-vals">
            <input type="text" inputmode="numeric" value="${sk.value}" oninput="App.onSheetSkillLive('${enc}', this)">
            <span class="skill-frac" id="sfrac-${enc}">${this.half(sk.value)}/${this.fifth(sk.value)}</span>
            <button type="button" class="roll-mini-btn no-print" title="Rolar ${this.escapeAttr(name)}" onclick="App.rollSkillByName('${enc}')">🎲</button>
          </div>
        </div>
      `;
    }).join("");
  },

  onSheetSkillLive(encodedName, inputEl) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const name = decodeURIComponent(encodedName);
    const sk = inv.skills[name];
    if (!sk) return;
    const parsed = this.readDigitsOnly(inputEl.value);
    const maxCap = inv.mode === "pulp" ? 150 : 99;
    const val = parsed === null ? 0 : Math.min(maxCap, parsed);
    sk.value = val;
    const fracEl = document.getElementById("sfrac-" + encodedName);
    if (fracEl) fracEl.textContent = `${this.half(val)}/${this.fifth(val)}`;
    this.recalcDerived();
    this.syncInvestigatorToJoinedCampaigns(inv);
    this.saveState();
  },

  toggleSkillCheck(name, checked) {
    const inv = this.getCurrentInvestigator();
    if (!inv || !inv.skills[name]) return;
    inv.skills[name].checked = checked;
    this.saveState();
  },

  rollSkillByName(encodedName) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const name = decodeURIComponent(encodedName);
    const sk = inv.skills[name];
    if (!sk) return;
    CoCDice.openRoller({ label: name, target: sk.value, kind: "skill", skillName: name });
  },

  addCustomSkill() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const html = `
      <form onsubmit="App.saveCustomSkillForm(event)" style="display:flex; flex-direction:column; gap:0.75rem;">
        <label>Nome da Especialização*
          <input type="text" id="cs-name" required placeholder="Ex: Ciência (Arqueologia Subaquática), Língua (Latim)">
        </label>
        <label>Chance Básica Inicial (%)
          <input type="text" inputmode="numeric" id="cs-base" value="1">
        </label>
        <div class="btn-group" style="justify-content:flex-end;">
          <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Adicionar Perícia</button>
        </div>
      </form>
    `;
    this.openModal("Nova Especialização", html);
  },

  saveCustomSkillForm(e) {
    e.preventDefault();
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const name = document.getElementById("cs-name").value.trim();
    if (!name) return;
    const base = this.readDigitsOnly(document.getElementById("cs-base").value) ?? 1;
    inv.skills[name] = { value: base, base, checked: false };
    this.renderSkills();
    this.saveState(false, inv);
    this.closeModal();
    CoCUtils.toast(`Perícia "${name}" adicionada!`, "success");
  },

  /* ==================== ARMAS & COMBATE (CATÁLOGO OFICIAL) ==================== */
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
                <td><input type="text" style="width:95px" value="${this.escapeAttr(w.damage)}" oninput="App.updateWeapon(${idx}, 'damage', this.value)"></td>
                <td><input type="text" style="width:75px" value="${this.escapeAttr(w.range)}" oninput="App.updateWeapon(${idx}, 'range', this.value)"></td>
                <td><input type="text" style="width:65px" value="${this.escapeAttr(w.attacks)}" oninput="App.updateWeapon(${idx}, 'attacks', this.value)"></td>
                <td><input type="text" style="width:65px" value="${this.escapeAttr(w.ammo)}" oninput="App.updateWeapon(${idx}, 'ammo', this.value)"></td>
                <td><input type="text" style="width:55px" value="${this.escapeAttr(w.malf)}" oninput="App.updateWeapon(${idx}, 'malf', this.value)"></td>
                <td class="no-print" style="white-space:nowrap;">
                  <button type="button" class="btn btn-sm btn-secondary" title="Rolar Ataque & Dano" onclick="App.rollWeaponAttack(${idx})">🎲</button>
                  <button type="button" class="btn btn-sm btn-danger" onclick="App.removeWeapon(${idx})">&times;</button>
                </td>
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
    const defaultEra = inv.era === "1870" ? "1870" : (inv.era === "modern" ? "modern" : "1920");
    const html = `
      <div class="filter-bar" style="margin-bottom:0.75rem;">
        <input type="text" id="wcat-search" placeholder="Buscar arma (ex: Colt, Winchester, Thompson)..." oninput="App.filterWeaponCatalog()" style="flex:1; min-width:200px;">
        <select id="wcat-era" onchange="App.filterWeaponCatalog()">
          <option value="all">Todas as Eras</option>
          <option value="1870" ${defaultEra === "1870" ? "selected" : ""}>Velho Oeste (1870s)</option>
          <option value="1920" ${defaultEra === "1920" ? "selected" : ""}>Anos 1920 / 1930 Pulp</option>
          <option value="modern" ${defaultEra === "modern" ? "selected" : ""}>Era Moderna</option>
        </select>
        <button class="btn btn-sm btn-outline" onclick="App.addBlankCustomWeapon()">+ Arma em Branco</button>
      </div>
      <div id="wcat-list" style="display:flex; flex-direction:column; gap:0.45rem;"></div>
    `;
    this.openModal("Catálogo de Armas (7ª Edição • Pulp • Velho Oeste)", html);
    this.filterWeaponCatalog();
  },

  filterWeaponCatalog() {
    const q = (document.getElementById("wcat-search")?.value || "").toLowerCase();
    const era = document.getElementById("wcat-era")?.value || "all";
    const listEl = document.getElementById("wcat-list");
    if (!listEl) return;

    const items = (COC_DATA.weaponsCatalog || []).map((w, idx) => ({ ...w, idx })).filter(w => {
      if (era !== "all" && w.era !== era) return false;
      if (q && !w.name.toLowerCase().includes(q) && !w.category.toLowerCase().includes(q) && !w.skill.toLowerCase().includes(q)) return false;
      return true;
    });

    listEl.innerHTML = items.length ? items.map(w => `
      <div class="skill-row" style="align-items:center;">
        <div style="flex:1; min-width:0;">
          <strong>${this.escapeHtml(w.name)}</strong> <small class="hint">[${this.escapeHtml(w.category)}]</small>
          <div style="font-size:0.82rem; color:var(--ink-muted);">
            Perícia: ${this.escapeHtml(w.skill)} • Dano: <strong>${this.escapeHtml(w.damage)}</strong> • Alcance: ${this.escapeHtml(w.range)} • Atq: ${this.escapeHtml(w.attacks)} • Mun: ${this.escapeHtml(w.ammo)} • Defeito: ${this.escapeHtml(w.malf)} • Preço: ${this.escapeHtml(w.cost)}
          </div>
        </div>
        <button class="btn btn-sm btn-primary" onclick="App.equipCatalogWeapon(${w.idx})">Equipar</button>
      </div>
    `).join("") : `<p class="hint">Nenhuma arma encontrada para este filtro.</p>`;
  },

  equipCatalogWeapon(catalogIdx) {
    const inv = this.getCurrentInvestigator();
    const item = COC_DATA.weaponsCatalog[catalogIdx];
    if (!inv || !item) return;
    inv.weapons.push({
      name: item.name,
      skill: item.skill,
      damage: item.damage,
      range: item.range,
      attacks: item.attacks,
      ammo: item.ammo,
      malf: item.malf
    });
    this.renderWeapons();
    this.saveState();
    this.closeModal();
  },

  addBlankCustomWeapon() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.weapons.push({ name: "Nova Arma", skill: "Armas de Fogo (Pistolas)", damage: "1D10", range: "15m", attacks: "1", ammo: "6", malf: "100" });
    this.renderWeapons();
    this.saveState();
    this.closeModal();
  },

  updateWeapon(idx, key, val) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.weapons[idx][key] = val;
    this.saveState();
  },

  removeWeapon(idx) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.weapons.splice(idx, 1);
    this.renderWeapons();
    this.saveState();
  },

  /* ==================== GRIMÓRIO & CRIADOR DE FEITIÇOS ESTILO CoC ==================== */
  renderSheetMagic() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.spells = inv.spells || [];
    inv.tomes = inv.tomes || [];

    document.getElementById("sheet-spells-list").innerHTML = inv.spells.length ? inv.spells.map((sp, idx) => `
      <div class="mythos-card">
        <div style="display:flex; justify-content:space-between; align-items:start; gap:0.5rem;">
          <div>
            ${sp.category ? `<span class="monster-cat">${this.escapeHtml(sp.category)}</span>` : ""}
            <h4>${this.escapeHtml(sp.name)}</h4>
          </div>
          <div class="btn-group no-print">
            <button class="btn btn-sm btn-outline" onclick="App.openSpellCreatorModal(${idx})">Editar</button>
            <button class="btn btn-sm btn-danger" onclick="App.removeSheetSpell(${idx})">&times;</button>
          </div>
        </div>
        <p class="monster-cat" style="margin-top:0.25rem;">
          Custo: ${this.escapeHtml(sp.cost || "—")} • Conjuração: ${this.escapeHtml(sp.time || "—")}
          ${sp.range ? ` • Alcance: ${this.escapeHtml(sp.range)}` : ""}
          ${sp.duration ? ` • Duração: ${this.escapeHtml(sp.duration)}` : ""}
        </p>
        ${sp.resistance ? `<p style="font-size:0.84rem; color:var(--accent-crimson); margin-top:0.2rem;"><strong>Teste / Resistência:</strong> ${this.escapeHtml(sp.resistance)}</p>` : ""}
        <p style="font-size:0.9rem; margin-top:0.35rem; white-space:pre-wrap;">${this.escapeHtml(sp.desc || "")}</p>
        ${sp.variants ? `<p style="font-size:0.84rem; margin-top:0.35rem; padding-top:0.3rem; border-top:1px dashed var(--border-ink);"><strong>Custos Alternativos / Consequências:</strong> ${this.escapeHtml(sp.variants)}</p>` : ""}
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
    inv.spells.push({
      category: "Feitiço do Mythos",
      range: "Variável",
      duration: "Instantâneo",
      resistance: "Teste Resistido de POD",
      variants: "",
      ...COC_DATA.mythosBook.spells[spellIdx]
    });
    this.renderSheetMagic();
    this.saveState();
    this.closeModal();
  },

  addCustomSpell() {
    this.openSpellCreatorModal(null);
  },

  openSpellCreatorModal(editIdx = null) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const isEdit = editIdx !== null && inv.spells && inv.spells[editIdx];
    const sp = isEdit ? inv.spells[editIdx] : {
      name: "",
      category: "Feitiço do Mythos",
      cost: "4 PM, 1D4 SAN",
      time: "Instantâneo",
      range: "10m / Toque",
      duration: "Instantâneo",
      resistance: "Teste Resistido de POD",
      desc: "",
      variants: ""
    };

    const categories = [
      "Feitiço do Mythos",
      "Contato / Convocação",
      "Portal / Viagem",
      "Bênção / Proteção",
      "Magia Xamânica [Velho Oeste]",
      "Poder Psíquico [Pulp]"
    ];

    const html = `
      <form onsubmit="App.saveCustomSpellForm(event, ${isEdit ? editIdx : "null"})" class="spell-form-grid">
        <div class="spell-form-row spell-form-2col">
          <label>Nome do Feitiço / Ritual*
            <input type="text" id="sp-name" required placeholder="Ex: Símbolo Ancestral, Murchar..." value="${this.escapeAttr(sp.name)}">
          </label>
          <label>Tradição / Categoria
            <select id="sp-cat">
              ${categories.map(c => `<option value="${c}" ${sp.category === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </label>
        </div>

        <div class="spell-form-row spell-form-3col">
          <label>Custo (PM e SAN)*
            <input type="text" id="sp-cost" required placeholder="Ex: 8 PM, 1D6 SAN" value="${this.escapeAttr(sp.cost)}">
          </label>
          <label>Tempo de Conjuração
            <input type="text" id="sp-time" placeholder="Ex: Instantâneo, 5 rodadas" value="${this.escapeAttr(sp.time)}">
          </label>
          <label>Alcance / Alvo
            <input type="text" id="sp-range" placeholder="Ex: 10m, 1 criatura" value="${this.escapeAttr(sp.range || "")}">
          </label>
        </div>

        <div class="spell-form-row spell-form-2col">
          <label>Duração
            <input type="text" id="sp-duration" placeholder="Ex: Instantâneo, 1D6 rodadas, Permanente" value="${this.escapeAttr(sp.duration || "")}">
          </label>
          <label>Teste / Resistência
            <input type="text" id="sp-res" placeholder="Ex: Teste Resistido de POD, INT Difícil" value="${this.escapeAttr(sp.resistance || "")}">
          </label>
        </div>

        <label>Efeito Arcano &amp; Mecânica*
          <textarea id="sp-desc" rows="3" required placeholder="Descreva o efeito do feitiço, dano, bônus ou condições impostas...">${this.escapeHtml(sp.desc || "")}</textarea>
        </label>

        <label>Custos Alternativos / Conjuração Forçada / Variantes
          <textarea id="sp-variants" rows="2" placeholder="Opcional: sacrifício de PV, versão mais potente com mais PM, efeito de falha...">${this.escapeHtml(sp.variants || "")}</textarea>
        </label>

        <div class="btn-group" style="justify-content:flex-end; margin-top:0.35rem;">
          <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">${isEdit ? "Salvar Alterações" : "Adicionar ao Grimório"}</button>
        </div>
      </form>
    `;
    this.openModal(isEdit ? "Editar Feitiço / Ritual" : "Novo Feitiço / Ritual do Mythos", html);
  },

  saveCustomSpellForm(e, editIdx) {
    e.preventDefault();
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.spells = inv.spells || [];

    const spellObj = {
      name: document.getElementById("sp-name").value.trim(),
      category: document.getElementById("sp-cat").value,
      cost: document.getElementById("sp-cost").value.trim(),
      time: document.getElementById("sp-time").value.trim() || "Instantâneo",
      range: document.getElementById("sp-range").value.trim(),
      duration: document.getElementById("sp-duration").value.trim(),
      resistance: document.getElementById("sp-res").value.trim(),
      desc: document.getElementById("sp-desc").value.trim(),
      variants: document.getElementById("sp-variants").value.trim()
    };

    if (editIdx !== null && inv.spells[editIdx]) {
      inv.spells[editIdx] = spellObj;
    } else {
      inv.spells.push(spellObj);
    }

    this.renderSheetMagic();
    this.saveState();
    this.closeModal();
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
    const html = `
      <form onsubmit="App.saveSheetTomeForm(event)" class="spell-form-grid">
        <label>Título do Tomo ou Artefato*
          <input type="text" id="tm-name" required placeholder="Ex: Necronomicon (Tradução de Olaus Wormius)">
        </label>
        <label>Idioma &amp; Tempo de Estudo
          <input type="text" id="tm-lang" placeholder="Ex: Latim • 34 semanas (12 concluídas)">
        </label>
        <label>Notas, Ganho de Mythos &amp; Feitiços Contidos
          <textarea id="tm-notes" rows="3" placeholder="Anotações de leitura, perda de Sanidade, propriedades arcanas..."></textarea>
        </label>
        <div class="btn-group" style="justify-content:flex-end;">
          <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">Registrar Tomo / Artefato</button>
        </div>
      </form>
    `;
    this.openModal("Registrar Tomo Arcano ou Artefato", html);
  },

  saveSheetTomeForm(e) {
    e.preventDefault();
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.tomes = inv.tomes || [];
    const name = document.getElementById("tm-name").value.trim();
    const lang = document.getElementById("tm-lang").value.trim();
    const notes = document.getElementById("tm-notes").value.trim();
    inv.tomes.push({
      name,
      notes: lang ? `[${lang}] ${notes}` : notes
    });
    this.renderSheetMagic();
    this.saveState();
    this.closeModal();
  },

  removeSheetTome(idx) {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.tomes.splice(idx, 1);
    this.renderSheetMagic();
    this.saveState();
  },

  /* ==================== MONTARIAS & VEÍCULOS ==================== */
  getMountsAndVehiclesCatalog() {
    return [
      { kind: "Montaria", name: "Cavalo de Montaria (Padrão)", mov: 11, hp: 19, body: 3, armor: "0", str: 140, notes: "Obediência: Cavalgar ou Treinar Animais. Coice/Mordida 25% (1D8+DX)." },
      { kind: "Montaria", name: "Cavalo de Montaria (Qualidade Superior)", mov: 12, hp: 22, body: 3, armor: "0", str: 150, notes: "Mais rápido em perseguições; obedece com mais facilidade." },
      { kind: "Montaria", name: "Mula", mov: 10, hp: 16, body: 3, armor: "0", str: 140, notes: "Resistente e firme em trilhas difíceis. Coice/Mordida 20% (1D6+DX)." },
      { kind: "Montaria", name: "Burro / Jumento", mov: 9, hp: 14, body: 2, armor: "0", str: 110, notes: "Obediência exige Cavalgar ou Treinar Animais Difícil." },
      { kind: "Veículo", name: "Charrete / Buggy (1 Cavalo)", mov: 10, hp: 25, body: 4, armor: "0 (1–2 pass.)", str: 0, notes: "Perícia: Conduzir Carroça/Diligência. Leve e ágil em estradas." },
      { kind: "Veículo", name: "Carroça Leve / Pesada", mov: 10, hp: 45, body: 6, armor: "0 (4–6 pass.)", str: 0, notes: "Perícia: Conduzir Carroça/Diligência. Boa carga para suprimentos." },
      { kind: "Veículo", name: "Diligência Concord (4–6 Cavalos)", mov: 10, hp: 60, body: 7, armor: "1 (4–6 pass.)", str: 0, notes: "Blindagem 1 para passageiros contra ataques externos." },
      { kind: "Veículo", name: "Trem / Locomotiva", mov: 12, hp: 100, body: 12, armor: "1 (vários)", str: 0, notes: "Alta velocidade e Corpo 12; perigos em curvas, pontes e trilhos." }
    ];
  },

  renderMountsAndVehicles() {
    const inv = this.getCurrentInvestigator();
    const wrap = document.getElementById("mounts-vehicles-list");
    if (!inv || !wrap) return;
    inv.mountsVehicles = inv.mountsVehicles || [];

    if (!inv.mountsVehicles.length) {
      wrap.innerHTML = `<div class="empty-state" style="padding:1.25rem;"><p>Nenhuma montaria ou veículo registrado ainda.</p></div>`;
      return;
    }

    wrap.innerHTML = inv.mountsVehicles.map((item, idx) => `
      <div class="derived-card mount-vehicle-card">
        <div class="section-subbar" style="margin-bottom:0.35rem;">
          <div>
            <span class="monster-cat">${this.escapeHtml(item.kind || "Montaria / Veículo")}</span>
            <h4 style="margin:0;">${this.escapeHtml(item.name || "Sem Nome")}</h4>
          </div>
          <button class="btn btn-sm btn-danger no-print" onclick="App.removeMountVehicle(${idx})">&times;</button>
        </div>
        <div class="derived-controls">
          <label>PV Atual <input type="text" inputmode="numeric" value="${item.hpCur ?? item.hpMax ?? 15}" oninput="App.updateMountVehicleNum(${idx}, 'hpCur', this.value)"></label>
          <label>PV Máx <input type="text" inputmode="numeric" value="${item.hpMax ?? 15}" oninput="App.updateMountVehicleNum(${idx}, 'hpMax', this.value)"></label>
          <label>MOV <input type="text" inputmode="numeric" value="${item.mov ?? 10}" oninput="App.updateMountVehicleNum(${idx}, 'mov', this.value)"></label>
          <label>Corpo <input type="text" inputmode="numeric" value="${item.body ?? 3}" oninput="App.updateMountVehicleNum(${idx}, 'body', this.value)"></label>
        </div>
        <div class="derived-controls" style="margin-bottom:0.35rem;">
          <label>Blindagem <input type="text" value="${this.escapeAttr(item.armor || "0")}" oninput="App.updateMountVehicleField(${idx}, 'armor', this.value)"></label>
          <label>FOR (se montaria) <input type="text" inputmode="numeric" value="${item.str ?? 0}" oninput="App.updateMountVehicleNum(${idx}, 'str', this.value)"></label>
        </div>
        <label style="display:block; font-size:0.78rem; font-weight:700; color:var(--ink-muted);">Notas &amp; Obediência
          <input type="text" style="width:100%; font-weight:400;" value="${this.escapeAttr(item.notes || "")}" oninput="App.updateMountVehicleField(${idx}, 'notes', this.value)">
        </label>
      </div>
    `).join("");
  },

  openMountVehiclePicker() {
    const catalog = this.getMountsAndVehiclesCatalog();
    const html = `
      <p class="hint" style="margin-bottom:0.75rem;">Escolha uma montaria ou veículo do Velho Oeste / viagens ou crie um personalizado:</p>
      <div style="display:flex; flex-direction:column; gap:0.45rem; margin-bottom:0.75rem;">
        ${catalog.map((m, idx) => `
          <div class="skill-row" style="align-items:center;">
            <div style="flex:1; min-width:0;">
              <strong>${this.escapeHtml(m.name)}</strong> <small class="hint">[${this.escapeHtml(m.kind)}]</small>
              <div style="font-size:0.82rem; color:var(--ink-muted);">
                PV: <strong>${m.hp}</strong> • MOV: <strong>${m.mov}</strong> • Corpo: <strong>${m.body}</strong> • Blindagem: ${this.escapeHtml(m.armor)}
                ${m.str ? ` • FOR: ${m.str}` : ""}
              </div>
              <div style="font-size:0.8rem;">${this.escapeHtml(m.notes)}</div>
            </div>
            <button class="btn btn-sm btn-primary" onclick="App.addCatalogMountVehicle(${idx})">Adicionar</button>
          </div>
        `).join("")}
      </div>
      <button class="btn btn-sm btn-outline" onclick="App.addCustomMountVehicle()">+ Montaria / Veículo Personalizado</button>
    `;
    this.openModal("Catálogo de Montarias & Veículos", html);
  },

  addCatalogMountVehicle(idx) {
    const inv = this.getCurrentInvestigator();
    const item = this.getMountsAndVehiclesCatalog()[idx];
    if (!inv || !item) return;
    inv.mountsVehicles = inv.mountsVehicles || [];
    inv.mountsVehicles.push({
      kind: item.kind,
      name: item.name,
      hpCur: item.hp,
      hpMax: item.hp,
      mov: item.mov,
      body: item.body,
      armor: item.armor,
      str: item.str,
      notes: item.notes
    });
    this.renderMountsAndVehicles();
    this.saveState();
    this.closeModal();
  },

  addCustomMountVehicle() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.mountsVehicles = inv.mountsVehicles || [];
    inv.mountsVehicles.push({
      kind: "Veículo / Montaria",
      name: "Nova Montaria ou Veículo",
      hpCur: 15,
      hpMax: 15,
      mov: 10,
      body: 3,
      armor: "0",
      str: 0,
      notes: ""
    });
    this.renderMountsAndVehicles();
    this.saveState();
    this.closeModal();
  },

  updateMountVehicleNum(idx, key, rawVal) {
    const inv = this.getCurrentInvestigator();
    if (!inv || !inv.mountsVehicles?.[idx]) return;
    const parsed = this.readDigitsOnly(rawVal);
    inv.mountsVehicles[idx][key] = parsed === null ? 0 : parsed;
    this.saveState();
  },

  updateMountVehicleField(idx, key, val) {
    const inv = this.getCurrentInvestigator();
    if (!inv || !inv.mountsVehicles?.[idx]) return;
    inv.mountsVehicles[idx][key] = val;
    this.saveState();
  },

  removeMountVehicle(idx) {
    const inv = this.getCurrentInvestigator();
    if (!inv || !inv.mountsVehicles) return;
    inv.mountsVehicles.splice(idx, 1);
    this.renderMountsAndVehicles();
    this.saveState();
  },

  /* ==================== ANTECEDENTES & EDITOR DEDICADO ==================== */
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
      const val = inv.backstory[f.key] || "";
      return `
        <div class="backstory-item ${isKey ? "key-connection" : ""}">
          <div class="backstory-head">
            <label>${f.label}</label>
            ${f.canKey ? `<span class="star-btn ${isKey ? "active" : ""}">★</span>` : ""}
          </div>
          <p style="font-size:0.94rem; white-space:pre-wrap;">${val ? this.escapeHtml(val) : '<span class="hint">Não preenchido.</span>'}</p>
        </div>
      `;
    }).join("");
  },

  openBackstoryEditorModal() {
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

    const html = `
      <form onsubmit="App.saveBackstoryEditor(event)" style="display:flex; flex-direction:column; gap:0.75rem;">
        <label>Conexão-Chave (★)
          <select id="ed-key-conn">
            ${fields.filter(f => f.canKey).map(f => `<option value="${f.key}" ${inv.keyConnection===f.key?"selected":""}>${f.label}</option>`).join("")}
          </select>
        </label>
        ${fields.map(f => `
          <label style="font-weight:700;">${f.label}
            <textarea id="ed-bs-${f.key}" rows="2" style="width:100%;">${this.escapeHtml(inv.backstory[f.key] || "")}</textarea>
          </label>
        `).join("")}
        <button type="submit" class="btn btn-primary">Salvar Antecedentes</button>
      </form>
    `;
    this.openModal("Editar Antecedentes", html);
  },

  saveBackstoryEditor(e) {
    e.preventDefault();
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.keyConnection = document.getElementById("ed-key-conn").value;
    ["personalDesc", "ideology", "significantPeople", "meaningfulLocations", "treasuredPossessions", "traits", "injuriesScars", "phobiasManias"].forEach(k => {
      inv.backstory[k] = document.getElementById(`ed-bs-${k}`).value;
    });
    this.renderBackstory();
    this.syncInvestigatorToJoinedCampaigns(inv);
    this.saveState();
    this.closeModal();
  },

  /* ==================== FASE DE DESENVOLVIMENTO ==================== */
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



  rollWeaponAttack(idx) {
    const inv = this.getCurrentInvestigator();
    if (!inv || !inv.weapons[idx]) return;
    const w = inv.weapons[idx];
    const sk = inv.skills[w.skill];
    const target = sk ? sk.value : 25;
    CoCDice.openRoller({
      label: `Ataque: ${w.name} (${w.skill})`,
      target,
      kind: sk ? "skill" : "weapon",
      skillName: sk ? w.skill : null,
      damageExpr: w.damage || "1D3"
    });
  },

  /* ==================== RASTREADOR DE SANIDADE & LOUCURA ==================== */
  renderSanityTracker() {
    const inv = this.getCurrentInvestigator();
    const box = document.getElementById("sanity-tracker-box");
    if (!inv || !box) return;

    const dayStart = typeof inv.sanDayStart === "number" ? inv.sanDayStart : (inv.sanCurrent ?? inv.attrs.POD);
    const cur = inv.sanCurrent ?? inv.attrs.POD;
    const dailyLost = Math.max(0, dayStart - cur);
    const threshold = Math.max(1, Math.floor(dayStart / 5));
    const pct = Math.min(100, Math.round((dailyLost / threshold) * 100));
    const hitIndef = dailyLost >= threshold;
    const phobias = inv.phobiasList || [];

    box.innerHTML = `
      <div class="san-daily-row">
        <span>Perda diária (⅕ de ${dayStart}): <strong style="color:${hitIndef ? "var(--accent-crimson)" : "inherit"};">${dailyLost} / ${threshold}</strong></span>
        <div class="btn-group no-print">
          <button type="button" class="btn btn-sm btn-outline" onclick="App.openSanityLossModal()">- Perder SAN</button>
          <button type="button" class="btn btn-sm btn-outline" title="Reinicia o contador diário de ⅕" onclick="App.resetSanityDay()">Novo Dia</button>
        </div>
      </div>
      <div class="camp-bar-track" style="margin:0.35rem 0;">
        <div class="camp-bar-fill ${hitIndef ? "hp" : "san"}" style="width:${pct}%"></div>
        <em>${hitIndef ? "LIMITE ⅕ ATINGIDO — INSANIDADE INDEFINIDA" : `${pct}% do limite diário`}</em>
      </div>
      <div class="san-phobias-row">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap;">
          <small class="hint"><strong>Fobias / Manias (${phobias.length}):</strong></small>
          <div class="btn-group no-print">
            <button type="button" class="btn btn-sm btn-outline" onclick="App.addPhobiaManiaModal()">+ Fobia/Mania</button>
            <button type="button" class="btn btn-sm btn-secondary" onclick="App.rollBoutOfMadness()">⚡ Acesso de Loucura</button>
          </div>
        </div>
        ${phobias.length ? `<div class="phobia-tags">${phobias.map((p, idx) => `<span class="phobia-tag">${this.escapeHtml(p)} <button type="button" class="no-print" onclick="App.removePhobiaMania(${idx})">&times;</button></span>`).join("")}</div>` : `<small class="hint">Nenhuma fobia ou mania ativa.</small>`}
      </div>
    `;
  },

  resetSanityDay() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    inv.sanDayStart = inv.sanCurrent ?? inv.attrs.POD;
    this.renderSanityTracker();
    this.saveState(false, inv);
    this.syncInvestigatorToJoinedCampaigns(inv);
    CoCUtils.toast(`Novo dia iniciado! Limite ⅕ diário recalculado a partir de ${inv.sanDayStart} SAN.`, "info");
  },

  openSanityLossModal() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const html = `
      <form onsubmit="App.applySanityLossForm(event)" style="display:flex; flex-direction:column; gap:0.75rem;">
        <p class="hint">SAN Atual: <strong>${inv.sanCurrent}</strong> | Limite diário (⅕): <strong>${Math.max(1, Math.floor((inv.sanDayStart ?? inv.sanCurrent) / 5))}</strong></p>
        <label>Perda de SAN (número fixo ou dado, ex: <code>4</code>, <code>1D6</code>, <code>1D10</code>)
          <input type="text" id="san-loss-expr" value="1D6" required>
        </label>
        <div class="btn-group" style="justify-content:flex-end;">
          <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancelar</button>
          <button type="submit" class="btn btn-danger">Aplicar Perda de SAN</button>
        </div>
      </form>
    `;
    this.openModal("Aplicar Perda de Sanidade", html);
  },

  applySanityLossForm(e) {
    e.preventDefault();
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const expr = document.getElementById("san-loss-expr").value.trim();
    const rolled = CoCDice.rollDamageExpr(expr, "0");
    const loss = rolled.total;
    if (typeof inv.sanDayStart !== "number") inv.sanDayStart = inv.sanCurrent;
    inv.sanCurrent = Math.max(0, (inv.sanCurrent || 0) - loss);

    const dailyLost = Math.max(0, inv.sanDayStart - inv.sanCurrent);
    const threshold = Math.max(1, Math.floor(inv.sanDayStart / 5));

    if (dailyLost >= threshold) inv.indefInsane = true;
    else if (loss >= 5) inv.tempInsane = true;

    document.getElementById("f-temp-insane").checked = !!inv.tempInsane;
    document.getElementById("f-indef-insane").checked = !!inv.indefInsane;

    this.recalcDerived();
    this.saveState(false, inv);
    this.syncInvestigatorToJoinedCampaigns(inv);

    if (loss >= 5 || dailyLost >= threshold) {
      const msg = dailyLost >= threshold
        ? `Perdeu ${loss} SAN (${rolled.breakdown}). Perda diária (${dailyLost}/${threshold}) atingiu ⅕: INSANIDADE INDEFINIDA!`
        : `Perdeu ${loss} SAN (${rolled.breakdown}) de uma vez (≥5)! Faça um teste de INT (${inv.attrs.INT}%) para evitar Insanidade Temporária.`;
      const html = `
        <p style="margin-bottom:0.9rem;">${this.escapeHtml(msg)}</p>
        <div class="btn-group" style="justify-content:flex-end;">
          <button type="button" class="btn btn-outline" onclick="App.closeModal()">Fechar</button>
          <button type="button" class="btn btn-secondary" onclick="App.rollBoutOfMadness()">⚡ Rolar Acesso de Loucura</button>
          <button type="button" class="btn btn-primary" onclick="CoCDice.openRoller({ label: 'INT (Evitar Insanidade Temp.)', target: ${inv.attrs.INT}, kind: 'attribute' })">🎲 Rolar INT (${inv.attrs.INT}%)</button>
        </div>
      `;
      this.openModal("Choque de Sanidade!", html);
    } else {
      this.closeModal();
      CoCUtils.toast(`-${loss} SAN (${rolled.breakdown}). SAN atual: ${inv.sanCurrent}.`, "info");
    }
  },

  addPhobiaManiaModal() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    CoCUtils.promptDialog(
      "Registrar Fobia ou Mania",
      "Descreva a Fobia ou Mania (ex: Claustrofobia, Piromania, Agorafobia):",
      "Ex: Aracnofobia",
      "",
      (val) => {
        if (!val) return;
        inv.phobiasList = inv.phobiasList || [];
        inv.phobiasList.push(val);
        this.renderSanityTracker();
        this.saveState(false, inv);
        this.syncInvestigatorToJoinedCampaigns(inv);
      },
      "Adicionar"
    );
  },

  removePhobiaMania(idx) {
    const inv = this.getCurrentInvestigator();
    if (!inv || !inv.phobiasList) return;
    inv.phobiasList.splice(idx, 1);
    this.renderSanityTracker();
    this.saveState(false, inv);
    this.syncInvestigatorToJoinedCampaigns(inv);
  },

  rollBoutOfMadness() {
    const table = [
      "Amnésia: O investigador não se lembra de nada desde que chegou ao local seguro pela última vez.",
      "Deficiência Psicossomática: Cegueira, surdez ou perda de uso de membro(s) por 1D10 rodadas.",
      "Violência: Onda de fúria vermelha; ataca amigos e inimigos indiscriminadamente por 1D10 rodadas.",
      "Paranoia: Todos estão conspirando contra você; ninguém é confiável por 1D10 rodadas.",
      "Pessoa Significativa: Confunde alguém presente com sua Conexão-Chave e age de acordo.",
      "Desmaio: Desaba inconsciente por 1D10 rodadas.",
      "Fuga em Pânico: Corre desesperadamente para longe da fonte do horror por 1D10 rodadas.",
      "Histeria / Explosão Emocional: Gritos, risos incontroláveis ou choro compulsivo por 1D10 rodadas.",
      "Fobia Desenvolvida: Adquire uma nova fobia imediata ligada ao horror presenciado.",
      "Mania Desenvolvida: Adquire uma nova mania imediata e compulsiva."
    ];
    const roll = Math.floor(Math.random() * 10);
    const html = `
      <div class="dice-result-card tier-fumble" style="margin-bottom:0.85rem;">
        <div class="dice-big-number">${roll + 1}</div>
        <div class="dice-tier-label">Acesso de Loucura (1D10)</div>
      </div>
      <p style="line-height:1.55; margin-bottom:1rem;">${this.escapeHtml(table[roll])}</p>
      <div class="btn-group" style="justify-content:flex-end;">
        <button type="button" class="btn btn-secondary" onclick="App.rollBoutOfMadness()">Rolar Novamente</button>
        <button type="button" class="btn btn-primary" onclick="App.closeModal()">Fechar</button>
      </div>
    `;
    this.openModal("Tabela de Acesso de Loucura", html);
  }
};
