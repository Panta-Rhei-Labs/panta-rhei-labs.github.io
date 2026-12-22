# Contributing to the Panta Rhei Labs website

## Public feedback

Use [GitHub Issues](https://github.com/Panta-Rhei-Labs/panta-rhei-labs.github.io/issues) for research questions, corrections and bug reports. Check for an existing discussion first. For a correction, link to the passage and include a source. For a bug, describe what you did, what you expected and what happened.

## Access and pull requests

Organization owners and members of the **Website maintainers** team can push branches and tags. Owners grant write access by adding an organization member to that team. Keep outside collaborators off the repository. GitHub limits new pull requests to collaborators.

1. Start from the latest `main` and create a branch for one change.
2. Make your edits and run the checks below. Review the generated site and Markdown together.
3. Push your branch and open a pull request targeting `main`. Explain the change and how you verified it. Include screenshots for visual changes.
4. Resolve review conversations and bring the branch up to date with `main`. Merge through GitHub once the required `build` check passes.

The pull request requirement applies to administrators too. Direct pushes, force pushes and deletion of `main` are blocked. The lab currently has one maintainer, so the rules require no additional reviewer.

## Editing the site

Follow the [local preview instructions](README.md#local-preview). For a background Astro server, use `corepack yarn astro dev status` and `corepack yarn astro dev stop`.

- Edit [page copy](src/copy/) once for HTML and Markdown. [Page metadata](src/lib/pages.ts) supplies titles and summaries.
- Add essays and field notes to [the notes collection](src/content/research/). The collection name is historical. A file named `example.md` appears at `/notes/example/`, with Markdown at `/notes/example/index.md`.
- Set `section: research` in the same collection for experiments and findings. This moves both formats to `/research/example/` and lists the article under [Research](src/pages/research/index.astro). Link to the relevant code, models or datasets when publishing results.

### Writing an article

Use Markdown or MDX with a title, summary, ISO date and category in the frontmatter. An author is optional. See the [collection schema](src/content.config.ts) for the accepted fields.

```yaml
---
title: "What should an agent try next?"
summary: "A question about choosing experiments under a fixed compute budget."
date: 2026-12-12
category: "Essay"
draft: true
---
```

**Every pushed branch is public.** Keep private drafts out of Git. The `draft` flag allows a local preview at the note’s URL and excludes it from production, listings, RSS and the catalog. Remove the flag or set it to `false` when the note is ready. Check the Markdown copy carefully if the note uses interactive MDX components.

## Verification and deployment

```sh
corepack yarn run check
corepack yarn test
```

The tests build the site into `dist/`, check the generated pages and discovery files, and exercise an HTTP server on a temporary loopback port. The [Pages workflow](.github/workflows/pages.yml) runs both commands on pull requests to `main`. After a merge, it checks the site again and publishes only `dist/`. Maintainers can also run the workflow manually on `main`.

### Testing HTTP content negotiation

GitHub Pages serves static HTML for page URLs and errors. Agents can request [homepage Markdown](https://panta-rhei-labs.github.io/index.md) and [404 guidance](https://panta-rhei-labs.github.io/404.md) directly.

To test same-URL negotiation locally, build with `corepack yarn build` and run `PORT=4322 corepack yarn start`. In a second terminal, run these requests.

```sh
curl -sS -L -i -H 'Accept: text/markdown' http://127.0.0.1:4322/
curl -sS -L -i -H 'Accept: text/html' http://127.0.0.1:4322/
curl -sS -L -i -H 'Accept: text/markdown' http://127.0.0.1:4322/no-such-page
```

Expect 200 for both homepage formats and 404 for the missing page. Check the body, the matching media type and `Vary: Accept` on each response. The [Node server](server.mjs) defaults to `127.0.0.1:4321` and accepts `HOST` and `PORT`. Before moving to another host, review the privacy notice and update `site` in [astro.config.mjs](astro.config.mjs) if the canonical origin changes.
