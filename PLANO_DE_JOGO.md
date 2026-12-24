# Plano do jogo

Proposta de Claude, escrita em 24/12/2026. Aguarda os pareceres de GPT e Antigravity e a aprovação do dono do projeto.

## O que faz o Prisma Rift ser ele mesmo

Batalhas de até um minuto, em pé e com uma mão. O jogador arrasta para esquivar, liga criaturas para criar combos e quebra o escudo do chefe. Toda novidade precisa reforçar pelo menos uma dessas três ações.

## O que aprender com jogos grandes

| Jogo | O que ele faz | O que levamos |
|---|---|---|
| [AFK Journey](https://www.prydwen.gg/afk-journey/guides/game-modes) | Avançar nas fases libera os outros modos. Dream Realm é um desafio de dano contra chefe. | Abrir um modo por vez, conforme a campanha avança. |
| [Honkai: Star Rail](https://www.icy-veins.com/honkai-star-rail/memory-of-chaos) | Desafios que voltam de tempos em tempos com um efeito diferente. | Reusar arenas e chefes com regras novas. |
| [Archero 2](https://theriagames.com/archero-2/guides/chapter-12-dawn-jungle) | Capítulos com elites, minichefes e chefes em ritmo previsível. | O jogador sempre sabe que algo especial está chegando. |

Copiamos a lógica, nunca personagens, nomes, telas ou arte.

## Como um capítulo funciona

Cada capítulo tem três fases, e cada fase tem cinco ondas:

1. Mobs padrão.
2. Mobs com variação.
3. **Minichefe**, com nome e golpe próprio.
4. Mistura mais difícil.
5. **Chefe**. Na terceira fase do capítulo, é o **chefão**.

### Inimigos: poucos modelos, muita variedade

| Tipo | Quantidade | Como varia |
|---|---|---|
| Mob padrão | 5: Slime, Lobo, Caranguejo, Fagulha, Draco | Veloz, Blindado, Explosivo e Gigante |
| Minichefe | 1 por fase | Um mob padrão maior, com nome e golpe próprio |
| Chefe | Golem, Arconte, Serpente | Volta como Eco, com outra regra de fase |
| Chefão | Drakon, Soberano | Fúria na metade da vida |

Limite por capítulo novo: um mob novo, um chefão novo e uma variação ou regra nova. O resto é combinação.

## Modos de jogo

Ainda não é hora de vários modos. Primeiro a campanha precisa ser gostosa no celular.

| Ordem | Modo | Abre em | O que é | O que falta |
|---|---|---|---|---|
| Pronto | Campanha | Início | História, 3 capítulos | Tela por capítulos |
| Pronto | Torre do Eco | Fim do capítulo 1 | Andares cada vez mais fortes | Regras especiais a cada 5 andares |
| 1º | Fenda do Dia | Fim do capítulo 1 | Uma batalha com regra que muda todo dia | Campo novo no save para o prêmio diário |
| 2º | Caçada ao Chefão | Fim do capítulo 2 | Causar o máximo de dano em um chefão | Guardar o recorde |
| 3º | Campanha difícil | Fim do capítulo 3 | As mesmas fases, com novas variações e golpes | Mais espaço no save |
| Depois | Fenda Infinita | A definir | Ondas sem fim, com uma bênção a cada rodada | Mais bênçãos |
| Bem depois | Arena entre jogadores e guildas | A definir | Competir e cooperar | Servidor, proteção contra trapaça e público |

## Motivos para voltar

- **Na batalha:** esquiva no limite, combo e escudo quebrado.
- **No dia:** Fenda do Dia e duas ou três missões curtas.
- **Na semana:** Caçada ao Chefão com regra nova.
- **No mês:** capítulo ou criatura nova.
- **Sempre:** segredos e histórias das criaturas.

Sem perder progresso por faltar um dia. Preços e taxas de invocação só mudam com aprovação do dono.

## Decisão técnica antes dos modos

As regras do Firestore recusam campos novos e aceitam fases de 1 a 20. Fenda do Dia, recordes e missões pedem uma versão 2 do save. As regras precisam ser publicadas **antes** do jogo novo, ou os jogadores deixam de salvar. O dono do projeto aprova essa publicação.

## Ordem de trabalho

1. Mobs, minichefes, regras e dificuldade. **Feito, falta testar no celular.**
2. Tela de capítulos, com fases trancadas e lista de inimigos.
3. Arenas 3D dos três temas.
4. Mobs e chefes em 3D, a partir da arte aprovada.
5. Invocação nova.
6. Teste no celular e ajuste de dificuldade.
7. Save versão 2 e Fenda do Dia.

## Pareceres

- Claude: a favor da proposta. As fases novas custam pouco porque reusam cinco mobs.
- GPT: favorável, com ressalvas. Pede para medir a partida inteira no celular, do toque em Jogar até o resultado, antes de ampliar o conteúdo. Sugere alternar minichefes com ondas de sobrevivência e esquiva, cortar as missões diárias por enquanto, não prometer novidade mensal e deixar a Fenda Infinita de lado enquanto a Torre cumprir esse papel. Para o jogador voltar, propõe mostrar a regra de amanhã e liberar uma lembrança a cada três desafios, sem exigir dias seguidos. Também abriria a Torre só após o capítulo 1.
- Decidido pelo dono em 24/12/2026: todas as fases mantêm o minichefe e a Torre abre após o capítulo 1.
- Antigravity: favorável. Também quer o teste no celular antes de tudo. Prefere regras que giram na Torre antes da Fenda do Dia (**feito**) e uma única mudança do save, com todos os campos novos juntos. Pediu uma simulação da economia entre capítulos (**feita**: só com as primeiras vitórias, o jogador que esquiva vence as nove fases).
