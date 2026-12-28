import type { Hackathon } from "./schema";

const deck = (slug: string, captions: string[]) =>
  captions.map((caption, i) => ({ url: `/shots/${slug}/slide-${i + 1}.webp`, caption }));

const blank: Omit<Hackathon, "id" | "name" | "year" | "visible"> = { result: "", problemId: "", problemTitle: "", theme: "", team: "", summary: "", projectSlug: "", deckUrl: "", slides: [], photos: [] };

/**
 * Hackathons, oldest first. Deck slides and photos are in public/shots, the
 * original PDFs in public/decks. Used by the seed and by `npm run content:media`,
 * which adds entries and images that are missing. Entries with only a name and
 * year are placeholders until there is more to show.
 */
export const seedHackathons: Hackathon[] = [
  {
    ...blank,
    id: "h-hackmit-ideathon-2024",
    name: "Hack MIT-WPU Ideathon 2024",
    year: "2024",
    visible: true,
  },
  {
    id: "h-sih-2024",
    name: "Smart India Hackathon 2024",
    year: "2024",
    result: "Finalist",
    problemId: "1637",
    problemTitle: "Mobile app for direct market access for farmers",
    theme: "Agriculture, FoodTech and Rural Development",
    team: "Team Farmlink (Team ID 15176)",
    summary:
      "FarmLink lets farmers sell vegetables straight to buyers: list produce with a live photo, get an AI quality grade and a price based on market rates, and hand it over for pickup and delivery within 24 hours, for a 2% fee instead of a middleman's cut. In the deck's example, the same 150 kg of onions and potatoes earns ₹4,525 at the mandi and ₹6,390 on FarmLink.\n\nResearch: a survey of 41 local vegetable retailers, one-on-one talks with farmers, and a study of the vegetable supply chain in Pune. The team was nominated for SIH through MIT-WPU's university internal round.",
    projectSlug: "farmlink",
    deckUrl: "/decks/sih-2024-idea-submission.pdf",
    slides: deck("sih-2024", [
      "Title: problem statement 1637, Team Farmlink",
      "Proposed solution: user personas, problems and how FarmLink addresses them",
      "Technical approach: workflow, app interface, Flutter and Firebase",
      "Feasibility and viability, compared with Kisan Konnect, and the timeline",
      "Impact and benefits",
      "Research and references",
    ]),
    photos: [{ url: "/shots/sih-2024/certificate.webp", caption: "Certificate of nomination for Smart India Hackathon 2024, MIT-WPU university internal round, Team Farmlink" }],
    visible: true,
  },
  {
    ...blank,
    id: "h-hackmit-2025",
    name: "Hack MIT-WPU 2025",
    year: "2025",
    result: "Winner, AWS Reforge track",
    theme: "AWS Reforge (cloud)",
    summary:
      "Won the AWS Reforge track at Hack MIT-WPU 2025, held 26 to 28 March 2025 at MIT World Peace University, Pune, with FarmLink, the farmer-to-buyer marketplace first pitched at Smart India Hackathon 2024. The team took home the winner's trophy, medals and certificates of excellence.",
    projectSlug: "farmlink",
    photos: [
      { url: "/shots/hackmit-2025/team-trophy.webp", caption: "The team with the Hack MIT-WPU winner's trophy and medals" },
      { url: "/shots/hackmit-2025/award-ceremony.webp", caption: "Receiving the award at Hack MIT-WPU 2025" },
      { url: "/shots/hackmit-2025/trophy-medal.webp", caption: "The winner's trophy and medal" },
      { url: "/shots/hackmit-2025/certificate.webp", caption: "Certificate of excellence: winner, AWS Reforge, Hack MIT-WPU 2025 (26 to 28 March 2025)" },
    ],
    visible: true,
  },
  {
    ...blank,
    id: "h-mufg-2025",
    name: "MUFG Hackathon",
    year: "2025",
    problemTitle: "AI Investment Advisor for Superannuation Users",
    theme: "FinTech",
    team: "Group 23: Ojas Jain, Pratik Singh, Ausaf Ahmed, Rohan Gude",
    summary:
      "Aurum AI, a retirement advisor for Australians with a superannuation (super) fund, where employers pay 12% of salary into a fund that most people leave on the default option. A chatbot learns the user's goals, risk appetite and retirement age; the app rates their portfolio, plans spending around the 12% deduction, and suggests investments with plain-English reasons and citations from fund data.\n\nBuilt around the MUFG superannuation dataset (demographics, fund returns, volatility, Sharpe ratio, fees), with goal-based glide paths, a confidence meter and a next-best-action queue. Planned stack: React, Flask, an LLM API, PostgreSQL and Yahoo Finance market data.",
    deckUrl: "/decks/mufg-hackathon-2025.pdf",
    slides: deck("mufg-2025", [
      "Title: AI Investment Advisor for Superannuation Users, Group 23",
      "Problem statement: what superannuation is and why it matters",
      "The struggle of a super user: persona and the cost of staying on default",
      "Use case: Aurum AI app screens, from onboarding to the chat advisor",
      "Key features and tech stack",
      "Solution and impact: understand, analyse, educate; market size",
      "About the dataset: MUFG superannuation data and how it is used",
      "Existing solutions compared with Aurum AI, and the USP",
      "Benefits, challenges and feasibility",
      "Research and references",
    ]),
    visible: true,
  },
  {
    ...blank,
    id: "h-workathon",
    name: "Workathon",
    year: "",
    visible: true,
  },
  {
    id: "h-sih-2025",
    name: "Smart India Hackathon 2025",
    year: "2025",
    result: "Finalist",
    problemId: "SIH25018",
    problemTitle: "Telemedicine access for rural healthcare in Nabha",
    theme: "MedTech / BioTech / HealthTech",
    team: "Phoenix101 (Team ID 83730)",
    summary:
      "E-उपचार (e-Upchar): telemedicine for villages around Nabha, Punjab, through an app or a toll-free voice helpline for people without internet. An AI assistant, Nirvana, asks symptom questions in Punjabi, Hindi or English and sorts each case into three zones: Green gets guidance and an e-prescription with medicine stock at nearby pharmacies, Yellow gets a doctor appointment, Red goes straight to a doctor.\n\nGrounded in field work: consultations with 5 to 6 government and private doctors, and visits to Rajpur village, where people wait 2 to 3 hours and lose ₹300 to ₹500 in wages per hospital trip.",
    projectSlug: "",
    deckUrl: "/decks/sih-2025-idea-submission.pdf",
    slides: deck("sih-2025", [
      "Title: problem statement SIH25018, team Phoenix101",
      "User personas and the flow of the solution, with three-zone AI triage",
      "Technical approach: tech stack and app screens",
      "Feasibility and viability, compared with eSanjeevani",
      "Impact and benefits for patients, doctors, pharmacists and government",
      "Research, references and field validation",
    ]),
    photos: [],
    visible: true,
  },
];

