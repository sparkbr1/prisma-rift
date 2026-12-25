import type { StoryScene } from './story';
import type { StageDef } from './types';

/** Capítulo 6, desligado em release.ts até o 3D dele chegar. As regras novas de cada fase estão em engine.ts. */
export const CHAPTER6 = { id: 6, name: 'A Estação que Ninguém Ouvia', stageIds: [26, 27, 28, 29, 30] };

export const CHAPTER6_STAGES: StageDef[] = [
  {
    id: 26,
    name: 'Correio de Sal',
    subtitle: 'Fenda 6-1 · 5 Ondas · Correio',
    theme: 'meadow',
    difficulty: 2,
    rewardFirst: 640,
    rewardRepeat: 40,
    essenceReward: 1040,
    bossName: 'Carteiro-Mor',
    tip: 'Pegue o orbe com selo! Ele enche o Prisma de quem pegar.',
    rule: { name: 'Carta Urgente', desc: 'O orbe com selo enche todo o Prisma do aliado que o pegar.', letterEvery: 10 },
    recommendedLevel: 30,
    statScale: 27.5,
    atkScale: 28.6,
    miniBoss: 'Selinho Extraviado',
    waves: [
      [
        { archetype: 'letter_gull', count: 3 },
      ],
      [
        { archetype: 'letter_gull', count: 2 },
        { archetype: 'crab_frost', count: 2 },
      ],
      [
        { archetype: 'letter_gull', count: 2, variant: 'veloz' },
        { archetype: 'puffer_pearl', count: 2 },
      ],
      [
        { archetype: 'letter_gull', count: 3, variant: 'blindado' },
        { archetype: 'wisp_storm', count: 1 },
      ],
      [
        { archetype: 'letter_gull', count: 1, isCaptain: true, name: 'Carteiro-Mor' },
        { archetype: 'letter_gull', count: 2 },
      ],
    ],
  },
  {
    id: 27,
    name: 'Jardim dos Sinais',
    subtitle: 'Fenda 6-2 · 5 Ondas · Jardim',
    theme: 'meadow',
    difficulty: 2,
    rewardFirst: 560,
    rewardRepeat: 40,
    essenceReward: 1070,
    bossName: 'Guarda-Sinal',
    tip: 'Arraste um aliado até a flor aberta: ela dá escudo!',
    rule: { name: 'Via Livre', desc: 'Uma flor se abre de tempos em tempos. O aliado que chegar nela ganha escudo.', bloomEvery: 9 },
    recommendedLevel: 30,
    statScale: 25.1,
    atkScale: 27.35,
    miniBoss: 'Brotim Teimoso',
    waves: [
      [
        { archetype: 'cactus_sprout', count: 3 },
      ],
      [
        { archetype: 'cactus_sprout', count: 2 },
        { archetype: 'letter_gull', count: 2 },
      ],
      [
        { archetype: 'cactus_sprout', count: 2, variant: 'gigante' },
        { archetype: 'letter_gull', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'cactus_sprout', count: 3, variant: 'blindado' },
        { archetype: 'slime_moss', count: 2 },
      ],
      [
        { archetype: 'cactus_sprout', count: 1, isCaptain: true, name: 'Guarda-Sinal' },
        { archetype: 'cactus_sprout', count: 2 },
      ],
    ],
  },
  {
    id: 28,
    name: 'Túnel da Bitola',
    subtitle: 'Fenda 6-3 · 5 Ondas · Túnel',
    theme: 'altar',
    difficulty: 3,
    rewardFirst: 720,
    rewardRepeat: 40,
    essenceReward: 1100,
    bossName: 'Bitola',
    tip: 'Saia da faixa! Se a broca não pegar ninguém, ela prende no sal e Bitola leva muito mais dano.',
    rule: { name: 'Broca Presa', desc: 'A investida que erra todo mundo prende a broca: Bitola fica atordoada.' },
    recommendedLevel: 30,
    statScale: 24.7,
    atkScale: 27,
    miniBoss: 'Escoradora Zangada',
    waves: [
      [
        { archetype: 'cactus_sprout', count: 2 },
        { archetype: 'drake_ash', count: 1 },
      ],
      [
        { archetype: 'letter_gull', count: 3, variant: 'veloz' },
      ],
      [
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
        { archetype: 'cactus_sprout', count: 2 },
      ],
      [
        { archetype: 'cactus_sprout', count: 2, variant: 'explosivo' },
        { archetype: 'letter_gull', count: 2 },
      ],
      [
        { archetype: 'mole_drill', count: 1, isCaptain: true, name: 'Bitola' },
        { archetype: 'letter_gull', count: 2 },
      ],
    ],
  },
  {
    id: 29,
    name: 'Plataforma Submersa',
    subtitle: 'Fenda 6-4 · 5 Ondas · Trem',
    theme: 'crystal',
    difficulty: 3,
    rewardFirst: 560,
    rewardRepeat: 40,
    essenceReward: 1130,
    bossName: 'Freio da Maré',
    tip: 'O trem avisa antes de passar. Faça um Elo para desviar o próximo!',
    rule: { name: 'Troca de Via', desc: 'O trem cruza a plataforma. Um Elo o desvia, e ele quebra parte dos escudos inimigos.', trainEvery: 10 },
    recommendedLevel: 30,
    statScale: 26.1,
    atkScale: 28.2,
    miniBoss: 'Vigia do Cais',
    waves: [
      [
        { archetype: 'puffer_pearl', count: 2 },
        { archetype: 'letter_gull', count: 1 },
      ],
      [
        { archetype: 'crab_frost', count: 2 },
        { archetype: 'letter_gull', count: 2 },
      ],
      [
        { archetype: 'cactus_sprout', count: 2 },
        { archetype: 'puffer_pearl', count: 2, variant: 'veloz' },
      ],
      [
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
        { archetype: 'letter_gull', count: 2, variant: 'explosivo' },
      ],
      [
        { archetype: 'crab_frost', count: 1, isCaptain: true, name: 'Freio da Maré' },
        { archetype: 'puffer_pearl', count: 2 },
      ],
    ],
  },
  {
    id: 30,
    name: 'A Última Parada',
    subtitle: 'Fenda 6-5 · 5 Ondas · Chefe Supremo',
    theme: 'meadow',
    difficulty: 3,
    rewardFirst: 1600,
    rewardRepeat: 40,
    essenceReward: 1180,
    bossName: 'Dona Bruma',
    tip: 'Quebre o escudo dela para calar o apito: as investidas param na hora!',
    rule: { name: 'Pausa no Apito', desc: 'Quebrar o escudo de Dona Bruma interrompe todas as investidas marcadas.' },
    recommendedLevel: 30,
    statScale: 22,
    atkScale: 24.8,
    miniBoss: 'Sinaleiro Perdido',
    waves: [
      [
        { archetype: 'letter_gull', count: 2, variant: 'veloz' },
        { archetype: 'cactus_sprout', count: 2 },
      ],
      [
        { archetype: 'letter_gull', count: 2 },
        { archetype: 'drake_ash', count: 2 },
      ],
      [
        { archetype: 'cactus_sprout', count: 2, variant: 'gigante' },
        { archetype: 'letter_gull', count: 2 },
      ],
      [
        { archetype: 'cactus_sprout', count: 2, variant: 'explosivo' },
        { archetype: 'crab_frost', count: 2, variant: 'blindado' },
      ],
      [
        { archetype: 'boss_bruma', count: 1, isBoss: true, name: 'Dona Bruma' },
        { archetype: 'letter_gull', count: 2 },
      ],
    ],
  },
];

