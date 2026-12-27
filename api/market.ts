import type { VercelRequest, VercelResponse } from '@vercel/node';
import { withApiHandler } from './_lib/http.js';

const COINGECKO_URL = 'https://api.coingecko.com/api/v3';
const coinIds = ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'dogecoin', 'cardano', 'avalanche-2', 'chainlink'];
const allowedDays = new Set([1, 7, 14, 30]);

async function handler(request: VercelRequest, response: VercelResponse) {
  const apiKey = process.env.COINGECKO_API_KEY;
  const type = request.query.type === 'chart' ? 'chart' : 'prices';
  const requestedDays = Number(request.query.days);
  const safeDays = allowedDays.has(requestedDays) ? requestedDays : 7;

  if (!apiKey) {
    response.status(500).json({ error: 'Market feed belum dikonfigurasi.' });
    return;
  }

  const endpoint = type === 'chart'
    ? `${COINGECKO_URL}/coins/bitcoin/market_chart?vs_currency=usd&days=${safeDays}`
    : `${COINGECKO_URL}/simple/price?ids=${coinIds.join(',')}&vs_currencies=usd,idr&include_24hr_change=true&include_24hr_vol=true&include_last_updated_at=true`;

  try {
    const coinGeckoResponse = await fetch(endpoint, {
      headers: { 'x-cg-demo-api-key': apiKey },
    });
    const payload = await coinGeckoResponse.json();
    response.setHeader('Cache-Control', 's-maxage=45, stale-while-revalidate=120');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.status(coinGeckoResponse.status).json(payload);
  } catch {
    response.status(502).json({ error: 'Sumber data market sementara tidak dapat dihubungi.' });
  }
}

export default withApiHandler(handler);
