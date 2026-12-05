// Worker davanti all'app (dist/):
// - porta tutto su https://www.blueinnovation.it (da http:// e dal dominio senza www);
// - il resto (app React e file statici, compreso /documenti/*.pdf) arriva da dist/,
//   con index.html per le rotte (not_found_handling in wrangler.jsonc).
const CANONICAL_HOST = 'www.blueinnovation.it';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isApex = url.hostname === 'blueinnovation.it';
    const isHttp = url.protocol === 'http:' && !url.hostname.endsWith('.workers.dev') && url.hostname !== 'localhost';
    if (isApex || isHttp) {
      url.protocol = 'https:';
      if (isApex) url.hostname = CANONICAL_HOST;
      return Response.redirect(url.toString(), 308);
    }
    return env.ASSETS.fetch(request);
  },
};
