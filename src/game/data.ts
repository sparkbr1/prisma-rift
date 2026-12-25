import { EXPANSION, releaseRoster, CHAPTER6_ON, CHAPTER7_ON, CHAPTER8_ON, CHAPTER9_ON, CHAPTER10_ON } from './release';
import { NEW_HEROES } from './newHeroes';
import { isRescueHero } from './rescue';
import { CHAPTER5, CHAPTER5_STAGES } from './chapter5';
import { CHAPTER6, CHAPTER6_STAGES } from './chapter6';
import { CHAPTER7, CHAPTER7_STAGES } from './chapter7';
import { CHAPTER8, CHAPTER8_STAGES } from './chapter8';
import { CHAPTER9, CHAPTER9_STAGES } from './chapter9';
import { CHAPTER10, CHAPTER10_STAGES } from './chapter10';
import type {
  CreatureDef,
  CreatureVisualId,
  ElementType,
  EnemyArchetype,
  Rarity,
  RelicDef,
  RelicId,
  ResonanceComboDef,
  RoleType,
  SaveState,
  MobVariant, StageRule, StageDef,
} from './types';
import { isBagId, sanitizeBag } from './bag';
import { sanitizeGear, type GearBonus } from './gear';
import { sanitizeProgress } from './progress';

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
  bastiao: { label: 'Protetor', badge: '🛡️ Tanque' },
  cacador: { label: 'Atacante', badge: '⚔️ Atacante' },
  tecelao: { label: 'Curandeiro', badge: '✨ Suporte' },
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
    passiveDesc: 'Ganha mais Prisma por ataque e, quando participa de um Elo, acelera todo o time por 4,5 s.',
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
    passiveDesc: 'Ataca muito rápido e aumenta em 25% o dano dos Elos de que participa.',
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
    passiveDesc: 'Ao surgir do Portal, explode em luz dourada, cura o time e dá escudo a todos.',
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
    passiveDesc: 'Os ataques atravessam os inimigos em linha e deixam todos em chamas.',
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
    hp: 1560,
    atk: 110,
    range: 160,
    atkSpeed: 1.0,
    prismaGain: 21,
    skillName: 'Égide dos Seis Tambores',
    battleShout: 'O trovão julgará quem ousar avançar!',
    summonQuote: 'Os seis tambores ressoaram! Minha honra e meu escudo pertencem a este time.',
    lobbyQuote: 'Os chefes rugem... mas o trovão responde mais alto. Vamos à batalha!',
    expression: 'imperial',
    passiveName: 'Armadura de Trovão',
    passiveDesc: 'Começa a luta com um escudo elétrico e atrai os ataques para proteger o time.',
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
    passiveDesc: 'Atrai os inimigos para perto do Portal e dá +40 de Prisma aos aliados.',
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
    passiveDesc: 'Reduz o dano sofrido em 25% e, enquanto está de pé, aumenta em 10% os ataques dos aliados.',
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
    passiveDesc: 'A cada 4 ataques, cura o aliado mais ferido.',
    primaryColor: '#f59e0b',
    secondaryColor: '#fef9c3',
    accentColor: '#38bdf8',
  },
  ...releaseRoster<CreatureDef>(NEW_HEROES),
};

export const CREATURE_LIST: CreatureDef[] = Object.values(CREATURES);

export function getLevelUpCost(currentLevel: number): number {
  return Math.round(70 + (currentLevel - 1) * 45);
}

