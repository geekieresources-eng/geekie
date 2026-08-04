/**
 * GPortal Suite module catalogue — single source of truth for the
 * /gportal overview grid and each /gportal/{slug} public module page.
 */

export type GPortalModule = {
  slug: string;
  /** lucide-react icon name used by the UI icon map */
  icon: string;
  title: string;
  /** one-line promise used on cards and meta descriptions */
  outcome: string;
  /** who feels the benefit first */
  audience: string[];
  /** longer positioning paragraph for the module page */
  summary: string;
  /** concrete capabilities */
  capabilities: string[];
  /** measurable institutional outcomes */
  results: string[];
  faqs: { q: string; a: string }[];
};

export const GPORTAL_MODULES: GPortalModule[] = [
  {
    slug: "student-result-management",
    icon: "ClipboardList",
    title: "Student Result Management",
    outcome:
      "Results computed, approved and released in hours instead of weeks — with a permanent academic record for every learner.",
    audience: ["Principals", "Exam officers", "Class teachers"],
    summary:
      "Score entry, continuous assessment weighting, grading policy, approval workflow and result release run in one controlled pipeline. Every computation follows your school's own grading rules, and every released result is archived as part of a learner's permanent academic history.",
    capabilities: [
      "Configurable CA / exam weighting and grading bands",
      "Teacher score entry with validation and lock-down after approval",
      "Multi-level approval: teacher → form master → principal",
      "Automatic positions, averages, class and subject statistics",
      "Termly and cumulative result sheets with comments",
      "Permanent, searchable learner academic history",
    ],
    results: [
      "Result processing time reduced from weeks to hours",
      "Computation errors from manual broadsheets effectively eliminated",
      "Historic results retrievable years later without paper archives",
    ],
    faqs: [
      {
        q: "Can GPortal follow our existing grading policy?",
        a: "Yes. Weighting, grade bands, remarks and position rules are configured per school during onboarding, so results look and read the way your institution already expects.",
      },
      {
        q: "What happens to results from previous sessions?",
        a: "Historic results can be migrated during setup so the learner record is continuous, and every subsequent term is archived automatically.",
      },
    ],
  },
  {
    slug: "cbt-examination-management",
    icon: "MonitorCheck",
    title: "CBT Examination Management",
    outcome:
      "Schools run secure computer-based tests at scale and prepare students for national digital examinations.",
    audience: ["Exam officers", "ICT coordinators", "Subject teachers"],
    summary:
      "A full computer-based testing environment: question banking, randomisation, timed sessions, offline-tolerant delivery and instant scoring — so students meet national digital examinations already fluent in the format.",
    capabilities: [
      "Subject question banks with difficulty tagging",
      "Randomised question and option order per candidate",
      "Timed sessions with automatic submission",
      "Resilient delivery on modest school networks",
      "Instant objective scoring and item analysis",
      "Practice mode for exam familiarisation",
    ],
    results: [
      "Students arrive at national CBT examinations already practised",
      "Marking workload for objective papers removed entirely",
      "Item analysis shows exactly which topics were not learned",
    ],
    faqs: [
      {
        q: "Do we need a large computer laboratory?",
        a: "No. Sessions can be scheduled in batches across the devices you already have, and we advise on the minimum viable lab set-up during the readiness assessment.",
      },
      {
        q: "What if power or internet drops mid-exam?",
        a: "Sessions are designed to tolerate interruption; candidate progress is preserved and the session can be resumed under invigilator control.",
      },
    ],
  },
  {
    slug: "finance-and-fee-management",
    icon: "Wallet",
    title: "Finance & Fee Management",
    outcome:
      "Bursars see every naira in real time; parents get transparent invoices and receipts.",
    audience: ["Bursars", "Proprietors", "Parents"],
    summary:
      "Fee structures, invoices, payments, discounts and arrears in one ledger, with parent-facing transparency and leadership-facing reporting on collection performance.",
    capabilities: [
      "Class and category-based fee structures",
      "Automated invoicing per term with itemised breakdowns",
      "Payment recording, receipts and outstanding-balance tracking",
      "Discounts, scholarships and instalment plans",
      "Arrears ageing and collection dashboards",
      "Exportable financial reports for the board",
    ],
    results: [
      "Fee collection visibility moves from month-end to real time",
      "Disputes over payments fall sharply with itemised receipts",
      "Arrears identified early enough to act on",
    ],
    faqs: [
      {
        q: "Can parents see what they owe?",
        a: "Yes — the Parent Portal exposes invoices, payments and outstanding balances so the bursary is not fielding the same question by phone.",
      },
      {
        q: "Does it replace our accounting software?",
        a: "It manages school fee operations end to end and exports clean reports for whatever accounting package your auditors prefer.",
      },
    ],
  },
  {
    slug: "assignment-management",
    icon: "BookOpen",
    title: "Assignment Management",
    outcome:
      "Teachers set, collect and grade work digitally, and learning continues beyond the classroom.",
    audience: ["Teachers", "Students", "Parents"],
    summary:
      "Assignments are issued, submitted, graded and returned inside the platform, with deadlines, attachments and a visible submission trail for every learner.",
    capabilities: [
      "Assignment creation with attachments and deadlines",
      "Student submission with timestamping",
      "Teacher grading, comments and return",
      "Late and missing submission tracking",
      "Parent visibility of outstanding work",
    ],
    results: [
      "Learning continues during breaks, strikes and closures",
      "Non-submission is visible immediately, not at term end",
      "Feedback reaches students while the work is still fresh",
    ],
    faqs: [
      {
        q: "What if students share one device at home?",
        a: "Submissions are account-based, so several learners can use the same device at different times without mixing records.",
      },
    ],
  },
  {
    slug: "attendance-management",
    icon: "CalendarCheck",
    title: "Attendance Management",
    outcome:
      "Absence patterns surface early enough for the school to intervene, not just report.",
    audience: ["Form teachers", "Counsellors", "Parents"],
    summary:
      "Daily and per-period attendance capture feeds pattern detection, so persistent absence becomes a prompt for pastoral action rather than a statistic in a register.",
    capabilities: [
      "Daily and subject-level attendance capture",
      "Absence reason coding",
      "Pattern and persistent-absence flags",
      "Parent notification of absence",
      "Attendance summaries on result sheets",
    ],
    results: [
      "Chronic absentees identified within weeks, not terms",
      "Attendance data available for board and ministry reporting instantly",
    ],
    faqs: [
      {
        q: "Can attendance be taken without internet in class?",
        a: "Yes — registers can be captured on device and synchronised when connectivity returns.",
      },
    ],
  },
  {
    slug: "careeraid-clinic",
    icon: "Compass",
    title: "CareerAid Clinic",
    outcome:
      "Every student leaves with an evidence-based career direction instead of a guess.",
    audience: ["Senior students", "Counsellors", "Parents"],
    summary:
      "The module GPortal Suite grew out of. CareerAid Clinic profiles a learner's interests, aptitude and academic performance, then guides subject combination and career pathway decisions with evidence rather than family pressure.",
    capabilities: [
      "Interest and aptitude profiling",
      "Academic performance-aware recommendations",
      "Subject combination guidance for senior classes",
      "Career pathway explorers with study routes",
      "Counsellor dashboard and printable learner reports",
    ],
    results: [
      "Subject combination choices align with learner strengths",
      "Counsellors advise from data instead of impression",
      "Parents receive a written, defensible career report",
    ],
    faqs: [
      {
        q: "Is CareerAid Clinic available on its own?",
        a: "It is available as part of GPortal Suite, and schools frequently begin their transformation with it because the value is visible in a single term.",
      },
    ],
  },
  {
    slug: "ai-lesson-planner",
    icon: "Sparkles",
    title: "AI Lesson Planner",
    outcome: "Curriculum-aligned lesson plans in minutes, freeing teachers to teach.",
    audience: ["Teachers", "Heads of department"],
    summary:
      "Teachers generate curriculum-aligned lesson plans, objectives, activities and assessment prompts in minutes, then edit them to their own classroom reality. Heads of department review and approve inside the same system.",
    capabilities: [
      "Curriculum-aligned plan generation by topic and class",
      "Objectives, activities, materials and evaluation sections",
      "Editable output — the teacher stays in control",
      "HOD review and approval workflow",
      "Plan library reusable across sessions",
    ],
    results: [
      "Lesson preparation time cut dramatically",
      "Plan quality becomes consistent across a department",
      "Coverage is documented for inspection and audit",
    ],
    faqs: [
      {
        q: "Does the AI replace the teacher's judgement?",
        a: "No. It produces a strong first draft aligned to the curriculum; the teacher edits, approves and delivers it.",
      },
    ],
  },
  {
    slug: "curriculum-planner",
    icon: "LayoutGrid",
    title: "Curriculum Planner",
    outcome: "Scheme of work, coverage and pacing tracked across terms and classes.",
    audience: ["Heads of department", "Academic directors"],
    summary:
      "The scheme of work becomes a live instrument: topics are scheduled, coverage is recorded weekly, and pacing gaps are visible before they become examination problems.",
    capabilities: [
      "Termly scheme of work per subject and class",
      "Weekly coverage recording",
      "Pacing and gap analysis",
      "Cross-class and cross-teacher comparison",
      "Alignment with lesson plans and assessments",
    ],
    results: [
      "Syllabus gaps found in week six rather than exam week",
      "Consistent pacing across parallel classes",
    ],
    faqs: [
      {
        q: "Can we load our existing scheme of work?",
        a: "Yes — existing schemes are imported during onboarding so nothing is rebuilt from scratch.",
      },
    ],
  },
  {
    slug: "stakeholder-engagement",
    icon: "Users",
    title: "Stakeholder Engagement",
    outcome:
      "Management, staff, parents and proprietors work from one shared source of truth.",
    audience: ["Proprietors", "Management", "Staff"],
    summary:
      "Announcements, circulars, approvals and role-based dashboards keep every stakeholder group informed with the same underlying data — no parallel WhatsApp version of the truth.",
    capabilities: [
      "Role-based dashboards and permissions",
      "Announcements and targeted circulars",
      "Approval and escalation workflows",
      "Audit trail of institutional communication",
    ],
    results: [
      "One version of institutional truth across all groups",
      "Fewer disputes traced to informal communication",
    ],
    faqs: [
      {
        q: "Can proprietors see multiple schools?",
        a: "Yes — group proprietors can be given a consolidated view across the institutions they own.",
      },
    ],
  },
  {
    slug: "parent-portal",
    icon: "UserRound",
    title: "Parent Portal",
    outcome:
      "Parents follow progress, attendance and fees without visiting the school office.",
    audience: ["Parents", "Guardians", "Front office staff"],
    summary:
      "A single parent view of academic progress, attendance, assignments, fees and school communication — reducing office traffic while increasing parental confidence.",
    capabilities: [
      "Result and progress access per child",
      "Attendance and assignment visibility",
      "Invoices, payments and outstanding balances",
      "School announcements and messages",
      "Multiple children under one parent account",
    ],
    results: [
      "Front-office enquiry volume falls significantly",
      "Parents engage with progress during the term, not after it",
    ],
    faqs: [
      {
        q: "What if a parent has no smartphone?",
        a: "Portal access is web-based and lightweight, and schools retain the option of printed reports for parents who need them.",
      },
    ],
  },
  {
    slug: "ai-analytics-dashboard",
    icon: "LineChart",
    title: "AI Analytics Dashboard",
    outcome: "Leadership decisions are grounded in live institutional data, not intuition.",
    audience: ["Principals", "Proprietors", "Boards"],
    summary:
      "Academic, financial, attendance and operational indicators in one leadership view, with trend detection and plain-language interpretation of what the numbers mean.",
    capabilities: [
      "Live academic, finance and attendance indicators",
      "Term-on-term and year-on-year trends",
      "Class, subject and teacher comparisons",
      "Plain-language insight summaries",
      "Exportable board packs",
    ],
    results: [
      "Board meetings run on current data instead of last term's",
      "Interventions are targeted at the weakest measurable area",
    ],
    faqs: [
      {
        q: "Is the analysis specific to our school?",
        a: "Yes. Every figure is computed from your own institutional data — nothing is benchmarked against invented averages.",
      },
    ],
  },
  {
    slug: "student-result-checker",
    icon: "Search",
    title: "Student Result Checker",
    outcome: "Secure self-service result access that removes queues and paperwork.",
    audience: ["Students", "Parents", "Front office staff"],
    summary:
      "Learners and parents check released results securely by token or account, removing collection queues and the administrative overhead of reprinting.",
    capabilities: [
      "Secure token or account-based access",
      "Only approved and released results are visible",
      "Printable result slips",
      "Access logging for accountability",
    ],
    results: [
      "Result-day queues eliminated",
      "Reprint requests reduced to near zero",
    ],
    faqs: [
      {
        q: "Can results be withheld for fee defaulters?",
        a: "Yes — release rules can be linked to fee status where school policy requires it.",
      },
    ],
  },
  {
    slug: "academic-intelligence",
    icon: "Brain",
    title: "Academic Intelligence",
    outcome:
      "Subject, class and teacher performance patterns made visible and comparable.",
    audience: ["Academic directors", "Heads of department"],
    summary:
      "Beyond scores: which subjects consistently underperform, which classes diverge, which topics are failing across cohorts, and where teaching support will produce the largest gain.",
    capabilities: [
      "Subject and topic-level performance breakdown",
      "Class and stream comparison",
      "Teacher performance indicators",
      "Cohort progression tracking",
    ],
    results: [
      "Support and training targeted where impact is measurable",
      "Underperforming topics addressed at curriculum level",
    ],
    faqs: [
      {
        q: "Is teacher data used punitively?",
        a: "The intent is developmental. Schools decide their own policy; the platform simply makes the pattern visible.",
      },
    ],
  },
  {
    slug: "broadsheet-system",
    icon: "Table2",
    title: "Broadsheet System",
    outcome: "Whole-cohort performance on one sheet, generated automatically.",
    audience: ["Exam officers", "Form masters"],
    summary:
      "The manual broadsheet — the single largest source of end-of-term error and overtime — is generated automatically from approved scores, complete with statistics and positions.",
    capabilities: [
      "Automatic class and cohort broadsheets",
      "Subject means, ranges and distributions",
      "Positions and grade summaries",
      "Print and export ready",
    ],
    results: [
      "Days of manual broadsheet preparation removed each term",
      "Arithmetic errors in cohort summaries eliminated",
    ],
    faqs: [
      {
        q: "Can we still print physical broadsheets?",
        a: "Yes — broadsheets export cleanly for printing and archiving.",
      },
    ],
  },
  {
    slug: "predictive-analytics",
    icon: "TrendingUp",
    title: "Predictive Analytics",
    outcome:
      "At-risk learners identified before failure, not after results are published.",
    audience: ["Counsellors", "Form teachers", "Principals"],
    summary:
      "Attendance, assessment and assignment signals combine into early-warning indicators, so intervention happens while the term can still be changed.",
    capabilities: [
      "Early-warning risk indicators per learner",
      "Contributing-factor breakdown",
      "Watchlists for pastoral teams",
      "Intervention logging and outcome tracking",
    ],
    results: [
      "Intervention moves from reactive to preventive",
      "Documented evidence of pastoral action for parents and boards",
    ],
    faqs: [
      {
        q: "How accurate are the predictions?",
        a: "Indicators improve as the school accumulates data. They are decision support for human judgement, never an automatic verdict on a child.",
      },
    ],
  },
  {
    slug: "school-reports",
    icon: "FileBarChart",
    title: "School Reports",
    outcome: "Board-ready academic, financial and operational reporting on demand.",
    audience: ["Proprietors", "Boards", "Ministry liaisons"],
    summary:
      "Reporting packs for boards, proprietors, ministries and development partners generated from live data, in a consistent institutional format.",
    capabilities: [
      "Academic, financial and operational report packs",
      "Termly and session summaries",
      "Custom report templates per stakeholder",
      "Export to print and spreadsheet formats",
    ],
    results: [
      "Board reporting prepared in minutes rather than days",
      "Consistent institutional reporting format across sessions",
    ],
    faqs: [
      {
        q: "Can reports match ministry templates?",
        a: "Report templates are configurable, and common regulatory formats are set up during onboarding.",
      },
    ],
  },
];

export function getModule(slug: string): GPortalModule | undefined {
  return GPORTAL_MODULES.find((m) => m.slug === slug);
}
