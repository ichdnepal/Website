# ICHD website: search (SEO) plan

Prepared 13 December 2026. This file is in the `content` folder, so it is not published on the website.

No search volumes, rankings or backlink counts appear here: the site is new, and those figures need Google Search Console data (after a few weeks) or paid tools. Nothing below should be published unless it is true for ICHD.

---

## 1. Done on the website

| What | Where | How to check |
|---|---|---|
| Secure address with redirects (`www` and `http` both go to `https://ichdnepal.org`) | Hosting | Open `http://www.ichdnepal.org`: it should land on `https://ichdnepal.org/` |
| New home page title: "Institute for Climate, Health and Development (ICHD) \| Nepal" | Home | The browser tab, or Google once re-indexed |
| New home page description (160 characters) | Home | Search Console, URL inspection |
| A page for each focus area, each with its own title, description, breadcrumb and SDGs | `/climate-and-health`, `/health-emergencies`, `/disaster-and-climate-resilience` | Open each address |
| Links to the focus-area pages from the menu, the home page cards and details panels, the footer and the not-found page | All pages | Click through |
| Structured data: organisation, website, each page and its breadcrumb | All pages | Google's Rich Results Test |
| Sitemap with all four pages | `https://ichdnepal.org/sitemap.xml` | Open the address |
| Lighter cover photo on phones (100 KB instead of 283 KB) | Home | PageSpeed Insights, mobile |
| Menu labels no longer marked as headings; clearer "Read more" links; `og:locale` | All pages | — |

---

## 2. Steps only you can take

### Google Search Console (most important, about 20 minutes)

**Done on 13 December 2026.** `ichdnepal.org` is verified as a Domain property in the ICHD Nepal Google account (ichdnepal@gmail.com). The sitemap was submitted and read (4 pages found), and indexing was requested for all four pages. Verification depends on the `google-site-verification=…` TXT record in Cloudflare: **don't delete it.** Still worth doing: step 8 (add a second owner).

1. Go to search.google.com/search-console and sign in with the Google account ICHD will keep long term (for example ichdnepal@gmail.com).
2. Choose **Add property → Domain**, and type `ichdnepal.org`.
3. Google shows a TXT record starting `google-site-verification=`. Copy it.
4. In Cloudflare, open the `ichdnepal.org` zone → **DNS → Add record**: Type `TXT`, Name `@`, Content the copied text. Save.
5. Back in Search Console, click **Verify**. If it fails, wait 10 minutes and try again.
6. Open **Sitemaps**, enter `sitemap.xml` and submit.
7. Open **URL inspection**, paste each of the four addresses, and click **Request indexing**:
   - `https://ichdnepal.org/`
   - `https://ichdnepal.org/climate-and-health`
   - `https://ichdnepal.org/health-emergencies`
   - `https://ichdnepal.org/disaster-and-climate-resilience`
8. Add other trustees as users (**Settings → Users and permissions**) so access doesn't depend on one person.

### Bing Webmaster Tools (5 minutes)

**Done on 13 December 2026.** Signed in to Bing Webmaster Tools with the ICHD Nepal Google account and imported `https://ichdnepal.org/` from Search Console. The sitemap was submitted, and all four pages were sent through URL Submission. Bing was given read-only access to Search Console; this can be removed at any time in the Google Account under **Security → Your connections to third-party apps & services**, but Bing then stops refreshing the site's verification. Bing also feeds DuckDuckGo and Yahoo.

### Social profiles

Create an ICHD Facebook page and a LinkedIn organisation page using the same name, logo and description as the website. **Facebook done:** https://www.facebook.com/ichdnepal/ is linked from the contact section and footer, and listed in `sameAs` (13 December 2026). LinkedIn is still to do. Send the addresses to whoever maintains the site: they go in the website's links and in the structured data (`sameAs`), which helps Google connect the profiles to ICHD.

### Links from other websites

Links from trusted sites are one of Google's strongest signals. Realistic sources, only where true:

- Social Welfare Council or other registration listings that show a website
- Partners, universities and networks ICHD actually works with
- Conference, workshop or training pages where ICHD staff speak or co-organise
- Professional profiles of trustees and staff (LinkedIn, university pages) linking to ichdnepal.org

Avoid paid links and link directories: they can harm rankings.

### Google Analytics (optional, later)

Search Console already shows searches, clicks and pages. Add Google Analytics only if you need visitor numbers beyond search, and add a cookie notice at the same time.

### Google Business Profile (only with a real address)

Needs a street address that Google can verify by post or video. Skip until ICHD has an office address it is happy to show.

---

## 3. Which page targets which searches

One page per topic, so pages don't compete with each other. Search volumes are not measured yet; check them in Search Console after 4–8 weeks (**Performance → Queries**) and adjust.

