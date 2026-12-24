# Mar da Coroa das Marés · fases 16 a 20

Referências: as cinco artes em [art/fases](../../fases) (baia_dos_assobios, costa_das_conchas, recife_das_portas, mar_fechado, passagem_de_nauria).

## Modelo 3D

As peças vêm do projeto "Arena Mar da Coroa das Marés" no 3D Builds (artefato privado: https://claude.ai/artifact/VVezpkbdR9orK5SSoveqzL). A receita [3d/pecas.mjs](3d/pecas.mjs) define cores e grupos, e `node art/kitsune_sol/3d/montar.mjs arenas/mar_da_coroa built.json` gera src/game/arenaSeaMesh.ts. Não edite esse arquivo à mão.

Um arquivo serve as cinco fases, e cada uma mostra só os seus grupos: `baia` (16), `costa` (17), `recife` (18), `fundo` (19), `farol` (20) e `orla` (todas menos a 19). As peças se sobrepõem no projeto porque ocupam o mesmo lugar da arena.

Céu, mar, piso, a parede de água da 19 e a luz do farol, que só acende na vitória da 20, são pintados em src/game/arenaScenery.ts (tabelas SEA_STAGES e STAGE_LOOKS).
