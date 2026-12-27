import type { VercelRequest, VercelResponse } from '@vercel/node';
import pageHandler from './page';

export default async function handler(request: VercelRequest, response: VercelResponse) {
  request.headers.accept = 'text/markdown';
  return pageHandler(request, response);
}
