# T22 STATUS: done (all checks pass; open items listed at the end)

- Branch: `worktree-agent-ab8443e50aaa9f13f`
- Worktree: `/Users/parash/.claude/worktrees/agent-ab8443e50aaa9f13f`
- Commit message: "sectors: dedicated sector pages from the profile, animated quotes, skyline band"
- Screenshots: `.firstmate/reports/t22-shots/` (1440 and 390: quote mid-animation and settled, skyline at the bottom, transition frame, energy/healthcare/international top and mid, mobile sector page, reduced motion, no JS).
- Generator (source of the 8 pages, committed for re-runs): `.firstmate/reports/t22-gen/gen.mjs` + `data.mjs` (`node gen.mjs <repo> <out-dir>`).

## What was built
- **8 real pages** `sectors/<slug>.html` (international-representation, energy-hydropower, engineering-construction, manufacturing-distilleries, consumer-distribution, trading-lifestyle, healthcare, automobile), registered in `vite.config.js` (`build.rollupOptions.input`, paths via `fileURLToPath`; `base: './'` kept). `dist/sectors/*.html` is built; Vite rewrites script/css to `../assets/...`. `vite preview` serves both `/sectors/x.html` and `/sectors/x`. Links use the `.html` form.
- **Caveat (as advised):** `/img/...`, `/sectors/...`, `/#about` etc. stay root-absolute, so the site works only at a domain root (as before). Not converted to relative.
- **Shared shell, no home JS:** `src/sector-page.js` (fonts, tokens, base, layout, nav, motion, fx, ambient css for cursor and footer sweep, `menu.js`, `smooth.js` (Lenis), `nav.js`, `cursor.js`, new `sector-motion.js`, `transition.js`). It never imports `main.js`; it sets `window.__wrg = true`; no intro/sessionStorage. Sector pages load about 60 KB gz of JS. Nav links are `/#about` etc., logo goes to `/`.
- **Each page:** hero (sector name, group companies, lede, large photo with clip-wipe), "What we do" (PDF prose rewritten, typos fixed, scroll-lit words), key facts with animated counters (decimals handled, width reserved so no CLS), company cards, image gallery or aside images from the PDF, prev/next pager with thumbnails, "Back to all sectors" to `/#sectors`. Unique title and description, one h1, alt on every image. No sitemap exists, so none edited.
- **Motion:** masked line reveals, image clip-wipes plus slow parallax, counters, card stagger; all off under reduced motion and visible without JS (checked).
- **Transition:** `transition.js`: ivory wipe with a gold edge rises over the page (450ms), then navigates; the sector page starts covered and lifts by CSS alone. Skipped for modifier clicks, `target`, download, reduced motion. `pageshow` with `persisted` removes the wipe (Back from a sector shows no stuck wipe; tested, lands on `/#sectors` with scrollY = section top minus 72).
- **Home `#sectors`:**
  - The 8 cards are real `<a href>` (no-JS and reduced motion show the plain list of links). In the ring only the front card keeps its `href` (others lose it while in the ring, so they are not tab stops or tiny overlapped targets for Lighthouse target-size); a click on a side card turns the ring (as before), a click or Enter on the front card navigates.
  - Drag threshold 6px; the click that ends a drag is `preventDefault`ed. Verified with mouse drag (no navigation), mouse click, keyboard Tab + Enter, and touch tap.
  - Cursor label "Open" on the front card ("Go" on neighbours).
  - `.ring-detail` replaced by `.ring-quote` (fixed height, `aria-live="off"`; a separate sr-only polite region announces only user-driven sector changes, silent during mobile auto-turn). It shows one line per step: a verbatim profile line or a printed figure, "From the WRG Group Profile", and "Explore the sector →". Lines cycle every 7s, paused on hover/focus, off-screen and hidden tab. Animation: old text fades up and out, words rise through a line mask with stagger, a gold rule draws.
  - Quote lines are all verified verbatim against `.firstmate/context/profile.txt` (scripted substring check, 14/14 OK); no dates, no people.
- **Skyline band:** `.sectors-sky` (the values-bg avif/webp in `<picture>`, width/height set, lazy, aria-hidden) at the bottom of `.sectors-section`, sibling of `.sectors-runway`. Under JS it is `position: sticky; bottom: 0` so it stays behind the quote through the whole pinned phase (a plain absolute band at the section bottom would only appear on the last card). Opacity .34, multiply, top and bottom edges fade by mask, GSAP scrub parallax (translateY only). Under no-JS/reduced it is a static absolute band.

