import type { VercelRequest, VercelResponse } from '@vercel/node';
import { setHtmlHeaders, withApiHandler } from './_lib/http.js';
import { renderNotFoundPage } from './_lib/pages.js';

function handler(_request: VercelRequest, response: VercelResponse) {
  setHtmlHeaders(response, 'public, s-maxage=60, stale-while-revalidate=300');
  response.status(404).send(renderNotFoundPage());
}

export default withApiHandler(handler);
