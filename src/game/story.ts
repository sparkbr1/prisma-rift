import { CHAPTER6_ON, CHAPTER7_ON, CHAPTER8_ON, CHAPTER9_ON, CHAPTER10_ON, EXPANSION, releaseRoster } from './release';
import { NEW_HERO_STORY } from './newHeroes';
import { CHAPTER5_STORY } from './chapter5';
import { CHAPTER6_STORY } from './chapter6';
import { CHAPTER7_STORY } from './chapter7';
import { CHAPTER8_STORY } from './chapter8';
import { CHAPTER9_STORY } from './chapter9';
import { CHAPTER10_STORY } from './chapter10';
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

export type StoryFrame = 'segure_o_ceu' | 'o_sopro_dos_irmaos' | 'o_descanso_de_drakon' | 'a_reverencia' | 'ensaio_da_volta' | 'as_duas_sombras' | 'primeiros_aliados' | 'o_portal_se_abre' | 'noite_partida' | 'gemeas' | 'torre' | 'chegada_a_baia' | 'coroa_no_farol' | 'praia_dos_guizos' | 'jardim_dos_casulos' | 'galeria_dos_mapas' | 'a_casa_responde' | 'chegada_a_estacao' | 'plataforma_submersa' | 'chegamos_bem' | 'o_verso_da_carta' | 'a_marca_no_papel' | 'guarda_chuva_amarelo' | 'as_nervuras' | 'o_ultimo_broto' | 'agora_cabe_a_sua';
export type SavedPortrait = 'golem_moss' | 'boss_crystal_archon' | 'boss_solar_dragon' | 'boss_nauria' | 'boss_elia' | 'boss_bruma' | 'boss_nani' | 'boss_cora' | 'boss_balta' | 'bellow_box' | 'glass_duck' | 'bubble_toad' | 'boss_bras' | 'drum_nut' | 'menina' | 'ratinho' | 'rolo_ink' | 'pecker_knock';

/** Quem não luta ao lado do jogador, mas conversa: o rosto vem pelo nome da fala. */
export const TALKERS: Record<string, SavedPortrait> = { Menina: 'menina', Ratinho: 'ratinho', Rolo: 'rolo_ink', Toco: 'pecker_knock', Baqueta: 'drum_nut' };

export interface StoryScene {
  id: string;
  title: string;
  lines: StoryLine[];
}

