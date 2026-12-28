import type { Hackathon } from "./schema";

const slides = (slug: string, captions: string[]) =>
  captions.map((caption, i) => ({ url: `/shots/${slug}/slide-${i + 1}.webp`, caption }));

/**
 * Smart India Hackathon entries, from the idea submission decks. The slides are
 * in public/shots/sih-*, the original PDFs in public/decks. Used by the seed and
 * by `npm run content:media`, which adds entries that are missing.
 */
export const seedHackathons: Hackathon[] = [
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
    slides: slides("sih-2025", [
      "Title: problem statement SIH25018, team Phoenix101",
      "User personas and the flow of the solution, with three-zone AI triage",
      "Technical approach: tech stack and app screens",
      "Feasibility and viability, compared with eSanjeevani",
      "Impact and benefits for patients, doctors, pharmacists and government",
      "Research, references and field validation",
    ]),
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
      "FarmLink lets farmers sell vegetables straight to buyers: list produce with a live photo, get an AI quality grade and a price based on market rates, and hand it over for pickup and delivery within 24 hours, for a 2% fee instead of a middleman's cut. In the deck's example, the same 150 kg of onions and potatoes earns ₹4,525 at the mandi and ₹6,390 on FarmLink.\n\nResearch: a survey of 41 local vegetable retailers, one-on-one talks with farmers, and a study of the vegetable supply chain in Pune.",
    projectSlug: "farmlink",
    deckUrl: "/decks/sih-2024-idea-submission.pdf",
    slides: slides("sih-2024", [
      "Title: problem statement 1637, Team Farmlink",
      "Proposed solution: user personas, problems and how FarmLink addresses them",
      "Technical approach: workflow, app interface, Flutter and Firebase",
      "Feasibility and viability, compared with Kisan Konnect, and the timeline",
      "Impact and benefits",
      "Research and references",
    ]),
    visible: true,
  },
];

/** Details for the FarmLink project, taken from the SIH 2024 deck and the app. Only fill empty fields. */
export const farmlinkDetails = {
  context: "Smart India Hackathon 2024 · Team Farmlink",
  description:
    "A Flutter app with two sides. Farmers list vegetables with a live photo, get an AI quality grade (Gemini vision) and a suggested price from APMC rates, accept orders and price offers, and track sales. Buyers browse graded produce from nearby farms, negotiate, and order with delivery within 24 hours.\n\nIt runs in demo mode with data on the device, or in cloud mode on Firebase, and works in English, Hindi and Marathi.",
  stack: ["Flutter", "Dart", "Firebase", "Google Gemini"],
};
