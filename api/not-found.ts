import type { VercelRequest, VercelResponse } from '@vercel/node';
import { setHtmlHeaders } from './_lib/http';
import { renderNotFoundPage } from './_lib/pages';

export default function handler(_request: VercelRequest, response: VercelResponse) {
  setHtmlHeaders(response, 'public, s-maxage=60, stale-while-revalidate=300');
  response.status(404).send(renderNotFoundPage());
}
