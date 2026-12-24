import type {
  CreatureDef,
  CreatureVisualId,
  ElementType,
  EnemyArchetype,
  RelicDef,
  RelicId,
  ResonanceComboDef,
  RoleType,
  SaveState,
  MobVariant, StageRule, StageDef,
} from './types';

export const ELEMENT_META: Record<
  ElementType,
  { label: string; icon: string; color: string; bg: string; dark: string }
> = {
  chama: { label: 'Chama', icon: '🔥', color: '#ef4444', bg: '#fee2e2', dark: '#991b1b' },
  mare: { label: 'Maré', icon: '❄️', color: '#06b6d4', bg: '#cffafe', dark: '#155e75' },
  brisa: { label: 'Brisa', icon: '🍃', color: '#10b981', bg: '#d1fae5', dark: '#065f46' },
  faisca: { label: 'Faísca', icon: '⚡', color: '#eab308', bg: '#fef9c3', dark: '#854d0e' },
  eter: { label: 'Éter', icon: '✦', color: '#f59e0b', bg: '#fef3c7', dark: '#92400e' },
};

export const ROLE_META: Record<RoleType, { label: string; badge: string }> = {
  bastiao: { label: 'Bastião', badge: '🛡️ Tanque' },
  cacador: { label: 'Caçador', badge: '⚔️ Atacante' },
  tecelao: { label: 'Tecelão', badge: '✨ Suporte' },
  guardiao: { label: 'Guardião', badge: '🌀 Portal' },
};

export const RELICS: Record<RelicId, RelicDef> = {
  ruby_solar: {
    id: 'ruby_solar',
    name: 'Rubi Solar',
    icon: '🔥',
    statLabel: '+25% Ataque',
    desc: 'Amplifica o ataque base e o dano de habilidades da criatura.',
    color: '#ef4444',
  },
  sapphire_prisma: {
    id: 'sapphire_prisma',
    name: 'Safira de Prisma',
    icon: '💧',
    statLabel: '+32% Prisma',
    desc: 'Carrega a barra de Prisma 32% mais rápido para disparar Elos.',
    color: '#0284c7',
  },
  emerald_vital: {
    id: 'emerald_vital',
    name: 'Esmeralda Vital',
    icon: '🌿',
    statLabel: '+30% Vida e Cura',
    desc: 'Aumenta a vida máxima em 30% e turbina escudos e curas.',
    color: '#10b981',
  },
  topaz_breaker: {
    id: 'topaz_breaker',
    name: 'Topázio Quebrador',
    icon: '⚡',
    statLabel: '+50% Quebra',
    desc: 'Causa +50% de dano contra Escudos de Chefes e Elites.',
    color: '#eab308',
  },
  amethyst_tactic: {
    id: 'amethyst_tactic',
    name: 'Ametista Tática',
    icon: '🔮',
    statLabel: '-28% Recarga',
    desc: 'Reduz em 28% o tempo de recarga da Técnica Ativa.',
    color: '#0ea5e9',
  },
  diamond_titan: {
    id: 'diamond_titan',
    name: 'Diamante do Elo',
    icon: '💎',
    statLabel: '+35% Dano Elo',
    desc: 'Aumenta em 35% o poder de Elos de Ressonância desta criatura.',
    color: '#f59e0b',
  },
};

export const RELIC_LIST: RelicDef[] = Object.values(RELICS);

