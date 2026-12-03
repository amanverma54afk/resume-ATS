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

app.get(['/resumely.js', '/resumely.css', '/av-resume.svg'], (req, res) => {
  res.sendFile(join(projectRoot, 'public', req.path.slice(1)));
});

app.get('*', (req, res, next) => {
  if (req.path === '/api' || req.path.startsWith('/api/')) return next();
  res.status(404).sendFile(join(projectRoot, 'public', '404.html'));
});

app.use(api);

export default app;
