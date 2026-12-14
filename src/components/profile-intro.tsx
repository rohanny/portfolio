import { ArrowUpRight, Mail } from "lucide-react";
import { contactLinks } from "./contact";
import { useState } from "react";

import { BlackHole } from "./black-hole";

export function ProfileIntro() {
  const [avatarAvailable, setAvatarAvailable] = useState(true);

  return (
    <section id="about" aria-label="Profile" className="relative isolate scroll-mt-16 pt-10 sm:pt-16">
      <div className="profile-grid">
        <div className="profile-identity">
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

          <div className="contents">
            <h1 className="m-0 font-heading text-4xl font-medium leading-none tracking-tight text-foreground sm:text-5xl">
              Rohan Yadav
            </h1>
            <p className="mt-1 font-sans text-sm font-medium text-muted-foreground">
              Software Engineer
            </p>
          </div>
        </div>
        <BlackHole />
      </div>

      <p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
        I spend most of my time writing code, playing games, and figuring out how things work.
      </p>
      <div className="actions mt-6 flex flex-wrap gap-3">
        <a href={contactLinks[0].href}><Mail size={16} /> Get in touch</a>
        <a href={contactLinks.find(link => link.icon === "resume")?.href} target="_blank" rel="noreferrer">View résumé <ArrowUpRight size={16} /></a>
      </div>
    </section>
  );
}
