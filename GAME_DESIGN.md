# Design do jogo

Prisma Rift é um RPG tático em tempo real para celular em retrato 9:16. O jogador invoca criaturas, monta a equipe, enfrenta ondas e chefes, evolui a coleção e volta à arena.

O combate depende de enxergar o aviso do golpe, arrastar para esquivar, recolher orbes e ligar aliados com Prisma cheio. A câmera e os efeitos precisam preservar a leitura da área de perigo e a precisão do toque. Verifique também o Guardião e a Torre do Eco.

O objetivo é uma experiência integralmente 3D. A arena, os personagens, as invocações e as ações devem ter volume, profundidade e movimento no espaço. A lógica de toque pode continuar projetada sobre o chão. Compare a posição do toque com a posição no mundo ao mudar a câmera.

Os valores de balanceamento ficam em src/game/data.ts. Consulte src/game/engine.ts para regras de combate e src/firebase.ts para persistência.