export const CREATURES: Record<CreatureVisualId, CreatureDef> = {
  kitsune_sol: {
    id: 'kitsune_sol',
    name: 'Kitsune Sol',
    title: 'Raposa das Chamas Claras',
    element: 'chama',
    role: 'cacador',
    rarity: 3,
    hp: 640,
    atk: 78,
    range: 240,
    atkSpeed: 1.15,
    prismaGain: 17,
    skillName: 'Dança das Nove Brasas',
    battleShout: 'Queimem sob o brilho do sol claro!',
    summonQuote: 'Minhas caudas acenderam por você! Vamos iluminar cada fenda juntos!',
    lobbyQuote: 'Ei, Invocador! Minhas chamas estão prontas — bora quebrar uns escudos?',
    expression: 'cheerful',
    passiveName: 'Cauda Incandescente',
    passiveDesc: 'Disparos rápidos que aplicam queimadura contínua em alvos atingidos.',
    primaryColor: '#ff6b4a',
    secondaryColor: '#fff4e6',
    accentColor: '#fbbf24',
  },
  zephyra: {
    id: 'zephyra',
    name: 'Zephyra',
    title: 'Sílfide dos Ventos Altos',
    element: 'brisa',
    role: 'tecelao',
    rarity: 3,
    hp: 680,
    atk: 58,
    range: 260,
    atkSpeed: 1.05,
    prismaGain: 23,
    skillName: 'Sinfonia da Brisa Alta',
    battleShout: 'Deixem o vento carregar nosso elo!',
    summonQuote: 'Senti seu chamado nas nuvens! Deixa a velocidade da equipe comigo!',
    lobbyQuote: 'O céu está límpido hoje! Perfeito para encadear um Elo Tríplice!',
    expression: 'cheerful',
    passiveName: 'Corrente Ascendente',
    passiveDesc: 'Gera Prisma 30% mais rápido e acelera aliados próximos após um Elo.',
    primaryColor: '#10b981',
    secondaryColor: '#ecfdf5',
    accentColor: '#34d399',
  },
  glacius: {
    id: 'glacius',
    name: 'Glacius',
    title: 'Casco de Cristal Boreal',
    element: 'mare',
    role: 'bastiao',
    rarity: 3,
    hp: 1080,
    atk: 52,
    range: 145,
    atkSpeed: 0.85,
    prismaGain: 18,
    skillName: 'Égide do Glaciar',
    battleShout: 'Nenhum golpe atravessa o meu gelo!',
    summonQuote: 'Enquanto meu casco resistir, ninguém tocará nos nossos aliados.',
    lobbyQuote: 'Fique atrás do meu escudo. Eu seguro a linha de frente sem recuar.',
    expression: 'cool',
    passiveName: 'Muralha Glacial',
    passiveDesc: 'Inicia a batalha com escudo de gelo e reduz dano sofrido em 25%.',
    primaryColor: '#06b6d4',
    secondaryColor: '#e0f2fe',
    accentColor: '#38bdf8',
  },
  voltlynx: {
    id: 'voltlynx',
    name: 'Voltlynx',
    title: 'Lince do Relâmpago Áureo',
    element: 'faisca',
    role: 'cacador',
    rarity: 4,
    hp: 740,
    atk: 98,
    range: 220,
    atkSpeed: 1.28,
    prismaGain: 19,
    skillName: 'Presas do Relâmpago',
    battleShout: 'Rápido demais para os seus olhos!',
    summonQuote: 'Tsc, chegou atrasado? Relaxa — eu termino a luta num piscar de olhos!',
    lobbyQuote: 'Quer ver velocidade de verdade? Conecta meu Prisma num Elo!',
    expression: 'cool',
    passiveName: 'Salto Voltaico',
    passiveDesc: 'Alta cadência elétrica; amplifica em +25% o dano final de Elos.',
    primaryColor: '#f59e0b',
    secondaryColor: '#fefce8',
    accentColor: '#38bdf8',
  },
  aurelion: {
    id: 'aurelion',
    name: 'Aurelion',
    title: 'Dragão do Alvorecer',
    element: 'eter',
    role: 'guardiao',
    rarity: 4,
    hp: 2000,
    atk: 165,
    range: 250,
    atkSpeed: 1.1,
    prismaGain: 0,
    skillName: 'Decreto da Aurora',
    battleShout: 'Contemplem o despertar do Alvorecer!',
    summonQuote: 'Do portal dourado eu respondo ao seu pacto. Erga-se, Invocador!',
    lobbyQuote: 'Acumule três Elos e abra o Portal — minhas asas protegerão todos.',
    expression: 'imperial',
    passiveName: 'Alvorada Prismática',
    passiveDesc: 'Ao surgir do Portal, explode em luz dourada e concede escudo a todo o time.',
    primaryColor: '#f59e0b',
    secondaryColor: '#fffbeb',
    accentColor: '#38bdf8',
  },
  ignis_rex: {
    id: 'ignis_rex',
    name: 'Ignis Rex',
    title: 'Fênix Imperial da Coroa',
    element: 'chama',
    role: 'cacador',
    rarity: 5,
    hp: 860,
    atk: 132,
    range: 255,
    atkSpeed: 1.18,
    prismaGain: 20,
    skillName: 'Chama da Coroa Imperial',
    battleShout: 'Ajoelhem-se diante do fogo eterno!',
    summonQuote: 'Cinzas renascem em glória! Eu sou Ignis Rex — mostre-me um rival digno!',
    lobbyQuote: 'Um imperador não teme a Torre do Eco. Vamos reduzir tudo a brasa!',
    expression: 'imperial',
    passiveName: 'Coroa Solar',
    passiveDesc: 'Ataques perfuram inimigos em linha e causam explosões solares em Elos.',
    primaryColor: '#dc2626',
    secondaryColor: '#fef3c7',
    accentColor: '#f97316',
  },
  tsukimi: {
    id: 'tsukimi',
    name: 'Tsukimi',
    title: 'Espírito Lunar de Safira',
    element: 'mare',
    role: 'tecelao',
    rarity: 5,
    hp: 910,
    atk: 96,
    range: 270,
    atkSpeed: 1.1,
    prismaGain: 25,
    skillName: 'Maré da Lua Cheia',
    battleShout: 'Que o luar sereno sele o destino!',
    summonQuote: 'Sob o reflexo da lua de safira, nossos caminhos enfim se cruzam.',
    lobbyQuote: 'Respire fundo... enquanto o luar brilhar, nossa equipe jamais cairá.',
    expression: 'serene',
    passiveName: 'Maré Serena',
    passiveDesc: 'Cada Elo envolvendo Tsukimi cura o time inteiro e congela inimigos.',
    primaryColor: '#0284c7',
    secondaryColor: '#f0f9ff',
    accentColor: '#67e8f9',
  },
  raijin_kiba: {
    id: 'raijin_kiba',
    name: 'Raijin Kiba',
    title: 'Lobo-Trovão Guardião',
    element: 'faisca',
    role: 'bastiao',
    rarity: 5,
    hp: 1380,
    atk: 92,
    range: 160,
    atkSpeed: 1.0,
    prismaGain: 21,
    skillName: 'Égide dos Seis Tambores',
    battleShout: 'O trovão julgará quem ousar avançar!',
    summonQuote: 'Os seis tambores ressoaram! Minha honra e meu escudo pertencem a este time.',
    lobbyQuote: 'Os chefes rugem... mas o trovão responde mais alto. Vamos à batalha!',
    expression: 'imperial',
    passiveName: 'Armadura de Trovão',
    passiveDesc: 'Tanque lendário que cria escudo elétrico e contra-ataca com raios.',
    primaryColor: '#eab308',
    secondaryColor: '#1e3a5f',
    accentColor: '#fde047',
  },
  sylphina: {
    id: 'sylphina',
    name: 'Sylphina',
    title: 'Valquíria da Tempestade Viva',
    element: 'brisa',
    role: 'guardiao',
    rarity: 5,
    hp: 2400,
    atk: 195,
    range: 260,
    atkSpeed: 1.35,
    prismaGain: 0,
    skillName: 'Pétalas do Ciclone Real',
    battleShout: 'Tempestade celestial, atenda ao meu chamado!',
    summonQuote: 'Das alturas infinitas eu desço! Nenhum céu nos impedirá de vencer!',
    lobbyQuote: 'Chame-me pelo Portal e eu varrerei toda a arena com o ciclone!',
    expression: 'serene',
    passiveName: 'Ciclone Celestial',
    passiveDesc: 'Puxa todos os inimigos para o centro do portal e recarrega +40% Prisma dos aliados.',
    primaryColor: '#059669',
    secondaryColor: '#ecfdf5',
    accentColor: '#a3e635',
  },
  pyropup: {
    id: 'pyropup',
    name: 'PyroPup',
    title: 'Filhote da Forja',
    element: 'chama',
    role: 'bastiao',
    rarity: 3,
    hp: 1020,
    atk: 60,
    range: 140,
    atkSpeed: 0.9,
    prismaGain: 18,
    skillName: 'Latido da Forja Ardente',
    battleShout: 'Au! Ninguém mexe com os meus amigos!',
    summonQuote: 'Auu! Eu sou pequeno, mas minha pelagem de brasa aguenta tudo!',
    lobbyQuote: 'Bora treinar, Invocador! Se me der uma Relíquia eu fico ainda mais forte!',
    expression: 'cheerful',
    passiveName: 'Pelagem de Brasa',
    passiveDesc: 'Absorve golpes frontais e aquece aliados próximos com bônus de ataque.',
    primaryColor: '#ea580c',
    secondaryColor: '#ffedd5',
    accentColor: '#facc15',
  },
  coralli: {
    id: 'coralli',
    name: 'Coralli',
    title: 'Guardiã dos Recifes',
    element: 'mare',
    role: 'cacador',
    rarity: 4,
    hp: 760,
    atk: 94,
    range: 250,
    atkSpeed: 1.12,
    prismaGain: 19,
    skillName: 'Coroa dos Recifes',
    battleShout: 'A correnteza não perdoa hesitação!',
    summonQuote: 'Os mares cantaram seu nome. Minha maré atravessa qualquer barreira!',
    lobbyQuote: 'Mira firme e água gelada! Meus disparos atravessam a onda inteira.',
    expression: 'cool',
    passiveName: 'Maré Perfurante',
    passiveDesc: 'Jatos de água que atravessam múltiplos inimigos.',
    primaryColor: '#0ea5e9',
    secondaryColor: '#fff1f2',
    accentColor: '#fb7185',
  },
  lumina: {
    id: 'lumina',
    name: 'Lumina',
    title: 'Oráculo de Prisma',
    element: 'eter',
    role: 'tecelao',
    rarity: 4,
    hp: 790,
    atk: 76,
    range: 265,
    atkSpeed: 1.05,
    prismaGain: 26,
    skillName: 'Astrolábio das Estrelas',
    battleShout: 'As estrelas alinham nossa vitória!',
    summonQuote: 'As constelações previram nosso encontro. Deixe-me guiar seu Prisma!',
    lobbyQuote: 'Sinto uma energia dourada no Portal hoje... que tal testar sua sorte?',
    expression: 'serene',
    passiveName: 'Faro Estelar',
    passiveDesc: 'Cura o aliado mais ferido a cada 4 ataques e turbina combos de Éter.',
    primaryColor: '#f59e0b',
    secondaryColor: '#fef9c3',
    accentColor: '#38bdf8',
  },
};

