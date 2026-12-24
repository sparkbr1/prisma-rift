import type { StoryScene } from './story';
import type { StageDef } from './types';

/**
 * Capítulo 5 controlado por EXPANSION em release.ts.
 * Antes, o dono precisa publicar firestore.v2.rules (as regras atuais só aceitam 20 fases).
 */
export const CHAPTER5 = { id: 5, name: 'A Estrela que Respondeu', stageIds: [21, 22, 23, 24, 25] };

export const CHAPTER5_STAGES: StageDef[] = [
  {
    id: 21,
    name: 'Praia dos Guizos',
    subtitle: 'Fenda 5-1 · 5 Ondas · Éter',
    theme: 'meadow',
    difficulty: 2,
    rewardFirst: 640,
    rewardRepeat: 40,
    essenceReward: 860,
    bossName: 'Guizo-Mor',
    tip: 'O anel só machuca na faixa. Saia dele ou entre no meio!',
    rule: { name: 'Passo Leve', desc: 'Inimigos são 15% mais lentos.', enemySpeedMult: 0.85 },
    recommendedLevel: 26,
    statScale: 26.4,
    atkScale: 26.6,
    miniBoss: 'Guizo Desafinado',
    waves: [
      [{ archetype: 'bell_larva', count: 2 }],
      [
        { archetype: 'bell_larva', count: 2 },
        { archetype: 'puffer_pearl', count: 2 },
      ],
      [
        { archetype: 'bell_larva', count: 2 },
        { archetype: 'slime_moss', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'bell_larva', count: 2, variant: 'gigante' },
        { archetype: 'wisp_storm', count: 2 },
      ],
      [
        { archetype: 'bell_larva', count: 1, isCaptain: true, name: 'Guizo-Mor' },
        { archetype: 'slime_moss', count: 2 },
      ],
    ],
  },
  {
    id: 22,
    name: 'Escada das Nuvens',
    subtitle: 'Fenda 5-2 · 5 Ondas · Subida',
    theme: 'crystal',
    difficulty: 2,
    rewardFirst: 560,
    rewardRepeat: 40,
    essenceReward: 890,
    bossName: 'Pinça da Escarpa',
    tip: 'A Pinça ataca em cruz e a ajudante em anel. A diagonal escapa da cruz!',
    rule: { name: 'Vento de Subida', desc: 'Técnicas recarregam 15% mais rápido.', skillRechargeMult: 1.15 },
    recommendedLevel: 27,
    statScale: 25.0,
    atkScale: 26.7,
    miniBoss: 'Concha da Escada',
    waves: [
      [
        { archetype: 'crab_frost', count: 2 },
        { archetype: 'bell_larva', count: 1 },
      ],
      [
        { archetype: 'wisp_storm', count: 3, variant: 'veloz' },
        { archetype: 'bell_larva', count: 1 },
      ],
      [
        { archetype: 'crab_frost', count: 2 },
        { archetype: 'bell_larva', count: 2 },
      ],
      [
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
        { archetype: 'puffer_pearl', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'crab_frost', count: 1, isCaptain: true, name: 'Pinça da Escarpa' },
        { archetype: 'bell_larva', count: 1 },
      ],
    ],
  },
  {
    id: 23,
    name: 'Jardim dos Casulos',
    subtitle: 'Fenda 5-3 · 5 Ondas · Cerco',
    theme: 'meadow',
    difficulty: 3,
    rewardFirst: 720,
    rewardRepeat: 40,
    essenceReward: 920,
    bossName: 'Fagulha do Poente',
    tip: 'Guarde um Elo para quebrar o escudo da Fagulha: os golpes dela param na hora!',
    rule: { name: 'Céu Limpo', desc: 'Prisma enche 25% mais rápido.', prismaMult: 1.25 },
    recommendedLevel: 28,
    statScale: 22.7,
    atkScale: 24.6,
    miniBoss: 'Tecelã Perdida',
    waves: [
      [
        { archetype: 'bell_larva', count: 2 },
        { archetype: 'bell_larva', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'wolf_ember', count: 2, variant: 'veloz' },
        { archetype: 'bell_larva', count: 2 },
      ],
      [
        { archetype: 'bell_larva', count: 2 },
        { archetype: 'wisp_storm', count: 2, variant: 'explosivo' },
      ],
      [
        { archetype: 'bell_larva', count: 3, variant: 'blindado' },
        { archetype: 'slime_moss', count: 2, variant: 'gigante' },
      ],
      [
        { archetype: 'wisp_storm', count: 1, isCaptain: true, name: 'Fagulha do Poente' },
        { archetype: 'bell_larva', count: 3 },
      ],
    ],
  },
  {
    id: 24,
    name: 'Galeria dos Mapas',
    subtitle: 'Fenda 5-4 · 5 Ondas · Escuridão',
    theme: 'altar',
    difficulty: 3,
    rewardFirst: 560,
    rewardRepeat: 40,
    essenceReward: 960,
    bossName: 'Vigia de Cinzas',
    tip: 'Os blindados cansam o time. Gaste o Guardião neles ou guarde para o Vigia: escolha!',
    rule: { name: 'Noite sem Lua', desc: 'Orbes aparecem 25% menos.', orbRateMult: 0.75 },
    recommendedLevel: 29,
    statScale: 20.0,
    atkScale: 22.1,
    miniBoss: 'Bibliotecário Esquecido',
    waves: [
      [
        { archetype: 'drake_ash', count: 2 },
        { archetype: 'bell_larva', count: 1 },
      ],
      [
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
        { archetype: 'wisp_storm', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 2, variant: 'blindado' },
        { archetype: 'bell_larva', count: 2 },
      ],
      [
        { archetype: 'bell_larva', count: 2, variant: 'blindado' },
        { archetype: 'drake_ash', count: 2, variant: 'explosivo' },
      ],
      [
        { archetype: 'drake_ash', count: 1, isCaptain: true, name: 'Vigia de Cinzas' },
        { archetype: 'bell_larva', count: 2 },
      ],
    ],
  },
  {
    id: 25,
    name: 'O Céu de Casa',
    subtitle: 'Fenda 5-5 · 5 Ondas · Chefe Supremo',
    theme: 'altar',
    difficulty: 3,
    rewardFirst: 1600,
    rewardRepeat: 40,
    essenceReward: 1020,
    bossName: 'Élia, a Cartógrafa',
    tip: 'Ferida, ela lança dois anéis, um depois do outro. Quebre o escudo para calar o segundo!',
    rule: { name: 'Luz de Volta', desc: 'Prisma enche 20% mais rápido.', prismaMult: 1.2 },
    recommendedLevel: 30,
    statScale: 18.0,
    atkScale: 19.7,
    miniBoss: 'Última Sineira',
    waves: [
      [
        { archetype: 'bell_larva', count: 2, variant: 'veloz' },
        { archetype: 'wisp_storm', count: 2 },
      ],
      [
        { archetype: 'drake_ash', count: 2 },
        { archetype: 'bell_larva', count: 2 },
      ],
      [
        { archetype: 'bell_larva', count: 2 },
        { archetype: 'puffer_pearl', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'crab_frost', count: 2, variant: 'gigante' },
        { archetype: 'bell_larva', count: 2, variant: 'explosivo' },
      ],
      [
        { archetype: 'boss_elia', count: 1, isBoss: true, name: 'Élia, a Cartógrafa' },
        { archetype: 'bell_larva', count: 2 },
      ],
    ],
  },
];

