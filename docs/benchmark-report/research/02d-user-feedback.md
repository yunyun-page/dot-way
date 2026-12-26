# 02d. User Feedback & Churn Triggers — Raw Findings
**UX-research subagent output** | Target service: single-page tool that judges USD-ETF allocation from FOMC dot-plot medians and whether to sell underwater TLT/IEF/AGG Treasuries into stocks/SGOV.
**Date:** 2026-12-26 | **Scope note:** findings below are raw excerpts with source URLs; quotes are short. Items I could not open directly (bot-blocked: reddit.com, bogleheads.org forum, Trustpilot 403, iTunes review RSS dead, GitHub API rate-limited mid-run) are marked **미확인 (UNVERIFIED)** where the quote came only from a search-result snippet or aggregator excerpt.

**Method & access notes (limitations):**
- Web search tool was rate-limited (HTTP 429) for most of the session → Reddit thread discovery relied on verbatim-excerpt aggregators (trustmebro.reviews, reddit.sentinel-team.org snapshot) and HN Algolia API.
- Bogleheads.org forum returns 403 to bots → thread quotes are from search-result snippets; URLs given; marked 미확인-as-snippet.
- Trustpilot 403; iTunes customer-review RSS returns empty feed (Apple discontinued) → app-store 1-star themes 미확인; only aggregate ratings verified via iTunes lookup API.
- GitHub REST search API rate-limited after ~10 calls → Maybe/OpenBB issue titles not enumerated (Maybe repo found ARCHIVED via HTML fetch).

---

## A. Reddit / Bogleheads — dot plot, bond-ETF timing, robo-advisor complaints

### F01. "Dots are forecasts, not commitments" — do not build a portfolio on the dot plot
- **Source:** r/investing thread "Fed Hikes 25 bps: Dot Plot Erases Rate Cuts Until 2028" (u/unconventionalbook, 809 pts, 253 comments). Comment by u/SkyLonely6119 (16 pts), snapshot: https://reddit.sentinel-team.org/posts/1wi53mk/snapshots/2026-09-17T16%3A26%3A33.008297Z (original: https://www.reddit.com/r/investing/comments/1wi53mk/fed_hikes_25_bps_dot_plot_erases_rate_cuts_until/ )
- **Quote:** "Rough to build a portfolio around a dot plot four years out. In 2018 the SEP had hikes penciled in for 2019 and 2020 and the Fed was cutting by July 2019. Dots are forecasts, not commitments, and the voting members turn over every couple years. If you want to act on it I'd just take the intermediate Treasury yield you can actually lock in today and ignore the 2028 path entirely."
- **Implication:** The tool's dot-plot median must be presented with explicit forecast-error caveats (historical misses, member turnover) and always paired with the "lock-in yield today" counterfactual (intermediate Treasury / SGOV yield) — users already distrust 4-year-out medians; a bare "median says cut → rotate" verdict will be dismissed as naive.

### F02. Cash/government-debt yield beats dot-plot-driven positioning for retail
- **Source:** same r/investing thread (above). Comment u/Icy_Jelly_315 (27 pts).
- **Quote:** "Why is this a 'shock for long term investors'? If life gives you lemons make lemonade. If life gives you 5% on gubment debt fill yo boots with gubment debt."
- **Implication:** When cash/short-Treasury yields are high, users anchor on "safe yield now" and treat any dot-plot reallocation pitch as noise. The tool must show the SGOV/T-bill yield as the standing alternative, not just stocks.

