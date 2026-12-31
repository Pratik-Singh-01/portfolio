import type { Project } from "./schema";

/**
 * Projects added after the first seed. They ship with the code: the seed includes
 * them, and `npm run content:media` (or the admin dashboard button) adds any that
 * are missing to the draft, right after the project named in `after`.
 * Screenshots and snippets for them are in project-media.ts.
 */
export const bundledProjects: { after: string; project: Project }[] = [
  {
    after: "p-campus-placement",
    project: {
      id: "p-powerbi-placement",
      slug: "campus-placement-powerbi",
      title: "Campus Placement Dashboard (Power BI)",
      context: "Data analytics · Power BI version of my Tableau dashboard",
      summary:
        "Power BI dashboard on 1,482 real campus placement drives (PES University CSE, batches 2022-2026), cleaned from 27 messy spreadsheets with a Python pipeline.",
      description:
        "Placement cells publish their results as spreadsheets, and every year's sheet has a different layout. I wrote a pandas pipeline that reads all 27 raw exports, maps their columns by meaning, parses values like 87k, 1L and 10-12, fixes unit mistakes, merges company-name variants and flags internship-to-job conversions. That produced one clean table of 1,482 company drives. On top of it I built a 3-page Power BI report with the same layout and colour palette as my Tableau dashboard: KPI cards, placement and package trends, offers by company tier, hiring vs selection, a package vs hiring-volume correlation, selection efficiency by month, top recruiters and a drive explorer.\n\nWhat it shows: Tier 1 companies make 54% of the 3,693 full-time offers. The median CTC rose from 8 LPA (2022) to 15.5 LPA (2026), and the highest was 83 LPA. Mass recruiters such as Cognizant, IBM and PwC drive the volume, while top payers hire 1 to 5 students each. Hiring peaks from September to November.",
      role: "Solo project: data cleaning, data model, DAX and report design.",
      note: "Raw data from students' public collection of PES University placement sheets. Batch 2026 runs to November 2025.",
      stack: ["Python", "pandas", "Power BI", "Power Query (M)", "DAX", "PBIP + Git"],
      repoUrl: "https://github.com/Pratik-Singh-01/Campus-Placement-PowerBI",
      repoPublic: true,
      links: [],
      tags: ["Data", "Power BI"],
      problem:
        "Students and the placement cell want to know which companies hire, what they pay and when, but the data sits in 27 spreadsheets with five different layouts, merged headers and free-text values.",
      challenges:
        "The same header meant different things in different years: \"Internship\" was the stipend in one sheet and the number of interns in another, so the parser reads the merged column group as well as the header. Values came as 87k, 1L, ~40 or 10-12, dates in five formats, some CTCs in rupees instead of lakhs, and summary rows mixed in with company rows. 987 raw company names became 913 companies after normalising (JPMC to JPMorgan Chase, Cognizant (GenC Next) to Cognizant). The pipeline writes a data quality report so every cleaning decision can be checked.",
      gallery: [],
      snippets: [],
      status: "",
      featured: false,
      visible: true,
    },
  },
  {
    after: "p-powerbi-placement",
    project: {
      id: "p-powerbi-hr",
      slug: "hr-attrition-powerbi",
      title: "HR Attrition Analytics (Power BI)",
      context: "Data analytics",
      summary:
        "Power BI dashboard that explains why employees leave: 1,200 employees, a star-schema model, DAX with USERELATIONSHIP, and three report pages.",
      description:
        "A 3-page Power BI report for an HR team. The model is a star schema: employees (fact), departments, and a marked date table with two relationships to employees, hire date (active) and exit date (inactive, switched on with USERELATIONSHIP inside the exit measures). Power Query fixes types and adds tenure, age group and tenure band columns. The pages cover the overview (headcount, attrition rate, hires vs exits by year), attrition drivers (overtime, satisfaction, tenure, work mode, exit reasons, a department × overtime matrix) and an employee list for finding at-risk groups.\n\nWhat it shows: attrition is 18.1% overall and 25.7% in Sales. Employees who work overtime leave at almost twice the rate (26.7% vs 13.8%), and hybrid workers leave least. The recommendations are to cap overtime in Sales and Support, review below-market pay bands, and run stay interviews in the first three years.",
      role: "",
      note: "The dataset is synthetic (generated in Python with realistic attrition drivers), so the report has real patterns to find.",
      stack: ["Power BI", "DAX", "Power Query (M)", "Python", "pandas", "PBIP + Git"],
      repoUrl: "https://github.com/Pratik-Singh-01/HR-Attrition-PowerBI",
      repoPublic: true,
      links: [],
      tags: ["Data", "Power BI"],
      problem: "HR leadership sees attrition rising but does not know which teams are affected or why.",
      challenges:
        "Hires and exits both need the same date axis. A table can have only one active relationship to the date table, so exits use the inactive ExitDate relationship through USERELATIONSHIP, and headcount at the end of any period is a measure rather than a stored column.",
      gallery: [],
      snippets: [],
      status: "",
      featured: false,
      visible: true,
    },
  },
];
