import type { GalleryImage, Snippet } from "./schema";

/**
 * Screenshots and output snippets for the projects, keyed by project id.
 *
 * Images are files in public/shots/<slug>/. They were captured from local runs
 * with demo data on 28 Dec 2026 (SwasthyaConnect: from the project report,
 * 2 Dec 2026). Used by the seed and by `npm run content:media`, which adds
 * anything missing to the draft without touching your edits.
 */
export const projectMedia: Record<string, { gallery: GalleryImage[]; snippets: Snippet[] }> = {
  "p-swasthyaconnect": {
    gallery: [
      { url: "/shots/swasthyaconnect/patient-home.webp", caption: "Patient home on the deployed demo (Vercel + Render)" },
      { url: "/shots/swasthyaconnect/triage-results.webp", caption: "The three triage outcomes, Green, Yellow and Red, in Hindi" },
      { url: "/shots/swasthyaconnect/red-urgency.webp", caption: "Red result: emergency numbers first, then why the case was escalated" },
      { url: "/shots/swasthyaconnect/health-confirm.webp", caption: "The patient confirms their health details before a doctor sees them" },
      { url: "/shots/swasthyaconnect/doctor-appointments.webp", caption: "Doctor view: appointments with the patient's summary" },
      { url: "/shots/swasthyaconnect/health-summary.webp", caption: "Health summary card shared with the doctor" },
      { url: "/shots/swasthyaconnect/architecture.webp", caption: "Block diagram: Next.js app, FastAPI backend, separate ML service" },
      { url: "/shots/swasthyaconnect/triage-rules.webp", caption: "Triage rules: the photo can raise priority, never lower it" },
      { url: "/shots/swasthyaconnect/data-model.webp", caption: "Main tables and relations (23 tables)" },
      { url: "/shots/swasthyaconnect/test-run.webp", caption: "Backend and ML service test runs" },
    ],
    snippets: [
      {
        id: "sn-swasthya-triage",
        title: "Triage queue by urgency",
        kind: "sql",
        caption: "Aggregate counts from the local demo database. Red cases are ordered first for doctors.",
        content: `sqlite> SELECT urgency, status, count(*) AS cases
   ...> FROM triage_cases
   ...> GROUP BY urgency, status
   ...> ORDER BY CASE urgency WHEN 'red' THEN 0 WHEN 'yellow' THEN 1 ELSE 2 END, status;

urgency | status   | cases
--------+----------+------
red     | pending  | 7
yellow  | pending  | 10
yellow  | reviewed | 6
green   | pending  | 4
(4 rows)`,
      },
      {
        id: "sn-swasthya-tests",
        title: "Test suites",
        kind: "terminal",
        caption: "Backend, ML service and frontend tests, run on 2 Dec 2026.",
        content: `PS backend> .venv\\Scripts\\python -m pytest -q -p no:warnings
........................................................................ [ 20%]
........................................................................ [ 41%]
........................................................................ [ 62%]
........................................................................ [ 83%]
.........................................................                [100%]
345 passed in 134.70s (0:02:14)

PS ml-service> .venv\\Scripts\\python -m pytest -q -p no:warnings
........................................................................ [ 47%]
........................................................................ [ 94%]
........                                                                 [100%]
152 passed in 97.80s (0:01:37)

PS frontend> npm test
# tests 75
# pass 75
# fail 0`,
      },
    ],
  },

  "p-invoxa": {
    gallery: [
      { url: "/shots/invoxa-erp/dashboard.webp", caption: "CEO command center: revenue, expenses, receivables and a business health score" },
      { url: "/shots/invoxa-erp/invoices.webp", caption: "Sales invoices with filters, payment status and CSV/JSON export" },
      { url: "/shots/invoxa-erp/inventory.webp", caption: "Stock levels with low-stock alerts" },
      { url: "/shots/invoxa-erp/reports.webp", caption: "Reports and analytics, exportable as CSV, JSON or PDF" },
      { url: "/shots/invoxa-erp/business-studio.webp", caption: "Business Studio: company profile, branding, invoice preferences, roles" },
      { url: "/shots/invoxa-erp/ai-assistant.webp", caption: "AI business assistant (Gemini)" },
    ],
    snippets: [
      {
        id: "sn-invoxa-tenants",
        title: "Tenant isolation in PostgreSQL",
        kind: "sql",
        caption: "Three demo companies, each provisioned with its own data. Every row carries a tenant_id and every query is scoped to it.",
        content: `invoxa=# SELECT c.display_name AS tenant, count(i.*) AS invoices,
invoxa-#        sum(i.grand_total) AS billed, sum(i.amount_due) AS outstanding
invoxa-# FROM companies c JOIN invoices i ON i.tenant_id = c.id
invoxa-# GROUP BY c.display_name ORDER BY c.display_name;

       tenant        | invoices |   billed   | outstanding
---------------------+----------+------------+-------------
 Demo Company 5FB23B |      210 | 1940274.00 |    66906.00
 Demo Company 75AEBD |      210 | 1940274.00 |    66906.00
 Demo Company 99056F |      210 | 1940274.00 |    66906.00
(3 rows)

invoxa=# SELECT i.invoice_number, cu.display_name AS customer,
invoxa-#        i.grand_total, i.amount_due, i.payment_status
invoxa-# FROM invoices i JOIN customers cu ON cu.id = i.customer_id
invoxa-# WHERE i.tenant_id = (SELECT id FROM companies ORDER BY created_at LIMIT 1)
invoxa-# ORDER BY i.date DESC LIMIT 5;

 invoice_number  |    customer     | grand_total | amount_due | payment_status
-----------------+-----------------+-------------+------------+----------------
 INV-99056F-1084 | Framer Labs 30  |    12862.00 |       0.00 | PAID
 INV-99056F-1168 | Supabase Labs 4 |    18219.20 |       0.00 | PAID
 INV-99056F-1060 | Framer Labs 6   |     2006.00 |    2006.00 | UNPAID
 INV-99056F-1144 | Cal Labs 35     |    19942.00 |       0.00 | PAID
 INV-99056F-1036 | Linear Labs 37  |     2879.20 |       0.00 | PAID
(5 rows)`,
      },
    ],
  },

  "p-ml-observability": {
    gallery: [
      { url: "/shots/ml-observability-drift-detection/dashboard.webp", caption: "Dashboard: sign in, send a transaction, see the prediction and latency" },
      { url: "/shots/ml-observability-drift-detection/prediction-logs.webp", caption: "Aggregate metrics and the prediction log, read from the database" },
      { url: "/shots/ml-observability-drift-detection/drift-report.webp", caption: "Evidently drift report: 28 of 30 features drifted against the training data" },
      { url: "/shots/ml-observability-drift-detection/api-docs.webp", caption: "FastAPI OpenAPI docs" },
    ],
    snippets: [
      {
        id: "sn-mlobs-log",
        title: "Every prediction is logged",
        kind: "sql",
        caption: "After replaying 220 transactions from the credit-card fraud dataset (40 known frauds).",
        content: `> SELECT id, prediction, round(confidence, 4) AS confidence,
         round(latency_ms, 2) AS latency_ms, model_version, created_at
  FROM predictions ORDER BY id DESC LIMIT 6;

id  | prediction | confidence | latency_ms | model_version | created_at
----+------------+------------+------------+---------------+--------------------
222 | 1          | 1.0        | 1.25       | v1            | 2026-12-28 12:10:58
221 | 1          | 1.0        | 0.55       | v1            | 2026-12-28 12:10:36
220 | 0          | 0.9998     | 0.0        | v1            | 2026-12-28 12:07:35
219 | 0          | 0.9999     | 0.0        | v1            | 2026-12-28 12:07:35
218 | 0          | 1.0        | 0.0        | v1            | 2026-12-28 12:07:35
217 | 1          | 1.0        | 0.0        | v1            | 2026-12-28 12:07:35
(6 rows)

> SELECT prediction, count(*) AS n, round(avg(confidence), 4) AS avg_conf
  FROM predictions GROUP BY prediction;

prediction | n   | avg_conf
-----------+-----+---------
0          | 187 | 0.9933
1          | 35  | 0.9481
(2 rows)`,
      },
      {
        id: "sn-mlobs-monitoring",
        title: "Monitoring run: drift found, retraining triggered",
        kind: "json",
        caption: "POST /run-monitoring (admin only). The replayed traffic was fraud-heavy, so drift was expected.",
        content: `{
  "status": "success",
  "monitoring": {
    "drift_detected": true,
    "retraining_triggered": true,
    "avg_confidence": 0.9861,
    "fraud_rate": 15.0
  },
  "triggered_by": "pratiksingh"
}`,
      },
      {
        id: "sn-mlobs-metrics",
        title: "Model metrics endpoint",
        kind: "json",
        caption: "GET /model-metrics, computed from the prediction log.",
        content: `{
  "status": "success",
  "metrics": {
    "total_predictions": 220,
    "avg_confidence": 0.9861,
    "avg_latency_ms": 0.31,
    "prediction_distribution": { "0": 187, "1": 33 },
    "fraud_rate": 15.0
  },
  "requested_by": "pratiksingh"
}`,
      },
    ],
  },

  "p-farmlink": {
    gallery: [
      { url: "/shots/farmlink/farmer-home.webp", caption: "Farmer dashboard: today's revenue and every tool one tap away" },
      { url: "/shots/farmlink/sales-analytics.webp", caption: "Sales analytics: last 7 days, most sold products, earnings after the fee" },
      { url: "/shots/farmlink/incoming-orders.webp", caption: "Incoming orders to accept or decline" },
      { url: "/shots/farmlink/negotiation.webp", caption: "Price offers from buyers" },
      { url: "/shots/farmlink/market-prices.webp", caption: "Pune APMC rates next to the Farmlink direct price" },
      { url: "/shots/farmlink/profit-calculator.webp", caption: "Profit calculator: selling at the mandi vs on Farmlink" },
      { url: "/shots/farmlink/buyer-home.webp", caption: "Buyer app: browse graded vegetables from nearby farms" },
      { url: "/shots/farmlink/buyer-product.webp", caption: "Product page: grade, AI quality score, farmer and delivery within 24 hours" },
      { url: "/shots/farmlink/language.webp", caption: "English, Hindi or Marathi on first launch" },
    ],
    snippets: [
      {
        id: "sn-farmlink-tests",
        title: "Test run",
        kind: "terminal",
        caption: "Unit tests for pricing and money, plus widget tests that walk through the farmer and buyer flows.",
        content: `$ flutter test --reporter expanded
00:00 +0: test/logic_test.dart: rupees uses Indian grouping
00:00 +1: test/logic_test.dart: delivery fee is capped
00:00 +2: test/logic_test.dart: grade A is priced above grade C
00:00 +3: test/logic_test.dart: selling on Farmlink beats the mandi for the deck example
00:00 +4: test/logic_test.dart: order money adds up
00:00 +5: test/flows_test.dart: farmer: every dashboard screen, accept an order and an offer
00:04 +9: test/flows_test.dart: buyer: negotiate, order with cash on delivery, chat, Kisan Mitra
00:05 +10: test/flows_test.dart: Hindi farmer and Marathi buyer screens lay out without overflow
00:06 +11: test/flows_test.dart: Marathi buyer screens lay out without overflow
00:06 +12: All tests passed!`,
      },
    ],
  },

  "p-powerbi-placement": {
    gallery: [
      { url: "/shots/campus-placement-powerbi/overview.webp", caption: "Placement overview: KPIs, placement and package trends, tiers, correlation, selection efficiency" },
      { url: "/shots/campus-placement-powerbi/recruiters.webp", caption: "Recruiters and packages: top recruiters, package bands, CTC by tier, stipend trend" },
      { url: "/shots/campus-placement-powerbi/explorer.webp", caption: "Drive explorer: every cleaned company drive, filterable by batch, tier and package band" },
    ],
    snippets: [
      {
        id: "sn-placement-pipeline",
        title: "Cleaning 27 raw sheets",
        kind: "terminal",
        caption: "Output of the pandas pipeline: rows parsed, duplicates removed, and the full-time summary per batch.",
        content: `$ python preprocess_placement.py
Downloaded 27 raw files to data/placement/raw
CAMPUS PLACEMENT - DATA QUALITY REPORT
========================================
Raw rows parsed      : 1491
Duplicates removed   : 9
Final rows (drives)  : 1482

Full-time summary by batch:
           companies  offers  avg_ctc  median_ctc  max_ctc
BatchYear
2022             327  1204.0    10.90        8.00     65.0
2023             148   660.0    16.02       13.50     83.0
2024             202   706.0    11.10        8.59     52.0
2025             215   600.0    13.85       12.00     56.0
2026             114   523.0    17.69       15.50     60.0`,
      },
      {
        id: "sn-placement-parse",
        title: "Parsing messy values",
        kind: "code",
        caption: "Every number in the sheets goes through one parser (shown slightly condensed): 87k, 1L, 10-12, ~40 and NA all become clean values.",
        content: `def to_number(s):
    """'87k' -> 87000, '1L' -> 100000, '10-12' -> 11, '~40' -> 40, 'NA' -> nan"""
    s = clean_text(s).lower().replace(",", "").replace("₹", "")
    if s in {"", "na", "n/a", "-", "--", "?", "nil", "tbd"}:
        return np.nan
    s = s.lstrip("~").strip()
    m = re.match(r"^(\\d+(?:\\.\\d+)?)\\s*(?:-|to)\\s*(\\d+(?:\\.\\d+)?)", s)   # range -> midpoint
    if m:
        return (float(m.group(1)) + float(m.group(2))) / 2
    m = re.match(r"^(\\d+(?:\\.\\d+)?)\\s*(k|l|lpa|lakhs?|cr)?\\b", s)
    if not m:
        return np.nan
    v, unit = float(m.group(1)), m.group(2) or ""
    return v * {"k": 1e3, "l": 1e5, "lakh": 1e5, "lakhs": 1e5, "cr": 1e7}.get(unit, 1)`,
      },
      {
        id: "sn-placement-dax",
        title: "DAX: offer-weighted average CTC",
        kind: "code",
        caption: "A plain average treats a drive with 1 offer like one with 100. Weighting by offers gives the package a typical placed student got.",
        content: `Offer-Weighted Avg CTC =
VAR ValidDrives =
    FILTER ( placements,
        placements[OfferType] = "Full-Time"
            && NOT ISBLANK ( placements[CTC_LPA] )
            && NOT ISBLANK ( placements[FullTimeOffers] ) )
RETURN
    DIVIDE ( SUMX ( ValidDrives, placements[CTC_LPA] * placements[FullTimeOffers] ),
             SUMX ( ValidDrives, placements[FullTimeOffers] ) )`,
      },
    ],
  },

  "p-powerbi-hr": {
    gallery: [
      { url: "/shots/hr-attrition-powerbi/overview.webp", caption: "Overview: headcount, 18.1% attrition, attrition by department, hires vs exits by year" },
      { url: "/shots/hr-attrition-powerbi/drivers.webp", caption: "Attrition drivers: overtime, satisfaction, exit reasons, tenure and a department × overtime matrix" },
      { url: "/shots/hr-attrition-powerbi/details.webp", caption: "Employee details: slicers and KPI cards to find at-risk groups" },
    ],
    snippets: [
      {
        id: "sn-hr-dax",
        title: "DAX: exits on the same date axis as hires",
        kind: "code",
        caption: "The date table has an active relationship to HireDate and an inactive one to ExitDate, switched on only inside the exit measures.",
        content: `Attrition Rate = DIVIDE ( [Exited Employees], [Total Employees] )

Exits =
CALCULATE ( COUNTROWS ( employees ),
            USERELATIONSHIP ( 'Date'[Date], employees[ExitDate] ) )

Headcount (End of Period) =
VAR EndDate = MAX ( 'Date'[Date] )
RETURN
    CALCULATE ( COUNTROWS ( employees ), REMOVEFILTERS ( 'Date' ),
        employees[HireDate] <= EndDate,
        OR ( ISBLANK ( employees[ExitDate] ), employees[ExitDate] > EndDate ) )`,
      },
      {
        id: "sn-hr-findings",
        title: "Attrition by department and overtime",
        kind: "text",
        caption: "Values from the Department × Overtime matrix on the Attrition Drivers page.",
        content: `Department        | No overtime | Overtime | Total
------------------+-------------+----------+------
Sales             | 22.2%       | 30.0%    | 25.7%
Customer Support  | 13.3%       | 25.4%    | 19.4%
Finance           | 15.8%       | 15.8%    | 15.8%
Marketing         | 11.0%       | 24.0%    | 13.8%
Engineering       | 10.2%       | 25.6%    | 13.7%
HR                |  7.9%       | 28.6%    | 13.1%
------------------+-------------+----------+------
Total             | 13.8%       | 26.7%    | 18.1%`,
      },
    ],
  },
};
