import 'dotenv/config'; // must stay the first import: loads .env
import express from 'express';
import cors from 'cors';
import { askClaude, claudeConfigured, modelName, ApiError } from './claude.js';

const app = express();
const PORT = process.env.PORT || 5000;

// ---- CORS: which websites may call this API ----
const allowed = [
  'https://aaryamishra67-sys.github.io', // your GitHub Pages site
  'http://localhost:5173', 'http://localhost:3000',
  'http://localhost:5500', 'http://127.0.0.1:5500', // VS Code Live Server
  ...(process.env.FRONTEND_URL || '').split(',')
].map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);

app.set('trust proxy', 1); // Render sits behind a proxy
app.use(cors({
  origin(origin, cb) {
    if (!origin || allowed.includes(origin)) return cb(null, true); // no Origin = curl/Postman
    cb(new ApiError(403, 'This website is not allowed to use the API (CORS).'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json({ limit: '100kb' }));

// ---- tiny rate limiter (protects your API credit) ----
const hits = new Map();
function limiter(req, res, next) {
  const now = Date.now();
  const rec = hits.get(req.ip);
  if (!rec || rec.reset < now) { hits.set(req.ip, { count: 1, reset: now + 60000 }); return next(); }
  if (++rec.count > 20) return next(new ApiError(429, 'Too many requests. Please wait a minute and try again.'));
  next();
}
setInterval(() => { const n = Date.now(); for (const [k, v] of hits) if (v.reset < n) hits.delete(k); }, 60000).unref();

// ---- routes ----
app.get('/', (req, res) => res.json({ success: true, name: 'LifeMate AI API', health: '/api/health' }));

app.get('/api/health', (req, res) => res.json({
  success: true,
  status: 'ok',
  ai: claudeConfigured() ? 'configured' : 'missing ANTHROPIC_API_KEY',
  model: modelName(),
  time: new Date().toISOString()
}));

// POST /api/chat   body: { message, history: [{role:'user'|'assistant'|'ai', text}], profile, context? }
app.post('/api/chat', limiter, async (req, res, next) => {
  try {
    const { message, history, profile, context } = req.body || {};
    if (typeof message !== 'string' || !message.trim()) throw new ApiError(400, 'Please type a message.');
    if (message.length > 4000) throw new ApiError(400, 'Message is too long (max 4000 characters).');
    if (history !== undefined && !Array.isArray(history)) throw new ApiError(400, 'history must be a list.');
    if (profile !== undefined && (typeof profile !== 'string' || profile.length > 40)) throw new ApiError(400, 'profile is invalid.');
    if (context !== undefined && (typeof context !== 'string' || context.length > 1500)) throw new ApiError(400, 'context is invalid.');

    const reply = await askClaude({ message: message.trim(), history, profile, context });
    res.json({ success: true, reply });
  } catch (err) {
    next(err);
  }
});

// ---- errors ----
app.use((req, res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`)));
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ success: false, error: 'Request body is not valid JSON.' });
  if (err?.type === 'entity.too.large') return res.status(413).json({ success: false, error: 'Request body is too large.' });
  if (err instanceof ApiError) return res.status(err.status).json({ success: false, error: err.message });
  console.error('[unexpected error]', err);
  res.status(500).json({ success: false, error: 'Internal server error.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`LifeMate AI backend running on port ${PORT}`);
  console.log(`Claude: ${claudeConfigured() ? 'configured (' + modelName() + ')' : 'NOT configured, set ANTHROPIC_API_KEY'}`);
  console.log(`Allowed websites: ${allowed.join(', ')}`);
});
