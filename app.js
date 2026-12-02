/* ==========================================================================
   LÓGICA DO APLICATIVO — DOSSIÊ ARCANO (CoC 7e + PULP + DOWN DARKER TRAILS)
   ========================================================================== */

const App = {
  state: {
    user: null,
    investigators: [],
    currentId: null,
    campaigns: [],
    customMonsters: [],
    pendingJoinCampaignId: null,
    wizard: null
  },

  STORAGE_KEYS: {
    INVESTIGATORS: "coc7e_investigators_v4",
    CAMPAIGNS: "coc7e_campaigns_v4",
    MONSTERS: "coc7e_custom_monsters_v4"
  },

  init() {
    this.loadLocalState();
    this.renderQuickRules();
    this.renderMythosBook();
    this.renderBestiary();
    this.renderInvestigatorList();
    this.renderCampaignList();
    this.updateHomeCounters();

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
      const isInv = (viewId === "sheet" || viewId === "wizard") && btn.dataset.view === "investigators";
      btn.classList.toggle("active", btn.dataset.view === viewId || isInv);
    });

    if (viewId === "investigators") this.renderInvestigatorList();
    if (viewId === "bestiary") this.renderBestiary();
    if (viewId === "campaigns") this.renderCampaignList();
  },

  /* ==================== AUTENTICAÇÃO ==================== */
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
      fb.textContent = "Serviço Firebase não inicializado.";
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

  /* ==================== CÁLCULOS & ENTRADA NUMÉRICA LIVRE ==================== */
  readDigitsOnly(raw) {
    const clean = String(raw ?? "").replace(/\D+/g, "");
    return clean === "" ? null : parseInt(clean, 10);
  },

  rollDice(count, sides) {
    let total = 0;
    for (let i = 0; i < count; i++) total += Math.floor(Math.random() * sides) + 1;
    return total;
  },

  half(val) { return Math.floor((Number(val) || 0) / 2); },
  fifth(val) { return Math.floor((Number(val) || 0) / 5); },

  getHpDivisor(charObj) {
    if (!charObj) return 10;
    if (charObj.doubleHp) return 5;
    return charObj.mode === "pulp" ? 5 : 10;
  },

  calcMaxHP(charObj) {
    const div = this.getHpDivisor(charObj);
    return Math.floor(((Number(charObj.attrs.CON) || 0) + (Number(charObj.attrs.TAM) || 0)) / div);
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

  calcMOV(forVal, desVal, tamVal, age, mode = "standard") {
    let mov = 8;
    if (desVal < tamVal && forVal < tamVal) mov = 7;
    else if (forVal > tamVal && desVal > tamVal) mov = 9;
    if (mode !== "pulp") {
      const a = Number(age) || 25;
      if (a >= 80) mov -= 5;
      else if (a >= 70) mov -= 4;
      else if (a >= 60) mov -= 3;
      else if (a >= 50) mov -= 2;
      else if (a >= 40) mov -= 1;
    }
    return Math.max(1, mov);
  },

  calcOccPointsMax(occId, attrs) {
    const occ = COC_DATA.occupations.find(o => o.id === occId) || COC_DATA.occupations[0];
    const { EDU, APA, DES, FOR, POD, CON, INT } = attrs;
    switch (occ.formula) {
      case "EDU*4": return EDU * 4;
      case "EDU*2 + APA*2": return EDU * 2 + APA * 2;
      case "EDU*2 + DES*2": return EDU * 2 + DES * 2;
      case "EDU*2 + FOR*2": return EDU * 2 + FOR * 2;
      case "EDU*2 + INT*2": return EDU * 2 + INT * 2;
      case "EDU*2 + max(APA,DES,FOR)*2": return EDU * 2 + Math.max(APA, DES, FOR) * 2;
      case "EDU*2 + max(POD,DES)*2": return EDU * 2 + Math.max(POD, DES) * 2;
      case "EDU*2 + max(DES,FOR)*2": return EDU * 2 + Math.max(DES, FOR) * 2;
      case "EDU*2 + max(APA,POD)*2": return EDU * 2 + Math.max(APA, POD) * 2;
      case "EDU*2 + max(APA,CON)*2": return EDU * 2 + Math.max(APA, CON) * 2;
      case "EDU*2 + max(CON,DES)*2": return EDU * 2 + Math.max(CON, DES) * 2;
      case "EDU*2 + max(FOR,CON)*2": return EDU * 2 + Math.max(FOR, CON) * 2;
      case "EDU*2 + max(APA,INT)*2": return EDU * 2 + Math.max(APA, INT) * 2;
      case "EDU*2 + max(FOR,INT)*2": return EDU * 2 + Math.max(FOR, INT) * 2;
      case "EDU*2 + max(APA,DES)*2": return EDU * 2 + Math.max(APA, DES) * 2;
      case "EDU*2 + max(APA,DES,INT)*2": return EDU * 2 + Math.max(APA, DES, INT) * 2;
      case "EDU*2 + max(FOR,DES,CON)*2": return EDU * 2 + Math.max(FOR, DES, CON) * 2;
      default: return EDU * 4;
    }
  },

  calcFinances(nc, era) {
    const val = Number(nc) || 0;
    if (era === "1870") {
      if (val <= 0) return { tier: "Pobretão", spending: "$0,25", cash: "$0,25", assets: "Nenhum" };
      if (val <= 9) return { tier: "Pobre", spending: "$1", cash: `$${(val * 0.5).toFixed(2).replace(".", ",")}`, assets: `$${val * 5}` };
      if (val <= 49) return { tier: "Médio", spending: "$5", cash: `$${val * 1}`, assets: `$${(val * 25).toLocaleString("pt-BR")}` };
      if (val <= 89) return { tier: "Abastado", spending: "$25", cash: `$${val * 3}`, assets: `$${(val * 250).toLocaleString("pt-BR")}` };
      if (val <= 98) return { tier: "Rico", spending: "$125", cash: `$${(val * 10).toLocaleString("pt-BR")}`, assets: `$${(val * 1000).toLocaleString("pt-BR")}` };
      return { tier: "Ricaço", spending: "$2.500", cash: "$25.000", assets: "$2,5M+" };
    }
    if (era === "modern") {
      if (val <= 0) return { tier: "Pobretão", spending: "$10", cash: "$10", assets: "Nenhum" };
      if (val <= 9) return { tier: "Pobre", spending: "$40", cash: `$${val * 20}`, assets: `$${val * 200}` };
      if (val <= 49) return { tier: "Médio", spending: "$200", cash: `$${val * 40}`, assets: `$${(val * 1000).toLocaleString("pt-BR")}` };
      if (val <= 89) return { tier: "Abastado", spending: "$1.000", cash: `$${(val * 100).toLocaleString("pt-BR")}`, assets: `$${(val * 10000).toLocaleString("pt-BR")}` };
      if (val <= 98) return { tier: "Rico", spending: "$5.000", cash: `$${(val * 400).toLocaleString("pt-BR")}`, assets: `$${(val * 40000).toLocaleString("pt-BR")}` };
      return { tier: "Ricaço", spending: "$100.000", cash: "$1 milhão", assets: "$100 milhões+" };
    }
    if (val <= 0) return { tier: "Pobretão", spending: "$0,50", cash: "$0,50", assets: "Nenhum" };
    if (val <= 9) return { tier: "Pobre", spending: "$2", cash: `$${val * 1}`, assets: `$${val * 10}` };
    if (val <= 49) return { tier: "Médio", spending: "$10", cash: `$${val * 2}`, assets: `$${(val * 50).toLocaleString("pt-BR")}` };
    if (val <= 89) return { tier: "Abastado", spending: "$50", cash: `$${val * 5}`, assets: `$${(val * 500).toLocaleString("pt-BR")}` };
    if (val <= 98) return { tier: "Rico", spending: "$250", cash: `$${(val * 20).toLocaleString("pt-BR")}`, assets: `$${(val * 2000).toLocaleString("pt-BR")}` };
    return { tier: "Ricaço", spending: "$5.000", cash: "$50.000", assets: "$5M+" };
  },

  getModeLabel(mode) {
    if (mode === "pulp") return "PULP CTHULHU";
    if (mode === "ddt") return "DOWN DARKER TRAILS (VELHO OESTE)";
    return "CHAMADO DE CTHULHU 7E";
  },

  /* ==================== WIZARD DE CRIAÇÃO (5 ETAPAS) ==================== */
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
    if (confirm("Descartar o progresso da criação deste investigador?")) {
      this.state.wizard = null;
      this.navigate("investigators");
    }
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
    w.mpCurrent = this.fifth(w.attrs.POD);
    w.mov = this.calcMOV(w.attrs.FOR, w.attrs.DES, w.attrs.TAM, w.age, w.mode);
    w.majorWound = false;
    w.unconscious = false;
    w.dying = false;
    w.tempInsane = false;
    w.indefInsane = false;

    this.state.investigators.unshift(w);
    this.state.wizard = null;
    this.saveState();
    this.openSheet(w.id);
  },

  /* ==================== BIBLIOTECA & FICHA PÓS-CRIAÇÃO ==================== */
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

    this.renderAttributes();
    this.recalcDerived();
    this.renderSkills();
    this.renderWeapons();
    this.renderSheetMagic();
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

    this.renderAttributes();
    this.recalcDerived();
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
          <label>${key} <small>(${labels[key]})</small></label>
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

  addCustomSkill() {
    const inv = this.getCurrentInvestigator();
    if (!inv) return;
    const name = prompt("Nome da nova especialização (ex: Ciência (Arqueologia Subaquática), Língua (Latim), Língua Indígena (Apache)):");
    if (!name || !name.trim()) return;
    const base = this.readDigitsOnly(prompt("Chance básica inicial (%):", "1")) ?? 1;
    inv.skills[name.trim()] = { value: base, base, checked: false };
    this.renderSkills();
    this.saveState();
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
          <label>FOR <input type="text" inputmode="numeric" id="cm-for" value="80"></label>
          <label>CON <input type="text" inputmode="numeric" id="cm-con" value="70"></label>
          <label>TAM <input type="text" inputmode="numeric" id="cm-tam" value="80"></label>
          <label>DES <input type="text" inputmode="numeric" id="cm-des" value="60"></label>
          <label>INT <input type="text" inputmode="numeric" id="cm-int" value="50"></label>
          <label>POD <input type="text" inputmode="numeric" id="cm-pod" value="60"></label>
          <label>PV <input type="text" inputmode="numeric" id="cm-hp" value="15"></label>
          <label>PM <input type="text" inputmode="numeric" id="cm-mp" value="12"></label>
          <label>MOV <input type="text" inputmode="numeric" id="cm-mov" value="8"></label>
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
    const forVal = this.readDigitsOnly(document.getElementById("cm-for").value) ?? 50;
    const tamVal = this.readDigitsOnly(document.getElementById("cm-tam").value) ?? 50;
    const { db, build } = this.calcDamageBonusAndBuild(forVal, tamVal);
    this.state.customMonsters.unshift({
      category: "Customizada",
      name: document.getElementById("cm-name").value,
      FOR: forVal,
      CON: this.readDigitsOnly(document.getElementById("cm-con").value) ?? 50,
      TAM: tamVal,
      DES: this.readDigitsOnly(document.getElementById("cm-des").value) ?? 50,
      INT: this.readDigitsOnly(document.getElementById("cm-int").value) ?? 50,
      POD: this.readDigitsOnly(document.getElementById("cm-pod").value) ?? 50,
      HP: this.readDigitsOnly(document.getElementById("cm-hp").value) ?? 10,
      MP: this.readDigitsOnly(document.getElementById("cm-mp").value) ?? 10,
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
    const era = prompt("Ambientação (ex: Anos 1920, Anos 1930 Pulp, Velho Oeste 1870, Era Moderna):", "Anos 1920") || "Anos 1920";

    const camp = {
      id: "camp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      keeperUid: this.state.user.uid,
      keeperEmail: this.state.user.email,
      memberUids: [this.state.user.uid],
      title: title.trim(),
      era,
      clues: "",
      roster: []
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
      alert("Serviço Firebase não inicializado.");
      return;
    }

    const camp = await window.FirebaseService.getCampaignById(campId);
    if (!camp) {
      alert("Campanha não encontrada ou link inválido.");
      this.state.pendingJoinCampaignId = null;
      return;
    }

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
        <button class="btn btn-secondary" onclick="App.closeModal(); App.startWizard();">Criar Investigador no Wizard</button>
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
            const hpMax = snap.attrs ? this.calcMaxHP(snap) : "?";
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