export const CREATURE_LIST: CreatureDef[] = Object.values(CREATURES);

export function getLevelUpCost(currentLevel: number): number {
  return Math.round(70 + (currentLevel - 1) * 45);
}

export function getCreatureStats(id: CreatureVisualId, stars: number, level: number, relicId?: string) {
  const def = CREATURES[id];
  const levelMult = 1 + (Math.max(1, level) - 1) * 0.085;
  const starMult = 1 + Math.max(0, stars) * 0.12;
  const hpRelic = relicId === 'emerald_vital' ? 1.3 : 1.0;
  const atkRelic = relicId === 'ruby_solar' ? 1.25 : 1.0;
  return {
    hp: Math.round(def.hp * levelMult * starMult * hpRelic),
    atk: Math.round(def.atk * levelMult * starMult * atkRelic),
  };
}

export const RESONANCE_COMBOS: ResonanceComboDef[] = [
  {
    id: 'chama_brisa',
    first: 'chama',
    second: 'brisa',
    name: 'Turbilhão Solar',
    shortDesc: 'Tornado flamejante que puxa inimigos e explode!',
    effect: 'vortex_blast',
    powerMult: 6.8,
    colorA: '#ef4444',
    colorB: '#10b981',
  },
  {
    id: 'brisa_chama',
    first: 'brisa',
    second: 'chama',
    name: 'Chuva de Brasas',
    shortDesc: 'Dispara 10 rajadas flamejantes em leque pela arena!',
    effect: 'ember_fan',
    powerMult: 6.4,
    colorA: '#10b981',
    colorB: '#f97316',
  },
  {
    id: 'chama_mare',
    first: 'chama',
    second: 'mare',
    name: 'Impacto Vaporizante',
    shortDesc: 'Explosão de vapor escaldante que quebra armadura!',
    effect: 'steam_burst',
    powerMult: 7.2,
    colorA: '#ef4444',
    colorB: '#06b6d4',
  },
  {
    id: 'mare_chama',
    first: 'mare',
    second: 'chama',
    name: 'Choque Térmico',
    shortDesc: 'Pilares de gelo congelam e estilhaçam com fogo!',
    effect: 'frost_nova',
    powerMult: 6.7,
    colorA: '#06b6d4',
    colorB: '#ef4444',
  },
  {
    id: 'chama_faisca',
    first: 'chama',
    second: 'faisca',
    name: 'Sobrecarga Plasma',
    shortDesc: 'Meteoro de plasma cai do céu com dano massivo!',
    effect: 'solar_meteor',
    powerMult: 7.6,
    colorA: '#ef4444',
    colorB: '#eab308',
  },
  {
    id: 'faisca_chama',
    first: 'faisca',
    second: 'chama',
    name: 'Investida Fulminante',
    shortDesc: 'Raios incandescentes em cadeia com queimadura!',
    effect: 'thunder_dash',
    powerMult: 7.3,
    colorA: '#eab308',
    colorB: '#ef4444',
  },
  {
    id: 'mare_faisca',
    first: 'mare',
    second: 'faisca',
    name: 'Prisão Supercondutora',
    shortDesc: 'Congela inimigos e salta relâmpagos em cadeia!',
    effect: 'superconduct_chain',
    powerMult: 7,
    colorA: '#06b6d4',
    colorB: '#eab308',
  },
  {
    id: 'faisca_mare',
    first: 'faisca',
    second: 'mare',
    name: 'Tempestade Boreal',
    shortDesc: 'Ondas eletrificadas que desaceleram e quebram escudos!',
    effect: 'superconduct_chain',
    powerMult: 6.9,
    colorA: '#eab308',
    colorB: '#06b6d4',
  },
  {
    id: 'mare_brisa',
    first: 'mare',
    second: 'brisa',
    name: 'Nevasca Restauradora',
    shortDesc: 'Cura o time inteiro enquanto congela inimigos!',
    effect: 'gale_heal',
    powerMult: 5.7,
    colorA: '#06b6d4',
    colorB: '#10b981',
  },
  {
    id: 'brisa_mare',
    first: 'brisa',
    second: 'mare',
    name: 'Vórtice Glacial',
    shortDesc: 'Agrupa inimigos e dispara estilhaços congelantes!',
    effect: 'frost_nova',
    powerMult: 6.4,
    colorA: '#10b981',
    colorB: '#06b6d4',
  },
  {
    id: 'brisa_faisca',
    first: 'brisa',
    second: 'faisca',
    name: 'Tufão Relâmpago',
    shortDesc: 'Tornado elétrico que puxa inimigos e eletrocuta!',
    effect: 'storm_vortex',
    powerMult: 6.9,
    colorA: '#10b981',
    colorB: '#eab308',
  },
  {
    id: 'faisca_brisa',
    first: 'faisca',
    second: 'brisa',
    name: 'Vento Supersônico',
    shortDesc: 'Acelera o time todo e dispara raios em cadeia!',
    effect: 'thunder_dash',
    powerMult: 6.6,
    colorA: '#eab308',
    colorB: '#10b981',
  },
  {
    id: 'eter_any',
    first: 'eter',
    second: 'eter',
    name: 'Égide Estelar',
    shortDesc: 'Escudo prismático + cura + pilar celestial em área!',
    effect: 'radiant_aegis',
    powerMult: 6.8,
    colorA: '#f59e0b',
    colorB: '#38bdf8',
  },
];

