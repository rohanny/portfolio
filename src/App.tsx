import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { ProfileIntro } from "@/components/profile-intro";
import { SectionRail } from "@/components/section-rail";
import { Projects } from "@/components/projects";
import { GithubActivity } from "@/components/github-activity";
import { Experience } from "@/components/experience";
import { TechStack } from "@/components/tech-stack";
import { Contact, LetsTalk } from "@/components/contact";
import { ProjectDetail } from "@/components/project-detail";
import { ExperienceDetail } from "@/components/experience-detail";
import { OffTheClock } from "@/components/off-the-clock";
import { Button } from "@/components/ui/button";
import { Analytics } from "@vercel/analytics/react";

function MumbaiTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <span className="ml-auto mr-3 font-mono text-xs text-muted-foreground">
      Mumbai · {now.toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" })}
    </span>
  );
}

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      return localStorage.getItem("portfolio-theme") === "dark";
    } catch {
      return false;
    }
  });
  const [hash, setHash] = useState(window.location.hash);
  const activeProject = /^#projects[/](kronos|uldraw|feedback)$/.exec(hash)?.[1];
  const activeExperience = hash === "#experience/softlink";

  useEffect(() => {
    const syncRoute = () => setHash(window.location.hash);
    window.addEventListener("hashchange", syncRoute);
    return () => window.removeEventListener("hashchange", syncRoute);
  }, []);

  function navigate(destination: string) {
    window.location.hash = destination;
    setHash(destination);
  }

  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("entered");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px 24px" });
    document.querySelectorAll("main > section.scroll-mt-16, .work-row").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [activeProject, activeExperience]);

  const transitionView = (
    { x, y }: { x: number; y: number },
    update: () => void,
    type: "theme" | "page" = "theme",
  ) => {
    const root = document.documentElement;
    if (type === "theme") {
      root.style.setProperty("--theme-switch-x", `${x}px`);
      root.style.setProperty("--theme-switch-y", `${y}px`);
    }
    const pageContent = type === "page" ? document.getElementById("home") : null;
    if (pageContent) {
      root.dataset.viewTransitionType = "page";
      pageContent.style.viewTransitionName = "page-content";
    }
    const clearPageTransition = () => {
      delete root.dataset.viewTransitionType;
      pageContent?.style.removeProperty("view-transition-name");
    };

    const transitionDocument = document as Document & {
      startViewTransition?: (update: () => void) => { finished: Promise<void> };
    };

    if (transitionDocument.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const transition = transitionDocument.startViewTransition(() => flushSync(update));
      if (pageContent) void transition.finished.then(clearPageTransition, clearPageTransition);
    } else {
      update();
      if (pageContent) clearPageTransition();
    }
  };

  const toggleThemeFrom = ({ x, y }: { x: number; y: number }) => {
    const nextIsDarkMode = !isDarkMode;
    transitionView({ x, y }, () => {
      document.documentElement.classList.toggle("dark", nextIsDarkMode);
      setIsDarkMode(nextIsDarkMode);
    });
  };

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
    try {
      localStorage.setItem("portfolio-theme", isDarkMode ? "dark" : "light");
    } catch {
      // Keep the theme in memory when storage is blocked.
    }
  }, [isDarkMode]);

  return (
    <>
      <header className="relative mx-auto flex h-16 w-full max-w-[720px] items-center justify-between px-4 after:pointer-events-none after:absolute after:bottom-0 after:left-1/2 after:z-[1] after:w-screen after:-translate-x-1/2 after:border-b after:border-dashed after:border-border after:content-['']">
        <a href="#home" aria-label="Rohan, home" className="cursor-pointer font-logo text-base font-medium tracking-wide text-foreground">
          rohan<span className="text-[var(--ink)]">.</span>
        </a>
        <MumbaiTime />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            toggleThemeFrom({ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 });
          }}
          aria-label={`Switch to ${isDarkMode ? "light" : "dark"} theme`}
          title={`Switch to ${isDarkMode ? "light" : "dark"} theme`}
          className="size-8 text-muted-foreground hover:text-foreground"
        >
          {isDarkMode ? (
            <Sun className="animate-[theme-icon-spin_420ms_cubic-bezier(0.2,0.7,0.3,1)_both] motion-reduce:animate-none" />
          ) : (
            <Moon className="animate-[theme-icon-spin_420ms_cubic-bezier(0.2,0.7,0.3,1)_both] motion-reduce:animate-none" />
          )}
        </Button>
      </header>
      {!activeProject && !activeExperience && <SectionRail />}
      <main id="home" className="mx-auto min-h-[calc(100svh-3rem)] w-full max-w-[720px] px-4 pb-8 pt-2">
        {activeProject ? (
          <ProjectDetail
            projectId={activeProject}
            onBack={(origin) => {
              transitionView(origin, () => {
                navigate("#home");
                window.scrollTo(0, 0);
              }, "page");
            }}
          />
        ) : activeExperience ? (
          <ExperienceDetail
            onBack={(origin) => {
              transitionView(origin, () => {
                navigate("#home");
                window.scrollTo(0, 0);
              }, "page");
            }}
          />
        ) : (
          <>
            <ProfileIntro />
            <Experience onSelect={(origin) => {
              transitionView(origin, () => {
                navigate("#experience/softlink");
                window.scrollTo(0, 0);
              }, "page");
            }} />
            <Projects onSelect={(projectId, origin) => {
              transitionView(origin, () => {
                navigate("#projects/" + projectId);
                window.scrollTo(0, 0);
              }, "page");
            }} />
            <GithubActivity />
            <TechStack />
            <Contact />
            <OffTheClock />
            <LetsTalk />
            <footer className="mt-10 flex justify-between border-t pt-6 text-sm text-muted-foreground"><span>© {new Date().getFullYear()} Rohan Yadav</span><a href="#top">Back to top ↑</a></footer>
          </>
        )}
      </main>
      <Analytics />
    </>
  );
}
