import { describe, it, expect, vi } from "vitest";
import worker from "../../worker/index.js";

const assetResponse = new Response("asset");

function run(url: string) {
  const env = { ASSETS: { fetch: vi.fn(async () => assetResponse) } };
  return { env, response: worker.fetch(new Request(url), env) };
}

describe("Cloudflare worker", () => {
  it("redirects the apex domain to https://www.blueinnovation.it keeping path and query", async () => {
    const { env, response } = run("https://blueinnovation.it/parita-di-genere?lang=en");
    const res = await response;
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://www.blueinnovation.it/parita-di-genere?lang=en");
    expect(env.ASSETS.fetch).not.toHaveBeenCalled();
  });

  it("redirects http to https", async () => {
    const res = await run("http://www.blueinnovation.it/").response;
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://www.blueinnovation.it/");
  });

  it("serves the policy PDF and the pages from the static assets", async () => {
    for (const path of ["/documenti/politica-parita-di-genere-blue-innovation.pdf", "/parita-di-genere", "/"]) {
      const { env, response } = run(`https://www.blueinnovation.it${path}`);
      expect(await response).toBe(assetResponse);
      expect(env.ASSETS.fetch).toHaveBeenCalledTimes(1);
    }
  });

  it("no longer proxies Vercel Blob or Lovable paths", async () => {
    for (const path of ["/app/Immagini/logo.png", "/__l5e/assets-v1/x/policy.pdf"]) {
      const { env, response } = run(`https://www.blueinnovation.it${path}`);
      expect(await response).toBe(assetResponse);
      expect(env.ASSETS.fetch).toHaveBeenCalledTimes(1);
    }
  });
});