/** Nerissa, Noctis, Náuria e Élia falam por `name`: aparecem mesmo para quem nunca invocou os dois primeiros. */
export const CHAPTER5_STORY: Record<number, { intro: StoryScene; outro: StoryScene }> = {
  21: {
    intro: {
      id: 's21-intro',
      title: 'Capítulo 5 · A Estrela que Respondeu',
      lines: [
        { frame: 'praia_dos_guizos', text: 'Do outro lado da passagem, a areia é lilás e as pedras têm sinos. No alto do penhasco, uma luz pisca.' },
        { name: 'Nerissa', text: 'Escutem. A cantiga da Náuria está subindo lá do fundo... e alguém está cantando o resto.' },
        { who: 'coralli', text: 'Mas essa cantiga não tem resto. Ela sempre parava ali.' },
        { name: 'Nerissa', text: 'Parava porque ninguém respondia.' },
      ],
    },
    outro: {
      id: 's21-outro',
      title: 'Praia dos Guizos',
      lines: [
        { name: 'Guizo-Mor', text: 'Blém. Blém-blém.' },
        { who: 'zephyra', text: 'Ele está tocando a mesma nota que a luz pisca.' },
        { name: 'Noctis', text: 'Três toques curtos, um longo. ...Eu conheço esse sinal. Aprendi antes de aprender a voar.' },
      ],
    },
  },
  22: {
    intro: {
      id: 's22-intro',
      title: 'Escada das Nuvens',
      lines: [
        { who: 'kitsune_sol', text: 'Noctis, você está subindo rápido demais. Quem mora lá em cima?' },
        { name: 'Noctis', text: 'Élia. Foi ela que me ensinou a desenhar o céu. A primeira estrela do meu mapa se chama Casa, e foi ela quem deu o nome.' },
        { name: 'Noctis', text: 'Eu procuro essa luz há cem anos.' },
      ],
    },
    outro: {
      id: 's22-outro',
      title: 'Escada das Nuvens',
      lines: [
        { who: 'glacius', text: 'Os degraus estão gastos de um lado só. Alguém sobe aqui toda noite.' },
        { name: 'Noctis', text: 'E nunca desce.' },
      ],
    },
  },
  23: {
    intro: {
      id: 's23-intro',
      title: 'Jardim dos Casulos',
      lines: [
        { frame: 'jardim_dos_casulos', who: 'zephyra', text: 'Os casulos estão quentinhos. Tem gente dormindo aí dentro.' },
        { name: 'Noctis', text: 'São os aprendizes novos. Ela sempre dizia que ninguém devia acordar no escuro.' },
        { who: 'kitsune_sol', text: 'Então vamos lutar baixinho.' },
      ],
    },
    outro: {
      id: 's23-outro',
      title: 'Jardim dos Casulos',
      lines: [
        { text: 'Cada casulo tem um nome bordado. O último está vazio, com a linha desbotada.' },
        { name: 'Noctis', text: 'Esse é o meu.' },
        { who: 'glacius', text: 'A linha desbotou, mas alguém costurou de novo por cima. Muitas vezes.' },
      ],
    },
  },
  24: {
    intro: {
      id: 's24-intro',
      title: 'Galeria dos Mapas',
      lines: [
        { frame: 'galeria_dos_mapas', text: 'As paredes guardam um mapa para cada noite. Mais de trinta mil. Em todos, a mesma estrela está acesa.' },
        { name: 'Noctis', text: 'Aqui, a noite em que me perdi no mar. Eu gritei por socorro. Achei que ninguém tinha ouvido.' },
        { who: 'aurelion', text: 'É a mesma noite em que o Prisma se partiu.' },
      ],
    },
    outro: {
      id: 's24-outro',
      title: 'Galeria dos Mapas',
      lines: [
        { name: 'Noctis', text: 'Ela ouviu. Um estilhaço caiu bem aqui e, quando ela me respondeu, ele brotou.' },
        { who: 'aurelion', text: 'O Prisma despertou sem o Invocador?' },
        { name: 'Noctis', text: 'Despertou porque alguém respondeu a um chamado. Qualquer um pode.' },
      ],
    },
  },
  25: {
    intro: {
      id: 's25-intro',
      title: 'O Céu de Casa',
      lines: [
        { name: 'Élia', text: 'Mais uma noite. Mais uma luz. Ele precisa achar o caminho.' },
        { name: 'Noctis', text: 'Mestra. Sou eu.' },
        { name: 'Élia', text: 'Não chegue perto da estrela! Se ela apagar, ele não volta.' },
        { name: 'Noctis', text: 'Ela esqueceu o meu rosto. Mas não esqueceu de me esperar.' },
      ],
    },
    outro: {
      id: 's25-outro',
      title: 'O Céu de Casa',
      lines: [
        { name: 'Élia', portrait: 'boss_elia', text: 'Esse traço torto na borda do mapa... Noctis? Você ainda deixou uma estrela em branco.' },
        { name: 'Noctis', text: 'Eu estava esperando você voltar pra gente dar nome a ela.' },
        { frame: 'a_casa_responde', text: 'Lá embaixo, o farol de Náuria pisca três vezes. Aqui em cima, a Casa responde.' },
        { name: 'Élia', text: 'Invocador, olhe o horizonte. Outras luzes estão se acendendo. Elas aprenderam a responder.' },
      ],
    },
  },
};
