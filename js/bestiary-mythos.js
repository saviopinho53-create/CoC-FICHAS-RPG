/* ==========================================================================
   BESTIÁRIO, LIVRO DOS MYTHOS & REGRAS BASE
   ========================================================================== */

window.CoCBestiaryMythosMethods = {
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
    this.saveState(false, null, true);
    this.renderBestiary();
    CoCUtils.toast("Ameaça customizada adicionada ao Bestiário!", "success");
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


  renderQuickRules() {
    document.getElementById("quick-rules-container").innerHTML = COC_DATA.quickRules.map(r => `
      <div class="rule-box">
        <h3>${r.title}</h3>
        <ul>${r.bullets.map(b => `<li>${b}</li>`).join("")}</ul>
      </div>
    `).join("");
  }
};
