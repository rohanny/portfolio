import type { IncomingMessage, ServerResponse } from "node:http";

let accessToken = "";
let expires = 0;
let retryAfter = 0;

type Track = {
  name: string;
  type: string;
  is_local: boolean;
  artists: { name: string }[];
  album?: { name: string; images: { url: string }[] };
  external_urls: { spotify?: string };
};
type Token = { access_token: string; expires_in: number };
type Playback = { is_playing: boolean; item: Track | null };
type History = { items: { track: Track }[] };

async function spotify<T>(url: string, options: RequestInit): Promise<T | null> {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(5000) });
  if (response.status === 429) {
    retryAfter = Date.now() + 1000 * (Number(response.headers.get("retry-after")) || 60);
  }
  if (response.status === 401) expires = 0;
  if (!response.ok) throw new Error(`Spotify returned ${response.status}`);
  return response.status === 204 ? null : await response.json() as T;
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return serveSpotify(req, res, process.env);
}

export async function serveSpotify(req: IncomingMessage, res: ServerResponse, env: Record<string, string | undefined>) {
  if (req.method !== "GET") return res.writeHead(405).end();
  const { SPOTIFY_CLIENT_ID, SPOTIFY_REFRESH_TOKEN } = env;
  if (!SPOTIFY_CLIENT_ID || !SPOTIFY_REFRESH_TOKEN) return res.writeHead(503).end();
  if (Date.now() < retryAfter) return res.writeHead(429).end();
  try {
    if (Date.now() >= expires) {
      const token = await spotify<Token>("https://accounts.spotify.com/api/token", {
        method: "POST",
        body: new URLSearchParams({
          grant_type: "refresh_token",
          client_id: SPOTIFY_CLIENT_ID,
          refresh_token: SPOTIFY_REFRESH_TOKEN,
        }),
      });
      if (!token?.access_token || !token.expires_in) return res.writeHead(502).end();
      accessToken = token.access_token;
      expires = Date.now() + (token.expires_in - 60) * 1000;
    }
    const player = <T>(path: string) => spotify<T>("https://api.spotify.com/v1/me/player/" + path, {
      headers: { Authorization: "Bearer " + accessToken },
    });
    const current = await player<Playback>("currently-playing");
    const live = current?.is_playing && current.item?.type === "track" && !current.item.is_local
      ? current.item : null;
    const track = live ?? (await player<History>("recently-played?limit=1"))?.items?.[0]?.track;
    res.setHeader("Cache-Control", "public, max-age=10, s-maxage=25");
    if (!track?.external_urls?.spotify) return res.writeHead(204).end();
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({
      playing: Boolean(live), name: track.name, artist: track.artists.map(a => a.name).join(", "),
      album: track.album?.name, image: track.album?.images?.[0]?.url, url: track.external_urls.spotify,
    }));
  } catch {
    res.writeHead(502).end();
  }
}
