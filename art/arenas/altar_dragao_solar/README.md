# Altar do Dragão Solar · altar

[Enquadramento](v1.png) · [Peças para modelagem](pecas.png)

Câmera em retrato 9:16, inclinada cerca de 31° para baixo. Reservar o terço superior para a paisagem. Conferir os avisos vermelhos, orbes e barras também nas pontas das duas fileiras.

**Materiais** — Arenito fosco `#FFEBD2`, madeira laqueada `#AF2331`, telha `#36263D` e bronze `#EBA444`. Conter os vermelhos do pôr do sol atrás da escada para preservar os alertas.

**Geometria** — Centralizar o portão sobre o patamar. Repetir os vãos laterais, as grades e os pedestais. Modelar o perfil curvo dos beirais, a escada e as taças. Usar o losango como relevo apenas na fachada principal.

**Textura e movimento** — Pintar juntas discretas no piso, telhas, frisos e losangos menores no atlas. Deixar o sol e os penhascos no fundo. Animar duas línguas de fogo por taça com variação lenta de altura, sem alterar a luz do chão.

**Meta móvel** — Até 10 mil triângulos visíveis de cenário, com 5 mil para o templo, 3 mil para patamar e grades e 2 mil para piso, pedestais e braseiros. Validar no aparelho com os personagens em cena.

## Modelo 3D

As peças do cenário vêm do projeto "Arena Altar do Dragão Solar" no 3D Builds (artefato privado: https://claude.ai/artifact/TAZSkjkZSmtY4pKsvKdPXJ). A receita [3d/pecas.mjs](3d/pecas.mjs) define cores e partes móveis (as duas chamas), e `node art/kitsune_sol/3d/montar.mjs arenas/altar_dragao_solar built.json` gera src/game/arenaAltarMesh.ts. Não edite esse arquivo à mão.

Piso, céu, água e a luz de cada fase são pintados em src/game/arenaScenery.ts (tabela STAGE_LOOKS). O que é alto fica atrás de z = -8,7, fora da área jogável.
