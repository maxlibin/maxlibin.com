---
title: "What to Build in 2027 When Everyone Can Build Software"
date: 2027-01-02T14:45:00+08:00
modified: 2027-01-02T14:45:00+08:00
excerpt: "I started with 25 business ideas. The one I’d test first involves a WhatsApp message, a box of gloves and a spreadsheet."
description: "25 business ideas for solo founders in 2027, with Singapore market data, pricing experiments and a 30-day plan to find paying customers."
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

## 1. Turn a distributor's incoming orders into drafts

**My first pick.** I'd start with one Singapore industrial supplies distributor selling repeat orders to regular customers.

[SingStat counted 57,715 wholesale trade establishments in 2024](https://www.singstat.gov.sg/files/be829a33-29f1-402b-adcc-87cb39cac083.pdf#page=2). That includes plenty of businesses I'd never sell to. My first list would be much smaller. I'd look for 30 distributors that accept orders by email or chat and employ someone to enter them.

[Conexiom already automates sales orders](https://www.sap.com/partners/profile/conexiom). So I'd ask the owner to show me the orders their current setup still struggles with. If the answer is “hardly any”, great. I've saved myself a weekend.

For the gloves example, I'd want the draft to show the previous product code, the pack size and two delivery rows. Five plus 15 must equal 20. If two glove sizes match, the draft should ask which one. Quietly picking the most likely size is how a nice demo becomes a very expensive return.

**What I'd charge.** I'd try S$500 to replay 100 historical orders, then S$1,250 a month if the numbers work. Say a distributor processes 1,000 orders a month and saves four minutes per order, including review. That's about 67 hours. At an assumed S$30 per hour, the time is worth S$2,000. At 300 orders, it's only S$600.

Same software. Same price. Completely different sales conversation.

Even at 1,000 orders, those hours only matter if the owner can use them. I'd ask whether they can cut overtime, clear a backlog or handle more orders without hiring.

## 2. Find money missing from marketplace payouts

A seller makes a S$100 sale and gets S$78 in the bank. Is anything missing?

Maybe everything is correct. There's a commission, a promotion the seller agreed to fund and a shipping adjustment. The interesting case is the return that got charged twice and never reversed.

[Momentum Works estimates](https://momentum.asia/insights/detail/ecommerce-in-southeast-asia-2026) that shoppers bought US$157.6 billion worth of goods through Southeast Asian e-commerce platforms in 2025. That's the value of goods sold. It tells me nothing about how much sellers could recover. I wouldn't multiply it by a made-up error rate.

**Where I'd start.** I'd ask a bookkeeper who works with marketplace sellers to introduce me to three merchants using the same platform. With permission, I'd take one closed payout period, match orders to refunds and bank deposits, then check unexplained differences against the fee schedule that applied on the sale date.

I'd give each merchant a file with the order ID, expected amount, actual amount, supporting evidence and next action. The seller approves any dispute. I'd follow it until the money lands or the claim is rejected.

**What I'd charge.** I'd test 20% of money actually credited back. A S$2,000 recovery earns S$400. If I spend eight hours chasing it, I've earned S$50 an hour before expenses. If the next month is clean, I earn zero.

That's why this idea ranks second. A found discrepancy makes a great screenshot. A repeatable business depends on how often valid claims get paid and how much work each takes. I'd track both for three payout cycles before hiring anyone.

## 3. Help small manufacturers answer requests for quotes

Imagine a buyer asks a metal workshop to quote 500 brackets. The email says stainless steel. The drawing specifies mild steel. The attached file is revision C, but the workshop last priced revision B.

I want to catch those three details before the estimator spends an hour pricing the wrong job.

[Singapore's Economic Development Board counted 9,858 manufacturing establishments in 2024](https://www.edb.gov.sg/content/dam/edb-en/about-edb/media-releases/manufacturing-statistics/Census_of_Manufacturing_Activities/EDB%20Annual%20Mftg%20Performance%202024.pdf#page=1). Only a fraction are workshops quoting custom parts. I'd start with sheet metal fabricators who regularly receive drawings by email.

[Paperless Parts already offers sheet metal quoting software](https://www.paperlessparts.com/processes/sheet-metal-fabrication/). My question for a smaller shop would be whether a backlog builds up *before* anyone opens the estimating software.

**The first job I'd sell.** Give me 20 old requests and the final quotes. I'll work through the requests without seeing the answers, find comparable jobs, flag missing details and prepare a draft for the estimator. Then we'll compare it with what actually went out. The estimator owns material choice, cost, margin and delivery commitments.

I'd test S$2,000 a month for a defined volume. If quoting faster wins two extra jobs a month, each needs to contribute at least S$1,000 after direct costs to cover the fee. I'd also track response time, corrections and accepted jobs. Faster replies alone won't tell me whether I helped.

## How big could a solo business get?

My first target would be S$10,000 in monthly revenue. Here's what that takes under the assumptions above.

![To reach S$10,000 in a month, quoting needs 5 workshops at S$2,000, order processing needs 8 distributors at S$1,250, and recovery needs 25 sellers each paying S$400.](./what-to-build-in-2027/customers.svg)

Five workshops sounds easier than 25 sellers. But if each workshop needs a different estimating process and a day of my time every week, I've just filled my calendar. The recovery business has the opposite problem. I'd need S$50,000 in successful recoveries every month to earn S$10,000.

These are pricing experiments. The figures are gross revenue before my time, software, support and tax. Only the first two offers have a monthly fee.

## The other 22 ideas on my list

If I knew a freight forwarder better than a distributor, I'd start with number 4. Access to a real example is worth more than my ranking.

The prices below are offers I'd test in Singapore dollars. They illustrate the size of one sale. They aren't market averages or evidence of a supplier shortage.

### 4. Freight invoice audits

An importer pays a fuel surcharge twice when a shipment is split. I'd match 30 invoices from one carrier against the rate card and ask the importer to verify every exception.

**Price to test** — 20% of S$5,000 credited back.

### 5. Duplicate payment recovery

A supplier sends a replacement invoice with a slightly different number. I'd ask a finance manager for a closed quarter of payments and check suspected duplicates against credit notes before anyone contacts the supplier.

**Price to test** — 15% of S$10,000 recovered.

### 6. Cloud cost reviews

A startup keeps paying for test environments after projects end. I'd map the ten biggest bills to owners and measure savings after the team approves changes, adjusting for traffic.

**Price to test** — 20% of S$3,000 in verified first-month savings.

### 7. Unused software licences

A growing agency adds seats for contractors and forgets them at renewal. I'd compare the next renewal invoice with the active roster and have team leads confirm what can go.

**Price to test** — S$500 per renewal review.

### 8. Supplier price checks

A restaurant group negotiates a new price for oil, but one outlet still pays the old rate. I'd check a month of invoices against dated agreements, converting tins and cartons to litres first.

**Price to test** — S$150 per outlet per month.

### 9. Subscription billing gaps

A SaaS founder suspects cancelled plans still have paid features. I'd compare billing records with access rights, setting aside grace periods, trials and complimentary accounts for review.

**Price to test** — S$750 per monthly check.

### 10. Tender preparation

A contractor can lose days assembling the same documents for every bid. I'd take a past tender and build a checklist that links each requirement to its page, owner and evidence.

**Price to test** — S$600 per bid.

### 11. Overdue invoice follow-up

A B2B supplier keeps sending reminders when the buyer actually needs a delivery receipt. I'd classify the oldest 20 invoices by blocker and draft a specific reply for each.

**Price to test** — S$800 per month for one ledger.

### 12. Construction claims administration

A subcontractor has photos of extra work scattered across project chats. I'd assemble one evidence pack linking each instruction to dates, photos and quantities for the surveyor to check.

**Price to test** — S$900 per project per month.

### 13. Freight document checks

A forwarder has to chase a shipper when the packing list and invoice disagree. I'd replay 50 shipments and see how often I can catch mismatched weights or package counts before dispatch.

**Price to test** — S$10 per shipment.

### 14. Property repair coordination

A property manager sends three contractors to the same leak. I'd connect repeat tickets by unit and fault, then attach the earlier repair history to the next work order.

**Price to test** — S$400 per building per month.

### 15. Supplier quote comparison

A purchasing team gets three prices with different delivery terms and pack sizes. I'd rebuild one past comparison using the delivered cost per usable unit and highlight missing terms.

**Price to test** — S$350 per sourcing exercise.

### 16. Revenue tracking checks

An app team sees fewer paid subscriptions after a release. I'd trace test purchases from checkout to billing and analytics, distinguishing lost events from reporting delays.

**Price to test** — S$750 per release.

### 17. Managed data integration

An agency spends Monday fixing client reports after a column changes. I'd take over one recurring export, validate its totals and send an alert when the data goes stale.

**Price to test** — S$300 per client report per month.

### 18. AI agent testing

A support team updates its agent and old mistakes return. I'd turn 30 resolved cases into repeatable tests and score whether the agent took the right action or escalated.

**Price to test** — S$500 per release.

### 19. AI-built app maintenance

A founder has a working app and no idea why sign-ups stopped. I'd reproduce the issue, fix it and add a test that checks the entire sign-up journey on each deployment.

**Price to test** — S$600 per app per month with capped support.

### 20. Internal knowledge upkeep

A support desk gives two answers to the same refund question. I'd find conflicting policies in its most-used articles and ask the policy owner to approve one current version.

**Price to test** — S$800 per team per month.

### 21. Industry data feeds

A buyer updates a parts catalogue by copying supplier spreadsheets. I'd obtain permission to standardise one feed and sell a weekly file of changed product codes before building an API.

**Price to test** — S$250 per buyer per month.

### 22. AI search visibility

A brand wants to know why competitors appear in answers about its category. I'd repeat 20 buyer questions, save the cited pages and show which gaps persist across runs.

**Price to test** — S$500 per brand per month.

### 23. Human review of AI output

A retailer generates thousands of product descriptions. I'd compare dimensions, materials and compatibility claims with supplier records and send uncertain cases to a product specialist.

**Price to test** — S$2 per listing reviewed.

### 24. Managed AI operations

A service business has an inbox agent that stalls whenever a request is incomplete. I'd work through a week of stalled cases and own the daily queue of exceptions under agreed escalation rules.

**Price to test** — S$1,200 a month for a capped queue.

### 25. Legacy software upgrades

A distributor depends on an old desktop tool to print delivery notes. I'd reproduce one export alongside the existing tool and compare a full week's output before proposing a switch.

**Price to test** — S$2,000 for the first workflow.

## How I'd spend the first 30 days

**Week 1.** Pick one trade and contact 30 owners. I'd send a short message like this.

> Hi, I'm Max, a software developer in Singapore. I'm looking at how industrial suppliers handle repeat orders over WhatsApp. Could you walk me through one awkward order with customer details removed? I'll show you how I'd turn it into a draft and where I'd still need your team to check it.

**Week 2.** Ask five people to show me the last time the process broke. What did it cost? Who fixed it? Which supplier did they try? If three owners tell me they couldn't find someone to handle the same awkward case, I'll pay attention. If they all have a supplier they like, I'll move on.

**Week 3.** Sell one fixed-price pilot. Agree on the sample, what counts as a mistake and who can see the records. Use redacted copies where possible and agree when to delete them. I'll do the first batch manually and keep a log of every correction.

**Week 4.** Put the old and new results side by side. Count review minutes, wrong items, missed delivery instructions and the time I spent helping. Ask for a second paid batch at the ongoing price.

That last step is the test I care about most. A friendly owner might give me an hour. They might even pay once out of curiosity. When they send next week's orders and ask if I can have them ready by 9 am, I'll know what to build next.

And if I do open my editor that weekend, the first test is already written. Five boxes go to Tuas. Fifteen are left. Nobody guesses the glove size.
