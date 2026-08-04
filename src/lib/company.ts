/**
 * Single source of truth for verifiable company facts.
 * Only add entries here that Geekie I-Solutions Limited can substantiate.
 */

export const COMPANY = {
  legalName: "Geekie I-Solutions Limited",
  positioning: "Africa's School Digital Transformation Company",
  bigIdea: "Leading Africa's Smart School Revolution",
  tagline: "Empowering Minds, Driving Innovations!",
  address: "No 23 Ezza Road, Opposite Women Development Centre (WDC), Abakaliki, Ebonyi State, Nigeria",
  email: "geekiesolutions@gmail.com",
  phones: ["+2347039485184", "+2347084336702"],
  whatsapp: "2347039485184",
  /** Public scheduling link (Calendly/Google Calendar). Leave empty until one exists. */
  schedulingUrl: "",
} as const;


/** Programmes, sponsorships and support Geekie has genuinely received. */
export const SUPPORT_PROGRAMMES = [
  { name: "TETFUND", note: "Sponsorship" },
  { name: "TETFAIR", note: "Sponsorship" },
  { name: "Innov8 Hub, Abuja", note: "Innovation partner" },
  { name: "NITDA — iHatch Startup Support Programme", note: "Startup support" },
  { name: "ONDI", note: "Office for Nigerian Digital Innovation" },
  { name: "Startup Act Nigeria", note: "Licensed startup" },
] as const;

/** Institutions currently served. */
export const CLIENT_INSTITUTIONS = [
  { name: "Command Secondary School, Abakaliki", location: "Ebonyi State" },
  { name: "Brighter Crown International College", location: "Ogun State" },
] as const;

/** Recognitions we can evidence. */
export const RECOGNITIONS = [
  {
    title: "GITEX Nigeria — Southeast Regional Competition",
    detail: "Finished Top 3 and proceeded to exhibit at the GITEX Nigeria Roadshow, Lagos (2025).",
  },
  {
    title: "Licensed under the Nigeria Startup Act",
    detail: "Formally recognised as a licensed Nigerian technology startup.",
  },
] as const;

/** Media that has covered our work. */
export const MEDIA_COVERAGE = [
  "EBBC, Ebonyi State",
  "NTAi",
  "GITEX 2025 Publications",
  "Afriq IQ 2026",
] as const;