/** Cenas da campanha, por ID de fase. Falam as criaturas do time inicial, e Raijin Kiba aparece como convidado. */
export const STAGE_STORY: Record<number, { intro: StoryScene; outro: StoryScene }> = {
  ...(EXPANSION ? CHAPTER5_STORY : {}),
  ...(EXPANSION && CHAPTER6_ON ? CHAPTER6_STORY : {}),
  ...(EXPANSION && CHAPTER6_ON && CHAPTER7_ON ? CHAPTER7_STORY : {}),
  ...(EXPANSION && CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON ? CHAPTER8_STORY : {}),
  ...(EXPANSION && CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON && CHAPTER9_ON ? CHAPTER9_STORY : {}),
  ...(EXPANSION && CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON && CHAPTER9_ON && CHAPTER10_ON ? CHAPTER10_STORY : {}),
  1: {
    intro: {
      id: 'c1-1-intro',
      title: 'Capítulo 1 · A Luz Partida',
      lines: [
        { text: 'O Prisma que iluminava o mundo se partiu. Quem chega perto demais das fendas esquece quem é.' },
        { who: 'kitsune_sol', text: 'Você me ouviu? Faz cem anos que ninguém responde! Vem, Invocador, tem uma fenda ali na frente!' },
        { who: 'kitsune_sol', text: 'Tem algo enorme lá no fundo. E está de costas pra gente... Acho que ele está protegendo alguma coisa.' },
      ],
    },
    outro: {
      id: 'c1-1-outro',
      title: 'Planície de Brisa',
      lines: [
        { name: 'Golem de Musgo', portrait: 'golem_moss', text: 'Ninho. Bem?' },
        { who: 'kitsune_sol', text: 'Está! Os três ovos.' },
        { name: 'Golem de Musgo', portrait: 'golem_moss', text: 'Três. ...Um. Dois. Três.' },
        { who: 'kitsune_sol', text: 'Ele não era mau. Só tinha esquecido que não precisava ter medo.' },
        { frame: 'primeiros_aliados', text: 'A fenda brilha mais uma vez. Do outro lado, alguém ouviu o seu chamado.' },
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
  10: {
    intro: {
      id: 's10-intro',
      title: 'Bosque dos Uivos',
      lines: [
        { who: 'zephyra', text: 'Vi a sua luz lá do moinho. Sou a Zephyra, e conheço este bosque de cor.' },
        { who: 'zephyra', text: 'São lobos. Muitos. Mas esse uivo não é de caça.' },
        { who: 'kitsune_sol', text: 'É de chamado. Alguém não voltou para casa.' },
      ],
    },
    outro: {
      id: 's10-outro',
      title: 'Bosque dos Uivos',
      lines: [
        { text: 'A Mãe da Matilha abaixa a cabeça. Atrás dela, no escuro, seis olhinhos piscam.' },
        { who: 'zephyra', text: 'Eram filhotes! Ela só estava entre eles e a fenda.' },
        { who: 'kitsune_sol', text: 'Todo mundo aqui está protegendo alguém. Já reparou?' },
        { frame: 'o_portal_se_abre', text: 'Sobre o lago, um anel antigo desperta. O Portal está aberto.' },
      ],
    },
  },
  11: {
    intro: {
      id: 's11-intro',
      title: 'Escadaria de Cinzas',
      lines: [
        { who: 'glacius', text: 'Os degraus estão quentes. Algo muito grande passou por aqui.' },
        { who: 'aurelion', text: 'Esta escada só se abre para quem fez o juramento. ...Ela se abriu para mim.' },
      ],
    },
    outro: {
      id: 's11-outro',
      title: 'Escadaria de Cinzas',
      lines: [
        { name: 'Sentinela de Cinzas', text: 'Guarda Aurelion. O outro ainda está lá em cima. Ele não deixou ninguém ajudar.' },
        { who: 'kitsune_sol', text: 'O outro? Que outro?' },
        { who: 'aurelion', text: 'No topo eu conto. Prometo.' },
      ],
    },
  },
  12: {
    intro: {
      id: 's12-intro',
      title: 'Ponte de Geada',
      lines: [
        { who: 'zephyra', text: 'A ponte está inteira, mas tem marca de duas caudas no gelo. Uma indo. Uma voltando.' },
        { who: 'glacius', text: 'Quem voltou, voltou sozinha.' },
      ],
    },
    outro: {
      id: 's12-outro',
      title: 'Ponte de Geada',
      lines: [
        { name: 'Guardião da Ponte', text: 'Ela me pediu para não deixar ninguém atravessar. Disse que ia buscar a outra metade.' },
        { who: 'glacius', text: 'Metade de quê?' },
        { name: 'Guardião da Ponte', text: 'Do nome.' },
      ],
    },
  },
  13: {
    intro: {
      id: 's13-intro',
      title: 'Campo dos Trovões',
      lines: [
        { text: 'Os raios caem sempre no mesmo ritmo. Seis, e uma pausa.' },
        { who: 'zephyra', text: 'Parece música. Uma música que esqueceu o final.' },
      ],
    },
    outro: {
      id: 's13-outro',
      title: 'Campo dos Trovões',
      lines: [
        { who: 'kitsune_sol', text: 'A centelha apagou, mas a pausa continua. Escuta: um, dois, três, quatro, cinco, seis...' },
        { who: 'glacius', text: '...e ninguém responde.' },
        { who: 'zephyra', text: 'Então vamos lá responder.' },
      ],
    },
  },
  14: {
    intro: {
      id: 's14-intro',
      title: 'Eco da Matilha',
      lines: [
        { who: 'zephyra', text: 'O mesmo bosque. Mas aqui a matilha ainda está correndo de alguma coisa.' },
        { who: 'kitsune_sol', text: 'Não era de alguma coisa. Era para alguém. Eles vieram me esquentar naquela noite.' },
      ],
    },
    outro: {
      id: 's14-outro',
      title: 'Eco da Matilha',
      lines: [
        { name: 'Eco', text: '"Fiquem com ela até eu voltar. Não deixem ela dormir."' },
        { who: 'zephyra', text: 'Você pediu isso para os lobos, Invocador? Para cuidar da Kitsune?' },
        { who: 'kitsune_sol', text: 'E eles cuidaram. Eu só não lembrava de quem tinha pedido.' },
      ],
    },
  },
  15: {
    intro: {
      id: 's15-intro',
      title: 'Eco da Escadaria',
      lines: [
        { who: 'aurelion', text: 'Eu estava de guarda neste degrau. Vi você passar correndo e não perguntei nada.' },
        { who: 'glacius', text: 'Você confiou.' },
        { who: 'aurelion', text: 'Confiei. É isso que dói.' },
      ],
    },
    outro: {
      id: 's15-outro',
      title: 'Eco da Escadaria',
      lines: [
        { name: 'Eco da Sentinela', text: 'O Invocador subiu. Pediu que o irmão mais novo não soubesse o preço.' },
        { who: 'aurelion', text: 'Drakon sabia de tudo. Ele segurou o céu e ainda me poupou.' },
        { who: 'kitsune_sol', text: 'Só falta um andar. Vamos juntos até o fim.' },
      ],
    },
  },
  16: {
    intro: {
      id: 's16-intro',
      title: 'Capítulo 4 · A Coroa das Marés',
      lines: [
        { frame: 'chegada_a_baia', text: 'Depois da Torre, os estilhaços apontam para o mar. Na praia, alguém assobia sempre a mesma melodia.' },
        { who: 'coralli', text: 'Eu conheço essa cantiga. Era assim que Náuria me chamava para casa.' },
        { who: 'kitsune_sol', text: 'Quem é Náuria?' },
        { who: 'coralli', text: 'A guardiã da passagem. E a minha melhor amiga.' },
      ],
    },
    outro: {
      id: 's16-outro',
      title: 'Baía dos Assobios',
      lines: [
        { name: 'Baiacu', text: 'Fiu... fiu-fiu.' },
        { who: 'coralli', text: 'Eles não estão atacando. Estão repetindo o chamado, para ela não esquecer.' },
        { who: 'zephyra', text: 'Então ela também está perdendo a memória.' },
      ],
    },
  },
  17: {
    intro: {
      id: 's17-intro',
      title: 'Costa das Conchas',
      lines: [
        { who: 'glacius', text: 'As conchas estão todas viradas para dentro. Como portas trancadas.' },
        { who: 'coralli', text: 'O mar inteiro se fechou no dia em que o Prisma quebrou.' },
      ],
    },
    outro: {
      id: 's17-outro',
      title: 'Costa das Conchas',
      lines: [
        { name: 'Pinça de Coral', text: 'Ordem da guardiã: a herdeira não sai. Nunca mais.' },
        { who: 'coralli', text: 'Ela trancou o mar... por minha causa.' },
      ],
    },
  },
  18: {
    intro: {
      id: 's18-intro',
      title: 'Recife das Portas',
      lines: [
        { who: 'coralli', text: 'A pérola da minha coroa só acende quando a gente luta junto. Por que será?' },
        { who: 'aurelion', text: 'Talvez ela nunca tenha sido feita para uma pessoa só.' },
      ],
    },
    outro: {
      id: 's18-outro',
      title: 'Recife das Portas',
      lines: [
        { text: 'As duas portas se abrem ao mesmo tempo. A pérola brilha para todos os viajantes, não só para a herdeira.' },
        { who: 'coralli', text: 'A coroa não é um trono. É um farol!' },
      ],
    },
  },
  19: {
    intro: {
      id: 's19-intro',
      title: 'Mar Fechado',
      lines: [
        { text: 'A água sobe sem vento. Lá no fundo, uma voz enorme repete uma única ordem.' },
        { name: 'Voz no mar', text: 'Proteger a herdeira. Proteger a herdeira.' },
        { who: 'coralli', text: 'Náuria, eu estou aqui! ...Ela não me escuta.' },
      ],
    },
    outro: {
      id: 's19-outro',
      title: 'Mar Fechado',
      lines: [
        { who: 'kitsune_sol', text: 'Ela esqueceu tudo e ficou só com o medo de perder você.' },
        { who: 'glacius', text: 'Eu sei como é isso.' },
        { who: 'coralli', text: 'Então eu vou chegar perto o bastante para ela me ver.' },
      ],
    },
  },
  20: {
    intro: {
      id: 's20-intro',
      title: 'A Passagem de Náuria',
      lines: [
        { name: 'Náuria', text: 'Ninguém passa. Lá fora, a luz quebrou. Lá fora, ela se machuca.' },
        { who: 'coralli', text: 'Eu já saí, Náuria. Eu me machuquei. E fiz amigos.' },
        { who: 'coralli', text: 'Vem ver.' },
      ],
    },
    outro: {
      id: 's20-outro',
      title: 'A Passagem de Náuria',
      lines: [
        { name: 'Náuria', portrait: 'boss_nauria', text: '...Coralli? Você cresceu.' },
        { who: 'coralli', text: 'Agora você pode me proteger vindo junto.' },
        { frame: 'coroa_no_farol', text: 'Coralli encaixa a coroa no farol. A luz corre pela água e, pela primeira vez em cem anos, o mar se abre para todos.' },
        { name: 'Náuria', frame: 'coroa_no_farol', text: 'Invocador. Do outro lado, há outra luz acesa. E não foi você quem acendeu.' },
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
  ...releaseRoster(NEW_HERO_STORY),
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