### F03. Retail user replaced BND with a money-market fund outright ("cash buffer is my BND replacement")
- **Source:** r/Bogleheads thread "Why I'm considering moving away from a target date fund" (Feb 2026); comment u/f****n: https://www.reddit.com/r/Bogleheads/comments/1qwh81j/why_im_considering_moving_away_from_a_target_date/o3p2ssi/ (verbatim excerpt via https://www.trustmebro.reviews/p/vanguard-total-bond-market-etf-a1760560)
- **Quote:** "I have $54k cash buffer – well TFDXX. It's essentially my BND replacement. … About 10% of my portfolio; can hold me for an easy 3 years and a difficult 5. I could be wrong but I think 10% of Treasury bills is probably better than 20% of bonds for stability."
- **Implication:** Churn trigger = visible money-market yield vs bond-fund NAV decline. A bond-switch tool competes with "just move everything to MMF" inertia; it must justify keeping any duration at all, or honestly say when the answer is "sell to SGOV/MMF".

### F04. TLT Reddit consensus: constant-maturity mark-to-market pain, "nobody tells you bond ETFs can lose money"
- **Source:** verbatim Reddit excerpts aggregated at https://www.trustmebro.reviews/p/ishares-20-plus-year-treasury-bond-etf-0bb6f29d (each excerpt links to its Reddit comment; sentiment 69 pos / 69 mixed / 56 neg of 194 mentions, r/Bogleheads + r/investing)
- **Quotes:** u/H****r (r/Bogleheads, May 10 2025): "TLT is holding an index of 20+ year bonds; it doesn't hold these bonds to maturity. Whatever the rebalancing schedule is, it will hold the current index… Rate movements/duration will continue to impact the return over 20 years." | u/B*****2 (r/investingforbeginners, Apr 14 2026): "Look at the price chart of TLT… One thing that nobody tells you is that you can lose money if you invest in Bond ETFs." | u/B*****3 (r/investing, Feb 18 2025): "If I make a fake portfolio on Yahoo finance starting from 2nd January 2020 and I add SHY and TLT, then TLT is -35.5% and SHY is -3%." | u/D*****e (r/singaporefi, Feb 13 2025): "Cos the price movements of TLT are damn cheem and I cannot understand it. Do you understand it and have a thesis that it will rise soon after years of falling?"
- **Implication:** Users punish tools that treat TLT/IEF/AGG as "safe bonds". The verdict UI must show duration, the 2020–24 drawdown context, and constant-maturity mechanics ("ETF never matures") before any sell/hold switch, or it reads as naive. Singaporefi-style "thesis?" skepticism means the tool must state its own thesis explicitly.

### F05. SGOV friction: manual sell, 1–2 day settlement, small cap-gains events — praised yield vs HYSA/SPAXX
- **Source:** https://www.trustmebro.reviews/p/ishares-0-3-month-treasury-bond-etf-sgov-25bbdb55 (4,812 mentions, 2,099 accounts; sentiment 4,007 pos / 659 mixed / 146 neg; 83% positive)
- **Quotes:** u/q*****x (r/investing, Jun 11 2025): "Park it in SGOV, reinvest the dividends, collect about 4.6% annual yield. Will basically always match the best HYSA rates, very liquid, stable and safe." | u/f****t (r/fidelityinvestments, Oct 31 2025): "SGOV can work as a HYSA, but if you need to pull out money it might be slower. Plus, in order to have access to it, you have to sell your shares." | Aggregator "Cons": manual buy/sell (no auto-sweep like MMF core), 1–2 business days settlement + transfer lag, selling triggers small capital-gains/loss events, wash-sale complications if dividend reinvestment active.
- **Implication:** If the tool's verdict is "sell TLT/IEF/AGG → SGOV", users will friction-check: settlement days, wash-sale with DRIP, bid-ask drag. Show those costs in the verdict, and prefer MMF-style framing when the account already has a core MMF (SPAXX etc.).

