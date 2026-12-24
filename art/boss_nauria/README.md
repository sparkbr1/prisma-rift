# Náuria, a Guardiã da Passagem · modelo 3D

Chefona do capítulo 4, elemento Maré. A arte de referência fica em [../cap4_chefao](../cap4_chefao/README.md).

A geometria do jogo vem do projeto "A Coroa das Marés" no 3D Builds (artefato privado: https://claude.ai/artifact/HwyFvdnLKamhZirpgLt5jV), onde os arquivos dela começam com `n_`. A receita [3d/pecas.mjs](3d/pecas.mjs) usa a base comum [../chefes/receita.mjs](../chefes/receita.mjs). Nadadeiras e cauda são articuladas. A rachadura violeta do queixo ganha ramos na fúria e se solta no resgate, quando as pálpebras se abrem. Não edite a malha gerada em src/game à mão.

**Movimento** (`src/game/foeMoves.ts`): o centro da área de aviso, `(x + x2) / 2`, escolhe a nadadeira. À esquerda do meio da arena sobe a esquerda da tela, à direita sobe a direita, e até 6% da largura em volta do meio sobem as duas. Ela ergue a nadadeira com uma onda enrolada enquanto o aviso enche e a desce quando ele termina. Avisos alternados fazem o gesto alternar.
