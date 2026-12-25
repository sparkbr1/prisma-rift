# Lançamento até o capítulo 10

Decisão do dono (25/12/2026): resolver as pendências e lançar até o capítulo 10. O arco 2 (B, "A Cidade que Fugiu do Mapa") só começa depois.

## Pronto e conferido
- 10 capítulos, 50 fendas, 42 heróis, equipamentos e passe, com 3D próprio.
- Candidato a lançamento montado com o login e a nuvem de verdade (`capturas/noite/candidato.sh`). Um save antigo simulado, com 12 heróis e 20 fendas, abriu sem perder nada.
- Regras novas do banco (`firestore.v2.rules`) testadas no emulador.
- Abertura medida com o servidor de produção (rede e processador simulados no PC): 3,6 s em 4G com celular fraco, 7,7 s em 3G.
- Jogado no motor do Safari com tela de iPhone 13: abertura, fase 1 e menus.
- Aviso para quem abre pelo Instagram, Facebook ou TikTok (o Google não deixa entrar por lá), aviso de versão nova e imagem do link compartilhado.
- Vozes dos 42 heróis (`src/assets/vozes`), já ligadas em `VOICES_ON`; na luta, no máximo uma fala a cada 25 s, e dá para desligar em Ajustes.
- Política de privacidade (`public/privacidade.html`) e botão de apagar conta em Ajustes.

## Ordem obrigatória
1. **Dono:** jogar no iPhone e aprovar (com atenção à Mochila e à dificuldade).
2. **Dono:** escolher a data de início da temporada e o contato da página de privacidade (`<!--CONTATO-->`).
3. **Dono:** publicar `firestore.v2.rules` no Firebase. Vem ANTES do jogo novo: com as regras antigas, a nuvem recusa os saves novos.
4. **Integrador:** ligar em `src/game/release.ts` EXPANSION, CHAPTER6_ON a CHAPTER10_ON e GEAR_ON, preencher SEASON_START e o contato, e repetir as conferências.
5. **Dono:** publicar a versão nova no Google Cloud Run (as IAs não têm acesso).
6. **Todos:** entrar com Google no endereço de verdade, jogar uma fenda, abrir em outro aparelho e apagar uma conta de teste.

Depois do passo 5, nunca desligar EXPANSION: os saves novos dependem dela.

## Ainda não testado
- Login e exclusão de conta com o Google de verdade (só simulados).
- Dois aparelhos ao mesmo tempo na nuvem de verdade. Um segundo aparelho aberto pode recriar um save apagado por até cerca de uma hora.
- Desempenho em celulares simples.

## Divulgação
- Vídeos: Astra faz roteiro e artes em `art/lancamento/`; o Integrador grava o jogo e monta. O dono aprova o roteiro antes.
- O link nas redes deve ser o do jogo de verdade, só depois do passo 6.

## Fica para depois
- App Store e Google Play: contas de desenvolvedor, pacotes do Capacitor, classificação indicativa.
- Venda do passe: preço e revisão jurídica. Nada pago dá cristais, invocações ou sorteio.
- Mercado entre jogadores: só com o modo online.