### F06. Bogleheads: "sell losing BND into VMFXX — stop the bleeding or lock in losses?" (cash-yield envy as churn trigger)
- **Source:** Bogleheads.org forum thread "Will selling loser BND lock in losses?" (Dec 2024) https://www.bogleheads.org/forum/viewtopic.php?t=445794 — quote from search-result snippet; forum blocks direct fetch → **미확인 (snippet-sourced)**.
- **Quote (OP MikeT):** "watching the bond portion of my portfolio go down, and seeing how much VMFXX (Federal Money Market) is paying (4.4%), I'm left wondering if I sold my longstanding BND and purchased VMFXX, would that: 1) stop the bleeding, or 2) lock in the loses?"
- **Implication:** The exact decision the target tool automates is being asked manually on forums with ChatGPT guesses ("I asked Chat GPT and got this…"). Opportunity: a credible break-even/duration math page; risk: if the tool's answer contradicts the forum consensus ("duration ≈ 6 yrs; wait to 2028"), it must show its math, not a verdict.

### F07. Bogleheads on selling underwater Treasuries/bond funds: loss-aversion correction, tax-loss harvesting motive
- **Source:** threads via search snippets, forum 403 → **미확인 (snippet-sourced)**:
  - https://www.bogleheads.org/forum/viewtopic.php?t=459079 ("Bond funds - sell (with a loss) & buy Treasuries, or just hold?", Aug 2025) — livesoft: "You are suffering from loss aversions and maybe anchoring. If you sell now, then you will buy Treasuries at lower prices, too… Bottom line: Just sell for a loss now. And I would not buy such funds in a taxable account."
  - https://www.bogleheads.org/forum/viewtopic.php?t=467298 ("Sell 20 Year Treasuries at a Loss?", Jan 2026) — OP: "$13K paper loss on $200K… wondering if I should sell them in the taxable account and realize the loss to write off $3K/year"; reply: "As a general rule, I always sell a taxable holding if there is a material unrealized loss."
  - https://www.bogleheads.org/forum/viewtopic.php?t=415128 ("buying high and selling low", Oct 2023) — KlangFool: "This is not 'Tax Loss Harvesting'. This is 'Market Timing'. You are exchanging bond for cash."
- **Implication:** Churn/decision triggers are tax-driven (TLH, $3k/yr offset, wash-sale 30-day window, taxable vs IRA placement). The tool must model tax lot/wash-sale context or explicitly scope itself ("decision assumes taxable, IRA ignored") — forum users will ask immediately.

### F08. Credit/MBS aversion inside "safe" bond funds drives swaps to pure-Treasury ETFs
- **Source:** r/Bogleheads comment u/h****v (Mar 14 2025), thread "Bonds in taxable brokerage vs paying down mortgage": https://www.reddit.com/r/Bogleheads/comments/1jax6nt/bonds_in_taxable_brokerage_vs_paying_down_mortgage/mhqgqbw/ (verbatim excerpt via trustmebro BND page)
- **Quote:** "That said, what I ended up doing was to change my bond funds/ETFs to those that lacked mortgage-backed securities. BND, which is commonly suggested here, has mortgage backed securities."
- **Implication:** Users self-swap AGG-class funds to Treasury-only (GOVT/IEF) before any dot-plot trigger. The tool's per-ticker treatment must differentiate AGG (MBS/corp) vs IEF/TLT (Treasury) and not lump them; a "sell all bonds" verdict ignoring credit composition will feel wrong.

---

## B. Hacker News — dot-plot tools, allocators, robo-advisors, OSS finance tools

### F09. Churn from robo-advisor: lagged Core portfolio + hidden fund fees discovered at ACATS transfer
- **Source:** HN comment u/blessedwhiskers, "Ask HN: Where do you keep your 401k investments?" (Jul 11 2024) https://news.ycombinator.com/item?id=40939869
- **Quote:** "I actually just left Betterment because over the last few years their Core portfolio has really lagged performance of my non-Betterment investments (largely VTI, VTSAX, VBTLX in approximately 80/20 stock/bond split). Upon ACATS-ing over to another broker, I found they'd purchased some funds with high fees when there were really similar funds available with far, far lower fees. The only reason I can think of… is in the name of tax loss harvesting, but even that is a really short-sighted decision."
- **Implication:** Trust collapses when the managed sleeve underperforms a DIY 3-fund benchmark AND hides fee drag. A dot-plot allocation tool must publish its benchmark comparison and expense math per leg (TLT/IEF/AGG expense ratios vs SGOV) or invite the same "lagged + hidden fees" verdict.

