# Lumina · referência 02

![Lumina de frente, perfil e costas](v2.png)

Oráculo de Prisma · Éter · Tecelão · 4★

| Parte | Cor base | Acabamento |
| --- | --- | --- |
| Cabelo | #ffdf55 | Dourado com reflexos em faixas |
| Asas | #ffffff | Penas acetinadas com sombras azul-claras (#accfff) |
| Manto e laterais do vestido | #00aeef | Tecido azul-céu fosco |
| Mangas e painel central | #fafbff | Tecido branco com sombras frias |
| Prisma e aro azul | #38bdf8 | Cristal com emissão discreta |
| Aro dourado, estrela central e arremates | #ffca22 | Ouro polido |

**Geometria** — Duas asas curtas de penas arredondadas. Suspender o astrolábio acima da cabeça com dois aros inclinados em planos distintos e uma estrela central de quatro pontas.

**Textura** — Estrelas do tecido, divisões da franja e brilhos dos olhos.

## Modelo 3D

A geometria do jogo vem do projeto "Coralli, Sylphina e Lumina" no 3D Builds (artefato privado: https://claude.ai/artifact/46gh68RxNVgQt8moxUMzPN), onde os arquivos desta criatura começam com `lumina_`. A receita [3d/pecas.mjs](3d/pecas.mjs) define camadas, partes móveis e pinturas. O modelo segue a v2, sem armas. Não edite a malha gerada em src/game à mão.

Os olhos felizes (vitória), tontos (queda) e cansados (vida baixa) vêm do projeto "Rostos dos heróis" (artefato privado: https://claude.ai/artifact/5yb3pyQwYRmVJGpQTEDWCz), com receita comum em [../rostos/3d/rosto.mjs](../rostos/3d/rosto.mjs). O montar.mjs recebe a exportação dele como terceiro arquivo.