export function resolveCombo(elements: ElementType[]): ResonanceComboDef {
  if (elements.length >= 3) {
    const cA = ELEMENT_META[elements[0]].color;
    const cB = ELEMENT_META[elements[elements.length - 1]].color;
    return {
      id: `tri_${elements.join('_')}`,
      first: elements[0],
      second: elements[elements.length - 1],
      name: 'RESSONÂNCIA TRÍPLICE',
      shortDesc: 'Constelação Suprema! Meteoro + cura + quebra massiva!',
      effect: 'prism_judgment',
      powerMult: 10.7,
      colorA: cA,
      colorB: cB,
    };
  }

  const [a, b] = elements;
  const exact = RESONANCE_COMBOS.find((c) => c.first === a && c.second === b);
  if (exact) return exact;

  if (a === 'eter' || b === 'eter') {
    const other = a === 'eter' ? b : a;
    return {
      id: `${a}_${b}`,
      first: a,
      second: b,
      name: a === 'eter' ? 'Égide Prismática' : 'Eclipse Dourado',
      shortDesc:
        a === 'eter'
          ? 'Concede escudo luminoso ao time e dispara feixe estelar!'
          : 'Drena armadura dos inimigos e cura toda a equipe!',
      effect: a === 'eter' ? 'radiant_aegis' : 'eclipse_drain',
      powerMult: 7.2,
      colorA: ELEMENT_META[a].color,
      colorB: ELEMENT_META[other].color,
    };
  }

  const meta = ELEMENT_META[a];
  const effectMap: Record<ElementType, ResonanceComboDef['effect']> = {
    chama: 'solar_meteor',
    mare: 'frost_nova',
    brisa: 'gale_heal',
    faisca: 'superconduct_chain',
    eter: 'radiant_aegis',
  };
  return {
    id: `${a}_${a}`,
    first: a,
    second: a,
    name: `Fúria de ${meta.label}`,
    shortDesc: `Amplificação pura de ${meta.label} com impacto concentrado!`,
    effect: effectMap[a],
    powerMult: 6.8,
    colorA: meta.color,
    colorB: '#fbbf24',
  };
}

export const MOB_VARIANTS: Record<
  MobVariant,
  { name: string; desc: string; color: string; size: number; hp: number; atk: number; speed: number; attackRate: number; breakShield: number }
> = {
  veloz: { name: 'Veloz', desc: 'Corre e ataca mais rápido, mas aguenta menos.', color: '#22d3ee', size: 0.9, hp: 0.8, atk: 0.9, speed: 1.6, attackRate: 1.45, breakShield: 0 },
  blindado: { name: 'Blindado', desc: 'Tem escudo. Quebre com técnicas e elos.', color: '#94a3b8', size: 1.05, hp: 1, atk: 1, speed: 0.85, attackRate: 1, breakShield: 420 },
  explosivo: { name: 'Explosivo', desc: 'Ao cair, marca o chão e explode. Saia do círculo!', color: '#fb7185', size: 1, hp: 0.9, atk: 1, speed: 1.1, attackRate: 1, breakShield: 0 },
  gigante: { name: 'Gigante', desc: 'Muita vida e golpe pesado, porém lento.', color: '#c084fc', size: 1.35, hp: 1.9, atk: 1.35, speed: 0.7, attackRate: 0.8, breakShield: 0 },
};