### F10. Robo-advisor fee drag + DIY replication ("see the split, do it yourself for free") as churn
- **Source:** HN comments on "Wealthfront: Silicon Valley Tech at Wall Street Prices" (Jul 2015): u/matwood https://news.ycombinator.com/item?id=9859437 ; u/robbfitzsimmons https://news.ycombinator.com/item?id=9652471
- **Quotes:** matwood: "There are also degrees of self management. You can see how the robo-advisor splits your money and with just a bit more work open a brokerage account and do the same split with the same funds… Many of the ETFs used are also commission free." robbfitzsimmons: "Even the cheapest robo-advisors like Betterment charge 0.1-0.3% on top of the fund fees, which sounds small but eats into gains over time."
- **Implication:** Any paid/automated allocation feature is one screenshot away from DIY replication; the tool's durable value must be the judgment (the switch decision + rationale), not the allocation recipe.

### F11. Robo-advisor category decayed into "cheap HISA + self-directed brokerage"
- **Source:** HN comment u/shawnz (Nov 9 2026) on Payments Canada RTR thread https://news.ycombinator.com/item?id=50429247
- **Quote:** "It's true they built their reputation and brand by being a robo-advisor, but I don't personally know anyone who uses it that way today and many people in my social circle instead use them as a cheap HISA and online self-directed brokerage, perhaps more like Robinhood or Ally."
- **Implication:** Hands-off allocation products lose users to cash+slef-directed stacks when rates pay; a dot-plot bond-switch tool should expect the same gravity toward "just SGOV + VTI" and design for it (show the DIY-equivalent portfolio).

### F12. Distrust of automated advice: liability for bugs, and risk-questionnaire wording backlash
- **Source:** HN comments on "Show HN: A paperless 401k with automated advising built-in" (Jul 2015) u/jeffwass https://news.ycombinator.com/item?id=9861247 ; on wealthbot.io Show HN u/pbreit https://news.ycombinator.com/item?id=9650797
- **Quotes:** jeffwass: "what happens if it has bugs? Eg, if I'm a risk averse investor but your robo advisor had some buggy code and recommends I put 90% of my portfolio into emerging market equities… what recourse do I have against your company?" pbreit: "first survey question: are you 'Interested in experiencing dramatic short term losses for better returns?'. 'Interested'? Really? 'Dramatic'? … is this thing just not legit?"
- **Implication:** A tool that emits buy/sell verdicts must show assumptions and a disclaimer path (what would flip the verdict), and avoid manipulative risk-questionnaire framing ("dramatic short term losses") — retail users flag both immediately on HN/Reddit.

### F13. Custodian friction is the #1 adoption blocker (founder-confirmed); non-custodial preferred
- **Source:** HN founder comment u/mattglossop on "Show HN: We charge $10/mo for wealth management that costs $100 elsewhere" (Nov 14 2025) https://news.ycombinator.com/item?id=45923193
- **Quote:** "Asking people who are already investing to uproot and send their money to another financial platform is a massive point of friction. This causes sky-high customer acquisition costs… This is why a non-custodial model works so well for our market. We work with what they already have."
- **Implication:** The target single-page tool (read-only judgment, no custody) matches this preference; keep it non-custodial, and treat any "connect your brokerage" ask as a churn risk.

