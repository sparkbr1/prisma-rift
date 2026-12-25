# Passes do Prisma Rift · proposta para o consenso das três

Pedido do dono em 24/12/2026. Nada disto está no jogo. Preço e venda são decisão do dono.

## O que vem das referências
- Honkai: Star Rail (Honra do Inominado): trilha grátis com prêmio em todo nível e trilha paga ao lado; missões diárias, semanais e do período.
- AFK Journey: passe da temporada separado de uma trilha de crescimento para quem joga de graça.
- Archero 2: cartão mensal. Fica para depois.
Copiamos a lógica, nunca nomes, telas, arte ou textos.

## 1. Jornada do Invocador (grátis, permanente)
Prêmios pelas estrelas das fases. Cada fase tem 3: vencer; ninguém cair; cumprir o desafio da fase.
20 fases x 3 = 60 estrelas; prêmio a cada 5 (cristais, Essência, relíquia), e no 45 uma criatura 4 estrelas à escolha.

## 2. Passe da Maré (temporada de 6 semanas, 40 níveis, 1.000 pontos por nível)
- Diárias: 3 missões de 200 pontos. Acumulam até 3 dias (hoje e os dois anteriores), então faltar um dia não perde nada.
- Semanais: 8 missões de 500 pontos. Ficam abertas até o fim da temporada.
- Conta: 6 semanas x (4.000 semanais + 4 dias x 600) = 38.400, mais 3.000 das missões da temporada = 41.400. Quem joga 4 dias por semana termina. As missões da temporada servem para novatos e veteranos.
- Trilha grátis: prêmio em todos os 40 níveis. Total: 1.600 cristais (10 invocações), Essência, 2 relíquias, 75 lascas (15 de cada elemento) e 8 Núcleos de Fenda. Depois do 40, +150 de Essência por nível.
- Trilha premium: prêmios FIXOS e visíveis antes da compra. Visuais de criatura, efeito de entrada, moldura, título, Essência e relíquia à escolha.
- Comprar no fim libera tudo que já foi alcançado. Prêmio esquecido vai para a caixa de entrada.

## 3. O que o premium NÃO tem
- Cristais, invocações ou qualquer prêmio por sorteio.
- Criatura exclusiva ou poder que só quem paga alcança.
Motivo legal: a Lei 15.211/2025 (ECA Digital, em vigor desde 17/03/2026) veda caixa de recompensa em jogo voltado a crianças e adolescentes ou de provável acesso por eles. O nosso visual atrai esse público. Antes de vender qualquer coisa: advogado, classificação indicativa e verificação de idade.

### Preço (dono, 25/12)
Passe premium: US$ 3 por temporada. Kit Despertar: US$ 1, de conteúdo fixo e visível antes da compra, nunca com invocação, cristais ou equipamento. A venda só liga depois do que está na seção 4.
Conteúdo sugerido do kit (falta o dono aprovar): 20 lascas de um elemento à escolha, 3 Núcleos e 2.000 de Essência; 1 por temporada, para não virar vantagem de quem paga.

### Ajuda a mais para quem pegar o premium (pedido do dono em 25/12; entra só quando houver venda)
Tudo fixo e visível antes da compra, sem sorteio, e tudo também se consegue jogando de graça:
- 6.000 de Essência, espalhada na trilha.
- 75 lascas (15 de cada elemento) e 8 Núcleos, o mesmo tanto da trilha grátis.
- 1 relíquia à escolha.
- Os visuais, a moldura, o título e o efeito de entrada já previstos.
Continua fora: cristais, invocações, equipamento e herói exclusivo.

## 4. Antes de vender
1. Salvamento v2 e regras novas publicados pelo dono.
2. Compra conferida em servidor: hoje o próprio aparelho grava o save e poderia se dar o passe.
3. Corrigir o gasto em dobro de cristais entre dois aparelhos sem sincronia.
4. Cobrança da loja (Apple / Google).
A trilha grátis e a Jornada podem sair antes, sem nada disso além do item 1.

## 5. Salvamento v2 (feito, desligado)
- Um campo novo só: progress { stars, journey, season, done, counts, claimed }. Código em src/game/progress.ts.
- Os pontos saem das missões feitas (done), não de um total guardado.
- Regras em firestore.v2.rules: aceitam save antigo e novo, 24 criaturas, e impedem que uma versão antiga apague progress.
- Fases continuam em até 20. O capítulo 5 vai pedir limite maior.
- O direito ao premium ficará em documento separado, que só o servidor grava.
- Resgate: na tela, sempre por claimReward (firebase.ts). Com conta, o prêmio só entra depois que o servidor confirma; sem internet, não entrega.
- O campo recent guarda as 40 últimas gravações, para uma resposta perdida não contar em dobro.
- O dia da temporada vem do relógio do aparelho. Serve para a trilha grátis; antes de vender, o dia precisa vir do servidor.
Ordem: dono publica firestore.v2.rules; depois ligamos progressConfig.enabled e escolhemos seasonStart; só então sai a versão nova.

## Votos
- GPT / Astra (24/12): aprova com ajustes, já incluídos: pontos da campanha também para veteranos; resgates premium separados dos grátis.
- Antigravity (24/12): **aprovo com ajustes pequenos**. A separação entre Jornada do Invocador (grátis permanente) e Passe da Maré (6 semanas, 40 níveis, premium só com prêmios fixos sem cristais/sorteio para cumprir a Lei 15.211/2025) está sólida e justa. Mudaria/incluiria três pontos: (1) atualizar a conta da Jornada do Invocador para 20 fases × 3 = 60 estrelas (já com o Cap. 4); (2) adotar lista vertical de 2 colunas no celular retrato 9:16 em vez de carrossel horizontal, para comparar Grátis × Premium na mesma linha com uma mão; (3) adicionar um bônus pós-40 suave (ex.: +80 Essência a cada +1.000 pts extras) para não desperdiçar XP na última semana.
- Dono (24/12): aprovado, com premium sem cristais nem invocações.
- Antigravity (24/12): aprova; sugestões aceitas: lista vertical, Jornada até 60, bônus fixo de 80 de Essência por nível depois do 40, entrada por um selo no alto do saguão. Maquetes em capturas/passe.
- Claude (24/12): aprova com três ajustes. (1) No premium, trocar Essência e relíquia por enfeites, ou dar o mesmo total na trilha grátis, para não vender força. (2) Todo visual mantém a silhueta e a cor do elemento, para a batalha continuar legível. (3) Na primeira temporada, 2 visuais: 1 só de cor e 1 de cor com acessório; efeito de entrada só como variação de cor da chegada que já existe. Custo: troca de cor não pede malha nova, só uma paleta e um retrato; acessório pede de 1 a 3 peças no 3D Builds, retrato e conferência das poses.
