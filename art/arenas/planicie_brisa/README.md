# Planície de Brisa · meadow

[Enquadramento](v1.png) · [Peças para modelagem](pecas.png)

Câmera em retrato 9:16, inclinada cerca de 31° para baixo. Reservar o terço superior para a paisagem. Conferir os avisos vermelhos, orbes e barras também nas pontas das duas fileiras.

**Materiais** — Relva fosca `#C9E882`, sombra verde `#277556`, cal `#FFF1D5` e telhado `#B84130`. Usar dois tons por volume e contorno fino nas silhuetas.

**Geometria** — Fixar o moinho na elevação direita. Separar torre, cúpula e rotor. Repetir cerca, copa em blocos, rocha e pequenos grupos de flores atrás da linha de combate. No primeiro plano, limitar folhas aos cantos inferiores.

**Textura e movimento** — Pintar alvenaria, treliça das pás, musgo e pinceladas diagonais da grama. Girar as quatro pás em torno do cubo dourado e inclinar as folhas no mesmo sentido do vento. Manter o piso parado.

**Meta móvel** — Até 8 mil triângulos visíveis de cenário, com 2 mil para o moinho, 4 mil para plantas e cerca e 2 mil para terreno e rochas. Validar no aparelho com os personagens em cena.

## Modelo 3D

As peças do cenário vêm do projeto "Arena Planície de Brisa" no 3D Builds (artefato privado: https://claude.ai/artifact/4fDtDt9HqCRxStXKecPpTn). A receita [3d/pecas.mjs](3d/pecas.mjs) define cores e partes móveis (rotor do moinho e copa da árvore), e `node art/kitsune_sol/3d/montar.mjs arenas/planicie_brisa built.json` gera src/game/arenaMeadowMesh.ts. Não edite esse arquivo à mão.

Piso, céu, água e a luz de cada fase são pintados em src/game/arenaScenery.ts (tabela STAGE_LOOKS). O que é alto fica atrás de z = -8,7, fora da área jogável.
