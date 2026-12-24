# Observatório · capítulo 5

[Cinco vistas em ordem de fase](folha.png). Mesma câmera da Planície da Brisa. Conservar o piso claro e fosco a partir do terço superior. Testar o anel vermelho e o sinal de lugar seguro na faixa central antes de acrescentar detalhes.

| Fase | Geometria sugerida | Textura e efeitos |
| --- | --- | --- |
| [21](21-praia-dos-guizos.png) | Rochas, laços e guizos com fenda pintada | Areia lilás, espuma e observatório distante |
| [22](22-escada-das-nuvens.png) | Escada atrás da área de luta, dois pavilhões iguais, bandeiras | Nuvens em planos e veios suaves |
| [23](23-jardim-dos-casulos.png) | Repetir os arcos, três casulos fechados e uma casca aberta | Faixas de seda pintadas, luz âmbar interna e flores em grupos |
| [24](24-galeria-dos-mapas.png) | Nervuras da cúpula aberta, pilastras e rolos | Cartas em uma textura compartilhada com variações de constelação |
| [25](25-o-ceu-de-casa.png) | Esfera com três aros e estrela, balaustrada modular | Mar, farol na margem direita e céu estrelado |

Na [variante acesa](25-farol-aceso.png), animar somente a lanterna, o facho e o reflexo sobre a água. Manter a mesma cena 3D e a câmera fixa. As duas pinturas servem de referência visual, com pequenas diferenças de traço.

Meta inicial por vista de 8 a 12 mil triângulos visíveis de cenário. Reutilizar a cúpula das fases 21 e 22, os arcos da 23 e 24 e as flores da 23 e 25. Reservar movimento para as bandeiras, o balanço dos casulos e a esfera.

## Modelo 3D

As cinco fases saem de [3d/pecas.mjs](3d/pecas.mjs), convertida por art/kitsune_sol/3d/montar.mjs. Não edite src/game/arenaHomeMesh.ts à mão.

- **Um arquivo, cinco fases**: cada fase mostra só os seus grupos. Céu, mar, luzes, nuvens e cartas de cada uma ficam em `SEA_STAGES`, em src/game/arenaScenery.ts. As cartas da 24 são pintadas em uma textura compartilhada.
- **Movimento**: esfera (21 e 25), bandeiras e nuvens (22), casulos (23). Com movimento reduzido tudo fica parado.
- **Farol**: acende pelo aviso de vitória que a arena já recebia. O motor da batalha não mudou.
- **Peso**: cerca de 8 a 13 mil triângulos desenhados por fase; arquivo de 202 KB compactado.