/** Os sete heróis do terceiro elenco falam por `name`: aparecem mesmo para quem nunca os invocou. */
export const CHAPTER6_STORY: Record<number, { intro: StoryScene; outro: StoryScene }> = {
  26: {
    intro: {
      id: 's26-intro',
      title: 'Capítulo 6 · A Estação que Ninguém Ouvia',
      lines: [
        { frame: 'chegada_a_estacao', text: 'O farol pisca três vezes. A Casa responde. Nas salinas, todas as estações fazem o mesmo.' },
        { name: 'Vico', text: 'Três luzes. Mas aqui no trilho eu conto quatro batidas.' },
        { name: 'Tuca', text: 'Vou tentar a alavanca do correio. Um tiro só!' },
        { text: 'A alavanca vira. Uma revoada de Selinhos cobre a plataforma.' },
        { name: 'Tuca', text: 'Pegue o orbe com selo! Quem pegar fica com o Prisma cheio.' },
      ],
    },
    outro: {
      id: 's26-outro',
      title: 'Correio de Sal',
      lines: [
        { name: 'Tuca', text: 'Abri dez envelopes. É a mesma carta. Olha o carimbo!' },
        { name: 'Vico', text: 'Amanhã? A fenda adiantou o correio em um dia.' },
        { name: 'Tuca', text: 'E pra quem a gente entrega? O endereço é um desenho de uma flor.' },
      ],
    },
  },
  27: {
    intro: {
      id: 's27-intro',
      title: 'Jardim dos Sinais',
      lines: [
        { name: 'Fito', text: 'É aquela flor ali. Ih, ela tem botas!' },
        { text: 'Os Brotins erguem os braços. As flores se abrem, uma de cada vez.' },
        { name: 'Fito', text: 'Arraste um aliado até a flor aberta. Ela dá escudo!' },
      ],
    },
    outro: {
      id: 's27-outro',
      title: 'Jardim dos Sinais',
      lines: [
        { name: 'Fito', text: 'Meu ímã puxou um bilhete de metal das raízes.' },
        { name: 'Vico', text: 'Conheço essa estação. Sumiu do mapa depois da cheia.' },
        { name: 'Fito', text: 'O trilho desce por aqui. Pisa de leve.' },
      ],
    },
  },
  28: {
    intro: {
      id: 's28-intro',
      title: 'Túnel da Bitola',
      lines: [
        { text: 'Um passo. A toupeira abaixa a cabeça. O teto solta uma chuva de sal.' },
        { name: 'Malho', text: 'Bitola está protegendo o túnel. Eu seguro a viga!' },
        { name: 'Malho', text: 'Todo mundo fora da faixa! Se a broca errar todos, ela prende no sal.' },
      ],
    },
    outro: {
      id: 's28-outro',
      title: 'Túnel da Bitola',
      lines: [
        { text: 'Malho firma a última escora e bate três vezes na bigorna.' },
        { name: 'Vico', text: 'Espera. A quarta veio do outro lado.' },
        { name: 'Malho', text: 'Tem gente lá embaixo. Bitola, mostra o caminho?' },
      ],
    },
  },
  29: {
    intro: {
      id: 's29-intro',
      title: 'Plataforma Submersa',
      lines: [
        { frame: 'plataforma_submersa', text: 'Boia emerge numa bolsa de ar. Um ratinho de cachecol vermelho acena do cais.' },
        { name: 'Boia', text: 'Achei os passageiros! Mas o teto racha toda vez que o trem passa.' },
        { name: 'Vulco', text: 'Os freios da linha auxiliar congelaram. Deixa que eu aqueço.' },
        { name: 'Boia', text: 'Faça um Elo pra desviar a próxima investida do trem!' },
      ],
    },
    outro: {
      id: 's29-outro',
      title: 'Plataforma Submersa',
      lines: [
        { name: 'Vulco', text: 'Deu certo! O trem entrou no desvio. Por que ela ainda está correndo?' },
        { name: 'Boia', text: 'Dona Bruma prometeu buscar quem ficasse pra trás.' },
        { name: 'Dona Bruma', text: 'Outra luz! Aguentem firme, já estou indo!' },
      ],
    },
  },
  30: {
    intro: {
      id: 's30-intro',
      title: 'A Última Parada',
      lines: [
        { name: 'Sólon', text: 'Medi o intervalo. As estações só repetem as três luzes do farol.' },
        { name: 'Vico', text: 'A fenda faz a Bruma ouvir um pedido de socorro a cada resposta.' },
        { name: 'Dona Bruma', text: 'Eu prometi. Ninguém fica pra trás!' },
        { name: 'Vico', text: 'Precisamos de silêncio. Quebre o escudo dela pra parar as investidas!' },
      ],
    },
    outro: {
      id: 's30-outro',
      title: 'A Última Parada',
      lines: [
        { text: 'O apito se cala. Uma quarta batida. Bruma encosta o focinho no trilho.' },
        { name: 'Dona Bruma', portrait: 'boss_bruma', text: 'Ainda querem que eu vá buscar vocês?' },
        { name: 'Ratinho', text: 'A gente só queria que você abrisse a porta.' },
        { text: 'Bitola abre a saída. Bruma baixa a grade do peito como uma rampa.' },
        { frame: 'chegamos_bem', text: 'O ratinho entrega a Vico a carta que vai mandar amanhã.' },
        { name: 'Vico', text: 'Chegamos bem.' },
      ],
    },
  },
};
