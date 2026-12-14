import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";

const clientId = process.env.SPOTIFY_CLIENT_ID;
if (!clientId) throw new Error("Set SPOTIFY_CLIENT_ID in .env.local first.");
const redirect = "http://127.0.0.1:3000/api/spotify/callback";
const verifier = randomBytes(48).toString("base64url");
const state = randomBytes(24).toString("base64url");
const params = new URLSearchParams({
  client_id: clientId, response_type: "code", redirect_uri: redirect, state,
  scope: "user-read-currently-playing user-read-recently-played",
  code_challenge_method: "S256",
  code_challenge: createHash("sha256").update(verifier).digest("base64url"),
});
const server = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (req.headers.host !== "127.0.0.1:3000") return res.writeHead(403).end();
  const url = new URL(req.url, redirect);
  if (url.pathname === "/connect") {
    return res.writeHead(302, { Location: "https://accounts.spotify.com/authorize?" + params }).end();
  }
  const code = url.searchParams.get("code");
  if (url.pathname !== "/api/spotify/callback" || url.searchParams.get("state") !== state || !code) {
    return res.writeHead(400).end("Authorization incomplete. Return to /connect to retry.");
  }
  try {
    const response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "authorization_code", code, redirect_uri: redirect,
        client_id: clientId, code_verifier: verifier,
      }),
    });
    const tokens = await response.json();
    if (!response.ok || !tokens.refresh_token) throw new Error();
    const env = await readFile(".env.local", "utf8");
    const next = env.replace(/^(?:SPOTIFY_REFRESH_TOKEN|VITE_LASTFM_USERNAME|VITE_LASTFM_API_KEY)=.*\r?\n?/gm, "").trimEnd();
    await writeFile(".env.local", next + "\nSPOTIFY_REFRESH_TOKEN=" + tokens.refresh_token + "\n", { mode: 0o600 });
    res.end("Spotify connected. You can close this tab and return to the portfolio.");
    console.log("Spotify connected. Refresh token saved locally.");
    server.close();
  } catch {
    res.writeHead(502).end("Spotify authorization failed. Return to /connect to retry.");
  }
});
server.listen(3000, "127.0.0.1", () => console.log("Open http://127.0.0.1:3000/connect"));
setTimeout(() => server.close(), 15 * 60_000).unref();
