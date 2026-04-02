import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Preflight
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { password, key, data } = req.body;

  // Validar password contra variable de entorno
  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'No autorizado' });
  }

  // Solo permitir keys conocidas
  const ALLOWED_KEYS = ['products', 'lookbook'];
  if (!ALLOWED_KEYS.includes(key)) {
    return res.status(400).json({ error: `Key inválida. Permitidas: ${ALLOWED_KEYS.join(', ')}` });
  }

  if (!Array.isArray(data)) {
    return res.status(400).json({ error: 'data debe ser un array JSON' });
  }

  try {
    await kv.set(key, data);
    return res.status(200).json({ ok: true, key, count: data.length });
  } catch (err) {
    console.error('KV save error:', err);
    return res.status(500).json({ error: 'Error al guardar en KV' });
  }
}
