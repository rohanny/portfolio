import { ArrowUpRight, Mail } from "lucide-react";
import { contactLinks } from "./contact";
import { useState } from "react";

export function ProfileIntro() {
  const [avatarAvailable, setAvatarAvailable] = useState(true);

  return (
    <section id="about" aria-label="Profile" className="relative isolate scroll-mt-16 pt-10 sm:pt-16">
      <div className="vista">
      <svg className="landscape" viewBox="0 0 280 150" aria-hidden="true">
        <circle cx="176" cy="55" r="32" fill="var(--sun)" />
        <path d="M71 42q6 0 8 4q2-6 9-7m9-12q4 0 6 3q2-4 6-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        {Array.from({ length: 26 }, (_, i) => (
          <path key={i} pathLength="1" style={{ animationDelay: i * 24 + "ms" }} fill="var(--background)" stroke="currentColor" strokeWidth=".85"
            d={`M0 130 Q45 ${110+i} 85 ${78+i*2} Q123 ${116+i*1.1} 160 ${82+i*2} Q212 ${32+i*2.6} 280 ${80+i*2} V150 H0Z`} />
        ))}
      </svg>
      </div>
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="grid size-16 sm:size-20 shrink-0 place-items-center rounded-xl bg-muted">
          {avatarAvailable ? (
            <img
              src="https://github.com/rohannY.png"
              alt="Rohan Yadav"
              className="size-full rounded-lg object-cover"
              onError={() => setAvatarAvailable(false)}
            />
          ) : (
            <span className="font-heading text-2xl text-muted-foreground" aria-hidden="true">
              RY
            </span>
          )}
        </div>

        <div className="min-w-0">
          <h1 className="m-0 font-heading text-4xl font-medium leading-none tracking-tight text-foreground sm:text-5xl">
            Rohan Yadav
          </h1>
          <p className="mt-1 font-sans text-sm font-medium text-muted-foreground">
            Software Engineer
          </p>
        </div>
      </div>

      <p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
        I build backend systems at <strong className="font-medium text-foreground">Softlink Global</strong>. Outside work, I explore how databases recover from crashes and how people can draw together on the same canvas.
      </p>
      <div className="actions mt-6 flex flex-wrap gap-3">
        <a href={contactLinks[0].href}><Mail size={16} /> Get in touch</a>
        <a href={contactLinks.find(link => link.icon === "resume")?.href} target="_blank" rel="noreferrer">View résumé <ArrowUpRight size={16} /></a>
      </div>
    </section>
  );
}
