import type { StoryScene } from './story';
import type { StageDef } from './types';

/** Capítulo 7, desligado em release.ts até o 3D dele chegar. As regras novas de cada fase estão em engine.ts. */
export const CHAPTER7 = { id: 7, name: 'A Carta que Faltava', stageIds: [31, 32, 33, 34, 35] };

export const CHAPTER7_STAGES: StageDef[] = [
  {
    id: 31,
    name: 'Balcão de Entrada',
    subtitle: 'Fenda 7-1 · 5 Ondas · Carimbo',
    theme: 'meadow',
    difficulty: 2,
    rewardFirst: 660,
    rewardRepeat: 40,
    essenceReward: 1210,
    bossName: 'Mestre Carimbo',
    tip: 'Ficou carimbado? Arraste até um inimigo e devolva a marca!',
    rule: { name: 'Devolução', desc: 'Um aliado recebe um carimbo que vai estourar. Arraste-o até um inimigo para passar a marca.', stampEvery: 9 },
    recommendedLevel: 30,
    statScale: 26.5,
    atkScale: 28,
    miniBoss: 'Toc Apressado',
    waves: [
      [{ archetype: 'toc_stamp', count: 3 }],
      [{ archetype: 'toc_stamp', count: 2 }, { archetype: 'letter_gull', count: 2 }],
      [{ archetype: 'toc_stamp', count: 2, variant: 'veloz' }, { archetype: 'cactus_sprout', count: 2 }],
      [{ archetype: 'toc_stamp', count: 3, variant: 'blindado' }, { archetype: 'dobra_paper', count: 1 }],
      [{ archetype: 'toc_stamp', count: 1, isCaptain: true, name: 'Mestre Carimbo' }, { archetype: 'dobra_paper', count: 2 }],
    ],
  },
  {
    id: 32,
    name: 'Varal de Secagem',
    subtitle: 'Fenda 7-2 · 5 Ondas · Varal',
    theme: 'crystal',
    difficulty: 2,
    rewardFirst: 580,
    rewardRepeat: 40,
    essenceReward: 1240,
    bossName: 'Dobra-Mãe',
    tip: 'Esquive na hora certa: sua cópia de papel atrai os golpes!',
    rule: { name: 'Papel-carbono', desc: 'Uma Esquiva Perfeita deixa uma cópia sua, que atrai os golpes por alguns segundos.', carbonCopy: true },
    recommendedLevel: 30,
    statScale: 26.8,
    atkScale: 28.7,
    miniBoss: 'Dobra Rasgada',
    waves: [
      [{ archetype: 'dobra_paper', count: 3 }],
      [{ archetype: 'dobra_paper', count: 2 }, { archetype: 'toc_stamp', count: 2 }],
      [{ archetype: 'dobra_paper', count: 2, variant: 'gigante' }, { archetype: 'puffer_pearl', count: 2 }],
      [{ archetype: 'dobra_paper', count: 3, variant: 'veloz' }, { archetype: 'crab_frost', count: 1, variant: 'blindado' }],
      [{ archetype: 'dobra_paper', count: 1, isCaptain: true, name: 'Dobra-Mãe' }, { archetype: 'dobra_paper', count: 2 }],
    ],
  },
  {
    id: 33,
    name: 'Sala dos Rolos',
    subtitle: 'Fenda 7-3 · 5 Ondas · Tinta',
    theme: 'altar',
    difficulty: 3,
    rewardFirst: 740,
    rewardRepeat: 40,
    essenceReward: 1270,
    bossName: 'Rolo',
    tip: 'Pisou na tinta? Faça um Elo: as poças viram cura!',
    rule: { name: 'Tinta Fresca', desc: 'As poças de tinta machucam quem ficar nelas. Um Elo as transforma em cura por alguns segundos.', inkEvery: 6 },
    recommendedLevel: 30,
    statScale: 26.6,
    atkScale: 29.2,
    miniBoss: 'Borrão Teimoso',
    waves: [
      [{ archetype: 'toc_stamp', count: 2 }, { archetype: 'drake_ash', count: 1 }],
      [{ archetype: 'dobra_paper', count: 3, variant: 'veloz' }],
      [{ archetype: 'crab_frost', count: 2, variant: 'blindado' }, { archetype: 'toc_stamp', count: 2 }],
      [{ archetype: 'toc_stamp', count: 2, variant: 'explosivo' }, { archetype: 'dobra_paper', count: 2 }],
      [{ archetype: 'rolo_ink', count: 1, isCaptain: true, name: 'Rolo' }, { archetype: 'toc_stamp', count: 2 }],
    ],
  },
  {
    id: 34,
    name: 'Arquivo das Vias',
    subtitle: 'Fenda 7-4 · 5 Ondas · Chapas',
    theme: 'altar',
    difficulty: 3,
    rewardFirst: 580,
    rewardRepeat: 40,
    essenceReward: 1300,
    bossName: 'Arquivista',
    tip: 'Leve um aliado a cada alavanca, ou chame o Guardião, para erguer as chapas.',
    rule: { name: 'Peso de Papel', desc: 'Em cada onda, duas chapas cortam pela metade o dano nos inimigos. Toque as duas alavancas ou chame o Guardião para erguê-las.', plates: true },
    recommendedLevel: 30,
    statScale: 25.2,
    atkScale: 28.5,
    miniBoss: 'Traça de Aço',
    waves: [
      [{ archetype: 'dobra_paper', count: 2 }, { archetype: 'toc_stamp', count: 1 }],
      [{ archetype: 'crab_frost', count: 2 }, { archetype: 'dobra_paper', count: 2 }],
      [{ archetype: 'toc_stamp', count: 2, variant: 'gigante' }, { archetype: 'dobra_paper', count: 2 }],
      [{ archetype: 'crab_frost', count: 2, variant: 'blindado' }, { archetype: 'dobra_paper', count: 2, variant: 'explosivo' }],
      [{ archetype: 'crab_frost', count: 1, isCaptain: true, name: 'Arquivista' }, { archetype: 'toc_stamp', count: 2 }],
    ],
  },
  {
    id: 35,
    name: 'Última Tiragem',
    subtitle: 'Fenda 7-5 · 5 Ondas · Chefe Supremo',
    theme: 'meadow',
    difficulty: 3,
    rewardFirst: 1650,
    rewardRepeat: 40,
    essenceReward: 1350,
    bossName: 'Dona Nani',
    tip: 'Quebre o escudo das cópias de chapéu roxo: cada uma tira vida de Nani!',
    rule: { name: 'Prova de Impressão', desc: 'Cada cópia que perde o escudo desaparece e tira uma parte da vida de Dona Nani.' },
    recommendedLevel: 30,
    statScale: 23.7,
    atkScale: 26.1,
    miniBoss: 'Prova Borrada',
    waves: [
      [{ archetype: 'toc_stamp', count: 2, variant: 'veloz' }, { archetype: 'dobra_paper', count: 2 }],
      [{ archetype: 'dobra_paper', count: 2 }, { archetype: 'drake_ash', count: 1 }],
      [{ archetype: 'toc_stamp', count: 2, variant: 'gigante' }, { archetype: 'dobra_paper', count: 2 }],
      [{ archetype: 'toc_stamp', count: 2, variant: 'explosivo' }, { archetype: 'crab_frost', count: 2, variant: 'blindado' }],
      [{ archetype: 'boss_nani', count: 1, isBoss: true, name: 'Dona Nani' }, { archetype: 'nani_proof', count: 2 }],
    ],
  },
];

