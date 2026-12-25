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
- Montagem do zero ensaiada, como no Cloud Run: `package-lock.json` agora vai no repositório com as peças do Linux, Vite e Node travados nas versões testadas, e `.gcloudignore` deixa a arte de fora (38 MB em vez de 558 MB).
- Política de privacidade (`public/privacidade.html`) e botão de apagar conta em Ajustes.

## Ordem obrigatória
O passo a passo com os cliques está em [DIA_DO_LANCAMENTO.md](DIA_DO_LANCAMENTO.md).

1. **Dono:** jogar no iPhone e aprovar (com atenção à Mochila e à dificuldade).
2. **Dono:** escolher a data de início da temporada e o contato da página de privacidade (`<!--CONTATO-->`).
3. **Dono:** ligar o login do Google, criar o banco e publicar `firestore.v2.rules` no projeto novo `prismarift`. Vem ANTES do jogo novo.
4. **Integrador:** ligar em `src/game/release.ts` EXPANSION, CHAPTER6_ON a CHAPTER10_ON e GEAR_ON, preencher SEASON_START e o contato, e repetir as conferências.
5. **Dono autoriza, Integrador publica** no Firebase Hosting (https://prismarift.web.app, configuração em `firebase.json`).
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
