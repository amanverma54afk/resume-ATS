import express from 'express';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import api from './backEnd/app.js';

const app = express();
const projectRoot = dirname(fileURLToPath(import.meta.url));

// Serve the browser app at the domain root. Keep API handlers under /api.
app.get('/', (req, res) => {
  res.sendFile(join(projectRoot, 'public', 'index.html'));
});

app.get(['/resumely.js', '/resumely.css'], (req, res) => {
  res.sendFile(join(projectRoot, 'public', req.path.slice(1)));
});

app.use(api);

export default app;