export const CHAPTER7_STORY: Record<number, { intro: StoryScene; outro: StoryScene }> = {
  31: {
    intro: {
      id: 's31-intro',
      title: 'Capítulo 7 · A Carta que Faltava',
      lines: [
        { frame: 'o_verso_da_carta', text: 'Chegou o dia do carimbo. Antes de postar a carta, o ratinho empresta o verso a uma passageira.' },
        { name: 'Ratinho', text: 'Pode escrever aqui. Só usei duas palavras.' },
        { name: 'Vico', text: 'Esse lacre… É a carta que eu li ontem!' },
        { text: 'Três luzes respondem. Os Tocs começam a saltar.' },
        { name: 'Vico', text: 'Arraste o aliado carimbado até um inimigo. Passe a marca antes que estoure!' },
      ],
    },
    outro: {
      id: 's31-outro',
      title: 'Balcão de Entrada',
      lines: [
        { text: 'A prensa cospe centenas de folhas. Em todas elas, “Chegamos bem”.' },
        { name: 'Menina', text: 'Mas eu perguntei à mamãe em qual estação eu desço.' },
        { name: 'Vico', text: 'Vamos procurar a resposta.' },
      ],
    },
  },
  32: {
    intro: {
      id: 's32-intro',
      title: 'Varal de Secagem',
      lines: [
        { name: 'Leque', text: 'Ensaiei um discurso pra hoje. Acho que vou só… soprar.' },
        { text: 'As Dobras levantam voo. A tinta deixa uma sombra no papel.' },
        { name: 'Leque', text: 'Uma Esquiva Perfeita deixa uma cópia sua. Ela atrai os golpes por uns segundos!' },
      ],
    },
    outro: {
      id: 's32-outro',
      title: 'Varal de Secagem',
      lines: [
        { name: 'Leque', text: 'Olha contra a luz. Aqui dizia “Que horas você volta?”.' },
        { name: 'Vico', text: 'Cada estação confirma a entrega. A fenda pede outra cópia.' },
        { name: 'Menina', text: 'Estão escrevendo por cima das nossas cartas!' },
      ],
    },
  },
  33: {
    intro: {
      id: 's33-intro',
      title: 'Sala dos Rolos',
      lines: [
        { name: 'Rolo', text: 'Eu passo o rolo pra limpar. Aí sai mais tinta!' },
        { name: 'Caldo', text: 'Conheço essa mistura. Faça um Elo e as poças vão curar o grupo!' },
      ],
    },
    outro: {
      id: 's33-outro',
      title: 'Sala dos Rolos',
      lines: [
        { name: 'Rolo', text: 'A primeira folha ficou no arquivo. Dona Nani não deixa ninguém tirar de lá.' },
        { name: 'Menina', text: 'Minha tia? Ela sempre guarda as cartas da mamãe no chapéu.' },
      ],
    },
  },
  34: {
    intro: {
      id: 's34-intro',
      title: 'Arquivo das Vias',
      lines: [
        { frame: 'a_marca_no_papel', text: 'Pino encontra uma ponta da carta sob duas chapas. No verso, um círculo de tinta.' },
        { name: 'Pino', text: 'Chame o Guardião pra levantar as duas chapas.' },
        { name: 'Pino', text: 'Ou arraste um aliado pra cada alavanca. Uma de cada vez também vale!' },
      ],
    },
    outro: {
      id: 's34-outro',
      title: 'Arquivo das Vias',
      lines: [
        { name: 'Dona Nani', text: 'Essa marca é da minha irmã. Desde a cheia, nem uma notícia.' },
        { name: 'Vico', text: 'Tem um recado embaixo. Preciso virar a folha.' },
        { name: 'Dona Nani', text: 'E se a marca sumir quando eu desligar?' },
      ],
    },
  },
  35: {
    intro: {
      id: 's35-intro',
      title: 'Última Tiragem',
      lines: [
        { text: 'Nani dobra um chapéu roxo. Outra Nani surge e põe a prensa pra rodar.' },
        { name: 'Menina', text: 'Minha tia usa o branco!' },
        { name: 'Vico', text: 'Quebre os escudos das cópias de roxo. Cada uma que some enfraquece a original!' },
      ],
    },
    outro: {
      id: 's35-outro',
      title: 'Última Tiragem',
      lines: [
        { text: 'Vico vira a carta. A menina lê o recado da mãe.' },
        { name: 'Menina', text: 'Desce na próxima. Estou de guarda-chuva amarelo.' },
        { frame: 'guarda_chuva_amarelo', text: 'Do outro lado da janela, um guarda-chuva amarelo se abre. Nani solta a alavanca.' },
        { name: 'Menina', text: 'Tia, você vem também?' },
        { name: 'Dona Nani', portrait: 'boss_nani', text: 'Vou. Dessa vez, eu mesma entrego a resposta.' },
        { text: 'Nani guarda a carta no chapéu. Cada estação volta a responder à sua própria mensagem.' },
      ],
    },
  },
};
