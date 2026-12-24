import type { CreatureDef } from './types';

/**
 * Segundo elenco. A lista ativa no ensaio fica em release.ts. Um herói só entra em CREATURES (data.ts), na invocação e na coleção quando:
 * 1) o 3D dele estiver aprovado; 2) o dono tiver publicado firestore.v2.rules, porque as regras antigas recusam o id;
 * 3) o id passar para CreatureVisualId (types.ts). As técnicas estão em heroKits.ts.
 */
export type NewHeroId =
  | 'folhito'
  | 'nimbus'
  | 'kaze'
  | 'zizi'
  | 'rokuro'
  | 'kirion'
  | 'pinguito'
  | 'nerissa'
  | 'kuro'
  | 'salamira'
  | 'mochi'
  | 'noctis';

export type NewHeroDef = Omit<CreatureDef, 'id'> & { id: NewHeroId; skillText: string };

export const NEW_HEROES: { [Id in NewHeroId]: NewHeroDef & { id: Id } } = {
  folhito: {
    id: 'folhito', name: 'Folhito', title: 'O Escudo da Clareira', element: 'brisa', role: 'bastiao', rarity: 3,
    hp: 1050, atk: 56, range: 140, atkSpeed: 0.88, prismaGain: 18,
    skillName: 'Folha de Guarda',
    skillText: 'Atrai os golpes, protege o grupo e devolve uma rajada em quem o acertar primeiro.',
    battleShout: 'Atrás da minha folha, ninguém se molha!',
    summonQuote: 'Eu só estava descansando aqui na frente. Por acaso. Juro!',
    lobbyQuote: 'Se eu cochilar no meio do caminho, é estratégia.',
    expression: 'cheerful', passiveName: 'Cochilo Atento', passiveDesc: 'Sofre 25% menos dano.',
    primaryColor: '#059669', secondaryColor: '#ecfdf5', accentColor: '#a3e635',
  },
  nimbus: {
    id: 'nimbus', name: 'Nimbus', title: 'A Nuvem de Bolso', element: 'brisa', role: 'tecelao', rarity: 3,
    hp: 700, atk: 56, range: 250, atkSpeed: 1, prismaGain: 22,
    skillName: 'Garoa de Algodão',
    skillText: 'Três gotas curam, uma por vez, quem estiver mais ferido. O grupo ganha Prisma e velocidade.',
    battleShout: 'Méé! Chuva boa chegando!',
    summonQuote: 'Um, dois, três... faltava você! Agora posso cochilar.',
    lobbyQuote: 'Conta comigo. Eu conto com todo mundo, literalmente.',
    expression: 'serene', passiveName: 'Lã de Nuvem', passiveDesc: 'Sofre 15% menos dano.',
    primaryColor: '#059669', secondaryColor: '#ecfdf5', accentColor: '#a3e635',
  },
  kaze: {
    id: 'kaze', name: 'Kaze', title: 'O Correio dos Ventos', element: 'brisa', role: 'cacador', rarity: 4,
    hp: 740, atk: 96, range: 260, atkSpeed: 1.2, prismaGain: 19,
    skillName: 'Entrega Expressa',
    skillText: 'Acerta o inimigo mais distante, abre a defesa dele e volta para um segundo golpe.',
    battleShout: 'Entrega urgente. Assine aqui!',
    summonQuote: 'Carta para o Invocador. O remetente sou eu.',
    lobbyQuote: 'Rota decorada, lacre intacto. Para onde agora?',
    expression: 'cool', passiveName: 'Asas Prontas', passiveDesc: 'Começa a luta com 30 de Prisma a mais.',
    primaryColor: '#059669', secondaryColor: '#ecfdf5', accentColor: '#a3e635',
  },
  zizi: {
    id: 'zizi', name: 'Zizi', title: 'A Luz do Caminho', element: 'faisca', role: 'tecelao', rarity: 3,
    hp: 670, atk: 60, range: 255, atkSpeed: 1.08, prismaGain: 23,
    skillName: 'Sinal de Volta',
    skillText: 'Cura e carrega os dois aliados com menos Prisma. O grupo ganha velocidade.',
    battleShout: 'Aqui, aqui! Sigam a luzinha!',
    summonQuote: 'Vi sua luz piscando lá longe e vim correndo!',
    lobbyQuote: 'Se você se perder, pisca duas vezes que eu acho você.',
    expression: 'cheerful', passiveName: 'Centelha Guardada', passiveDesc: 'Começa a luta com 20 de Prisma a mais.',
    primaryColor: '#eab308', secondaryColor: '#1e3a5f', accentColor: '#fde047',
  },
  rokuro: {
    id: 'rokuro', name: 'Rokuro', title: 'O Chifre da Guarda', element: 'faisca', role: 'bastiao', rarity: 4,
    hp: 1240, atk: 76, range: 140, atkSpeed: 0.88, prismaGain: 18,
    skillName: 'Postura da Forquilha',
    skillText: 'Atrai os golpes, protege o grupo e depois descarrega tudo no inimigo com mais escudo.',
    battleShout: 'Venham. Um de cada vez, ou todos.',
    summonQuote: 'Curvo-me ao seu chamado. E a quem vier contra nós.',
    lobbyQuote: 'A reverência vem antes do golpe. Sempre.',
    expression: 'imperial', passiveName: 'Couraça Laqueada', passiveDesc: 'Sofre 20% menos dano.',
    primaryColor: '#eab308', secondaryColor: '#1e3a5f', accentColor: '#fde047',
  },
  kirion: {
    id: 'kirion', name: 'Kirion', title: 'A Coroa do Trovão', element: 'faisca', role: 'guardiao', rarity: 5,
    hp: 2400, atk: 190, range: 255, atkSpeed: 1.2, prismaGain: 0,
    skillName: 'Bosque de Raios',
    skillText: 'Ao chegar, protege o grupo. Até dois escudos inimigos quebrados no impacto aumentam a proteção.',
    battleShout: 'Quem fica de pé na tempestade não fica sozinho!',
    summonQuote: 'Você não correu da tempestade. Então eu fico.',
    lobbyQuote: 'Escute. O trovão está longe, mas já sabe o seu nome.',
    expression: 'imperial', passiveName: 'Galhada Condutora', passiveDesc: 'A chegada também dá 35 de Prisma a todos.',
    primaryColor: '#eab308', secondaryColor: '#1e3a5f', accentColor: '#fde047',
  },
  pinguito: {
    id: 'pinguito', name: 'Pinguito', title: 'O Duelista do Gelo', element: 'mare', role: 'cacador', rarity: 3,
    hp: 650, atk: 80, range: 220, atkSpeed: 1.15, prismaGain: 17,
    skillName: 'Corte de Retorno',
    skillText: 'Corta o inimigo mais próximo duas vezes e o congela por um instante.',
    battleShout: 'En garde! Escorregou, perdeu!',
    summonQuote: 'Até que enfim alguém à minha altura! Quer dizer... quase.',
    lobbyQuote: 'Meu reflexo pediu revanche. De novo.',
    expression: 'cool', passiveName: 'Aquecimento', passiveDesc: 'Começa a luta com 20 de Prisma a mais.',
    primaryColor: '#1047eb', secondaryColor: '#ebeaff', accentColor: '#19cdff',
  },
  nerissa: {
    id: 'nerissa', name: 'Nerissa', title: 'A Bailarina do Abismo', element: 'mare', role: 'cacador', rarity: 5,
    hp: 850, atk: 130, range: 255, atkSpeed: 1.16, prismaGain: 20,
    skillName: 'Valsa da Ressaca',
    skillText: 'Gira entre até três inimigos e concentra a volta no mais resistente. Quanto mais atingidos, mais forte.',
    battleShout: 'A maré marca o compasso!',
    summonQuote: 'Ouvi sua música lá do fundo. Dança comigo?',
    lobbyQuote: 'Fecha os olhos. A corrente está em três por quatro.',
    expression: 'serene', passiveName: 'Manto da Corrente', passiveDesc: 'Os ataques atravessam os inimigos.',
    primaryColor: '#1047eb', secondaryColor: '#ebeaff', accentColor: '#19cdff',
  },
  kuro: {
    id: 'kuro', name: 'Kuro', title: 'O Último Lampião', element: 'chama', role: 'cacador', rarity: 3,
    hp: 630, atk: 80, range: 240, atkSpeed: 1.18, prismaGain: 17,
    skillName: 'Roda de Brasas',
    skillText: 'Três brasas, cada uma no inimigo com menos vida. Todas queimam.',
    battleShout: 'Mais uma! Só mais uma dança!',
    summonQuote: 'O festival ainda não acabou, né? Né?!',
    lobbyQuote: 'Se a lanterna está acesa, ninguém vai embora!',
    expression: 'cheerful', passiveName: 'Rabo de Fagulha', passiveDesc: 'Os ataques deixam os inimigos em chamas.',
    primaryColor: '#ea580c', secondaryColor: '#fff1e6', accentColor: '#fbbf24',
  },
  salamira: {
    id: 'salamira', name: 'Salamira', title: 'A Boticária da Caldeira', element: 'chama', role: 'tecelao', rarity: 4,
    hp: 800, atk: 78, range: 250, atkSpeed: 1.02, prismaGain: 23,
    skillName: 'Tônico Vulcânico',
    skillText: 'Cura o grupo e queima os inimigos perto do aliado mais ferido.',
    battleShout: 'Abre a boca. Vai arder só um pouquinho!',
    summonQuote: 'Sente aí, deixa eu ver esse arranhão. Nome completo, por favor.',
    lobbyQuote: 'Esta receita se chama Dona Berta. Ela melhorou.',
    expression: 'serene', passiveName: 'Fogo Baixo', passiveDesc: 'Começa a luta com 20 de Prisma a mais.',
    primaryColor: '#ea580c', secondaryColor: '#fff1e6', accentColor: '#fbbf24',
  },
  mochi: {
    id: 'mochi', name: 'Mochi', title: 'O Berço dos Sonhos', element: 'eter', role: 'guardiao', rarity: 4,
    hp: 2050, atk: 160, range: 245, atkSpeed: 1.05, prismaGain: 0,
    skillName: 'Lua de Ninar',
    skillText: 'Ao chegar, engole até seis tiros inimigos e cura e protege o grupo. Cada tiro vira mais escudo.',
    battleShout: 'Zzz... pesadelo não... zzz...',
    summonQuote: 'Uáááh... sonhei com você. Aí você chamou.',
    lobbyQuote: 'Pode dormir. Eu como os sonhos ruins.',
    expression: 'serene', passiveName: 'Fome de Pesadelo', passiveDesc: 'Cada tiro engolido aumenta a proteção da chegada.',
    primaryColor: '#312e81', secondaryColor: '#fef3c7', accentColor: '#fbbf24',
  },
  noctis: {
    id: 'noctis', name: 'Noctis', title: 'O Cartógrafo Celeste', element: 'eter', role: 'cacador', rarity: 5,
    hp: 840, atk: 134, range: 270, atkSpeed: 1.12, prismaGain: 20,
    skillName: 'Paralaxe',
    skillText: 'Um disparo no alvo mais importante, mais forte para cada aliado com metade do Prisma ou mais.',
    battleShout: 'Alinhados. Agora.',
    summonQuote: 'Há uma estrela nova no mapa. Dei a ela o seu nome.',
    lobbyQuote: 'As estrelas não se movem. Quem se move somos nós.',
    expression: 'cool', passiveName: 'Lente de Longa Vista', passiveDesc: 'Os ataques atravessam os inimigos.',
    primaryColor: '#312e81', secondaryColor: '#fef3c7', accentColor: '#fbbf24',
  },
};

