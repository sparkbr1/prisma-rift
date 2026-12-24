# Direção de arte

Partir do estilo anime com cel-shading, contorno de tinta e cores elementais de ELEMENT_META. Preservar o que funciona na composição do Antigravity e avaliar melhorias com as três IAs.

## Do conceito ao jogo

- GPT entrega vistas frontal, lateral e traseira, paleta e indicações de materiais. Use o ID de CREATURES nos nomes. Identifique quais detalhes pertencem à geometria e quais vão na textura.
- Claude verifica silhueta em 360°, articulações, sombras e leitura na escala de batalha. Use geometria animada para os personagens e golpes. Evite substituir volume por imagens planas.
- Antigravity verifica iluminação, enquadramento, contraste e espaço para os controles. Textos e ícones podem permanecer sobre a cena para facilitar a leitura.

Hoje getCreaturePortrait3D em src/game/models3d.ts gera imagens estáticas dos modelos para a interface. Avaliar uma prévia 3D ao vivo no destaque da equipe e manter miniaturas derivadas do modelo nas listas como proposta de desempenho. Medir o custo antes de decidir.

src/game/renderer.ts e src/game/creatureArt.ts ainda oferecem caminhos 2D. Não ampliar essa versão. Antes de removê-la, testar falha de WebGL e definir uma tela de compatibilidade que permita ao jogador entender o problema e tentar novamente.

Consulte a [prancha da Kitsune Sol e o guia de materiais](art/kitsune_sol/README.md).
