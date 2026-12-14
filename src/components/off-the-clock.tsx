import { ArrowUpRight, History, Music2 } from "lucide-react";
import { useEffect, useState } from "react";
import { AudioLines } from "@/components/ui/audio-lines";

interface SpotifyTrack {
  name: string;
  artist: string;
  album?: string;
  image?: string;
  url: string;
  playing: boolean;
}

export function OffTheClock() {
  const [track, setTrack] = useState<SpotifyTrack | null>();
  const allowMotion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    let mounted = true;
    const updateTrack = async () => {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/spotify");
        const result = response.status === 200 ? await response.json() : null;
        if (mounted) setTrack(result);
      } catch {
        if (mounted) setTrack(null);
      }
    };

    void updateTrack();
    const intervalId = window.setInterval(updateTrack, 30_000);
    document.addEventListener("visibilitychange", updateTrack);
    return () => {
      mounted = false;
      document.removeEventListener("visibilitychange", updateTrack);
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <section id="off-the-clock" aria-labelledby="off-the-clock-heading" className="scroll-mt-16 mt-10">
      <div className="mb-3 flex flex-nowrap items-center gap-3">
        <h2 id="off-the-clock-heading" className="m-0 shrink-0 font-logo text-sm font-medium tracking-wide text-muted-foreground">
          06 · Off the clock
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      {track ? (
        <a
          href={track.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${track.name} by ${track.artist} on Spotify`}
          className="group relative isolate flex items-center gap-3 overflow-hidden rounded-xl border border-foreground/10 bg-background/40 p-3 transition-colors hover:border-foreground/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:gap-5 sm:p-5"
        >
          {track.image && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 aspect-square w-[115%] -translate-1/2 bg-size-[150%_auto] opacity-10 blur-2xl transition-opacity duration-700 group-hover:opacity-25 group-focus-visible:opacity-25 motion-safe:group-hover:animate-[album-color-bounce_10s_linear_infinite,album-art-rotate_20s_linear_infinite]"
              style={{ backgroundImage: `url("${track.image}")` }}
            />
          )}
          <div aria-hidden="true" className="relative flex h-16 w-[96px] shrink-0 items-center sm:h-24 sm:w-[154px]">
            <div className="absolute right-0 grid aspect-square h-[96%] -translate-x-2 place-items-center rounded-full bg-[#121212] shadow-sm ring-1 ring-white/15 transition-transform duration-700 ease-out group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transition-none sm:-translate-x-5 sm:group-hover:translate-x-2 sm:group-focus-visible:translate-x-2">
              <span
                className="absolute inset-0 rounded-full"
                style={{ background: "repeating-radial-gradient(circle, transparent 0 1px, #ffffff14 1px 1.5px, transparent 2px 3px), conic-gradient(from 30deg, #111, #494949 12%, #151515 25%, #080808 48%, #505050 63%, #181818 76%, #111)" }}
              />
              <span
                className={`relative grid size-[38%] place-items-center rounded-full bg-[var(--sun)] bg-cover bg-center ring-2 ring-black/60 ${track.playing ? "motion-safe:animate-[spin_8s_linear_infinite]" : "motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:rotate-90"}`}
                style={track.image ? { backgroundImage: `url("${track.image}")` } : undefined}
              >
                <span className="size-1 rounded-full bg-black ring-1 ring-white/60" />
              </span>
            </div>
            {track.image ? (
              <img src={track.image} alt="" width={96} height={96} className="relative size-16 object-cover shadow-md sm:size-24" />
            ) : (
              <span className="relative grid size-16 place-items-center bg-muted text-muted-foreground sm:size-24"><Music2 /></span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-logo text-xs text-muted-foreground">
              {track.playing ? (
                <span className="inline-flex text-emerald-700 dark:text-emerald-400">
                  <AudioLines animate={allowMotion} size={16} strokeWidth={2} />
                </span>
              ) : <History aria-hidden="true" size={13} />}
              {track.playing ? "Now playing" : "Recently played"}
            </div>
            <div className="mt-1 truncate font-logo text-base leading-tight text-foreground sm:text-xl" title={track.name}>{track.name}</div>
            <div className="mt-1 truncate font-sans text-xs text-foreground/80 sm:text-sm" title={track.artist}>{track.artist}</div>
            {track.album && track.album !== track.name && (
              <div className="mt-0.5 truncate text-xs text-muted-foreground" title={track.album}>{track.album}</div>
            )}
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 self-end font-logo text-xs text-foreground/75 transition-colors group-hover:text-foreground">
            <span className="relative hidden overflow-hidden sm:block">
              <span className="block text-right transition-transform duration-300 group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none">Spotify</span>
              <span className="block -mt-4 translate-y-full transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none">Open in Spotify</span>
            </span>
            <ArrowUpRight aria-hidden="true" size={16} className="transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
          </span>
        </a>
      ) : track === undefined ? (
        <div role="status" className="flex items-center gap-4 rounded-xl border border-foreground/10 p-3 sm:p-5">
          <span className="size-16 rounded bg-muted motion-safe:animate-pulse sm:size-24" />
          <span className="text-sm text-muted-foreground">Loading track…</span>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Recent listening is unavailable.</p>
      )}
    </section>
  );
}
