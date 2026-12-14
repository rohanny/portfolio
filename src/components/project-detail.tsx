import { ArrowLeft, ArrowUpRight } from "lucide-react";

const projects = {
  kronos: {
    title: "Kronos",
    label: "Storage systems",
    intro: "What happens if a process crashes halfway through a write? I built Kronos, an append-only log in C++, to explore how a storage engine can tell a complete record from a partial one.",
    tags: ["C++", "Write-ahead logging", "Memory-mapped I/O", "CRC32"],
    href: "https://github.com/rohanny/kronos",
    link: "Source code",
    subtitle: "An append-only commit log in C++",
    stories: [
      ["Writing in order", "Kronos appends each record to a write-ahead log before updating memory. A fixed pool of buffers limits memory use when writes arrive faster than the disk can accept them."],
      ["Finding a record", "The log rolls over to a new file when a segment reaches its size limit. A memory-mapped index translates a record’s offset into a byte position, so a reader can jump straight to it."],
      ["Recovering after a crash", "On startup, Kronos scans segment headers and checks each record against its CRC32 checksum. That gives the recovery process a way to spot incomplete writes as it rebuilds partition state."],
    ],
  },
  uldraw: {
    title: "Uldraw",
    label: "Real-time collaboration",
    intro: "Uldraw is a shared whiteboard where people can sketch together and see each other’s cursors. The tricky part is undoing one person’s edit while keeping everyone else’s work intact.",
    tags: ["Next.js", "React", "TypeScript", "WebSockets", "PostgreSQL", "Tailwind CSS"],
    href: "https://github.com/rohannY",
    link: "GitHub profile",
    subtitle: "A shared whiteboard for live collaboration",
    stories: [
      ["Drawing on an infinite canvas", "I used SVG and Canvas to render shapes and track pointer movement as people draw, select and drag objects."],
      ["Sharing a room", "Each board has its own WebSocket room. While someone drags a shape, the other people in that room see the cursor move and the shape change position."],
      ["Undoing a shared edit", "If you move a shape and a teammate adds another one, undo should reverse your move and leave their shape alone. The history stack tracks local and shared edits to handle that distinction. PostgreSQL stores snapshots so people can return to the board later."],
    ],
  },
  feedback: {
    title: "Feedback",
    label: "Hiring workflows",
    intro: "Feedback helps hiring teams track applications through review. It keeps track of who can change an application, which stage comes next and who needs to hear about the change.",
    tags: ["React", "TypeScript", "Node.js", "Express", "MongoDB", "REST APIs"],
    href: "https://github.com/VighneshManjrekar/feedback",
    link: "Source code",
    subtitle: "Application tracking for hiring teams",
    stories: [
      ["Defining the next step", "A state machine defines which stages an application can move between. That makes the rules for advancing a candidate explicit across the review process."],
      ["Checking each update", "Reviewers, hiring managers and administrators have different permissions. Express middleware validates incoming data before the application writes it to MongoDB."],
      ["Keeping reviews moving", "A background queue handles notifications and evaluation tasks. Reviewers can continue working while those jobs run."],
    ],
  },
} as const;

export function ProjectDetail({ projectId, onBack }: {
  projectId: string;
  onBack: (origin: { x: number; y: number }) => void;
}) {
  const project = projects[projectId as keyof typeof projects];
  if (!project) return null;

  return (
    <article className="reading mx-auto mt-4 sm:mt-8 w-full max-w-[640px]" aria-labelledby="project-detail-heading">
      <button
        type="button"
        onClick={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          onBack({
            x: event.clientX || bounds.left + bounds.width / 2,
            y: event.clientY || bounds.top + bounds.height / 2,
          });
        }}
        className="inline-flex items-center gap-2 border-0 bg-transparent p-0 font-sans text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to portfolio
      </button>

      <header className="mt-5 border-b border-border pb-5">
        <h1 id="project-detail-heading" className="m-0 font-editorial text-5xl font-normal leading-none tracking-tight text-foreground">
          {project.title}
        </h1>
        <p className="mb-0 mt-2 font-sans text-sm text-muted-foreground">{project.subtitle}</p>
      </header>

      <div className="mt-6 space-y-7">
        <section aria-labelledby="project-overview-heading">
          <h2 id="project-overview-heading" className="m-0 font-logo text-sm font-medium tracking-wide text-muted-foreground">
            Overview
          </h2>
          <p className="mb-0 mt-2 font-sans text-sm leading-7 text-foreground/85">{project.intro}</p>
        </section>

        <section aria-labelledby="design-heading">
          <h2 id="design-heading" className="border-b pb-2 font-logo text-sm font-medium">How it works</h2>
          <ul className="mt-4 list-disc space-y-4 pl-5 marker:text-[var(--ink)]">
            {project.stories.map(([heading, copy]) => (
              <li key={heading} className="text-[15px] leading-7 text-muted-foreground">
                <strong className="font-medium text-foreground">{heading}. </strong>{copy}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="project-stack-heading">
          <h2 id="project-stack-heading" className="m-0 font-logo text-sm font-medium tracking-wide text-muted-foreground">
            Built with
          </h2>
          <ul className="mb-0 mt-3 flex flex-wrap gap-1.5 p-0 font-logo text-xs text-muted-foreground">
            {project.tags.map((technology) => (
              <li key={technology} className="list-none rounded-md border border-border px-2 py-1">{technology}</li>
            ))}
          </ul>
        </section>

        <a href={project.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-sans text-sm text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground">
          {project.link}
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
      </div>
    </article>
  );
}
