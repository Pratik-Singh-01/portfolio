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
};
