# Prisma Rift · menus em retrato

[Abrir a folha de amostra](folha.png) · [Versão menor](folha.webp) · [Instruções de geração](PROMPTS.md)

Os quatro [conceitos](conceitos/) orientam a montagem em HTML e CSS. O jogo usa as peças individuais em WebP. Cada WebP tem um PNG em resolução de origem ao lado. As telas completas e a folha ficam fora do pacote do celular. Este diretório contém somente arte e documentação.

## Leitura das telas

| Conceito | Ordem e composição |
| --- | --- |
| [Batalha](conceitos/batalha.png) | Cabeçalho e conta, Campanha ou Torre do Eco, líder à esquerda e fala à direita, três gestos, contagem, três faixas de fase com JOGAR e navegação. A paisagem distingue cada fase. |
| [Portal](conceitos/portal.png) | Cabeçalho e conta, banner e título, cristal e anel em 3D, três destaques, duas barras de garantia, invocações, taxas, navegação. As barras aparecem empilhadas para caberem os rótulos por inteiro. |
| [Equipe](conceitos/equipe.png) | Cabeçalho e conta, quatro membros e Guardião, quatro Elos, destaque 3D, ficha e navegação. A rolagem continua com evolução, equipamento, relíquias e coleção na ordem atual. |
| [Título](conceitos/titulo.png) | Proposta de abertura. O aplicativo observado abre em Batalha. “Toque para começar” é uma sugestão para a abertura, sem criar exigência de login. |

Usar o mesmo cabeçalho e a mesma barra inferior nas três abas. A referência para tamanho e alinhamento é Batalha. Os desenhos pequenos variam entre as pranchas. Usar os ícones individuais abaixo nas três telas. A seleção deve ter contorno e luz dourada, além de indicação semântica de aba ativa. Manter a área rolável entre as duas barras e respeitar as áreas seguras do aparelho. Alvos de toque de pelo menos 44 × 44 px, mesmo para símbolos de 24 px.

A fala, os retratos e o botão 3D continuam interativos. Os personagens das pranchas indicam pose e enquadramento. Os retratos finais vêm dos modelos do jogo. O cristal de invocação, o portal, o palco da Equipe e as arenas ficam a cargo do 3D. Os fundos funcionam em uma camada distante, sem interceptar toque. Preservar os avisos de ataque e a leitura dos indicadores da luta.

## Cor e tipografia

| Uso | Cor sugerida |
| --- | --- |
| Contorno, sombra curta | `#0B1031` |
| Faixas de informação e navegação | `#181D46` |
| Texto principal | `#FFF3D8` |
| Seleção, aro e borda iluminada | `#FFD15A` |
| Base do botão principal | `#F59E0B` |
| Reflexo de prisma e ação secundária | `#11DBFF` e `#0076D9` |
| Chama, Maré, Brisa, Faísca e Éter | `#EF4444`, `#06B6D4`, `#10B981`, `#EAB308`, `#F59E0B` conforme ELEMENT_META |

Para títulos e ações, sugiro Exo 2 ExtraBold Italic, 18–24 px. Para nomes, custos e texto corrido, usar Segoe UI ou a fonte do sistema em 12–15 px, pesos 600–700. Alinhar os números com algarismos tabulares. Manter títulos inclinados e dados longos em estilo normal. As fontes não estão incluídas. Testar os acentos de “Épica”, “Guardião” e “Invocações”.

Nos títulos, usar faixas índigo com pontas chanfradas, filete dourado e sombra curta. Sobre paisagens, escurecer localmente a área atrás dos textos. Nos botões amarelos, preferir texto azul-escuro. Com fonte ampliada, deixar o conteúdo rolar antes de reduzir as letras.

## Peças e encaixe

Usar [logo/prisma_rift.webp](logo/prisma_rift.webp) inteiro em `contain` no título. A primeira linha lê P R I S M A e a segunda R I F T. “Arena 3D” fica em HTML. Em cabeçalho estreito, usar o nome tipográfico compacto como nas pranchas.

### Fundos

As posições indicam pontos iniciais para `background-position` com `cover`. Nas faixas de campanha, facilitar a leitura com um degradê índigo forte à esquerda e transparente à direita. Deixar o ponto de interesse acima do botão JOGAR.

