/* ==========================================================================
   BASE DE DADOS OFICIAL — CHAMADO DE CTHULHU 7ª EDIÇÃO + PULP + DOWN DARKER TRAILS
   ========================================================================== */

const COC_DATA = {
  // Modos / Suplementos suportados
  gameModes: [
    { id: "standard", name: "Padrão (7ª Edição)", eras: ["1920", "modern"], hpDivisor: 10, hasArchetypes: false, hasTalents: false },
    { id: "pulp", name: "Pulp Cthulhu (Heróis Pulp)", eras: ["1930", "1920", "modern"], hpDivisor: 5, hasArchetypes: true, hasTalents: true },
    { id: "ddt", name: "Down Darker Trails (Velho Oeste)", eras: ["1870"], hpDivisor: 10, hasArchetypes: false, hasTalents: false }
  ],

  // 22 Arquétipos Oficiais de Pulp Cthulhu (Capítulo 2, págs. 15-22)
  pulpArchetypes: [
    {
      id: "adventurer",
      name: "Aventureiro (Adventurer)",
      coreAttrs: ["DES", "APA"],
      skills: ["Escalar", "Mergulho", "Dirigir Automóveis", "Primeiros Socorros", "Lutar (Briga)", "Armas de Fogo (Pistolas)", "Armas de Fogo (Rifles/Espingardas)", "Saltar", "Língua (Outra)", "Consertos Mecânicos", "Pilotar (Aeronaves)", "Cavalgar", "Furtividade", "Sobrevivência (Qualquer)", "Natação"],
      recommendedTalents: [],
      traits: "Entediado facilmente, tenaz, caçador de glória, egoísta."
    },
    {
      id: "beefcake",
      name: "Grandão / Brutamontes (Beefcake)",
      coreAttrs: ["FOR"],
      skills: ["Escalar", "Lutar (Briga)", "Intimidação", "Escutar", "Consertos Mecânicos", "Psicologia", "Natação", "Arremessar"],
      recommendedTalents: [],
      traits: "Dominador, impetuoso, calado, coração mole, pavio curto."
    },
    {
      id: "bon_vivant",
      name: "Bon Vivant",
      coreAttrs: ["TAM"],
      skills: ["Avaliação", "Arte e Ofício (Qualquer)", "Charme", "Lábia", "Língua (Outra)", "Escutar", "Encontrar", "Psicologia"],
      recommendedTalents: [],
      traits: "Excessivo, ganancioso, colecionador, exibido, generoso."
    },
    {
      id: "cold_blooded",
      name: "Sangue-Frio (Cold Blooded)",
      coreAttrs: ["INT"],
      skills: ["Arte e Ofício (Atuação)", "Disfarce", "Lutar (Briga)", "Armas de Fogo (Pistolas)", "Armas de Fogo (Rifles/Espingardas)", "Primeiros Socorros", "História", "Intimidação", "Direito", "Escutar", "Consertos Mecânicos", "Psicologia", "Furtividade", "Sobrevivência (Qualquer)", "Rastrear"],
      recommendedTalents: ["Endurecido (Hardened)"],
      traits: "Racionalista, vê tudo em preto e branco, implacável, frio."
    },
    {
      id: "dreamer",
      name: "Sonhador (Dreamer)",
      coreAttrs: ["POD"],
      skills: ["Arte e Ofício (Qualquer)", "Charme", "História", "Língua (Outra)", "Usar Bibliotecas", "Escutar", "Mundo Natural", "Ocultismo"],
      recommendedTalents: ["Vontade Forte (Strong Willed)"],
      traits: "Idealista, otimista, generoso, pensativo, distraído."
    },
    {
      id: "egghead",
      name: "Crânio / Gênio (Egghead)",
      coreAttrs: ["INT", "EDU"],
      skills: ["Antropologia", "Avaliação", "Usar Computadores", "Consertos Elétricos", "Língua (Outra)", "Usar Bibliotecas", "Consertos Mecânicos", "Operar Maquinário Pesado", "Ciência (Física)", "Ciência (Química)", "Ciência (Engenharia)"],
      recommendedTalents: ["Ciência Estranha (Weird Science)"],
      traits: "Erudito, focado, visão de túnel, inventor, avoado."
    },
    {
      id: "explorer",
      name: "Explorador (Explorer)",
      coreAttrs: ["DES", "POD"],
      skills: ["Treinar Animais", "Antropologia", "Arqueologia", "Escalar", "Lutar (Briga)", "Primeiros Socorros", "Saltar", "Língua (Outra)", "Mundo Natural", "Navegação", "Pilotar (Aeronaves)", "Cavalgar", "Furtividade", "Sobrevivência (Qualquer)", "Rastrear"],
      recommendedTalents: [],
      traits: "Forasteiro, corajoso, solitário, obstinado, inquieto."
    },
    {
      id: "femme_fatale",
      name: "Femme Fatale",
      coreAttrs: ["APA", "INT"],
      skills: ["Arte e Ofício (Atuação)", "Avaliação", "Charme", "Disfarce", "Dirigir Automóveis", "Lábia", "Lutar (Briga)", "Armas de Fogo (Pistolas)", "Escutar", "Psicologia", "Prestidigitação", "Furtividade"],
      recommendedTalents: ["Bom de Papo (Smooth Talker)"],
      traits: "Sedutora, glamourosa, astuta, manipuladora, focada."
    },
    {
      id: "grease_monkey",
      name: "Graxeiro / Mecânico Nato (Grease Monkey)",
      coreAttrs: ["INT"],
      skills: ["Avaliação", "Arte e Ofício (Qualquer)", "Lutar (Briga)", "Dirigir Automóveis", "Consertos Elétricos", "Chaveiro", "Consertos Mecânicos", "Operar Maquinário Pesado", "Encontrar", "Arremessar"],
      recommendedTalents: ["Ciência Estranha (Weird Science)", "Habilidoso (Handy)"],
      traits: "Prático, trabalhador, mãos sujas de óleo, engenhoso."
    },
    {
      id: "hard_boiled",
      name: "Durão (Hard Boiled)",
      coreAttrs: ["CON"],
      skills: ["Arte e Ofício (Qualquer)", "Lutar (Briga)", "Armas de Fogo (Pistolas)", "Armas de Fogo (Rifles/Espingardas)", "Dirigir Automóveis", "Lábia", "Intimidação", "Direito", "Escutar", "Chaveiro", "Prestidigitação", "Encontrar", "Furtividade", "Arremessar"],
      recommendedTalents: [],
      traits: "Cínico, objetivo, prático, calejado, violento."
    },
    {
      id: "harlequin",
      name: "Arlequim (Harlequin)",
      coreAttrs: ["APA"],
      skills: ["Arte e Ofício (Atuação)", "Charme", "Escalar", "Disfarce", "Lábia", "Saltar", "Língua (Outra)", "Escutar", "Persuasão", "Psicologia", "Prestidigitação", "Furtividade"],
      recommendedTalents: [],
      traits: "Calculista, duas-caras, manipulador, caótico, teatral."
    },
    {
      id: "hunter",
      name: "Caçador (Hunter)",
      coreAttrs: ["INT", "CON"],
      skills: ["Treinar Animais", "Lutar (Briga)", "Armas de Fogo (Rifles/Espingardas)", "Armas de Fogo (Pistolas)", "Primeiros Socorros", "Escutar", "Mundo Natural", "Navegação", "Encontrar", "Furtividade", "Sobrevivência (Qualquer)", "Natação", "Rastrear"],
      recommendedTalents: [],
      traits: "Implacável, paciente, determinado, calmo, silencioso."
    },
    {
      id: "mystic",
      name: "Místico (Mystic)",
      coreAttrs: ["POD"],
      skills: ["Arte e Ofício (Qualquer)", "Ciência (Astronomia)", "Disfarce", "História", "Hipnose", "Língua (Outra)", "Mundo Natural", "Ocultismo", "Psicologia", "Prestidigitação", "Furtividade", "Clarividência [Psíquica]", "Adivinhação [Psíquica]", "Mediunidade [Psíquica]", "Psicometria [Psíquica]", "Telecinese [Psíquica]"],
      recommendedTalents: ["Poder Psíquico (Psychic Power)"],
      traits: "Buscador do oculto, visionário, enigmático, espiritual."
    },
    {
      id: "outsider",
      name: "Forasteiro (Outsider)",
      coreAttrs: ["INT", "CON"],
      skills: ["Arte e Ofício (Qualquer)", "Treinar Animais", "Lutar (Briga)", "Primeiros Socorros", "Intimidação", "Língua (Outra)", "Escutar", "Medicina", "Navegação", "Furtividade", "Sobrevivência (Qualquer)", "Rastrear"],
      recommendedTalents: [],
      traits: "Frio, quieto, desapegado, indiferente, direto."
    },
    {
      id: "rogue",
      name: "Malandro / Ladino (Rogue)",
      coreAttrs: ["DES", "APA"],
      skills: ["Avaliação", "Arte e Ofício (Qualquer)", "Charme", "Disfarce", "Lábia", "Direito", "Chaveiro", "Psicologia", "Leitura Labial", "Encontrar", "Furtividade"],
      recommendedTalents: [],
      traits: "Charmoso, ardiloso, inconformista, astuto, irreverente."
    },
    {
      id: "scholar",
      name: "Erudito (Scholar)",
      coreAttrs: ["EDU"],
      skills: ["Contabilidade", "Antropologia", "Ciência (Criptografia)", "História", "Língua (Outra)", "Usar Bibliotecas", "Medicina", "Mundo Natural", "Ocultismo", "Ciência (Química)", "Ciência (Biologia)", "Ciência (Arqueologia)"],
      recommendedTalents: [],
      traits: "Estudioso, livresco, meticuloso, pensativo (começa cético ao Mythos)."
    },
    {
      id: "seeker",
      name: "Investigador Nato (Seeker)",
      coreAttrs: ["INT"],
      skills: ["Contabilidade", "Avaliação", "Disfarce", "História", "Direito", "Usar Bibliotecas", "Escutar", "Ocultismo", "Psicologia", "Ciência (Ciência Forense)", "Encontrar", "Furtividade"],
      recommendedTalents: [],
      traits: "Curioso, obstinado, visão de túnel, busca a verdade a qualquer custo."
    },
    {
      id: "sidekick",
      name: "Parceiro / Ajudante (Sidekick)",
      coreAttrs: ["DES", "CON"],
      skills: ["Treinar Animais", "Escalar", "Consertos Elétricos", "Lábia", "Primeiros Socorros", "Saltar", "Usar Bibliotecas", "Escutar", "Navegação", "Arte e Ofício (Fotografia)", "Ciência (Química)", "Furtividade", "Rastrear"],
      recommendedTalents: [],
      traits: "Prestativo, engenhoso, leal, corajoso, inquisitivo."
    },
    {
      id: "steadfast",
      name: "Inabalável (Steadfast)",
      coreAttrs: ["CON"],
      skills: ["Contabilidade", "Dirigir Automóveis", "Lutar (Briga)", "Armas de Fogo (Pistolas)", "Primeiros Socorros", "História", "Intimidação", "Direito", "Mundo Natural", "Navegação", "Persuasão", "Psicologia", "Cavalgar", "Encontrar", "Sobrevivência (Qualquer)"],
      recommendedTalents: [],
      traits: "Íntegro, leal, resoluto, protetor, justo."
    },
    {
      id: "swashbuckler",
      name: "Espadachim / Galante (Swashbuckler)",
      coreAttrs: ["DES", "APA"],
      skills: ["Arte e Ofício (Qualquer)", "Charme", "Escalar", "Lutar (Espadas)", "Lutar (Briga)", "Saltar", "Língua (Outra)", "Consertos Mecânicos", "Navegação", "Pilotar (Barco)", "Furtividade", "Natação", "Arremessar"],
      recommendedTalents: [],
      traits: "Galante, romântico, destemido, idealista, imprudente."
    },
    {
      id: "thrill_seeker",
      name: "Viciado em Adrenalina (Thrill Seeker)",
      coreAttrs: ["DES", "POD"],
      skills: ["Arte e Ofício (Qualquer)", "Charme", "Escalar", "Mergulho", "Dirigir Automóveis", "Lábia", "Saltar", "Consertos Mecânicos", "Navegação", "Pilotar (Aeronaves)", "Cavalgar", "Furtividade", "Sobrevivência (Qualquer)", "Natação", "Arremessar"],
      recommendedTalents: [],
      traits: "Temerário, ousado, exibicionista, encrenqueiro."
    },
    {
      id: "two_fisted",
      name: "Punhos de Ferro (Two-Fisted)",
      coreAttrs: ["FOR", "TAM"],
      skills: ["Dirigir Automóveis", "Lutar (Briga)", "Armas de Fogo (Pistolas)", "Armas de Fogo (Submetralhadoras)", "Intimidação", "Escutar", "Consertos Mecânicos", "Encontrar", "Natação", "Arremessar"],
      recommendedTalents: [],
      traits: "Durão, explosivo, direto ao ponto, joga sujo."
    }
  ],

  // Talentos Pulp (Pulp Cthulhu págs. 24-26 + Down Darker Trails págs. 30-31)
  pulpTalents: [
    // Físicos
    { id: "keen_vision", category: "Físico", name: "Visão Aguçada (Keen Vision)", desc: "Recebe 1 Dado de Bônus em testes de Encontrar." },
    { id: "quick_healer", category: "Físico", name: "Cura Rápida (Quick Healer)", desc: "Cura natural sobe para +3 PV por dia." },
    { id: "night_vision", category: "Físico", name: "Visão Noturna (Night Vision)", desc: "Na escuridão, reduz a dificuldade de Encontrar e ignora dado de penalidade ao atirar no escuro." },
    { id: "endurance", category: "Físico", name: "Vigor (Endurance)", desc: "Recebe 1 Dado de Bônus em testes de CON (incluindo perseguições)." },
    { id: "power_lifter", category: "Físico", name: "Força Bruta / Forte como um Touro (Power Lifter)", desc: "Recebe 1 Dado de Bônus em testes de FOR." },
    { id: "iron_liver", category: "Físico", name: "Fígado de Ferro (Iron Liver)", desc: "Gasta 5 de Sorte para evitar penalidades por excesso de álcool." },
    { id: "stout_constitution", category: "Físico", name: "Constituição Robusta (Stout Constitution)", desc: "Gasta 10 de Sorte para reduzir à metade dano e efeitos de veneno ou doença." },
    { id: "tough_guy", category: "Físico", name: "Durão / Casca-Grossa (Tough Guy)", desc: "Gasta 10 de Sorte para absorver até 5 PV de dano sofridos em uma rodada de combate." },
    { id: "keen_hearing", category: "Físico", name: "Audição Aguçada (Keen Hearing)", desc: "Recebe 1 Dado de Bônus em testes de Escutar." },
    { id: "smooth_talker", category: "Físico", name: "Bom de Papo (Smooth Talker)", desc: "Recebe 1 Dado de Bônus em testes de Charme." },

    // Mentais
    { id: "hardened", category: "Mental", name: "Endurecido (Hardened)", desc: "Ignora perda de Sanidade ao atacar humanos, ver ferimentos horríveis ou cadáveres." },
    { id: "resilient", category: "Mental", name: "Resiliente (Resilient)", desc: "Pode gastar pontos de Sorte 1 para 1 para reduzir perda de Sanidade." },
    { id: "strong_willed", category: "Mental", name: "Vontade Forte (Strong Willed)", desc: "Recebe 1 Dado de Bônus em testes de POD." },
    { id: "quick_study", category: "Mental", name: "Estudo Rápido (Quick Study)", desc: "Reduz à metade o tempo necessário para Leitura Inicial e Completa de tomos e livros." },
    { id: "linguist", category: "Mental", name: "Linguista (Linguist)", desc: "Identifica idiomas falados/escritos e recebe 1 Dado de Bônus em testes de Língua." },
    { id: "arcane_insight", category: "Mental", name: "Intuição Arcana (Arcane Insight)", desc: "Reduz à metade o tempo para aprender feitiços e ganha 1 Dado de Bônus para conjurar." },
    { id: "photographic_memory", category: "Mental", name: "Memória Fotográfica (Photographic Memory)", desc: "Recebe 1 Dado de Bônus em testes de Saber (EDU)." },
    { id: "lore", category: "Mental", name: "Conhecimento Oculto (Lore)", desc: "Concede especialização de Conhecimento (Sonhos, Vampiros, Lobisomens, etc.)." },
    { id: "psychic_power", category: "Mental", name: "Poder Psíquico (Psychic Power)", desc: "Libera uma perícia psíquica (Clarividência, Adivinhação, Mediunidade, Psicometria ou Telecinese)." },
    { id: "sharp_witted", category: "Mental", name: "Raciocínio Rápido (Sharp Witted)", desc: "Recebe 1 Dado de Bônus em testes de Inteligência (exceto Ideia)." },

    // Combate
    { id: "alert", category: "Combate", name: "Alerta (Alert)", desc: "Nunca é surpreendido em combate." },
    { id: "ambidextrous_shooter", category: "Combate", name: "Atirador Ambidestro [Velho Oeste]", desc: "Sem dado de penalidade ao atirar com a mão inábil." },
    { id: "heavy_hitter", category: "Combate", name: "Golpe Pesado (Heavy Hitter)", desc: "Gasta 10 de Sorte para adicionar um dado extra de dano da arma corpo a corpo." },
    { id: "fast_load", category: "Combate", name: "Recarga Rápida (Fast Load)", desc: "Ignora dado de penalidade ao recarregar e atirar na mesma rodada com uma especialização de arma." },
    { id: "nimble", category: "Combate", name: "Ágil (Nimble)", desc: "Não perde a próxima ação ao 'mergulhar por cobertura' contra armas de fogo." },
    { id: "beady_eye", category: "Combate", name: "Olho de Águia (Beady Eye)", desc: "Sem penalidade ao mirar em alvos pequenos (Corpo -2) ou atirar em combate corpo a corpo." },
    { id: "outmaneuver", category: "Combate", name: "Superar em Manobra (Outmaneuver)", desc: "Considerado 1 ponto maior de Corpo ao iniciar manobras de combate." },
    { id: "rapid_attack", category: "Combate", name: "Ataque Rápido (Rapid Attack)", desc: "Gasta 10 de Sorte para realizar um ataque corpo a corpo extra na mesma rodada." },
    { id: "fleet_footed", category: "Combate", name: "Pés Ligeiros (Fleet Footed)", desc: "Gasta 10 de Sorte para evitar ficar em 'desvantagem numérica' em corpo a corpo durante o encontro." },
    { id: "quick_draw", category: "Combate", name: "Saque Rápido (Quick Draw)", desc: "Ganha +50 DES na ordem de iniciativa sem precisar estar com a arma já sacada." },
    { id: "quick_shot", category: "Combate", name: "Tiro Rápido / Fanning [Velho Oeste]", desc: "Gasta 10 de Sorte para acertar 2 balas de revólver no alvo ao usar Fanning." },
    { id: "rapid_fire", category: "Combate", name: "Disparo Veloz (Rapid Fire)", desc: "Ignora dado de penalidade para múltiplos disparos de pistola na mesma rodada." },

    // Diversos
    { id: "scary", category: "Diverso", name: "Assustador (Scary)", desc: "Reduz dificuldade em 1 nível ou ganha 1 Dado de Bônus em Intimidação." },
    { id: "gadget", category: "Diverso", name: "Engenhoca (Gadget)", desc: "Começa o jogo com 1 dispositivo de Ciência Estranha." },
    { id: "lucky", category: "Diverso", name: "Sortudo (Lucky)", desc: "Recupera +1D10 pontos de Sorte extras nas rolagens de recuperação de Sorte." },
    { id: "mythos_knowledge", category: "Diverso", name: "Saber dos Mythos (Mythos Knowledge)", desc: "Começa o jogo com 10% na perícia Mythos de Cthulhu." },
    { id: "weird_science", category: "Diverso", name: "Ciência Estranha (Weird Science)", desc: "Pode construir e reparar dispositivos de Ciência Estranha." },
    { id: "shadow", category: "Diverso", name: "Sombra (Shadow)", desc: "Bônus em Furtividade e pode fazer dois ataques surpresa antes de ser descoberto." },
    { id: "handy", category: "Diverso", name: "Jeitoso (Handy)", desc: "Bônus em Consertos Elétricos, Consertos Mecânicos e Operar Maquinário Pesado." },
    { id: "animal_companion", category: "Diverso", name: "Companheiro Animal (Animal Companion)", desc: "Começa com um animal fiel e ganha 1 Dado de Bônus em Treinar Animais." },
    { id: "animal_empathy", category: "Diverso", name: "Empatia Animal [Velho Oeste]", desc: "Bônus ou redução de dificuldade em testes de Cavalgar e Treinar Animais." },
    { id: "gunsmith", category: "Diverso", name: "Armeiro [Velho Oeste]", desc: "Bônus para fabricar/consertar armas de fogo e desengasga armas em 1 rodada." },
    { id: "hunters_blood", category: "Diverso", name: "Sangue de Caçador [Velho Oeste]", desc: "Gasta 10 de Sorte para ganhar 1 Dado de Bônus em Rastrear, Uso de Corda/Laço ou Armadilhas." },
    { id: "master_of_disguise", category: "Diverso", name: "Mestre dos Disfarces (Master of Disguise)", desc: "Gasta 10 de Sorte para bônus em Disfarce/Atuação, inclui ventriloquismo e dificulta detecção." },
    { id: "resourceful", category: "Diverso", name: "Desenrolado (Resourceful)", desc: "Gasta 10 de Sorte para encontrar um equipamento útil à mão na cena atual." }
  ],

  // Ocupações: 28 Padrão + Exclusivas Pulp Cthulhu + 21 Down Darker Trails (Velho Oeste)
  occupations: [
    // --- PADRÃO / PULP (1920 / 1930 / MODERNA) ---
    { id: "advogado", setting: "standard", name: "Advogado", formula: "EDU*4", credit: [30, 80], skills: ["Contabilidade", "Direito", "Psicologia", "Usar Bibliotecas", "Charme", "Persuasão"] },
    { id: "agente_federal", setting: "pulp", name: "Agente Federal [Pulp]", formula: "EDU*4", credit: [20, 40], skills: ["Dirigir Automóveis", "Lutar (Briga)", "Armas de Fogo (Pistolas)", "Direito", "Persuasão", "Furtividade", "Encontrar"] },
    { id: "andarilho", setting: "standard", name: "Andarilho", formula: "EDU*2 + max(APA,DES,FOR)*2", credit: [0, 5], skills: ["Escalar", "Escutar", "Furtividade", "Navegação", "Saltar", "Lábia"] },
    { id: "antiquario", setting: "standard", name: "Antiquário [Lovecraftiana]", formula: "EDU*4", credit: [30, 70], skills: ["Arte e Ofício (Qualquer)", "Avaliação", "Encontrar", "História", "Língua (Outra)", "Usar Bibliotecas", "Persuasão"] },
    { id: "arqueologo_pulp", setting: "pulp", name: "Arqueólogo [Pulp]", formula: "EDU*4", credit: [10, 40], skills: ["Avaliação", "Arqueologia", "História", "Língua (Outra)", "Usar Bibliotecas", "Encontrar", "Consertos Mecânicos", "Navegação"] },
    { id: "artista", setting: "standard", name: "Artista", formula: "EDU*2 + max(POD,DES)*2", credit: [9, 50], skills: ["Arte e Ofício (Qualquer)", "Encontrar", "História", "Mundo Natural", "Língua (Outra)", "Psicologia", "Charme"] },
    { id: "assassino_pulp", setting: "pulp", name: "Assassino de Aluguel [Pulp]", formula: "EDU*2 + max(DES,FOR)*2", credit: [30, 60], skills: ["Disfarce", "Consertos Elétricos", "Lutar (Briga)", "Armas de Fogo (Pistolas)", "Chaveiro", "Consertos Mecânicos", "Furtividade", "Psicologia"] },
    { id: "assaltante_banco", setting: "pulp", name: "Assaltante de Banco [Pulp]", formula: "EDU*2 + max(DES,FOR)*2", credit: [5, 75], skills: ["Dirigir Automóveis", "Consertos Mecânicos", "Lutar (Briga)", "Armas de Fogo (Pistolas)", "Intimidação", "Chaveiro", "Operar Maquinário Pesado"] },
    { id: "atleta", setting: "standard", name: "Atleta", formula: "EDU*2 + max(DES,FOR)*2", credit: [9, 70], skills: ["Arremessar", "Cavalgar", "Escalar", "Lutar (Briga)", "Natação", "Saltar", "Charme"] },
    { id: "aviador_pulp", setting: "pulp", name: "Aviador [Pulp]", formula: "EDU*2 + DES*2", credit: [30, 60], skills: ["Contabilidade", "Consertos Elétricos", "Escutar", "Consertos Mecânicos", "Navegação", "Pilotar (Aeronaves)", "Encontrar"] },
    { id: "bibliotecario", setting: "standard", name: "Bibliotecário [Lovecraftiana]", formula: "EDU*4", credit: [9, 35], skills: ["Contabilidade", "Língua (Nativa)", "Língua (Outra)", "Usar Bibliotecas", "História"] },
    { id: "cacador_recompensas", setting: "pulp", name: "Caçador de Recompensas [Pulp]", formula: "EDU*2 + max(DES,FOR)*2", credit: [9, 30], skills: ["Dirigir Automóveis", "Consertos Mecânicos", "Armas de Fogo (Pistolas)", "Intimidação", "Direito", "Psicologia", "Rastrear", "Furtividade"] },
    { id: "cacador_safaris", setting: "pulp", name: "Caçador de Grandes Animais [Pulp]", formula: "EDU*2 + max(DES,FOR)*2", credit: [20, 50], skills: ["Armas de Fogo (Rifles/Espingardas)", "Encontrar", "Mundo Natural", "Navegação", "Sobrevivência (Qualquer)", "Ciência (Biologia)", "Furtividade", "Rastrear"] },
    { id: "clero", setting: "standard", name: "Membro do Clero", formula: "EDU*4", credit: [9, 60], skills: ["Contabilidade", "Escutar", "História", "Língua (Outra)", "Psicologia", "Usar Bibliotecas", "Persuasão"] },
    { id: "criminoso", setting: "standard", name: "Criminoso", formula: "EDU*2 + max(DES,FOR)*2", credit: [5, 65], skills: ["Encontrar", "Furtividade", "Psicologia", "Lábia", "Armas de Fogo (Pistolas)", "Chaveiro", "Lutar (Briga)", "Prestidigitação"] },
    { id: "detetive", setting: "standard", name: "Detetive Particular", formula: "EDU*2 + max(DES,FOR)*2", credit: [9, 30], skills: ["Arte e Ofício (Fotografia)", "Direito", "Disfarce", "Encontrar", "Psicologia", "Usar Bibliotecas", "Intimidação", "Armas de Fogo (Pistolas)"] },
    { id: "diletante", setting: "standard", name: "Diletante [Lovecraftiana]", formula: "EDU*2 + APA*2", credit: [50, 99], skills: ["Armas de Fogo (Rifles/Espingardas)", "Arte e Ofício (Qualquer)", "Cavalgar", "Língua (Outra)", "Charme"] },
    { id: "enfermeiro_pulp", setting: "pulp", name: "Enfermeiro(a) [Pulp]", formula: "EDU*4", credit: [9, 30], skills: ["Primeiros Socorros", "Escutar", "Medicina", "Persuasão", "Psicologia", "Ciência (Biologia)", "Encontrar"] },
    { id: "engenheiro", setting: "standard", name: "Engenheiro", formula: "EDU*4", credit: [30, 60], skills: ["Arte e Ofício (Desenho Técnico)", "Consertos Elétricos", "Ciência (Engenharia)", "Ciência (Física)", "Consertos Mecânicos", "Operar Maquinário Pesado", "Usar Bibliotecas"] },
    { id: "escritor", setting: "standard", name: "Escritor [Lovecraftiana]", formula: "EDU*4", credit: [9, 30], skills: ["Arte e Ofício (Literatura)", "História", "Língua (Nativa)", "Ocultismo", "Língua (Outra)", "Psicologia", "Usar Bibliotecas"] },
    { id: "espiao_pulp", setting: "pulp", name: "Espião [Pulp]", formula: "EDU*2 + max(APA,DES)*2", credit: [20, 60], skills: ["Disfarce", "Armas de Fogo (Pistolas)", "Escutar", "Língua (Outra)", "Lábia", "Psicologia", "Prestidigitação", "Furtividade"] },
    { id: "exorcista_pulp", setting: "pulp", name: "Exorcista [Pulp]", formula: "EDU*4", credit: [25, 55], skills: ["Antropologia", "História", "Usar Bibliotecas", "Escutar", "Ocultismo", "Língua (Outra)", "Psicologia"] },
    { id: "explorador_pulp", setting: "pulp", name: "Explorador [Pulp]", formula: "EDU*2 + max(APA,DES,FOR)*2", credit: [55, 80], skills: ["Escalar", "Armas de Fogo (Rifles/Espingardas)", "História", "Saltar", "Mundo Natural", "Navegação", "Língua (Outra)", "Sobrevivência (Qualquer)"] },
    { id: "fanatico", setting: "standard", name: "Fanático", formula: "EDU*2 + max(APA,POD)*2", credit: [0, 30], skills: ["Furtividade", "História", "Psicologia", "Intimidação", "Persuasão"] },
    { id: "fazendeiro", setting: "standard", name: "Fazendeiro", formula: "EDU*2 + max(DES,FOR)*2", credit: [9, 30], skills: ["Arte e Ofício (Fazenda)", "Consertos Mecânicos", "Dirigir Automóveis", "Mundo Natural", "Operar Maquinário Pesado", "Rastrear", "Persuasão"] },
    { id: "gangster_chefe", setting: "pulp", name: "Chefe do Crime / Gângster [Pulp]", formula: "EDU*2 + APA*2", credit: [60, 95], skills: ["Lutar (Briga)", "Armas de Fogo (Submetralhadoras)", "Direito", "Escutar", "Intimidação", "Lábia", "Psicologia", "Encontrar"] },
    { id: "hacker", setting: "standard", name: "Hacker [Moderna]", formula: "EDU*4", credit: [10, 70], skills: ["Consertos Elétricos", "Eletrônica", "Encontrar", "Usar Bibliotecas", "Usar Computadores", "Lábia"] },
    { id: "investigador_policia", setting: "standard", name: "Investigador de Polícia [Lovecraftiana]", formula: "EDU*2 + max(DES,FOR)*2", credit: [20, 50], skills: ["Disfarce", "Armas de Fogo (Pistolas)", "Direito", "Escutar", "Psicologia", "Encontrar", "Intimidação"] },
    { id: "jornalista", setting: "standard", name: "Jornalista [Lovecraftiana]", formula: "EDU*4", credit: [9, 30], skills: ["Arte e Ofício (Fotografia)", "História", "Língua (Nativa)", "Psicologia", "Usar Bibliotecas", "Charme"] },
    { id: "lider_culto_pulp", setting: "pulp", name: "Líder de Culto [Pulp]", formula: "EDU*2 + APA*2", credit: [30, 60], skills: ["Contabilidade", "Charme", "Persuasão", "Ocultismo", "Psicologia", "Encontrar"] },
    { id: "mecanico_pulp", setting: "pulp", name: "Mecânico [Pulp]", formula: "EDU*4", credit: [9, 40], skills: ["Arte e Ofício (Qualquer)", "Escalar", "Dirigir Automóveis", "Consertos Elétricos", "Consertos Mecânicos", "Operar Maquinário Pesado"] },
    { id: "medico", setting: "standard", name: "Médico [Lovecraftiana]", formula: "EDU*4", credit: [30, 80], skills: ["Ciência (Biologia)", "Ciência (Farmácia)", "Medicina", "Língua (Outra)", "Primeiros Socorros", "Psicologia", "Psicanálise"] },
    { id: "missionario", setting: "standard", name: "Missionário", formula: "EDU*4", credit: [0, 30], skills: ["Arte e Ofício (Qualquer)", "Consertos Mecânicos", "Medicina", "Mundo Natural", "Primeiros Socorros", "Persuasão"] },
    { id: "motorista_fuga", setting: "pulp", name: "Motorista de Fuga [Pulp]", formula: "EDU*2 + max(DES,FOR)*2", credit: [9, 20], skills: ["Contabilidade", "Dirigir Automóveis", "Escutar", "Lábia", "Consertos Mecânicos", "Navegação", "Psicologia"] },
    { id: "musico", setting: "standard", name: "Músico", formula: "EDU*2 + max(DES,POD)*2", credit: [9, 30], skills: ["Arte e Ofício (Instrumento)", "Escutar", "Psicologia", "Charme"] },
    { id: "ocultista_pulp", setting: "pulp", name: "Ocultista [Pulp]", formula: "EDU*4", credit: [10, 80], skills: ["Antropologia", "História", "Usar Bibliotecas", "Persuasão", "Ocultismo", "Língua (Outra)", "Ciência (Astronomia)"] },
    { id: "oficial_policia", setting: "standard", name: "Oficial de Polícia", formula: "EDU*2 + max(DES,FOR)*2", credit: [9, 30], skills: ["Armas de Fogo (Pistolas)", "Direito", "Encontrar", "Lutar (Briga)", "Primeiros Socorros", "Psicologia", "Intimidação", "Dirigir Automóveis"] },
    { id: "oficial_militar", setting: "standard", name: "Oficial Militar", formula: "EDU*2 + max(DES,FOR)*2", credit: [20, 70], skills: ["Armas de Fogo (Pistolas)", "Contabilidade", "Navegação", "Psicologia", "Sobrevivência (Qualquer)", "Intimidação", "Persuasão"] },
    { id: "parapsicologo", setting: "standard", name: "Parapsicólogo", formula: "EDU*4", credit: [9, 30], skills: ["Antropologia", "Arte e Ofício (Fotografia)", "História", "Usar Bibliotecas", "Ocultismo", "Língua (Outra)", "Psicologia"] },
    { id: "piloto", setting: "standard", name: "Piloto", formula: "EDU*2 + DES*2", credit: [20, 70], skills: ["Ciência (Astronomia)", "Consertos Elétricos", "Consertos Mecânicos", "Navegação", "Operar Maquinário Pesado", "Pilotar (Aeronaves)"] },
    { id: "professor", setting: "standard", name: "Professor [Lovecraftiana]", formula: "EDU*4", credit: [20, 70], skills: ["Língua (Nativa)", "Língua (Outra)", "Psicologia", "Usar Bibliotecas", "História", "Arqueologia"] },
    { id: "entretenimento", setting: "standard", name: "Profissional de Entretenimento", formula: "EDU*2 + APA*2", credit: [9, 70], skills: ["Arte e Ofício (Atuar)", "Disfarce", "Escutar", "Psicologia", "Charme", "Lábia"] },
    { id: "pugilista_pulp", setting: "pulp", name: "Pugilista / Lutador [Pulp]", formula: "EDU*2 + FOR*2", credit: [9, 60], skills: ["Esquivar", "Lutar (Briga)", "Intimidação", "Saltar", "Psicologia", "Encontrar"] },
    { id: "soldado", setting: "standard", name: "Soldado", formula: "EDU*2 + max(DES,FOR)*2", credit: [9, 30], skills: ["Armas de Fogo (Rifles/Espingardas)", "Escalar", "Esquivar", "Furtividade", "Lutar (Briga)", "Sobrevivência (Qualquer)", "Primeiros Socorros"] },
    { id: "tribal", setting: "standard", name: "Tribal", formula: "EDU*2 + max(DES,FOR)*2", credit: [0, 15], skills: ["Arremessar", "Encontrar", "Escalar", "Escutar", "Mundo Natural", "Natação", "Ocultismo", "Sobrevivência (Qualquer)"] },

    // --- DOWN DARKER TRAILS (21 OCUPAÇÕES DO VELHO OESTE, págs. 18-25) ---
    { id: "ddt_apostador", setting: "ddt", name: "Apostador (Gambler) [Velho Oeste]", formula: "EDU*2 + max(POD,DES)*2", credit: [10, 60], skills: ["Contabilidade", "Jogatina", "Escutar", "Psicologia", "Prestidigitação", "Encontrar", "Lábia"] },
    { id: "ddt_artesao", setting: "ddt", name: "Artesão / Ferreiro / Armeiro [Velho Oeste]", formula: "EDU*2 + DES*2", credit: [10, 70], skills: ["Contabilidade", "Arte e Ofício (Qualquer)", "Conduzir Carroça/Diligência", "Consertos Mecânicos", "Persuasão"] },
    { id: "ddt_artista", setting: "ddt", name: "Artista / Fotógrafo da Fronteira [Velho Oeste]", formula: "EDU*2 + max(DES,POD)*2", credit: [6, 60], skills: ["Arte e Ofício (Qualquer)", "História", "Usar Bibliotecas", "Psicologia", "Encontrar", "Prestidigitação"] },
    { id: "ddt_batedor", setting: "ddt", name: "Batedor / Homem da Montanha [Velho Oeste]", formula: "EDU*2 + max(FOR,DES,CON)*2", credit: [0, 20], skills: ["Armas de Fogo (Rifles/Espingardas)", "Primeiros Socorros", "Mundo Natural", "Navegação", "Cavalgar", "Furtividade", "Rastrear", "Armadilhas"] },
    { id: "ddt_comerciante", setting: "ddt", name: "Comerciante / Dono de Saloon [Velho Oeste]", formula: "EDU*2 + max(APA,INT)*2", credit: [20, 60], skills: ["Contabilidade", "Avaliação", "Psicologia", "Encontrar", "Lábia", "Persuasão"] },
    { id: "ddt_condutor", setting: "ddt", name: "Condutor de Diligência / Expresso [Velho Oeste]", formula: "EDU*2 + max(CON,DES)*2", credit: [20, 60], skills: ["Contabilidade", "Conduzir Carroça/Diligência", "Lábia", "Armas de Fogo (Rifles/Espingardas)", "Consertos Mecânicos", "Mundo Natural", "Navegação", "Cavalgar"] },
    { id: "ddt_cowboy", setting: "ddt", name: "Cowboy / Cowgirl [Velho Oeste]", formula: "EDU*2 + max(FOR,DES)*2", credit: [9, 20], skills: ["Esquivar", "Armas de Fogo (Pistolas)", "Primeiros Socorros", "Saltar", "Mundo Natural", "Cavalgar", "Uso de Corda/Laço", "Rastrear"] },
    { id: "ddt_diletante", setting: "ddt", name: "Diletante / Novato do Leste [Velho Oeste]", formula: "EDU*2 + max(APA,CON)*2", credit: [50, 99], skills: ["Arte e Ofício (Qualquer)", "Escutar", "Língua (Outra)", "Cavalgar", "Charme"] },
    { id: "ddt_medico", setting: "ddt", name: "Doutor / Médico da Fronteira [Velho Oeste]", formula: "EDU*4", credit: [30, 80], skills: ["Contabilidade", "Primeiros Socorros", "Medicina", "Língua (Outra)", "Psicologia", "Ciência (Biologia)", "Ciência (Farmácia)"] },
    { id: "ddt_entretenimento", setting: "ddt", name: "Artista de Palco / Saloon [Velho Oeste]", formula: "EDU*2 + APA*2", credit: [9, 60], skills: ["Arte e Ofício (Atuação)", "Disfarce", "Charme", "Lábia", "Escutar", "Psicologia"] },
    { id: "ddt_fazendeiro", setting: "ddt", name: "Fazendeiro / Lavrador [Velho Oeste]", formula: "EDU*2 + max(FOR,CON)*2", credit: [9, 50], skills: ["Arte e Ofício (Fazenda)", "Armas de Fogo (Rifles/Espingardas)", "Conduzir Carroça/Diligência", "Primeiros Socorros", "Saltar", "Consertos Mecânicos", "Mundo Natural", "Cavalgar"] },
    { id: "ddt_fora_da_lei", setting: "ddt", name: "Fora-da-Lei (Outlaw) [Velho Oeste]", formula: "EDU*2 + max(APA,DES,INT)*2", credit: [6, 70], skills: ["Lutar (Briga)", "Armas de Fogo (Pistolas)", "Cavalgar", "Furtividade", "Intimidação", "Chaveiro", "Prestidigitação", "Encontrar"] },
    { id: "ddt_homem_lei", setting: "ddt", name: "Homem da Lei (Xerife / Marshal) [Velho Oeste]", formula: "EDU*2 + max(FOR,DES)*2", credit: [20, 70], skills: ["Lutar (Briga)", "Armas de Fogo (Pistolas)", "Direito", "Intimidação", "Psicologia", "Cavalgar", "Encontrar", "Rastrear"] },
    { id: "ddt_jornalista", setting: "ddt", name: "Jornalista / Editor [Velho Oeste]", formula: "EDU*2 + INT*2", credit: [9, 60], skills: ["Arte e Ofício (Literatura)", "Persuasão", "História", "Usar Bibliotecas", "Psicologia", "Encontrar"] },
    { id: "ddt_juiz", setting: "ddt", name: "Advogado / Juiz [Velho Oeste]", formula: "EDU*4", credit: [20, 80], skills: ["Contabilidade", "Direito", "Usar Bibliotecas", "Intimidação", "Persuasão", "Psicologia"] },
    { id: "ddt_minerador", setting: "ddt", name: "Minerador / Garimpeiro [Velho Oeste]", formula: "EDU*2 + max(FOR,DES)*2", credit: [5, 60], skills: ["Escalar", "Primeiros Socorros", "Consertos Mecânicos", "Mundo Natural", "Navegação", "Ciência (Geologia)", "Encontrar"] },
    { id: "ddt_pistoleiro", setting: "ddt", name: "Pistoleiro (Gunfighter) [Velho Oeste]", formula: "EDU*2 + DES*2", credit: [9, 70], skills: ["Lutar (Briga)", "Armas de Fogo (Pistolas)", "Armas de Fogo (Rifles/Espingardas)", "Cavalgar", "Furtividade", "Encontrar", "Rastrear", "Intimidação"] },
    { id: "ddt_politico", setting: "ddt", name: "Político / Prefeito [Velho Oeste]", formula: "EDU*2 + max(APA,INT)*2", credit: [10, 99], skills: ["História", "Direito", "Escutar", "Psicologia", "Charme", "Persuasão"] },
    { id: "ddt_pregador", setting: "ddt", name: "Pregador / Homem ou Mulher de Deus [Velho Oeste]", formula: "EDU*2 + APA*2", credit: [9, 60], skills: ["História", "Usar Bibliotecas", "Escutar", "Ocultismo", "Língua (Outra)", "Persuasão", "Psicologia"] },
    { id: "ddt_professor", setting: "ddt", name: "Professor / Mestre-Escola [Velho Oeste]", formula: "EDU*4", credit: [10, 50], skills: ["Usar Bibliotecas", "Língua (Outra)", "Persuasão", "Psicologia", "Ciência (História Natural)"] },
    { id: "ddt_rancheiro", setting: "ddt", name: "Rancheiro [Velho Oeste]", formula: "EDU*2 + max(FOR,INT)*2", credit: [50, 99], skills: ["Contabilidade", "Direito", "Mundo Natural", "Persuasão", "Cavalgar", "Uso de Corda/Laço", "Encontrar"] },
    { id: "ddt_soldado", setting: "ddt", name: "Soldado / Guerreiro Indígena [Velho Oeste]", formula: "EDU*2 + max(FOR,DES)*2", credit: [10, 70], skills: ["Escalar", "Lutar (Briga)", "Armas de Fogo (Rifles/Espingardas)", "Primeiros Socorros", "Mundo Natural", "Furtividade", "Arremessar"] },
    { id: "ddt_trabalhador", setting: "ddt", name: "Trabalhador Braçal / Ferroviário [Velho Oeste]", formula: "EDU*2 + FOR*2", credit: [5, 20], skills: ["Escalar", "Lutar (Briga)", "Saltar", "Mundo Natural", "Furtividade", "Arremessar", "Intimidação"] },
    { id: "ddt_trapaceiro", setting: "ddt", name: "Charlatão / Vendedor de Elixires [Velho Oeste]", formula: "EDU*2 + APA*2", credit: [10, 80], skills: ["Disfarce", "Esquivar", "Escutar", "Psicologia", "Prestidigitação", "Encontrar", "Charme", "Lábia"] },
    { id: "ddt_andarilho", setting: "ddt", name: "Andarilho / Errante [Velho Oeste]", formula: "EDU*2 + max(APA,DES,FOR)*2", credit: [0, 6], skills: ["Escalar", "Lábia", "Saltar", "Escutar", "Mundo Natural", "Navegação", "Furtividade"] }
  ],

  // Lista completa de Perícias (Padrão 7e + Pulp Cthulhu Psíquicas + Down Darker Trails Velho Oeste)
  baseSkills: [
    { name: "Adivinhação [Psíquica]", base: 0, pulpPsychic: true },
    { name: "Antropologia", base: 1 },
    { name: "Armadilhas", base: 10, ddt: true },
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
    { name: "Cavalgar", base: 5, ddtBase: 15 },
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
    { name: "Clarividência [Psíquica]", base: 0, pulpPsychic: true },
    { name: "Conduzir Carroça/Diligência", base: 20, ddt: true },
    { name: "Consertos Elétricos", base: 10, ddtBase: 0 },
    { name: "Consertos Mecânicos", base: 10 },
    { name: "Contabilidade", base: 5 },
    { name: "Demolições", base: 1, uncommon: true },
    { name: "Direito", base: 5 },
    { name: "Dirigir Automóveis", base: 20, ddtBase: 0 },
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
    { name: "Jogatina", base: 10, ddt: true },
    { name: "Lábia", base: 5 },
    { name: "Leitura Labial", base: 1, uncommon: true },
    { name: "Língua (Indígena)", base: 1, ddt: true },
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
    { name: "Mediunidade [Psíquica]", base: 0, pulpPsychic: true },
    { name: "Mergulho", base: 1, uncommon: true },
    { name: "Mundo Natural", base: 10, ddtBase: 20 },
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
    { name: "Psicometria [Psíquica]", base: 0, pulpPsychic: true },
    { name: "Rastrear", base: 10 },
    { name: "Saltar", base: 20 },
    { name: "Sobrevivência (Qualquer)", base: 10 },
    { name: "Telecinese [Psíquica]", base: 0, pulpPsychic: true },
    { name: "Treinar Animais", base: 5, uncommon: true },
    { name: "Usar Bibliotecas", base: 20 },
    { name: "Usar Computadores", base: 5, modern: true },
    { name: "Uso de Corda/Laço", base: 5, ddt: true }
  ],

  // Catálogo Oficial de Armas (7ª Edição + Pulp Cthulhu + Down Darker Trails)
  weaponsCatalog: [
    // --- VELHO OESTE (DOWN DARKER TRAILS — 1870s) ---
    { era: "1870", category: "Revólveres (Velho Oeste)", name: "Colt Peacemaker .45", skill: "Armas de Fogo (Pistolas)", damage: "1D10+2", range: "15m", attacks: "1 (3)", ammo: "6", malf: "99", cost: "$10" },
    { era: "1870", category: "Revólveres (Velho Oeste)", name: "Colt Army .44", skill: "Armas de Fogo (Pistolas)", damage: "1D10+2", range: "15m", attacks: "1 (3)", ammo: "6", malf: "99", cost: "$14" },
    { era: "1870", category: "Revólveres (Velho Oeste)", name: "Colt Navy .36", skill: "Armas de Fogo (Pistolas)", damage: "1D8", range: "15m", attacks: "1 (3)", ammo: "6", malf: "99", cost: "$6" },
    { era: "1870", category: "Revólveres (Velho Oeste)", name: "Colt Dragoon .44", skill: "Armas de Fogo (Pistolas)", damage: "1D10+2", range: "15m", attacks: "1 (3)", ammo: "6", malf: "99", cost: "$6" },
    { era: "1870", category: "Revólveres (Velho Oeste)", name: "Colt Pocket .31", skill: "Armas de Fogo (Pistolas)", damage: "1D8", range: "10m", attacks: "1 (3)", ammo: "5", malf: "99", cost: "$9" },
    { era: "1870", category: "Revólveres (Velho Oeste)", name: "Remington .44-40", skill: "Armas de Fogo (Pistolas)", damage: "1D10+2", range: "15m", attacks: "1 (3)", ammo: "6", malf: "99", cost: "$15" },
    { era: "1870", category: "Revólveres (Velho Oeste)", name: "Smith & Wesson Schofield .45", skill: "Armas de Fogo (Pistolas)", damage: "1D10+2", range: "15m", attacks: "1 (3)", ammo: "6", malf: "99", cost: "$13" },
    { era: "1870", category: "Revólveres (Velho Oeste)", name: "Pistola LeMat .42 / Cal. 20", skill: "Armas de Fogo (Pistolas)", damage: "1D10+1 (ou 2D6/1D6/1D3)", range: "15m", attacks: "1 (3)", ammo: "9 + 1", malf: "99", cost: "$17" },
    { era: "1870", category: "Armas Ocultáveis (Velho Oeste)", name: "Derringer .44", skill: "Armas de Fogo (Pistolas)", damage: "1D10+2", range: "3m", attacks: "1", ammo: "1 ou 3", malf: "99", cost: "$2" },
    { era: "1870", category: "Armas Ocultáveis (Velho Oeste)", name: "Remington 2-Tiros .41", skill: "Armas de Fogo (Pistolas)", damage: "1D10+1", range: "3m", attacks: "1 (2)", ammo: "2", malf: "99", cost: "$5" },
    { era: "1870", category: "Rifles & Carabinas (Velho Oeste)", name: "Winchester '73 (.44-40)", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "2D6+1", range: "80m", attacks: "1", ammo: "18", malf: "98", cost: "$20" },
    { era: "1870", category: "Rifles & Carabinas (Velho Oeste)", name: "Winchester '76 (.45)", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "2D6+3", range: "80m", attacks: "1", ammo: "14", malf: "98", cost: "$22" },
    { era: "1870", category: "Rifles & Carabinas (Velho Oeste)", name: "Henry .44 (Repetição)", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "2D6+1", range: "80m", attacks: "1", ammo: "16", malf: "98", cost: "$17" },
    { era: "1870", category: "Rifles & Carabinas (Velho Oeste)", name: "Carabina Spencer .56", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "2D6+3", range: "50m", attacks: "1", ammo: "8", malf: "98", cost: "$18" },
    { era: "1870", category: "Rifles & Carabinas (Velho Oeste)", name: "Sharps 'Big .50' (Rifle de Búfalo)", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "3D6", range: "100m", attacks: "1/3", ammo: "1", malf: "99", cost: "$17" },
    { era: "1870", category: "Rifles & Carabinas (Velho Oeste)", name: "Springfield Trapdoor .45-70", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "2D6+2", range: "100m", attacks: "1/3", ammo: "1", malf: "99", cost: "$12" },
    { era: "1870", category: "Rifles & Carabinas (Velho Oeste)", name: "Rifle Hawken .50", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "2D6+4", range: "60m", attacks: "1/4", ammo: "1", malf: "98", cost: "$5" },
    { era: "1870", category: "Espingardas (Velho Oeste)", name: "Espingarda Calibre 10 (2 Canos)", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "4D6+2 / 2D6+1 / 1D4", range: "10/20/50m", attacks: "1 ou 2", ammo: "2", malf: "99", cost: "$25" },
    { era: "1870", category: "Espingardas (Velho Oeste)", name: "Espingarda Calibre 12 (2 Canos)", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "4D6 / 2D6 / 1D6", range: "10/20/50m", attacks: "1 ou 2", ammo: "2", malf: "99", cost: "$30" },
    { era: "1870", category: "Espingardas (Velho Oeste)", name: "Espingarda Cano Serrado Cal. 12", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "4D6 / 1D6", range: "5/10m", attacks: "1 ou 2", ammo: "2", malf: "99", cost: "$30" },
    { era: "1870", category: "Pesadas & Explosivos (Velho Oeste)", name: "Metralhadora Gatling .58", skill: "Armas de Fogo (Metralhadoras)", damage: "2D6+4", range: "100m", attacks: "Rajada", ammo: "200", malf: "95", cost: "$120" },
    { era: "1870", category: "Pesadas & Explosivos (Velho Oeste)", name: "Banana de Dinamite", skill: "Arremessar", damage: "4D10 (raio 3m)", range: "FOR/5m", attacks: "1/2", ammo: "1", malf: "98", cost: "$0,25" },
    { era: "1870", category: "Corpo a Corpo & Fronteira", name: "Faca Bowie", skill: "Lutar (Briga)", damage: "1D4+2+DX", range: "Toque", attacks: "1", ammo: "—", malf: "—", cost: "$2" },
    { era: "1870", category: "Corpo a Corpo & Fronteira", name: "Arkansas Toothpick (Adaga)", skill: "Lutar (Briga)", damage: "1D6+DX", range: "Toque", attacks: "1", ammo: "—", malf: "—", cost: "$2" },
    { era: "1870", category: "Corpo a Corpo & Fronteira", name: "Sabre de Cavalaria", skill: "Lutar (Espadas)", damage: "1D8+1+DX", range: "Toque", attacks: "1", ammo: "—", malf: "—", cost: "$5" },
    { era: "1870", category: "Corpo a Corpo & Fronteira", name: "Tomahawk", skill: "Lutar (Briga)", damage: "1D6+1+DX", range: "Toque", attacks: "1", ammo: "—", malf: "—", cost: "$2" },
    { era: "1870", category: "Corpo a Corpo & Fronteira", name: "Laço (Lasso)", skill: "Uso de Corda/Laço", damage: "Enredar / Imobilizar", range: "5m", attacks: "1", ammo: "—", malf: "100", cost: "$1" },
    { era: "1870", category: "Corpo a Corpo & Fronteira", name: "Chicote", skill: "Lutar (Chicotes)", damage: "1D3+½DX ou Enredar", range: "3m", attacks: "1", ammo: "—", malf: "100", cost: "$5" },

    // --- ANOS 1920 / 1930 PULP ---
    { era: "1920", category: "Pistolas & Revólveres (1920/30)", name: "Revólver .38 Especial", skill: "Armas de Fogo (Pistolas)", damage: "1D10", range: "15m", attacks: "1 (3)", ammo: "6", malf: "100", cost: "$25" },
    { era: "1920", category: "Pistolas & Revólveres (1920/30)", name: "Revólver .32", skill: "Armas de Fogo (Pistolas)", damage: "1D8", range: "15m", attacks: "1 (3)", ammo: "6", malf: "100", cost: "$20" },
    { era: "1920", category: "Pistolas & Revólveres (1920/30)", name: "Pistola Automática .32", skill: "Armas de Fogo (Pistolas)", damage: "1D8", range: "15m", attacks: "1 (3)", ammo: "8", malf: "99", cost: "$20" },
    { era: "1920", category: "Pistolas & Revólveres (1920/30)", name: "Colt M1911 (.45 Automática)", skill: "Armas de Fogo (Pistolas)", damage: "1D10+2", range: "15m", attacks: "1 (3)", ammo: "7", malf: "100", cost: "$40" },
    { era: "1920", category: "Pistolas & Revólveres (1920/30)", name: "Luger P08 (9mm)", skill: "Armas de Fogo (Pistolas)", damage: "1D10", range: "15m", attacks: "1 (3)", ammo: "8", malf: "99", cost: "$75" },
    { era: "1920", category: "Rifles & Espingardas (1920/30)", name: "Rifle Lee-Enfield .303", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "2D6+4", range: "110m", attacks: "1", ammo: "10", malf: "100", cost: "$50" },
    { era: "1920", category: "Rifles & Espingardas (1920/30)", name: "Rifle Springfield M1903 (.30-06)", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "2D6+4", range: "110m", attacks: "1", ammo: "5", malf: "100", cost: "$75" },
    { era: "1920", category: "Rifles & Espingardas (1920/30)", name: "Carabina Lever-Action .30", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "2D6", range: "50m", attacks: "1", ammo: "6", malf: "98", cost: "$19" },
    { era: "1920", category: "Rifles & Espingardas (1920/30)", name: "Espingarda Calibre 12 (2 Canos)", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "4D6 / 2D6 / 1D6", range: "10/20/50m", attacks: "1 ou 2", ammo: "2", malf: "100", cost: "$40" },
    { era: "1920", category: "Rifles & Espingardas (1920/30)", name: "Espingarda Calibre 12 (Cano Serrado)", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "4D6 / 1D6", range: "5/10m", attacks: "1 ou 2", ammo: "2", malf: "100", cost: "$40" },
    { era: "1920", category: "Automáticas & Pulp (1920/30)", name: "Submetralhadora Thompson (.45)", skill: "Armas de Fogo (Submetralhadoras)", damage: "1D10+2", range: "20m", attacks: "1 ou Rajada", ammo: "20/30/50", malf: "96", cost: "$200" },
    { era: "1920", category: "Automáticas & Pulp (1920/30)", name: "Fuzil Automático Browning (BAR)", skill: "Armas de Fogo (Metralhadoras)", damage: "2D6+4", range: "90m", attacks: "1 (2) ou Rajada", ammo: "20", malf: "100", cost: "$800" },
    { era: "1920", category: "Automáticas & Pulp (1920/30)", name: "Raio da Morte [Ciência Estranha Pulp]", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "1D10+5 (ignora armadura)", range: "30m", attacks: "1", ammo: "1D8", malf: "96", cost: "$1.000" },
    { era: "1920", category: "Corpo a Corpo & Explosivos", name: "Faca de Trincheira / Punhal", skill: "Lutar (Briga)", damage: "1D4+2+DX", range: "Toque", attacks: "1", ammo: "—", malf: "—", cost: "$2" },
    { era: "1920", category: "Corpo a Corpo & Explosivos", name: "Bastão de Beisebol / Porrete", skill: "Lutar (Briga)", damage: "1D8+DX", range: "Toque", attacks: "1", ammo: "—", malf: "—", cost: "$3" },
    { era: "1920", category: "Corpo a Corpo & Explosivos", name: "Soco Inglês", skill: "Lutar (Briga)", damage: "1D3+1+DX", range: "Toque", attacks: "1", ammo: "—", malf: "—", cost: "$1" },
    { era: "1920", category: "Corpo a Corpo & Explosivos", name: "Espada / Florete / Katana", skill: "Lutar (Espadas)", damage: "1D8+1+DX", range: "Toque", attacks: "1", ammo: "—", malf: "—", cost: "$30" },
    { era: "1920", category: "Corpo a Corpo & Explosivos", name: "Machado de Lenhador", skill: "Lutar (Machados)", damage: "1D8+2+DX", range: "Toque", attacks: "1", ammo: "—", malf: "—", cost: "$5" },
    { era: "1920", category: "Corpo a Corpo & Explosivos", name: "Coquetel Molotov", skill: "Arremessar", damage: "2D6 + fogo", range: "FOR/5m", attacks: "1/2", ammo: "1", malf: "95", cost: "—" },

    // --- ERA MODERNA ---
    { era: "modern", category: "Armas Modernas", name: "Pistola Glock 17 (9mm)", skill: "Armas de Fogo (Pistolas)", damage: "1D10", range: "15m", attacks: "1 (3)", ammo: "17", malf: "98", cost: "$500" },
    { era: "modern", category: "Armas Modernas", name: "Revólver .357 Magnum", skill: "Armas de Fogo (Pistolas)", damage: "1D8+1D4", range: "15m", attacks: "1 (3)", ammo: "6", malf: "100", cost: "$425" },
    { era: "modern", category: "Armas Modernas", name: "Desert Eagle .50 AE", skill: "Armas de Fogo (Pistolas)", damage: "1D10+1D6+3", range: "15m", attacks: "1 (3)", ammo: "7", malf: "94", cost: "$1.250" },
    { era: "modern", category: "Armas Modernas", name: "Submetralhadora HK MP5 (9mm)", skill: "Armas de Fogo (Submetralhadoras)", damage: "1D10", range: "20m", attacks: "1 (2) ou Rajada", ammo: "30", malf: "97", cost: "$1.500" },
    { era: "modern", category: "Armas Modernas", name: "Fuzil de Assalto M16A2 / AR-15", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "2D6", range: "110m", attacks: "1 (3) ou Rajada", ammo: "30", malf: "97", cost: "$900" },
    { era: "modern", category: "Armas Modernas", name: "Espingarda Benelli M3 Cal. 12", skill: "Armas de Fogo (Rifles/Espingardas)", damage: "4D6 / 2D6 / 1D6", range: "10/20/50m", attacks: "1 (2)", ammo: "7", malf: "100", cost: "$1.100" },
    { era: "modern", category: "Armas Modernas", name: "Taser (Arma de Choque)", skill: "Armas de Fogo (Pistolas)", damage: "Atordoar 1D6 rodadas", range: "5m", attacks: "1", ammo: "1", malf: "95", cost: "$400" }
  ],

  // Bestiário Completo (7ª Edição + Pulp Cthulhu + Down Darker Trails)
  bestiary: [
    // --- MONSTROS DO MYTHOS ---
    { category: "Monstros do Mythos", name: "Abissal (Deep One)", FOR: 70, CON: 55, TAM: 80, DES: 50, INT: 65, POD: 50, HP: 13, MP: 10, DX: "+1D4", Corpo: 1, MOV: "8 / 10 nadando", armor: "1 ponto (escamas)", sanLoss: "0 / 1D6", attacks: "Garras 45% (1D6+DX); Lança 40% (1D8+DX)" },
    { category: "Monstros do Mythos", name: "Bestas Lunares", FOR: 135, CON: 110, TAM: 145, DES: 50, INT: 75, POD: 75, HP: 25, MP: 15, DX: "+2D6", Corpo: 3, MOV: "7 / 10 voando", armor: "3 pontos (pele borrachuda)", sanLoss: "0 / 1D8", attacks: "Garras/Tentáculos 55% (1D6+DX); Lança 50% (1D10+DX)" },
    { category: "Monstros do Mythos", name: "Byakhee", FOR: 90, CON: 55, TAM: 85, DES: 65, INT: 50, POD: 50, HP: 14, MP: 10, DX: "+1D6", Corpo: 2, MOV: "5 / 20 voando", armor: "2 pontos (pelo e quitina)", sanLoss: "1 / 1D6", attacks: "Garras 55% (1D6+DX); Mordida 55% (1D6 + dreno de FOR)" },
    { category: "Monstros do Mythos", name: "Cães de Tíndalos", FOR: 95, CON: 120, TAM: 85, DES: 95, INT: 85, POD: 110, HP: 20, MP: 22, DX: "+1D6", Corpo: 2, MOV: "6 / 20 voando", armor: "2 pontos (apenas armas encantadas ferem)", sanLoss: "1D3 / 1D20", attacks: "Pata 90% (1D6+DX); Língua 75% (dreno permanente de 1D3 POD)" },
    { category: "Monstros do Mythos", name: "Carniçal (Ghoul)", FOR: 80, CON: 65, TAM: 65, DES: 65, INT: 65, POD: 65, HP: 13, MP: 13, DX: "+1D4", Corpo: 1, MOV: "9", armor: "Armas de fogo causam metade do dano", sanLoss: "0 / 1D6", attacks: "2 Garras 40% (1D6+DX) + Mordida 40% (1D6 + presa)" },
    { category: "Monstros do Mythos", name: "Chakota [Velho Oeste]", FOR: 180, CON: 140, TAM: 165, DES: 55, INT: 45, POD: 75, HP: 30, MP: 15, DX: "+3D6", Corpo: 4, MOV: "8", armor: "4 pontos (couro e rostos fundidos)", sanLoss: "1 / 1D10", attacks: "Esmagar/Morder 60% (2D6+DX); Lamento das Faces (teste de POD ou paralisia)" },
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
    { category: "Monstros do Mythos", name: "Pássaro Trovão (Thunderbird) [Velho Oeste]", FOR: 200, CON: 150, TAM: 210, DES: 85, INT: 65, POD: 100, HP: 36, MP: 20, DX: "+4D6", Corpo: 5, MOV: "6 / 18 voando", armor: "4 pontos (penas densas)", sanLoss: "1 / 1D8", attacks: "Garras 70% (2D6+DX); Bico 65% (2D8); Relâmpago (3D6)" },
    { category: "Monstros do Mythos", name: "Pólipos Voadores", FOR: 200, CON: 165, TAM: 230, DES: 65, INT: 85, POD: 95, HP: 39, MP: 19, DX: "+4D6", Corpo: 5, MOV: "4 / 12 voando", armor: "5 pontos (parcialmente imaterial)", sanLoss: "1D3 / 1D10", attacks: "Tentáculos 70% (1D10+DX); Rajada de Vento 60% (3D6)" },
    { category: "Monstros do Mythos", name: "Povo Serpente", FOR: 55, CON: 55, TAM: 55, DES: 65, INT: 85, POD: 70, HP: 11, MP: 14, DX: "0", Corpo: 0, MOV: "8", armor: "1 ponto (escamas)", sanLoss: "0 / 1D6", attacks: "Mordida 35% (1D4 + veneno); Arma/Feitiço 50%" },
    { category: "Monstros do Mythos", name: "Ratos-Coisas (Brown Jenkin)", FOR: 15, CON: 35, TAM: 10, DES: 95, INT: 65, POD: 65, HP: 4, MP: 13, DX: "-2", Corpo: -2, MOV: "9", armor: "Nenhuma", sanLoss: "0 / 1D6", attacks: "Mordida 55% (1D4)" },
    { category: "Monstros do Mythos", name: "Sasquatch / Pé-Grande [Velho Oeste]", FOR: 145, CON: 110, TAM: 135, DES: 65, INT: 45, POD: 55, HP: 24, MP: 11, DX: "+2D6", Corpo: 3, MOV: "10", armor: "2 pontos (pelagem espessa)", sanLoss: "0 / 1D6", attacks: "Punhos/Garras 60% (1D6+DX); Arremessar Pedra 50% (2D6)" },
    { category: "Monstros do Mythos", name: "Semblantes de Nyarlathotep (Cultista/Avatar Menor)", FOR: 75, CON: 75, TAM: 70, DES: 80, INT: 130, POD: 150, HP: 14, MP: 30, DX: "+1D4", Corpo: 1, MOV: "8", armor: "Variável por forma", sanLoss: "1 / 1D10", attacks: "Feitiços do Mythos 95%; Golpe 70% (1D6+DX)" },
    { category: "Monstros do Mythos", name: "Seres Ancestrais (Elder Things)", FOR: 135, CON: 115, TAM: 135, DES: 60, INT: 95, POD: 75, HP: 25, MP: 15, DX: "+2D6", Corpo: 3, MOV: "8 / 10 voando", armor: "7 pontos (pele coriácea)", sanLoss: "0 / 1D6", attacks: "5 Tentáculos 60% (1D6+DX ou agarrar)" },
    { category: "Monstros do Mythos", name: "Serpente do Lago Bear [Velho Oeste]", FOR: 240, CON: 180, TAM: 260, DES: 65, INT: 30, POD: 65, HP: 44, MP: 13, DX: "+6D6", Corpo: 7, MOV: "14 nadando", armor: "6 pontos (escamas)", sanLoss: "1 / 1D8", attacks: "Mordida 75% (3D6+DX); Esmagar Embarcação 70% (6D6)" },
    { category: "Monstros do Mythos", name: "Serviçais dos Deuses Exteriores", FOR: 100, CON: 100, TAM: 100, DES: 75, INT: 75, POD: 100, HP: 20, MP: 20, DX: "+1D6", Corpo: 2, MOV: "10 voando", armor: "Regenera 2 PV/rodada", sanLoss: "1 / 1D8", attacks: "2 Tentáculos 65% (1D6+DX)" },
    { category: "Monstros do Mythos", name: "Shantak", FOR: 150, CON: 90, TAM: 175, DES: 60, INT: 25, POD: 50, HP: 26, MP: 10, DX: "+3D6", Corpo: 4, MOV: "6 / 16 voando", armor: "6 pontos (escamas)", sanLoss: "0 / 1D6", attacks: "Mordida 45% (2D6+DX)" },
    { category: "Monstros do Mythos", name: "Shoggoth", FOR: 315, CON: 215, TAM: 335, DES: 15, INT: 35, POD: 50, HP: 55, MP: 10, DX: "+8D6", Corpo: 9, MOV: "10 rolando", armor: "Armas de fogo causam 1 pt; regenera 2 PV/rodada", sanLoss: "1D6 / 1D20", attacks: "2 Pseudópodes/Esmagar 70% (8D6)" },
    { category: "Monstros do Mythos", name: "Tcho-Tcho", FOR: 50, CON: 55, TAM: 45, DES: 65, INT: 60, POD: 60, HP: 10, MP: 12, DX: "0", Corpo: 0, MOV: "8", armor: "Nenhuma", sanLoss: "0 / 1D4 (em rituais)", attacks: "Faca/Zarabatana 55% (1D4+DX ou veneno)" },
    { category: "Monstros do Mythos", name: "Vampiro Estelar", FOR: 145, CON: 100, TAM: 135, DES: 65, INT: 75, POD: 85, HP: 23, MP: 17, DX: "+2D6", Corpo: 3, MOV: "7 / 12 voando", armor: "4 pontos (invisível até se alimentar)", sanLoss: "1 / 1D10", attacks: "2 Garras 75% (1D6+DX) + Dreno de Sangue (1D4 FOR/rodada)" },
    { category: "Monstros do Mythos", name: "Verme que Rói", FOR: 100, CON: 80, TAM: 90, DES: 65, INT: 60, POD: 75, HP: 17, MP: 15, DX: "+1D6", Corpo: 2, MOV: "7", armor: "Armas físicas causam 1 pt", sanLoss: "1 / 1D8", attacks: "Toque Necrótico 55% (1D8 + apodrecimento)" },

    // --- DIVINDADES DO MYTHOS ---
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

    // --- HORRORES TRADICIONAIS & VILÕES PULP ---
    { category: "Horrores Tradicionais", name: "Capanga Pulp (Average Mook) [Pulp]", FOR: 40, CON: 50, TAM: 50, DES: 45, INT: 30, POD: 30, HP: 10, MP: 6, DX: "0", Corpo: 0, MOV: "7", armor: "Nenhuma (cai com metade dos PV)", sanLoss: "Nenhuma", attacks: "Briga 35% (1D3); Pistola .32 40% (1D8); Thompson 30% (1D10+2)" },
    { category: "Horrores Tradicionais", name: "Esqueleto Animado", FOR: 50, CON: 50, TAM: 50, DES: 50, INT: 0, POD: 5, HP: 10, MP: 1, DX: "0", Corpo: 0, MOV: "7", armor: "Armas perfurantes causam 1 pt", sanLoss: "0 / 1D4", attacks: "Arma/Garras 35% (1D6)" },
    { category: "Horrores Tradicionais", name: "Fantasma / Aparição", FOR: 0, CON: 0, TAM: 0, DES: 65, INT: 55, POD: 85, HP: 0, MP: 17, DX: "0", Corpo: 0, MOV: "10 flutuando", armor: "Imune a armas não-mágicas", sanLoss: "1 / 1D8", attacks: "Toque Gélido / Possessão (Teste Resistido de POD)" },
    { category: "Horrores Tradicionais", name: "Lobisomem", FOR: 120, CON: 90, TAM: 95, DES: 85, INT: 50, POD: 60, HP: 18, MP: 12, DX: "+1D6", Corpo: 2, MOV: "11", armor: "2 pontos (apenas prata ou fogo ferem)", sanLoss: "0 / 1D8", attacks: "2 Garras 65% (1D8+DX); Mordida 60% (1D10)" },
    { category: "Horrores Tradicionais", name: "Múmia", FOR: 110, CON: 100, TAM: 70, DES: 40, INT: 65, POD: 80, HP: 17, MP: 16, DX: "+1D4", Corpo: 1, MOV: "6", armor: "Armas de fogo causam metade; inflamável", sanLoss: "0 / 1D8", attacks: "Golpe 55% (1D6+DX + maldição/doença)" },
    { category: "Horrores Tradicionais", name: "Vampiro", FOR: 125, CON: 100, TAM: 65, DES: 85, INT: 80, POD: 100, HP: 16, MP: 20, DX: "+1D4", Corpo: 1, MOV: "10", armor: "Regenera 3 PV/rodada (vulnerável a estaca/sol)", sanLoss: "0 / 1D8", attacks: "Mordida 70% (1D6 + dreno de 1D6 FOR); Garras 65% (1D6+DX)" },
    { category: "Horrores Tradicionais", name: "Zumbi", FOR: 75, CON: 75, TAM: 65, DES: 35, INT: 0, POD: 5, HP: 14, MP: 1, DX: "+1D4", Corpo: 1, MOV: "6", armor: "Ignora dor e choque (só morre a 0 PV)", sanLoss: "0 / 1D8", attacks: "Agarrar/Morder 40% (1D6+DX)" },

    // --- FERAS & MONTARIAS ---
    { category: "Feras", name: "Burro / Jumento [Velho Oeste]", FOR: 110, CON: 65, TAM: 80, DES: 35, INT: 15, POD: 50, HP: 14, MP: 10, DX: "+1D6", Corpo: 2, MOV: "9", armor: "Nenhuma", sanLoss: "Nenhuma", attacks: "Coice/Mordida 10% (1D6+DX)" },
    { category: "Feras", name: "Cão de Guarda / Lobo", FOR: 60, CON: 55, TAM: 40, DES: 70, INT: 20, POD: 50, HP: 9, MP: 10, DX: "0", Corpo: 0, MOV: "11", armor: "1 ponto (pelagem)", sanLoss: "Nenhuma", attacks: "Mordida 45% (1D6 + derrubar)" },
    { category: "Feras", name: "Cavalo de Montaria [Velho Oeste]", FOR: 140, CON: 65, TAM: 130, DES: 50, INT: 15, POD: 50, HP: 19, MP: 10, DX: "+2D6", Corpo: 3, MOV: "11", armor: "Nenhuma", sanLoss: "Nenhuma", attacks: "Coice/Mordida 25% (1D8+DX)" },
    { category: "Feras", name: "Crocodilo / Jacaré", FOR: 120, CON: 85, TAM: 110, DES: 45, INT: 10, POD: 40, HP: 19, MP: 8, DX: "+1D6", Corpo: 2, MOV: "6 / 9 nadando", armor: "4 pontos (couro escamoso)", sanLoss: "Nenhuma", attacks: "Mordida 55% (1D10+DX + giro mortal); Cauda 45% (1D8+DX)" },
    { category: "Feras", name: "Enxame de Ratos", FOR: 15, CON: 50, TAM: 25, DES: 75, INT: 15, POD: 35, HP: 8, MP: 7, DX: "-2", Corpo: -2, MOV: "9", armor: "Ataques pontuais causam 1 pt", sanLoss: "0 / 1D3", attacks: "Mordidas 60% (1D4 + doença)" },
    { category: "Feras", name: "Leão / Tigre", FOR: 130, CON: 75, TAM: 100, DES: 85, INT: 20, POD: 55, HP: 17, MP: 11, DX: "+2D6", Corpo: 3, MOV: "11", armor: "1 ponto", sanLoss: "Nenhuma", attacks: "2 Garras 60% (1D6+DX); Mordida 55% (1D10+DX)" },
    { category: "Feras", name: "Mula [Velho Oeste]", FOR: 140, CON: 65, TAM: 100, DES: 50, INT: 15, POD: 50, HP: 16, MP: 10, DX: "+2D6", Corpo: 3, MOV: "10", armor: "Nenhuma", sanLoss: "Nenhuma", attacks: "Coice/Mordida 20% (1D6+DX)" },
    { category: "Feras", name: "Serpente Venenosa", FOR: 15, CON: 35, TAM: 10, DES: 80, INT: 10, POD: 40, HP: 4, MP: 8, DX: "-2", Corpo: -2, MOV: "7", armor: "Nenhuma", sanLoss: "Nenhuma", attacks: "Mordida 50% (1D2 + veneno 2D6 CON)" },
    { category: "Feras", name: "Touro / Gado [Velho Oeste]", FOR: 190, CON: 80, TAM: 190, DES: 35, INT: 10, POD: 50, HP: 27, MP: 10, DX: "+4D6", Corpo: 5, MOV: "9", armor: "Nenhuma", sanLoss: "Nenhuma", attacks: "Chifrada 30% (1D10+DX); Pisoteio 75% (DX)" },
    { category: "Feras", name: "Tubarão Branco", FOR: 160, CON: 90, TAM: 165, DES: 70, INT: 10, POD: 45, HP: 25, MP: 9, DX: "+3D6", Corpo: 4, MOV: "12 nadando", armor: "2 pontos (pele áspera)", sanLoss: "0 / 1D3", attacks: "Mordida 65% (2D8+DX)" },
    { category: "Feras", name: "Urso Pardo", FOR: 165, CON: 85, TAM: 155, DES: 55, INT: 15, POD: 50, HP: 24, MP: 10, DX: "+3D6", Corpo: 4, MOV: "10", armor: "3 pontos (pelagem e gordura)", sanLoss: "Nenhuma", attacks: "2 Garras 55% (1D6+DX); Mordida 40% (1D10+DX)" }
  ],

  // Livro dos Mythos (Capítulos 9, 11, 12 e 13 + Pulp Cthulhu + Down Darker Trails)
  mythosBook: {
    magicRules: [
      {
        title: "Natureza da Magia & Poderes Psíquicos (Cap. 9 & 12)",
        items: [
          "Modo Padrão (7ª Edição): Não existem 'poderes psíquicos' inatos nas regras padrão (apenas a perícia incomum Hipnose e perícias como Ocultismo e Mythos de Cthulhu). Toda manipulação sobrenatural vem da Magia do Mythos.",
          "Modo Pulp Cthulhu: Libera o talento Poder Psíquico (Clarividência, Adivinhação, Mediunidade, Psicometria e Telecinese) e dispositivos de Ciência Estranha, além de conjuração acelerada (1D6 horas para aprender feitiço; teste Difícil de POD apenas na primeira conjuração).",
          "Pontos de Magia (PM): Máximo igual a POD ÷ 5. Regeneram à taxa de 1 PM por hora de repouso (ou 2 PM/hora para adeptos experientes). Se os PM chegarem a 0, o conjurador pode queimar Pontos de Vida (1 PV = 1 PM).",
          "Tornando-se Convicto: Ao usar um feitiço pela primeira vez, o investigador deve passar em um Teste de INT Difícil (ou POD Difícil no Pulp) para compreender a fórmula."
        ]
      },
      {
        title: "Estudando Tomos do Mythos (Cap. 11)",
        items: [
          "Leitura Inicial: Leva dias ou semanas (ou 1 noite de ~6 horas no Pulp Cthulhu) e exige teste na língua do manuscrito. Concede imediato ganho de Mythos de Cthulhu (CMI), perda de Sanidade e acesso à lista de feitiços contidos.",
          "Estudo Completo: Leva semanas ou meses (metade do tempo no Pulp Cthulhu) e exige testes de Língua. Concede o ganho total de Mythos de Cthulhu e permite tentar aprender os feitiços do tomo.",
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
      { name: "Escrituras de Ponape", lang: "Naacal / Inglês", sanLoss: "1D6 / 1D10", mythosGain: "+3% inicial / +8% completo", studyWeeks: "22 semanas", spells: "Contatar Abissais, Pai Dagon, Cthulhu; Respirar na Água; Onda Gigante." },
      { name: "A Herança do Reino (The Inheritance of the Kingdom) [Pulp]", lang: "Inglês (c. séc. XVIII)", sanLoss: "2D4", mythosGain: "+2% inicial / +4% completo", studyWeeks: "32 semanas", spells: "Vincular Inimigo, Garra de Nyogtha, Contatar Serviçal dos Deuses Exteriores, Parar Coração." }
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
      { name: "Lâmpada de Alhazred", origin: "Arábia Antiga", effect: "Quando acesa com óleo especial, suas sombras revelam cenas do passado remoto e verdades ocultas do Mythos." },
      { name: "Raio da Morte (Death Ray) [Ciência Estranha Pulp]", origin: "Invenção Experimental (Anos 1930)", effect: "Arma de duas mãos que dispara feixe de calor intenso (1D10+5 de dano, ignora armadura mundana; 1D8 disparos antes de recarregar)." },
      { name: "Balas do Símbolo Ancestral [Pulp]", origin: "Munição Consagrada", effect: "Munição gravada com o Símbolo Ancestral; causa +1D10+1 de dano adicional e fere servos do Mythos imunes a armas comuns." }
    ]
  },

  // Referência Rápida (7ª Edição + Pulp Cthulhu + Down Darker Trails)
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
        "Gastar Sorte (Opcional / Pulp): No Pulp Cthulhu, gaste Sorte 1 para 1 para alterar testes, 10 para evitar falha crítica/defeito, 20 para curar 1D6 PV ('É só um arranhão!') ou toda a Sorte (mín. 30) para evitar a morte certa."
      ]
    },
    {
      title: "Combate, Velho Oeste & Ação Pulp",
      bullets: [
        "Ordem de Ação: Ordem decrescente de DES (+50 se arma de fogo já sacada; talento Saque Rápido garante +50 mesmo no coldre).",
        "Corpo a Corpo: Teste Resistido (Atacante usa Lutar; Defensor escolhe Contra-atacar com Lutar ou Esquivar).",
        "Regras do Velho Oeste (DDT): 'Fanning' permite esvaziar revólver de ação simples com dado de penalidade (máx. 1 acerto sem talento Tiro Rápido); deixar 1 câmara vazia evita disparo acidental ao cair.",
        "Combate em Duas Mãos (Pulp/DDT): Atacar com duas armas aplica 1 dado de penalidade em todos os ataques e aumenta a margem de desastre."
      ]
    },
    {
      title: "Ferimentos & Cura (Padrão vs. Pulp)",
      bullets: [
        "Padrão (7ª Edição): PV = (CON+TAM)÷10. Lesão Grave ao perder ≥ ½ PV em 1 golpe. Primeiros Socorros cura 1 PV; Medicina cura +1D3 PV.",
        "Pulp Cthulhu: PV = (CON+TAM)÷5 (o dobro de vida!). Ignora regra de Lesão Grave; morre apenas se 1 golpe causar dano ≥ PV Máx. Cura natural de +2 PV/dia (+3 com Cura Rápida); Primeiros Socorros e Medicina curam +1D4 PV."
      ]
    },
    {
      title: "Sanidade & Insanidade (Cap. 8 & Pulp)",
      bullets: [
        "Teste de SAN: Jogue 1D100 ≤ SAN atual. Insanidade Temporária (≥ 5 SAN perdidos + falha em INT) dura 1D10 horas.",
        "Insanidade Indefinida: Perder ≥ ⅕ da SAN atual em 1 dia de jogo.",
        "Talentos Insanos (Pulp): Ao enlouquecer, o herói pode despertar um Talento Insano ou Perícia Aumentada pelos Mythos (usá-la estando são custa 1 SAN)."
      ]
    },
    {
      title: "Perseguições & Cavalos (Cap. 7 & DDT)",
      bullets: [
        "Velocidade: Cada ponto de MOV acima/abaixo do oponente concede ±1 Dado de Bônus/Penalidade no teste de CON inicial.",
        "Montarias (Down Darker Trails): Cavalos têm PV próprios (19 PV médio, MOV 11) e são tratados com teste combinado de Primeiros Socorros/Medicina + Cavalgar."
      ]
    }
  ]
};
```[cite: 13, 183, 228, 229, 230, 231]

