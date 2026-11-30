import type { Express } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { MsEdgeTTS } from 'msedge-tts';
import { synthesizeEdgeSegment } from './edge-tts-backend';
import { edgeTtsTransport } from './edge-tts-transport.server';

interface EdgeVoice { ShortName: string; Locale: string; Gender: string }
let cache: { voices: EdgeVoice[]; expires: number } | undefined;
let pending: Promise<EdgeVoice[]> | undefined;
let active = 0;

async function voices(): Promise<EdgeVoice[]> {
  if (cache && cache.expires > Date.now()) return cache.voices;
  if (!pending) {
    pending = (async () => {
      const client = new MsEdgeTTS();
      const raw: unknown = await client.getVoices();
      if (!Array.isArray(raw)) throw new Error('Invalid voice catalog');
      const result = raw.filter((v): v is EdgeVoice => v && typeof v.ShortName === 'string' && typeof v.Locale === 'string' && typeof v.Gender === 'string')
        .map(v => ({ ShortName: v.ShortName, Locale: v.Locale, Gender: v.Gender }));
      if (!result.length) throw new Error('Empty voice catalog');
      cache = { voices: result, expires: Date.now() + 300000 };
      return result;
    })().finally(() => { pending = undefined; });
  }
  return pending;
}

export function registerEdgeTtsApi(app: Express): void {
  app.use('/api/tts/edge', (req, res, next) => {
    if (process.env.ENABLE_EDGE_TTS !== '1') { res.status(503).json({error:'Edge TTS disabled'}); return; }
    const origin = req.get('origin');
    const allowed = process.env.EDGE_TTS_ALLOWED_ORIGIN;
    if (!allowed || (origin ? origin !== allowed : req.method !== 'GET' || req.get('sec-fetch-site') !== 'same-origin') || req.get('sec-fetch-site') === 'cross-site') {
      res.status(403).json({error:'Origin not allowed'}); return;
    }
    const secret = process.env.EDGE_TTS_ACCESS_TOKEN;
    const supplied = req.get('authorization') || '';
    const expected = 'Bearer ' + (secret || '');
    const a = Buffer.from(supplied), b = Buffer.from(expected);
    if (!secret || a.length !== b.length || !timingSafeEqual(a,b)) { res.status(401).json({error:'Edge authorization required'}); return; }
    next();
  });
  app.get('/api/tts/edge/voices', async (_req, res) => {
    try { res.json(await voices()); }
    catch { res.status(502).json({error:'Edge catalog unavailable'}); }
  });
  app.post('/api/tts/edge/synthesize', async (req, res) => {
    const {text, voiceId} = req.body ?? {};
    if (typeof text !== 'string' || !text.trim() || text.length > 4000 || typeof voiceId !== 'string' || voiceId.length > 100) {
      res.status(400).json({error:'Invalid segment'}); return;
    }
    if (active >= 2) { res.status(429).json({error:'Edge TTS busy'}); return; }
    active++;
    const controller = new AbortController();
    const cancel = () => { if (!res.writableEnded) controller.abort(); };
    res.once('close', cancel);
    try {
      const catalog = await voices();
      controller.signal.throwIfAborted();
      if (!catalog.some(v => v.ShortName === voiceId)) { res.status(400).json({error:'Unknown voice'}); return; }
      const bytes = await synthesizeEdgeSegment(edgeTtsTransport, text, voiceId, new Set(catalog.map(v => v.ShortName)), controller.signal);
      if (!controller.signal.aborted) res.set('Cache-Control','no-store').type('audio/mpeg').send(Buffer.from(bytes));
    } catch {
      if (!controller.signal.aborted && !res.headersSent) res.status(502).json({error:'Edge synthesis unavailable'});
    } finally { active--; res.off('close', cancel); }
  });
}
