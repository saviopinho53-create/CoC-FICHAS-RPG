/* ==========================================================================
   MOTOR DE DADOS d100 — CHAMADO DE CTHULHU 7ª EDIÇÃO
   (Bônus/Penalidade, Teste Forçado, Gasto de Sorte, Dano e Log de Mesa)
   ========================================================================== */

window.CoCDice = {
  lastContext: null,

  rollD100(target, modifier = 0) {
    const t = Math.max(1, Math.min(150, Number(target) || 50));
    const mod = Math.max(-2, Math.min(2, Number(modifier) || 0));

    const units = Math.floor(Math.random() * 10); // 0..9
    const tensCount = 1 + Math.abs(mod);
    const tensRolls = [];
    for (let i = 0; i < tensCount; i++) {
      tensRolls.push(Math.floor(Math.random() * 10) * 10); // 0, 10..90
    }

    const candidates = tensRolls.map(tens => {
      const total = tens === 0 && units === 0 ? 100 : tens + units;
      return { tens, total };
    });

    let chosen = candidates[0];
    if (mod > 0) {
      chosen = candidates.reduce((best, cur) => (cur.total < best.total ? cur : best), candidates[0]);
    } else if (mod < 0) {
      chosen = candidates.reduce((worst, cur) => (cur.total > worst.total ? cur : worst), candidates[0]);
    }

    const roll = chosen.total;
    const hard = Math.floor(t / 2);
    const extreme = Math.floor(t / 5);
    const isFumble = roll === 100 || (t < 50 && roll >= 96);

    let level = "fail";
    let label = "Falha";
    if (roll === 1) {
      level = "critical";
      label = "Sucesso Crítico!";
    } else if (isFumble) {
      level = "fumble";
      label = "Desastre!";
    } else if (roll <= extreme) {
      level = "extreme";
      label = "Sucesso Extremo";
    } else if (roll <= hard) {
      level = "hard";
      label = "Sucesso Bom";
    } else if (roll <= t) {
      level = "regular";
      label = "Sucesso Regular";
    }

    const isSuccess = ["critical", "extreme", "hard", "regular"].includes(level);
    const luckToRegular = !isSuccess && !isFumble ? Math.max(0, roll - t) : null;
    const luckToHard = roll > hard && !isFumble ? Math.max(0, roll - hard) : null;
    const luckToExtreme = roll > extreme && !isFumble ? Math.max(0, roll - extreme) : null;

    return {
      roll,
      target: t,
      hard,
      extreme,
      units,
      tensRolls,
      modifier: mod,
      level,
      label,
      isSuccess,
      isFumble,
      luckToRegular,
      luckToHard,
      luckToExtreme
    };
  },

  rollDamageExpr(expr, dbStr = "Nenhum") {
    let raw = String(expr || "1D3").toUpperCase().replace(/\s+/g, "");
    const normalizedDb = dbStr && dbStr !== "Nenhum" ? dbStr.toUpperCase().replace(/\s+/g, "") : "0";
    const halfDb = normalizedDb === "+1D4" ? "+1D2" : (normalizedDb === "+1D6" ? "+1D3" : (normalizedDb === "+2D6" ? "+1D6" : normalizedDb));

    raw = raw.replace(/1\/2DX|MEIODX/g, halfDb).replace(/DX|DB/g, normalizedDb);
    raw = raw.replace(/\+\+/g, "+").replace(/\+-/g, "-").replace(/--/g, "+");

    const tokens = raw.match(/[+-]?[^+-]+/g) || ["1D3"];
    let total = 0;
    const parts = [];

    for (const tok of tokens) {
      const sign = tok.startsWith("-") ? -1 : 1;
      const body = tok.replace(/^[+-]/, "");
      const diceMatch = body.match(/^(\d+)D(\d+)$/);
      if (diceMatch) {
        const cnt = Math.min(20, parseInt(diceMatch[1], 10));
        const sides = Math.min(1000, parseInt(diceMatch[2], 10));
        const res = CoCUtils.rollDiceDetailed(cnt, sides);
        total += sign * res.total;
        parts.push(`${sign < 0 ? "-" : ""}${cnt}D${sides}[${res.rolls.join(",")}]`);
      } else {
        const num = parseInt(body, 10);
        if (!Number.isNaN(num)) {
          total += sign * num;
          parts.push(`${sign < 0 ? "-" : "+"}${num}`);
        }
      }
    }

    return { total: Math.max(0, total), breakdown: parts.join(" "), expr: raw };
  },

  openRoller(opts = {}) {
    const inv = App.getCurrentInvestigator();
    const label = opts.label || "Teste Livre";
    const target = Number(opts.target ?? 50);
    const kind = opts.kind || "generic"; // attribute | skill | luck | san | weapon | generic
    const skillName = opts.skillName || null;
    const damageExpr = opts.damageExpr || null;
    const modifier = Number(opts.modifier ?? 0);
    const pushed = !!opts.pushed;

    this.lastContext = {
      label,
      target,
      kind,
      skillName,
      damageExpr,
      modifier,
      pushed,
      investigatorId: inv ? inv.id : null,
      investigatorName: inv ? inv.name : "Investigador",
      secret: !!opts.secret,
      result: null
    };

    const res = this.rollD100(target, modifier);
    this.lastContext.result = res;

    // Auto-marca perícia em caso de sucesso (exceto teste de sorte/san/genérico)
    let autoMarked = false;
    if (inv && kind === "skill" && skillName && inv.skills[skillName] && res.isSuccess) {
      const meta = COC_DATA.baseSkills.find(b => b.name === skillName);
      if (!meta || !meta.noDev) {
        if (!inv.skills[skillName].checked) {
          inv.skills[skillName].checked = true;
          autoMarked = true;
          App.renderSkills();
          App.saveState();
        }
      }
    }

    this.renderRollerModal(autoMarked);
    this.maybeLogRollToCampaign(this.lastContext);
  },

  rerollWithModifier(newMod, isPush = false) {
    if (!this.lastContext) return;
    this.openRoller({
      ...this.lastContext,
      modifier: newMod,
      pushed: isPush || this.lastContext.pushed
    });
  },

  spendLuck(cost, targetTierLabel) {
    const ctx = this.lastContext;
    const inv = App.getCurrentInvestigator();
    if (!ctx || !inv || !ctx.result) return;
    if ((inv.luck || 0) < cost) {
      CoCUtils.toast("Sorte insuficiente para ajustar este teste.", "error");
      return;
    }

    inv.luck = Math.max(0, (inv.luck || 0) - cost);
    ctx.result.isSuccess = true;
    ctx.result.level = targetTierLabel === "Sucesso Extremo" ? "extreme" : (targetTierLabel === "Sucesso Bom" ? "hard" : "regular");
    ctx.result.label = `${targetTierLabel} (via ${cost} Sorte)`;
    ctx.result.spentLuck = cost;

    if (ctx.kind === "skill" && ctx.skillName && inv.skills[ctx.skillName]) {
      const meta = COC_DATA.baseSkills.find(b => b.name === ctx.skillName);
      if (!meta || !meta.noDev) {
        inv.skills[ctx.skillName].checked = true;
        App.renderSkills();
      }
    }

    App.recalcDerived();
    App.syncInvestigatorToJoinedCampaigns(inv);
    App.saveState();
    this.renderRollerModal(false);
    CoCUtils.toast(`Gastos ${cost} pts de Sorte! Restam ${inv.luck}.`, "success");
  },

  rollWeaponDamage() {
    const ctx = this.lastContext;
    const inv = App.getCurrentInvestigator();
    if (!ctx || !ctx.damageExpr) return;
    const db = inv ? CoCUtils.calcDamageBonusAndBuild(inv.attrs.FOR, inv.attrs.TAM).db : "Nenhum";
    const dmg = this.rollDamageExpr(ctx.damageExpr, db);
    const el = document.getElementById("dice-damage-out");
    if (el) {
      el.innerHTML = `<div class="dice-dmg-box">⚔ Dano: <strong>${dmg.total}</strong> <small>(${CoCUtils.escapeHtml(dmg.breakdown)})</small></div>`;
    }
  },

  renderRollerModal(autoMarked = false) {
    const ctx = this.lastContext;
    const res = ctx.result;
    const inv = App.getCurrentInvestigator();
    const canSpendLuck = inv && ctx.kind !== "luck" && ctx.kind !== "san" && !res.isFumble;
    const canPush = !res.isSuccess && !res.isFumble && !ctx.pushed && ctx.kind !== "luck" && ctx.kind !== "san";

    const modButtons = [-2, -1, 0, 1, 2].map(m => {
      const lbl = m === 0 ? "Normal" : (m > 0 ? `+${m} Bônus` : `${m} Penal.`);
      return `<button type="button" class="btn btn-sm ${ctx.modifier === m ? "btn-primary" : "btn-outline"}" onclick="CoCDice.rerollWithModifier(${m}, false)">${lbl}</button>`;
    }).join("");

    const tensText = res.tensRolls.length > 1
      ? `Dezenas: [${res.tensRolls.map(t => String(t).padStart(2, "0")).join(", ")}] + Unidade: ${res.units}`
      : `Reg: ≤${res.target} | Bom (½): ≤${res.hard} | Ext (⅕): ≤${res.extreme}`;

    let luckButtons = "";
    if (canSpendLuck) {
      const opts = [];
      if (res.luckToRegular && res.luckToRegular > 0 && (inv.luck || 0) >= res.luckToRegular) {
        opts.push(`<button type="button" class="btn btn-sm btn-secondary" onclick="CoCDice.spendLuck(${res.luckToRegular}, 'Sucesso Regular')">Gastar ${res.luckToRegular} Sorte → Regular</button>`);
      }
      if (res.luckToHard && res.luckToHard > 0 && (inv.luck || 0) >= res.luckToHard) {
        opts.push(`<button type="button" class="btn btn-sm btn-secondary" onclick="CoCDice.spendLuck(${res.luckToHard}, 'Sucesso Bom')">Gastar ${res.luckToHard} Sorte → Bom</button>`);
      }
      if (res.luckToExtreme && res.luckToExtreme > 0 && (inv.luck || 0) >= res.luckToExtreme) {
        opts.push(`<button type="button" class="btn btn-sm btn-secondary" onclick="CoCDice.spendLuck(${res.luckToExtreme}, 'Sucesso Extremo')">Gastar ${res.luckToExtreme} Sorte → Extremo</button>`);
      }
      if (opts.length) {
        luckButtons = `<div class="dice-luck-row"><small class="hint">Sorte atual: <strong>${inv.luck}</strong></small><div class="btn-group">${opts.join("")}</div></div>`;
      }
    }

    const html = `
      <div class="dice-modal-wrap">
        <div class="dice-target-row">
          <div>
            <span class="monster-cat">${CoCUtils.escapeHtml(ctx.investigatorName)}${ctx.pushed ? " • TESTE FORÇADO" : ""}</span>
            <h3 style="margin-top:0.15rem;">${CoCUtils.escapeHtml(ctx.label)} (${res.target}%)</h3>
          </div>
          <label class="hint" style="display:flex; align-items:center; gap:0.35rem; cursor:pointer;">
            <input type="checkbox" ${ctx.secret ? "checked" : ""} onchange="CoCDice.lastContext.secret=this.checked">
            Rolagem Secreta
          </label>
        </div>

        <div class="dice-result-card tier-${res.level}">
          <div class="dice-big-number">${String(res.roll).padStart(2, "0")}</div>
          <div class="dice-tier-label">${res.label}</div>
          <div class="dice-meta-line">${tensText}</div>
          ${autoMarked ? `<div class="dice-marked-pill">✓ Perícia marcada para Fase de Desenvolvimento</div>` : ""}
        </div>

        <div class="dice-mod-bar">
          <small class="hint">Rolar novamente com:</small>
          <div class="btn-group">${modButtons}</div>
        </div>

        <div class="btn-group" style="justify-content:space-between; flex-wrap:wrap; margin-top:0.4rem;">
          <div class="btn-group">
            ${canPush ? `<button type="button" class="btn btn-sm btn-danger" onclick="CoCDice.rerollWithModifier(0, true)">Forçar Teste (Pushed Roll)</button>` : ""}
            ${ctx.damageExpr ? `<button type="button" class="btn btn-sm btn-primary" onclick="CoCDice.rollWeaponDamage()">⚔ Rolar Dano (${CoCUtils.escapeHtml(ctx.damageExpr)})</button>` : ""}
          </div>
          <button type="button" class="btn btn-sm btn-outline" onclick="App.closeModal()">Fechar</button>
        </div>

        ${luckButtons}
        <div id="dice-damage-out"></div>
      </div>
    `;

    App.openModal("Rolagem de Dados — d100", html);
  },

  openFreeRollModal() {
    const html = `
      <form onsubmit="event.preventDefault(); CoCDice.openRoller({ label: document.getElementById('free-roll-lbl').value || 'Teste Livre', target: CoCUtils.readDigitsOnly(document.getElementById('free-roll-target').value) ?? 50, modifier: Number(document.getElementById('free-roll-mod').value), secret: document.getElementById('free-roll-secret').checked });" style="display:flex; flex-direction:column; gap:0.75rem;">
        <label>Descrição do Teste
          <input type="text" id="free-roll-lbl" placeholder="Ex: Encontrar, Esquivar, Sorte...">
        </label>
        <div class="two-col">
          <label>Valor Alvo (%)
            <input type="text" inputmode="numeric" id="free-roll-target" value="50">
          </label>
          <label>Dados Bônus / Penalidade
            <select id="free-roll-mod">
              <option value="2">+2 Dados de Bônus</option>
              <option value="1">+1 Dado de Bônus</option>
              <option value="0" selected>Normal (1d100)</option>
              <option value="-1">-1 Dado de Penalidade</option>
              <option value="-2">-2 Dados de Penalidade</option>
            </select>
          </label>
        </div>
        <label style="display:flex; align-items:center; gap:0.4rem;">
          <input type="checkbox" id="free-roll-secret"> Rolagem Secreta (apenas Guardião vê na campanha)
        </label>
        <div class="btn-group" style="justify-content:flex-end;">
          <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">🎲 Rolar 1d100</button>
        </div>
      </form>
    `;
    App.openModal("Rolador Rápido d100", html);
  },

  async maybeLogRollToCampaign(ctx) {
    if (!App.state.campaigns.length || !ctx.result) return;
    // Encontra campanha ativa ou campanha em que o investigador atual está vinculado
    let camp = App.state.activeCampaignId
      ? App.state.campaigns.find(c => c.id === App.state.activeCampaignId)
      : null;

    if (!camp && ctx.investigatorId) {
      camp = App.state.campaigns.find(c =>
        (c.roster || []).some(r => r.investigatorId === ctx.investigatorId)
      );
    }
    if (!camp) return;

    const entry = {
      id: "roll_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
      at: new Date().toISOString(),
      rollerUid: App.state.user ? App.state.user.uid : "local",
      actor: ctx.investigatorName || "Guardião",
      label: ctx.label,
      roll: ctx.result.roll,
      target: ctx.result.target,
      level: ctx.result.level,
      tierLabel: ctx.result.label,
      pushed: !!ctx.pushed,
      secret: !!ctx.secret
    };

    camp.rollLog = [entry, ...(camp.rollLog || [])].slice(0, 40);
    if (window.FirebaseService && App.state.user) {
      CoCUtils.debounce("camp_roll_" + camp.id, () => {
        window.FirebaseService.saveCampaign(camp);
      }, 400);
    } else {
      App.saveState(true);
    }
  }
};
