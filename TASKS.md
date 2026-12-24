# Tarefas

## PR-01 · Kitsune Sol em 3D — piloto integrado para teste

Piloto sugerido para kitsune_sol, criatura de Chama da classe Caçador. Manter atributos e ID. Issue ou PR a vincular. Referência de arte entregue. Modelagem e interface integradas. Há acordo sobre a proposta visual. A revisão conjunta do código final e a medição em celular permanecem pendentes.

| Ordem | Responsável | Entrega |
| --- | --- | --- |
| 1 | Antigravity | Capturas atuais em 9:16 e proposta de enquadramento para o destaque da equipe |
| 2 | GPT | Três vistas, paleta e mapa de materiais da raposa com base nas capturas |
| 3 | Claude | Protótipo animado no visualizador, invocação e arena |
| 4 | Antigravity | Integrar a prévia ao destaque e comparar desempenho no mesmo celular |
| 5 | Todos | Revisar a mesma revisão do código e registrar os pareceres |

Aceite proposto — a raposa permanece reconhecível de costas, gira sem cortes no visualizador, aparece na invocação e permite enxergar o ataque do chefe durante a esquiva. Registrar tempo de quadro antes e depois e o resultado do build.

| Parecer | Revisão avaliada | Resultado e evidência |
| --- | --- | --- |
| GPT | [Arte v1](art/kitsune_sol/README.md) | Favorável às três caudas, à paleta original e ao destaque 3D. A vista traseira distingue a silhueta. Falta validar o modelo em movimento. |
| Claude | Proposta visual v1 | Favorável às três caudas e à paleta pela leitura da silhueta. Recomenda uma prévia ativa e rolagem vertical livre. |
| Antigravity | Proposta visual v1 | Favorável às três caudas, à paleta e ao destaque sob demanda. Medir memória e tempo de quadro antes de expandir. |

Para novas tarefas, copie a estrutura e registre dependências, arquivos compartilhados e responsável pela integração.

## Situação em 24/12/2026

### Disponível com a configuração atual

- Campanha até a fase 20, 12 criaturas, Torre do Eco e abertura 2D de 3,6 s. A abertura aceita toque para pular e pode ser revista nos Ajustes.
- O salvamento de convidado conserva os dados de conteúdo mais novo quando uma versão anterior grava no aparelho. A sincronização entre versões ainda requer cuidado com contas.

### Pronto para ensaio local

- A [chave da expansão](src/game/release.ts) permanece desligada. Ela inclui Kirion, Nerissa e Noctis, o capítulo 5 com cinco fases, a Jornada de 75 estrelas e o Passe da Maré. A data da temporada continua vazia.
- Lagarta de Guizo e Élia têm modelos e gestos aprovados. As [cinco referências de arena](art/arenas/observatorio/README.md) estão aprovadas. Conferir a leitura do Anel de Eco nos cenários definitivos e medir em aparelho físico.
- A [abertura de 12 segundos](art/abertura/ROTEIRO.md) tem roteiro aprovado, [fundos em camadas](art/abertura/fundos/LEIA-ME.md) e integração preparada. Falta validar o vídeo final com os efeitos, o quadro estático, a transição para o título e a reprodução em iPhone.

### Decisões do responsável pelo lançamento

- Confirmar a distribuição das invocações. Os 5★ continuam em 5,5% no total. Com sete lendárias, cada uma passa de 25% para 14,29% do grupo e de 1,375% para 0,786% por tentativa comum.
- Aprovar as metas das fases 21 a 25 e os prêmios provisórios de 900 de Essência nos marcos 65, 70 e 75. Definir o início da temporada e decidir sobre o passe premium e a música da abertura.
- Publicar e validar as [regras v2](firestore.v2.rules) antes de ativar a expansão. Depois do lançamento, entregar correções mantendo o conteúdo disponível. Um cliente antigo pode perder dados ao gravar ou ter a gravação recusada.
