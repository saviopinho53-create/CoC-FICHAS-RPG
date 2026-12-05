/* ==========================================================================
   CAMPANHAS, ESCUDO DO GUARDIÃO, LOG DE ROLAGENS & RASTREADOR DE COMBATE
   ========================================================================== */

window.CoCCampaignMethods = {
  _pendingSnapshotRender: false,

  onCampaignsSnapshot(list) {
    this.state.campaigns = list;
    this.saveState(true);

    const activeEl = document.activeElement;
    const hubBody = document.getElementById("camp-hub-body");
    const isTypingInHub = hubBody && activeEl && hubBody.contains(activeEl) &&
      (activeEl.tagName === "TEXTAREA" || activeEl.tagName === "INPUT" || activeEl.tagName === "SELECT");

    if (isTypingInHub) {
      if (!this._pendingSnapshotRender) {
        this._pendingSnapshotRender = true;
        activeEl.addEventListener("blur", () => {
          this._pendingSnapshotRender = false;
          this.renderCampaignList();
        }, { once: true });
      }
      return;
    }

    this.renderCampaignList();
  },

  createCampaign() {
    if (!this.state.user) {
      CoCUtils.toast("Faça login na sua conta para criar campanhas compartilháveis.", "info");
      this.openAuthModal();
      return;
    }
    this.openCampaignEditorModal(null);
  },

  openCampaignEditorModal(campId = null) {
    const existing = campId ? this.state.campaigns.find(c => c.id === campId) : null;
    const data = existing || {
      title: "",
      era: "Anos 1920 (7ª Edição)",
      keeperScreenPrivate: false,
      description: ""
    };

    const eras = [
      "Anos 1920 (7ª Edição)",
      "Anos 1930 (Pulp Cthulhu)",
      "Velho Oeste 1870 (Down Darker Trails)",
      "Era Moderna (7ª Edição)"
    ];

    const html = `
      <form onsubmit="App.saveCampaignForm(event, ${existing ? `'${existing.id}'` : "null"})" class="camp-form-grid">
        <label>Nome da Campanha*
          <input type="text" id="camp-form-title" required placeholder="Ex: As Máscaras de Nyarlathotep" value="${this.escapeAttr(data.title)}">
        </label>

        <label>Sistema &amp; Ambientação
          <select id="camp-form-era">
            ${eras.map(er => `<option value="${er}" ${data.era === er ? "selected" : ""}>${er}</option>`).join("")}
            ${!eras.includes(data.era) && data.era ? `<option value="${this.escapeAttr(data.era)}" selected>${this.escapeHtml(data.era)}</option>` : ""}
          </select>
        </label>

        <div>
          <label style="font-weight:700;">Escudo do Guardião Privado</label>
          <p class="hint" style="margin-bottom:0.4rem;">Quando ligado, oculta notas secretas do Guardião e rolagens secretas dos jogadores.</p>
          <div class="toggle-pill-group">
            <label class="toggle-pill">
              <input type="radio" name="camp-shield" value="off" ${!data.keeperScreenPrivate ? "checked" : ""}>
              <span>DESLIGADO</span>
            </label>
            <label class="toggle-pill">
              <input type="radio" name="camp-shield" value="on" ${data.keeperScreenPrivate ? "checked" : ""}>
              <span>LIGADO</span>
            </label>
          </div>
        </div>

        <label>Descrição &amp; Sinopse da Mesa
          <textarea id="camp-form-desc" rows="4" placeholder="Ambientação, premissa inicial, regras opcionais ativas (Pulp-O-Meter, Velho Oeste, etc.)...">${this.escapeHtml(data.description || "")}</textarea>
        </label>

        <div class="btn-group" style="justify-content:flex-end; margin-top:0.4rem;">
          <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">${existing ? "Salvar Campanha" : "Criar Campanha"}</button>
        </div>
      </form>
    `;
    this.openModal(existing ? "Editar Campanha" : "Criar Campanha", html);
  },

  async saveCampaignForm(e, campId) {
    e.preventDefault();
    const title = document.getElementById("camp-form-title").value.trim();
    const era = document.getElementById("camp-form-era").value;
    const shieldVal = document.querySelector('input[name="camp-shield"]:checked')?.value === "on";
    const description = document.getElementById("camp-form-desc").value.trim();

    let camp;
    if (campId) {
      camp = this.state.campaigns.find(c => c.id === campId);
      if (!camp) return;
      camp.title = title;
      camp.era = era;
      camp.keeperScreenPrivate = shieldVal;
      camp.description = description;
    } else {
      camp = {
        id: "camp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        keeperUid: this.state.user.uid,
        keeperEmail: this.state.user.email,
        memberUids: [this.state.user.uid],
        title,
        era,
        keeperScreenPrivate: shieldVal,
        hideAgentsFromPlayers: false,
        description,
        clues: "",
        keeperSecretNotes: "",
        roster: [],
        combats: [],
        rollLog: []
      };
      this.state.campaigns.unshift(camp);
    }

    this.state.activeCampaignId = camp.id;
    this.state.activeCampaignTab = "agents";
    this.closeModal();

    if (window.FirebaseService && this.state.user) {
      await window.FirebaseService.saveCampaign(camp);
    } else {
      this.saveState();
    }
    this.renderCampaignHub();
    CoCUtils.toast(campId ? "Campanha atualizada!" : "Campanha criada!", "success");
  },

  getCampaignInviteLink(campId) {
    const base = window.location.origin + window.location.pathname;
    return `${base}?join=${encodeURIComponent(campId)}`;
  },

  copyInviteLink(campId) {
    const link = this.getCampaignInviteLink(campId);
    navigator.clipboard.writeText(link).then(() => {
      CoCUtils.toast("Link de convite copiado para a área de transferência!", "success");
    }).catch(() => {
      CoCUtils.promptDialog("Copiar Link de Convite", "Copie o link abaixo e envie aos jogadores:", "", link, null, "Fechar");
    });
  },

  joinCampaignByPrompt() {
    CoCUtils.promptDialog(
      "Entrar em Campanha",
      "Cole o link de convite ou o ID da campanha (ex: camp_...):",
      "https://...?join=camp_...",
      "",
      (input) => {
        if (!input) return;
        let campId = input;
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
      "Buscar Campanha"
    );
  },

  async handlePendingCampaignJoin() {
    const campId = this.state.pendingJoinCampaignId;
    if (!campId) return;

    if (!this.state.user) {
      this.openAuthModal();
      return;
    }

    if (!window.FirebaseService) {
      CoCUtils.toast("Serviço Firebase não inicializado.", "error");
      return;
    }

    const camp = await window.FirebaseService.getCampaignById(campId);
    if (!camp) {
      CoCUtils.toast("Campanha não encontrada ou link inválido.", "error");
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
        ${this.state.investigators.length ? `<button class="btn btn-primary" onclick="App.confirmJoinCampaign('${camp.id}')">Vincular Investigador à Campanha</button>` : ""}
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
    this.state.activeCampaignId = campId;
    this.closeModal();
    this.navigate("campaigns");
    CoCUtils.toast(`${inv.name} vinculado à campanha!`, "success");
  },

  syncInvestigatorToJoinedCampaigns(inv) {
    if (!this.state.user || !window.FirebaseService || !inv?.id) return;
    CoCUtils.debounce("sync_inv_" + inv.id, async () => {
      for (const camp of this.state.campaigns) {
        if ((camp.roster || []).some(r => r.investigatorId === inv.id && r.ownerUid === this.state.user.uid)) {
          await window.FirebaseService.updateRosterSnapshot(camp.id, this.state.user.uid, inv);
        }
      }
    }, 1000);
  },

  openCampaignHub(campId, tab = "agents") {
    this.state.activeCampaignId = campId;
    this.state.activeCampaignTab = tab;
    this.state.activeCombatId = null;
    this.state.combatDraft = null;
    this.renderCampaignHub();
  },

  closeCampaignHub() {
    this.state.activeCampaignId = null;
    this.state.activeCombatId = null;
    this.state.combatDraft = null;
    this.renderCampaignList();
  },

  switchCampaignTab(tab) {
    this.state.activeCampaignTab = tab;
    this.state.activeCombatId = null;
    this.state.combatDraft = null;
    this.renderCampaignHub();
  },

  renderCampaignList() {
    if (this.state.activeCampaignId) {
      const exists = this.state.campaigns.some(c => c.id === this.state.activeCampaignId);
      if (exists) {
        this.renderCampaignHub();
        return;
      }
      this.state.activeCampaignId = null;
    }

    const container = document.getElementById("campaigns-list");
    if (!this.state.campaigns.length) {
      container.innerHTML = `<div class="empty-state"><h3>Nenhuma Campanha Ativa</h3><p>Faça login e clique em <strong>+ Nova Campanha</strong> para criar uma mesa e gerar seu link de convite, ou entre usando o link de um Guardião.</p></div>`;
      return;
    }

    const myUid = this.state.user ? this.state.user.uid : "";
    container.innerHTML = this.state.campaigns.map(c => {
      const isKeeper = c.keeperUid === myUid;
      const rosterCount = (c.roster || []).length;
      const combatCount = (c.combats || []).length;

      return `
        <article class="dossier-card">
          <div>
            <span class="monster-cat">${this.escapeHtml(c.era)} • ${isKeeper ? "Você é o Guardião" : "Jogador"}</span>
            <h3>${this.escapeHtml(c.title)}</h3>
            ${c.description ? `<p style="font-size:0.9rem; margin-top:0.35rem; color:var(--ink-muted);">${this.escapeHtml(c.description)}</p>` : ""}
            <p style="margin-top:0.65rem; font-size:0.88rem;">
              <strong>Investigadores:</strong> ${rosterCount} &bull;
              <strong>Combates:</strong> ${combatCount} &bull;
              <strong>Escudo Privado:</strong> ${c.keeperScreenPrivate ? "Ligado" : "Desligado"}
            </p>
          </div>
          <div class="btn-group">
            <button class="btn btn-sm btn-primary" onclick="App.openCampaignHub('${c.id}', 'agents')">Abrir Mesa / Painel</button>
            <button class="btn btn-sm btn-secondary" onclick="App.copyInviteLink('${c.id}')">🔗 Convidar</button>
            ${isKeeper ? `<button class="btn btn-sm btn-danger" onclick="App.deleteCampaign('${c.id}')">Excluir</button>` : ""}
          </div>
        </article>
      `;
    }).join("");
  },

  renderCampaignHub() {
    const container = document.getElementById("campaigns-list");
    const camp = this.state.campaigns.find(c => c.id === this.state.activeCampaignId);
    if (!camp) {
      this.closeCampaignHub();
      return;
    }

    const myUid = this.state.user ? this.state.user.uid : "";
    const isKeeper = camp.keeperUid === myUid;
    const tab = this.state.activeCampaignTab || "agents";
    const visibleRollsCount = (camp.rollLog || []).filter(r => isKeeper || !r.secret || r.rollerUid === myUid).length;

    const headerBar = `
      <div class="camp-hub-wrapper" style="grid-column:1/-1;">
        <div class="section-subbar" style="margin-bottom:0.75rem;">
          <button class="btn btn-sm btn-outline" onclick="App.closeCampaignHub()">← Todas as Campanhas</button>
          <div class="btn-group">
            ${isKeeper ? `<button class="btn btn-sm btn-outline" onclick="App.openCampaignHub('${camp.id}', 'agents')">+ Investigadores</button>` : ""}
            <button class="btn btn-sm btn-secondary" onclick="App.copyInviteLink('${camp.id}')">🔗 Convidar</button>
            ${isKeeper ? `<button class="btn btn-sm btn-outline" onclick="App.openCampaignEditorModal('${camp.id}')">Editar Campanha</button>` : ""}
            ${isKeeper ? `<button class="btn btn-sm btn-primary" onclick="App.openCampaignHub('${camp.id}', 'combats'); App.startNewCombatDraft();">⚔ Criar Combate</button>` : ""}
            <button class="btn btn-sm btn-outline" onclick="CoCDice.openFreeRollModal()">🎲 Rolar d100</button>
          </div>
        </div>

        <div class="finance-box" style="margin-bottom:1rem;">
          <span class="monster-cat">${this.escapeHtml(camp.era)} • Guardião: ${this.escapeHtml(camp.keeperEmail || "—")}</span>
          <h2 style="font-size:1.6rem; margin-top:0.2rem;">${this.escapeHtml(camp.title)}</h2>
          ${camp.description ? `<p style="margin-top:0.4rem; font-size:0.95rem;">${this.escapeHtml(camp.description)}</p>` : ""}
        </div>

        <div class="sheet-tabs" style="margin-bottom:1rem;">
          <button class="stab ${tab === "agents" ? "active" : ""}" onclick="App.switchCampaignTab('agents')">Investigadores (${(camp.roster || []).length})</button>
          <button class="stab ${tab === "players" ? "active" : ""}" onclick="App.switchCampaignTab('players')">Jogadores (${(camp.memberUids || []).length})</button>
          <button class="stab ${tab === "combats" ? "active" : ""}" onclick="App.switchCampaignTab('combats')">Combates (${(camp.combats || []).length})</button>
          <button class="stab ${tab === "rolls" ? "active" : ""}" onclick="App.switchCampaignTab('rolls')">Rolagens (${visibleRollsCount})</button>
          <button class="stab ${tab === "shield" ? "active" : ""}" onclick="App.switchCampaignTab('shield')">Escudo &amp; Pistas</button>
        </div>

        <div id="camp-hub-body"></div>
      </div>
    `;

    container.innerHTML = headerBar;
    const bodyEl = document.getElementById("camp-hub-body");

    if (tab === "agents") {
      this.renderCampaignAgentsTab(camp, isKeeper, myUid, bodyEl);
    } else if (tab === "players") {
      this.renderCampaignPlayersTab(camp, isKeeper, myUid, bodyEl);
    } else if (tab === "combats") {
      this.renderCampaignCombatsTab(camp, isKeeper, bodyEl);
    } else if (tab === "rolls") {
      this.renderCampaignRollsTab(camp, isKeeper, myUid, bodyEl);
    } else if (tab === "shield") {
      this.renderCampaignShieldTab(camp, isKeeper, bodyEl);
    }
  },

  renderCampaignAgentsTab(camp, isKeeper, myUid, bodyEl) {
    const roster = camp.roster || [];
    const hideFromPlayers = !!camp.hideAgentsFromPlayers;

    const topControls = isKeeper ? `
      <div class="skills-filter-bar" style="justify-content:space-between; margin-bottom:1rem;">
        <div class="btn-group">
          <button class="btn btn-sm btn-primary" onclick="App.openKeeperAddLocalInvestigatorModal('${camp.id}')">+ Vincular Ficha Local do Guardião</button>
        </div>
        <label style="display:flex; align-items:center; gap:0.4rem;">
          <input type="checkbox" ${hideFromPlayers ? "checked" : ""} onchange="App.toggleCampaignSetting('${camp.id}', 'hideAgentsFromPlayers', this.checked)">
          Ocultar fichas dos outros jogadores
        </label>
      </div>
    ` : `
      <div style="margin-bottom:1rem;">
        <button class="btn btn-sm btn-primary" onclick="App.openJoinCampaignModal(App.state.campaigns.find(c => c.id === '${camp.id}'))">+ Vincular Outro Investigador</button>
      </div>
    `;

    if (!roster.length) {
      bodyEl.innerHTML = `${topControls}<div class="empty-state"><h3>Ainda não há investigadores nesta campanha!</h3><p>Use <strong>Convidar</strong> para enviar o link da mesa ou vincule um investigador.</p></div>`;
      return;
    }

    const visibleRoster = isKeeper || !hideFromPlayers
      ? roster
      : roster.filter(r => r.ownerUid === myUid);

    bodyEl.innerHTML = `
      ${topControls}
      <div class="cards-grid">
        ${visibleRoster.map(r => {
          const s = r.snapshot || {};
          const attrs = s.attrs || { FOR: 50, CON: 50, TAM: 50, DES: 50, INT: 50, POD: 50 };
          const hpMax = this.calcMaxHP(s);
          const hpCur = s.hpCurrent ?? hpMax;
          const sanMax = Math.max(0, 99 - (s.skills?.["Mythos de Cthulhu"]?.value || 0));
          const sanCur = s.sanCurrent ?? attrs.POD;
          const mpMax = this.fifth(attrs.POD);
          const mpCur = s.mpCurrent ?? mpMax;
          const dodgeVal = s.skills?.["Esquivar"]?.value ?? this.half(attrs.DES);
          const occ = COC_DATA.occupations.find(o => o.id === s.occupationId);

          const hpPct = hpMax > 0 ? Math.min(100, Math.max(0, Math.round((hpCur / hpMax) * 100))) : 0;
          const sanPct = sanMax > 0 ? Math.min(100, Math.max(0, Math.round((sanCur / sanMax) * 100))) : 0;
          const mpPct = mpMax > 0 ? Math.min(100, Math.max(0, Math.round((mpCur / mpMax) * 100))) : 0;
          const canRemove = isKeeper || r.ownerUid === myUid;

          return `
            <article class="dossier-card camp-agent-card">
              <div>
                <div style="display:flex; justify-content:space-between; align-items:start;">
                  <div>
                    <h3 style="margin-bottom:0.15rem;">${this.escapeHtml(s.name || "Investigador")}</h3>
                    <small class="hint">${occ ? occ.name : "Investigador"} • ${this.escapeHtml(r.ownerEmail || "")}</small>
                  </div>
                  ${canRemove ? `<button class="btn btn-sm btn-danger" title="Remover da mesa" onclick="App.removeRosterEntry('${camp.id}', '${r.investigatorId}')">&times;</button>` : ""}
                </div>

                <div class="camp-mini-attrs">
                  <div><span>FOR</span><strong>${attrs.FOR}</strong></div>
                  <div><span>DES</span><strong>${attrs.DES}</strong></div>
                  <div><span>INT</span><strong>${attrs.INT}</strong></div>
                  <div><span>CON</span><strong>${attrs.CON}</strong></div>
                  <div><span>POD</span><strong>${attrs.POD}</strong></div>
                </div>

                <div class="camp-bars">
                  <div class="camp-bar-row">
                    <span>VIDA (PV)</span>
                    <div class="camp-bar-track"><div class="camp-bar-fill hp" style="width:${hpPct}%"></div><em>${hpCur} / ${hpMax}</em></div>
                  </div>
                  <div class="camp-bar-row">
                    <span>SANIDADE</span>
                    <div class="camp-bar-track"><div class="camp-bar-fill san" style="width:${sanPct}%"></div><em>${sanCur} / ${sanMax}</em></div>
                  </div>
                  <div class="camp-bar-row">
                    <span>MAGIA (PM)</span>
                    <div class="camp-bar-track"><div class="camp-bar-fill mp" style="width:${mpPct}%"></div><em>${mpCur} / ${mpMax}</em></div>
                  </div>
                </div>

                <div style="display:flex; justify-content:space-between; font-size:0.84rem; margin-top:0.5rem;">
                  <span><strong>SORTE:</strong> ${s.luck ?? 50}</span>
                  <span><strong>MOV:</strong> ${s.mov ?? 8}</span>
                  <span><strong>ESQUIVA:</strong> ${dodgeVal}%</span>
                </div>
              </div>

              <div class="btn-group" style="justify-content:space-between; align-items:center;">
                ${isKeeper ? `
                  <div class="btn-group">
                    <button class="btn btn-sm btn-outline" title="PV -1" onclick="App.quickAdjustRosterStat('${camp.id}', '${r.investigatorId}', 'hpCurrent', -1)">-PV</button>
                    <button class="btn btn-sm btn-outline" title="PV +1" onclick="App.quickAdjustRosterStat('${camp.id}', '${r.investigatorId}', 'hpCurrent', 1)">+PV</button>
                    <button class="btn btn-sm btn-outline" title="SAN -1" onclick="App.quickAdjustRosterStat('${camp.id}', '${r.investigatorId}', 'sanCurrent', -1)">-SAN</button>
                  </div>
                ` : `<span></span>`}
                ${(isKeeper || r.ownerUid === myUid) ? `<button class="btn btn-sm btn-outline" onclick="App.inspectRosterSheet('${camp.id}', '${r.investigatorId}')">Dossiê Completo</button>` : ""}
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;
  },

  async quickAdjustRosterStat(campId, invId, field, delta) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    const entry = camp?.roster?.find(r => r.investigatorId === invId);
    if (!entry || !entry.snapshot) return;

    const s = entry.snapshot;
    const cur = Number(s[field] ?? 0);
    s[field] = Math.max(0, cur + delta);

    // Se o investigador também pertence ao Guardião localmente, sincroniza
    const localInv = this.state.investigators.find(i => i.id === invId);
    if (localInv) {
      localInv[field] = s[field];
      this.saveState(false, localInv);
    }

    if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
    else this.saveState(true);
    this.renderCampaignHub();
  },

  openKeeperAddLocalInvestigatorModal(campId) {
    if (!this.state.investigators.length) {
      CoCUtils.toast("Você ainda não possui fichas criadas na Biblioteca de Investigadores.", "info");
      return;
    }
    const html = `
      <p class="hint" style="margin-bottom:0.75rem;">Adicione um investigador ou aliado/PNJ criado na sua conta diretamente à mesa:</p>
      <div style="display:flex; flex-direction:column; gap:0.45rem;">
        ${this.state.investigators.map(inv => `
          <div class="skill-row">
            <div>
              <strong>${this.escapeHtml(inv.name)}</strong> <small class="hint">(${this.getModeLabel(inv.mode)})</small>
            </div>
            <button class="btn btn-sm btn-primary" onclick="App.keeperAttachInvestigator('${campId}', '${inv.id}')">Vincular</button>
          </div>
        `).join("")}
      </div>
    `;
    this.openModal("Vincular Investigador à Campanha", html);
  },

  async keeperAttachInvestigator(campId, invId) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    const inv = this.state.investigators.find(i => i.id === invId);
    if (!camp || !inv) return;
    camp.roster = camp.roster || [];
    const idx = camp.roster.findIndex(r => r.investigatorId === inv.id);
    const entry = {
      ownerUid: this.state.user ? this.state.user.uid : "local",
      ownerEmail: this.state.user ? this.state.user.email : "Guardião",
      investigatorId: inv.id,
      snapshot: JSON.parse(JSON.stringify(inv))
    };
    if (idx >= 0) camp.roster[idx] = entry;
    else camp.roster.push(entry);

    if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
    else this.saveState();
    this.closeModal();
    this.renderCampaignHub();
    CoCUtils.toast(`${inv.name} vinculado à campanha!`, "success");
  },

  removeRosterEntry(campId, invId) {
    CoCUtils.confirmDialog("Remover Investigador", "Remover este investigador da campanha?", async () => {
      const camp = this.state.campaigns.find(c => c.id === campId);
      if (!camp) return;
      camp.roster = (camp.roster || []).filter(r => r.investigatorId !== invId);
      if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
      else this.saveState();
      this.renderCampaignHub();
      CoCUtils.toast("Investigador removido da mesa.", "info");
    }, "Remover");
  },

  async toggleCampaignSetting(campId, key, val) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    if (!camp) return;
    camp[key] = val;
    if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
    else this.saveState();
    this.renderCampaignHub();
  },

  renderCampaignPlayersTab(camp, isKeeper, myUid, bodyEl) {
    const roster = camp.roster || [];
    const members = camp.memberUids || [];

    bodyEl.innerHTML = `
      <div class="finance-box" style="margin-bottom:1rem;">
        <div class="section-subbar" style="margin-bottom:0.4rem;">
          <h4>Link de Convite da Mesa</h4>
          <button class="btn btn-sm btn-secondary" onclick="App.copyInviteLink('${camp.id}')">🔗 Copiar Link</button>
        </div>
        <input type="text" readonly value="${this.escapeAttr(this.getCampaignInviteLink(camp.id))}" style="width:100%; font-family:monospace; font-size:0.85rem;">
      </div>

      <div class="cards-grid">
        <div class="derived-card">
          <span class="monster-cat">Guardião do Conhecimento Arcano</span>
          <h4>${this.escapeHtml(camp.keeperEmail || "Guardião")}</h4>
        </div>
        ${members.filter(uid => uid !== camp.keeperUid).map(uid => {
          const playerChars = roster.filter(r => r.ownerUid === uid);
          const email = playerChars[0]?.ownerEmail || `Jogador (${uid.slice(0, 6)}...)`;
          return `
            <div class="derived-card">
              <span class="monster-cat">Jogador Conectado</span>
              <h4>${this.escapeHtml(email)}</h4>
              <p class="hint">Investigador(es): ${playerChars.length ? playerChars.map(c => this.escapeHtml(c.snapshot?.name || "—")).join(", ") : "Nenhum vinculado ainda"}</p>
            </div>
          `;
        }).join("")}
      </div>
    `;
  },

  /* ==================== HISTÓRICO DE ROLAGENS DA CAMPANHA ==================== */
  renderCampaignRollsTab(camp, isKeeper, myUid, bodyEl) {
    const logs = (camp.rollLog || []).filter(r => isKeeper || !r.secret || r.rollerUid === myUid);

    bodyEl.innerHTML = `
      <div class="section-subbar" style="margin-bottom:0.85rem;">
        <div>
          <h4>Histórico de Rolagens da Mesa</h4>
          <small class="hint">Rolagens feitas com fichas vinculadas ou pelo botão 🎲 Rolar d100 aparecem aqui.</small>
        </div>
        <div class="btn-group">
          <button class="btn btn-sm btn-primary" onclick="CoCDice.openFreeRollModal()">🎲 Nova Rolagem</button>
          ${isKeeper && logs.length ? `<button class="btn btn-sm btn-outline" onclick="App.clearCampaignRollLog('${camp.id}')">Limpar Log</button>` : ""}
        </div>
      </div>

      ${logs.length ? `
        <div style="display:flex; flex-direction:column; gap:0.45rem;">
          ${logs.map(r => {
            const timeStr = r.at ? new Date(r.at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "";
            return `
              <div class="skill-row roll-log-row tier-${r.level}">
                <div>
                  <strong>${this.escapeHtml(r.actor)}</strong> &rarr; <span>${this.escapeHtml(r.label)}</span>
                  ${r.pushed ? `<span class="badge" style="margin-left:0.35rem;">FORÇADO</span>` : ""}
                  ${r.secret ? `<span class="badge" style="margin-left:0.35rem; background:var(--accent-crimson);">SECRETA</span>` : ""}
                  <br><small class="hint">${timeStr} • Alvo ${r.target}%</small>
                </div>
                <div style="text-align:right;">
                  <strong style="font-size:1.15rem;">${String(r.roll).padStart(2, "0")}</strong><br>
                  <small style="font-weight:700;">${this.escapeHtml(r.tierLabel)}</small>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      ` : `<div class="empty-state"><h3>Nenhuma Rolagem Registrada</h3><p>Clique em <strong>🎲 Rolar d100</strong> ou role diretamente em uma ficha vinculada a esta campanha.</p></div>`}
    `;
  },

  async clearCampaignRollLog(campId) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    if (!camp) return;
    camp.rollLog = [];
    if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
    else this.saveState(true);
    this.renderCampaignHub();
  },

  /* ==================== COMBATES & RASTREADOR DE INICIATIVA ==================== */
  startNewCombatDraft() {
    const camp = this.state.campaigns.find(c => c.id === this.state.activeCampaignId);
    if (!camp) return;

    const initialCombatants = (camp.roster || []).map(r => {
      const s = r.snapshot || {};
      const hpMax = this.calcMaxHP(s);
      return {
        uid: "pc_" + (r.investigatorId || Math.random().toString(36).slice(2, 7)),
        investigatorId: r.investigatorId,
        type: "pc",
        name: s.name || "Investigador",
        init: Number(s.attrs?.DES) || 50,
        firearmReady: false,
        hpCur: s.hpCurrent ?? hpMax,
        hpMax,
        sanCur: s.sanCurrent ?? (s.attrs?.POD || 50),
        mpCur: s.mpCurrent ?? this.fifth(s.attrs?.POD || 50),
        conditions: [],
        attacks: (s.weapons || []).map(w => `${w.name} (${w.damage})`).join("; ") || "Desarmado (1D3+DX)"
      };
    });

    this.state.combatDraft = {
      id: "cmb_" + Date.now(),
      name: "Novo Combate",
      round: 1,
      turnIndex: 0,
      selectedMonsterCat: "all",
      monsterSearch: "",
      combatants: initialCombatants
    };
    this.renderCampaignHub();
  },

  addMonsterToCombatDraft(monsterIdx) {
    if (!this.state.combatDraft) return;
    const all = [...COC_DATA.bestiary, ...this.state.customMonsters];
    const m = all[monsterIdx];
    if (!m) return;

    const sameCount = this.state.combatDraft.combatants.filter(c => c.baseName === m.name).length;
    const label = sameCount > 0 ? `${m.name} #${sameCount + 1}` : m.name;

    this.state.combatDraft.combatants.push({
      uid: "npc_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
      type: "npc",
      baseName: m.name,
      name: label,
      init: Number(m.DES) || 50,
      firearmReady: false,
      hpCur: Number(m.HP) || 10,
      hpMax: Number(m.HP) || 10,
      sanCur: 0,
      mpCur: Number(m.MP) || 0,
      conditions: [],
      sanLoss: m.sanLoss || "0 / 1D6",
      armor: m.armor || "Nenhuma",
      attacks: m.attacks || "—"
    });
    this.renderCombatDraftSelectedList();
  },

  removeFromCombatDraft(uid) {
    if (!this.state.combatDraft) return;
    this.state.combatDraft.combatants = this.state.combatDraft.combatants.filter(c => c.uid !== uid);
    this.renderCombatDraftSelectedList();
  },

  renderCombatDraftMonsterList() {
    const d = this.state.combatDraft;
    const el = document.getElementById("combat-draft-monsters-list");
    if (!d || !el) return;

    const allMonsters = [...COC_DATA.bestiary, ...this.state.customMonsters].map((m, idx) => ({ ...m, idx }));
    const filtered = allMonsters.filter(m => {
      if (d.selectedMonsterCat !== "all" && m.category !== d.selectedMonsterCat) return false;
      if (d.monsterSearch && !m.name.toLowerCase().includes(d.monsterSearch.toLowerCase())) return false;
      return true;
    });

    el.innerHTML = filtered.map(m => `
      <div class="skill-row">
        <div>
          <strong>${this.escapeHtml(m.name)}</strong> <small class="hint">[${this.escapeHtml(m.category)}]</small><br>
          <small>PV: ${m.HP} • DES: ${m.DES} • SAN: ${this.escapeHtml(m.sanLoss)}</small>
        </div>
        <button type="button" class="btn btn-sm btn-secondary" onclick="App.addMonsterToCombatDraft(${m.idx})">+ Adicionar</button>
      </div>
    `).join("") || `<p class="hint">Nenhuma ameaça encontrada.</p>`;
  },

  renderCombatDraftSelectedList() {
    const d = this.state.combatDraft;
    const el = document.getElementById("combat-draft-selected-list");
    const countEl = document.getElementById("combat-draft-count");
    if (!d || !el) return;
    if (countEl) countEl.textContent = d.combatants.length;

    el.innerHTML = d.combatants.map(c => `
      <div class="skill-row">
        <div>
          <strong>${this.escapeHtml(c.name)}</strong> <small class="hint">(${c.type === "pc" ? "Investigador" : "Ameaça"})</small><br>
          <small>PV: ${c.hpCur}/${c.hpMax} • Iniciativa (DES): ${c.init}</small>
        </div>
        <button type="button" class="btn btn-sm btn-danger" onclick="App.removeFromCombatDraft('${c.uid}')">&times;</button>
      </div>
    `).join("");
  },

  async saveCombatDraft() {
    const camp = this.state.campaigns.find(c => c.id === this.state.activeCampaignId);
    const draft = this.state.combatDraft;
    if (!camp || !draft) return;

    draft.combatants.sort((a, b) => (Number(b.init) || 0) - (Number(a.init) || 0));
    camp.combats = camp.combats || [];
    camp.combats.unshift({
      id: draft.id,
      name: draft.name.trim() || "Combate",
      round: 1,
      turnIndex: 0,
      combatants: draft.combatants
    });

    this.state.activeCombatId = draft.id;
    this.state.combatDraft = null;

    if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
    else this.saveState();
    this.renderCampaignHub();
    CoCUtils.toast("Combate iniciado!", "success");
  },

  renderCampaignCombatsTab(camp, isKeeper, bodyEl) {
    if (this.state.combatDraft) {
      const d = this.state.combatDraft;
      const cats = ["all", "Monstros do Mythos", "Divindades do Mythos", "Horrores Tradicionais", "Feras", "Customizada"];

      bodyEl.innerHTML = `
        <div class="finance-box" style="margin-bottom:1rem;">
          <div class="section-subbar" style="margin-bottom:0.5rem;">
            <label style="flex:1; max-width:420px; font-weight:700;">Nome do Combate*
              <input type="text" value="${this.escapeAttr(d.name)}" oninput="App.state.combatDraft.name=this.value">
            </label>
            <div class="btn-group">
              <button class="btn btn-sm btn-outline" onclick="App.state.combatDraft=null; App.renderCampaignHub();">Sair sem salvar</button>
              <button class="btn btn-sm btn-primary" onclick="App.saveCombatDraft()">Salvar &amp; Iniciar Combate</button>
            </div>
          </div>
        </div>

        <div class="two-col">
          <div>
            <h4>Lista de Ameaças (Bestiário)</h4>
            <div class="filter-bar" style="margin:0.5rem 0;">
              <input type="text" placeholder="Buscar ameaça..." value="${this.escapeAttr(d.monsterSearch)}" oninput="App.state.combatDraft.monsterSearch=this.value; App.renderCombatDraftMonsterList();" style="flex:1;">
              <select onchange="App.state.combatDraft.selectedMonsterCat=this.value; App.renderCombatDraftMonsterList();">
                ${cats.map(c => `<option value="${c}" ${d.selectedMonsterCat === c ? "selected" : ""}>${c === "all" ? "Todas as Categorias" : c}</option>`).join("")}
              </select>
            </div>
            <div id="combat-draft-monsters-list" style="max-height:380px; overflow-y:auto; display:flex; flex-direction:column; gap:0.4rem;"></div>
          </div>

          <div>
            <h4>Participantes Selecionados (<span id="combat-draft-count">${d.combatants.length}</span>)</h4>
            <p class="hint" style="margin-bottom:0.5rem;">Iniciativa padrão = DES (+50 se arma de fogo já sacada / Saque Rápido).</p>
            <div id="combat-draft-selected-list" style="display:flex; flex-direction:column; gap:0.4rem;"></div>
          </div>
        </div>
      `;
      this.renderCombatDraftMonsterList();
      this.renderCombatDraftSelectedList();
      return;
    }

    const combats = camp.combats || [];
    if (this.state.activeCombatId) {
      const cmb = combats.find(x => x.id === this.state.activeCombatId);
      if (cmb) {
        const list = cmb.combatants || [];
        const current = list[cmb.turnIndex] || list[0];
        const conditionsList = ["Atordoado", "Caído", "Inconsciente", "Morrendo", "Lesão Grave", "Insano"];

        bodyEl.innerHTML = `
          <div class="section-subbar" style="margin-bottom:0.85rem;">
            <div>
              <h3>⚔ ${this.escapeHtml(cmb.name)}</h3>
              <small class="hint">Rodada Atual: <strong>${cmb.round || 1}</strong></small>
            </div>
            <div class="btn-group">
              ${isKeeper ? `<button class="btn btn-sm btn-secondary" onclick="App.syncCombatToRoster('${camp.id}', '${cmb.id}')" title="Atualiza PV/SAN/PM dos investigadores na campanha">↻ Sincronizar Fichas</button>` : ""}
              <button class="btn btn-sm btn-outline" onclick="App.stepCombatTurn('${camp.id}', '${cmb.id}', -1)">← Voltar Turno</button>
              <button class="btn btn-sm btn-primary" onclick="App.stepCombatTurn('${camp.id}', '${cmb.id}', 1)">Próximo Turno →</button>
              <button class="btn btn-sm btn-outline" onclick="App.state.activeCombatId=null; App.renderCampaignHub();">Lista</button>
            </div>
          </div>

          <div class="two-col">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <h4>Ordem de Iniciativa (DES)</h4>
                ${isKeeper ? `<button class="btn btn-sm btn-outline" onclick="App.sortCombatInitiative('${camp.id}', '${cmb.id}')">⇅ Reordenar</button>` : ""}
              </div>
              <div style="display:flex; flex-direction:column; gap:0.5rem; margin-top:0.5rem;">
                ${list.map((c, idx) => {
                  const isTurn = idx === cmb.turnIndex;
                  const conds = c.conditions || [];
                  return `
                    <div class="combatant-card ${isTurn ? "active-turn" : ""}">
                      <div class="combatant-head">
                        <div>
                          <strong>${isTurn ? "▶ " : ""}${this.escapeHtml(c.name)}</strong>
                          <small class="hint">(${c.type === "pc" ? "Investigador" : "Ameaça"})</small>
                        </div>
                        <div style="display:flex; align-items:center; gap:0.35rem;">
                          <label class="hint" style="font-size:0.78rem;">Inic.
                            <input type="text" inputmode="numeric" class="mini-num-input" ${!isKeeper ? "readonly" : ""} value="${c.init}" onchange="App.updateCombatantField('${camp.id}', '${cmb.id}', '${c.uid}', 'init', this.value)">
                          </label>
                          ${isKeeper ? `<button type="button" class="btn btn-sm ${c.firearmReady ? "btn-primary" : "btn-outline"}" title="Arma de fogo sacada (+50 Iniciativa)" onclick="App.toggleCombatantFirearm('${camp.id}', '${cmb.id}', '${c.uid}')">+50</button>` : ""}
                        </div>
                      </div>

                      <div class="combatant-stats-row">
                        <label>PV
                          <input type="text" inputmode="numeric" class="mini-num-input" ${!isKeeper ? "readonly" : ""} value="${c.hpCur}" onchange="App.updateCombatantField('${camp.id}', '${cmb.id}', '${c.uid}', 'hpCur', this.value)">
                          <small>/${c.hpMax}</small>
                        </label>
                        ${c.type === "pc" ? `
                          <label>SAN
                            <input type="text" inputmode="numeric" class="mini-num-input" ${!isKeeper ? "readonly" : ""} value="${c.sanCur}" onchange="App.updateCombatantField('${camp.id}', '${cmb.id}', '${c.uid}', 'sanCur', this.value)">
                          </label>
                        ` : ""}
                        <label>PM
                          <input type="text" inputmode="numeric" class="mini-num-input" ${!isKeeper ? "readonly" : ""} value="${c.mpCur}" onchange="App.updateCombatantField('${camp.id}', '${cmb.id}', '${c.uid}', 'mpCur', this.value)">
                        </label>
                        ${isKeeper ? `
                          <div class="btn-group">
                            <button class="btn btn-sm btn-outline" title="-1 PV" onclick="App.adjustCombatantHp('${camp.id}', '${cmb.id}', '${c.uid}', -1)">-1</button>
                            <button class="btn btn-sm btn-outline" title="+1 PV" onclick="App.adjustCombatantHp('${camp.id}', '${cmb.id}', '${c.uid}', 1)">+1</button>
                          </div>
                        ` : ""}
                      </div>

                      ${isKeeper ? `
                        <div class="combat-conditions-row">
                          ${conditionsList.map(cond => `
                            <button type="button" class="cond-pill ${conds.includes(cond) ? "active" : ""}" onclick="App.toggleCombatantCondition('${camp.id}', '${cmb.id}', '${c.uid}', '${cond}')">${cond}</button>
                          `).join("")}
                        </div>
                      ` : (conds.length ? `<div class="combat-conditions-row">${conds.map(cond => `<span class="cond-pill active">${cond}</span>`).join("")}</div>` : "")}
                    </div>
                  `;
                }).join("")}
              </div>
            </div>

            <div class="derived-card">
              <h4>Turno Atual</h4>
              ${current ? `
                <h3 style="margin-top:0.4rem;">${this.escapeHtml(current.name)}</h3>
                <p class="monster-cat">${current.type === "pc" ? "Investigador" : "Ameaça / PNJ"} • Iniciativa ${current.init}</p>
                <p style="margin-top:0.5rem;"><strong>PV:</strong> ${current.hpCur} / ${current.hpMax} &bull; <strong>PM:</strong> ${current.mpCur}${current.type === "pc" ? ` &bull; <strong>SAN:</strong> ${current.sanCur}` : ""}</p>
                ${(current.conditions || []).length ? `<p style="margin-top:0.35rem;"><strong>Estados:</strong> ${current.conditions.join(", ")}</p>` : ""}
                ${current.armor ? `<p style="margin-top:0.35rem;"><strong>Armadura:</strong> ${this.escapeHtml(current.armor)}</p>` : ""}
                ${current.sanLoss ? `<p><strong>Perda de SAN:</strong> ${this.escapeHtml(current.sanLoss)}</p>` : ""}
                <p style="margin-top:0.5rem;"><strong>Ataques / Armas:</strong><br>${this.escapeHtml(current.attacks || "—")}</p>
              ` : `<p class="hint">Nenhum combatente neste encontro.</p>`}
            </div>
          </div>
        `;
        return;
      }
    }

    bodyEl.innerHTML = `
      ${isKeeper ? `<div style="margin-bottom:1rem;"><button class="btn btn-sm btn-primary" onclick="App.startNewCombatDraft()">+ Criar Novo Combate</button></div>` : ""}
      ${combats.length ? `<div class="cards-grid">${combats.map(cmb => `
        <article class="dossier-card">
          <div>
            <span class="monster-cat">Rodada ${cmb.round || 1} • ${(cmb.combatants || []).length} combatente(s)</span>
            <h3>${this.escapeHtml(cmb.name)}</h3>
            <p class="hint">${(cmb.combatants || []).map(c => this.escapeHtml(c.name)).join(", ")}</p>
          </div>
          <div class="btn-group">
            <button class="btn btn-sm btn-primary" onclick="App.state.activeCombatId='${cmb.id}'; App.renderCampaignHub();">Abrir Combate</button>
            ${isKeeper ? `<button class="btn btn-sm btn-danger" onclick="App.deleteCombat('${camp.id}', '${cmb.id}')">Encerrar</button>` : ""}
          </div>
        </article>
      `).join("")}</div>` : `<div class="empty-state"><h3>Nenhum Combate Registrado</h3><p>Clique em <strong>+ Criar Novo Combate</strong> para montar uma ordem de iniciativa com investigadores e criaturas do Bestiário.</p></div>`}
    `;
  },

  async stepCombatTurn(campId, combatId, delta) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    const cmb = camp?.combats?.find(x => x.id === combatId);
    if (!cmb || !cmb.combatants?.length) return;

    const len = cmb.combatants.length;
    let nextIdx = (cmb.turnIndex || 0) + delta;
    if (nextIdx >= len) {
      nextIdx = 0;
      cmb.round = (cmb.round || 1) + 1;
    } else if (nextIdx < 0) {
      nextIdx = len - 1;
      cmb.round = Math.max(1, (cmb.round || 1) - 1);
    }
    cmb.turnIndex = nextIdx;

    if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
    else this.saveState();
    this.renderCampaignHub();
  },

  async adjustCombatantHp(campId, combatId, uid, delta) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    const cmb = camp?.combats?.find(x => x.id === combatId);
    const target = cmb?.combatants?.find(c => c.uid === uid);
    if (!target) return;

    target.hpCur = Math.max(0, (Number(target.hpCur) || 0) + delta);
    if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
    else this.saveState();
    this.renderCampaignHub();
  },

  async updateCombatantField(campId, combatId, uid, field, rawVal) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    const cmb = camp?.combats?.find(x => x.id === combatId);
    const target = cmb?.combatants?.find(c => c.uid === uid);
    if (!target) return;

    const val = CoCUtils.readDigitsOnly(rawVal) ?? 0;
    target[field] = Math.max(0, val);
    if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
    else this.saveState();
  },

  async toggleCombatantFirearm(campId, combatId, uid) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    const cmb = camp?.combats?.find(x => x.id === combatId);
    const target = cmb?.combatants?.find(c => c.uid === uid);
    if (!target) return;

    target.firearmReady = !target.firearmReady;
    target.init = (Number(target.init) || 0) + (target.firearmReady ? 50 : -50);
    cmb.combatants.sort((a, b) => (Number(b.init) || 0) - (Number(a.init) || 0));

    if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
    else this.saveState();
    this.renderCampaignHub();
  },

  async sortCombatInitiative(campId, combatId) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    const cmb = camp?.combats?.find(x => x.id === combatId);
    if (!cmb) return;
    cmb.combatants.sort((a, b) => (Number(b.init) || 0) - (Number(a.init) || 0));
    cmb.turnIndex = 0;
    if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
    else this.saveState();
    this.renderCampaignHub();
  },

  async toggleCombatantCondition(campId, combatId, uid, cond) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    const cmb = camp?.combats?.find(x => x.id === combatId);
    const target = cmb?.combatants?.find(c => c.uid === uid);
    if (!target) return;

    target.conditions = target.conditions || [];
    if (target.conditions.includes(cond)) {
      target.conditions = target.conditions.filter(x => x !== cond);
    } else {
      target.conditions.push(cond);
    }

    if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
    else this.saveState();
    this.renderCampaignHub();
  },

  async syncCombatToRoster(campId, combatId) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    const cmb = camp?.combats?.find(x => x.id === combatId);
    if (!camp || !cmb) return;

    let updatedCount = 0;
    for (const c of (cmb.combatants || [])) {
      if (c.type !== "pc") continue;
      const entry = (camp.roster || []).find(r =>
        (c.investigatorId && r.investigatorId === c.investigatorId) ||
        `pc_${r.investigatorId}` === c.uid
      );
      if (entry && entry.snapshot) {
        entry.snapshot.hpCurrent = c.hpCur;
        entry.snapshot.sanCurrent = c.sanCur;
        entry.snapshot.mpCurrent = c.mpCur;
        updatedCount++;

        const localInv = this.state.investigators.find(i => i.id === entry.investigatorId);
        if (localInv) {
          localInv.hpCurrent = c.hpCur;
          localInv.sanCurrent = c.sanCur;
          localInv.mpCurrent = c.mpCur;
          this.saveState(false, localInv);
        }
      }
    }

    if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
    else this.saveState(true);
    CoCUtils.toast(`PV, SAN e PM sincronizados para ${updatedCount} investigador(es)!`, "success");
  },

  deleteCombat(campId, combatId) {
    CoCUtils.confirmDialog("Encerrar Combate", "Encerrar e remover este combate?", async () => {
      const camp = this.state.campaigns.find(c => c.id === campId);
      if (!camp) return;
      camp.combats = (camp.combats || []).filter(x => x.id !== combatId);
      this.state.activeCombatId = null;
      if (window.FirebaseService && this.state.user) await window.FirebaseService.saveCampaign(camp);
      else this.saveState();
      this.renderCampaignHub();
      CoCUtils.toast("Combate encerrado.", "info");
    }, "Encerrar");
  },

  renderCampaignShieldTab(camp, isKeeper, bodyEl) {
    const idx = this.state.campaigns.findIndex(c => c.id === camp.id);
    const isPrivate = !!camp.keeperScreenPrivate;

    bodyEl.innerHTML = `
      <div class="two-col">
        <div class="derived-card">
          <h4>Diário &amp; Pistas da Investigação (Visível à Mesa)</h4>
          <textarea rows="9" style="width:100%; margin-top:0.5rem;" ${!isKeeper ? "readonly" : ""} oninput="App.updateCampaignField(${idx}, 'clues', this.value)">${this.escapeHtml(camp.clues || "")}</textarea>
        </div>

        <div class="derived-card" style="border-left:4px solid var(--accent-crimson);">
          <h4>🛡️ Escudo do Guardião (Notas Secretas)</h4>
          ${isKeeper ? `
            <p class="hint" style="margin-bottom:0.4rem;">Status do Escudo Privado: <strong>${isPrivate ? "LIGADO (oculto dos jogadores)" : "DESLIGADO"}</strong></p>
            <textarea rows="9" style="width:100%;" placeholder="Segredos dos cultistas, perdas de Sanidade previstas, gatilhos de cena..." oninput="App.updateCampaignField(${idx}, 'keeperSecretNotes', this.value)">${this.escapeHtml(camp.keeperSecretNotes || "")}</textarea>
          ` : (isPrivate ? `<p class="hint" style="margin-top:0.75rem;">O Escudo do Guardião está ativo. Apenas o Guardião pode visualizar estas anotações.</p>` : `<p style="margin-top:0.5rem; white-space:pre-wrap;">${this.escapeHtml(camp.keeperSecretNotes || "Nenhuma anotação secreta.")}</p>`)}
        </div>
      </div>
    `;
  },

  inspectRosterSheet(campId, invId) {
    const camp = this.state.campaigns.find(c => c.id === campId);
    if (!camp) return;
    const entry = (camp.roster || []).find(r => r.investigatorId === invId);
    if (!entry || !entry.snapshot) return;
    const s = entry.snapshot;
    const occ = COC_DATA.occupations.find(o => o.id === s.occupationId);
    const { db, build } = this.calcDamageBonusAndBuild(s.attrs.FOR, s.attrs.TAM);
    const hpMax = this.calcMaxHP(s);

    const skillsList = Object.entries(s.skills || {})
      .filter(([, v]) => v.value > v.base)
      .sort((a, b) => b[1].value - a[1].value)
      .map(([k, v]) => `<li>${this.escapeHtml(k)}: <strong>${v.value}%</strong> (${this.half(v.value)}/${this.fifth(v.value)})</li>`)
      .join("");

    const weaponsList = (s.weapons || []).map(w => `<li><strong>${this.escapeHtml(w.name)}</strong> (${this.escapeHtml(w.skill)}) — ${this.escapeHtml(w.damage)}</li>`).join("");
    const phobias = (s.phobiasList || []).length ? `<p style="margin-top:0.5rem;"><strong>Fobias/Manias:</strong> ${s.phobiasList.map(p => this.escapeHtml(p)).join(", ")}</p>` : "";

    const html = `
      <div style="display:flex; flex-direction:column; gap:0.75rem;">
        <div>
          <span class="monster-cat">${occ ? occ.name : "Investigador"} • ${this.escapeHtml(s.player || entry.ownerEmail)} • ${s.age} anos</span>
          <p style="margin-top:0.4rem;">
            <strong>PV:</strong> ${s.hpCurrent}/${hpMax} &bull;
            <strong>SAN:</strong> ${s.sanCurrent} &bull;
            <strong>PM:</strong> ${s.mpCurrent} &bull;
            <strong>Sorte:</strong> ${s.luck} &bull;
            <strong>MOV:</strong> ${s.mov || 8} &bull;
            <strong>DX:</strong> ${db} (Corpo ${build})
          </p>
        </div>

        <div class="camp-mini-attrs" style="grid-template-columns: repeat(4, 1fr);">
          ${["FOR", "CON", "TAM", "DES", "APA", "INT", "POD", "EDU"].map(k => `<div><span>${k}</span><strong>${s.attrs[k]}</strong> <small>(${this.half(s.attrs[k])}/${this.fifth(s.attrs[k])})</small></div>`).join("")}
        </div>

        <div class="two-col">
          <div>
            <h4>Perícias Treinadas</h4>
            <ul style="margin-left:1.1rem; font-size:0.88rem; max-height:200px; overflow-y:auto;">${skillsList || "<li>Nenhuma perícia acima do valor base.</li>"}</ul>
          </div>
          <div>
            <h4>Armas &amp; Combate</h4>
            <ul style="margin-left:1.1rem; font-size:0.88rem;">${weaponsList || "<li>Nenhuma arma equipada.</li>"}</ul>
            ${phobias}
            ${s.backstory?.significantPeople ? `<p style="margin-top:0.5rem; font-size:0.88rem;"><strong>Conexão-Chave:</strong> ${this.escapeHtml(s.backstory[s.keyConnection || "significantPeople"] || s.backstory.significantPeople)}</p>` : ""}
          </div>
        </div>
      </div>
    `;
    this.openModal(`Dossiê Completo — ${s.name}`, html);
  },

  updateCampaignField(idx, field, val) {
    const camp = this.state.campaigns[idx];
    if (!camp) return;
    camp[field] = val;
    this.saveState(true);
    if (window.FirebaseService && this.state.user) {
      CoCUtils.debounce("camp_field_" + camp.id + "_" + field, () => {
        window.FirebaseService.saveCampaign(camp);
      }, 800);
    }
  },

  deleteCampaign(campId) {
    CoCUtils.confirmDialog("Excluir Campanha", "Excluir esta campanha permanentemente?", async () => {
      if (window.FirebaseService && this.state.user) {
        await window.FirebaseService.deleteCampaign(campId);
      } else {
        this.state.campaigns = this.state.campaigns.filter(c => c.id !== campId);
        this.saveState(true);
        this.renderCampaignList();
      }
      CoCUtils.toast("Campanha excluída.", "info");
    }, "Excluir");
  }
};