| WebP | Aplicação |
| --- | --- |
| [lobby](fundos/lobby.webp) | Fundo de Batalha e Torre do Eco. Na área do líder, manter o castelo à direita, em 50% 33%. |
| [portal](fundos/portal.webp) | Fundo da invocação. Centro do objeto em 50% 32% da imagem, entre as colunas. |
| [equipe](fundos/equipe.webp) | Fundo do destaque. Pés próximos de 50% 60%, com a sombra de contato produzida em 3D. |
| [planicie_brisa](fundos/planicie_brisa.webp) | Fenda 1-1 · Moinho da Planície de Brisa, 50% 27%. |
| [lago_cristal](fundos/lago_cristal.webp) | Fenda 1-2 · Cascata e gemas do Lago de Cristal, 50% 45%. |
| [altar_dragao_solar](fundos/altar_dragao_solar.webp) | Fenda 1-3 · Sol e templo do Altar do Dragão Solar, 50% 37%. |

### Ícones e molduras

Os nomes abaixo são os arquivos em [icones/](icones/), sem extensão. Usar WebP de 128 × 128 em 24 px no HUD e em até 48 px nas abas. O rótulo acessível vem do HTML. Ocultar do leitor de tela os ícones decorativos com rótulo já visível.

| Arquivos | Onde entram |
| --- | --- |
| `cristal`, `essencia` | Saldos, custos e recompensas. |
| `batalha`, `portal`, `equipe` | Barra inferior, nessa ordem. |
| `torre`, `reliquia` | Torre do Eco e prêmio genérico antes de revelar a peça. |
| `som_ligado`, `som_desligado` | Estado atual do áudio no botão do cabeçalho. |
| `chama`, `mare`, `brisa`, `faisca`, `eter` | Elementos dos retratos e dos Elos, na ordem de ELEMENT_META. |
| `bastiao`, `cacador`, `tecelao`, `guardiao` | Classes da ficha, na ordem de ROLE_META. |
| `ruby_solar`, `sapphire_prisma`, `emerald_vital` | Rubi Solar, Safira de Prisma e Esmeralda Vital. |
| `topaz_breaker`, `amethyst_tactic`, `diamond_titan` | Topázio Quebrador, Ametista Tática e Diamante do Elo. |

Os seis IDs de RELICS servem para inventário, equipamento e prêmio revelado. A Ametista usa violeta para distingui-la da Safira. Conservar a cor do atributo em dados e HTML.

Sobrepor [3 estrelas](molduras/3_estrelas.webp), [4 estrelas](molduras/4_estrelas.webp) ou [5 estrelas](molduras/5_estrelas.webp) ao retrato quadrado, conforme a raridade base. As estrelas de ressonância continuam no texto separado. O aro ocupa o quadrado inteiro. Recortar o retrato por baixo com cerca de 11% de recuo nas laterais e 14% no alto, com cantos chanfrados. Manter os olhos perto de 45% da altura e evitar o topo da joia e as estrelas inferiores. O destaque de seleção é independente da raridade.

## Conferência

As capturas representam o estado inicial com 2400 cristais e 320 de essência. Conferi os custos de 160 e 1.600, os contadores 0/10 e 0/60, as taxas de 5,5% e 18,5%, o bônus de 12% por estrela, as três recompensas iniciais e os quatro percentuais de Elo. Os números dos conceitos ilustram o estado capturado. Na integração, manter preços, taxas, textos, progresso e atributos vindos do jogo.

As 34 peças de uso no jogo somam 1.131.554 bytes em WebP. Os seis fundos medem 810 × 1440 px, com 92.192 a 147.774 bytes por arquivo. Os ícones ocupam entre 5.202 e 9.884 bytes cada. As molduras têm 256 × 256 px em WebP, com o quadrado central de metade da largura totalmente transparente nos dois formatos. O logo mede 800 px de largura em WebP. Conferi canal alfa e recorte de ícones, molduras e logo. Nos atlas, normalizei valores residuais de alfa próximos de zero e de 255 ao separar os desenhos.

A 24 px, a corda do arco de Caçador e as linhas da Torre do Eco ficam finas sobre azul-escuro. Onde houver espaço, usar 28–32 px com o nome ao lado. Os recortes das três fases foram inspecionados em faixas de 410 × 100 px.

A última linha da folha PNG mostra os 24 ícones a 24 px com zoom de 100%. A folha inteira usa a ordem da tabela. Confira em 360 e 410 px de largura ao integrar. A avaliação deste pacote foi feita em imagens estáticas, sem alterar o jogo ou medir o desempenho em aparelho.

