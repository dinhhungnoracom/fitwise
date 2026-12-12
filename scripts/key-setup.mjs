import { randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const keyFile = path.join(projectRoot, ".env.local");

export async function saveKey(key, destination = keyFile) {
  if (!/^[A-Za-z0-9._~+/=-]{16,512}$/.test(key)) {
    throw new Error("Enter the API key from the email, without spaces or line breaks.");
  }

  let existing = "";
  try {
    existing = await readFile(destination, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  const otherLines = existing.split(/\r?\n/).filter((line) => !/^\s*CLOTHSY_API_KEY\s*=/.test(line));
  const content = `${otherLines.filter(Boolean).join("\n")}${otherLines.some(Boolean) ? "\n" : ""}CLOTHSY_API_KEY=${key}\n`;
  const temporary = `${destination}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, content, { flag: "wx", mode: 0o600 });
    await rename(temporary, destination);
  } catch (error) {
    try { await unlink(temporary); } catch { /* no temporary file */ }
    throw error;
  }
}

function document(token, hasKey) {
  const heading = hasKey ? "Replace Clothsy API key" : "Save Clothsy API key";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${heading} · Fitwise</title>
<style>
:root{color-scheme:light;font-family:system-ui,sans-serif}body{margin:0;background:#f7f4ed;color:#24231f;min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box}main{width:min(100%,440px);background:#fff;border:1px solid #d9d5cb;border-radius:16px;padding:28px;box-shadow:0 12px 40px #24231f12}h1{font-size:1.6rem;margin:0 0 12px}p{line-height:1.5;color:#4d4b45}label{display:block;font-weight:600;margin:24px 0 8px}input{box-sizing:border-box;width:100%;font:inherit;font-size:1rem;border:1px solid #77736a;border-radius:8px;padding:12px;min-height:48px}input:focus-visible,button:focus-visible{outline:3px solid #7051bc;outline-offset:2px}button{width:100%;font:inherit;font-weight:700;background:#24231f;color:white;border:0;border-radius:8px;min-height:48px;margin-top:20px;cursor:pointer}.note{font-size:.9rem}
</style></head><body><main><h1>${heading}</h1><p>Paste the key from your email. This local form saves it to <code>fitwise/.env.local</code> and closes after saving.</p><form method="post" action="/"><input type="hidden" name="token" value="${token}"><label for="api-key">Clothsy API key</label><input id="api-key" name="key" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" required minlength="16" maxlength="512" autofocus><button type="submit">Save key locally</button></form><p class="note">The key is not shown again, sent to chat, or added to Git.</p></main></body></html>`;
}

function respond(response, status, body, contentType = "text/html; charset=utf-8") {
  response.writeHead(status, {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
  });
  response.end(body);
}

export async function startSetupServer(destination = keyFile) {
  const token = randomBytes(32).toString("hex");
  let saved = false;
  const server = createServer(async (request, response) => {
    const address = server.address();
    if (request.headers.host !== `127.0.0.1:${address.port}` || request.url !== "/") {
      respond(response, 404, "Not found", "text/plain; charset=utf-8");
      return;
    }
    if (request.method === "GET") {
      let hasKey = false;
      try { hasKey = /(?:^|\n)CLOTHSY_API_KEY\s*=/.test(await readFile(destination, "utf8")); } catch { /* no file yet */ }
      respond(response, 200, document(token, hasKey));
      return;
    }
    // The random hidden token protects the POST. Some in-app browsers do not
    // send a normal Origin header for localhost, so do not depend on it.
    if (request.method !== "POST" || saved) {
      respond(response, 403, "Request rejected", "text/plain; charset=utf-8");
      return;
    }
    try {
      let body = "";
      for await (const chunk of request) {
        body += chunk;
        if (body.length > 2048) throw new Error("Request is too large.");
      }
      const fields = new URLSearchParams(body);
      const submitted = Buffer.from(fields.get("token") ?? "");
      const expected = Buffer.from(token);
      if (submitted.length !== expected.length || !timingSafeEqual(submitted, expected)) {
        respond(response, 403, "This form expired. Reopen the local setup link.", "text/plain; charset=utf-8");
        return;
      }
      await saveKey(fields.get("key") ?? "", destination);
      saved = true;
      respond(response, 200, '<!doctype html><html lang="en"><meta charset="utf-8"><title>Key saved · Fitwise</title><body style="font:18px system-ui;padding:40px"><h1>Key saved</h1><p>The key is in <code>fitwise/.env.local</code>. You can close this tab.</p></body></html>');
      server.close();
    } catch (error) {
      respond(response, 400, `<!doctype html><html lang="en"><meta charset="utf-8"><body style="font:18px system-ui;padding:40px"><h1>Key not saved</h1><p>${error.message === "Request is too large." ? error.message : "Check the key format and try again."}</p><a href="/">Back to form</a></body></html>`);
    }
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  setTimeout(() => server.close(), 20 * 60 * 1000).unref();
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { url } = await startSetupServer();
  process.stdout.write(`Open this local form: ${url}\n`);
}