### F14. Bond-ETF mechanics confusion and sell-timing skepticism (core content risk)
- **Source:** HN comments: u/arcticbull (SVB thread, Mar 11 2023) https://news.ycombinator.com/item?id=35105538 ; u/opportune (Ask HN recession, Sep 30 2022) https://news.ycombinator.com/item?id=33041538 ; u/baskethead same thread https://news.ycombinator.com/item?id=33042998 ; u/lesuorac (Aug 27 2026) https://news.ycombinator.com/item?id=49467608 ; u/dragontamer (Jun 14 2022) https://news.ycombinator.com/item?id=31743605
- **Quotes:** arcticbull: "What you linked to (TLT) aren't bonds, these are bond funds… That means TLT's NAV goes down when interest rates go up… Treasuries cannot lose value just like cash… Where you can lose money though is if you have to liquidate them sooner." opportune: "Please please please before you buy a bond ETF recognize that it's not the same as buying a bond. With a bond index you can lose money at mark-to-market that you'd only recoup after decades of interest." baskethead: "Rising rate environments… are a disaster for any bond etf that doesn't have short duration. You need to wait until interest rates have peaked or at least eased off." lesuorac: "Who are you going to sell the bonds to?… Let me know how you'd know when to sell your bonds for stocks." dragontamer: "BND is down 12%, BSV is down 6.5% YTD… VBLAX… down 23% YTD."
- **Implication:** The tool's core educational layer must pre-empt exactly these objections: ETF≠bond (no maturity pull-to-par), mark-to-market recovery math ("twice duration" folklore), and the timing skepticism "how would you know when to sell bonds for stocks" — answer with the dot-plot median vs market pricing divergence, not certainty.

### F15. Dot-plot reliability skepticism: "overoptimistic for the last 3 years", funds tune out dots
- **Source:** HN u/nostrademons (Jan 12 2024) https://news.ycombinator.com/item?id=38971258 ; same user (Sep 19 2024) https://news.ycombinator.com/item?id=41593043 ; HN story "Big Funds No Longer Trust 'Dot Plot' Fed Projections" (Bloomberg 2016) https://news.ycombinator.com/item?id=11295903
- **Quotes:** nostrademons: "the dot plot (which has trended overoptimistic for the last 3 years) predicts 3 rate cuts, while the market predicts 7." And: "One is the Fed dot plots… The other is the rates on 3Y Treasury Bonds, which measure what bond traders consensus expectation… will be."
- **Implication:** Pair every dot-plot median with fed-funds-futures/market pricing divergence; users (HN-grade) will check futures vs dots before trusting a median-driven switch verdict.

### F16. Pricing change → mass churn threat (M1 Finance $3/mo for <$10k accounts)
- **Source:** HN comment u/ravenstine (Mar 25 2024) https://news.ycombinator.com/item?id=39819635
- **Quote:** "Recently, the investment platform M1 Finance decided to begin charging users with less than $10,000 in holdings $3 per month… Many users, virtually all of whom have a total of holdings below the $10k threshold, flipped their shit and have claimed they are leaving the platform."
- **Implication:** Small-balance users are price-sensitive churners; any paywall on the switch-decision page will bleed exactly the underwater-bond holders the tool targets.

### F17. Fintech cash trust shock (Synapse) spills onto robo cash accounts
- **Source:** HN comment u/Thorrez (Nov 23 2024) on Synapse fintech crisis https://news.ycombinator.com/item?id=42222127 (story: https://www.cnbc.com/2024/11/22/synapse-bankruptcy-thousands-of-americans-see-their-savings-vanish.html)
- **Quote:** "Should I be suspicious that Wealthfront Cash accounts will fail as well? … Wealthfront isn't a bank, but we work with partner banks…"
- **Implication:** A verdict that routes money into fintech cash/SGOV wrappers inherits counterparty trust questions; prefer named Treasury/SGOV/MMF tickers with FDIC/brokerage context spelled out.

---

## C. GitHub Issues / Discussions of similar OSS (Ghostfolio, Maybe, Firefly III, Actual Budget)

