# Testing and limitations

## Checks

- Unit tests: `bunx vitest run` (`src/test/studio.test.ts` covers hex normalization, list parsing, link safety, file names, archive stamping and idea filters; `src/test/app-routing.test.tsx` covers route matching).
- Types: the platform typecheck after each change.
- Browser: Playwright against the dev server for the capture -> collection -> brief -> asset -> status flow.

## Known limitations

- One workspace per person in the interface. The data model supports several, and members with owner or editor roles, but there is no workspace switcher or invitation screen yet.
- Lists load all records of a workspace and filter in the browser; very large workspaces (over 1,000 rows per list) would need paging.
- Previews exist for images only. Other files show their type and open through a signed link.
- Deleting an asset removes the stored file. Detaching an asset from a collection keeps it in the library.
- Sample data uses color placeholders, not images, and contains no sales or shop figures.
- No AI, research, design generation, listing or Etsy features exist. No external API subscriptions are used.
- The app is unpublished.