export const STAGES: StageDef[] = [
  {
    id: 1,
    name: 'Planície de Brisa',
    subtitle: 'Fenda 1-1 · 5 Ondas · Tático',
    theme: 'meadow',
    difficulty: 1,
    rewardFirst: 640,
    rewardRepeat: 180,
    essenceReward: 220,
    bossName: 'Golem de Musgo',
    tip: 'Quebre o escudo azul com Técnicas e Elos: isso interrompe o golpe do chefe!',
    statScale: 0.9,
    atkScale: 2.4,
    miniBoss: 'Alfa da Matilha',
    waves: [
      [{ archetype: 'slime_moss', count: 3 }],
      [
        { archetype: 'slime_moss', count: 2 },
        { archetype: 'wolf_ember', count: 2 },
      ],
      [
        { archetype: 'wolf_ember', count: 3 },
        { archetype: 'slime_moss', count: 2 },
      ],
      [
        { archetype: 'crab_frost', count: 2 },
        { archetype: 'wolf_ember', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'golem_moss', count: 1, isBoss: true },
        { archetype: 'slime_moss', count: 2 },
      ],
    ],
  },
  {
    id: 2,
    name: 'Lago de Cristal',
    subtitle: 'Fenda 1-2 · 5 Ondas · Arconte & Gelo',
    theme: 'crystal',
    difficulty: 2,
    rewardFirst: 800,
    rewardRepeat: 240,
    essenceReward: 320,
    bossName: 'Arconte de Cristal',
    tip: 'Destrua os Cristais Curativos invocados pelo Arconte antes que ele regenere vida!',
    statScale: 1.4,
    atkScale: 3.6,
    miniBoss: 'Carapaça Antiga',
    waves: [
      [
        { archetype: 'crab_frost', count: 2 },
        { archetype: 'wisp_storm', count: 2 },
      ],
      [
        { archetype: 'wolf_ember', count: 2 },
        { archetype: 'wisp_storm', count: 3 },
      ],
      [
        { archetype: 'crab_frost', count: 3 },
        { archetype: 'wolf_ember', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 2, variant: 'gigante' },
        { archetype: 'crab_frost', count: 2 },
      ],
      [
        { archetype: 'boss_crystal_archon', count: 1, isBoss: true },
        { archetype: 'wisp_storm', count: 2 },
      ],
    ],
  },
  {
    id: 3,
    name: 'Altar do Dragão Solar',
    subtitle: 'Fenda 1-3 · 5 Ondas · Chefe Supremo',
    theme: 'altar',
    difficulty: 3,
    rewardFirst: 1200,
    rewardRepeat: 360,
    essenceReward: 480,
    bossName: 'Drakon Solar',
    tip: 'Guarde um Elo para quando o peito do Drakon acender: quebrar o escudo corta o golpe!',
    statScale: 1.9,
    atkScale: 4.4,
    miniBoss: 'Guarda do Altar',
    waves: [
      [
        { archetype: 'drake_ash', count: 2 },
        { archetype: 'wolf_ember', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 2 },
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
        { archetype: 'wisp_storm', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 3 },
        { archetype: 'wolf_ember', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 3, variant: 'gigante' },
        { archetype: 'crab_frost', count: 2 },
        { archetype: 'wisp_storm', count: 1, variant: 'veloz' },
      ],
      [
        { archetype: 'boss_solar_dragon', count: 1, isBoss: true },
        { archetype: 'drake_ash', count: 2 },
      ],
    ],
  },
  {
    id: 4,
    name: 'Nascente Gelada',
    subtitle: 'Fenda 2-1 · 5 Ondas · Gelo',
    theme: 'meadow',
    difficulty: 2,
    rewardFirst: 800,
    rewardRepeat: 240,
    essenceReward: 480,
    bossName: 'Serpente Glacial',
    tip: 'As técnicas demoram mais aqui. Ligue aliados sempre que o Prisma encher!',
    rule: {
      name: 'Frio Cortante',
      desc: 'Prisma enche 30% mais rápido. Técnicas recarregam 20% mais devagar.',
      prismaMult: 1.3,
      skillRechargeMult: 0.8,
    },
    statScale: 2.6,
    atkScale: 6,
    miniBoss: 'Pinça Boreal',
    waves: [
      [
        { archetype: 'crab_frost', count: 2 },
        { archetype: 'slime_moss', count: 2, variant: 'blindado' },
      ],
      [
        { archetype: 'crab_frost', count: 2 },
        { archetype: 'wolf_ember', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'crab_frost', count: 3 },
        { archetype: 'slime_moss', count: 2 },
      ],
      [
        { archetype: 'wisp_storm', count: 2 },
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
      ],
      [
        { archetype: 'serpent_frost', count: 1, isBoss: true },
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
      ],
    ],
  },
  {
    id: 5,
    name: 'Gruta das Gêmeas',
    subtitle: 'Fenda 2-2 · 5 Ondas · Dois Chefes',
    theme: 'crystal',
    difficulty: 2,
    rewardFirst: 1000,
    rewardRepeat: 300,
    essenceReward: 560,
    bossName: 'Serpentes Gêmeas',
    tip: 'Quebre o escudo de uma serpente por vez e guarde o Guardião para as duas juntas!',
    rule: {
      name: 'Teto Instável',
      desc: 'Gelo cai de tempos em tempos. Saia do círculo e ganhe Prisma na esquiva.',
      hazard: { every: 8, radius: 58, warning: 1.7, damage: 260, color: '#06b6d4' },
    },
    statScale: 2.5,
    atkScale: 6,
    miniBoss: 'Escavador da Gruta',
    waves: [
      [
        { archetype: 'crab_frost', count: 3, variant: 'explosivo' },
      ],
      [
        { archetype: 'wisp_storm', count: 3, variant: 'veloz' },
        { archetype: 'crab_frost', count: 1 },
      ],
      [
        { archetype: 'slime_moss', count: 2 },
        { archetype: 'crab_frost', count: 2 },
        { archetype: 'drake_ash', count: 1, variant: 'gigante' },
      ],
      [
        { archetype: 'wisp_storm', count: 2 },
        { archetype: 'crab_frost', count: 2, variant: 'explosivo' },
      ],
      [
        { archetype: 'serpent_frost', count: 2, isBoss: true },
      ],
    ],
  },
  {
    id: 6,
    name: 'Olho da Tempestade',
    subtitle: 'Fenda 2-3 · 5 Ondas · Chefe Supremo',
    theme: 'crystal',
    difficulty: 3,
    rewardFirst: 1200,
    rewardRepeat: 360,
    essenceReward: 640,
    bossName: 'Soberano da Tempestade',
    tip: 'Os raios caem mais rápido que o gelo. Esquive no limite para contra-atacar!',
    rule: {
      name: 'Céu Carregado',
      desc: 'Raios caem com frequência. Prisma enche 20% mais rápido.',
      prismaMult: 1.2,
      hazard: { every: 6.5, radius: 52, warning: 1.45, damage: 240, color: '#eab308' },
    },
    statScale: 3.2,
    atkScale: 5.8,
    miniBoss: 'Asa do Trovão',
    waves: [
      [
        { archetype: 'wisp_storm', count: 4, variant: 'veloz' },
      ],
      [
        { archetype: 'wisp_storm', count: 2 },
        { archetype: 'wolf_ember', count: 2, variant: 'explosivo' },
      ],
      [
        { archetype: 'wisp_storm', count: 3 },
        { archetype: 'drake_ash', count: 2 },
      ],
      [
        { archetype: 'wisp_storm', count: 3, variant: 'veloz' },
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
      ],
      [
        { archetype: 'boss_storm_sovereign', count: 1, isBoss: true },
        { archetype: 'wisp_storm', count: 2, variant: 'explosivo' },
      ],
    ],
  },
  {
    id: 7,
    name: 'Eco da Planície',
    subtitle: 'Fenda 3-1 · 5 Ondas · Eco',
    theme: 'meadow',
    difficulty: 2,
    rewardFirst: 1000,
    rewardRepeat: 300,
    essenceReward: 640,
    bossName: 'Eco do Golem',
    tip: 'Os orbes aparecem o tempo todo. Mova o time para buscar todos!',
    rule: {
      name: 'Lembranças Soltas',
      desc: 'Orbes aparecem duas vezes mais. Inimigos são 20% mais rápidos.',
      orbRateMult: 2,
      enemySpeedMult: 1.2,
    },
    statScale: 3.7,
    atkScale: 7.5,
    miniBoss: 'Alfa Esquecido',
    waves: [
      [
        { archetype: 'slime_moss', count: 4, variant: 'gigante' },
      ],
      [
        { archetype: 'wolf_ember', count: 3, variant: 'veloz' },
        { archetype: 'slime_moss', count: 2 },
      ],
      [
        { archetype: 'wolf_ember', count: 4 },
      ],
      [
        { archetype: 'drake_ash', count: 2 },
        { archetype: 'slime_moss', count: 3, variant: 'explosivo' },
      ],
      [
        { archetype: 'golem_moss', count: 1, isBoss: true, name: 'Eco do Golem' },
        { archetype: 'wolf_ember', count: 2, variant: 'veloz' },
      ],
    ],
  },
  {
    id: 8,
    name: 'Eco do Lago',
    subtitle: 'Fenda 3-2 · 5 Ondas · Eco',
    theme: 'crystal',
    difficulty: 3,
    rewardFirst: 1100,
    rewardRepeat: 330,
    essenceReward: 720,
    bossName: 'Eco do Arconte',
    tip: 'Destrua o Cristal Curativo primeiro. As técnicas voltam bem mais rápido aqui!',
    rule: {
      name: 'Reflexo Duplo',
      desc: 'Técnicas recarregam 35% mais rápido. Prisma enche 15% mais devagar.',
      skillRechargeMult: 1.35,
      prismaMult: 0.85,
    },
    statScale: 4,
    atkScale: 7,
    miniBoss: 'Reflexo da Carapaça',
    waves: [
      [
        { archetype: 'crab_frost', count: 3, variant: 'blindado' },
        { archetype: 'wisp_storm', count: 1 },
      ],
      [
        { archetype: 'wisp_storm', count: 4, variant: 'explosivo' },
      ],
      [
        { archetype: 'crab_frost', count: 3 },
        { archetype: 'drake_ash', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 2, variant: 'gigante' },
        { archetype: 'wisp_storm', count: 3 },
      ],
      [
        { archetype: 'boss_crystal_archon', count: 1, isBoss: true, name: 'Eco do Arconte' },
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
      ],
    ],
  },
  {
    id: 9,
    name: 'A Noite Partida',
    subtitle: 'Fenda 3-3 · 5 Ondas · Chefe Supremo',
    theme: 'altar',
    difficulty: 3,
    rewardFirst: 1400,
    rewardRepeat: 360,
    essenceReward: 800,
    bossName: 'Eco de Drakon',
    tip: 'Tudo o que você aprendeu vale aqui: esquive, ligue aliados e chame o Guardião na quebra do escudo!',
    rule: {
      name: 'O Prisma se Parte',
      desc: 'Estilhaços caem do céu. Prisma enche 30% mais rápido.',
      prismaMult: 1.3,
      hazard: { every: 7, radius: 56, warning: 1.5, damage: 340, color: '#a855f7' },
    },
    statScale: 4.6,
    atkScale: 7.2,
    miniBoss: 'Última Guarda',
    waves: [
      [
        { archetype: 'drake_ash', count: 3, variant: 'blindado' },
      ],
      [
        { archetype: 'drake_ash', count: 2, variant: 'gigante' },
        { archetype: 'wisp_storm', count: 3, variant: 'veloz' },
      ],
      [
        { archetype: 'drake_ash', count: 3 },
        { archetype: 'crab_frost', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 3, variant: 'explosivo' },
        { archetype: 'wisp_storm', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'boss_solar_dragon', count: 1, isBoss: true, name: 'Eco de Drakon' },
        { archetype: 'drake_ash', count: 2, variant: 'blindado' },
      ],
    ],
  },
];

