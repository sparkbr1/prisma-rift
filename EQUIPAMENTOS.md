# Equipamentos: proposta (25/12/2026)

Estado: aprovado pelo dono em 25/12/2026. Em produção, ligado só na página de teste. Decidido por ele: aparece só no menu, sem mudar o 3D.

## Por quê
O nível para em 30 na fase 25. Da 26 à 50, o herói só cresce por estrelas e relíquia.

## Como funciona
- Três espaços por herói: **arma** (ataque), **roupa** (vida) e **acessório** (as 6 relíquias de hoje, sem mudança).
- Cinco conjuntos, um por capítulo, do 6 ao 10: 10 peças no total. Os capítulos 1 a 5 não mudam.
- Uma cópia serve a um herói. Repetidas melhoram a peça, do nível 1 ao 5, junto com as Lascas que já existem.
- Cada peça dá +2% no nível 1 e +4% no nível 5. Arma e roupa do mesmo conjunto ligam o efeito:

| Conjunto | Efeito com as duas peças |
|---|---|
| Estação (6) | Começa a luta com +20 de Prisma |
| Gráfica (7) | Técnica recarrega 8% mais rápido |
| Grande Árvore (8) | Recebe 10% mais cura |
| Teatro (9) | Esquiva Perfeita dá +10 de Prisma |
| Vidraria (10) | Elos causam 8% mais dano |

## Como cai
- Primeira vitória no chefe do capítulo: uma peça garantida.
- Repetindo qualquer fase do capítulo: 1 chance em 3. Depois de duas vitórias sem peça, a terceira garante.
- Nunca à venda por dinheiro, nem em sorteio pago, nem no passe.

## Força medida
Simulação, nível 30, 2 estrelas, sem relíquia, 70 lutas por linha (margem de uns 6 pontos, até 12 perto de 50%). O bônus vai para ataque e vida dos quatro heróis.

| Bônus | Fase 46 | Fase 50 |
|---|---|---|
| 0% | 64% | 50% |
| +8% | 81% | 64% |
| +15% | 99% | 84% |
| +25% | 99% | 94% |

Por isso o teto é +4% de ataque e +4% de vida.

Conjuntos medidos na fase 50, com o time inteiro e o Guardião no mesmo conjunto, tudo no nível 5 (robô de reação variável, 110 lutas por rodada):

| Conjunto | Vitórias |
|---|---|
| Sem peça | 44% (220 lutas) |
| Estação | 57% (220) |
| Gráfica | 57% (110) |
| Grande Árvore | 58% (110) |
| Teatro | 53% (110) |
| Vidraria | 56% (110) |

Prisma extra é sensível: +10 no começo deu 69%, mais que +20, porque alinha os quatro heróis para um Elo triplo cedo. Medir de novo se o Prisma inicial mudar.

## Telas
- Ficha do herói: três espaços; tocar abre um modal com as peças e a comparação "antes e depois".
- Botão **Equipar melhor**.
- Mochila ganha a aba Equipamentos. O resultado da luta mostra a peça que caiu.

## Salvamento
- As peças cabem na `bag`: 27 ids hoje, com os amigos até o capítulo 10, mais 10 peças, de 60 permitidos.
- Quem veste o quê e o nível de cada peça pedem um campo novo, `gear`. As regras v2 do banco ainda não foram publicadas: incluir o campo antes evita publicar duas vezes.
- Fica desligado no jogo principal, atrás de uma chave, e ligado só na página de teste.

## Mercado (depois, no online)
1. Trocar Lascas, Amigos e peças comuns de nível 1, por moeda do jogo.
2. Peça melhorada, relíquia e herói ficam presos à conta.
3. Só abre quando um servidor conferir ganho e troca de cada item. Hoje o aparelho escreve o próprio save, e daria para falsificar.

## Quem faz
GPT: 10 ícones. Claude integrador: regras, telas e testes. Antigravity: jogar e avaliar. 3D: nada.
