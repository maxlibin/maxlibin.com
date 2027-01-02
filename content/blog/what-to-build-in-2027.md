---
title: "What to Build in 2027 When Everyone Can Build Software"
date: 2027-01-02T14:45:00+08:00
modified: 2027-01-02T16:00:00+08:00
excerpt: "I started with 25 business ideas. The one I’d test first involves a WhatsApp message, a box of gloves and a spreadsheet."
description: "25 businesses to test in 2027, with Singapore market data, first-customer experiments, pricing examples and a starter prompt for each idea."
cover: "./what-to-build-in-2027/cover.webp"
topics: ["vibe-coding"]
---

I've set myself a challenge to ship 24 apps in 12 months. So it's a bit awkward that the question I keep coming back to is whether we need another app.

Give me a weekend and I can probably get a demo working. Getting someone to pay for it again next month? That's the part I want to figure out earlier.

For 2027, I'd start with a WhatsApp message.

> Same gloves as last time. 20 boxes. Send 5 to Tuas tomorrow. Balance Friday.

What's the product code? Does a box hold 50 or 100? Did the customer change sizes on their last order? And which Friday?

Somewhere there's a person who knows all four answers. I'd like to sit next to them for an hour.

![A warehouse clerk checks an order in a Singapore shophouse at dusk as a paper receipt folds into a bird.](./what-to-build-in-2027/warehouse.webp)

## Why I'd start here in 2027