/** O save aceita IDs de fase de 1 a 20 (sanitizeSaveData e firestore.rules). */
/** Regras da Torre: giram a cada andar a partir do 3. Os andares múltiplos de 5 são especiais. */
const TOWER_RULES: StageRule[] = STAGES.flatMap((s) => (s.rule ? [s.rule] : []));

export const CHAPTERS: { id: number; name: string; stageIds: number[] }[] = [
  { id: 1, name: 'A Luz Partida', stageIds: [1, 2, 3] },
  { id: 2, name: 'O Sétimo Tambor', stageIds: [4, 5, 6] },
  { id: 3, name: 'A Voz na Torre', stageIds: [7, 8, 9] },
];

/** Uma fase abre quando a anterior foi vencida. Fases já vencidas continuam abertas. */
export function isStageUnlocked(clearedStages: number[], stageId: number): boolean {
  return stageId === 1 || clearedStages.includes(stageId) || clearedStages.includes(stageId - 1);
}

const TOWER_BOSS_ROTATION: { archetype: EnemyArchetype; name: string; theme: 'meadow' | 'crystal' | 'altar'; guards: EnemyArchetype }[] = [
  { archetype: 'boss_storm_sovereign', name: 'Soberano da Tempestade', theme: 'crystal', guards: 'wisp_storm' },
  { archetype: 'boss_crystal_archon', name: 'Arconte de Cristal', theme: 'crystal', guards: 'crab_frost' },
  { archetype: 'serpent_frost', name: 'Serpente Glacial', theme: 'meadow', guards: 'wolf_ember' },
  { archetype: 'boss_solar_dragon', name: 'Drakon Solar', theme: 'altar', guards: 'drake_ash' },
  { archetype: 'golem_moss', name: 'Golem Ancestral', theme: 'meadow', guards: 'slime_moss' },
];

