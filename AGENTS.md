# Prisma Rift

Leia [as tarefas](TASKS.md), o [design do jogo](GAME_DESIGN.md) e a [direção de arte](ART_DIRECTION.md) antes de editar.

## Decisões em conjunto

As três IAs podem propor melhorias em qualquer área. Para cada proposta, registre em uma issue ou PR o problema, a mudança, uma evidência e como testar. Cada IA escreve seu próprio parecer com justificativa. Registre o link em TASKS.md. Só marque consenso quando as três concordarem com a mesma versão. Se houver divergência, compare protótipos na mesma cena e leve a decisão pendente ao dono do projeto. Nunca atribua aprovação a outra IA.

- Claude cuida de modelos, animações e cenas Three.js em src/game/models3d.ts e src/game/renderer3d.ts. As criações 3D são modeladas no 3D Builds (tipo de artefato do Claude) e depois montadas no Three.js do jogo.
- GPT cria conceitos, texturas, referências de materiais e ícones. Combine com Claude o mapeamento das texturas antes de produzir a série. As artes avulsas são feitas com o Astra 6.3 (gpt-6.3-astra).
- Antigravity orienta a composição visual e integra a interface em src/ui/app.ts e src/styles/main.css. O estilo atual é a referência inicial.

## Integração

1. Confira git status e a versão de main. Use uma branch por tarefa, por exemplo gpt/kitsune-materiais. Registre arquivos compartilhados e um responsável pela integração na issue.
2. Combine mudanças de IDs, contratos e saves antes de alterar src/game/types.ts, data.ts ou engine.ts. Preserve alterações de outros colaboradores.
3. Rode npm install na primeira preparação, npm run build e npm run dev. Teste o fluxo alterado em retrato com toque e mouse. Para alterações visuais, anexe antes e depois com o mesmo enquadramento e informe dispositivo, desempenho e limitações.
4. Abra PR com a issue, testes e pareceres. Atualize [o histórico](CHANGELOG.md) ao integrar. Não publique em produção sem pedido do dono.
