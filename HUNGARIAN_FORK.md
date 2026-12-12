# Hungarian fork of Documenso

Changes this fork carries on top of upstream `documenso/documenso` (base: v2.23.0).

## Changes

1. **Hungarian translations**: `packages/lib/translations/hu/web.po`, the `hu` locale in
   `packages/lib/constants/locales.ts` and `i18n.ts`, and the email preview playground.
2. **Image build**: `.github/workflows/build-hu-image.yml` publishes
   `ghcr.io/bbeni11/documenso-hu` (`latest` and the commit SHA) on pushes to
   `add-hungarian-translations` or `main`, or when run manually.
3. **Recipient pages use the document language**: `/sign/:token` and `/d/:token` are
   rendered in the document's (or template's) language instead of the browser's. The
   visitor's own language cookie is left unchanged.
   - `apps/remix/app/utils/request-language.server.ts` (new)
   - `apps/remix/app/entry.server.tsx` and `apps/remix/app/root.tsx` call it

## Updating to a newer upstream release

Remotes: `origin` is upstream, `fork` is this repository.

```sh
git fetch origin --tags
git switch add-hungarian-translations
git merge vX.Y.Z
```

After merging:

- **Conflicts** are most likely in `root.tsx`, `entry.server.tsx` and `locales.ts`. Keep
  both language choices going through `getRequestLanguage`. If upstream starts using the
  document language itself, drop change 3.
- **New strings**: run `npm run translate:extract`, then fill the empty `msgstr` entries
  in `hu/web.po`. Untranslated strings are not shown in Hungarian.
- **Push** with `git push fork add-hungarian-translations` and wait for the
  "Build Hungarian image" workflow. It also type-checks the code.
- **Deploy**: back up the database first (new releases run migrations on start), then
  `docker compose pull && docker compose up -d`.
- **Check** that a signing link for a Hungarian document is Hungarian in a browser set to
  English.

To roll back, set the image tag to the previous commit SHA. If the release ran database
migrations, restore the database backup too.