When I built [Tulsk](https://tulsk.io/) and [AI Banana Flow](https://aibananaflow.com/), I spent a lot of time thinking about what people could do inside the product. This year I'm more curious about what happens between products. Someone reads a message, finds a previous order, checks a price, types it into another system and asks a colleague to confirm it.

Two things make this worth another look now.

First, AI can take a decent first pass at the messy bit. I can give a model an email, a photo and a product list, then ask it to suggest matches and show where each answer came from. Ordinary code can check quantities and prices. A person can resolve the ambiguous bits. I can test the whole idea on old orders before I touch a customer's live system.

Second, there's a useful window for founders in Singapore. In March 2026, [Singapore announced plans to support 10,000 enterprises over three years](https://www.mddi.gov.sg/newsroom/national-ai-impact-programme--empowering-enterprises-and-workers-to-transform-with-ai/) as they adopt AI. In 2027 I'd expect more owners to ask what they can actually do with it. A before-and-after comparison using their own orders gives me a good answer.

I started with 25 ideas. Three made my shortlist because I can measure the result with a stopwatch, a bank statement or a completed quote.

## How to read the numbers and use the prompts

I'd treat 2027 as a year to run these experiments. The reasons range from a published construction forecast to a hunch about what founders will need after launch. None proves a shortage of suppliers.

For scale, I use [SingStat's 2024 establishment counts](https://www.singstat.gov.sg/files/be829a33-29f1-402b-adcc-87cb39cac083.pdf#page=2) and industry reports. An establishment can be one outlet of a larger firm. Industry sales, transaction volumes and survey samples tell us where to look. They don't measure spending on these services.

**The annual market scenarios are hypothetical.** Each one asks what a small group of qualified buyers would spend across all suppliers at my proposed price. I chose the buyer counts to make the maths easy to check. Replace them with a count of real prospects in your niche. If only 10 of 50 distributors fit, the first example drops from S$750,000 to S$150,000 before competitors take their share. The groups overlap, so don't add them up.

**How I'd use the prompts.** Pick one after talking to a buyer. Paste it into Claude Code in an empty project or ask ChatGPT for a runnable script and test instructions. Use synthetic records only. Ask for a failing example, then check the output yourself before showing a demo. A prototype can prove the calculation works. A second paid order tells you whether the business works.

## 1. Turn a distributor's incoming orders into drafts

**My first pick.** I'd start with one Singapore industrial supplies distributor selling repeat orders to regular customers.

[SingStat counted 57,715 wholesale trade establishments in 2024](https://www.singstat.gov.sg/files/be829a33-29f1-402b-adcc-87cb39cac083.pdf#page=2). That includes plenty of businesses I'd never sell to. My first list would be much smaller. I'd look for 30 distributors that accept orders by email or chat and employ someone to enter them.

[Conexiom already automates sales orders](https://www.sap.com/partners/profile/conexiom). So I'd ask the owner to show me the orders their current setup still struggles with. If the answer is “hardly any”, great. I've saved myself a weekend.

For the gloves example, I'd want the draft to show the previous product code, the pack size and two delivery rows. Five plus 15 must equal 20. If two glove sizes match, the draft should ask which one. Quietly picking the most likely size is how a nice demo becomes a very expensive return.

**What I'd charge.** I'd try S$500 to replay 100 historical orders, then S$1,250 a month if the numbers work. Say a distributor processes 1,000 orders a month and saves four minutes per order, including review. That's about 67 hours. At an assumed S$30 per hour, the time is worth S$2,000. At 300 orders, it's only S$600.

Same software. Same price. Completely different sales conversation.

Even at 1,000 orders, those hours only matter if the owner can use them. I'd ask whether they can cut overtime, clear a backlog or handle more orders without hiring.

**Why 2027?** The first place I'd look in 2027 is a distributor preparing for the [phased InvoiceNow expansion from April 2028](https://www.iras.gov.sg/news-events/newsroom/committee-of-supply-2026--extension-of-gst-invoicenow-requirement-to-all-gst-registered-businesses-by-april-2031). A cleaner invoice still leaves someone translating “same as last time” into a product code. Ask whoever is reviewing the accounting system to time that handoff.

**Annual market scenario** — 50 high-volume distributors × S$1,250 × 12 = S$750,000.

**First build and customer test.** Load a catalogue and order history into SQLite. Extract item, quantity and destination from a message, look up candidates, then export a CSV for approval. Compare review time and wrong items against manual entry.

**Try this in ChatGPT or Claude Code**

```text
Build a local Python order parser with fake glove orders. Split 20
boxes into 5 for Tuas and 15 pending. Test two possible sizes, an
ambiguous Friday and a split totalling 21. Block export on
unresolved fields.
```

## 2. Find money missing from marketplace payouts

A seller makes a S$100 sale and gets S$78 in the bank. Is anything missing?

Maybe everything is correct. There's a commission, a promotion the seller agreed to fund and a shipping adjustment. The interesting case is the return that got charged twice and never reversed.

[Momentum Works estimates](https://momentum.asia/insights/detail/ecommerce-in-southeast-asia-2026) that shoppers bought US$157.6 billion worth of goods through Southeast Asian e-commerce platforms in 2025. That's the value of goods sold. It tells me nothing about how much sellers could recover. I wouldn't multiply it by a made-up error rate.

**Where I'd start.** I'd ask a bookkeeper who works with marketplace sellers to introduce me to three merchants using the same platform. With permission, I'd take one closed payout period, match orders to refunds and bank deposits, then check unexplained differences against the fee schedule that applied on the sale date.

I'd give each merchant a file with the order ID, expected amount, actual amount, supporting evidence and next action. The seller approves any dispute. I'd follow it until the money lands or the claim is rejected.

**What I'd charge.** I'd test 20% of money actually credited back. A S$2,000 recovery earns S$400. If I spend eight hours chasing it, I've earned S$50 an hour before expenses. If the next month is clean, I earn zero.

That's why this idea ranks second. A found discrepancy makes a great screenshot. A repeatable business depends on how often valid claims get paid and how much work each takes. I'd track both for three payout cycles before hiring anyone.

**Why 2027?** The 2025 sales figure gives me a reason to investigate in 2027. The real opening is a merchant with enough closed payout cycles to tell a late reversal from a missing credit. A bookkeeper can bring several stores with the same export format.

**Annual market scenario** — 100 sellers × 3 successful S$2,000 recoveries a year × 20% = S$120,000.

**First build and customer test.** Join the payout and refund CSVs by order and adjustment ID. Store each fee rule with its effective dates. Recheck apparent losses against the next payout before opening a case.

**Try this in ChatGPT or Claude Code**

```text
Build a local payout reconciler using integer cents. Generate two
monthly files with a delayed reversal, a legitimate split refund
and one duplicate fee. Write a test proving only the unreversed
duplicate reaches the review queue.
```

## 3. Help small manufacturers answer requests for quotes

Imagine a buyer asks a metal workshop to quote 500 brackets. The email says stainless steel. The drawing specifies mild steel. The attached file is revision C, but the workshop last priced revision B.

I want to catch those three details before the estimator spends an hour pricing the wrong job.

[Singapore's Economic Development Board counted 9,858 manufacturing establishments in 2024](https://www.edb.gov.sg/content/dam/edb-en/about-edb/media-releases/manufacturing-statistics/Census_of_Manufacturing_Activities/EDB%20Annual%20Mftg%20Performance%202024.pdf#page=1). Only a fraction are workshops quoting custom parts. I'd start with sheet metal fabricators who regularly receive drawings by email.

[Paperless Parts already offers sheet metal quoting software](https://www.paperlessparts.com/processes/sheet-metal-fabrication/). My question for a smaller shop would be whether a backlog builds up *before* anyone opens the estimating software.

**The first job I'd sell.** Give me 20 old requests and the final quotes. I'll work through the requests without seeing the answers, find comparable jobs, flag missing details and prepare a draft for the estimator. Then we'll compare it with what actually went out. The estimator owns material choice, cost, margin and delivery commitments.

I'd test S$2,000 a month for a defined volume. If quoting faster wins two extra jobs a month, each needs to contribute at least S$1,000 after direct costs to cover the fee. I'd also track response time, corrections and accepted jobs. Faster replies alone won't tell me whether I helped.

**Why 2027?** [New quoting tools released in 2026](https://www.paperlessparts.com/press/paperless-parts-launches-new-dxf-quoting-capabilities-to-help-manufacturers-quote-faster/) make me wary of building another price calculator in 2027. I'd sell the work that comes first, resolving conflicting instructions before anyone cuts metal.

**Annual market scenario** — 25 busy workshops × S$2,000 × 12 = S$600,000.

**First build and customer test.** Start with one folder per enquiry. Index drawing revisions, extract part numbers and show each difference beside its source page. Let the estimator mark false alarms.

**Try this in ChatGPT or Claude Code**

```text
Create a local quote intake prototype. Generate a request for 500
brackets and two mock revision sheets with different materials.
Return a source-linked conflict list, one clarification email
draft and tests preventing automatic approval.
```

## How big could a solo business get?

My first target would be S$10,000 in monthly revenue. Here's what that takes under the assumptions above.

![To reach S$10,000 in a month, quoting needs 5 workshops at S$2,000, order processing needs 8 distributors at S$1,250, and recovery needs 25 sellers each paying S$400.](./what-to-build-in-2027/customers.png)

Five workshops sounds easier than 25 sellers. But if each workshop needs a different estimating process and a day of my time every week, I've just filled my calendar. The recovery business has the opposite problem. I'd need S$50,000 in successful recoveries every month to earn S$10,000.

These are pricing experiments. The figures are gross revenue before my time, software, support and tax. Only the first two offers have a monthly fee.

## 22 more businesses to test

If I knew a freight forwarder better than a distributor, I'd start with number 4. Access to a real example is worth more than my ranking.

I'd ask each buyer what they tried last time, how long they waited and what they paid. If a supplier already solves the problem well at a fair price, I'd keep looking.

### 4. Freight invoice audits

An importer pays a fuel surcharge twice when a shipment is split. I'd match 30 invoices from one carrier against the rate card and ask the importer to verify every exception.

**Price to test** — 20% of S$5,000 credited back.

**Why 2027?** [Singapore handled 44.66 million twenty-foot equivalent units in 2025](https://www.mpa.gov.sg/media-centre/details/singapore-posts-record-port-performance-in-2025-and-develops-future-readiness-through-industry-collaborations-for-2026). I'd use the first 2027 rate renewal to check whether old surcharges survived the switch. A repeat route makes the comparison cheap.

**Annual market scenario** — 40 importers × 2 successful audits × S$1,000 = S$80,000.

**First build and customer test.** Match shipment IDs to rate cards by date, route and charge unit. Separate fees per booking from fees per container. Have the carrier explain any difference before claiming savings.

**Try this in ChatGPT or Claude Code**

```text
Write a CSV audit tool for a two-container booking. Test one valid
per-container fee, a repeated booking fee and a rate change at
midnight. Show the contract row behind each flag.
```

### 5. Duplicate payment recovery

A supplier sends a replacement invoice with a slightly different number. I'd ask a finance manager for a closed quarter of payments and check suspected duplicates against credit notes before anyone contacts the supplier.

**Price to test** — 15% of S$10,000 recovered.

**Why 2027?** During the 2027 transition toward wider electronic invoicing, some suppliers may send a PDF and a structured record for one bill. That overlap is worth checking before buying a new accounting system.

**Annual market scenario** — 50 finance teams × one S$1,500 success fee = S$75,000.

**First build and customer test.** Normalise invoice references, group payments by supplier and currency, then subtract reversals. Require two settled payments before calling it a possible cash loss.

**Try this in ChatGPT or Claude Code**

```text
Create a local duplicate-payment report. Test INV-01 versus INV01,
two suppliers sharing a number, a credit note and an instalment
plan. Explain each candidate and never initiate a refund.
```

### 6. Cloud cost reviews

A startup keeps paying for test environments after projects end. I'd map the ten biggest bills to owners and measure savings after the team approves changes, adjusting for traffic.

**Price to test** — 20% of S$3,000 in verified first-month savings.

**Why 2027?** In the [2026 FinOps survey](https://data.finops.org/), 98% of respondents managed AI spending. In 2027 a team can cut its bill by losing users. I'd pay attention to cost per completed task instead.

**Annual market scenario** — 100 reviews × S$600 in verified savings fees = S$60,000.

**First build and customer test.** Join daily costs to successful jobs by service. Compare equal workloads before and after a change. Ask the engineering lead to check latency and quality before accepting savings.

**Try this in ChatGPT or Claude Code**

```text
Create a local cost-per-job calculator with three services and two
months. Include falling traffic and failed retries. Test that
halving volume and cost produces zero efficiency gain.
```

### 7. Unused software licences

A growing agency adds seats for contractors and forgets them at renewal. I'd compare the next renewal invoice with the active roster and have team leads confirm what can go.

**Price to test** — S$500 per renewal review.

**Why 2027?** The same [FinOps survey](https://data.finops.org/) found 90% managed SaaS or planned to. In 2027 I'd target the month before an annual renewal, when removing a paid AI add-on can still change the invoice.

**Annual market scenario** — 60 employers × 4 renewals × S$500 = S$120,000.

**First build and customer test.** Join seat assignments to synthetic staff IDs and last activity. Apply minimum commitments before estimating savings. Route exceptions to the department owner.

**Try this in ChatGPT or Claude Code**

```text
Build a seat review CSV with contractors, seasonal users, service
accounts and a 50-seat minimum. Calculate avoidable cost, exclude
protected accounts and test that no seat is disabled.
```

### 8. Supplier price checks

A restaurant group negotiates a new price for oil, but one outlet still pays the old rate. I'd check a month of invoices against dated agreements, converting tins and cartons to litres first.

**Price to test** — S$150 per outlet per month.

**Why 2027?** Singapore had 20,335 accommodation and food services establishments in 2024. For 2027 I'd look for restaurant groups switching invoice formats while suppliers still change pack sizes. One mapping can serve every outlet.

**Annual market scenario** — 100 outlets × S$150 × 12 = S$180,000.

**First build and customer test.** Build a unit dictionary and a dated price table. Compare like quantities after discounts. Flag missing conversions separately and ask the chef to verify the largest variance.

**Try this in ChatGPT or Claude Code**

```text
Build a price checker for four 5-litre tins versus two 10-litre
tins. Include a rebate and an unknown pack. Test equal net prices
and show only confirmed overcharges in the total.
```

### 9. Subscription billing gaps

A SaaS founder suspects cancelled plans still have paid features. I'd compare billing records with access rights, setting aside grace periods, trials and complimentary accounts for review.

**Price to test** — S$750 per monthly check.

**Why 2027?** [RevenueCat's 2026 report](https://www.revenuecat.com/state-of-subscription-apps) covered more than 115,000 apps. In 2027 I'd target founders adding usage credits to subscriptions. A cancelled plan and a valid prepaid balance can coexist.

**Annual market scenario** — 25 apps × S$750 × 12 = S$225,000.

**First build and customer test.** Rebuild access from dated billing events and compare it with a read-only entitlement export. Show support the reason for each mismatch. Count confirmed errors after excluding exemptions.

**Try this in ChatGPT or Claude Code**

```text
Build an offline entitlement checker. Test out-of-order events, a
grace period, prepaid credits and a refund. Produce a review CSV
without changing anyone's access.
```

### 10. Tender preparation

A contractor can lose days assembling the same documents for every bid. I'd take a past tender and build a checklist that links each requirement to its page, owner and evidence.

**Price to test** — S$600 per bid.

**Why 2027?** The [BCA forecast](https://www1.bca.gov.sg/resources/newsroom/steady-construction-demand-in-2026-as-singapore-steps-up-support-for-built-environment-firms-through-collaboration-and-innovation/) puts average annual Singapore construction demand at S$39–46 billion for 2027–30. I'd focus on contractors bidding repeatedly, where one missed attachment can waste the whole effort.

**Annual market scenario** — 40 contractors × 6 bids × S$600 = S$144,000.

**First build and customer test.** Pick one trade on [GeBIZ](https://www.gebiz.gov.sg/). Extract mandatory clauses with page numbers, compare amendments and assign owners. Check recall against a bid manager's completed checklist.

**Try this in ChatGPT or Claude Code**

```text
Create a sample tender and an addendum changing the closing date.
Build a checklist with clause, source page, deadline, owner and
missing evidence. Test that superseded dates and invented
credentials cannot pass.
```

### 11. Overdue invoice follow-up

A B2B supplier keeps sending reminders when the buyer actually needs a delivery receipt. I'd classify the oldest 20 invoices by blocker and draft a specific reply for each.

**Price to test** — S$800 per month for one ledger.

**Why 2027?** A structured invoice won't settle a dispute over missing proof of delivery. In 2027 I'd ask wholesalers preparing for InvoiceNow which delays remain after invoices reach the buyer.

**Annual market scenario** — 30 suppliers × S$800 × 12 = S$288,000.

**First build and customer test.** Join an ageing report to delivery status and dispute notes. Prioritise missing evidence by value and age. Ask the credit controller to review drafts and measure days to resolution.

**Try this in ChatGPT or Claude Code**

```text
Build a read-only overdue queue using 12 fictional invoices.
Separate missing receipts, disputes and payments in transit. Test
that a paid account gets no reminder. Draft replies locally only.
```

### 12. Construction claims administration

A subcontractor has photos of extra work scattered across project chats. I'd assemble one evidence pack linking each instruction to dates, photos and quantities for the surveyor to check.

**Price to test** — S$900 per project per month.

**Why 2027?** With BCA projecting a substantial 2027 construction pipeline, I'd look for subcontractors juggling several sites. It's easier to capture an instruction on the day than reconstruct it at month-end.

**Annual market scenario** — 40 projects × 8 active months × S$900 = S$288,000.

**First build and customer test.** Group dated instructions, photos and site logs by work item. Keep original filenames and flag missing authorisation. Ask a quantity surveyor how many items still need chasing.

**Try this in ChatGPT or Claude Code**

```text
Create a local evidence index for two fictional sites with similar
filenames. Group changes by site and date. Flag an unsigned
instruction and a reused photo. Never infer approval or
entitlement.
```

### 13. Freight document checks

A forwarder has to chase a shipper when the packing list and invoice disagree. I'd replay 50 shipments and see how often I can catch mismatched weights or package counts before dispatch.

**Price to test** — S$10 per shipment.

**Why 2027?** Singapore counted 15,374 transport and storage establishments in 2024. My 2027 bet is that forwarders receiving both scanned and structured documents will pay for a second check on urgent shipments.

**Annual market scenario** — 20 forwarders × 100 shipments a month × S$10 × 12 = S$240,000.

**First build and customer test.** Extract fields from both files into a shared schema. Compare gross with gross, convert units and show conflicting rows side by side. Log false alarms per shipment.

**Try this in ChatGPT or Claude Code**

```text
Create a document comparison tool for fictional packing lists and
invoices. Test 1 tonne versus 1,000 kg, net versus gross weight
and a missing carton. Return page references and unresolved
fields.
```

### 14. Property repair coordination

A property manager sends three contractors to the same leak. I'd connect repeat tickets by unit and fault, then attach the earlier repair history to the next work order.

**Price to test** — S$400 per building per month.

**Why 2027?** In 2027 I'd approach managers renewing maintenance contracts. A year's worth of tickets makes it possible to show how often a supposedly completed repair came back before they agree to another year.

**Annual market scenario** — 50 buildings × S$400 × 12 = S$240,000.

**First build and customer test.** Use building, unit, asset and fault to suggest repeat jobs within 30 days. Show earlier work notes to the dispatcher and have them confirm the link before assigning a contractor.

**Try this in ChatGPT or Claude Code**

```text
Build a local repeat-repair detector with fictional tickets. Match
“dripping tap” to “faucet leak” in the same unit, exclude a
neighbouring flat and flag urgent issues for immediate human
review.
```

### 15. Supplier quote comparison

A purchasing team gets three prices with different delivery terms and pack sizes. I'd rebuild one past comparison using the delivered cost per usable unit and highlight missing terms.

**Price to test** — S$350 per sourcing exercise.

**Why 2027?** For 2027 supplier renewals I'd target buyers importing the same parts repeatedly. AI can read a messy quote, but an auditable calculation of minimum quantities and freight gives the buyer a reason to trust the result.

**Annual market scenario** — 50 buyers × 8 comparisons × S$350 = S$140,000.

**First build and customer test.** Convert prices using a buyer-supplied exchange rate. Round up to full packs, include delivery and display surplus stock. Replay the last award with procurement.

**Try this in ChatGPT or Claude Code**

```text
Build a landed-cost comparison for 105 pieces sold in packs of 10
or 25. Include a minimum spend and missing freight. Test rounding
and refuse to rank incomplete offers as cheapest.
```

### 16. Revenue tracking checks

An app team sees fewer paid subscriptions after a release. I'd trace test purchases from checkout to billing and analytics, distinguishing lost events from reporting delays.

**Price to test** — S$750 per release.

**Why 2027?** RevenueCat's sample also suggests a place to recruit testers for 2027 releases. An app adding a second checkout can accidentally count one purchase twice, making an ad campaign look better than it is.

**Annual market scenario** — 30 apps × 6 releases × S$750 = S$135,000.

**First build and customer test.** Record a test purchase and refund, then match transaction IDs across the app, billing and analytics. Check event delivery separately from advertising attribution. Show one reproducible failure to the growth lead.

**Try this in ChatGPT or Claude Code**

```text
Create a local event replay with a duplicate purchase, a late
event and a refund. Assert one net transaction per ID and label
attribution differences separately from missing events.
```

### 17. Managed data integration

An agency spends Monday fixing client reports after a column changes. I'd take over one recurring export, validate its totals and send an alert when the data goes stale.

**Price to test** — S$300 per client report per month.

**Why 2027?** Singapore had 24,872 information and communications establishments in 2024. For 2027 I'd seek agencies feeding the same reports into AI assistants. A stale spreadsheet can now mislead every client brief in a morning.

**Annual market scenario** — 15 agencies × 4 reports × S$300 × 12 = S$216,000.

**First build and customer test.** Start with two file exports and a daily schedule. Validate column names, freshness and totals before releasing the report. Ask the account manager to compare Monday preparation times.

**Try this in ChatGPT or Claude Code**

```text
Build a local report validator for spend and sales CSVs. Simulate
a renamed column, a missing date and a valid zero. Test that a
failed run preserves the last good report and marks it stale.
```

### 18. AI agent testing

A support team updates its agent and old mistakes return. I'd turn 30 resolved cases into repeatable tests and score whether the agent took the right action or escalated.

**Price to test** — S$500 per release.

**Why 2027?** As Singapore's enterprise AI programme moves through 2027, I'd look for teams piloting agents with permission to take actions. A polite response can still trigger the wrong refund. That makes the action log worth testing.

**Annual market scenario** — 20 teams × 8 releases × S$500 = S$80,000.

**First build and customer test.** Turn past incidents into fixtures with expected tool calls. Run the agent against mock tools and fail a release check on an unauthorised action. Ask support to label acceptable escalations.

**Try this in ChatGPT or Claude Code**

```text
Create a mock refund agent test suite. Include an ineligible
order, a repeated request and a case needing approval. Verify
arguments, call count and escalation. Use no live services.
```

### 19. AI-built app maintenance

A founder has a working app and no idea why sign-ups stopped. I'd reproduce the issue, fix it and add a test that checks the entire sign-up journey on each deployment.

**Price to test** — S$600 per app per month with capped support.

**Why 2027?** My 2027 prospect is a founder who launched in 2026 and has just lost the person who built the app. I'd offer a narrow maintenance contract only after proving I can reproduce one customer problem.

**Annual market scenario** — 20 apps × S$600 × 12 = S$144,000.

**First build and customer test.** Use an authorised staging copy. Document setup, add one browser test and a rollback checklist, then measure repair time. Decline a fixed fee if the app can't be restored reliably.

**Try this in ChatGPT or Claude Code**

```text
Create a tiny local sign-up demo with an expired invitation bug.
Write a failing Playwright test, fix the bug, rerun it and
document rollback. Do not deploy.
```

### 20. Internal knowledge upkeep

A support desk gives two answers to the same refund question. I'd find conflicting policies in its most-used articles and ask the policy owner to approve one current version.

**Price to test** — S$800 per team per month.

**Why 2027?** A January 2027 policy update gives a support manager a concrete test. Can the assistant still find last year's returns window? One stale copy can undo a carefully updated help centre.

**Annual market scenario** — 25 support teams × S$800 × 12 = S$240,000.

**First build and customer test.** Index policy owner, audience and effective dates. Compare statements only within the same product and jurisdiction. Ask the owner to approve the authoritative version, then replay the original question.

**Try this in ChatGPT or Claude Code**

```text
Create four fictional return policies with overlapping dates and
two regions. Build a conflict report with paragraph citations and
owner fields. Test that a regional exception stays separate.
```

### 21. Industry data feeds

A buyer updates a parts catalogue by copying supplier spreadsheets. I'd obtain permission to standardise one feed and sell a weekly file of changed product codes before building an API.

**Price to test** — S$250 per buyer per month.

**Why 2027?** For 2027 I'd ask what data a buyer still copies into every new AI tool. A licensed parts feed with stable identifiers can outlast whichever assistant the buyer uses this quarter.

**Annual market scenario** — 80 buyers × S$250 × 12 = S$240,000.

**First build and customer test.** Agree redistribution rights first. Store each catalogue snapshot, map supplier codes to stable IDs and ship only changes. Ask two buyers to import the same sample without custom edits.

**Try this in ChatGPT or Claude Code**

```text
Build a weekly CSV diff for two fictional parts catalogues.
Distinguish a renamed SKU from a discontinued part. Include
provenance, version and licence status. Exclude rows without
permission.
```

### 22. AI search visibility

A brand wants to know why competitors appear in answers about its category. I'd repeat 20 buyer questions, save the cited pages and show which gaps persist across runs.

**Price to test** — S$500 per brand per month.

**Why 2027?** [Google introduced generative AI performance reports in 2026](https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports). In 2027 I'd combine a site's own reporting with repeated observations across assistants. A brand can check whether a citation gap persists before paying for a rewrite.

**Annual market scenario** — 30 brands × S$500 × 12 = S$180,000.

**First build and customer test.** Fix the questions, country, language and run dates. Store observed answers and cited URLs. Compare repeat runs with the site's report, keeping brand mentions separate from links. Offer one page experiment.

**Try this in ChatGPT or Claude Code**

```text
Build a citation tracker from fictional saved answers. Separate
linked domains, unlinked mentions and absent brands. Calculate
citation share over valid runs, show sample sizes and exclude
failed requests.
```

### 23. Human review of AI output

A retailer generates thousands of product descriptions. I'd compare dimensions, materials and compatibility claims with supplier records and send uncertain cases to a product specialist.

**Price to test** — S$2 per listing reviewed.

**Why 2027?** With 37,154 retail establishments in Singapore in 2024, I'd narrow the 2027 search to merchants publishing bulk AI translations. A single inches-to-centimetres error can spread across a catalogue in minutes.

**Annual market scenario** — 20 sellers × 500 listings per month × S$2 × 12 = S$240,000.

**First build and customer test.** Extract claims and compare them with the approved supplier sheet. Send uncertain matches to a reviewer. Seed known errors in a blind batch to measure misses and review time per item.

**Try this in ChatGPT or Claude Code**

```text
Create 20 fictional listings and matching specification sheets.
Seed five unit, material or compatibility errors. Build a review
queue and score missed errors separately from false alarms.
```

### 24. Managed AI operations

A service business has an inbox agent that stalls whenever a request is incomplete. I'd work through a week of stalled cases and own the daily queue of exceptions under agreed escalation rules.

**Price to test** — S$1,200 a month for a capped queue.

**Why 2027?** By 2027 some early adopters will have a queue of cases their agent can't finish. That's a better sales lead than a team still shopping for its first chatbot. I'd charge for clearing that queue within agreed hours.

**Annual market scenario** — 15 teams × S$1,200 × 12 = S$216,000.

**First build and customer test.** Read tickets from a daily export, assign an owner and deadline, and group repeat failure causes. Track oldest open case and review minutes. Price excess volume before taking on a second queue.

**Try this in ChatGPT or Claude Code**

```text
Build an offline exception queue with 15 sample cases. Assign
owners by issue, flag overdue cases and require approval before
any external action. Test duplicate tickets and a missing owner.
```

### 25. Legacy software upgrades

A distributor depends on an old desktop tool to print delivery notes. I'd reproduce one export alongside the existing tool and compare a full week's output before proposing a switch.

**Price to test** — S$2,000 for the first workflow.

**Why 2027?** The phased InvoiceNow rollout beginning in 2028 gives affected firms a reason to inspect old exports during 2027. I'd ask a distributor's accountant which fields they still fix by hand every month.

**Annual market scenario** — 40 distributors × 2 workflows × S$2,000 = S$160,000.

**First build and customer test.** Write a read-only adapter around one sample export. Compare row counts, totals and printed fields with the old report. Get staff sign-off on differences and keep the original route available.

**Try this in ChatGPT or Claude Code**

```text
Build a local converter for a fictional fixed-width delivery file.
Preserve leading zeros and decimal precision. Test malformed rows
and compare output with a reference CSV. Never overwrite input.
```

## How I'd spend the first 30 days

**Week 1.** Pick one trade and contact 30 owners. I'd send a short message like this.

> Hi, I'm Max, a software developer in Singapore. I'm looking at how industrial suppliers handle repeat orders over WhatsApp. Could you walk me through one awkward order with customer details removed? I'll show you how I'd turn it into a draft and where I'd still need your team to check it.

**Week 2.** Ask five people to show me the last time the process broke. What did it cost? Who fixed it? Which supplier did they try? If three owners tell me they couldn't find someone to handle the same awkward case, I'll pay attention. If they all have a supplier they like, I'll move on.

**Week 3.** Sell one fixed-price pilot. Agree on the sample, what counts as a mistake and who can see the records. Use redacted copies where possible and agree when to delete them. I'll do the first batch manually and keep a log of every correction.

**Week 4.** Put the old and new results side by side. Count review minutes, wrong items, missed delivery instructions and the time I spent helping. Ask for a second paid batch at the ongoing price.

That last step is the test I care about most. A friendly owner might give me an hour. They might even pay once out of curiosity. When they send next week's orders and ask if I can have them ready by 9 am, I'll know what to build next.

And if I do open my editor that weekend, the first test is already written. Five boxes go to Tuas. Fifteen are left. Nobody guesses the glove size.
