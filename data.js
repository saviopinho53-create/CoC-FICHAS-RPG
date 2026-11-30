/* ==========================================================================
   BASE DE DADOS OFICIAL — CHAMADO DE CTHULHU 7ª EDIÇÃO (LIVRO DO GUARDIÃO)
   ========================================================================== */

const COC_DATA = {
  // 28 Ocupações oficiais (Capítulo 3, págs. 40-41)
  occupations: [
    { id: "advogado", name: "Advogado", formula: "EDU*4", credit: [30, 80], skills: ["Contabilidade", "Direito", "Psicologia", "Usar Bibliotecas", "Charme", "Persuasão"] },
    { id: "andarilho", name: "Andarilho", formula: "EDU*2 + max(APA,DES,FOR)*2", credit: [0, 5], skills: ["Escalar", "Escutar", "Furtividade", "Navegação", "Saltar", "Lábia"] },
    { id: "antiquario", name: "Antiquário [Lovecraftiana]", formula: "EDU*4", credit: [30, 70], skills: ["Arte e Ofício (Qualquer)", "Avaliação", "Encontrar", "História", "Língua (Outra)", "Usar Bibliotecas", "Persuasão"] },
    { id: "artista", name: "Artista", formula: "EDU*2 + max(POD,DES)*2", credit: [9, 50], skills: ["Arte e Ofício (Qualquer)", "Encontrar", "História", "Mundo Natural", "Língua (Outra)", "Psicologia", "Charme"] },
    { id: "atleta", name: "Atleta", formula: "EDU*2 + max(DES,FOR)*2", credit: [9, 70], skills: ["Arremessar", "Cavalgar", "Escalar", "Lutar (Briga)", "Natação", "Saltar", "Charme"] },
    { id: "bibliotecario", name: "Bibliotecário [Lovecraftiana]", formula: "EDU*4", credit: [9, 35], skills: ["Contabilidade", "Língua (Nativa)", "Língua (Outra)", "Usar Bibliotecas", "História"] },
    { id: "clero", name: "Membro do Clero", formula: "EDU*4", credit: [9, 60], skills: ["Contabilidade", "Escutar", "História", "Língua (Outra)", "Psicologia", "Usar Bibliotecas", "Persuasão"] },
    { id: "criminoso", name: "Criminoso", formula: "EDU*2 + max(DES,FOR)*2", credit: [5, 65], skills: ["Encontrar", "Furtividade", "Psicologia", "Lábia", "Armas de Fogo (Pistolas)", "Chaveiro", "Lutar (Briga)", "Prestidigitação"] },
    { id: "detetive", name: "Detetive Particular", formula: "EDU*2 + max(DES,FOR)*2", credit: [9, 30], skills: ["Arte e Ofício (Fotografia)", "Direito", "Disfarce", "Encontrar", "Psicologia", "Usar Bibliotecas", "Intimidação", "Armas de Fogo (Pistolas)"] },
    { id: "diletante", name: "Diletante [Lovecraftiana]", formula: "EDU*2 + APA*2", credit: [50, 99], skills: ["Armas de Fogo (Rifles/Espingardas)", "Arte e Ofício (Qualquer)", "Cavalgar", "Língua (Outra)", "Charme"] },
    { id: "engenheiro", name: "Engenheiro", formula: "EDU*4", credit: [30, 60], skills: ["Arte e Ofício (Desenho Técnico)", "Consertos Elétricos", "Ciência (Engenharia)", "Ciência (Física)", "Consertos Mecânicos", "Operar Maquinário Pesado", "Usar Bibliotecas"] },
    { id: "escritor", name: "Escritor [Lovecraftiana]", formula: "EDU*4", credit: [9, 30], skills: ["Arte e Ofício (Literatura)", "História", "Língua (Nativa)", "Ocultismo", "Língua (Outra)", "Psicologia", "Usar Bibliotecas"] },
    { id: "fanatico", name: "Fanático", formula: "EDU*2 + max(APA,POD)*2", credit: [0, 30], skills: ["Furtividade", "História", "Psicologia", "Intimidação", "Persuasão"] },
    { id: "fazendeiro", name: "Fazendeiro", formula: "EDU*2 + max(DES,FOR)*2", credit: [9, 30], skills: ["Arte e Ofício (Fazenda)", "Consertos Mecânicos", "Dirigir Automóveis", "Mundo Natural", "Operar Maquinário Pesado", "Rastrear", "Persuasão"] },
    { id: "hacker", name: "Hacker [Moderna]", formula: "EDU*4", credit: [10, 70], skills: ["Consertos Elétricos", "Eletrônica", "Encontrar", "Usar Bibliotecas", "Usar Computadores", "Lábia"] },
    { id: "investigador_policia", name: "Investigador de Polícia [Lovecraftiana]", formula: "EDU*2 + max(DES,FOR)*2", credit: [20, 50], skills: ["Disfarce", "Armas de Fogo (Pistolas)", "Direito", "Escutar", "Psicologia", "Encontrar", "Intimidação"] },
    { id: "jornalista", name: "Jornalista [Lovecraftiana]", formula: "EDU*4", credit: [9, 30], skills: ["Arte e Ofício (Fotografia)", "História", "Língua (Nativa)", "Psicologia", "Usar Bibliotecas", "Charme"] },
    { id: "medico", name: "Médico [Lovecraftiana]", formula: "EDU*4", credit: [30, 80], skills: ["Ciência (Biologia)", "Ciência (Farmácia)", "Medicina", "Língua (Outra)", "Primeiros Socorros", "Psicologia", "Psicanálise"] },
    { id: "missionario", name: "Missionário", formula: "EDU*4", credit: [0, 30], skills: ["Arte e Ofício (Qualquer)", "Consertos Mecânicos", "Medicina", "Mundo Natural", "Primeiros Socorros", "Persuasão"] },
    { id: "musico", name: "Músico", formula: "EDU*2 + max(DES,POD)*2", credit: [9, 30], skills: ["Arte e Ofício (Instrumento)", "Escutar", "Psicologia", "Charme"] },
    { id: "oficial_policia", name: "Oficial de Polícia", formula: "EDU*2 + max(DES,FOR)*2", credit: [9, 30], skills: ["Armas de Fogo (Pistolas)", "Direito", "Encontrar", "Lutar (Briga)", "Primeiros Socorros", "Psicologia", "Intimidação", "Dirigir Automóveis"] },
    { id: "oficial_militar", name: "Oficial Militar", formula: "EDU*2 + max(DES,FOR)*2", credit: [20, 70], skills: ["Armas de Fogo (Pistolas)", "Contabilidade", "Navegação", "Psicologia", "Sobrevivência (Qualquer)", "Intimidação", "Persuasão"] },
    { id: "parapsicologo", name: "Parapsicólogo", formula: "EDU*4", credit: [9, 30], skills: ["Antropologia", "Arte e Ofício (Fotografia)", "História", "Usar Bibliotecas", "Ocultismo", "Língua (Outra)", "Psicologia"] },
    { id: "piloto", name: "Piloto", formula: "EDU*2 + DES*2", credit: [20, 70], skills: ["Ciência (Astronomia)", "Consertos Elétricos", "Consertos Mecânicos", "Navegação", "Operar Maquinário Pesado", "Pilotar (Aeronaves)"] },
    { id: "professor", name: "Professor [Lovecraftiana]", formula: "EDU*4", credit: [20, 70], skills: ["Língua (Nativa)", "Língua (Outra)", "Psicologia", "Usar Bibliotecas", "História", "Arqueologia"] },
    { id: "entretenimento", name: "Profissional de Entretenimento", formula: "EDU*2 + APA*2", credit: [9, 70], skills: ["Arte e Ofício (Atuar)", "Disfarce", "Escutar", "Psicologia", "Charme", "Lábia"] },
    { id: "soldado", name: "Soldado", formula: "EDU*2 + max(DES,FOR)*2", credit: [9, 30], skills: ["Armas de Fogo (Rifles/Espingardas)", "Escalar", "Esquivar", "Furtividade", "Lutar (Briga)", "Sobrevivência (Qualquer)", "Primeiros Socorros"] },
    { id: "tribal", name: "Tribal", formula: "EDU*2 + max(DES,FOR)*2", credit: [0, 15], skills: ["Arremessar", "Encontrar", "Escalar", "Escutar", "Mundo Natural", "Natação", "Ocultismo", "Sobrevivência (Qualquer)"] }
  ],

  // Lista completa de Perícias Base (Capítulo 4, pág. 56)
  baseSkills: [
    { name: "Antropologia", base: 1 },
    { name: "Armas de Fogo (Arcos)", base: 15 },
    { name: "Armas de Fogo (Armas Pesadas)", base: 10 },
    { name: "Armas de Fogo (Lança-Chamas)", base: 10 },
    { name: "Armas de Fogo (Metralhadoras)", base: 10 },
    { name: "Armas de Fogo (Pistolas)", base: 20 },
    { name: "Armas de Fogo (Rifles/Espingardas)", base: 25 },
    { name: "Armas de Fogo (Submetralhadoras)", base: 15 },
    { name: "Arqueologia", base: 1 },
    { name: "Arremessar", base: 20 },
    { name: "Arte e Ofício (Atuação)", base: 5 },
    { name: "Arte e Ofício (Belas Artes)", base: 5 },
    { name: "Arte e Ofício (Falsificação)", base: 5 },
    { name: "Arte e Ofício (Fotografia)", base: 5 },
    { name: "Arte e Ofício (Qualquer)", base: 5 },
    { name: "Artilharia", base: 1, uncommon: true },
    { name: "Avaliação", base: 5 },
    { name: "Cavalgar", base: 5 },
    { name: "Charme", base: 15 },
    { name: "Chaveiro", base: 1 },
    { name: "Ciência (Astronomia)", base: 1 },
    { name: "Ciência (Biologia)", base: 1 },
    { name: "Ciência (Botânica)", base: 1 },
    { name: "Ciência (Ciência Forense)", base: 1 },
    { name: "Ciência (Criptografia)", base: 1 },
    { name: "Ciência (Engenharia)", base: 1 },
    { name: "Ciência (Farmácia)", base: 1 },
    { name: "Ciência (Física)", base: 1 },
    { name: "Ciência (Geologia)", base: 1 },
    { name: "Ciência (Matemática)", base: 1 },
    { name: "Ciência (Meteorologia)", base: 1 },
    { name: "Ciência (Química)", base: 1 },
    { name: "Ciência (Zoologia)", base: 1 },
    { name: "Consertos Elétricos", base: 10 },
    { name: "Consertos Mecânicos", base: 10 },
    { name: "Contabilidade", base: 5 },
    { name: "Demolições", base: 1, uncommon: true },
    { name: "Direito", base: 5 },
    { name: "Dirigir Automóveis", base: 20 },
    { name: "Disfarce", base: 5 },
    { name: "Eletrônica", base: 1, modern: true },
    { name: "Encontrar", base: 25 },
    { name: "Escalar", base: 20 },
    { name: "Escutar", base: 20 },
    { name: "Esquivar", base: "HALF_DES" },
    { name: "Furtividade", base: 20 },
    { name: "Hipnose", base: 1, uncommon: true },
    { name: "História", base: 5 },
    { name: "Intimidação", base: 15 },
    { name: "Lábia", base: 5 },
    { name: "Leitura Labial", base: 1, uncommon: true },
    { name: "Língua (Nativa)", base: "EDU" },
    { name: "Língua (Outra)", base: 1 },
    { name: "Lutar (Briga)", base: 25 },
    { name: "Lutar (Chicotes)", base: 5 },
    { name: "Lutar (Espadas)", base: 20 },
    { name: "Lutar (Garrote)", base: 15 },
    { name: "Lutar (Lanças)", base: 20 },
    { name: "Lutar (Machados)", base: 15 },
    { name: "Lutar (Manguais)", base: 10 },
    { name: "Lutar (Motosserras)", base: 10 },
    { name: "Medicina", base: 1 },
    { name: "Mergulho", base: 1, uncommon: true },
    { name: "Mundo Natural", base: 10 },
    { name: "Mythos de Cthulhu", base: 0, noDev: true },
    { name: "Natação", base: 20 },
    { name: "Navegação", base: 10 },
    { name: "Nível de Crédito", base: 0, noDev: true },
    { name: "Ocultismo", base: 5 },
    { name: "Operar Maquinário Pesado", base: 1 },
    { name: "Persuasão", base: 10 },
    { name: "Pilotar (Aeronaves)", base: 1 },
    { name: "Pilotar (Barco)", base: 1 },
    { name: "Prestidigitação", base: 10 },
    { name: "Primeiros Socorros", base: 30 },
    { name: "Psicanálise", base: 1 },
    { name: "Psicologia", base: 10 },
    { name: "Rastrear", base: 10 },
    { name: "Saltar", base: 20 },
    { name: "Sobrevivência (Qualquer)", base: 10 },
    { name: "Treinar Animais", base: 5, uncommon: true },
    { name: "Usar Bibliotecas", base: 20 },
    { name: "Usar Computadores", base: 5, modern: true }
  ],

  // Bestiário Completo (Capítulo 14: Monstros, Divindades, Horrores Tradicionais e Feras)
  bestiary: [
    // --- MONSTROS DO MYTHOS ---
    { category: "Monstros do Mythos", name: "Abissal (Deep One)", FOR: 70, CON: 55, TAM: 80, DES: 50, INT: 65, POD: 50, HP: 13, MP: 10, DX: "+1D4", Corpo: 1, MOV: "8 / 10 nadando", armor: "1 ponto (escamas)", sanLoss: "0 / 1D6", attacks: "Garras 45% (1D6+DX); Lança 40% (1D8+DX)" },
    { category: "Monstros do Mythos", name: "Bestas Lunares", FOR: 135, CON: 110, TAM: 145, DES: 50, INT: 75, POD: 75, HP: 25, MP: 15, DX: "+2D6", Corpo: 3, MOV: "7 / 10 voando", armor: "3 pontos (pele borrachuda)", sanLoss: "0 / 1D8", attacks: "Garras/Tentáculos 55% (1D6+DX); Lança 50% (1D10+DX)" },
    { category: "Monstros do Mythos", name: "Byakhee", FOR: 90, CON: 55, TAM: 85, DES: 65, INT: 50, POD: 50, HP: 14, MP: 10, DX: "+1D6", Corpo: 2, MOV: "5 / 20 voando", armor: "2 pontos (pelo e quitina)", sanLoss: "1 / 1D6", attacks: "Garras 55% (1D6+DX); Mordida 55% (1D6 + dreno de FOR)" },
    { category: "Monstros do Mythos", name: "Cães de Tíndalos", FOR: 95, CON: 120, TAM: 85, DES: 95, INT: 85, POD: 110, HP: 20, MP: 22, DX: "+1D6", Corpo: 2, MOV: "6 / 20 voando", armor: "2 pontos (apenas armas encantadas ferem)", sanLoss: "1D3 / 1D20", attacks: "Pata 90% (1D6+DX); Língua 75% (dreno permanente de 1D3 POD)" },
    { category: "Monstros do Mythos", name: "Carniçal (Ghoul)", FOR: 80, CON: 65, TAM: 65, DES: 65, INT: 65, POD: 65, HP: 13, MP: 13, DX: "+1D4", Corpo: 1, MOV: "9", armor: "Armas de fogo causam metade do dano", sanLoss: "0 / 1D6", attacks: "2 Garras 40% (1D6+DX) + Mordida 40% (1D6 + presa)" },
    { category: "Monstros do Mythos", name: "Chthoniano", FOR: 260, CON: 230, TAM: 280, DES: 35, INT: 95, POD: 115, HP: 51, MP: 23, DX: "+6D6", Corpo: 7, MOV: "8 / 3 escavando", armor: "5 pontos (carapaça); água causa dano", sanLoss: "1D3 / 1D10", attacks: "Tentáculos 70% (1D6+DX ou agarrar)" },
    { category: "Monstros do Mythos", name: "Crias Estelares de Cthulhu", FOR: 225, CON: 200, TAM: 250, DES: 50, INT: 105, POD: 115, HP: 45, MP: 23, DX: "+5D6", Corpo: 6, MOV: "10 / 12 voando", armor: "10 pontos (regenera 3 PV/rodada)", sanLoss: "1D6 / 1D20", attacks: "4 Tentáculos 80% (dano = DX); Pisoteio 60% (4D6)" },
    { category: "Monstros do Mythos", name: "Crias Negras de Shub-Niggurath", FOR: 220, CON: 150, TAM: 225, DES: 70, INT: 70, POD: 95, HP: 37, MP: 19, DX: "+5D6", Corpo: 6, MOV: "8", armor: "Armas de fogo causam 1 pt; explosivos metade", sanLoss: "1D3 / 1D10", attacks: "4 Tentáculos 80% (1D6+DX); Pisoteio 40% (2D6+DX)" },
    { category: "Monstros do Mythos", name: "Devoradores de Cadáveres (Gugs)", FOR: 210, CON: 150, TAM: 210, DES: 60, INT: 50, POD: 55, HP: 36, MP: 11, DX: "+4D6", Corpo: 5, MOV: "10", armor: "4 pontos (pele espessa)", sanLoss: "0 / 1D8", attacks: "4 Garras 65% (1D6+DX); Mordida 50% (1D10)" },
    { category: "Monstros do Mythos", name: "Dhole", FOR: 600, CON: 500, TAM: 750, DES: 30, INT: 25, POD: 60, HP: 125, MP: 12, DX: "+15D6", Corpo: 16, MOV: "12", armor: "20 pontos (couro viscoso)", sanLoss: "1D4 / 1D20", attacks: "Esmagar 80% (15D6); Cuspir Ácido 50% (1D10/rodada)" },
    { category: "Monstros do Mythos", name: "Dimensional Shambler (Vagante Dimensional)", FOR: 125, CON: 80, TAM: 110, DES: 65, INT: 35, POD: 50, HP: 19, MP: 10, DX: "+2D6", Corpo: 3, MOV: "7", armor: "3 pontos (couro enrugado)", sanLoss: "0 / 1D10", attacks: "2 Garras 60% (1D8+DX + arrastar entre dimensões)" },
    { category: "Monstros do Mythos", name: "Filhos de Yig", FOR: 20, CON: 30, TAM: 10, DES: 90, INT: 35, POD: 40, HP: 4, MP: 8, DX: "-2", Corpo: -2, MOV: "8", armor: "Nenhuma", sanLoss: "0 / 1D6", attacks: "Mordida 60% (1D3 + veneno potente CON)" },
    { category: "Monstros do Mythos", name: "Formigas Gigantes de J'khaal", FOR: 110, CON: 80, TAM: 95, DES: 65, INT: 20, POD: 30, HP: 17, MP: 6, DX: "+1D6", Corpo: 2, MOV: "10", armor: "4 pontos (exoesqueleto)", sanLoss: "0 / 1D4", attacks: "Mandíbulas 50% (1D8+DX)" },
    { category: "Monstros do Mythos", name: "Fungos de Yuggoth (Mi-Go)", FOR: 55, CON: 55, TAM: 55, DES: 70, INT: 65, POD: 65, HP: 11, MP: 13, DX: "0", Corpo: 0, MOV: "7 / 9 voando", armor: "Armas perfurantes causam dano mínimo", sanLoss: "0 / 1D6", attacks: "2 Pinças 45% (1D6); Arma de Névoa Elétrica 55% (1D6 ou atordoar)" },
    { category: "Monstros do Mythos", name: "Ghast", FOR: 110, CON: 85, TAM: 105, DES: 85, INT: 25, POD: 45, HP: 19, MP: 9, DX: "+2D6", Corpo: 3, MOV: "12", armor: "2 pontos (couro escamoso)", sanLoss: "0 / 1D8", attacks: "Mordida 45% (1D10+DX); 2 Chutes 65% (1D6+DX)" },
    { category: "Monstros do Mythos", name: "Gnoph-Keh", FOR: 175, CON: 115, TAM: 185, DES: 65, INT: 50, POD: 70, HP: 30, MP: 14, DX: "+3D6", Corpo: 4, MOV: "9", armor: "5 pontos (pelagem ártica)", sanLoss: "1 / 1D10", attacks: "Chifre 60% (2D6+DX); Garras 55% (1D8+DX)" },
    { category: "Monstros do Mythos", name: "Grande Raça de Yith (Corpo Cônico)", FOR: 175, CON: 130, TAM: 200, DES: 45, INT: 120, POD: 95, HP: 33, MP: 19, DX: "+3D6", Corpo: 4, MOV: "7", armor: "6 pontos (pele elástica)", sanLoss: "0 / 1D6", attacks: "2 Pinças 55% (1D6+DX); Arma de Relâmpago 60% (1D6 a 3D6)" },
    { category: "Monstros do Mythos", name: "Habitantes da Areia", FOR: 60, CON: 60, TAM: 65, DES: 60, INT: 60, POD: 60, HP: 12, MP: 12, DX: "0", Corpo: 0, MOV: "8", armor: "3 pontos (pele abrasiva)", sanLoss: "0 / 1D6", attacks: "2 Garras 45% (1D6)" },
    { category: "Monstros do Mythos", name: "Horror Caçador (Hunting Horror)", FOR: 185, CON: 90, TAM: 175, DES: 75, INT: 70, POD: 90, HP: 26, MP: 18, DX: "+3D6", Corpo: 4, MOV: "5 / 11 voando", armor: "4 pontos (pele sombria)", sanLoss: "1 / 1D10", attacks: "Mordida 65% (1D6+DX); Cauda 85% (constrição)" },
    { category: "Monstros do Mythos", name: "Insetos de Shaggai (Shan)", FOR: 5, CON: 20, TAM: 5, DES: 105, INT: 95, POD: 75, HP: 2, MP: 15, DX: "-2", Corpo: -2, MOV: "2 / 12 voando", armor: "Nenhuma", sanLoss: "0 / 1D6", attacks: "Ferrão Nervoso 45% (1D3 + paralisia); Possessão Mental" },
    { category: "Monstros do Mythos", name: "Lloigor", FOR: 0, CON: 175, TAM: 0, DES: 95, INT: 115, POD: 125, HP: 17, MP: 25, DX: "Variável", Corpo: 0, MOV: "15 (vórtice invisível)", armor: "Invisível e intangível", sanLoss: "1 / 1D8", attacks: "Explosão Telecinética 70% (2D6); Dreno de Energia Vital" },
    { category: "Monstros do Mythos", name: "Noitesguio (Nightgaunt)", FOR: 60, CON: 55, TAM: 60, DES: 75, INT: 30, POD: 50, HP: 11, MP: 10, DX: "0", Corpo: 0, MOV: "6 / 12 voando", armor: "2 pontos (pele lisa)", sanLoss: "0 / 1D6", attacks: "Agarrar & Cócegas 55% (imobiliza e carrega)" },
    { category: "Monstros do Mythos", name: "Pólipos Voadores", FOR: 200, CON: 165, TAM: 230, DES: 65, INT: 85, POD: 95, HP: 39, MP: 19, DX: "+4D6", Corpo: 5, MOV: "4 / 12 voando", armor: "5 pontos (parcialmente imaterial)", sanLoss: "1D3 / 1D10", attacks: "Tentáculos 70% (1D10+DX); Rajada de Vento 60% (3D6)" },
    { category: "Monstros do Mythos", name: "Povo Serpente", FOR: 55, CON: 55, TAM: 55, DES: 65, INT: 85, POD: 70, HP: 11, MP: 14, DX: "0", Corpo: 0, MOV: "8", armor: "1 ponto (escamas)", sanLoss: "0 / 1D6", attacks: "Mordida 35% (1D4 + veneno); Arma/Feitiço 50%" },
    { category: "Monstros do Mythos", name: "Ratos-Coisas (Brown Jenkin)", FOR: 15, CON: 35, TAM: 10, DES: 95, INT: 65, POD: 65, HP: 4, MP: 13, DX: "-2", Corpo: -2, MOV: "9", armor: "Nenhuma", sanLoss: "0 / 1D6", attacks: "Mordida 55% (1D4)" },
    { category: "Monstros do Mythos", name: "Semblantes de Nyarlathotep (Cultista/Avatar Menor)", FOR: 75, CON: 75, TAM: 70, DES: 80, INT: 130, POD: 150, HP: 14, MP: 30, DX: "+1D4", Corpo: 1, MOV: "8", armor: "Variável por forma", sanLoss: "1 / 1D10", attacks: "Feitiços do Mythos 95%; Golpe 70% (1D6+DX)" },
    { category: "Monstros do Mythos", name: "Seres Ancestrais (Elder Things)", FOR: 135, CON: 115, TAM: 135, DES: 60, INT: 95, POD: 75, HP: 25, MP: 15, DX: "+2D6", Corpo: 3, MOV: "8 / 10 voando", armor: "7 pontos (pele coriácea)", sanLoss: "0 / 1D6", attacks: "5 Tentáculos 60% (1D6+DX ou agarrar)" },
    { category: "Monstros do Mythos", name: "Serviçais dos Deuses Exteriores", FOR: 100, CON: 100, TAM: 100, DES: 75, INT: 75, POD: 100, HP: 20, MP: 20, DX: "+1D6", Corpo: 2, MOV: "10 voando", armor: "Regenera 2 PV/rodada", sanLoss: "1 / 1D8", attacks: "2 Tentáculos 65% (1D6+DX)" },
    { category: "Monstros do Mythos", name: "Shantak", FOR: 150, CON: 90, TAM: 175, DES: 60, INT: 25, POD: 50, HP: 26, MP: 10, DX: "+3D6", Corpo: 4, MOV: "6 / 16 voando", armor: "6 pontos (escamas)", sanLoss: "0 / 1D6", attacks: "Mordida 45% (2D6+DX)" },
    { category: "Monstros do Mythos", name: "Shoggoth", FOR: 315, CON: 215, TAM: 335, DES: 15, INT: 35, POD: 50, HP: 55, MP: 10, DX: "+8D6", Corpo: 9, MOV: "10 rolando", armor: "Armas de fogo causam 1 pt; regenera 2 PV/rodada", sanLoss: "1D6 / 1D20", attacks: "2 Pseudópodes/Esmagar 70% (8D6)" },
    { category: "Monstros do Mythos", name: "Tcho-Tcho", FOR: 50, CON: 55, TAM: 45, DES: 65, INT: 60, POD: 60, HP: 10, MP: 12, DX: "0", Corpo: 0, MOV: "8", armor: "Nenhuma", sanLoss: "0 / 1D4 (em rituais)", attacks: "Faca/Zarabatana 55% (1D4+DX ou veneno)" },
    { category: "Monstros do Mythos", name: "Vampiro Estelar", FOR: 145, CON: 100, TAM: 135, DES: 65, INT: 75, POD: 85, HP: 23, MP: 17, DX: "+2D6", Corpo: 3, MOV: "7 / 12 voando", armor: "4 pontos (invisível até se alimentar)", sanLoss: "1 / 1D10", attacks: "2 Garras 75% (1D6+DX) + Dreno de Sangue (1D4 FOR/rodada)" },
    { category: "Monstros do Mythos", name: "Verme que Rói", FOR: 100, CON: 80, TAM: 90, DES: 65, INT: 60, POD: 75, HP: 17, MP: 15, DX: "+1D6", Corpo: 2, MOV: "7", armor: "Armas físicas causam 1 pt", sanLoss: "1 / 1D8", attacks: "Toque Necrótico 55% (1D8 + apodrecimento)" },

    // --- DIVINDADES DO MYTHOS (DEUSES EXTERIORES & GRANDES ANTIGOS) ---
    { category: "Divindades do Mythos", name: "Abhoth (Fonte da Impureza)", FOR: 250, CON: 500, TAM: 350, DES: 25, INT: 110, POD: 150, HP: 85, MP: 30, DX: "+7D6", Corpo: 8, MOV: "0 (imóvel)", armor: "6 pontos (massa amorfa)", sanLoss: "1D4 / 1D20", attacks: "Pseudópodes 85% (3D6+DX + engolir); gera crias continuamente" },
    { category: "Divindades do Mythos", name: "Atlach-Nacha (Deus-Aranha)", FOR: 165, CON: 250, TAM: 165, DES: 90, INT: 120, POD: 140, HP: 41, MP: 28, DX: "+3D6", Corpo: 4, MOV: "12", armor: "8 pontos (quitina sobrenatural)", sanLoss: "1D4 / 1D10", attacks: "Mordida 95% (2D6+DX + veneno letal); Teia 80%" },
    { category: "Divindades do Mythos", name: "Azathoth (O Sultão Demoníaco)", FOR: 0, CON: 1000, TAM: 5000, DES: 50, INT: 0, POD: 500, HP: 600, MP: 100, DX: "+100D6", Corpo: 100, MOV: "Cósmico", armor: "Imune a dano convencional", sanLoss: "1D10 / 1D100", attacks: "Explosão Nuclear/Cósmica 100% (destruição planetária)" },
    { category: "Divindades do Mythos", name: "Chaugnar Faugn (O Horror das Colinas)", FOR: 275, CON: 300, TAM: 225, DES: 45, INT: 135, POD: 175, HP: 52, MP: 35, DX: "+5D6", Corpo: 6, MOV: "8", armor: "12 pontos (pedra viva)", sanLoss: "1D6 / 1D20", attacks: "Tromba Sugadora 85% (drena 2D6 CON/rodada); Esmagar 75% (5D6)" },
    { category: "Divindades do Mythos", name: "Cthugha (A Chama Viva)", FOR: 300, CON: 350, TAM: 400, DES: 105, INT: 105, POD: 210, HP: 75, MP: 42, DX: "+9D6", Corpo: 10, MOV: "14 voando", armor: "Plasma vivo (queima atacantes)", sanLoss: "1D6 / 1D20", attacks: "Labareda 95% (6D6 fogo em área)" },
    { category: "Divindades do Mythos", name: "Cthulhu (O Grande Sacerdote de R'lyeh)", FOR: 700, CON: 550, TAM: 1050, DES: 105, INT: 210, POD: 210, HP: 160, MP: 42, DX: "+21D6", Corpo: 22, MOV: "12 / 15 voando", armor: "21 pontos (regenera 6 PV/rodada)", sanLoss: "1D10 / 1D100", attacks: "Garras/Tentáculos 100% (1D6+DX, agarra 1D4 alvos); Pisoteio 100% (21D6)" },
    { category: "Divindades do Mythos", name: "Daoloth (O Rasgador dos Véus)", FOR: 200, CON: 300, TAM: 250, DES: 60, INT: 140, POD: 175, HP: 55, MP: 35, DX: "+5D6", Corpo: 6, MOV: "8", armor: "Geometria não-euclidiana", sanLoss: "1D10 / 1D100", attacks: "Envolver 90% (transporta para dimensões alienígenas)" },
    { category: "Divindades do Mythos", name: "Eihort (O Deus do Labirinto)", FOR: 225, CON: 325, TAM: 250, DES: 40, INT: 125, POD: 150, HP: 57, MP: 30, DX: "+5D6", Corpo: 6, MOV: "6", armor: "10 pontos", sanLoss: "1D6 / 1D20", attacks: "Esmagar 80% (5D6); Implantar Ninhada (barganha sombria)" },
    { category: "Divindades do Mythos", name: "Gla'aki (O Habitante do Lago)", FOR: 240, CON: 275, TAM: 260, DES: 45, INT: 130, POD: 145, HP: 53, MP: 29, DX: "+6D6", Corpo: 7, MOV: "6 / 10 nadando", armor: "10 pontos (espinhos cristalinos)", sanLoss: "1D4 / 1D20", attacks: "Espinhos 85% (2D6+DX + transforma em morto-vivo servo)" },
    { category: "Divindades do Mythos", name: "Hastur (O Impronunciável / Rei de Amarelo)", FOR: 350, CON: 400, TAM: 400, DES: 90, INT: 175, POD: 250, HP: 80, MP: 50, DX: "+9D6", Corpo: 10, MOV: "12 voando", armor: "15 pontos (regenera 5 PV/rodada)", sanLoss: "1D10 / 1D100", attacks: "Tentáculos 100% (4D6+DX); Dreno de Sangue/POD 90%" },
    { category: "Divindades do Mythos", name: "Ithaqua (O Andarilho dos Ventos)", FOR: 375, CON: 325, TAM: 350, DES: 110, INT: 110, POD: 175, HP: 67, MP: 35, DX: "+8D6", Corpo: 9, MOV: "15 / 30 voando", armor: "10 pontos (nevasca viva)", sanLoss: "1D6 / 1D20", attacks: "2 Garras 95% (2D6+DX); Rajada Ártica 85% (4D6 frio)" },
    { category: "Divindades do Mythos", name: "Nodens (Senhor do Grande Abismo)", FOR: 150, CON: 250, TAM: 100, DES: 100, INT: 150, POD: 200, HP: 35, MP: 40, DX: "+2D6", Corpo: 3, MOV: "10 (carruagem)", armor: "10 pontos", sanLoss: "0 / 1D6", attacks: "Tridente/Espada 95% (2D10+DX); comanda Noitesguios" },
    { category: "Divindades do Mythos", name: "Nyarlathotep (O Caos Rastejante — Forma Verdadeira)", FOR: 200, CON: 250, TAM: 200, DES: 125, INT: 400, POD: 500, HP: 45, MP: 100, DX: "+4D6", Corpo: 5, MOV: "15", armor: "Imune a armas mundanas", sanLoss: "1D10 / 1D100", attacks: "Tentáculos/Garras 100% (4D6+DX); todos os feitiços" },
    { category: "Divindades do Mythos", name: "Nyogtha (A Coisa que Não Deveria Ser)", FOR: 250, CON: 250, TAM: 250, DES: 75, INT: 100, POD: 150, HP: 50, MP: 30, DX: "+5D6", Corpo: 6, MOV: "10", armor: "Massa sombria (fogo e luz ferem)", sanLoss: "1D6 / 1D20", attacks: "Pseudópodes 85% (3D6+DX + sufocar)" },
    { category: "Divindades do Mythos", name: "Shub-Niggurath (A Cabra Negra dos Bosques)", FOR: 350, CON: 450, TAM: 500, DES: 95, INT: 150, POD: 350, HP: 95, MP: 70, DX: "+10D6", Corpo: 11, MOV: "12", armor: "Regenera 10 PV/rodada", sanLoss: "1D10 / 1D100", attacks: "Tentáculos/Cascos 100% (5D6+DX); absorve e muta vítimas" },
    { category: "Divindades do Mythos", name: "Tsathoggua (O Deus-Sapo Adormecido)", FOR: 300, CON: 350, TAM: 325, DES: 40, INT: 140, POD: 175, HP: 67, MP: 35, DX: "+7D6", Corpo: 8, MOV: "5", armor: "10 pontos", sanLoss: "1D4 / 1D10", attacks: "2 Garras 85% (2D6+DX); Mordida 90% (4D6)" },
    { category: "Divindades do Mythos", name: "Y'golonac (O Profanador)", FOR: 165, CON: 175, TAM: 140, DES: 70, INT: 135, POD: 150, HP: 31, MP: 30, DX: "+3D6", Corpo: 4, MOV: "8", armor: "6 pontos", sanLoss: "1D4 / 1D20", attacks: "Mãos com Bocas 85% (2D6+DX + corrupção)" },
    { category: "Divindades do Mythos", name: "Yig (Pai das Serpentes)", FOR: 175, CON: 200, TAM: 150, DES: 110, INT: 125, POD: 175, HP: 35, MP: 35, DX: "+3D6", Corpo: 4, MOV: "12", armor: "8 pontos", sanLoss: "1D3 / 1D10", attacks: "Mordida 95% (2D6 + veneno mortal); Constrição 90% (3D6)" },
    { category: "Divindades do Mythos", name: "Yog-Sothoth (O Espreitador no Limiar)", FOR: 500, CON: 500, TAM: 500, DES: 100, INT: 500, POD: 500, HP: 100, MP: 100, DX: "+12D6", Corpo: 13, MOV: "Onipresente", armor: "Imune a dano físico", sanLoss: "1D10 / 1D100", attacks: "Esferas Iridescentes 100% (drena 2D10 FOR e CON)" },

    // --- HORRORES TRADICIONAIS ---
    { category: "Horrores Tradicionais", name: "Esqueleto Animado", FOR: 50, CON: 50, TAM: 50, DES: 50, INT: 0, POD: 5, HP: 10, MP: 1, DX: "0", Corpo: 0, MOV: "7", armor: "Armas perfurantes causam 1 pt", sanLoss: "0 / 1D4", attacks: "Arma/Garras 35% (1D6)" },
    { category: "Horrores Tradicionais", name: "Fantasma / Aparição", FOR: 0, CON: 0, TAM: 0, DES: 65, INT: 55, POD: 85, HP: 0, MP: 17, DX: "0", Corpo: 0, MOV: "10 flutuando", armor: "Imune a armas não-mágicas", sanLoss: "1 / 1D8", attacks: "Toque Gélido / Possessão (Teste Resistido de POD)" },
    { category: "Horrores Tradicionais", name: "Lobisomem", FOR: 120, CON: 90, TAM: 95, DES: 85, INT: 50, POD: 60, HP: 18, MP: 12, DX: "+1D6", Corpo: 2, MOV: "11", armor: "2 pontos (apenas prata ou fogo ferem)", sanLoss: "0 / 1D8", attacks: "2 Garras 65% (1D8+DX); Mordida 60% (1D10)" },
    { category: "Horrores Tradicionais", name: "Múmia", FOR: 110, CON: 100, TAM: 70, DES: 40, INT: 65, POD: 80, HP: 17, MP: 16, DX: "+1D4", Corpo: 1, MOV: "6", armor: "Armas de fogo causam metade; inflamável", sanLoss: "0 / 1D8", attacks: "Golpe 55% (1D6+DX + maldição/doença)" },
    { category: "Horrores Tradicionais", name: "Vampiro", FOR: 125, CON: 100, TAM: 65, DES: 85, INT: 80, POD: 100, HP: 16, MP: 20, DX: "+1D4", Corpo: 1, MOV: "10", armor: "Regenera 3 PV/rodada (vulnerável a estaca/sol)", sanLoss: "0 / 1D8", attacks: "Mordida 70% (1D6 + dreno de 1D6 FOR); Garras 65% (1D6+DX)" },
    { category: "Horrores Tradicionais", name: "Zumbi", FOR: 75, CON: 75, TAM: 65, DES: 35, INT: 0, POD: 5, HP: 14, MP: 1, DX: "+1D4", Corpo: 1, MOV: "6", armor: "Ignora dor e choque (só morre a 0 PV)", sanLoss: "0 / 1D8", attacks: "Agarrar/Morder 40% (1D6+DX)" },

    // --- FERAS ---
    { category: "Feras", name: "Cão de Guarda / Lobo", FOR: 60, CON: 55, TAM: 40, DES: 70, INT: 20, POD: 50, HP: 9, MP: 10, DX: "0", Corpo: 0, MOV: "11", armor: "1 ponto (pelagem)", sanLoss: "Nenhuma", attacks: "Mordida 45% (1D6 + derrubar)" },
    { category: "Feras", name: "Cavalo", FOR: 150, CON: 80, TAM: 145, DES: 60, INT: 15, POD: 50, HP: 22, MP: 10, DX: "+2D6", Corpo: 3, MOV: "12", armor: "1 ponto", sanLoss: "Nenhuma", attacks: "Coice 40% (1D8+DX); Pisoteio 35% (2D6)" },
    { category: "Feras", name: "Crocodilo / Jacaré", FOR: 120, CON: 85, TAM: 110, DES: 45, INT: 10, POD: 40, HP: 19, MP: 8, DX: "+1D6", Corpo: 2, MOV: "6 / 9 nadando", armor: "4 pontos (couro escamoso)", sanLoss: "Nenhuma", attacks: "Mordida 55% (1D10+DX + giro mortal); Cauda 45% (1D8+DX)" },
    { category: "Feras", name: "Enxame de Ratos", FOR: 15, CON: 50, TAM: 25, DES: 75, INT: 15, POD: 35, HP: 8, MP: 7, DX: "-2", Corpo: -2, MOV: "9", armor: "Ataques pontuais causam 1 pt", sanLoss: "0 / 1D3", attacks: "Mordidas 60% (1D4 + doença)" },
    { category: "Feras", name: "Leão / Tigre", FOR: 130, CON: 75, TAM: 100, DES: 85, INT: 20, POD: 55, HP: 17, MP: 11, DX: "+2D6", Corpo: 3, MOV: "11", armor: "1 ponto", sanLoss: "Nenhuma", attacks: "2 Garras 60% (1D6+DX); Mordida 55% (1D10+DX)" },
    { category: "Feras", name: "Serpente Venenosa", FOR: 15, CON: 35, TAM: 10, DES: 80, INT: 10, POD: 40, HP: 4, MP: 8, DX: "-2", Corpo: -2, MOV: "7", armor: "Nenhuma", sanLoss: "Nenhuma", attacks: "Mordida 50% (1D2 + veneno 2D6 CON)" },
    { category: "Feras", name: "Tubarão Branco", FOR: 160, CON: 90, TAM: 165, DES: 70, INT: 10, POD: 45, HP: 25, MP: 9, DX: "+3D6", Corpo: 4, MOV: "12 nadando", armor: "2 pontos (pele áspera)", sanLoss: "0 / 1D3", attacks: "Mordida 65% (2D8+DX)" },
    { category: "Feras", name: "Urso Pardo", FOR: 165, CON: 85, TAM: 155, DES: 55, INT: 15, POD: 50, HP: 24, MP: 10, DX: "+3D6", Corpo: 4, MOV: "10", armor: "3 pontos (pelagem e gordura)", sanLoss: "Nenhuma", attacks: "2 Garras 55% (1D6+DX); Mordida 40% (1D10+DX)" }
  ],

  // Livro dos Mythos (Capítulos 9, 11, 12 e 13)
  mythosBook: {
    magicRules: [
      {
        title: "Natureza da Magia & Poderes Psíquicos (Cap. 9 & 12)",
        items: [
          "Não existem 'poderes psíquicos' inatos nas regras padrão da 7ª Edição (apenas a perícia incomum Hipnose e perícias como Ocultismo e Mythos de Cthulhu). Toda manipulação sobrenatural vem da Magia do Mythos.",
          "Magia Visceral: Conjurar exige energia vital (Pontos de Magia), desgaste mental (Sanidade) e, frequentemente, componentes físicos, cantos arcanos ou sacrifícios.",
          "Pontos de Magia (PM): Máximo igual a POD ÷ 5. Regeneram à taxa de 1 PM por hora de repouso (ou 2 PM/hora para adeptos experientes). Se os PM chegarem a 0, o conjurador pode queimar Pontos de Vida (1 PV = 1 PM).",
          "Tornando-se Convicto: Ao usar um feitiço pela primeira vez, o investigador deve passar em um Teste de INT Difícil para compreender a fórmula. Nas conjurações seguintes, basta pagar os custos (ou vencer Teste Resistido de POD)."
        ]
      },
      {
        title: "Estudando Tomos do Mythos (Cap. 11)",
        items: [
          "Leitura Inicial: Leva dias ou semanas (conforme o tomo) e exige teste na língua do manuscrito. Concede imediato ganho de Mythos de Cthulhu (CMI), perda de Sanidade e acesso à lista de feitiços contidos.",
          "Estudo Completo: Leva semanas ou meses e exige testes de Língua. Concede o ganho total de Mythos de Cthulhu e permite tentar aprender os feitiços do tomo.",
          "Aprender um Feitiço: Exige semanas de estudo e um Teste de INT Difícil (½ INT). Falhar significa repetir o período de estudo; cada tentativa pode custar Sanidade adicional."
        ]
      }
    ],
    tomes: [
      { name: "Al Azif / Necronomicon (Abdul Alhazred)", lang: "Árabe / Grego / Latim", sanLoss: "1D10 / 2D10", mythosGain: "+5% inicial / +12% completo", studyWeeks: "68 semanas", spells: "Convocar/Vincular Byakhee, Chthoniano, Horror Caçador, Vampiro Estelar; Contatar Cthulhu, Nyarlathotep, Yog-Sothoth; Símbolo Ancestral; Murchar." },
      { name: "Unaussprechlichen Kulten (Von Junzt)", lang: "Alemão / Inglês", sanLoss: "1D8 / 2D8", mythosGain: "+4% inicial / +11% completo", studyWeeks: "42 semanas", spells: "Convocar/Vincular Servos dos Deuses Exteriores; Contatar Ghatanothoa, Shub-Niggurath; Encantar Faca; Consumo de Carne." },
      { name: "De Vermiis Mysteriis (Ludvig Prinn)", lang: "Latim", sanLoss: "1D6 / 2D6", mythosGain: "+3% inicial / +9% completo", studyWeeks: "34 semanas", spells: "Contatar Pai Dagon, Mãe Hidra; Pó de Ibn-Ghazi; Maldição do Apodrecimento; Ressurreição." },
      { name: "Cultes des Goules (Comte d'Erlette)", lang: "Francês", sanLoss: "1D6 / 1D10", mythosGain: "+3% inicial / +8% completo", studyWeeks: "26 semanas", spells: "Contatar Carniçais; Criar Zumbi; Rito da Carne Profana; Portal." },
      { name: "O Livro de Eibon (Liber Ivonis)", lang: "Hiperboreano / Latim / Francês", sanLoss: "1D6 / 2D6", mythosGain: "+4% inicial / +10% completo", studyWeeks: "36 semanas", spells: "Contatar Tsathoggua, Zhothaqquah; Névoa de Releh; Passo das Dimensões; Símbolo Ancestral." },
      { name: "Manuscritos Pnakóticos", lang: "Grego / Inglês", sanLoss: "1D4 / 1D8", mythosGain: "+3% inicial / +9% completo", studyWeeks: "30 semanas", spells: "Contatar Grande Raça de Yith, Yig; Encantar Objeto; Visão do Passado." },
      { name: "O Rei de Amarelo (Peça Teatral)", lang: "Francês / Inglês", sanLoss: "1D6 / 2D6", mythosGain: "+2% inicial / +6% completo", studyWeeks: "2 semanas", spells: "Contatar Hastur; Criar Portal para Carcosa; Símbolo Amarelo." },
      { name: "Escrituras de Ponape", lang: "Naacal / Inglês", sanLoss: "1D6 / 1D10", mythosGain: "+3% inicial / +8% completo", studyWeeks: "22 semanas", spells: "Contatar Abissais, Pai Dagon, Cthulhu; Respirar na Água; Onda Gigante." }
    ],
    spells: [
      { name: "Murchar (Wither Limb)", cost: "8 PM, 1D6 SAN", time: "Instantâneo", desc: "Exige Teste Resistido de POD contra o alvo a até 10m. Se vencer, o membro do alvo murcha permanentemente (-1D8 CON e perda de uso)." },
      { name: "Símbolo Ancestral (Elder Sign)", cost: "10 PM permanentes (criação)", time: "1 hora", desc: "Grava um selo de proteção em pedra ou metal que repele servos do Mythos e bloqueia passagens." },
      { name: "Pó de Ibn-Ghazi", cost: "1 PM por dose", time: "2 dias (preparo)", desc: "Quando soprado sobre criaturas invisíveis (como Vampiros Estelares), torna sua forma grotesca visível." },
      { name: "Encantar Faca / Arma", cost: "4 PM, 1D4 SAN (+1 POW perm.)", time: "1 dia", desc: "Consagra uma lâmina metálica com sangue, permitindo ferir criaturas imunes a armas mundanas." },
      { name: "Criar Portal (Create Gate)", cost: "PM = log10(distância em milhas), 1D6 SAN", time: "Várias horas", desc: "Abre uma fenda espacial entre dois pontos. Atravessar custa os mesmos PM e 1 SAN por viagem." },
      { name: "Dominação (Dominate)", cost: "1 PM, 1 SAN", time: "Instantâneo", desc: "Vencendo um Teste Resistido de POD, o alvo obedece a um comando simples que não envolva suicídio imediato." },
      { name: "Nublar Memória (Cloud Memory)", cost: "1D6 PM, 1D2 SAN", time: "Instantâneo", desc: "Vencendo Teste Resistido de POD, apaga a lembrança de um evento recente da mente do alvo." },
      { name: "Convocar / Vincular Byakhee", cost: "1+ PM (10% por PM), 1D3 SAN", time: "Minutos", desc: "Chama um Byakhee das estrelas e tenta subjugá-lo por meio de um Teste Resistido de POD." },
      { name: "Contatar Divindade / Grande Antigo", cost: "Variável (5 a 20 PM), 1D6+ SAN", time: "Ritual noturno", desc: "Estabelece comunicação telepática ou manifestação parcial com entidades como Nyarlathotep, Cthulhu ou Yog-Sothoth." },
      { name: "Consumo de Carne (Flesh Ward)", cost: "1D4 PM por ponto, 1D4 SAN", time: "5 rodadas", desc: "Cria uma barreira mística que absorve 1D6 de dano físico para cada 4 PM investidos." },
      { name: "Ressurreição (Resurrection)", cost: "3 PM, 1D10 SAN", time: "3 rodadas", desc: "Reconstitui um corpo a partir de seus sais essenciais — mas o retorno pode trazer horrores indizíveis." },
      { name: "Toque da Decomposição", cost: "4 PM, 1D4 SAN", time: "Instantâneo", desc: "Ao tocar o alvo, causa 1D8 de dano necrótico e reduz CON em 1D4 pontos." }
    ],
    artifacts: [
      { name: "Trapezoedro Brilhante", origin: "Yuggoth / Antigo Egito", effect: "Poliedro negro suspenso em caixa metálica. Olhar em suas facetas revela mundos alienígenas e convoca o Avatar de Nyarlathotep na escuridão absoluta (perda de 1D10 SAN)." },
      { name: "Flauta dos Deuses Exteriores", origin: "Corte de Azathoth", effect: "Instrumento alienígena que emite música enlouquecedora capaz de abrir portais dimensionais ou atrair Serviçais dos Deuses Exteriores." },
      { name: "Cilindro Cerebral Mi-Go", origin: "Yuggoth (Plutão)", effect: "Recipiente metálico com fluidos nutrientes que preserva um cérebro humano vivo, permitindo fala, visão e audição quando acoplado a módulos externos." },
      { name: "Arma de Relâmpagos Yithiana", origin: "Grande Raça de Yith", effect: "Dispositivo cilíndrico que dispara arcos elétricos devastadores (1D6 a 3D6 de dano, ignora armadura convencional)." },
      { name: "Símbolo Amarelo", origin: "Carcosa / Hastur", effect: "Insígnia alienígena de curvas impossíveis que subjuga a vontade daqueles que a contemplam, tornando-os suscetíveis ao Rei de Amarelo." },
      { name: "Lâmpada de Alhazred", origin: "Arábia Antiga", effect: "Quando acesa com óleo especial, suas sombras revelam cenas do passado remoto e verdades ocultas do Mythos." }
    ]
  },

  // Referência Rápida (Capítulos 5, 6, 7 e 8)
  quickRules: [
    {
      title: "Níveis de Sucesso & Críticos (Cap. 5)",
      bullets: [
        "Sucesso Crítico (01): O melhor resultado possível; em combate causa dano máximo.",
        "Sucesso Extremo (≤ ⅕ do valor): Tarefa no limite humano; em combate empala ou causa dano máximo + dado extra.",
        "Sucesso Sólido (≤ ½ do valor): Tarefa difícil para profissionais.",
        "Sucesso Regular (≤ valor total): Tarefa padrão.",
        "Fracasso (> valor total): Falha no objetivo.",
        "Desastre (100, ou 96–100 se chance < 50%): Consequência catastrófica; não pode ser forçado."
      ]
    },
    {
      title: "Dados de Bônus, Penalidade & Forçar Testes",
      bullets: [
        "Dado de Bônus: Jogue um D10 de dezena extra e fique com o MENOR resultado.",
        "Dado de Penalidade: Jogue um D10 de dezena extra e fique com o MAIOR resultado (bônus e penalidade cancelam-se 1 para 1).",
        "Forçar Teste: Segunda tentativa justificada narrativamente; se falhar de novo, o Guardião impõe consequência grave. Não permitido em Combate, Sanidade ou Sorte.",
        "Gastar Sorte (Opcional): Gaste pontos de Sorte 1 por 1 para reduzir o resultado do dado (exceto em Sorte, Sanidade, Desastre ou dano)."
      ]
    },
    {
      title: "Combate & Manobras (Cap. 6)",
      bullets: [
        "Ordem de Ação: Ordem decrescente de DES (+50 se arma de fogo já sacada).",
        "Corpo a Corpo: Teste Resistido (Atacante usa Lutar; Defensor escolhe Contra-atacar com Lutar ou Esquivar). Empate favorece atacante no contra-ataque e defensor na esquiva.",
        "Armas de Fogo: Não podem ser esquivadas. À queima-roupa (≤ DES/5 em metros) concede 1 Dado de Bônus.",
        "Desvantagem Numérica: Após se defender/contra-atacar uma vez na rodada, ataques corpo a corpo subsequentes contra você ganham 1 Dado de Bônus."
      ]
    },
    {
      title: "Ferimentos & Cura (Cap. 6)",
      bullets: [
        "Lesão Grave: Perder ≥ ½ dos PV máximos em um único ataque. Exige teste de CON para não cair inconsciente.",
        "0 PV sem Lesão Grave: Inconsciente.",
        "0 PV com Lesão Grave: Morrendo (teste de CON toda rodada para não morrer até receber Primeiros Socorros).",
        "Primeiros Socorros: Cura 1 PV (ou estabiliza Morrendo com 1 PV temporário). Medicina: Cura +1D3 PV (leva 1 hora)."
      ]
    },
    {
      title: "Sanidade & Insanidade (Cap. 8)",
      bullets: [
        "Teste de SAN: Jogue 1D100 ≤ SAN atual. Sucesso perde o menor valor (ex: 0 ou 1); falha perde o maior (ex: 1D6 ou 1D10).",
        "Insanidade Temporária: Perder ≥ 5 SAN de uma vez e falhar em Teste de INT. Dura 1D10 horas.",
        "Insanidade Indefinida: Perder ≥ ⅕ da SAN atual em um único dia de jogo. Dura até tratamento institucional/psicanálise.",
        "Acostumando-se: Ao perder o máximo possível de SAN contra um tipo específico de monstro do Mythos, não perde mais SAN pela simples visão daquela espécie."
      ]
    },
    {
      title: "Perseguições (Cap. 7)",
      bullets: [
        "Velocidade: Cada ponto de MOV acima ou abaixo do oponente concede ±1 Dado de Bônus/Penalidade no teste de CON inicial para determinar ações.",
        "Ações por Rodada: Cada participante começa com 1 ação de movimento (mais ações extras pela diferença de MOV).",
        "Obstáculos: Exigem testes de perícia (Dirigir, Saltar, Escalar) ou gastam ações extras."
      ]
    }
  ]
};
