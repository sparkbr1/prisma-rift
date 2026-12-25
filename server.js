import compression from 'compression';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');

const app = express();
const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

// Sem isto o Cloud Run manda o código inteiro, sem compactar, a cada visita
app.use(compression());

// O nome destes arquivos muda junto com o conteúdo, então o aparelho pode guardar. Se um sumiu, é 404: devolver a página no lugar quebraria o jogo aberto
app.use('/assets', express.static(path.join(distDir, 'assets'), { immutable: true, maxAge: '1y' }));
app.use('/assets', (_req, res) => {
  res.sendStatus(404);
});
app.use(express.static(distDir, { extensions: ['html'] }));

app.get('/{*splat}', (_req, res) => {
  res.sendFile('index.html', { root: distDir });
});

app.listen(port, host, () => {
  console.log(`Prisma Rift listening on http://localhost:${port}`);
});
