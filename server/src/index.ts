import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleMcpHttpRequest } from './mcp/http.js';
import { museumRouter } from './routes/museum.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.use('/api', museumRouter);

app.all('/mcp', (req, res) => {
  void handleMcpHttpRequest(req, res);
});

const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Server error]', err);
  res.status(500).json({ error: 'Erreur interne du musée.' });
});

app.listen(PORT, () => {
  console.log(`🏛️  Serveur du Musée 2006–2046 démarré sur http://localhost:${PORT}`);
  console.log(`🤖  Serveur MCP HTTP disponible sur http://localhost:${PORT}/mcp`);
});