export function getCreatureStats(id: CreatureVisualId, stars: number, level: number, relicId?: string, gear: GearBonus = { atk: 1, hp: 1 }) {
  const def = CREATURES[id];
  const levelMult = 1 + (Math.max(1, level) - 1) * 0.085;
  const starMult = 1 + Math.max(0, stars) * 0.12;
  const hpRelic = relicId === 'emerald_vital' ? 1.3 : 1.0;
  const atkRelic = relicId === 'ruby_solar' ? 1.25 : 1.0;
  return {
    hp: Math.round(def.hp * levelMult * starMult * hpRelic * gear.hp),
    atk: Math.round(def.atk * levelMult * starMult * atkRelic * gear.atk),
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

/** Em ordem de história. O id é a chave do save e nunca muda: as fases 10 a 15 entraram no meio dos capítulos. */
const BASE_STAGES: StageDef[] = [
  {
    id: 1,
    name: 'Planície de Brisa',
    subtitle: 'Fenda 1-1 · 5 Ondas · Primeiros passos',
    theme: 'meadow',
    difficulty: 1,
    rewardFirst: 480,
    rewardRepeat: 10,
    essenceReward: 200,
    bossName: 'Golem de Musgo',
    tip: 'Quebre o escudo azul com Técnicas e Elos: isso interrompe o golpe do chefe!',
    recommendedLevel: 1,
    statScale: 0.6,
    atkScale: 0.55,
    miniBoss: 'Alfa da Matilha',
    waves: [
      [{ archetype: 'slime_moss', count: 2 }],
      [{ archetype: 'wolf_ember', count: 2 }],
      [
        { archetype: 'wolf_ember', count: 1 },
        { archetype: 'slime_moss', count: 1 },
      ],
      [{ archetype: 'crab_frost', count: 2 }],
      [{ archetype: 'golem_moss', count: 1, isBoss: true }],
    ],
  },
  {
    id: 10,
    name: 'Bosque dos Uivos',
    subtitle: 'Fenda 1-2 · 5 Ondas · Matilha',
    theme: 'meadow',
    difficulty: 1,
    rewardFirst: 320,
    rewardRepeat: 10,
    essenceReward: 210,
    bossName: 'Mãe da Matilha',
    tip: 'A Mãe avança em linha reta. Arraste quem estiver na faixa para o lado!',
    recommendedLevel: 2,
    statScale: 1.9,
    atkScale: 3.4,
    miniBoss: 'Batedor Cinzento',
    waves: [
      [
        { archetype: 'wolf_ember', count: 3 },
      ],
      [
        { archetype: 'wolf_ember', count: 2, variant: 'veloz' },
        { archetype: 'slime_moss', count: 2 },
      ],
      [
        { archetype: 'wolf_ember', count: 3 },
        { archetype: 'wisp_storm', count: 1 },
      ],
      [
        { archetype: 'slime_moss', count: 2, variant: 'gigante' },
        { archetype: 'wolf_ember', count: 2 },
      ],
      [
        { archetype: 'wolf_ember', count: 1, isCaptain: true, name: 'Mãe da Matilha' },
        { archetype: 'wolf_ember', count: 2, variant: 'veloz' },
      ],
    ],
  },
  {
    id: 2,
    name: 'Lago de Cristal',
    subtitle: 'Fenda 1-3 · 5 Ondas · Arconte & Gelo',
    theme: 'crystal',
    difficulty: 2,
    rewardFirst: 480,
    rewardRepeat: 10,
    essenceReward: 230,
    bossName: 'Arconte de Cristal',
    tip: 'Destrua os Cristais Curativos invocados pelo Arconte antes que ele regenere vida!',
    recommendedLevel: 3,
    statScale: 2.6,
    atkScale: 4.7,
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
    id: 11,
    name: 'Escadaria de Cinzas',
    subtitle: 'Fenda 1-4 · 5 Ondas · Guardiões',
    theme: 'altar',
    difficulty: 2,
    rewardFirst: 320,
    rewardRepeat: 10,
    essenceReward: 240,
    bossName: 'Sentinela de Cinzas',
    tip: 'A Sentinela mergulha em quem está parado. Mova o alvo quando o círculo aparecer!',
    recommendedLevel: 4,
    statScale: 3.7,
    atkScale: 6.6,
    miniBoss: 'Vigia do Degrau',
    waves: [
      [
        { archetype: 'drake_ash', count: 2 },
        { archetype: 'slime_moss', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 2 },
        { archetype: 'wolf_ember', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'drake_ash', count: 2 },
        { archetype: 'wisp_storm', count: 2 },
      ],
      [
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
        { archetype: 'drake_ash', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 1, isCaptain: true, name: 'Sentinela de Cinzas' },
        { archetype: 'drake_ash', count: 2 },
        { archetype: 'wisp_storm', count: 1 },
      ],
    ],
  },
  {
    id: 3,
    name: 'Altar do Dragão Solar',
    subtitle: 'Fenda 1-5 · 5 Ondas · Chefe Supremo',
    theme: 'altar',
    difficulty: 3,
    rewardFirst: 3200,
    rewardRepeat: 10,
    essenceReward: 270,
    bossName: 'Drakon Solar',
    tip: 'Guarde um Elo para quando o peito do Drakon acender: quebrar o escudo corta o golpe!',
    recommendedLevel: 5,
    statScale: 4.6,
    atkScale: 7.4,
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
    rewardFirst: 480,
    rewardRepeat: 10,
    essenceReward: 300,
    bossName: 'Serpente Glacial',
    tip: 'As técnicas demoram mais aqui. Ligue aliados sempre que o Prisma encher!',
    rule: {
      name: 'Frio Cortante',
      desc: 'Prisma enche 30% mais rápido. Técnicas recarregam 20% mais devagar.',
      prismaMult: 1.3,
      skillRechargeMult: 0.8,
    },
    recommendedLevel: 7,
    statScale: 10.59,
    atkScale: 17.13,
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
    id: 12,
    name: 'Ponte de Geada',
    subtitle: 'Fenda 2-2 · 5 Ondas · Travessia',
    theme: 'crystal',
    difficulty: 2,
    rewardFirst: 400,
    rewardRepeat: 10,
    essenceReward: 320,
    bossName: 'Guardião da Ponte',
    tip: 'Quase todos aqui têm escudo. Técnicas e Elos quebram; ataque comum só arranha!',
    rule: {
      name: 'Gelo Fino',
      desc: 'Inimigos são 15% mais rápidos. Prisma enche 15% mais rápido.',
      enemySpeedMult: 1.15,
      prismaMult: 1.15,
    },
    recommendedLevel: 8,
    statScale: 11.53,
    atkScale: 17.8,
    miniBoss: 'Pinça Rachada',
    waves: [
      [
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
        { archetype: 'wisp_storm', count: 2 },
      ],
      [
        { archetype: 'wolf_ember', count: 3, variant: 'veloz' },
        { archetype: 'crab_frost', count: 1, variant: 'blindado' },
      ],
      [
        { archetype: 'crab_frost', count: 3 },
        { archetype: 'wisp_storm', count: 2 },
      ],
      [
        { archetype: 'slime_moss', count: 2, variant: 'blindado' },
        { archetype: 'drake_ash', count: 2 },
      ],
      [
        { archetype: 'crab_frost', count: 1, isCaptain: true, name: 'Guardião da Ponte' },
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
      ],
    ],
  },
  {
    id: 5,
    name: 'Gruta das Gêmeas',
    subtitle: 'Fenda 2-3 · 5 Ondas · Dois Chefes',
    theme: 'crystal',
    difficulty: 2,
    rewardFirst: 480,
    rewardRepeat: 10,
    essenceReward: 340,
    bossName: 'Serpentes Gêmeas',
    tip: 'Quebre o escudo de uma serpente por vez e guarde o Guardião para as duas juntas!',
    rule: {
      name: 'Teto Instável',
      desc: 'Gelo cai de tempos em tempos. Saia do círculo e ganhe Prisma na esquiva.',
      hazard: { every: 8, radius: 58, warning: 1.7, damage: 260, color: '#06b6d4' },
    },
    recommendedLevel: 9,
    statScale: 10.12,
    atkScale: 14.69,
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
    id: 13,
    name: 'Campo dos Trovões',
    subtitle: 'Fenda 2-4 · 5 Ondas · Tempestade',
    theme: 'meadow',
    difficulty: 3,
    rewardFirst: 400,
    rewardRepeat: 10,
    essenceReward: 370,
    bossName: 'Centelha Mestra',
    tip: 'A Centelha mira dois aliados de uma vez. Separe o time antes do raio!',
    rule: {
      name: 'Chão Eletrizado',
      desc: 'Raios caem no campo. Orbes aparecem 50% mais.',
      orbRateMult: 1.5,
      hazard: { every: 9, radius: 54, warning: 1.6, damage: 250, color: '#eab308' },
    },
    recommendedLevel: 11,
    statScale: 11.83,
    atkScale: 16.59,
    miniBoss: 'Faísca Errante',
    waves: [
      [
        { archetype: 'wisp_storm', count: 3, variant: 'veloz' },
      ],
      [
        { archetype: 'wolf_ember', count: 2, variant: 'explosivo' },
        { archetype: 'wisp_storm', count: 2 },
      ],
      [
        { archetype: 'wisp_storm', count: 3 },
        { archetype: 'slime_moss', count: 2, variant: 'gigante' },
      ],
      [
        { archetype: 'drake_ash', count: 2 },
        { archetype: 'wisp_storm', count: 2, variant: 'explosivo' },
      ],
      [
        { archetype: 'wisp_storm', count: 1, isCaptain: true, name: 'Centelha Mestra' },
        { archetype: 'wisp_storm', count: 3, variant: 'veloz' },
      ],
    ],
  },
  {
    id: 6,
    name: 'Olho da Tempestade',
    subtitle: 'Fenda 2-5 · 5 Ondas · Chefe Supremo',
    theme: 'crystal',
    difficulty: 3,
    rewardFirst: 960,
    rewardRepeat: 10,
    essenceReward: 410,
    bossName: 'Soberano da Tempestade',
    tip: 'Os raios caem mais rápido que o gelo. Esquive no limite para contra-atacar!',
    rule: {
      name: 'Céu Carregado',
      desc: 'Raios caem com frequência. Prisma enche 20% mais rápido.',
      prismaMult: 1.2,
      hazard: { every: 6.5, radius: 52, warning: 1.45, damage: 240, color: '#eab308' },
    },
    recommendedLevel: 12,
    statScale: 11.98,
    atkScale: 16.12,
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
    rewardFirst: 560,
    rewardRepeat: 10,
    essenceReward: 460,
    bossName: 'Eco do Golem',
    tip: 'Os orbes aparecem o tempo todo. Mova o time para buscar todos!',
    rule: {
      name: 'Lembranças Soltas',
      desc: 'Orbes aparecem duas vezes mais. Inimigos são 20% mais rápidos.',
      orbRateMult: 2,
      enemySpeedMult: 1.2,
    },
    recommendedLevel: 14,
    statScale: 11.21,
    atkScale: 15.5,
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
    id: 14,
    name: 'Eco da Matilha',
    subtitle: 'Fenda 3-2 · 5 Ondas · Eco',
    theme: 'meadow',
    difficulty: 2,
    rewardFirst: 480,
    rewardRepeat: 10,
    essenceReward: 490,
    bossName: 'Eco da Mãe',
    tip: 'Os ecos correm em bando. Congele ou atordoe antes que cerquem o time!',
    rule: {
      name: 'Lua Repetida',
      desc: 'Inimigos são 25% mais rápidos. Técnicas recarregam 20% mais rápido.',
      enemySpeedMult: 1.25,
      skillRechargeMult: 1.2,
    },
    recommendedLevel: 15,
    statScale: 12.55,
    atkScale: 16.45,
    miniBoss: 'Eco do Batedor',
    waves: [
      [
        { archetype: 'wolf_ember', count: 4, variant: 'veloz' },
      ],
      [
        { archetype: 'wolf_ember', count: 2, variant: 'explosivo' },
        { archetype: 'slime_moss', count: 3 },
      ],
      [
        { archetype: 'wolf_ember', count: 3 },
        { archetype: 'drake_ash', count: 2 },
      ],
      [
        { archetype: 'wolf_ember', count: 2, variant: 'gigante' },
        { archetype: 'wisp_storm', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'wolf_ember', count: 1, isCaptain: true, name: 'Eco da Mãe' },
        { archetype: 'wolf_ember', count: 3, variant: 'veloz' },
      ],
    ],
  },
  {
    id: 8,
    name: 'Eco do Lago',
    subtitle: 'Fenda 3-3 · 5 Ondas · Eco',
    theme: 'crystal',
    difficulty: 3,
    rewardFirst: 560,
    rewardRepeat: 10,
    essenceReward: 520,
    bossName: 'Eco do Arconte',
    tip: 'Destrua o Cristal Curativo primeiro. As técnicas voltam bem mais rápido aqui!',
    rule: {
      name: 'Reflexo Duplo',
      desc: 'Técnicas recarregam 35% mais rápido. Prisma enche 15% mais devagar.',
      skillRechargeMult: 1.35,
      prismaMult: 0.85,
    },
    recommendedLevel: 16,
    statScale: 13.29,
    atkScale: 16.46,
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
    id: 15,
    name: 'Eco da Escadaria',
    subtitle: 'Fenda 3-4 · 5 Ondas · Eco',
    theme: 'altar',
    difficulty: 3,
    rewardFirst: 480,
    rewardRepeat: 10,
    essenceReward: 560,
    bossName: 'Eco da Sentinela',
    tip: 'Cinzas caem sem parar. Esquiva no limite enche o Prisma: transforme o perigo em Elo!',
    rule: {
      name: 'Chuva de Cinzas',
      desc: 'Brasas caem com frequência. Prisma enche 20% mais rápido.',
      prismaMult: 1.2,
      hazard: { every: 7.5, radius: 54, warning: 1.55, damage: 300, color: '#f97316' },
    },
    recommendedLevel: 17,
    statScale: 17.99,
    atkScale: 20.56,
    miniBoss: 'Eco do Vigia',
    waves: [
      [
        { archetype: 'drake_ash', count: 2, variant: 'blindado' },
        { archetype: 'wolf_ember', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 3 },
        { archetype: 'wisp_storm', count: 2, variant: 'explosivo' },
      ],
      [
        { archetype: 'drake_ash', count: 3 },
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
      ],
      [
        { archetype: 'drake_ash', count: 2, variant: 'gigante' },
        { archetype: 'drake_ash', count: 2, variant: 'explosivo' },
      ],
      [
        { archetype: 'drake_ash', count: 1, isCaptain: true, name: 'Eco da Sentinela' },
        { archetype: 'drake_ash', count: 3 },
      ],
    ],
  },
  {
    id: 9,
    name: 'A Noite Partida',
    subtitle: 'Fenda 3-5 · 5 Ondas · Chefe Supremo',
    theme: 'altar',
    difficulty: 3,
    rewardFirst: 1200,
    rewardRepeat: 10,
    essenceReward: 620,
    bossName: 'Eco de Drakon',
    tip: 'Tudo o que você aprendeu vale aqui: esquive, ligue aliados e chame o Guardião na quebra do escudo!',
    rule: {
      name: 'O Prisma se Parte',
      desc: 'Estilhaços caem do céu. Prisma enche 30% mais rápido.',
      prismaMult: 1.3,
      hazard: { every: 7, radius: 56, warning: 1.5, damage: 340, color: '#a855f7' },
    },
    recommendedLevel: 19,
    statScale: 14.29,
    atkScale: 16.33,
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
  {
    id: 16,
    name: 'Baía dos Assobios',
    subtitle: 'Fenda 4-1 · 5 Ondas · Maré',
    theme: 'crystal',
    difficulty: 2,
    rewardFirst: 640,
    rewardRepeat: 10,
    essenceReward: 660,
    bossName: 'Mestre dos Assobios',
    tip: 'O Baiacu incha antes de soltar o jato. O jato é estreito: um passo para o lado basta!',
    rule: {
      name: 'Brisa Salgada',
      desc: 'Técnicas recarregam 15% mais rápido.',
      skillRechargeMult: 1.15,
    },
    recommendedLevel: 20,
    statScale: 18.35,
    atkScale: 20.2,
    miniBoss: 'Baiacu Rouco',
    waves: [
      [
        { archetype: 'puffer_pearl', count: 3 },
      ],
      [
        { archetype: 'puffer_pearl', count: 2 },
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
      ],
      [
        { archetype: 'puffer_pearl', count: 3 },
        { archetype: 'slime_moss', count: 2 },
      ],
      [
        { archetype: 'puffer_pearl', count: 2, variant: 'gigante' },
        { archetype: 'wisp_storm', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'puffer_pearl', count: 1, isCaptain: true, name: 'Mestre dos Assobios' },
        { archetype: 'puffer_pearl', count: 2, variant: 'veloz' },
      ],
    ],
  },
  {
    id: 17,
    name: 'Costa das Conchas',
    subtitle: 'Fenda 4-2 · 5 Ondas · Maré',
    theme: 'meadow',
    difficulty: 2,
    rewardFirst: 560,
    rewardRepeat: 10,
    essenceReward: 690,
    bossName: 'Pinça de Coral',
    tip: 'A Pinça ataca em cruz. Fique na diagonal dela!',
    rule: {
      name: 'Areia Movediça',
      desc: 'Inimigos são 15% mais lentos, mas orbes aparecem 25% menos.',
      enemySpeedMult: 0.85,
      orbRateMult: 0.75,
    },
    recommendedLevel: 21,
    statScale: 14.19,
    atkScale: 16.25,
    miniBoss: 'Concha Teimosa',
    waves: [
      [
        { archetype: 'crab_frost', count: 2 },
        { archetype: 'puffer_pearl', count: 2 },
      ],
      [
        { archetype: 'puffer_pearl', count: 2, variant: 'explosivo' },
        { archetype: 'wolf_ember', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'crab_frost', count: 3 },
        { archetype: 'puffer_pearl', count: 2 },
      ],
      [
        { archetype: 'crab_frost', count: 2, variant: 'gigante' },
        { archetype: 'puffer_pearl', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'crab_frost', count: 1, isCaptain: true, name: 'Pinça de Coral' },
        { archetype: 'puffer_pearl', count: 3 },
      ],
    ],
  },
  {
    id: 18,
    name: 'Recife das Portas',
    subtitle: 'Fenda 4-3 · 5 Ondas · Duas Portas',
    theme: 'crystal',
    difficulty: 3,
    rewardFirst: 720,
    rewardRepeat: 10,
    essenceReward: 720,
    bossName: 'Guardiões das Portas',
    tip: 'São dois minichefes. Ligue aliados para quebrar os dois escudos de uma vez!',
    rule: {
      name: 'A Pérola Responde',
      desc: 'Prisma enche 25% mais rápido.',
      prismaMult: 1.25,
    },
    recommendedLevel: 22,
    statScale: 27.0,
    atkScale: 27.79,
    miniBoss: 'Vigia do Recife',
    waves: [
      [
        { archetype: 'puffer_pearl', count: 3, variant: 'blindado' },
      ],
      [
        { archetype: 'puffer_pearl', count: 2 },
        { archetype: 'wisp_storm', count: 3 },
      ],
      [
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
        { archetype: 'puffer_pearl', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 2 },
        { archetype: 'puffer_pearl', count: 2, variant: 'explosivo' },
      ],
      [
        { archetype: 'puffer_pearl', count: 1, isCaptain: true, name: 'Porta da Vazante' },
        { archetype: 'crab_frost', count: 1, isCaptain: true, name: 'Porta da Cheia' },
      ],
    ],
  },
  {
    id: 19,
    name: 'Mar Fechado',
    subtitle: 'Fenda 4-4 · 5 Ondas · Correnteza',
    theme: 'crystal',
    difficulty: 3,
    rewardFirst: 560,
    rewardRepeat: 10,
    essenceReward: 760,
    bossName: 'Trovão das Ondas',
    tip: 'Ondas batem de tempos em tempos. Guarde o Guardião para o fim!',
    rule: {
      name: 'Mar Bravo',
      desc: 'Ondas batem no convés. Prisma enche 15% mais rápido.',
      prismaMult: 1.15,
      hazard: { every: 7.5, radius: 56, warning: 1.55, damage: 320, color: '#0ea5e9' },
    },
    recommendedLevel: 23,
    statScale: 16.34,
    atkScale: 17.86,
    miniBoss: 'Espuma Bravia',
    waves: [
      [
        { archetype: 'wisp_storm', count: 3, variant: 'veloz' },
        { archetype: 'puffer_pearl', count: 1 },
      ],
      [
        { archetype: 'puffer_pearl', count: 3, variant: 'explosivo' },
      ],
      [
        { archetype: 'puffer_pearl', count: 3 },
        { archetype: 'drake_ash', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 2, variant: 'gigante' },
        { archetype: 'wisp_storm', count: 2, variant: 'explosivo' },
      ],
      [
        { archetype: 'wisp_storm', count: 1, isCaptain: true, name: 'Trovão das Ondas' },
        { archetype: 'puffer_pearl', count: 2, variant: 'blindado' },
      ],
    ],
  },
  {
    id: 20,
    name: 'A Passagem de Náuria',
    subtitle: 'Fenda 4-5 · 5 Ondas · Chefe Supremo',
    theme: 'crystal',
    difficulty: 3,
    rewardFirst: 1600,
    rewardRepeat: 10,
    essenceReward: 820,
    bossName: 'Náuria',
    tip: 'Ela ergue a nadadeira do lado que vai atacar. Ferida, ataca um lado e depois o outro: quebre o escudo para cortar a segunda onda!',
    rule: {
      name: 'Duas Marés',
      desc: 'Prisma enche 20% mais rápido.',
      prismaMult: 1.2,
    },
    recommendedLevel: 25,
    statScale: 25.78,
    atkScale: 26.57,
    miniBoss: 'Última Escolta',
    waves: [
      [
        { archetype: 'puffer_pearl', count: 3, variant: 'blindado' },
      ],
      [
        { archetype: 'crab_frost', count: 2, variant: 'gigante' },
        { archetype: 'puffer_pearl', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'puffer_pearl', count: 3 },
        { archetype: 'wisp_storm', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'drake_ash', count: 2 },
        { archetype: 'puffer_pearl', count: 3, variant: 'explosivo' },
      ],
      [
        { archetype: 'boss_nauria', count: 1, isBoss: true },
        { archetype: 'puffer_pearl', count: 2 },
      ],
    ],
  },
];

export const STAGES = EXPANSION ? [...BASE_STAGES, ...CHAPTER5_STAGES, ...(CHAPTER6_ON ? CHAPTER6_STAGES : []), ...(CHAPTER6_ON && CHAPTER7_ON ? CHAPTER7_STAGES : []), ...(CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON ? CHAPTER8_STAGES : []), ...(CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON && CHAPTER9_ON ? CHAPTER9_STAGES : []), ...(CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON && CHAPTER9_ON && CHAPTER10_ON ? CHAPTER10_STAGES : [])] : BASE_STAGES;

/** Regras da Torre: giram a cada andar a partir do 3. Só as das 20 primeiras fases, para fase nova não mudar os andares. Os andares múltiplos de 5 são especiais. */
const TOWER_RULES: StageRule[] = BASE_STAGES.flatMap((s) => (s.rule ? [s.rule] : []));

export const CHAPTERS: { id: number; name: string; stageIds: number[] }[] = [
  { id: 1, name: 'A Luz Partida', stageIds: [1, 10, 2, 11, 3] },
  { id: 2, name: 'O Sétimo Tambor', stageIds: [4, 12, 5, 13, 6] },
  { id: 3, name: 'A Voz na Torre', stageIds: [7, 14, 8, 15, 9] },
  { id: 4, name: 'A Coroa das Marés', stageIds: [16, 17, 18, 19, 20] },
  ...(EXPANSION ? [CHAPTER5] : []),
  ...(EXPANSION && CHAPTER6_ON ? [CHAPTER6] : []),
  ...(EXPANSION && CHAPTER6_ON && CHAPTER7_ON ? [CHAPTER7] : []),
  ...(EXPANSION && CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON ? [CHAPTER8] : []),
  ...(EXPANSION && CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON && CHAPTER9_ON ? [CHAPTER9] : []),
  ...(EXPANSION && CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON && CHAPTER9_ON && CHAPTER10_ON ? [CHAPTER10] : []),
];

const STAGE_ORDER = CHAPTERS.flatMap((ch) => ch.stageIds);

/** Capítulo da fase, ou 0 para os andares da Torre. */
export function chapterOfStage(stageId: number): number {
  return CHAPTERS.find((ch) => ch.stageIds.includes(stageId))?.id ?? 0;
}

/** Fase seguinte (ou anterior, com step -1) na ordem da história. */
export function neighborStage(stageId: number, step: 1 | -1 = 1): StageDef | undefined {
  const at = STAGE_ORDER.indexOf(stageId);
  return at < 0 ? undefined : STAGES.find((s) => s.id === STAGE_ORDER[at + step]);
}

/** Uma fase abre quando a anterior foi vencida. Quem já passou dali, antes das fases novas, continua com ela aberta. */
export function isStageUnlocked(clearedStages: number[], stageId: number): boolean {
  const at = STAGE_ORDER.indexOf(stageId);
  return at === 0 || (at > 0 && STAGE_ORDER.slice(at - 1).some((id) => clearedStages.includes(id)));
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
  // Para de crescer no andar 20: a Torre não tem fim, e sem teto cada andar valeria mais que uma fase.
  const towerCrystals = (special ? 160 : 40) + Math.min(20, safeFloor) * 5;
  // Os especiais têm rotação própria: com cinco chefes, a comum cairia sempre no mesmo.
  const rot = TOWER_BOSS_ROTATION[(special ? safeFloor / 5 - 1 : safeFloor - 1) % TOWER_BOSS_ROTATION.length];
  // O andar logo depois do especial é um pouco mais leve, de propósito.
  const statScale = (3.2 + (safeFloor - 1) * 0.5) * (special ? 1.15 : 1);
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
    rewardFirst: towerCrystals,
    rewardRepeat: towerCrystals,
    essenceReward: 240 + safeFloor * 25,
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

/**
 * A conta nova tem só a Kitsune. As regras da nuvem exigem quatro nomes na equipe e um guardião,
 * então quem ainda não chegou fica no lugar como vaga: leia a equipe por `ownedSquad` e `ownedGuardian`.
 */
export const DEFAULT_SAVE: SaveState = {
  crystals: 0,
  essence: 320,
  towerBestFloor: 0,
  pityEpic: 0,
  pityLegend: 0,
  totalSummons: 0,
  owned: {
    kitsune_sol: { id: 'kitsune_sol', stars: 0, level: 1 },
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

/** Quem está na equipe de verdade, sem as vagas. */
export const ownedSquad = (save: Pick<SaveState, 'squad' | 'owned'>): CreatureVisualId[] =>
  save.squad.filter((id) => save.owned[id]);

export const ownedGuardian = (save: Pick<SaveState, 'guardian' | 'owned'>): CreatureVisualId | null =>
  save.owned[save.guardian] ? save.guardian : null;

/** Põe quem o jogador tem nas vagas da equipe, sem mexer em quem já está nela. */
export function fillTeam(save: SaveState): void {
  const has = (id: CreatureVisualId) => Boolean(save.owned[id]);
  const fighters = CREATURE_LIST.filter((c) => c.role !== 'guardiao').map((c) => c.id);
  save.squad = [...new Set([...save.squad.filter(has), ...fighters.filter(has), ...save.squad, ...fighters])].slice(0, 4);
  if (!has(save.guardian)) save.guardian = CREATURE_LIST.find((c) => c.role === 'guardiao' && has(c.id))?.id ?? save.guardian;
}

/** Tamanho da equipe garantido por fase no começo da história: a Kitsune e mais dois, depois o quarto. */
const STAGE_GIFTS: Record<number, number> = { 1: 3, 10: 4 };
const GUARDIAN_GIFT_STAGE = 2;

/**
 * Aliados que chegam na primeira vitória de uma fase. Sorteia entre os de 3★ e 4★ que faltam, sem mexer
 * nas garantias do Portal. Completa até o tamanho previsto: quem já tem a equipe não recebe nada.
 */
export function grantStageGifts(save: SaveState, stageId: number): CreatureVisualId[] {
  const gifts: CreatureVisualId[] = [];
  const give = (id: CreatureVisualId) => {
    save.owned[id] = { id, stars: 0, level: 1 };
    gifts.push(id);
  };
  const mine = () => CREATURE_LIST.filter((c) => c.role !== 'guardiao' && save.owned[c.id]);
  while (mine().length < (STAGE_GIFTS[stageId] ?? 0)) {
    // O quarto aliado é sempre 4★: ninguém começa a história sem um herói mais forte.
    const missing = portalHeroes().filter(
      (c) => c.role !== 'guardiao' && (c.rarity === 4 || (c.rarity === 3 && stageId !== 10)) && !save.owned[c.id]
    );
    // Um escudo na equipe corta quase um terço do tempo da campanha, então ele nunca falta. Em seguida vem a cura,
    // que decide as fases 1-3 e 1-4. Depois, um elemento
    // de cada, para haver Elos diferentes.
    const guards = mine().some((c) => c.role === 'bastiao') ? [] : missing.filter((c) => c.role === 'bastiao');
    const healers = mine().some((c) => c.role === 'tecelao') ? [] : missing.filter((c) => c.role === 'tecelao');
    const fresh = missing.filter((c) => !mine().some((m) => m.element === c.element));
    const pool = [guards, healers, fresh, missing].find((list) => list.length > 0) ?? [];
    if (pool.length === 0) break;
    give(pool[Math.floor(Math.random() * pool.length)].id);
  }
  if (stageId === GUARDIAN_GIFT_STAGE && !CREATURE_LIST.some((c) => c.role === 'guardiao' && save.owned[c.id])) give('aurelion');
  if (gifts.length > 0) fillTeam(save);
  return gifts;
}

/** O Portal abre quando a primeira equipe de quatro se completa. */
export const isPortalOpen = (save: Pick<SaveState, 'owned' | 'clearedStages'>): boolean =>
  save.clearedStages.includes(10) || Object.keys(save.owned).length >= 4;

function wholeNumber(raw: unknown, fallback: number, max: number): number {
  const n = Math.floor(Number(raw ?? fallback));
  return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : fallback;
}

/** O campo só aparece quando existe: a conta recusa valores indefinidos. */
const withProgress = (raw: unknown): Pick<SaveState, 'progress'> => {
  const progress = sanitizeProgress(raw);
  return progress ? { progress } : {};
};

const withBag = (raw: unknown): Pick<SaveState, 'bag'> => {
  const bag = sanitizeBag(raw);
  return bag ? { bag } : {};
};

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

  const squad = [
    ...(Array.isArray(r.squad) ? r.squad.filter((id): id is CreatureVisualId => typeof id === 'string' && validIds.has(id) && CREATURES[id as CreatureVisualId].role !== 'guardiao') : []),
    ...base.squad,
  ];

  const guardian =
    typeof r.guardian === 'string' && validIds.has(r.guardian)
      ? (r.guardian as CreatureVisualId)
      : base.guardian;

  const clearedStages = Array.isArray(r.clearedStages)
    ? [...new Set(r.clearedStages.map((n) => Math.floor(Number(n))))]
        .filter((n) => Number.isFinite(n) && n >= 1 && n <= STAGES.length)
    : [];

  const discoveredCombos = Array.isArray(r.discoveredCombos)
    ? [...new Set(r.discoveredCombos)]
        .filter((s): s is string => typeof s === 'string' && s.length > 0 && s.length <= 40)
        .slice(0, 50)
    : [];

  const clean: SaveState = {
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
    ...withProgress(r.progress),
    ...withBag(r.bag),
  };
  const gear = sanitizeGear(r.gear, clean);
  if (gear) clean.gear = gear;
  fillTeam(clean);
  return clean;
}

/**
 * Repõe em `clean` o que `raw` tem e esta versão não conhece: heróis, fases e progresso de uma versão mais nova.
 * Só para gravar no aparelho; o jogo continua lendo pela limpeza acima.
 */
export function keepUnknownSaveData(raw: unknown, clean: SaveState): SaveState {
  if (!raw || typeof raw !== 'object') return clean;
  const old = raw as Partial<SaveState>;
  const owned = Object.entries(old.owned ?? {}).filter(([id]) => !(id in CREATURES));
  const stages = Array.isArray(old.clearedStages) ? old.clearedStages.filter((n) => n > STAGES.length) : [];
  // Item conhecido que falta em `clean` foi gasto, não perdido.
  const items = Object.entries(old.bag ?? {}).filter(([id]) => !clean.bag || !isBagId(id));
  return {
    ...clean,
    owned: { ...clean.owned, ...Object.fromEntries(owned) },
    clearedStages: [...new Set([...clean.clearedStages, ...stages])],
    ...(old.gear && !clean.gear ? { gear: old.gear } : {}),
    ...(old.progress && !clean.progress ? { progress: old.progress } : {}),
    ...(items.length > 0 ? { bag: { ...clean.bag, ...Object.fromEntries(items) } } : {}),
  };
}

/** Chance de cada raridade em uma invocação, sem contar as garantias de 10 e 60. */
export const SUMMON_RATES: Record<Rarity, number> = { 5: 0.055, 4: 0.185, 3: 0.76 };

/** Essência por uma repetida que já está com todas as estrelas. */
export const MAXED_DUPLICATE_ESSENCE: Record<Rarity, number> = { 3: 60, 4: 200, 5: 800 };

/** Quem sai no Portal. Herói de resgate só vem pela missão dele. */
export const portalHeroes = (rarity?: Rarity): CreatureDef[] =>
  CREATURE_LIST.filter((c) => !isRescueHero(c.id) && (!rarity || c.rarity === rarity));

/** Chance de cada criatura, da mais rara à mais comum. A tela mostra estes números, que são os do sorteio. */
export function getSummonOdds(): { creature: CreatureDef; chance: number }[] {
  return portalHeroes()
    .sort((a, b) => b.rarity - a.rarity)
    .map((creature) => ({
      creature,
      chance: SUMMON_RATES[creature.rarity] / portalHeroes(creature.rarity).length,
    }));
}

export interface SummonResult {
  creature: CreatureDef;
  isNew: boolean;
  newStars: number;
  /** Recebida no lugar da estrela quando a criatura já tem todas. */
  essence: number;
}

export function rollGacha(save: SaveState, count: 1 | 10): SummonResult[] {
  const results: SummonResult[] = [];
  const pool3 = portalHeroes(3);
  const pool4 = portalHeroes(4);
  const pool5 = portalHeroes(5);

  for (let i = 0; i < count; i++) {
    save.pityEpic += 1;
    save.pityLegend += 1;
    save.totalSummons += 1;

    let rarity: 3 | 4 | 5 = 3;
    const roll = Math.random();
    if (save.pityLegend >= 60 || roll < SUMMON_RATES[5]) {
      rarity = 5;
      save.pityLegend = 0;
      save.pityEpic = 0;
    } else if (save.pityEpic >= 10 || roll < SUMMON_RATES[5] + SUMMON_RATES[4]) {
      rarity = 4;
      save.pityEpic = 0;
    }

    const pool = rarity === 5 ? pool5 : rarity === 4 ? pool4 : pool3;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const existing = save.owned[picked.id];
    let isNew = false;
    let newStars = 0;
    let essence = 0;
    if (!existing) {
      isNew = true;
      save.owned[picked.id] = { id: picked.id, stars: 0, level: 1 };
    } else {
      if (existing.stars >= 5) {
        essence = MAXED_DUPLICATE_ESSENCE[picked.rarity];
        save.essence = Math.min(9999999, save.essence + essence);
      } else {
        existing.stars += 1;
      }
      newStars = existing.stars;
    }
    results.push({ creature: picked, isNew, newStars, essence });
  }
  fillTeam(save);
  return results;
}

/** A Torre abre com o fim do capítulo 1. Quem já subiu algum andar continua com acesso. */
export function isTowerUnlocked(save: Pick<SaveState, 'clearedStages' | 'towerBestFloor'>): boolean {
  return save.towerBestFloor > 0 || save.clearedStages.includes(3);
}
