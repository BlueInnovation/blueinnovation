// Worker davanti all'app (dist/), con le stesse regole che erano in vercel.json:
// - porta tutto su https://www.blueinnovation.it (da http:// e dal dominio senza www);
// - /app/Immagini/* arriva dallo spazio file Vercel Blob;
// - /__l5e/assets-v1/* (PDF delle policy) arriva da Lovable;
// - il resto è l'app React, con index.html per le rotte (not_found_handling in wrangler.jsonc).
const BLOB = 'https://mavxcmz0j7m9hokm.public.blob.vercel-storage.com';
const LOVABLE = 'https://blueinnovation.lovable.app';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isApex = url.hostname === 'blueinnovation.it';
    const isHttp = url.protocol === 'http:' && !url.hostname.endsWith('.workers.dev') && url.hostname !== 'localhost';
    if (isApex || isHttp) {
      url.protocol = 'https:';
      if (isApex) url.hostname = 'www.blueinnovation.it';
      return Response.redirect(url.toString(), 308);
    }
    if (url.pathname.startsWith('/app/Immagini/')) {
      return fetch(BLOB + url.pathname + url.search, { method: request.method, headers: request.headers });
    }
    if (url.pathname.startsWith('/__l5e/assets-v1/')) {
      return fetch(LOVABLE + url.pathname + url.search, { method: request.method, headers: request.headers });
    }
    return env.ASSETS.fetch(request);
  },
};