## Checks
- Console errors / 404s: none on all 9 pages at 1440, 1024, 390 (home has 2 pre-existing empty-src images, untouched).
- Overflow: none on 9 pages at 1440, 1024, 390.
- Contrast pixel-sample (quote text on the skyline, all 8 sectors, text hidden and background sampled over each text box, worst pixel): quote and name about 14:1, source line 14.3:1, "03 / 08" label 7.3:1 (after adding a vertical ivory veil and darkening those two). Before the fix it was 3.4 and 4.1, so the veil was needed.
- Lighthouse 13 (local, loaded machine):
  - Home desktop: perf 96-98 (base commit 98), a11y 100, seo 100.
  - Home mobile: perf 76-78 on this machine; the unmodified base commit measures 76-78 on the same machine and run (TBT about 1 s from the existing page). The brief's "~0.96 mobile" is not reproducible here; mine is equal to base. a11y 100.
  - Sector page desktop (energy): perf 100, a11y 100, seo 100, CLS 0, LCP 0.3s.
  - Sector page mobile (healthcare): perf 97, a11y 100, seo 100, CLS 0.
- CLS with a layout-shift observer while scrolling through all 8 sectors and 2 quote cycles: 0.002 desktop, 0 mobile.
- Back button, option links by mouse, keyboard and touch: all work (see above).

