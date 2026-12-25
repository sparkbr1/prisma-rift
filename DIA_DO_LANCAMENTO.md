# Dia do lançamento: passo a passo do dono

O jogo vai morar em **https://prismarift.web.app**, no projeto Firebase `prismarift`, plano grátis (Spark). Nesse plano o Google não cobra: se passar do limite, o serviço pausa. Nunca aceite o plano Blaze sem falar com o Integrador.

O projeto antigo (`velvety-axe-z1w5c`, do Google AI Studio) não é mais usado pelo código. O progresso salvo lá não passa para o novo.

## 1. Preparar a casa nova (uma vez só)
- [x] Criar o projeto `prismarift` e registrar o app Web.
- [ ] **Login:** menu Authentication, Começar, Google, Ativar, escolher o e-mail de suporte, Salvar. Em Configurações, Domínios autorizados, conferir se `prismarift.web.app` está na lista.
- [ ] **Banco:** menu Firestore Database, Criar banco de dados, edição Standard, nome `(default)`, local `southamerica-east1`, modo de produção.
- [ ] **Regras:** no Firestore, aba Regras, apagar tudo, colar o conteúdo de [firestore.v2.rules](firestore.v2.rules) e Publicar.

## 2. Publicar
O dono autoriza e o Integrador publica deste PC. A senha fica só na página do Google.

1. O dono entra uma vez com `firebase login`.
2. Teste em endereço provisório, que vence sozinho: `firebase hosting:channel:deploy novo`
3. No ar: `firebase deploy --only hosting`

Para voltar uma versão com problema: menu Hosting, Histórico de lançamentos, Reverter. Não volte para uma versão com menos heróis ou capítulos: ela não entende os saves novos. Nesse caso, conserte e publique por cima.

## 3. Conferir no endereço do jogo
- [ ] Entrar com o Google.
- [ ] Jogar uma fase, fechar, abrir de novo e ver se salvou.
- [ ] Abrir em outro aparelho com a mesma conta.
- [ ] Ouvir as vozes e desligar em Ajustes.
- [ ] Com uma conta de teste, apagar a conta em Ajustes.

Limites grátis: o Hosting dá 10 GB por mês (cada jogador novo baixa uns 8 MB, perto de 1.000 jogadores novos) e o Firestore tem cotas diárias de leitura e escrita. Olhar a aba Uso nos primeiros dias.

## 4. Só então postar
O jogo é grátis e roda no navegador; não prometa loja, prêmio, sorteio nem multiplayer.

**Um dia antes, com o vídeo curto**
> Ei! Dá tempo? 🦊🔥
> Amanhã a fenda se abre. Marca quem vai jogar com você!
> #PrismaRift #rpg #jogobrasileiro

**No dia, com o trailer**
> Por cem anos, ninguém respondeu ao chamado. Até hoje! ⚡
> PRISMA RIFT já está no ar: 10 capítulos, 42 heróis em 3D e chefes gigantes.
> Joga grátis, direto no navegador do celular: https://prismarift.web.app
> #PrismaRift #rpg #anime #jogobrasileiro

**Dois dias depois, com o vídeo dos heróis**
> Kitsune queima, Raijin protege, Tsukimi cura.
> E você? Quem entra no seu time? 👇
> https://prismarift.web.app
> #PrismaRift #rpg #anime

**Para mandar no WhatsApp**
> Fiz um jogo! 🦊 É um RPG de heróis em 3D, grátis, abre no navegador do celular. Joga a primeira fase e me conta o que achou: https://prismarift.web.app

**Instagram e TikTok:** o Google não deixa fazer login dentro desses aplicativos. O jogo avisa e ensina a abrir no Safari ou no Chrome, mas vale escrever também: "abra no navegador".
