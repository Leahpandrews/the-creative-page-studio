# Roadmap, agent roles and proposed integrations

Nothing in this file is built. In the app, future modules appear only on the "Planned modules" page, labeled "Planned".

## Future modules

1. Discover — niche and trend research; every finding stored with its source and the date it was retrieved.
2. AI Trend Scout and Creative Director — suggestions into the Idea Bank and draft briefs for review.
3. Design Studio — image generation through providers, with production QA (size, DPI, transparency, bleed).
4. Products and Listing Studio — product records and listing copy derived from collections.
5. Etsy draft integration — drafts only; a person publishes.
6. Calendar — launch dates and tasks by season.
7. Analytics — from real connected shop data only.

## Agent roles

| Role | Responsibility |
| --- | --- |
| Studio Assistant | Coordinator: routes requests to the specialists and reports back |
| Trend Scout | Finds opportunities with dated sources |
| Creative Director | Turns an idea into a brief, palette and motif direction |
| Design Specialist | Produces and checks design files against production specs |
| Listing Strategist | Titles, tags, descriptions and pricing suggestions |
| Asset Librarian | Tags, de-duplicates and files assets |
| Business Analyst | Reads real shop performance and recommends priorities |

Agents should write through the same tables and policies as people, as workspace members with their own role, and every generated record should be marked as generated and editable.

## Proposed integrations

| Service | Use | Note |
| --- | --- | --- |
| OpenAI (or the Lovable AI Gateway) | Agent reasoning and copy | Keys stay server-side |
| n8n | Scheduled and multi-step automations | |
| Canva | Design links and exports | Links are already stored today |
| Google Drive | Source file links and sync | Links are already stored today |
| Cloudinary | Image transforms and delivery | |
| fal.ai | Image generation | Paid; needs approval |
| Etsy API | Draft listings, shop data | Requires an approved Etsy app |
| eRank / ProfitTree | Keyword and profit data | Subject to API availability |
| Printify | POD products and mockups | |
| GitHub | Code sync | |
