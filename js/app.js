/* ==========================================================================
   NÚCLEO DO APLICATIVO — DOSSIÊ ARCANO (CoC 7e + PULP + DOWN DARKER TRAILS)
   ========================================================================== */

const App = {
  state: {
    user: null,
    investigators: [],
    currentId: null,
    campaigns: [],
    customMonsters: [],
    pendingJoinCampaignId: null,
    activeCampaignId: null,
    activeCampaignTab: "agents",
    activeCombatId: null,
    combatDraft: null,
    wizard: null
  },

  STORAGE_KEYS: {
    INVESTIGATORS: "coc7e_investigators_v4",
    CAMPAIGNS: "coc7e_campaigns_v4",
    MONSTERS: "coc7e_custom_monsters_v4"
  },

  // Utilitários delegados ao CoCUtils
  readDigitsOnly: (...a) => CoCUtils.readDigitsOnly(...a),
  rollDice: (...a) => CoCUtils.rollDice(...a),
  half: (...a) => CoCUtils.half(...a),
  fifth: (...a) => CoCUtils.fifth(...a),
  getHpDivisor: (...a) => CoCUtils.getHpDivisor(...a),
  calcMaxHP: (...a) => CoCUtils.calcMaxHP(...a),
  calcDamageBonusAndBuild: (...a) => CoCUtils.calcDamageBonusAndBuild(...a),
  calcMOV: (...a) => CoCUtils.calcMOV(...a),
  calcOccPointsMax: (...a) => CoCUtils.calcOccPointsMax(...a),
  calcFinances: (...a) => CoCUtils.calcFinances(...a),
  getModeLabel: (...a) => CoCUtils.getModeLabel(...a),
  escapeHtml: (...a) => CoCUtils.escapeHtml(...a),
  escapeAttr: (...a) => CoCUtils.escapeAttr(...a),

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

  saveState(skipCloud = false, targetInv = null, saveMeta = false) {
    localStorage.setItem(this.STORAGE_KEYS.INVESTIGATORS, JSON.stringify(this.state.investigators));
    localStorage.setItem(this.STORAGE_KEYS.CAMPAIGNS, JSON.stringify(this.state.campaigns));
    localStorage.setItem(this.STORAGE_KEYS.MONSTERS, JSON.stringify(this.state.customMonsters));
    this.updateHomeCounters();

    if (skipCloud || !this.state.user || !window.FirebaseService) return;
    const uid = this.state.user.uid;
    const inv = targetInv || this.getCurrentInvestigator();

    if (inv && inv.id && window.FirebaseService.saveInvestigator) {
      CoCUtils.debounce("cloud_inv_" + inv.id, () => {
        window.FirebaseService.saveInvestigator(uid, inv);
      }, 800);
    }

    if (saveMeta && window.FirebaseService.saveUserMeta) {
      CoCUtils.debounce("cloud_meta_" + uid, () => {
        window.FirebaseService.saveUserMeta(uid, {
          customMonsters: this.state.customMonsters
        });
      }, 800);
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
      if (mode === "register") await window.FirebaseService.registerEmail(email, pass);
      else await window.FirebaseService.loginEmail(email, pass);
      this.closeModal();
      CoCUtils.toast("Autenticado com sucesso!", "success");
    } catch (err) {
      fb.textContent = "Erro: " + (err.message || "Falha na autenticação.");
    }
  },

  openModal(title, bodyHtml) {
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = bodyHtml;
    document.getElementById("modal-backdrop").classList.remove("hidden");
  },

  closeModal() {
    document.getElementById("modal-backdrop").classList.add("hidden");
  }
};

Object.assign(
  App,
  window.CoCWizardMethods || {},
  window.CoCSheetMethods || {},
  window.CoCBestiaryMythosMethods || {},
  window.CoCCampaignMethods || {}
);

document.addEventListener("DOMContentLoaded", () => App.init());
