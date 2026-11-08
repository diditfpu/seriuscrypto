import { google } from 'googleapis';
import { createClient } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const SITE_URL = 'https://seriuscrypto.id';
const INDEXING_SCOPE = 'https://www.googleapis.com/auth/indexing';
type ActionType = 'URL_UPDATED' | 'URL_DELETED';

function getServiceAccountCredentials() {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, '\n');
  if (!clientEmail || !privateKey) {
    throw new Error('Google Indexing API credentials are not configured.');
  }
  return { clientEmail, privateKey };
}

function getSupabaseClient() {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase authentication is not configured.');
  }
  return createClient(supabaseUrl, supabaseAnonKey);
}

function getBearerToken(request: VercelRequest) {
  const authorization = request.headers.authorization;
  return authorization?.startsWith('Bearer ') ? authorization.slice(7) : '';
}

function validateTargetUrl(value: unknown) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.origin === SITE_URL ? url.toString() : null;
  } catch {
    return null;
  }
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    response.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const token = getBearerToken(request);
  if (!token) {
    response.status(401).json({ error: 'Authentication required.' });
    return;
  }

  try {
    const supabase = getSupabaseClient();
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user) {
      response.status(401).json({ error: 'Invalid authentication session.' });
      return;
    }

    const targetUrl = validateTargetUrl(request.body?.url);
    const actionType: ActionType = request.body?.type === 'URL_DELETED' ? 'URL_DELETED' : 'URL_UPDATED';
    if (!targetUrl) {
      response.status(400).json({ error: 'A valid SeriusCryptoID URL is required.' });
      return;
    }

    const { clientEmail, privateKey } = getServiceAccountCredentials();
    const auth = new google.auth.JWT(clientEmail, undefined, privateKey, [INDEXING_SCOPE]);
    await auth.authorize();
    const indexing = google.indexing({ version: 'v3', auth });
    const result = await indexing.urlNotifications.publish({
      requestBody: { url: targetUrl, type: actionType },
    });

    response.status(200).json({ data: result.data });
  } catch (error) {
    console.error('[indexing] Failed to send indexing request:', error);
    response.status(500).json({ error: 'Failed to send Google indexing request.' });
  }
}
