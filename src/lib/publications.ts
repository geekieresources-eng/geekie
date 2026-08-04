/**
 * "The Future of African Education" — Geekie I-Solutions' signature
 * thought-leadership programme.
 *
 * Every entry carries an explicit `status` so nothing is presented as
 * published before it exists. Update `status` to "published" and add a
 * `url` once a document is publicly available.
 */

export type PublicationStatus = "published" | "in-preparation" | "planned";

export type Publication = {
  id: string;
  title: string;
  kind: "Annual Outlook" | "Research Report" | "Policy Brief" | "Field Note" | "Whitepaper";
  year: number;
  status: PublicationStatus;
  abstract: string;
  themes: string[];
  /** external or internal link, when the document is publicly available */
  url?: string;
};

export const OUTLOOK_PILLARS = [
  {
    title: "Digital Infrastructure",
    body: "What African schools actually run on — devices, power, connectivity — and the minimum viable stack that makes transformation survivable outside capital cities.",
  },
  {
    title: "Teaching Capacity",
    body: "Technology adoption fails at the teacher, not the server. We track the training, incentives and workflow design that decide whether a system is used.",
  },
  {
    title: "Data & Governance",
    body: "Who owns learner data, who can read it, and how school leadership uses it in decisions rather than in reports written after the fact.",
  },
  {
    title: "Artificial Intelligence in Learning",
    body: "Where AI genuinely helps African classrooms — lesson preparation, early warning, career guidance — and where it is currently a distraction.",
  },
];

export const PUBLICATIONS: Publication[] = [
  {
    id: "outlook-2026",
    title: "The Future of African Education — Annual Outlook 2026",
    kind: "Annual Outlook",
    year: 2026,
    status: "in-preparation",
    abstract:
      "Our flagship annual assessment of school digital transformation across Africa: adoption patterns, the infrastructure floor, teaching capacity, and what leadership teams should prioritise in the coming academic year.",
    themes: ["Digital Transformation", "Policy", "Leadership", "Infrastructure"],
  },
  {
    id: "smart-school-readiness-2026",
    title: "Smart School Readiness: What Separates Schools That Transform From Schools That Buy Software",
    kind: "Research Report",
    year: 2026,
    status: "in-preparation",
    abstract:
      "Findings from SSTF® readiness assessments conducted in Nigerian secondary schools, examining why identical software produces very different institutional outcomes.",
    themes: ["SSTF®", "Change Management", "Leadership"],
  },
  {
    id: "careeraid-evidence-note",
    title: "From Guesswork to Evidence: Career Guidance in Nigerian Secondary Schools",
    kind: "Field Note",
    year: 2025,
    status: "in-preparation",
    abstract:
      "Practice notes from CareerAid Clinic deployments on how structured profiling changes subject-combination decisions for senior secondary learners.",
    themes: ["Career Guidance", "Student Outcomes"],
  },
  {
    id: "schooldos-whitepaper",
    title: "SchoolDOS™: The Case for a School Digital Operating System",
    kind: "Whitepaper",
    year: 2025,
    status: "in-preparation",
    abstract:
      "Why fragmented point solutions stall at digitisation, and what changes when administration, academics, finance and guidance share one data layer.",
    themes: ["SchoolDOS™", "Architecture", "Digital Transformation"],
  },
  {
    id: "cbt-readiness-brief",
    title: "Computer-Based Testing Readiness in Under-Resourced Schools",
    kind: "Policy Brief",
    year: 2025,
    status: "in-preparation",
    abstract:
      "A practical brief on preparing learners for national digital examinations where laboratories, power and bandwidth are constrained.",
    themes: ["Examinations", "Infrastructure", "Policy"],
  },
  {
    id: "ai-in-classroom-2026",
    title: "Artificial Intelligence in the African Classroom: Useful, Overrated, and Not Yet",
    kind: "Research Report",
    year: 2026,
    status: "planned",
    abstract:
      "A candid assessment of AI use cases in African schools, separating measurable classroom gains from vendor narrative.",
    themes: ["Artificial Intelligence", "Teaching Capacity"],
  },
];

export const PUBLICATION_KINDS = [
  "Annual Outlook",
  "Research Report",
  "Policy Brief",
  "Field Note",
  "Whitepaper",
] as const;

export const STATUS_LABEL: Record<PublicationStatus, string> = {
  published: "Published",
  "in-preparation": "In preparation",
  planned: "Planned",
};
