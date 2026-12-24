import type { CreatureVisualId, OwnedCreature } from './types';

export interface StoryLine {
  /** Criatura que fala. Sem ela, usa `name`. Sem os dois, é narração. */
  who?: CreatureVisualId;
  name?: string;
  text: string;
  /** Quadro que ocupa a cena desta fala até o fim. Arquivos em src/assets/ui/historia. */
  frame?: StoryFrame;
  /** Retrato de um inimigo já livre da fenda. Arquivos salvo_<id>.webp na mesma pasta. */
  portrait?: SavedPortrait;
}

export type StoryFrame = 'noite_partida' | 'gemeas' | 'torre';
export type SavedPortrait = 'golem_moss' | 'boss_crystal_archon' | 'boss_solar_dragon';

export interface StoryScene {
  id: string;
  title: string;
  lines: StoryLine[];
}

/** Cenas da campanha, por ID de fase. Falam as criaturas do time inicial, e Raijin Kiba aparece como convidado. */
export const STAGE_STORY: Record<number, { intro: StoryScene; outro: StoryScene }> = {
  1: {
    intro: {
      id: 'c1-1-intro',
      title: 'Capítulo 1 · A Luz Partida',
      lines: [
        { text: 'O Prisma que iluminava o mundo se partiu. Quem chega perto demais das fendas esquece quem é.' },
        { who: 'kitsune_sol', text: 'Você me ouviu? Faz cem anos que ninguém responde! Vem, Invocador, tem uma fenda ali na frente!' },
        { who: 'zephyra', text: 'E tem algo enorme lá no fundo. Por que ele está de costas pra gente?' },
        { who: 'kitsune_sol', text: '...Acho que ele está protegendo alguma coisa.' },
      ],
    },
    outro: {
      id: 'c1-1-outro',
      title: 'Planície de Brisa',
      lines: [
        { name: 'Golem de Musgo', portrait: 'golem_moss', text: 'Ninho. Bem?' },
        { who: 'zephyra', text: 'Está. Os três ovos.' },
        { name: 'Golem de Musgo', portrait: 'golem_moss', text: 'Três. ...Um. Dois. Três.' },
        { who: 'kitsune_sol', text: 'Ele não era mau. Só tinha esquecido que não precisava ter medo.' },
      ],
    },
  },
  2: {
    intro: {
      id: 'c1-2-intro',
      title: 'Lago de Cristal',
      lines: [
        { who: 'glacius', text: 'Não olhe muito tempo para a água. O lago mostra as suas lembranças.' },
        { who: 'kitsune_sol', text: 'Glacius? Você parou de andar.' },
        { who: 'glacius', text: 'Vi o dia em que cheguei perto e não foi o bastante. ...Fique atrás do meu escudo. Hoje vai ser.' },
      ],
    },
    outro: {
      id: 'c1-2-outro',
      title: 'Lago de Cristal',
      lines: [
        { name: 'Arconte de Cristal', portrait: 'boss_crystal_archon', text: 'As memórias estão a salvo. Obrigado, pequeno casco.' },
        { who: 'glacius', text: 'Ninguém ficou para trás.' },
        { name: 'Arconte de Cristal', portrait: 'boss_crystal_archon', text: 'E você, Invocador... por que voltou?' },
        { who: 'zephyra', text: 'Voltou? Mas a gente nunca esteve aqui.' },
      ],
    },
  },
  3: {
    intro: {
      id: 'c1-3-intro',
      title: 'Altar do Dragão Solar',
      lines: [
        { who: 'aurelion', text: 'Invocador, antes de entrar você precisa saber. Drakon é meu irmão.' },
        { who: 'aurelion', text: 'Juramos proteger o Prisma juntos. Quando ele se partiu, Drakon segurou o peso sozinho.' },
        { who: 'kitsune_sol', text: 'Então a gente não veio lutar com ele. A gente veio buscar ele.' },
      ],
    },
    outro: {
      id: 'c1-3-outro',
      title: 'Altar do Dragão Solar',
      lines: [
        { name: 'Drakon Solar', portrait: 'boss_solar_dragon', text: 'Aurelion... Você demorou.' },
        { who: 'aurelion', text: 'Eu sei. Descansa. Agora eu seguro.' },
        { name: 'Drakon Solar', portrait: 'boss_solar_dragon', text: 'Leve o estilhaço, Invocador. E escute: a luz não se quebrou. Alguém a quebrou por amor.' },
        { text: 'Ao longe, a Torre do Eco se acende. Alguém está chamando lá de dentro.' },
      ],
    },
  },
  4: {
    intro: {
      id: 'c2-1-intro',
      title: 'Capítulo 2 · O Sétimo Tambor',
      lines: [
        { text: 'O estilhaço de Drakon aponta para o norte. No caminho, um rio inteiro congelou no meio da correnteza.' },
        { who: 'zephyra', text: 'Shh. Escutem. Tem alguém cantando embaixo do gelo.' },
        { who: 'glacius', text: 'Não é canto. É um chamado. Ela está procurando alguém.' },
      ],
    },
    outro: {
      id: 'c2-1-outro',
      title: 'Nascente Gelada',
      lines: [
        { name: 'Serpente Glacial', text: 'Congelei o rio para ela não ir embora com a água.' },
        { who: 'kitsune_sol', text: 'Ela quem?' },
        { name: 'Serpente Glacial', text: 'Minha irmã. ...Eu esqueci o nome dela. Como eu pude esquecer o nome dela?' },
        { who: 'glacius', text: 'Então a gente ajuda você a lembrar.' },
      ],
    },
  },
  5: {
    intro: {
      id: 'c2-2-intro',
      title: 'Gruta das Gêmeas',
      lines: [
        { name: 'Serpente Glacial', text: 'É aqui. Ela está aqui. Mas a fenda também está.' },
        { who: 'zephyra', text: 'As duas estão ficando estranhas de novo... Elas não se reconhecem!' },
        { who: 'kitsune_sol', text: 'Então vamos segurar as duas até elas lembrarem!' },
      ],
    },
    outro: {
      id: 'c2-2-outro',
      title: 'Gruta das Gêmeas',
      lines: [
        { name: 'Serpente Gêmea', text: '...Neve?' },
        { name: 'Serpente Glacial', text: 'Neve. Esse é o meu nome. E você é Geada.' },
        { frame: 'gemeas', text: 'As duas se enrolam uma na outra e dormem. Pela primeira vez, o gelo da gruta começa a derreter.' },
        { who: 'zephyra', text: 'Eu não estou chorando. É o gelo.' },
      ],
    },
  },
  6: {
    intro: {
      id: 'c2-3-intro',
      title: 'Olho da Tempestade',
      lines: [
        { who: 'raijin_kiba', text: 'Alto. Este céu é meu dever. Eu carrego seis tambores.' },
        { who: 'kitsune_sol', text: 'Raijin Kiba! Mas a lenda fala em sete.' },
        { who: 'raijin_kiba', text: 'O sétimo era de um amigo. Ele ficou no olho da tempestade para nós podermos fugir. Hoje eu volto.' },
      ],
    },
    outro: {
      id: 'c2-3-outro',
      title: 'Olho da Tempestade',
      lines: [
        { name: 'Soberano da Tempestade', text: 'Seis batidas. Eu contei todas as noites. Seis batidas.' },
        { who: 'raijin_kiba', text: 'Faltava a sua, irmão.' },
        { text: 'Um trovão, baixo e calmo. Depois de cem anos, sete tambores tocam juntos.' },
        { name: 'Soberano da Tempestade', text: 'Invocador. Naquela noite, foi você quem me pediu para ficar. Suba a Torre. Você precisa ouvir.' },
      ],
    },
  },
  7: {
    intro: {
      id: 'c3-1-intro',
      title: 'Capítulo 3 · A Voz na Torre',
      lines: [
        { text: 'A fenda da Torre leva a um lugar conhecido. A mesma planície, cem anos antes.' },
        { who: 'zephyra', text: 'É tudo feito de lembrança. Até os monstros são só eco.' },
        { who: 'kitsune_sol', text: '...Eu conheço esse dia. Eu estava aqui.' },
      ],
    },
    outro: {
      id: 'c3-1-outro',
      title: 'Eco da Planície',
      lines: [
        { name: 'Eco', text: '"Suas chamas estão se apagando, Kitsune. Me deixa ajudar."' },
        { who: 'glacius', text: 'Essa voz de novo. A sua, Invocador.' },
        { who: 'kitsune_sol', text: 'Não olha pra mim assim. Eu ia contar. Eu só não sabia como.' },
      ],
    },
  },
  8: {
    intro: {
      id: 'c3-2-intro',
      title: 'Eco do Lago',
      lines: [
        { who: 'aurelion', text: 'O Arconte perguntou por que você voltou. Agora eu entendo a pergunta.' },
        { who: 'glacius', text: 'O lago guardou o que você deixou aqui. Você deixou de propósito.' },
      ],
    },
    outro: {
      id: 'c3-2-outro',
      title: 'Eco do Lago',
      lines: [
        { name: 'Eco', text: '"Guarde minha memória, Arconte. Se eu lembrar, vou querer desfazer. E ela apaga."' },
        { who: 'kitsune_sol', text: 'Eu era a chama do Prisma. Quando a luz enfraqueceu, eu comecei a sumir junto.' },
        { who: 'kitsune_sol', frame: 'noite_partida', text: 'Você quebrou o Prisma para eu não apagar.' },
      ],
    },
  },
  9: {
    intro: {
      id: 'c3-3-intro',
      title: 'A Noite Partida',
      lines: [
        { text: 'O último andar da lembrança. O Prisma ainda está inteiro, e a mão estendida para ele é a sua.' },
        { who: 'aurelion', text: 'Meu irmão segurou o céu para dar tempo a você. Este eco dele não vai deixar ninguém passar.' },
        { who: 'kitsune_sol', text: 'Então a gente passa juntos. Dessa vez, ninguém fica para trás.' },
      ],
    },
    outro: {
      id: 'c3-3-outro',
      title: 'A Noite Partida',
      lines: [
        { name: 'Eco', text: '"Uma luz só não alcança todo mundo. Mas mil estilhaços alcançam."' },
        { who: 'kitsune_sol', text: 'Eu tinha nove caudas. Gastei seis procurando você. Uma cada vez que eu quase esqueci o seu rosto.' },
        { who: 'kitsune_sol', frame: 'torre', text: 'Faria de novo. Agora vem. Ainda tem muita fenda para acender.' },
        { text: 'Lá fora, cada estilhaço do céu brilha um pouco mais forte. Eles nunca foram pedaços. São sementes.' },
      ],
    },
  },
};

