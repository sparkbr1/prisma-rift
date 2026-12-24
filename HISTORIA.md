# História

Aprovada pelo dono do projeto. O capítulo 1, os segredos e as lembranças da Torre estão em `src/game/story.ts`. A invocação descrita no fim ainda não foi feita. Os nomes e as falas que já existem em `src/game/data.ts` foram mantidos.

## O mundo

O mundo de Prisma era iluminado por uma única luz, o **Prisma Primordial**. Dela nasceram as cinco forças: Chama, Maré, Brisa, Faísca e Éter.

Uma noite, a luz se partiu. Cada estilhaço abriu uma **fenda** no céu, e o que passa perto demais de uma fenda esquece quem é. Protetores antigos viraram ameaças. Os chefes do jogo não são vilões: são guardiões que se perderam.

## Quem é você

Você é o **Invocador**, a primeira pessoa em cem anos que consegue ouvir os estilhaços. Quando você chama, uma criatura responde e escolhe ficar.

Sozinha, uma criatura também esqueceria de si dentro da fenda. O **Elo** impede isso: enquanto uma lembra da outra, nenhuma se perde. Por isso ligar aliados é a força mais poderosa do jogo.

## O mistério

A **Torre do Eco** repete tudo o que já aconteceu. Num dos andares mais altos, ela guarda o som da noite em que o Prisma se partiu. E, nesse eco, alguém está fazendo uma invocação.

A voz é a sua.

## Capítulo 1 · A Luz Partida

| Fenda | O que acontece | Quem você salva |
| --- | --- | --- |
| **Planície de Brisa** | Kitsune Sol é a primeira a responder. Juntas, vocês descobrem que os monstros da planície estão com medo, não com raiva. | O **Golem de Musgo** carregava um ninho nas costas. Ao voltar a si, a primeira coisa que ele faz é conferir se os ovos estão bem. |
| **Lago de Cristal** | O lago reflete as memórias de quem olha. Glacius vê o dia em que falhou em proteger alguém e quase fica preso ali. | O **Arconte de Cristal** guardava essas memórias. Ele reconhece você e pergunta por que voltou. |
| **Altar do Dragão Solar** | Aurelion revela que Drakon é seu irmão. Eles juraram proteger o Prisma juntos, e só um aguentou o peso. | **Drakon Solar** acorda e entrega o primeiro estilhaço. Antes de dormir, avisa: "Não foi a luz que se quebrou. Alguém a quebrou por amor." |

**Final do capítulo:** a Torre do Eco se acende. O primeiro andar repete a sua voz, dizendo um nome que você ainda não conhece.

## As doze criaturas

| Criatura | O que ela quer | O que esconde |
| --- | --- | --- |
| **Kitsune Sol** | Acender uma chama em cada fenda | Tem três caudas e uma dança de nove brasas. Não conta onde foram parar as outras seis. |
| **Zephyra** | Ver o mundo inteiro de cima | Tem medo do silêncio, por isso nunca para de falar. |
| **Glacius** | Nunca mais deixar alguém para trás | Cada faceta do casco tem o nome de quem ele protegeu. |
| **Voltlynx** | Ser o mais rápido de todos | Corre porque, uma vez, chegou tarde. |
| **Aurelion** | Trazer o irmão de volta | Teme ter o mesmo destino de Drakon. |
| **Ignis Rex** | Um rival à altura | Já renasceu tantas vezes que esqueceu o próprio primeiro nome. |
| **Tsukimi** | Que todos durmam em paz | Ela não dorme desde a noite em que o Prisma se partiu. |
| **Raijin Kiba** | Honrar os seis tambores | Eram sete. O último tocou sozinho naquela noite. |
| **Sylphina** | Merecer a própria auréola | Desobedeceu aos céus para descer e ajudar. |
| **PyroPup** | Virar um grande ferreiro | Forja presentes escondido para o time todo e finge que os encontrou. |
| **Coralli** | Reabrir o caminho do mar | É herdeira de um trono que não quer. |
| **Lumina** | Mudar uma previsão | Leu nas estrelas como tudo termina. Ainda não contou para ninguém. |

## Capítulo 2 · O Sétimo Tambor

- **Nascente Gelada:** Neve, uma serpente glacial, congela o caminho para ninguém chegar perto da irmã.
- **Gruta das Gêmeas:** Neve e Geada lutam juntas. Salvas, elas contam que ouviram um tambor na tempestade.
- **Olho da Tempestade:** o sétimo tambor é o Soberano, amigo de Raijin Kiba.

## Capítulo 3 · A Voz na Torre

- **Eco da Planície e Eco do Lago:** a Torre repete lutas antigas para mostrar o que o Invocador esqueceu.
- **A Noite Partida:** o Invocador quebrou o Prisma para a Kitsune não desaparecer. Ela gastou seis caudas procurando por ele.

## Como contar

- Cenas curtas, de duas a quatro falas, antes e depois dos chefes. Sempre com botão de pular.
- O segredo de cada criatura abre no nível 10 ou com a primeira estrela.
- A Torre do Eco libera lembranças nos andares 1, 5, 10, 15, 20 e 30.
- As regras do Firestore recusam campos novos no save. As cenas usam só `clearedStages`, `towerBestFloor`, nível e estrelas.
- Humor e carinho primeiro, mistério por baixo. Nada de parágrafo longo na tela.

### Exemplo · antes do Golem de Musgo

> **Kitsune Sol:** Olha o tamanho daquilo! Deixa comigo, eu queimo o— espera.
>
> **Zephyra:** Por que ele está de costas pra gente?
>
> **Kitsune Sol:** ...Ele está protegendo alguma coisa.

### Exemplo · depois da luta

> **Golem de Musgo:** Ninho. Bem?
>
> **Zephyra:** Está. Os três ovos.
>
> **Golem de Musgo:** Três. *(ele conta de novo, devagar)* Três.

## Invocação

A invocação é o momento em que alguém ouve você através da fenda. A sequência segue essa ideia:

1. O cristal pulsa como um coração.
2. O jogador rasga a fenda com o dedo.
3. A cor da luz revela o elemento. A intensidade revela a raridade.
4. A silhueta aparece primeiro e hesita por um instante.
5. A criatura atravessa, faz a pose dela e diz a fala que já existe em `summonQuote`.

Lendárias de cinco estrelas entram com um cenário próprio: Ignis Rex renasce das cinzas, Tsukimi desce pela lua, Raijin Kiba chega com o sexto tambor e Sylphina rompe as nuvens. Sempre com opção de pular, inclusive na invocação de dez.

As taxas, os preços e as garantias não mudam.
