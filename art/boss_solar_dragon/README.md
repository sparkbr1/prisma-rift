# Drakon Solar · referência 01

![Drakon Solar de frente, perfil e costas](v1.png)

Chama · Chefe · Contorno escuro e três bandas de luz.

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Escamas | #bb5016 | Bronze em sombra quente |
| Couraça | #121c40 | Acetinada |
| Joias | #42baff | Azul vítreo, centro claro |
| Ouro | #ffbc25 | Brilho localizado |

**Geometria** — Dois chifres recurvos, joias em losango e placas sobrepostas na nuca repetem Aurelion. Ampliar os ombros, curvar o pescoço e dobrar duas asas sobre uma cauda única.

**Textura** — Pintar vincos das escamas e sombras nas membranas. Reservar a fenda para a joia do peito. Usar máscara emissiva violeta em Y (#b52aff) com intensidade independente para apagar a marca ao salvar.

**Movimento** — Articular mandíbula, punhos, joelhos, raízes das asas e cauda. A cabeça cede a cada expiração.

**Fúria a 50% de vida** — Abrir parcialmente as asas e acelerar a respiração. Aquecer as bordas das placas até o âmbar, mantendo as joias azuis.

Retrato após o resgate em [PNG](salvo.png) e [WebP de 512 px](salvo.webp).

## Modelo 3D

A geometria do jogo vem do projeto "Chefes de Prisma Rift" no 3D Builds (artefato privado: https://claude.ai/artifact/RPaXz9nc47n3J3fqT227hm), onde os arquivos deste chefe começam com `d_`. A receita [3d/pecas.mjs](3d/pecas.mjs) define partes móveis e pinturas; o que é comum aos chefes fica em [art/chefes/receita.mjs](../chefes/receita.mjs). A rachadura (`rachadura`) e os ramos que surgem na fúria (`rachadura_funda`) são peças soltas. A mandíbula ainda não se move. Os braços (`arm`) são partes móveis, para os gestos em src/game/foeMoves.ts. Não edite a malha gerada em src/game à mão.
