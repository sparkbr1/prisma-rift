# Retratos prontos dos heróis

As fotos que o jogo usa nas cartas e no menu ficam em `src/assets/ui/retratos/<id>.webp`. São as mesmas que o jogo desenharia na hora, só que já prontas: o menu abre sem parar para desenhá-las.

- `npm run retratos` gera as que faltam ou mudaram. Use `npm run retratos -- kuro` para uma só e `npm run retratos -- --todos` para todas. Precisa do Chrome ou do Edge (`CHROME_PATH`, se estiver em outro lugar).
- `npm run retratos:conferir` diz quais heróis regerar. Não abre navegador e não faz parte do `build`.

Rode o verificador depois de mexer no modelo, na raridade, nas cores ou no elemento de um herói. Ele compara com `impressoes.json`, que cobre as funções de desenho, a versão do three, a malha e esses dados. Se a mudança for em uma função auxiliar fora dessa lista, use `--todos`.

Herói sem foto pronta, ou cuja foto não carrega, é desenhado na hora.
