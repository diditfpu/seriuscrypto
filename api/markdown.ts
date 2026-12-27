import type { VercelRequest, VercelResponse } from '@vercel/node';
import { withApiHandler } from './_lib/http.js';
import pageHandler from './page.js';

async function handler(request: VercelRequest, response: VercelResponse) {
  request.headers.accept = 'text/markdown';
  return pageHandler(request, response);
}

export default withApiHandler(handler);