/**
 * Generates an escalating infinite Tower of Echoes floor with rotating 3D bosses and guaranteed Relic drops!
 */
export function createTowerStage(floor: number): StageDef {
  const safeFloor = Math.max(1, Math.min(999, Math.floor(floor)));
  const special = safeFloor % 5 === 0;
  // Os especiais têm rotação própria: com cinco chefes, a comum cairia sempre no mesmo.
  const rot = TOWER_BOSS_ROTATION[(special ? safeFloor / 5 - 1 : safeFloor - 1) % TOWER_BOSS_ROTATION.length];
  // O andar logo depois do especial é um pouco mais leve, de propósito.
  const statScale = (1.8 + (safeFloor - 1) * 0.36) * (special ? 1.15 : 1);
  const rule = safeFloor < 3 ? undefined : TOWER_RULES[(special ? safeFloor / 5 - 1 : safeFloor) % TOWER_RULES.length];
  const variants: MobVariant[] = ['veloz', 'blindado', 'explosivo', 'gigante'];
  const variant = safeFloor < 2 ? undefined : variants[safeFloor % variants.length];
  const second = safeFloor < 6 ? undefined : variants[(safeFloor + 1 + Math.floor(safeFloor / 4)) % variants.length];
  return {
    id: 100 + safeFloor,
    name: `Torre do Eco · Andar ${safeFloor}`,
    subtitle: `${special ? 'Andar Especial' : 'Subida de Andares'} · Chefe: ${rot.name}`,
    theme: rot.theme,
    difficulty: safeFloor >= 5 ? 3 : safeFloor >= 3 ? 2 : 1,
    rewardFirst: 240 + safeFloor * 55,
    rewardRepeat: 240 + safeFloor * 55,
    essenceReward: 200 + safeFloor * 75,
    bossName: rot.name,
    tip: 'Cada andar da Torre concede Essência e 1 Relíquia garantida para fortalecer seu time!',
    isTower: true,
    towerFloor: safeFloor,
    statScale,
    atkScale: statScale * 1.75 + 1,
    rule,
    waves: [
      [
        { archetype: rot.guards, count: 3 },
        { archetype: 'slime_moss', count: 1, variant: second },
      ],
      [
        { archetype: rot.guards, count: 2, variant },
        { archetype: 'drake_ash', count: 2, variant: second },
      ],
      [
        { archetype: 'crab_frost', count: 2, variant },
        { archetype: rot.guards, count: 2 },
      ],
      [
        { archetype: rot.archetype, count: 1, isBoss: true },
        { archetype: rot.guards, count: 2, variant: special ? variant : undefined },
      ],
    ],
  };
}

export function rollRandomRelic(): RelicDef {
  return RELIC_LIST[Math.floor(Math.random() * RELIC_LIST.length)];
}

export const DEFAULT_SAVE: SaveState = {
  crystals: 2400,
  essence: 320,
  towerBestFloor: 0,
  pityEpic: 0,
  pityLegend: 0,
  totalSummons: 0,
  owned: {
    kitsune_sol: { id: 'kitsune_sol', stars: 0, level: 1 },
    zephyra: { id: 'zephyra', stars: 0, level: 1 },
    glacius: { id: 'glacius', stars: 0, level: 1 },
    voltlynx: { id: 'voltlynx', stars: 0, level: 1 },
    aurelion: { id: 'aurelion', stars: 0, level: 1 },
  },
  relics: {
    ruby_solar: 1,
    sapphire_prisma: 1,
  },
  equippedRelics: {},
  squad: ['kitsune_sol', 'zephyra', 'glacius', 'voltlynx'],
  guardian: 'aurelion',
  clearedStages: [],
  discoveredCombos: [],
  muted: false,
};