/** Lembranças da Torre do Eco, liberadas ao bater o recorde nestes andares. */
export const TOWER_STORY: Record<number, StoryScene> = {
  1: {
    id: 'eco-1',
    title: 'Eco · Andar 1',
    lines: [
      { name: 'Eco', text: '"...se você estiver me ouvindo, responda. Por favor."' },
      { who: 'kitsune_sol', text: 'Invocador... essa voz é a sua.' },
    ],
  },
  5: {
    id: 'eco-5',
    title: 'Eco · Andar 5',
    lines: [
      { name: 'Eco', text: '"Eu não vou te esquecer. Nem que eu precise partir o céu."' },
      { who: 'glacius', text: 'Conheço esse tom. É o de quem está prestes a perder alguém.' },
    ],
  },
  10: {
    id: 'eco-10',
    title: 'Eco · Andar 10',
    lines: [
      { text: 'Tambores ao longe. Seis batidas juntas. Depois, uma sétima, sozinha.' },
      { name: 'Eco', text: '"O sétimo ficou para trás. Ele escolheu ficar."' },
    ],
  },
  15: {
    id: 'eco-15',
    title: 'Eco · Andar 15',
    lines: [
      { name: 'Eco', text: '"Uma luz só não alcança todo mundo. Mas mil estilhaços alcançam."' },
      { who: 'zephyra', text: 'Espera. Quem falou isso... não parecia triste.' },
    ],
  },
  20: {
    id: 'eco-20',
    title: 'Eco · Andar 20',
    lines: [
      { name: 'Eco', text: '"Drakon, segure até eu voltar. Aurelion não pode saber."' },
      { who: 'aurelion', text: '...Você pediu a ele. Foi você.' },
    ],
  },
  30: {
    id: 'eco-30',
    title: 'Eco · Andar 30',
    lines: [
      { name: 'Eco', text: '"Quando eu esquecer, uma raposa vai me achar primeiro. Ela sempre acha."' },
      { who: 'kitsune_sol', frame: 'torre', text: '...Faz cem anos que eu te procuro, sabia?' },
    ],
  },
};

