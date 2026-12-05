/* ==========================================================================
   UTILITÁRIOS, CÁLCULOS CoC 7e, TOASTS & MODAIS DE DIÁLOGO
   ========================================================================== */

window.CoCUtils = {
  _timers: {},

  debounce(key, fn, delay = 800) {
    if (this._timers[key]) clearTimeout(this._timers[key]);
    this._timers[key] = setTimeout(() => {
      delete this._timers[key];
      fn();
    }, delay);
  },

  readDigitsOnly(raw) {
    const clean = String(raw || "").replace(/\D/g, "");
    return clean === "" ? null : parseInt(clean, 10);
  },

  rollDice(count, sides) {
    return this.rollDiceDetailed(count, sides).total;
  },

  rollDiceDetailed(count, sides) {
    let total = 0;
    const rolls = [];
    for (let i = 0; i < count; i++) {
      const r = Math.floor(Math.random() * sides) + 1;
      rolls.push(r);
      total += r;
    }
    return { total, rolls };
  },

  half(val) {
    return Math.floor((Number(val) || 0) / 2);
  },

  fifth(val) {
    return Math.floor((Number(val) || 0) / 5);
  },

  getHpDivisor(charObj) {
    if (!charObj) return 10;
    if (charObj.doubleHp || charObj.mode === "pulp") return 5;
    return 10;
  },

  calcMaxHP(charObj) {
    const con = Number(charObj?.attrs?.CON) || 0;
    const tam = Number(charObj?.attrs?.TAM) || 0;
    return Math.max(1, Math.floor((con + tam) / this.getHpDivisor(charObj)));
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
    const extra = Math.ceil((sum - 364) / 80);
    return { db: `+${3 + extra}D6`, build: 4 + extra };
  },

  calcMOV(forVal, desVal, tamVal, age, mode = "standard") {
    let mov = 8;
    const f = Number(forVal) || 0;
    const d = Number(desVal) || 0;
    const t = Number(tamVal) || 0;
    if (f < t && d < t) mov = 7;
    else if (f > t && d > t) mov = 9;

    const a = Number(age) || 25;
    if (mode !== "pulp") {
      if (a >= 80) mov -= 5;
      else if (a >= 70) mov -= 4;
      else if (a >= 60) mov -= 3;
      else if (a >= 50) mov -= 2;
      else if (a >= 40) mov -= 1;
    }
    return Math.max(1, mov);
  },

  calcOccPointsMax(occId, attrs) {
    const occ = COC_DATA.occupations.find(o => o.id === occId);
    if (!occ) return (attrs.EDU || 0) * 4;
    const a = attrs || {};
    switch (occ.formula) {
      case "EDU*4": return (a.EDU || 0) * 4;
      case "EDU*2+DES*2": return (a.EDU || 0) * 2 + (a.DES || 0) * 2;
      case "EDU*2+FOR*2": return (a.EDU || 0) * 2 + (a.FOR || 0) * 2;
      case "EDU*2+APA*2": return (a.EDU || 0) * 2 + (a.APA || 0) * 2;
      case "EDU*2+POD*2": return (a.EDU || 0) * 2 + (a.POD || 0) * 2;
      case "EDU*2+MAX(FOR,DES)*2": return (a.EDU || 0) * 2 + Math.max(a.FOR || 0, a.DES || 0) * 2;
      case "EDU*2+MAX(APA,FOR,DES)*2": return (a.EDU || 0) * 2 + Math.max(a.APA || 0, a.FOR || 0, a.DES || 0) * 2;
      case "EDU*2+MAX(APA,INT)*2": return (a.EDU || 0) * 2 + Math.max(a.APA || 0, a.INT || 0) * 2;
      case "EDU*2+MAX(APA,POD)*2": return (a.EDU || 0) * 2 + Math.max(a.APA || 0, a.POD || 0) * 2;
      case "EDU*2+MAX(DES,INT)*2": return (a.EDU || 0) * 2 + Math.max(a.DES || 0, a.INT || 0) * 2;
      case "EDU*2+MAX(FOR,POD)*2": return (a.EDU || 0) * 2 + Math.max(a.FOR || 0, a.POD || 0) * 2;
      default: return (a.EDU || 0) * 4;
    }
  },

  calcFinances(nc, era) {
    const v = Number(nc) || 0;
    const isModern = era === "modern";
    const is1870 = era === "1870";
    const mult = isModern ? 20 : (is1870 ? 0.5 : 1);
    const fmt = (n) => {
      const val = n * mult;
      if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
      if (val >= 1000) return `$${Math.round(val).toLocaleString("pt-BR")}`;
      return `$${val.toFixed(2).replace(".", ",")}`;
    };

    if (v === 0) return { tier: "Pobretão", spending: fmt(0.5), cash: fmt(0.5), assets: "Nenhum" };
    if (v <= 9) return { tier: "Pobre", spending: fmt(2), cash: fmt(v), assets: fmt(v * 10) };
    if (v <= 49) return { tier: "Médio", spending: fmt(10), cash: fmt(v * 2), assets: fmt(v * 50) };
    if (v <= 89) return { tier: "Rico", spending: fmt(50), cash: fmt(v * 5), assets: fmt(v * 500) };
    if (v <= 98) return { tier: "Muito Rico", spending: fmt(250), cash: fmt(v * 20), assets: fmt(v * 2000) };
    return { tier: "Fabulosamente Rico", spending: fmt(5000), cash: fmt(50000), assets: `${fmt(5000000)}+` };
  },

  getModeLabel(mode) {
    if (mode === "pulp") return "Pulp Cthulhu";
    if (mode === "ddt") return "Down Darker Trails";
    return "Chamado de Cthulhu 7e";
  },

  escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  },

  escapeAttr(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  },

  toast(message, type = "info", duration = 3400) {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container no-print";
      document.body.appendChild(container);
    }
    const el = document.createElement("div");
    el.className = `toast toast-${type}`;
    el.textContent = message;
    container.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => el.remove(), 260);
    }, duration);
  },

  confirmDialog(title, message, onConfirm, confirmLabel = "Confirmar", danger = true) {
    const html = `
      <p style="margin-bottom:1.1rem; line-height:1.55;">${this.escapeHtml(message)}</p>
      <div class="btn-group" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancelar</button>
        <button type="button" id="dlg-confirm-btn" class="btn ${danger ? "btn-danger" : "btn-primary"}">${this.escapeHtml(confirmLabel)}</button>
      </div>
    `;
    App.openModal(title, html);
    document.getElementById("dlg-confirm-btn").onclick = () => {
      App.closeModal();
      if (typeof onConfirm === "function") onConfirm();
    };
  },

  promptDialog(title, label, placeholder, defaultValue, onSubmit, submitLabel = "Confirmar") {
    const html = `
      <form id="dlg-prompt-form" style="display:flex; flex-direction:column; gap:0.8rem;">
        <label style="font-weight:700;">${this.escapeHtml(label)}
          <input type="text" id="dlg-prompt-input" placeholder="${this.escapeAttr(placeholder || "")}" value="${this.escapeAttr(defaultValue || "")}" required style="margin-top:0.35rem;">
        </label>
        <div class="btn-group" style="justify-content:flex-end;">
          <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancelar</button>
          <button type="submit" class="btn btn-primary">${this.escapeHtml(submitLabel)}</button>
        </div>
      </form>
    `;
    App.openModal(title, html);
    const input = document.getElementById("dlg-prompt-input");
    input.focus();
    input.select();
    document.getElementById("dlg-prompt-form").onsubmit = (e) => {
      e.preventDefault();
      const val = input.value.trim();
      App.closeModal();
      if (typeof onSubmit === "function") onSubmit(val);
    };
  }
};