export function createDefaultSave(): SaveState {
  return structuredClone(DEFAULT_SAVE);
}

function wholeNumber(raw: unknown, fallback: number, max: number): number {
  const n = Math.floor(Number(raw ?? fallback));
  return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : fallback;
}

export function sanitizeSaveData(raw: unknown): SaveState {
  const base = createDefaultSave();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;

  const validIds = new Set(Object.keys(CREATURES));
  const validRelicIds = new Set(Object.keys(RELICS));

  const owned: SaveState['owned'] = { ...base.owned };
  if (r.owned && typeof r.owned === 'object') {
    for (const [k, v] of Object.entries(r.owned as Record<string, unknown>)) {
      if (!validIds.has(k) || !v || typeof v !== 'object') continue;
      const entry = v as Record<string, unknown>;
      owned[k] = {
        id: k as CreatureVisualId,
        stars: Math.max(0, Math.min(5, Math.floor(Number(entry.stars) || 0))),
        level: Math.max(1, Math.min(30, Math.floor(Number(entry.level) || 1))),
      };
    }
  }

  const relics: Record<string, number> = { ...base.relics };
  if (r.relics && typeof r.relics === 'object') {
    for (const [k, v] of Object.entries(r.relics as Record<string, unknown>)) {
      if (!validRelicIds.has(k)) continue;
      relics[k] = Math.max(0, Math.min(999, Math.floor(Number(v) || 0)));
    }
  }

  const equippedRelics: Record<string, string> = {};
  if (r.equippedRelics && typeof r.equippedRelics === 'object') {
    for (const [k, v] of Object.entries(r.equippedRelics as Record<string, unknown>)) {
      if (!validIds.has(k) || typeof v !== 'string' || !validRelicIds.has(v)) continue;
      equippedRelics[k] = v;
    }
  }

  let squad = base.squad;
  if (Array.isArray(r.squad) && r.squad.length === 4) {
    const wanted = [...r.squad, ...base.squad, ...Object.keys(owned)];
    const candidate = [...new Set(wanted)].filter(
      (id): id is CreatureVisualId => typeof id === 'string' && validIds.has(id) && Boolean(owned[id])
    );
    if (candidate.length >= 4) squad = candidate.slice(0, 4);
  }

  const guardian =
    typeof r.guardian === 'string' && validIds.has(r.guardian)
      ? (r.guardian as CreatureVisualId)
      : base.guardian;

  const clearedStages = Array.isArray(r.clearedStages)
    ? [...new Set(r.clearedStages.map((n) => Math.floor(Number(n))))]
        .filter((n) => Number.isFinite(n) && n >= 1 && n <= 20)
        .slice(0, 20)
    : [];

  const discoveredCombos = Array.isArray(r.discoveredCombos)
    ? [...new Set(r.discoveredCombos)]
        .filter((s): s is string => typeof s === 'string' && s.length > 0 && s.length <= 40)
        .slice(0, 50)
    : [];

  return {
    crystals: wholeNumber(r.crystals, base.crystals, 9999999),
    essence: wholeNumber(r.essence, base.essence, 9999999),
    towerBestFloor: wholeNumber(r.towerBestFloor, 0, 999),
    pityEpic: wholeNumber(r.pityEpic, 0, 10),
    pityLegend: wholeNumber(r.pityLegend, 0, 60),
    totalSummons: wholeNumber(r.totalSummons, 0, 1000000),
    owned,
    relics,
    equippedRelics,
    squad,
    guardian,
    clearedStages,
    discoveredCombos,
    muted: Boolean(r.muted),
  };
}

export function rollGacha(save: SaveState, count: 1 | 10): { creature: CreatureDef; isNew: boolean; newStars: number }[] {
  const results: { creature: CreatureDef; isNew: boolean; newStars: number }[] = [];
  const pool3 = CREATURE_LIST.filter((c) => c.rarity === 3);
  const pool4 = CREATURE_LIST.filter((c) => c.rarity === 4);
  const pool5 = CREATURE_LIST.filter((c) => c.rarity === 5);

  for (let i = 0; i < count; i++) {
    save.pityEpic += 1;
    save.pityLegend += 1;
    save.totalSummons += 1;

    let rarity: 3 | 4 | 5 = 3;
    const roll = Math.random();
    if (save.pityLegend >= 60 || roll < 0.055) {
      rarity = 5;
      save.pityLegend = 0;
      save.pityEpic = 0;
    } else if (save.pityEpic >= 10 || roll < 0.24) {
      rarity = 4;
      save.pityEpic = 0;
    }

    const pool = rarity === 5 ? pool5 : rarity === 4 ? pool4 : pool3;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const existing = save.owned[picked.id];
    let isNew = false;
    let newStars = 0;
    if (!existing) {
      isNew = true;
      save.owned[picked.id] = { id: picked.id, stars: 0, level: 1 };
    } else {
      existing.stars = Math.min(5, existing.stars + 1);
      newStars = existing.stars;
    }
    results.push({ creature: picked, isNew, newStars });
  }
  return results;
}

/** A Torre abre com o fim do capítulo 1. Quem já subiu algum andar continua com acesso. */
export function isTowerUnlocked(save: Pick<SaveState, 'clearedStages' | 'towerBestFloor'>): boolean {
  return save.towerBestFloor > 0 || CHAPTERS[0].stageIds.every((id) => save.clearedStages.includes(id));
}
