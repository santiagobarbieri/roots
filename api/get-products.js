import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  // Allow any origin to read (public endpoint)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate');

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const products = await kv.get('products');
    return res.status(200).json(products || []);
  } catch (err) {
    console.error('KV error:', err);
    return res.status(500).json({ error: 'Error al obtener productos' });
  }
}