### F18. Ghostfolio corporate actions: 4-year feature drought → churn to competitor with the feature
- **Source:** Ghostfolio discussion #1072 "Stock splits" https://github.com/ghostfolio/ghostfolio/discussions/1072 (20 comments, 12 replies, 25 participants, Jul 2022 → feature shipped only in 3.52.0 Aug 2026; dedicated issue #7530)
- **Quotes:** maintainer dtslvr (Jul 2022): "Unfortunately, stock splits are not yet automated in Ghostfolio… go through each of your activities and multiply the quantity with 20 and divide the unit price by 20." | u/aaronspruit: "Oh man, after going through 4+ years of transactions, I would really enjoy having a split capability. So many manual adjustments…" | Hemie143 (May 2024): "Upvoting. Without this feature, it's a no-go for me to use this nice tool." | puace (Jun 2026): "Ghostfolio, even being so good, is useless without some automatic split, reverse split and dividend portfolio automatic update, every month I get some split and my portfolio go completely messed" | Hemie143 (Oct 20 2026, after feature shipped): "I moved to Wealthfolio without any regret. Wealthfolio has this split feature."
- **Implication:** Churn happens even after the fix ships if users already left; a bond-switch tool must handle splits/dividends/cost-basis correctly on day one (users' TLT/IEF/AGG positions carry these events) or lose credibility. HN echo: u/jeffchien "I wish this and Ghostfolio supported stock splits" https://news.ycombinator.com/item?id=41468082 ; u/berkes manual multiply/divide workaround linking discussion 1072 https://news.ycombinator.com/item?id=37360455

### F19. OSS tracker churn: sync quality and feature-comparison fatigue
- **Source:** HN comments on "Show HN: Wealthfolio 2.0" (Nov 2025): u/brandonjcooper https://news.ycombinator.com/item?id=46006711 ; u/pimterry https://news.ycombinator.com/item?id=46013920
- **Quotes:** brandonjcooper: "I've used Ghostfolio but I'm going to give this a try… I haven't found one yet that handles account syncing seamless as I'd like." pimterry: "How does this compare to Ghostfolio? Seems like it's exactly the same space & Ghostfolio has an existing substantial user base. Why should I choose one or the other?"
- **Implication:** Users churn across near-identical tools over syncing reliability; a static single-page tool avoids the sync category entirely — market that difference ("no account credentials, no sync to break").

### F20. Firefly III: complexity ("daunting") and PHP-CRUD UX push users to Actual Budget; bank-export quality kills auto-import
- **Source:** HN comments: u/zeagle (Feb 8 2025) https://news.ycombinator.com/item?id=42979569 ; u/Bigpet (Oct 16 2026) https://news.ycombinator.com/item?id=50117203 ; u/kkfx (Aug 14 2025) https://news.ycombinator.com/item?id=44904980
- **Quotes:** zeagle: "Firefly III seemed useful but daunting. I don't need double ended accounting or care about budgeting… just receipt, table, report, print all and end of year." Bigpet: "Went through the same Firefly III -> Actual Budget journey… When I tried out Firefly III… it was more of a traditional php CRUD application." kkfx: "most banks have a terribly limited support… generic accounts are supported, stocks are not… most exports have very poor quality… I can auto-import in Firefly III from EU banks only via a Canadian company and the quality of the process… is terrible."
- **Implication:** Finance-tool churn = complexity + data plumbing pain. The target tool must be one-screen, zero-import; if it ever asks users to enter transactions it inherits Firefly's churn profile.

### F21. Maybe archived (Jul 2025) — OSS finance tool death; Actual Budget's top threads are unmet automation wishes
- **Source:** https://github.com/maybe-finance/maybe — banner: "This repository was archived by the owner on Jul 27, 2025. It is now read-only." (fetched 2026-12-26) — specific issue titles/numbers for Maybe: **미확인 (GitHub search API rate-limited before Maybe enumeration)**.
- **Actual Budget top-commented issues (via GitHub search API, verified):** #7692 "[Feedback]: Budget automation UI" 169 comments open https://github.com/actualbudget/actual/issues/7692 ; #5949 "[Feedback] Formula Card and Formula rules" 113c https://github.com/actualbudget/actual/issues/5949 ; #5191 "[Feedback] Currency symbol support" 77c https://github.com/actualbudget/actual/issues/5191 ; #898 "[Feature] Plaid Integration" 50c closed https://github.com/actualbudget/actual/issues/898 ; #8571 "[Feedback]: Monte Carlo Analysis Report" 48c https://github.com/actualbudget/actual/issues/8571
- **Quotes:** #898 closed as feature (bank-sync gap repeatedly requested; 50 comments) — sync/automation is the #1 unmet want in self-hosted finance OSS. Maybe archive shows project-death risk churns users to alternatives (Mint shutdown precedent: HN "Mint is shutting down…" u/ianschmitz recommends Ghostfolio https://news.ycombinator.com/item?id=38114908 ).
- **Implication:** Users punish dependency risk; a single static page with pinned snapshot data (FRED/dot-plot cached) must state data freshness/update cadence, or "will this die like Mint/Maybe?" kills trust.

### F22. Ghostfolio repeated bug class: external market-data/exchange-rate provider failures take down the whole app
- **Source:** GitHub issues via search API (verified titles/numbers/URLs): #5924 "Trackinsight data gathering failing" open, 28 comments, 11 (bug+help wanted) https://github.com/ghostfolio/ghostfolio/issues/5924 ; #3171 "[BUG] No exchange rate has been found for USDEUR at 1992" open 9c https://github.com/ghostfolio/ghostfolio/issues/3171 (OP: after a bad FX rate the instance is "dead concerning management"); #4862 "[BUG] Holding Detail Dialog: Incorrect Currency Display… on Exchange Rate Conversion Failure" open 8c https://github.com/ghostfolio/ghostfolio/issues/4862 ; #1612 "[BUG] Locale setting is not respected in input fields (de)" open 3c https://github.com/ghostfolio/ghostfolio/issues/1612 ; #3381 "[BUG] Each interest activity creates a new asset profile" open 5c https://github.com/ghostfolio/ghostfolio/issues/3381
- **Implication:** Live price/FX dependencies are the top reliability complaint class in self-hosted finance tools. The dot-plot tool's FRED/dot data must fail gracefully offline (snapshot-first), with currency/locale formatting correct, or it inherits Ghostfolio's bug reputation. Repeated complaints theme: **market-data plumbing fragility > feature gaps** in user minds once accounts are loaded.

### F23. Firefly III repeated complaint: CSV import breaks across versions (top-commented bug cluster)
- **Source:** GitHub issues via search API (verified): #5456 "Lates CSV Importer version breaks csv imports" 11c closed https://github.com/firefly-iii/firefly-iii/issues/5456 ; #10923 "[Importer] CSV import broken in cli image (does not adhere to the v3 schema)" 8c https://github.com/firefly-iii/firefly-iii/issues/10923 ; #307 "Import does not handle csv with debit and credit columns" 12c https://github.com/firefly-iii/firefly-iii/issues/307 ; #12710 "Last row in CSV import imported as duplicate" 5c https://github.com/firefly-iii/firefly-iii/issues/12710 ; #6337 "Unable to import large csv" 5c https://github.com/firefly-iii/firefly-iii/issues/6337
- **Implication:** Data-ingestion breakage recurs version after version → users churn at upgrade time. The target tool must never depend on user CSV/broker exports; accept only ticker+quantity input at most.

### F24. OpenBB complaints — **미확인**: GitHub search API rate-limited before OpenBB enumeration; no issue titles quoted. (Repo referenced by task; not verified this session.)

---

## D. App stores / Trustpilot (robo-advisors, Treasury tools)

### F25. App-store aggregates verified; 1-star themes UNVERIFIED
- **Source (verified aggregates via iTunes lookup API, 2026-12-26):** Betterment "Invest & Save Money" iOS avg 4.77★, 67,628 ratings, current-version 4.77★/67,628 https://apps.apple.com/us/app/betterment-invest-save-money/id393156562 ; Wealthfront "Save and Invest" avg 4.78★, 17,539 ratings https://apps.apple.com/us/app/wealthfront-save-and-invest/id816020992 . Both marketing copies lead with cash APY (Betterment Cash Reserve 3.75% APY; Wealthfront "EARN UP TO 4.70% APY") and automation/TLH.
- **1-star themes: 미확인.** iTunes customer-review RSS returns an empty feed (Apple discontinued endpoint); Trustpilot returns 403 to bots; web-search rate-limited. Do not cite specific 1-star quotes from these stores without re-fetch.
- **Implication (from verified aggregate + marketing only):** both robo apps now lead with cash yield and self-directed trading in store listings — corroborates F11 (category decay to cash+self-directed). A bond-switch tool's store/landing page should lead with the decision question, not portfolio management breadth.

---

## E. Churn 2022–23: bond funds → T-Bills / money market (concrete triggers)

Covered by F03 (TFDXX replaces BND), F05 (SGOV 83% positive, 4,812 mentions as default cash parking), F06 (VMFXX 4.4% envy), F14 (2022 drawdown numbers BND -12% YTD / TLT -35.5% vs SHY -3% since 2020), F11 (robo→HISA+self-directed). Additional concrete trigger:
- **F26.** r/investingforbeginners (Jan 1 2025) thread "Got 45k in a money market making 3%… what should I" — u/B*****9: "When TLT is yielding 7,5%, a iShares bond product." (yield-chasing framing of long bonds) https://www.reddit.com/r/investingforbeginners/comments/1hr94uy/got_45k_in_a_money_market_making_3_what_should_i/m4wgv30/ via trustmebro TLT page — **미확인 beyond aggregator excerpt** (username masked by aggregator).
- Aggregate fund-flow statistics for 2022–23 bond-fund outflows: **미확인** (web-search rate-limited; not fetched this session).

---

## Summary matrix (churn triggers → design implications for the dot-plot allocation / bond-switch tool)
| # | Trigger (evidence) | Design implication |
|---|---|---|
| 1 | Dot-plot distrust: forecasts not commitments, overoptimistic vs futures (F01, F15) | Show median + dispersion + futures divergence + historical miss rate; verdict = scenario, not prediction |
| 2 | Cash/MMF yield envy (F02, F03, F05, F06, F25) | Always show SGOV/MMF/T-bill lock-in yield as alternative leg; justify any duration kept |
| 3 | ETF≠bond mark-to-market confusion (F04, F14) | Educational layer: duration, constant maturity, no pull-to-par, recovery math before verdict |
| 4 | Tax motives: TLH, wash sale, $3k offset, taxable vs IRA (F06, F07) | Scope tax context or model it; 30-day wash-sale warning when switching bond→SGOV |
| 5 | Hidden fees / benchmark lag (F09, F10) | Publish expense math per leg and DIY-equivalent benchmark |
| 6 | Custody/ACAT friction (F13) | Stay read-only, non-custodial; no brokerage connection asks |
| 7 | Fee/pricing sensitivity small balances (F16) | Free decision page; monetize elsewhere or accept churn |
| 8 | Fintech cash trust (F17) | Name tickers; FDIC/brokerage context; avoid opaque cash wrappers |
| 9 | OSS data-plumbing fragility reputation (F19, F22, F23) | Snapshot-first data, graceful offline, no CSV/broker imports |
| 10 | Project-death fear (F21, Maybe archived, Mint shutdown) | State data freshness/update cadence; pinned snapshots with dates |
| 11 | Corporate actions/cost-basis errors (F18) | Handle splits/dividends/cost basis correctly day one |
| 12 | Sell-timing skepticism "how would you know when" (F14 lesuorac) | Show the trigger rule and its falsifiers; disclaimers + assumption audit (F12) |
| 13 | Complexity churn in finance OSS (F20) | One screen, zero setup; avoid questionnaire gimmicks (F12 pbreit) |
| 14 | Credit/MBS aversion inside AGG (F08) | Treat TLT/IEF/AGG per composition, don't lump as "bonds" |
