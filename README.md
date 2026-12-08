# The Creative Page Studio

Build a desktop-first responsive creative business operating system, working title "ATARA Studio" (provisional, not trademark-cleared). Product vision: from inspiration to launch, initially for Etsy digital product and POD creators. Build only Phase 1 functional creative planning MVP now, not a landing page. Future roadmap: Discover research with dated sources, AI Trend Scout and Creative Director, Design Studio with image providers and production QA, products/listing studio, Etsy draft integration, calendar, analytics. Do not fake those features; label future modules as planned or omit. Use modern editorial design: deep forest #263D38 sidebar and actions, warm ivory #F8F6F1 workspace, sage #A7B5A0, dusty blue #A8BAC7, terracotta #C69B88, charcoal #303632, Cormorant Garamond or similar editorial heading and DM Sans or Inter body, spacious clean visual hierarchy, image-first gallery, subtle borders, accessible contrast, responsive sidebar, no generic gradients. 
MVP: overview dashboard with actual record counts, recent projects and priorities; brand switcher and editable brand profiles (The Creative Page by LA digital and TCP Off the Page POD as optional sample onboarding data); quick capture for ideas, notes and URLs; Idea Bank with working create/edit/archive, search, filters, tags, niche, target audience, product types, source URL, research notes, season, priority, status and target launch date; convert idea to collection without duplication and retain provenance; Collections gallery and detail pages with editable creative brief, moodboard/reference uploads or links, color swatches with hex editing/copy, fonts, motifs, phrase bank, prompts, planned deliverables and tasks; Kanban pipeline with working status changes (captured, research, planning, design, QA, listing prep, published, archived); Asset Library with upload and preview, metadata, tags, collection/brand associations, Canva/Drive links, search/filter; brand settings. Include accessible forms, empty/loading/error states, mobile adaptations. Every visible action must work or be clearly labeled unavailable. Use actual persistent database and authenticated user-scoped records if supported by Lovable Cloud/Supabase; implement migrations, foreign keys, owner/workspace memberships and RLS policies, private storage and signed links. If backend approval required, pause for user; do not quietly substitute mock persistence for a real backend. If preview-only, clearly mark it. No external API subscriptions, public deployment, or Etsy publishing. Keep secrets server-side. Separate organization, brand, idea, collection, brief, tasks, assets, designs, products, and listings conceptually; implement only needed MVP tables, use association tables as appropriate, allow future cross-brand asset sharing with authorization. Preserve original files and sources. Seed optional clearly marked examples (no live shop data): Pet Portrait Social, Home Barista Lab, Mahjong Social Club. For Pet Portrait Social sample use French blue #718DA5, coral #C77968, moss #69775F, buttercream #F2D690, ivory #F8F3E9, charcoal #34373A; vintage European art studio watercolor, pet portraits and printable party kit. For Home Barista Lab sample use espresso #49362E, cream #F3E8D7, dusty blue #7692A5, terracotta #B86F59, olive #73745B, brass #B18A51; coffee journal and tasting party kit. Use simple sample visual placeholders, no paid image generation required. Provide optional sample data only after onboarding, never fabricate actual sales. Document architecture, MVP scope, future agent roles (Studio Assistant coordinator, Trend Scout, Creative Director, Design Specialist, Listing Strategist, Asset Librarian, Business Analyst), proposed integrations (OpenAI, n8n, Canva, Google Drive, Cloudinary, fal.ai, Etsy API, eRank/ProfitTree subject to API availability, Printify, GitHub), testing and limitations in repo docs. Prioritize working capture -> collection -> brief -> asset -> status flow and maintainable code. Run available build/type checks and report actual results, unimplemented items and required approvals. Keep app unpublished.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/787b49f4-1c4a-458b-a52b-7f810117a570).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
