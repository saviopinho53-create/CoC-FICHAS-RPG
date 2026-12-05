/* ==========================================================================
   WIZARD DE CRIAÇÃO DE INVESTIGADOR (5 ETAPAS — CAPÍTULO 3)
   ========================================================================== */

window.CoCWizardMethods = {
  buildSkillsMapForMode(mode, attrs, usePulpTalents = false) {
    const skills = {};
    COC_DATA.baseSkills.forEach(s => {
      if (s.ddt && mode !== "ddt") return;
      if (s.pulpPsychic && mode !== "pulp" && !usePulpTalents) return;

      let baseVal = s.base;
      if (mode === "ddt" && typeof s.ddtBase === "number") baseVal = s.ddtBase;
      if (baseVal === "HALF_DES") baseVal = this.half(attrs.DES);
      if (baseVal === "EDU") baseVal = attrs.EDU;

      skills[s.name] = {
        value: baseVal,
        base: baseVal,
        occSpent: 0,
        arqSpent: 0,
        intSpent: 0,
        checked: false
      };
    });
    return skills;
  },

  startWizard() {
    const attrs = { FOR: 50, CON: 50, TAM: 65, DES: 50, APA: 50, INT: 65, POD: 50, EDU: 65 };
    const skills = this.buildSkillsMapForMode("standard", attrs, false);

    this.state.wizard = {
      step: 1,
      eduChecksDone: 0,
      data: {
        id: "inv_" + Date.now(),
        ownerUid: this.state.user ? this.state.user.uid : "local",
        ownerEmail: this.state.user ? this.state.user.email : "",
        mode: "standard",
        era: "1920",
        doubleHp: false,
        usePulpOptions: false,
        civilWarVet: false,
        archetypeId: "adventurer",
        coreAttr: "DES",
        talents: [],
        name: "",
        player: this.state.user ? (this.state.user.displayName || this.state.user.email.split("@")[0]) : "",
        occupationId: "detetive",
        age: 28,
        gender: "",
        residence: "Arkham, MA",
        birthplace: "",
        attrs,
        luck: 50,
        skills,
        weapons: [
          { name: "Desarmado", skill: "Lutar (Briga)", damage: "1D3+DX", range: "Toque", attacks: "1", ammo: "—", malf: "—" }
        ],
        spells: [],
        tomes: [],
        mountsVehicles: [],
        backstory: {
          personalDesc: "", ideology: "", significantPeople: "", meaningfulLocations: "",
          treasuredPossessions: "", traits: "", injuriesScars: "", phobiasManias: ""
        },
        keyConnection: "significantPeople",
        equipment: "",
        notes: ""
      }
    };

    this.navigate("wizard");
    this.renderWizard();
  },

  onWizardModeChange(newMode) {
    const w = this.state.wizard.data;
    w.mode = newMode;
    if (newMode === "pulp") {
      w.era = "1930";
      w.doubleHp = true;
      w.usePulpOptions = true;
      w.civilWarVet = false;
      w.occupationId = "detetive";
      if (!w.residence || w.residence === "Pawheton, DT") w.residence = "Nova York, NY";
    } else if (newMode === "ddt") {
      w.era = "1870";
      w.doubleHp = false;
      w.usePulpOptions = false;
      w.occupationId = "ddt_homem_lei";
      w.residence = "Pawheton, DT";
    } else {
      w.era = "1920";
      w.doubleHp = false;
      w.usePulpOptions = false;
      w.civilWarVet = false;
      w.occupationId = "detetive";
      w.residence = "Arkham, MA";
    }
    w.skills = this.buildSkillsMapForMode(w.mode, w.attrs, w.usePulpOptions);
    this.renderWizard();
  },

  onWizardTogglePulpOptions(checked) {
    const w = this.state.wizard.data;
    w.usePulpOptions = checked;
    if (checked) w.doubleHp = true;
    w.skills = this.buildSkillsMapForMode(w.mode, w.attrs, w.usePulpOptions);
    this.renderWizard();
  },

  cancelWizard() {
    CoCUtils.confirmDialog("Descartar Criação", "Descartar o progresso da criação deste investigador?", () => {
      this.state.wizard = null;
      this.navigate("investigators");
    }, "Descartar");
  },

  goWizardStep(stepNum) {
    if (!this.state.wizard) return;
    this.state.wizard.step = stepNum;
    this.renderWizard();
  },

  wizardPrev() {
    if (!this.state.wizard) return;
    if (this.state.wizard.step > 1) {
      this.state.wizard.step--;
      this.renderWizard();
    }
  },

  wizardNext() {
    if (!this.state.wizard) return;
    if (this.state.wizard.step < 5) {
      this.state.wizard.step++;
      this.renderWizard();
    } else {
      this.finishWizard();
    }
  },

  wizardRollAllAttributes() {
    const w = this.state.wizard.data;
    const isPulp = w.mode === "pulp";
    w.attrs = {
      FOR: this.rollDice(3, 6) * 5,
      CON: this.rollDice(3, 6) * 5,
      TAM: (this.rollDice(2, 6) + 6) * 5,
      DES: this.rollDice(3, 6) * 5,
      APA: this.rollDice(3, 6) * 5,
      INT: (this.rollDice(2, 6) + 6) * 5,
      POD: this.rollDice(3, 6) * 5,
      EDU: (this.rollDice(2, 6) + 6) * 5
    };
    if (isPulp && w.coreAttr && w.attrs[w.coreAttr] !== undefined) {
      w.attrs[w.coreAttr] = (this.rollDice(1, 6) + 13) * 5;
    }
    if (isPulp) {
      w.luck = (this.rollDice(2, 6) + 6) * 5;
    } else {
      w.luck = w.age <= 19
        ? Math.max(this.rollDice(3, 6) * 5, this.rollDice(3, 6) * 5)
        : this.rollDice(3, 6) * 5;
    }
    this.syncWizardSkillBases();
    this.renderWizard();
  },

  wizardQuickFireAttributes() {
    const w = this.state.wizard.data;
    if (w.mode === "pulp") {
      w.attrs = { FOR: 60, CON: 70, TAM: 60, DES: 80, APA: 50, INT: 60, POD: 50, EDU: 40 };
      if (w.coreAttr && w.attrs[w.coreAttr] !== undefined) w.attrs[w.coreAttr] = 90;
      w.luck = (this.rollDice(2, 6) + 6) * 5;
    } else {
      w.attrs = { FOR: 50, CON: 60, TAM: 60, DES: 70, APA: 50, INT: 80, POD: 50, EDU: 40 };
      w.luck = this.rollDice(3, 6) * 5;
    }
    this.syncWizardSkillBases();
    this.renderWizard();
  },

  syncWizardSkillBases() {
    const w = this.state.wizard.data;
    if (w.skills["Esquivar"]) {
      const nb = this.half(w.attrs.DES);
      w.skills["Esquivar"].base = nb;
      w.skills["Esquivar"].value = Math.min(99, nb + (w.skills["Esquivar"].occSpent || 0) + (w.skills["Esquivar"].arqSpent || 0) + (w.skills["Esquivar"].intSpent || 0));
    }
    if (w.skills["Língua (Nativa)"]) {
      w.skills["Língua (Nativa)"].base = w.attrs.EDU;
      w.skills["Língua (Nativa)"].value = Math.min(99, w.attrs.EDU + (w.skills["Língua (Nativa)"].occSpent || 0) + (w.skills["Língua (Nativa)"].arqSpent || 0) + (w.skills["Língua (Nativa)"].intSpent || 0));
    }
  },

  wizardRollEduCheck() {
    const w = this.state.wizard.data;
    const roll = this.rollDice(1, 100);
    this.state.wizard.eduChecksDone++;
    if (roll > w.attrs.EDU) {
      const gain = this.rollDice(1, 10);
      w.attrs.EDU = Math.min(99, w.attrs.EDU + gain);
      this.syncWizardSkillBases();
      alert(`Tirou ${roll} (> ${w.attrs.EDU - gain}): EDU aumentou em +${gain} para ${w.attrs.EDU}%!`);
    } else {
      alert(`Tirou ${roll} (≤ ${w.attrs.EDU}): Sem aumento em EDU.`);
    }
    this.renderWizard();
  },

  onWizardAttrLive(key, inputEl) {
    if (!this.state.wizard) return;
    const parsed = this.readDigitsOnly(inputEl.value);
    this.state.wizard.data.attrs[key] = parsed === null ? 0 : parsed;
    this.syncWizardSkillBases();
    this.updateWizardComputedPreview();
  },

  onWizardAgeLive(inputEl) {
    if (!this.state.wizard) return;
    const parsed = this.readDigitsOnly(inputEl.value);
    this.state.wizard.data.age = parsed === null ? 0 : parsed;
    this.updateWizardComputedPreview();
  },

  onWizardLuckLive(inputEl) {
    if (!this.state.wizard) return;
    const parsed = this.readDigitsOnly(inputEl.value);
    this.state.wizard.data.luck = parsed === null ? 0 : parsed;
  },

  onWizardSkillPoolLive(encodedName, pool, inputEl) {
    if (!this.state.wizard) return;
    const name = decodeURIComponent(encodedName);
    const sk = this.state.wizard.data.skills[name];
    if (!sk) return;
    const parsed = this.readDigitsOnly(inputEl.value);
    const pts = parsed === null ? 0 : Math.max(0, parsed);

    if (pool === "occ") sk.occSpent = pts;
    else if (pool === "arq") sk.arqSpent = pts;
    else sk.intSpent = pts;

    const total = Math.min(99, (sk.base || 0) + (sk.occSpent || 0) + (sk.arqSpent || 0) + (sk.intSpent || 0));
    sk.value = total;

    const totalEl = document.getElementById("wtotal-" + encodedName);
    const fracEl = document.getElementById("wfrac-" + encodedName);
    if (totalEl) totalEl.textContent = `${total}%`;
    if (fracEl) fracEl.textContent = `${this.half(total)}/${this.fifth(total)}`;
    this.updateWizardPointsSummary();
  },

  toggleWizardTalent(talentId) {
    const w = this.state.wizard.data;
    w.talents = w.talents || [];
    if (w.talents.includes(talentId)) {
      w.talents = w.talents.filter(t => t !== talentId);
    } else {
      w.talents.push(talentId);
    }
    this.renderWizard();
  },

  updateWizardComputedPreview() {
    if (!this.state.wizard || this.state.wizard.step !== 1) return;
    const w = this.state.wizard.data;
    ["FOR", "CON", "TAM", "DES", "APA", "INT", "POD", "EDU"].forEach(k => {
      const f = document.getElementById(`wattr-frac-${k}`);
      if (f) f.innerHTML = `<span>½: <strong>${this.half(w.attrs[k])}</strong></span><span>⅕: <strong>${this.fifth(w.attrs[k])}</strong></span>`;
    });
    const box = document.getElementById("wiz-derived-preview");
    if (box) {
      const hpMax = this.calcMaxHP(w);
      const mpMax = this.fifth(w.attrs.POD);
      const mov = this.calcMOV(w.attrs.FOR, w.attrs.DES, w.attrs.TAM, w.age || 25, w.mode);
      const { db, build } = this.calcDamageBonusAndBuild(w.attrs.FOR, w.attrs.TAM);
      box.innerHTML = `
        <strong>Modificador de Idade (${w.age || 0} anos):</strong> ${w.mode === "pulp" ? "Pulp Cthulhu não aplica penalidades ou bônus de idade." : this.getAgeRuleSummary(w.age || 25)}
        <div class="combat-stats-row" style="margin-top:0.75rem; margin-bottom:0;">
          <div class="stat-pill">PV Máx: <strong>${hpMax}</strong></div>
          <div class="stat-pill">Sanidade Inicial: <strong>${w.attrs.POD}</strong></div>
          <div class="stat-pill">Pontos de Magia: <strong>${mpMax}</strong></div>
          <div class="stat-pill">Sorte: <input type="text" inputmode="numeric" style="width:65px; margin:0;" value="${w.luck}" oninput="App.onWizardLuckLive(this)"></div>
          <div class="stat-pill">MOV: <strong>${mov}</strong></div>
          <div class="stat-pill">DX / Corpo: <strong>${db} / ${build}</strong></div>
        </div>
      `;
    }
  },

  updateWizardPointsSummary() {
    if (!this.state.wizard || this.state.wizard.step !== 3) return;
    const w = this.state.wizard.data;
    const occMax = this.calcOccPointsMax(w.occupationId, w.attrs);
    const arqMax = w.mode === "pulp" ? 100 : 0;
    const intMax = (w.attrs.INT * 2) + (w.mode === "ddt" && w.civilWarVet ? 70 : 0);

    let occUsed = 0;
    let arqUsed = 0;
    let intUsed = 0;
    Object.keys(w.skills).forEach(name => {
      const sk = w.skills[name];
      occUsed += Number(sk.occSpent) || 0;
      arqUsed += Number(sk.arqSpent) || 0;
      intUsed += Number(sk.intSpent) || 0;
    });

    const occUsedEl = document.getElementById("w-occ-used");
    const arqUsedEl = document.getElementById("w-arq-used");
    const intUsedEl = document.getElementById("w-int-used");
    if (occUsedEl) {
      occUsedEl.textContent = occUsed;
      occUsedEl.style.color = occUsed > occMax ? "var(--accent-crimson)" : "";
    }
    if (arqUsedEl) {
      arqUsedEl.textContent = arqUsed;
      arqUsedEl.style.color = arqUsed > arqMax ? "var(--accent-crimson)" : "";
    }
    if (intUsedEl) {
      intUsedEl.textContent = intUsed;
      intUsedEl.style.color = intUsed > intMax ? "var(--accent-crimson)" : "";
    }
  },

  getAgeRuleSummary(age) {
    const a = Number(age) || 25;
    if (a <= 19) return "15–19 anos: Reduza 5 pts entre FOR e TAM; reduza 5 pts de EDU; jogue Sorte 2× e use o maior.";
    if (a <= 39) return "20–39 anos: Faça 1 verificação de melhoria para EDU.";
    if (a <= 49) return "40–49 anos: Faça 2 melhorias em EDU; reduza 5 pts entre FOR/CON/DES; reduza 5 APA (-1 MOV).";
    if (a <= 59) return "50–59 anos: Faça 3 melhorias em EDU; reduza 10 pts entre FOR/CON/DES; reduza 10 APA (-2 MOV).";
    if (a <= 69) return "60–69 anos: Faça 4 melhorias em EDU; reduza 20 pts entre FOR/CON/DES; reduza 15 APA (-3 MOV).";
    if (a <= 79) return "70–79 anos: Faça 4 melhorias em EDU; reduza 40 pts entre FOR/CON/DES; reduza 20 APA (-4 MOV).";
    return "80–90 anos: Faça 4 melhorias em EDU; reduza 80 pts entre FOR/CON/DES; reduza 25 APA (-5 MOV).";
  },

  renderWizard() {
    const wiz = this.state.wizard;
    if (!wiz) return;
    const w = wiz.data;
    const step = wiz.step;

    const stepTitles = [
      "1. Sistema & Atributos",
      w.mode === "pulp" ? "2. Arquétipo, Talentos & Ocupação" : "2. Ocupação & Opções",
      "3. Perícias",
      "4. Antecedentes",
      "5. Finanças & Revisão"
    ];

    document.getElementById("wizard-stepper").innerHTML = stepTitles.map((label, idx) => {
      const sNum = idx + 1;
      const cls = sNum === step ? "active" : (sNum < step ? "done" : "");
      return `<div class="wiz-step-pill ${cls}" onclick="App.goWizardStep(${sNum})">${label}</div>`;
    }).join("");

    document.getElementById("wiz-prev-btn").style.visibility = step === 1 ? "hidden" : "visible";
    document.getElementById("wiz-next-btn").textContent = step === 5 ? "Concluir & Abrir Ficha ✓" : "Próxima Etapa →";

    const titlesFull = [
      "Etapa 1 de 5: Sistema, Identidade & Atributos",
      w.mode === "pulp" ? "Etapa 2 de 5: Arquétipo Pulp, Talentos & Ocupação" : "Etapa 2 de 5: Ocupação & Regras do Cenário",
      "Etapa 3 de 5: Distribuir Pontos de Perícia",
      "Etapa 4 de 5: Criar os Antecedentes & Conexão-Chave",
      "Etapa 5 de 5: Equipamento, Finanças & Revisão Final"
    ];
    document.getElementById("wiz-header-title").textContent = titlesFull[step - 1];

    const body = document.getElementById("wizard-body");

    if (step === 1) {
      const labels = {
        FOR: w.mode === "pulp" && w.coreAttr === "FOR" ? "Força [Principal 1D6+13×5]" : "Força (3D6×5)",
        CON: w.mode === "pulp" && w.coreAttr === "CON" ? "Constituição [Principal 1D6+13×5]" : "Constituição (3D6×5)",
        TAM: w.mode === "pulp" && w.coreAttr === "TAM" ? "Tamanho [Principal 1D6+13×5]" : "Tamanho (2D6+6×5)",
        DES: w.mode === "pulp" && w.coreAttr === "DES" ? "Destreza [Principal 1D6+13×5]" : "Destreza (3D6×5)",
        APA: w.mode === "pulp" && w.coreAttr === "APA" ? "Aparência [Principal 1D6+13×5]" : "Aparência (3D6×5)",
        INT: w.mode === "pulp" && w.coreAttr === "INT" ? "Inteligência [Principal 1D6+13×5]" : "Inteligência (2D6+6×5)",
        POD: w.mode === "pulp" && w.coreAttr === "POD" ? "Poder [Principal 1D6+13×5]" : "Poder (3D6×5)",
        EDU: w.mode === "pulp" && w.coreAttr === "EDU" ? "Educação [Principal 1D6+13×5]" : "Educação (2D6+6×5)"
      };
      const hpMax = this.calcMaxHP(w);
      const mpMax = this.fifth(w.attrs.POD);
      const mov = this.calcMOV(w.attrs.FOR, w.attrs.DES, w.attrs.TAM, w.age || 25, w.mode);
      const { db, build } = this.calcDamageBonusAndBuild(w.attrs.FOR, w.attrs.TAM);

      body.innerHTML = `
        <div class="identity-grid" style="margin-bottom:1.25rem;">
          <label>Livro / Modo de Criação
            <select onchange="App.onWizardModeChange(this.value)">
              <option value="standard" ${w.mode==="standard"?"selected":""}>Chamado de Cthulhu 7e (Padrão)</option>
              <option value="pulp" ${w.mode==="pulp"?"selected":""}>Pulp Cthulhu (Heróis Pulp)</option>
              <option value="ddt" ${w.mode==="ddt"?"selected":""}>Down Darker Trails (Velho Oeste)</option>
            </select>
          </label>
          <label>Ambientação / Era
            <select onchange="App.state.wizard.data.era=this.value; App.renderWizard()">
              <option value="1870" ${w.era==="1870"?"selected":""}>Velho Oeste (1870s)</option>
              <option value="1920" ${w.era==="1920"?"selected":""}>Era Clássica (Anos 1920)</option>
              <option value="1930" ${w.era==="1930"?"selected":""}>Era Pulp (Anos 1930)</option>
              <option value="modern" ${w.era==="modern"?"selected":""}>Era Moderna</option>
            </select>
          </label>
          <label>Nome do Personagem <input type="text" value="${this.escapeAttr(w.name)}" placeholder="Ex: Arthur Pendelton" oninput="App.state.wizard.data.name=this.value"></label>
          <label>Jogador <input type="text" value="${this.escapeAttr(w.player)}" oninput="App.state.wizard.data.player=this.value"></label>
          <label>Idade (15–90) <input type="text" inputmode="numeric" value="${w.age}" oninput="App.onWizardAgeLive(this)"></label>
          <label>Gênero <input type="text" value="${this.escapeAttr(w.gender)}" oninput="App.state.wizard.data.gender=this.value"></label>
          <label>Residência <input type="text" value="${this.escapeAttr(w.residence)}" oninput="App.state.wizard.data.residence=this.value"></label>
          <label>Local de Nascimento <input type="text" value="${this.escapeAttr(w.birthplace)}" oninput="App.state.wizard.data.birthplace=this.value"></label>
        </div>

        <div class="skills-filter-bar" style="margin-bottom:1rem;">
          <label><input type="checkbox" ${w.doubleHp ? "checked" : ""} onchange="App.state.wizard.data.doubleHp=this.checked; App.updateWizardComputedPreview()"> PV Dobrados ((CON+TAM)÷5 — Pulp / Opcional Velho Oeste)</label>
          ${w.mode === "ddt" ? `<label><input type="checkbox" ${w.usePulpOptions ? "checked" : ""} onchange="App.onWizardTogglePulpOptions(this.checked)"> Combinar com Pulp Cthulhu (Talentos)</label>` : ""}
          ${w.mode === "ddt" ? `<label><input type="checkbox" ${w.civilWarVet ? "checked" : ""} onchange="App.state.wizard.data.civilWarVet=this.checked"> Veterano da Guerra Civil (+70 pts perícia, -1D10+5 SAN)</label>` : ""}
        </div>

        <div class="section-subbar">
          <h3 class="block-title">Atributos Principais</h3>
          <div class="btn-group">
            <button class="btn btn-sm btn-secondary" onclick="App.wizardRollAllAttributes()">🎲 Rolar Todos (${w.mode === "pulp" ? "Pulp" : "Padrão"})</button>
            <button class="btn btn-sm btn-outline" onclick="App.wizardQuickFireAttributes()">⚡ Tiro Rápido</button>
            ${w.mode !== "pulp" ? `<button class="btn btn-sm btn-outline" onclick="App.wizardRollEduCheck()">🎓 Melhoria de EDU (${wiz.eduChecksDone} feita)</button>` : ""}
          </div>
        </div>

        <div class="attr-grid">
          ${Object.keys(labels).map(k => {
            const v = w.attrs[k];
            const isCore = w.mode === "pulp" && w.coreAttr === k;
            return `
              <div class="attr-box" style="${isCore ? "border:2px solid var(--accent-gold);" : ""}">
                <label>${k}<br><small style="font-family:'Crimson Pro'; font-weight:400;">${labels[k]}</small></label>
                <input type="text" inputmode="numeric" value="${v}" oninput="App.onWizardAttrLive('${k}', this)">
                <div class="attr-fractions" id="wattr-frac-${k}"><span>½: <strong>${this.half(v)}</strong></span><span>⅕: <strong>${this.fifth(v)}</strong></span></div>
              </div>
            `;
          }).join("")}
        </div>

        <div class="finance-box" id="wiz-derived-preview">
          <strong>Modificador de Idade (${w.age} anos):</strong> ${w.mode === "pulp" ? "Pulp Cthulhu não aplica penalidades ou bônus de idade." : this.getAgeRuleSummary(w.age)}
          <div class="combat-stats-row" style="margin-top:0.75rem; margin-bottom:0;">
            <div class="stat-pill">PV Máx: <strong>${hpMax}</strong></div>
            <div class="stat-pill">Sanidade Inicial: <strong>${w.attrs.POD}</strong></div>
            <div class="stat-pill">Pontos de Magia: <strong>${mpMax}</strong></div>
            <div class="stat-pill">Sorte: <input type="text" inputmode="numeric" style="width:65px; margin:0;" value="${w.luck}" oninput="App.onWizardLuckLive(this)"></div>
            <div class="stat-pill">MOV: <strong>${mov}</strong></div>
            <div class="stat-pill">DX / Corpo: <strong>${db} / ${build}</strong></div>
          </div>
        </div>
      `;
    }

    if (step === 2) {
      const occList = COC_DATA.occupations.filter(o => {
        if (w.mode === "ddt") return o.setting === "ddt";
        if (w.mode === "pulp") return o.setting === "pulp" || o.setting === "standard";
        return o.setting === "standard";
      });
      if (!occList.some(o => o.id === w.occupationId) && occList.length) {
        w.occupationId = occList[0].id;
      }
      const selectedOcc = occList.find(o => o.id === w.occupationId) || occList[0];
      const occPts = this.calcOccPointsMax(w.occupationId, w.attrs);

      let pulpSectionHtml = "";
      if (w.mode === "pulp") {
        const arq = COC_DATA.pulpArchetypes.find(a => a.id === w.archetypeId) || COC_DATA.pulpArchetypes[0];
        if (!arq.coreAttrs.includes(w.coreAttr)) w.coreAttr = arq.coreAttrs[0];

        pulpSectionHtml = `
          <div class="finance-box" style="margin-bottom:1.25rem; border-left:4px solid var(--accent-gold);">
            <h4>Arquétipo Pulp (100 Pontos Bônus + Atributo Principal)</h4>
            <div class="two-col" style="margin-top:0.6rem;">
              <div>
                <label style="font-weight:700;">Arquétipo:
                  <select style="width:100%;" onchange="App.state.wizard.data.archetypeId=this.value; App.renderWizard()">
                    ${COC_DATA.pulpArchetypes.map(a => `<option value="${a.id}" ${a.id===w.archetypeId?"selected":""}>${a.name}</option>`).join("")}
                  </select>
                </label>
                <label style="font-weight:700; display:block; margin-top:0.5rem;">Atributo Principal (1D6+13 × 5):
                  <select style="width:100%;" onchange="App.state.wizard.data.coreAttr=this.value; App.renderWizard()">
                    ${arq.coreAttrs.map(ca => `<option value="${ca}" ${ca===w.coreAttr?"selected":""}>${ca}</option>`).join("")}
                  </select>
                </label>
              </div>
              <div>
                <p style="font-size:0.9rem;"><strong>Perícias do Arquétipo (+100 pts):</strong> ${arq.skills.join(", ")}</p>
                ${arq.recommendedTalents.length ? `<p style="font-size:0.88rem; margin-top:0.3rem; color:var(--accent-crimson);"><strong>Talento Recomendado/Obrigatório:</strong> ${arq.recommendedTalents.join(", ")}</p>` : ""}
                <p class="hint" style="margin-top:0.3rem;">Traços sugeridos: ${arq.traits}</p>
              </div>
            </div>
          </div>
        `;
      }

      let talentsSectionHtml = "";
      if (w.mode === "pulp" || w.usePulpOptions) {
        const selectedTalents = w.talents || [];
        talentsSectionHtml = `
          <div style="margin-top:1.25rem;">
            <h4>Talentos Pulp &amp; Velho Oeste (Selecionados: ${selectedTalents.length} — padrão: 2)</h4>
            <p class="hint" style="margin-bottom:0.6rem;">Marque os talentos do herói (Low Pulp: 0–1; Mid Pulp: 2; High Pulp: 3–4).</p>
            <div class="skills-grid">
              ${COC_DATA.pulpTalents.map(t => {
                const checked = selectedTalents.includes(t.id);
                return `
                  <label class="skill-row ${checked ? "occ-skill" : ""}" style="cursor:pointer; align-items:flex-start;">
                    <div class="skill-name-wrap" style="white-space:normal;">
                      <input type="checkbox" ${checked ? "checked" : ""} onchange="App.toggleWizardTalent('${t.id}')">
                      <div>
                        <strong>${this.escapeHtml(t.name)}</strong> <small class="hint">[${t.category}]</small>
                        <div style="font-size:0.82rem; color:var(--ink-muted);">${this.escapeHtml(t.desc)}</div>
                      </div>
                    </div>
                  </label>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }

      body.innerHTML = `
        ${pulpSectionHtml}
        <div class="two-col">
          <div>
            <label style="font-weight:700;">Selecione a Ocupação:
              <select style="width:100%; font-size:1.05rem; padding:0.5rem;" onchange="App.state.wizard.data.occupationId=this.value; App.renderWizard()">
                ${occList.map(o => `<option value="${o.id}" ${o.id===w.occupationId?"selected":""}>${o.name}</option>`).join("")}
              </select>
            </label>
          </div>
          <div class="finance-box" style="margin-bottom:0;">
            <h4>${selectedOcc.name}</h4>
            <p style="margin:0.4rem 0;"><strong>Pontos Ocupacionais Disponíveis:</strong> <span style="font-size:1.2rem; color:var(--accent-arkham); font-weight:700;">${occPts} pts</span> (${selectedOcc.formula})</p>
            <p style="margin:0.4rem 0;"><strong>Faixa de Nível de Crédito:</strong> ${selectedOcc.credit[0]}% a ${selectedOcc.credit[1]}%</p>
            <p style="margin:0.4rem 0;"><strong>Perícias Ocupacionais:</strong> ${selectedOcc.skills.join(", ")}</p>
          </div>
        </div>
        ${talentsSectionHtml}
      `;
    }

    if (step === 3) {
      const occ = COC_DATA.occupations.find(o => o.id === w.occupationId) || COC_DATA.occupations[0];
      const arq = w.mode === "pulp" ? (COC_DATA.pulpArchetypes.find(a => a.id === w.archetypeId) || COC_DATA.pulpArchetypes[0]) : null;
      const occMax = this.calcOccPointsMax(w.occupationId, w.attrs);
      const arqMax = w.mode === "pulp" ? 100 : 0;
      const intMax = (w.attrs.INT * 2) + (w.mode === "ddt" && w.civilWarVet ? 70 : 0);

      let occUsed = 0;
      let arqUsed = 0;
      let intUsed = 0;
      Object.keys(w.skills).forEach(name => {
        const sk = w.skills[name];
        sk.occSpent = Number(sk.occSpent) || 0;
        sk.arqSpent = Number(sk.arqSpent) || 0;
        sk.intSpent = Number(sk.intSpent) || 0;
        sk.value = Math.min(99, (sk.base || 0) + sk.occSpent + sk.arqSpent + sk.intSpent);
        occUsed += sk.occSpent;
        arqUsed += sk.arqSpent;
        intUsed += sk.intSpent;
      });

      const names = Object.keys(w.skills).sort((a, b) => a.localeCompare(b, "pt-BR"));
      body.innerHTML = `
        <div class="skills-summary-bar">
          <div>
            <strong>${occ.name}${arq ? ` • ${arq.name}` : ""}</strong><br>
            <small class="hint">
              Verde = Ocupacional${arq ? " | Dourado = Arquétipo Pulp" : ""}.
              Caixas: <strong>Oc</strong> (Ocup.)${arq ? " / <strong>Ar</strong> (Arq.)" : ""} / <strong>In</strong> (Interesse).
              Nível de Crédito: ${occ.credit[0]}–${occ.credit[1]}%.
            </small>
          </div>
          <div class="points-counters">
            <span class="pill">Ocupacionais: <strong id="w-occ-used" style="${occUsed > occMax ? 'color:var(--accent-crimson);' : ''}">${occUsed}</strong> / <strong>${occMax}</strong></span>
            ${arq ? `<span class="pill">Arquétipo: <strong id="w-arq-used" style="${arqUsed > arqMax ? 'color:var(--accent-crimson);' : ''}">${arqUsed}</strong> / <strong>${arqMax}</strong></span>` : ""}
            <span class="pill">Interesses${w.mode === "ddt" && w.civilWarVet ? " (+70 Guerra)" : ""}: <strong id="w-int-used" style="${intUsed > intMax ? 'color:var(--accent-crimson);' : ''}">${intUsed}</strong> / <strong>${intMax}</strong></span>
          </div>
        </div>
        <div class="skills-grid">
          ${names.map(name => {
            const sk = w.skills[name];
            const isOcc = occ.skills.includes(name) || name === "Nível de Crédito";
            const isArq = arq && arq.skills.includes(name);
            const enc = encodeURIComponent(name);
            const borderStyle = isOcc ? "" : (isArq ? "border-left: 4px solid var(--accent-gold);" : "");
            return `
              <div class="skill-row ${isOcc ? "occ-skill" : ""}" style="${borderStyle}">
                <div class="skill-name-wrap">
                  <span title="${this.escapeAttr(name)} (Base ${sk.base}%)">${this.escapeHtml(name)} <small class="hint">(${sk.base}%)</small></span>
                </div>
                <div class="skill-vals" style="display:flex; align-items:center; gap:0.2rem; flex-shrink:0;">
                  <input type="text" inputmode="numeric" title="Pontos Ocupacionais" value="${sk.occSpent}" style="width:36px; max-width:36px; padding:0.15rem 0.1rem; text-align:center; font-weight:700; margin-top:0;" oninput="App.onWizardSkillPoolLive('${enc}', 'occ', this)">
                  ${arq ? `<input type="text" inputmode="numeric" title="Pontos de Arquétipo Pulp" value="${sk.arqSpent}" style="width:36px; max-width:36px; padding:0.15rem 0.1rem; text-align:center; font-weight:700; margin-top:0; border-color:var(--accent-arkham);" oninput="App.onWizardSkillPoolLive('${enc}', 'arq', this)">` : ""}
                  <input type="text" inputmode="numeric" title="Pontos de Interesse" value="${sk.intSpent}" style="width:36px; max-width:36px; padding:0.15rem 0.1rem; text-align:center; font-weight:700; margin-top:0; border-color:var(--accent-gold);" oninput="App.onWizardSkillPoolLive('${enc}', 'int', this)">
                  <strong id="wtotal-${enc}" style="min-width:32px; text-align:right; font-size:0.84rem;">${sk.value}%</strong>
                  <span class="skill-frac" id="wfrac-${enc}">${this.half(sk.value)}/${this.fifth(sk.value)}</span>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    if (step === 4) {
      const fields = [
        { key: "personalDesc", label: "Descrição Pessoal" },
        { key: "ideology", label: "Ideologia / Crenças" },
        { key: "significantPeople", label: "Pessoas Significativas" },
        { key: "meaningfulLocations", label: "Locais Importantes" },
        { key: "treasuredPossessions", label: "Pertences Queridos" },
        { key: "traits", label: "Características" }
      ];
      body.innerHTML = `
        <p class="hint">Preencha ao menos três categorias e marque a estrela (★) na sua <strong>Conexão-Chave</strong> (a coisa mais importante da vida do investigador, usada para recuperar Sanidade).</p>
        <div class="backstory-grid">
          ${fields.map(f => {
            const isKey = w.keyConnection === f.key;
            return `
              <div class="backstory-item ${isKey ? "key-connection" : ""}">
                <div class="backstory-head">
                  <label>${f.label}</label>
                  <button class="star-btn ${isKey ? "active" : ""}" onclick="App.state.wizard.data.keyConnection='${f.key}'; App.renderWizard()">★</button>
                </div>
                <textarea rows="3" oninput="App.state.wizard.data.backstory['${f.key}']=this.value">${this.escapeHtml(w.backstory[f.key] || "")}</textarea>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    if (step === 5) {
      const nc = w.skills["Nível de Crédito"] ? w.skills["Nível de Crédito"].value : 0;
      const fin = this.calcFinances(nc, w.era);
      const occ = COC_DATA.occupations.find(o => o.id === w.occupationId);
      const arq = w.mode === "pulp" ? COC_DATA.pulpArchetypes.find(a => a.id === w.archetypeId) : null;
      const talentNames = (w.talents || []).map(tid => {
        const found = COC_DATA.pulpTalents.find(t => t.id === tid);
        return found ? found.name : tid;
      });

      body.innerHTML = `
        <div class="finance-box">
          <h4>Resumo Financeiro (Nível de Crédito: ${nc}% • Era ${w.era})</h4>
          <div class="finance-grid">
            <div class="fin-item"><span>Padrão de Vida</span><strong>${fin.tier}</strong></div>
            <div class="fin-item"><span>Nível de Gastos</span><strong>${fin.spending}</strong></div>
            <div class="fin-item"><span>Dinheiro em Mãos</span><strong>${fin.cash}</strong></div>
            <div class="fin-item"><span>Patrimônio</span><strong>${fin.assets}</strong></div>
          </div>
        </div>

        <div class="two-col">
          <div>
            <h4>Equipamento Inicial &amp; Pertences</h4>
            <textarea rows="7" placeholder="Anote itens ligados à ocupação e padrão de vida..." oninput="App.state.wizard.data.equipment=this.value">${this.escapeHtml(w.equipment || "")}</textarea>
          </div>
          <div class="derived-card">
            <h4>Conferência Final do Dossiê</h4>
            <p style="margin-top:0.5rem;"><strong>Modo:</strong> ${this.getModeLabel(w.mode)}</p>
            <p><strong>Nome:</strong> ${this.escapeHtml(w.name || "Sem Nome")}</p>
            ${arq ? `<p><strong>Arquétipo Pulp:</strong> ${arq.name} (Principal: ${w.coreAttr})</p>` : ""}
            <p><strong>Ocupação:</strong> ${occ ? occ.name : "—"} (${w.age || 25} anos)</p>
            ${talentNames.length ? `<p><strong>Talentos:</strong> ${this.escapeHtml(talentNames.join(", "))}</p>` : ""}
            <p><strong>PV:</strong> ${this.calcMaxHP(w)} &bull; <strong>SAN:</strong> ${w.attrs.POD} &bull; <strong>PM:</strong> ${this.fifth(w.attrs.POD)} &bull; <strong>Sorte:</strong> ${w.luck}</p>
          </div>
        </div>
      `;
    }
  },

  finishWizard() {
    const w = this.state.wizard.data;
    if (!w.name.trim()) w.name = "Investigador Sem Nome";
    if (!w.age || w.age < 15) w.age = 25;

    if ((w.talents || []).includes("mythos_knowledge") && w.skills["Mythos de Cthulhu"]) {
      w.skills["Mythos de Cthulhu"].base = Math.max(w.skills["Mythos de Cthulhu"].base, 10);
    }

    Object.keys(w.skills).forEach(name => {
      const sk = w.skills[name];
      sk.value = Math.min(99, (sk.base || 0) + (Number(sk.occSpent) || 0) + (Number(sk.arqSpent) || 0) + (Number(sk.intSpent) || 0));
      delete sk.occSpent;
      delete sk.arqSpent;
      delete sk.intSpent;
    });

    w.hpCurrent = this.calcMaxHP(w);
    w.sanCurrent = w.attrs.POD;
    w.sanDayStart = w.attrs.POD;
    w.phobiasList = [];
    w.mpCurrent = this.fifth(w.attrs.POD);
    w.mov = this.calcMOV(w.attrs.FOR, w.attrs.DES, w.attrs.TAM, w.age, w.mode);
    w.majorWound = false;
    w.unconscious = false;
    w.dying = false;
    w.tempInsane = false;
    w.indefInsane = false;

    this.state.investigators.unshift(w);
    this.state.wizard = null;
    this.saveState(false, w);
    CoCUtils.toast("Investigador criado com sucesso!", "success");
    this.openSheet(w.id);
  }
};
