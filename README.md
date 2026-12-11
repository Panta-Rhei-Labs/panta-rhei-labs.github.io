# Panta Rhei Labs

[Website](https://panta-rhei-labs.github.io/) · [Notes from the Frontier](https://panta-rhei-labs.github.io/notes/) · [Research](https://panta-rhei-labs.github.io/research/) · [RSS](https://panta-rhei-labs.github.io/rss.xml)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="artwork/night.png">
  <img alt="A waterfall in a mountain valley, drawn in grayscale pixel art" src="artwork/valley.png" width="100%">
</picture>

*Πάντα ῥεῖ* — Everything flows.

Panta Rhei Labs is an independent AI research lab studying automated discovery and continual learning. When an experiment fails, how should an AI agent choose what to try next? When it learns something useful, how can it carry that lesson into a new task without losing an earlier skill?

This repository contains the source and [artwork](artwork/README.md) for our website. We’ll use **Notes from the Frontier** for essays and field notes, and **Research** for experiments, findings and the materials needed to reproduce them.

## Reading the site

Every page works without JavaScript. Follow the **Markdown** link in the footer for a plain-text copy, or subscribe to the [RSS feed](https://panta-rhei-labs.github.io/rss.xml) for new notes.

For programmatic access, start with [llms.txt](https://panta-rhei-labs.github.io/llms.txt). The [JSON catalog](https://panta-rhei-labs.github.io/catalog.json) lists published notes with links to both formats. The [sitemap](https://panta-rhei-labs.github.io/sitemap.xml) lists all public pages.

## Questions and corrections

[Open an issue](https://github.com/Panta-Rhei-Labs/panta-rhei-labs.github.io/issues) to ask a research question, suggest a correction or report a problem with the site. Include the page URL when relevant. Issues are public, so please leave out private information and unpublished data.

Only lab maintainers can push changes. All updates to `main` go through a pull request and automated checks.

## Local preview

The site uses [Astro](https://astro.build/) and GitHub Pages. With Node.js 24 and Corepack installed, run the following commands from a clone of this repository.

```sh
corepack yarn install --frozen-lockfile
corepack yarn dev --host 127.0.0.1 --port 4321
```

Open [the local preview](http://127.0.0.1:4321/). The [contributor guide](CONTRIBUTING.md) covers editing pages, writing notes, running checks and publishing changes.