/**
 * Text from the first version of the seed that turned out to be wrong. A
 * correction applies only while the field still holds the old text exactly, so
 * anything edited in the admin is left alone.
 */
export const corrections = {
  farmlinkSummary: {
    from: "Farmer-to-consumer marketplace that won Hack-MIT 2024.",
    to: "Farmer-to-consumer marketplace; won the AWS Reforge track at Hack MIT-WPU 2025.",
  },
  hackmitAchievement: {
    id: "a-hackmit-2024",
    from: { when: "2024", title: "Winner, Hack-MIT Hackathon 2024" },
    to: { when: "2025", title: "Winner, Hack MIT-WPU 2025 (AWS Reforge track)" },
  },
  /** The home page stat: 3 in the first seed, now one per hackathon above. */
  hackathonCount: { label: "Hackathons", from: 3, to: 6 },
};

/** Details for the FarmLink project, taken from the SIH 2024 deck and the app. Only fill empty fields. */
export const farmlinkDetails = {
  context: "Smart India Hackathon 2024 · Team Farmlink",
  description:
    "A Flutter app with two sides. Farmers list vegetables with a live photo, get an AI quality grade (Gemini vision) and a suggested price from APMC rates, accept orders and price offers, and track sales. Buyers browse graded produce from nearby farms, negotiate, and order with delivery within 24 hours.\n\nIt runs in demo mode with data on the device, or in cloud mode on Firebase, and works in English, Hindi and Marathi.",
  stack: ["Flutter", "Dart", "Firebase", "Google Gemini"],
};
