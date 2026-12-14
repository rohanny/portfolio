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

  const [hasNavigated, setHasNavigated] = useState(false);

  useEffect(() => {
    // Mount the destination before the browser restores its scroll position.
    const syncRoute = () => flushSync(() => {
      setHasNavigated(true);
      setHash(window.location.hash);
    });
    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);

  function navigate(destination: string) {
    history.pushState({ fromPortfolio: destination !== "#top" }, "", destination);
    flushSync(() => {
      setHasNavigated(true);
      setHash(destination);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function backToPortfolio() {
    if (history.state?.fromPortfolio) history.back();
    else navigate("#top");
  }

  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!hasNavigated || entry.boundingClientRect.top >= innerHeight - 24) {
          entry.target.classList.add("entered");
        }
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px 24px" });
    document.querySelectorAll("main > section.scroll-mt-16, .work-row").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [activeProject, activeExperience, hasNavigated]);

  const transitionView = (
    { x, y }: { x: number; y: number },
    update: () => void,
  ) => {
    const root = document.documentElement;
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      update();
      return;
    }

    root.dataset.viewTransitionType = "theme";
    root.style.setProperty("--theme-switch-x", `${x}px`);
    root.style.setProperty("--theme-switch-y", `${y}px`);
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--theme-radius", radius + "px");

    const transition = document.startViewTransition(() => flushSync(update));
    const clear = () => {
      if (document.activeViewTransition && document.activeViewTransition !== transition) return;
      delete root.dataset.viewTransitionType;
    };
    void transition.finished.then(clear, clear);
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
        <a href="#top" aria-label="Rohan, home" className="cursor-pointer font-logo text-base font-medium tracking-wide text-foreground">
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
            <Sun />
          ) : (
            <Moon />
          )}
        </Button>
      </header>
      {!activeProject && !activeExperience && <SectionRail />}
      <main id="home" data-returned={hasNavigated && !activeProject && !activeExperience} className="mx-auto min-h-[calc(100svh-3rem)] w-full max-w-[720px] px-4 pb-8 pt-2">
        {activeProject ? (
          <ProjectDetail
            projectId={activeProject}
            onBack={backToPortfolio}
          />
        ) : activeExperience ? (
          <ExperienceDetail
            onBack={backToPortfolio}
          />
        ) : (
          <>
            <ProfileIntro />
            <Experience onSelect={() => navigate("#experience/softlink")} />
            <Projects onSelect={projectId => navigate("#projects/" + projectId)} />
            <GithubActivity />
            <TechStack />
            <Contact />
            <OffTheClock />
            <LetsTalk />
            <footer className="mt-10 flex justify-between border-t pt-6 text-sm text-muted-foreground">
              <span>© {new Date().getFullYear()} Rohan Yadav</span>
              <a
                href="#top"
                className="group inline-flex items-center gap-1 transition-colors"
                onClick={event => {
                  event.preventDefault();
                  document.querySelector<HTMLAnchorElement>("header a[href='#top']")?.focus({ preventScroll: true });
                  window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
                }}
              >
                Back to top
                <span aria-hidden="true" className="transition-transform motion-safe:group-hover:-translate-y-1">↑</span>
              </a>
            </footer>
          </>
        )}
      </main>
      <Analytics />
    </>
  );
}