export const NEW_HERO_STORY: Record<NewHeroId, { wish: string; secret: string }> = {
  folhito: { wish: 'Quer uma clareira onde todos possam dormir sem vigia.', secret: 'Nunca dorme de verdade. Fecha um olho de cada vez.' },
  nimbus: { wish: 'Quer contar todos os amigos e nunca parar antes do fim.', secret: 'Uma noite, a conta deu um a menos. Desde então, conta duas vezes.' },
  kaze: { wish: 'Quer entregar a carta que carrega há cem anos.', secret: 'O endereço apagou com a chuva. Ele nunca abriu para ler o nome.' },
  zizi: { wish: 'Quer que ninguém volte para casa no escuro.', secret: 'Tem medo de escuro. A lanterna começou por causa dela mesma.' },
  rokuro: { wish: 'Quer enfrentar um adversário que se curve primeiro.', secret: 'Perdeu um único duelo. Ainda manda flores ao vencedor.' },
  kirion: { wish: 'Quer achar quem mereça ver a galhada baixar.', secret: 'Já baixou a galhada uma vez, para um filhote perdido na chuva.' },
  pinguito: { wish: 'Quer vencer o próprio reflexo.', secret: 'Está perdendo por 212 a 0.' },
  nerissa: { wish: 'Quer dançar uma música que chegue à superfície.', secret: 'A música que ela ouve é a cantiga de Náuria.' },
  kuro: { wish: 'Quer um festival que nunca termine.', secret: 'Foi esquecido quando o último festival acabou. Ficou cuidando das luzes.' },
  salamira: { wish: 'Quer um caderno sem nenhum nome riscado.', secret: 'Há um nome riscado. Ela refaz aquela receita toda noite.' },
  mochi: { wish: 'Quer que todo mundo acorde sorrindo.', secret: 'Quem come pesadelos sonha com eles. Por isso os soluços.' },
  noctis: { wish: 'Quer reencontrar quem deu nome à primeira estrela do mapa.', secret: 'Há uma estrela sem nome. Ele sabe qual é, só não quer escrever.' },
};