## Open items / decisions for the captain
1. **PDF "Some clients serviced" logos (Huawei, ZTE, PowerChina, Harbin Electric, Huaxin Cement, KEC, Andritz Hydro, CISPDR)** are NOT used (they are clients, not partners; crew.md still has the logos question open). METTA's own logo is used. Partner logos used only where the PDF places them for distributed brands: Comen, Jinshan, SWS, MinFound, Gient (healthcare), Kaili (automobile), WRG Medtech (own).
2. **Left out on purpose (stale-prone or unconfirmed):** all dates and commissioning claims (Solu 2021/NEPSE 2022, Mai Beni Sept 2021, Middle Mewa "80% as of December 2025 / mid-2026", SPH July 2024, Carnival "May 2025"), the "self-constructed 4km line to Tingla" (web facts contradict it), revenue and turnover (NPR 7 billion, NPR 3 billion "last year"), "last 5 years" on the USD 600M, Winona ("final phase of signing"). Middle Mewa is "being developed".
3. **Superlatives kept as the PDF states them** (unverifiable on the web per web-facts.md): "the world's largest medical waste management company" (Gient) and "the most influential brand enterprise in China's special purpose vehicle industry" (Kaili), "one of the largest" (Highland). Captain may want to soften.
4. Brand spelling: PDF text says "Gorkhas & Guns Whiskey" but the bottle label in the PDF reads "Gurkhas & Guns"; the page uses the bottle spelling. "United Liqors" corrected to "United Liquors".
5. Spirits and tobacco are plain text only (no images, no figures): Moutai and heated-cigarette lines sit in the Trading page and the Spirits International card; Manufacturing lists brand names as chips.
6. Trading & Lifestyle has no stats row (the PDF has no figures for it); Automobile has a text stat ("Exclusive") and one counted stat.
7. Image quality: PDF photos are 275 to 1000 px wide. Gallery rows are justified to equal height (about 0.5x to 1.35x scale); two small images (eng-2 at 275 px, health photos) are shown at or below native width in the aside. Truck banners were cropped 30 px at the bottom to remove the Chinese watermark strip.
8. Shared files touched outside the brief list: none beyond `index.html` (#sectors block only), `src/js/sectors.js`, `src/styles/sectors.css`, `vite.config.js`. `ambient.css`/`ambient.js`/`main.js`/`main.css` are unchanged (the sector pages import `ambient.css` read-only for the cursor and footer sweep), so no merge risk with T21's `#contact`.
9. No background processes left (preview server on 5179 stopped).

## Facts table (every statement on the new pages, with PDF page)
| Sector | Statement | PDF page |
|---|---|---|
| International Representation | With a legacy of four decades in delivering local representation and logistics services, METTA Services Private Limited is a cornerstone of the White Rock Group. It was founded specifically to assist foreign companies in navigating the Nepalese market, and it excels at identifying, promoting, securing and managing diverse business opportunities. | 6 |
| International Representation | Its experience spans infrastructure, energy and hydropower, water supply, irrigation, roads, aviation, telecommunication, agriculture and financial services. From supplies and construction to consulting services and investments, the focus is on the infrastructure and development sectors. | 6 |
| International Representation | METTA aligns its services with national priorities, regulatory frameworks and international best practices, so that every project supports and adheres to both local and global standards. | 6 |
| International Representation | Stat: USD 600 M of business secured for foreign principals | 6 |
| International Representation | Stat: 4 decades of local representation and logistics | 6 |
| International Representation | Stat: 9 development sectors served | 6 |
| International Representation | Card METTA Services Pvt. Ltd.: Founded to help foreign companies navigate the Nepalese market. Services run from supplies and construction to consulting services and investments. [Infrastructure; Energy and hydropower; Water supply; Irrigation; Roads; Aviation; Telecommunication; Agriculture; Financial services] | 6 |
| Energy & Hydropower | White Rock Group is one of the major promoters of Upper Solu Hydro-Electric Company (USHEC), which operates the 23.5 MW Solu hydropower plant. USHEC is listed on the Nepal Stock Exchange (NEPSE). | 7 |
| Energy & Hydropower | The group is also an investor in Samling Power Company Limited (SPC), which owns and operates the Mai Beni hydropower plant, with an installed capacity of 9.51 MW. SPC is listed on NEPSE as well. | 7 |
| Energy & Hydropower | Through Mewa Developers, the group has extended its presence in the sector with an investment in the Middle Mewa project, which has an installed capacity of 73.5 MW and is being developed. | 7 |
| Energy & Hydropower | Stat: 23.5 MW Solu hydropower plant, operated by USHEC | 7 |
| Energy & Hydropower | Stat: 9.51 MW Mai Beni hydropower plant, owned and operated by SPC | 7 |
| Energy & Hydropower | Stat: 73.5 MW Middle Mewa project, in development | 7 |
| Energy & Hydropower | Stat: 3 hydropower companies in the portfolio | 7 |
| Energy & Hydropower | Card Upper Solu Hydro-Electric Company: The group is one of its major promoters. USHEC operates the 23.5 MW Solu hydropower plant. | 7 |
| Energy & Hydropower | Card Samling Power Company: The group is an investor. SPC owns and operates the Mai Beni hydropower plant, with an installed capacity of 9.51 MW. | 7 |
| Energy & Hydropower | Card Mewa Developers: The group’s investment vehicle for the Middle Mewa project, with an installed capacity of 73.5 MW. | 7 |
| Engineering & Construction | ICCL was restructured into a Class A civil contractor by acquiring a EUR 25 million fleet of construction equipment, used on the Middle Marsyangdi Hydroelectric Project, from the German contractor Dywidag International. It also formed a joint venture with a German construction-management firm that specialises in hydropower projects, including dams and tunnels. | 8 |
| Engineering & Construction | The aim was to establish ICCL as a world-class Nepalese construction company able to handle complex hydropower and infrastructure projects. It focuses on challenging civil engineering and tunnelling work, and owns specialised equipment for it. Its growth is backed by over three decades of local experience and strong international expertise from its German partners. | 8 |
| Engineering & Construction | IEM, established in 2010, specialises in turnkey electromechanical equipment packages: tunnel lining gates, hydraulic steel structures and water turbines of many types and sizes, with comprehensive design solutions. It is equipped to handle all electromechanical requirements across infrastructure projects, and it also provides turnkey services to foreign collaborators. | 8 |
| Engineering & Construction | Stat: EUR 25 M construction equipment fleet acquired by ICCL | 8 |
| Engineering & Construction | Stat: 3 + decades of local experience behind ICCL | 8 |
| Engineering & Construction | Stat: 2010 the year IEM was established | 8 |
| Engineering & Construction | Card ICCL: Focused on challenging civil engineering and tunnelling work, with specialised equipment of its own. [Hydropower and dam construction; Housing; Roads, bridges and water supply; Concrete precast products; Project development under EPC and PPP models] | 8 |
| Engineering & Construction | Card IEM: Manufacture, export, import, sales, distribution, installation and maintenance of turnkey electromechanical equipment, with design solutions. [Tunnel lining gates; Hydraulic steel structures; Water turbines] | 8 |
| Manufacturing & Distilleries | The group co-owns one of the largest alcoholic beverage manufacturers in Nepal, collectively known as Highland. Its subsidiaries are Highland Distillery Pvt. Ltd., Prime International Pvt. Ltd., United Liquors Pvt. Ltd., Highland Beverages Pvt. Ltd. and Avanish Distillery Pvt. Ltd. | 9 |
| Manufacturing & Distilleries | Highland Distillery is a prominent player in Nepal’s alcoholic beverage industry. It operates three strategically located distilleries: in Kathmandu, in Narayangadh, which serves the southern market, and in Abukhareni, which serves the western market. | 9 |
| Manufacturing & Distilleries | These facilities produce some of Nepal’s most popular brands, including Highlander Vodka, Gurkhas & Guns Whiskey, Bandipur Whiskey, Virgin Whiskey, Emperor Whiskey, Red & Black Whiskey and Yeti Vodka. | 9 |
| Manufacturing & Distilleries | Stat: 3 distilleries: Kathmandu, Narayangadh and Abukhareni | 9 |
| Manufacturing & Distilleries | Stat: 5 subsidiaries under the Highland name | 9 |
| Manufacturing & Distilleries | Card Highland: The collective name for the group’s co-owned beverage businesses. [Highland Distillery Pvt. Ltd.; Prime International Pvt. Ltd.; United Liquors Pvt. Ltd.; Highland Beverages Pvt. Ltd.; Avanish Distillery Pvt. Ltd.] | 9 |
| Manufacturing & Distilleries | Card Highland Distillery: Plants in Kathmandu, in Narayangadh (serving the southern market) and in Abukhareni (serving the western market). [Highlander Vodka; Gurkhas & Guns Whiskey; Bandipur Whiskey; Virgin Whiskey; Emperor Whiskey; Red & Black Whiskey; Yeti Vodka] | 9 |
| Consumer Distribution | Prime International markets and distributes a diverse range of consumer products across Nepal. Its distribution network reaches customers in every corner of the country, and its portfolio includes confectionery, liquor, beer and detergents, with more being added. | 10 |
| Consumer Distribution | Its success is driven by a dynamic, highly motivated sales force of experienced professionals. Prime International builds long-lasting relationships with its partners and customers, providing quality products and keeping a robust presence in the Nepalese market. | 10 |
| Consumer Distribution | The group owns and operates Kilometer, a fashion brand that has become a household name in Nepal, known for innovation and style. Kilometer is one of the top-selling brands on Daraz, the leading online retail platform owned by Alibaba Group, and sells through over 60 retail partners across Nepal. | 11 |
| Consumer Distribution | WRG holds the exclusive distribution rights in Nepal for Tonymoly, and for Kundal and Nacific, brands of The Skinfactory Co., Ltd., from South Korea, covering skincare, body care, hair care and personal wellness. The brands are in 35+ retail outlets across Nepal, including major chains and beauty stores, and Tonymoly ranks among the top-selling Korean skincare brands on Daraz Nepal. | 12 |
| Consumer Distribution | Stat: 60 + retail partners across Nepal for Kilometer | 11 |
| Consumer Distribution | Stat: 35 + retail outlets for the Korean beauty brands | 12 |
| Consumer Distribution | Stat: 3 Korean beauty brands with exclusive rights: Tonymoly, Kundal, Nacific | 12 |
| Consumer Distribution | Card Prime International: Marketing and distribution of consumer products through a network that reaches every corner of Nepal. [Confectionery; Liquor; Beer; Detergents] | 10 |
| Consumer Distribution | Card Kilometer: A household name in Nepal’s fashion industry, among the top-selling brands on Daraz and sold through over 60 retail partners. | 11 |
| Consumer Distribution | Card Korean beauty brands: Tonymoly, and Kundal and Nacific from The Skinfactory Co., Ltd., in skincare, body care, hair care and personal wellness. [Tonymoly; Kundal; Nacific] | 12 |
| Trading & Lifestyle | WRG is a key importer of luxury lifestyle products, specialising in premium goods that enhance modern living. It has established strategic partnerships with renowned manufacturers to offer top-tier products. | 11 |
| Trading & Lifestyle | WRG has collaborated with Steel-land, a prestigious Chinese furniture manufacturer, to support and execute high-end real estate projects. It also imports an exclusive range of luxury lighting and decorative items for discerning customers and developers. | 11 |
| Trading & Lifestyle | Spirits International Pvt. Ltd. is WRG’s trading arm. It is collaborating with Guizhou Qianzui Liquor (Group) Co., Ltd., a Chinese Moutai company, to introduce Moutai liquor to the Nepalese market, and it has an association for the exclusive distribution in Nepal of heated cigarette products from China Tobacco’s heated cigarettes division. Both parties intend to establish a production unit in Nepal once the market volume justifies the investment. | 10, 12 |
| Trading & Lifestyle | Card Steel-land: A prestigious Chinese furniture manufacturer. WRG collaborates with it to support and execute high-end real estate projects. | 11 |
| Trading & Lifestyle | Card Lighting and decor: An exclusive range of luxury lighting and decorative items for discerning customers and developers. | 11 |
| Trading & Lifestyle | Card Spirits International: Collaborates with Guizhou Qianzui Liquor (Group) Co., Ltd. on Moutai liquor, and holds an association for exclusive distribution of China Tobacco’s heated cigarette products in Nepal. | 10, 12 |
| Healthcare | WRG Medtech Solutions Pvt. Ltd., established in 2024, is the healthcare technology arm of the WRG Group. It is committed to strengthening Nepal’s healthcare system through reliable, high-quality and future-ready medical solutions that improve clinical outcomes, operational efficiency and patient safety in public and private institutions. | 14 |
| Healthcare | It is an authorised distributor of Comen, Jinshan, SWS, MinFound and Gient: internationally compliant, clinically proven equipment, supported by local expertise and after-sales service. | 14 |
| Healthcare | WRG Medtech provides end-to-end solutions across key hospital departments: operation theatres, patient monitoring and critical care, neonatal monitoring, endoscopy, and radiology and imaging. Beyond equipment supply, it emphasises solution design, installation, commissioning, training and long-term technical support. | 15 |
| Healthcare | In line with Nepal’s growing focus on environmental compliance and hospital safety, it has partnered with Gient, the world’s largest medical waste management company, to introduce industry-leading medical waste treatment technologies: advanced, environmentally responsible solutions for infectious and hazardous healthcare waste. | 15 |
| Healthcare | Stat: 5 globally recognised brands distributed: Comen, Jinshan, SWS, MinFound and Gient | 14 |
| Healthcare | Stat: 5 hospital areas covered: theatres, monitoring, neonatal, endoscopy and imaging | 15 |
| Healthcare | Card WRG Medtech Solutions: End-to-end solutions across operation theatres, patient monitoring and critical care, neonatal monitoring, endoscopy, and radiology and imaging. | 14, 15 |
| Healthcare | Card Gient: The world’s largest medical waste management company. With WRG Medtech it brings advanced treatment technology for infectious and hazardous healthcare waste to Nepal. | 15 |
| Healthcare | Card Shanghai Pharmaceuticals: WRG and Shanghai Pharmaceuticals (SPH) join forces to introduce high-quality Chinese medical equipment, services and medications into Nepal. | 13 |
| Automobile | Kaili Automobile Group is the most influential brand enterprise in China’s special purpose vehicle industry. It focuses on research and development, manufacturing and sales of special purpose vehicles, environmental technology applications and services, import and export trade, intelligent parts sales, financial services, used special purpose vehicles, asset management and industrial chain investment. | 16 |
| Automobile | WRG has partnered with Kaili Group Hubei and is the exclusive distributor of its specialised new-energy utility vehicles in Nepal. The range brings municipal solutions: fire emergency response vehicles, environmental sanitation trucks, road maintenance equipment and other essential utility vehicles. | 16 |
| Automobile | Together, the aim is to support Nepal’s urban infrastructure development and contribute to a cleaner, safer and more sustainable future. | 16 |
| Automobile | Stat: Exclusive distributor in Nepal of Kaili Group Hubei’s new-energy utility vehicles | 16 |
| Automobile | Stat: 3 municipal vehicle types named: fire emergency, sanitation and road maintenance | 16 |
| Automobile | Card Kaili Automobile Group: Research and development, manufacturing and sales of special purpose vehicles, with new-energy utility vehicles for cities. [Fire emergency response vehicles; Environmental sanitation trucks; Road maintenance equipment] | 16 |

## Home quote lines (verbatim, with PDF page)
See the `QUOTES` array in `src/js/sectors.js` (each entry carries `pg`); figures: USD 600M (p6), 73.5 MW (p7), EUR 25M (p8), 3 distilleries (p9), 60+ retail partners (p11), 5 brands (p14), Exclusive Kaili distributor (p16).