export const SECRET_LEVEL = 10;

export const CREATURE_STORY: Record<CreatureVisualId, { wish: string; secret: string }> = {
  kitsune_sol: {
    wish: 'Quer acender uma chama em cada fenda.',
    secret: 'Tem três caudas e uma dança de nove brasas. Não conta onde foram parar as outras seis.',
  },
  zephyra: {
    wish: 'Quer ver o mundo inteiro lá de cima.',
    secret: 'Tem medo do silêncio. É por isso que nunca para de falar.',
  },
  glacius: {
    wish: 'Quer nunca mais deixar alguém para trás.',
    secret: 'Cada faceta do casco guarda o nome de quem ele já protegeu.',
  },
  voltlynx: {
    wish: 'Quer ser o mais rápido de todos.',
    secret: 'Corre porque, uma única vez, chegou tarde.',
  },
  aurelion: {
    wish: 'Quer trazer o irmão de volta.',
    secret: 'Teme acabar como Drakon, e não admite isso a ninguém.',
  },
  ignis_rex: {
    wish: 'Quer encontrar um rival à altura.',
    secret: 'Renasceu tantas vezes que esqueceu o próprio primeiro nome.',
  },
  tsukimi: {
    wish: 'Quer que todos durmam em paz.',
    secret: 'Não dorme desde a noite em que o Prisma se partiu.',
  },
  raijin_kiba: {
    wish: 'Quer honrar os seis tambores.',
    secret: 'Eram sete. O último tocou sozinho naquela noite.',
  },
  sylphina: {
    wish: 'Quer merecer a própria auréola.',
    secret: 'Desobedeceu aos céus para descer e ajudar.',
  },
  pyropup: {
    wish: 'Quer virar um grande ferreiro.',
    secret: 'Forja presentes escondido para o time todo e finge que os encontrou.',
  },
  coralli: {
    wish: 'Quer reabrir o caminho do mar.',
    secret: 'É herdeira de um trono que não quer.',
  },
  lumina: {
    wish: 'Quer mudar uma previsão.',
    secret: 'Leu nas estrelas como tudo termina. Ainda não contou para ninguém.',
  },
};

export function isSecretUnlocked(owned: OwnedCreature | undefined): boolean {
  return Boolean(owned && (owned.level >= SECRET_LEVEL || owned.stars > 0));
}
