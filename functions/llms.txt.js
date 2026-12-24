/**
 * /llms.txt: the built file, with today's self-study program prices (2026-12-24, programs E2).
 *
 * A program's price is one field in the admin. The checkout reads it live; this keeps the AI-facing index equal to
 * it without a site build. The build already writes the same section from the same text (src/lib/programFacts.js),
 * so any failure here serves the built file as it is. The answer is kept at the edge for 5 minutes.
 * _headers does not apply to Function responses, so the type is set here.
 */
import { fetchPrograms, programsMd, withPrograms } from "../src/lib/programFacts.js";

export async function onRequest(context) {
  if (context.request.method !== "GET") return context.next();
  const built = await context.env.ASSETS.fetch(new URL("/llms.txt", context.request.url));
  if (!built.ok) return built;
  const text = await built.text();
  let body = text;
  let live = "no";
  try {
    const list = await fetchPrograms({ cf: { cacheTtl: 300, cacheEverything: true } });
    body = withPrograms(text, programsMd(list, "https://fluentia.academy"));
    live = "yes";
  } catch { /* the built file is a good answer */ }
  return new Response(body, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300", "X-Programs-Live": live },
  });
}