| Page | Main search terms | Related terms |
|---|---|---|
| Home `/` | Institute for Climate, Health and Development; ICHD Nepal; ICHD | climate health development Nepal; climate and health organisation Nepal |
| `/climate-and-health` | climate and health Nepal; climate change and health Nepal | climate-sensitive diseases Nepal; climate and health vulnerability assessment; health adaptation planning; climate-resilient health facilities; environmental health Nepal |
| `/health-emergencies` | health emergency preparedness Nepal; emergency care Nepal | prehospital care Nepal; emergency medical services Nepal; health emergency operations centre; simulation exercises; continuity of essential health services |
| `/disaster-and-climate-resilience` | disaster risk reduction Nepal; climate resilient development Nepal | early warning and anticipatory action Nepal; locally led adaptation Nepal; community-based disaster risk reduction; risk-informed local development planning |

Terms ChatGPT suggested that the site doesn't cover yet (global health research, health systems strengthening, planetary health South Asia) should only be targeted once ICHD has real work or publications on them.

---

## 4. Six-month content plan

Two pieces a month is realistic for a new organisation. Each piece should be written or reviewed by an ICHD expert, cite its sources (for example IPCC, WHO, Nepal's Ministry of Health and Population, NDRRMA, peer-reviewed papers), and link to the matching focus-area page. Quality matters more than quantity: one well-sourced explainer beats five thin posts.

When the first piece is ready, the site needs a simple "Insights" section (a list page plus one page per article). Ask for it then; don't publish an empty section.

| Month | Title (draft) | Main search term | Reader wants to… | Outline | Links to |
|---|---|---|---|---|---|
| 1 | How climate change affects health in Nepal: an overview | climate change and health Nepal | understand | Main pathways (heat, floods and landslides, vector-borne and water-borne disease, air quality, food and nutrition, mental health); who is most at risk; what health systems can do; sources | Climate and Health |
| 1 | Why health emergency preparedness matters in Nepal | health emergency preparedness Nepal | understand | Hazards that strain health services; what preparedness means (plans, coordination, workforce, supplies, exercises); role of local government; sources | Health Emergencies |
| 2 | What is a climate and health vulnerability assessment? | climate and health vulnerability assessment | learn a method | Purpose; main steps; data needed; who takes part; how results feed health adaptation planning | Climate and Health |
| 2 | Disaster risk reduction under Nepal's federal system | disaster risk reduction Nepal local government | understand | Roles of federal, provincial and local governments; what local governments are responsible for; where support helps; sources | Disaster and Climate Resilience |
| 3 | Climate-resilient health facilities: what they are and why they matter | climate-resilient health facilities | understand | Definition; risks to facilities (power, water, access, damage); resilience and environmental sustainability measures; sources | Climate and Health |
| 3 | Prehospital and emergency care: the first link in the chain | prehospital care Nepal | understand | Community first response; ambulance and referral systems; the emergency care workforce; common gaps; sources | Health Emergencies |
| 4 | Early warning and anticipatory action explained | early warning anticipatory action Nepal | learn | Difference between early warning and anticipatory action; triggers and pre-agreed actions; the health angle; sources | Disaster and Climate Resilience |
| 4 | Heat and health: protecting people during hot weather | heat and health Nepal | act | Who is at risk; warning signs; what health services and communities can do; sources | Climate and Health |
| 5 | Why run a health emergency simulation exercise? | health emergency simulation exercise | learn a method | Types of exercise (tabletop, functional, full-scale); planning; evaluation and follow-up | Health Emergencies |
| 5 | Locally led adaptation: principles and practice | locally led adaptation Nepal | understand | Core principles; how it differs from top-down approaches; inclusion of marginalised groups; sources | Disaster and Climate Resilience |
| 6 | Water, sanitation and hygiene in a changing climate | climate-resilient WASH | understand | How climate affects water and sanitation; links to disease; resilient approaches; sources | Climate and Health |
| 6 | Keeping essential health services running during disasters | continuity of essential health services | act | What continuity planning covers; priorities; lessons from past emergencies, with sources | Health Emergencies |

Publish real ICHD work as it happens (reports, trainings, events, partnerships), with permission from everyone named or shown. These pages build credibility faster than general articles.

---

## 5. Later, when there is content for them

- **Publications page:** add when the first report, brief or paper is ready, with each item as its own page or PDF and a short summary.
- **Team and governance page:** the Our people page is ready but unpublished; publishing it adds credibility with donors and partners.
- **Nepali version:** for government and community readers. Needs proper translation and language tags.
- **Self-hosted fonts:** a small speed gain; worth doing when the design is settled.

---

## 6. What to check each month (Search Console)

- **Performance:** which searches show ICHD pages, clicks and average position. Look for searches that match a focus area but land on the home page.
- **Pages (indexing):** all four pages should be "Indexed". Fix anything listed under "Why pages aren't indexed".
- **Core Web Vitals and HTTPS:** should stay "Good".
- **Links:** which sites link to ICHD; thank partners who do.
