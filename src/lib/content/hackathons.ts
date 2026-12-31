import type { Hackathon } from "./schema";

const deck = (slug: string, captions: string[]) =>
  captions.map((caption, i) => ({ url: `/shots/${slug}/slide-${i + 1}.webp`, caption }));

const blank: Omit<Hackathon, "id" | "name" | "year" | "visible"> = { result: "", problemId: "", problemTitle: "", theme: "", team: "", summary: "", projectSlug: "", deckUrl: "", slides: [], photos: [] };

const HACKMIT_2025_SUMMARY =
  "Won the AWS Reforge track at Hack MIT-WPU 2025, held 26 to 28 March 2025 at MIT World Peace University, Pune, with FarmLink, the farmer-to-buyer marketplace first pitched at Smart India Hackathon 2024. For the cloud track the team rebuilt it on AWS: a Flutter app calling API Gateway and Lambda functions, structured data in RDS (MySQL) and the rest in DynamoDB, produce photos in S3, credentials in Secrets Manager, and SageMaker for the AI quality check, all defined in CloudFormation inside a VPC.\n\nThe team took home the winner's trophy, medals and certificates of excellence.";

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
    team: "Team Phoenix: Artham Sinha, Ausaf Ahmed, Ojas Jain, Pranav Joshi, Pratik Singh",
    summary: HACKMIT_2025_SUMMARY,
    projectSlug: "farmlink",
    deckUrl: "/decks/hackmit-2025-farmlink.pdf",
    slides: deck("hackmit-2025", [
      "Hack MIT-WPU 2025: one hackathon, thirteen tracks",
      "FarmLink: a cloud-powered agri marketplace",
      "Problem and need statement",
      "Proposed solution: user personas and how FarmLink raises farmers' profit by 20 to 35%",
      "Model workflow, app interface, and the AWS stack: Flutter, RDS, Lambda and API Gateway",
      "Impacts and benefits",
      "Feasibility and viability, compared with Kisan Konnect, and future scope",
      "Research and references",
      "CloudFormation stack: VPC, RDS, DynamoDB, S3, Secrets Manager, API Gateway and five Lambda functions",
      "Sequence diagram: from the mobile app through API Gateway and Lambda to the data stores and SageMaker",
      "Interaction diagram",
      "Activity diagram: request validation and routing",
      "Frontend: sales analytics, price negotiation, listings and incoming orders",
    ]),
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
    name: "Hack MIT-WPU Workathon 2025",
    year: "2025",
    result: "Finalist",
    problemTitle: "LaunchLab: an AI framework for validating product ideas",
    theme: "Product validation, AI",
    team: "Team Phoenix: Artham Sinha, Aashi Gupta, Ausaf Ahmed, Ojas Jain, Pranav Joshi, Pratik Singh",
    summary:
      "LaunchLab helps businesses test new product ideas before they spend on them: AI competitor-gap analysis and trend prediction, automated testing against user personas, A/B tested pricing and ads, and post-launch feedback monitoring, in one guided flow. The deck walks a new smart water bottle through all four phases, from market research to scaling production.\n\nPlanned stack: Next.js, Tailwind CSS and shadcn/ui on the front end; Node.js, Express and Firebase Firestore behind it; Python with the OpenAI API for NLP, sentiment analysis and persona generation; deployed on Vercel and Firebase Hosting.",
    deckUrl: "/decks/hackmit-workathon-2025-launchlab.pdf",
    slides: deck("workathon-2025", [
      "Hack MIT-WPU 2025: one hackathon, thirteen tracks",
      "LaunchLab: the ultimate idea validation framework",
      "About the idea: overview, problem and need statements",
      "Technical approach: front end, back end, database, AI processing and deployment",
      "How the model works, using a new smart water bottle as the example",
      "Prior art compared with the proposed solution",
      "USP, impact and benefits",
      "Feasibility and a five-year strategy",
      "Research and references",
    ]),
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
 * Values an earlier version of the code shipped for a bundled hackathon. A
 * field still holding exactly that value is updated to the current one;
 * anything edited in the admin is left alone.
 */
export const previousHackathonValues: Record<string, Partial<Record<keyof Hackathon, string>>> = {
  "h-hackmit-2025": {
    team: "",
    deckUrl: "",
    summary:
      "Won the AWS Reforge track at Hack MIT-WPU 2025, held 26 to 28 March 2025 at MIT World Peace University, Pune, with FarmLink, the farmer-to-buyer marketplace first pitched at Smart India Hackathon 2024. The team took home the winner's trophy, medals and certificates of excellence.",
  },
  "h-workathon": { name: "Workathon", year: "", result: "", problemTitle: "", theme: "", team: "", summary: "", deckUrl: "" },
};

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
  /** Raised when the two Power BI projects were added; only while the old value is unchanged. */
  projectCount: { label: "Projects built", from: 6, to: 8 },
  /** Hero phrases taken out of rotation. */
  removedPhrases: ["ships AI-assisted apps"],
};

/** Details for the FarmLink project, taken from the SIH 2024 deck and the app. Only fill empty fields. */
export const farmlinkDetails = {
  context: "Smart India Hackathon 2024 · Team Farmlink",
  description:
    "A Flutter app with two sides. Farmers list vegetables with a live photo, get an AI quality grade (Gemini vision) and a suggested price from APMC rates, accept orders and price offers, and track sales. Buyers browse graded produce from nearby farms, negotiate, and order with delivery within 24 hours.\n\nIt runs in demo mode with data on the device, or in cloud mode on Firebase, and works in English, Hindi and Marathi.",
  stack: ["Flutter", "Dart", "Firebase", "Google Gemini"],
};
