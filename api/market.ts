import type { VercelRequest, VercelResponse } from '@vercel/node';

const COINGECKO_URL = 'https://api.coingecko.com/api/v3';
const coinIds = ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'dogecoin', 'cardano', 'avalanche-2', 'chainlink'];

export default async function handler(request: VercelRequest, response: VercelResponse) {
  const apiKey = process.env.COINGECKO_API_KEY;
  const type = request.query.type === 'chart' ? 'chart' : 'prices';

  if (!apiKey) {
    response.status(500).json({ error: 'COINGECKO_API_KEY belum dikonfigurasi di Vercel.' });
    return;
  }

  const endpoint = type === 'chart'
    ? `${COINGECKO_URL}/coins/bitcoin/market_chart?vs_currency=usd&days=${Number(request.query.days) || 7}`
    : `${COINGECKO_URL}/simple/price?ids=${coinIds.join(',')}&vs_currencies=usd,idr&include_24hr_change=true&include_24hr_vol=true&include_last_updated_at=true`;

  try {
    const coinGeckoResponse = await fetch(endpoint, {
      headers: { 'x-cg-demo-api-key': apiKey },
    });
    const payload = await coinGeckoResponse.json();
    response.setHeader('Cache-Control', 's-maxage=45, stale-while-revalidate=120');
    response.status(coinGeckoResponse.status).json(payload);
  } catch {
    response.status(502).json({ error: 'CoinGecko tidak dapat dihubungi.' });
  }
}
