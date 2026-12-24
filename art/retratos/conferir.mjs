// npm run retratos:conferir — diz quais retratos de src/assets/ui/retratos ficaram para trás. Não usa o Chrome nem muda arquivos.
import { fingerprints, openVite, outdated } from './comum.mjs';

const vite = await openVite();
try {
  const now = await fingerprints(vite);
  const { missing, changed } = outdated(now);
  const late = [...changed, ...missing];
  if (late.length > 0) {
    if (changed.length > 0) console.error(`Retratos desatualizados (o herói mudou depois da foto): ${changed.join(', ')}`);
    if (missing.length > 0) console.error(`Heróis sem retrato pronto (o jogo desenha na hora): ${missing.join(', ')}`);
    console.error(`Para corrigir: npm run retratos -- ${late.join(' ')}`);
    process.exitCode = 1;
  } else console.log(`Retratos em dia: ${Object.keys(now).length}.`);
} catch (error) {
  console.error(`Não consegui conferir os retratos: ${error.message}`);
  process.exitCode = 1;
} finally {
  await vite.close();
}
