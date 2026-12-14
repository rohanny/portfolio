import { Layers, PenTool, Workflow, ArrowUpRight } from "lucide-react";
const projects = [
  {
    name: "Kronos",
    description:
      "An append-only commit log exploring write-ahead logging, memory-mapped indexing, and crash recovery.",
    Icon: Layers, tags: "C++ · Memory-mapped I/O",
  },
  {
    name: "Uldraw",
    description:
      "An infinite whiteboard for live cursors, concurrent editing, and conflict-aware history.",
    Icon: PenTool, tags: "Next.js · WebSockets · PostgreSQL",
  },
  {
    name: "Feedback",
    description:
      "A tracking platform built around deterministic state transitions, background queues, and validated APIs.",
    Icon: Workflow, tags: "React · Node.js · MongoDB",
  },
];

function ProjectCard({ project, onSelect }: {
  project: (typeof projects)[number];
  onSelect: (origin: { x: number; y: number }) => void;
}) {
  return (
    <button
      type="button"
      onClick={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        onSelect({
          x: event.clientX || bounds.left + bounds.width / 2,
          y: event.clientY || bounds.top + bounds.height / 2,
        });
      }}
      aria-label={`Read about ${project.name}`}
      className="work-row"
    >
      <span className="work-icon"><project.Icon size={24} strokeWidth={1.6} /></span>
      <span>
        <span className="block font-editorial text-3xl">{project.name}</span>
        <span className="mt-1 block text-sm leading-6 text-muted-foreground">{project.description}</span>
        <span className="mt-2 block font-mono text-xs text-muted-foreground">{project.tags}</span>
      </span>
      <ArrowUpRight size={19} />
    </button>
  );
}

export function Projects({ onSelect }: {
  onSelect: (projectName: string, origin: { x: number; y: number }) => void;
}) {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-16 mt-10">
      <div className="mb-3 flex flex-nowrap items-center gap-3">
        <h2
          id="projects-heading"
          className="m-0 shrink-0 font-logo text-sm font-medium tracking-wide text-muted-foreground"
        >
          02 · Selected projects
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      <div>
        {projects.map((project) => (
          <ProjectCard
            key={project.name}
            project={project}
            onSelect={(origin) => onSelect(project.name.toLowerCase(), origin)}
          />
        ))}
      </div>
    </section>
  );
}
