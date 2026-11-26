// Single source of truth for the "things built with AI" shown on the site AND
// known by ValerIA. Add a project here once and it updates the cards on the
// homepage (BuildingWithAI, BuildingNow) and ValerIA's knowledge together, so
// they can never drift apart.

export type Tool = {
  title: string;
  description: string;
  href: string;
  live: boolean;
};

export type Bet = {
  title: string;
  blurb: string;
  stack: string[];
  status: "In progress" | "Scoping";
  href?: string;
};

// Tools with their own page (rendered in "Things I've shipped with AI").
export const TOOLS: Tool[] = [
  {
    title: "My PM lens",
    description:
      "A live tool: paste a fuzzy ask and watch it become a scoped product decision, with my PM approach.",
    href: "/tools/pm-lens",
    live: true,
  },
  {
    title: "Product Request Form",
    description:
      "Structured intake that turns messy stakeholder asks into scoped, prioritized product requests.",
    href: "/tools/product-request",
    live: true,
  },
  {
    title: "Roadmap tool",
    description:
      "The interactive timeline roadmap I built and run at STAMP: owners, sprints, themes, two-way Jira sync. Recreated here with placeholder data.",
    href: "/tools/roadmap",
    live: true,
  },
  {
    title: "QA review agent",
    description:
      "When a QA engineer documents their tests in Notion, this agent reviews the page point by point (solid, gap, suggestion) and posts the comments back in Notion, from my account. Live review engine on the site.",
    href: "/tools/qa-review",
    live: true,
  },
];

// Work-in-progress bets (rendered in "Building now / On the bench").
export const BUILDING_NOW: Bet[] = [
  {
    title: "Dev-enablement agent",
    blurb:
      "An agent that reads our entire codebase through Devin and answers teammates' “how does this actually work?” in plain language, so engineers stop being the documentation.",
    stack: ["Claude", "RAG over the repo", "Devin"],
    status: "Scoping",
  },
  {
    title: "Meeting → Jira agent",
    blurb:
      "An agent that listens to my meetings and turns the “we need to do X” moments into Jira tickets automatically, so action items stop dying in notes.",
    stack: ["Claude", "transcription", "Jira API"],
    status: "Scoping",
  },
];

// Formats the current projects for ValerIA's prompt, so her answers about what
// Valeria has built stay in sync with the site automatically.
export function projectsContext(): string {
  const live = TOOLS.filter((t) => t.live);
  const soon = TOOLS.filter((t) => !t.live);
  const lines: string[] = [
    "",
    "TOOLS ON HER SITE built with AI (this list is auto-synced with the site cards, so it is always current — trust it over anything older):",
  ];
  for (const t of live) lines.push(`- ${t.title} (live at ${t.href}): ${t.description}`);
  for (const t of soon) lines.push(`- ${t.title} (in progress, not yet live): ${t.description}`);
  lines.push("Currently building (work in progress, shown in the 'Building now' section):");
  for (const b of BUILDING_NOW) {
    lines.push(`- ${b.title} [${b.status}]: ${b.blurb} (stack: ${b.stack.join(", ")})`);
  }
  return lines.join("\n");
}
