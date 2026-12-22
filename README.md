# Lev Kruglyak — Personal Site

Minimal Tarski-style personal site and blog. All editable content lives inside one folder (`content/`) as plain Markdown + LaTeX + YAML—you never need to touch HTML or `.astro` files.

## Live preview

```bash
npm run dev
```

Open **http://localhost:4321/**. Saving any file in `content/` reloads the browser automatically.

## Everything you edit is in `content/`

- `content/site.yaml` — Name, About photos, and footer links
- `content/about.md` — About page (supports Markdown + LaTeX)
- `content/papers.yaml` — Papers list
- `content/projects.yaml` — Projects list
- `content/cv.yaml` — CV page
- `content/gallery.yaml` — 3D art & photography gallery (local `/images/...` or Cloudflare R2 URLs)
- `content/blog/*.md` or `*.mdx` — Published blog posts (see `_template.mdx` for LaTeX/MDX examples)
- `content/blog/drafts/` — Private local drafts (gitignored; visible in `npm run dev` with a `draft` badge, excluded from `npm run build` and never pushed to GitHub). Move a file up to `content/blog/` to publish.

## Writing a post (Markdown + LaTeX)

Create `content/blog/my-post.md`:

```markdown
---
title: My Post Title
date: 2026-12-18
tags: [Lean, Math]
summary: Short excerpt shown on the blog index.
---

Inline math $A = U \Sigma V^T$ and auto-numbered equations:

$$
\begin{equation}
\norm{A - U \Sigma V^T}_F \le \varepsilon \norm{A}_F.
\end{equation}
$$

:::theorem[Main result]{#thm-main}
Auto-numbered boxed theorem (*Theorem 1 (Main result).*). Also works for `lemma`, `proposition`, `corollary`, `definition`, `remark`, `note`, and `proof`.
:::

:::proof
Proof text (automatically gets a QED square).
:::
```

To embed an interactive widget inside a post, use `.mdx` and import from `@components/`:

```mdx
import SvdRefinement from '@components/SvdRefinement.astro';

<SvdRefinement />
```

## Build static site

```bash
npm run build
```

Generates `dist/` for GitHub Pages or Cloudflare Pages.

## Backlog

- [ ] **Blog comments** — Add a lightweight comment widget on post pages (`giscus` backed by GitHub Discussions with LaTeX support, or `Cusdis` for non-GitHub commenters) once the repo is on GitHub.
- [ ] **Photography (P1)** — Pull selected favorite nature photos from macOS Photos Library into the `Photography` section of `content/gallery.yaml` (and optionally host larger galleries on Cloudflare R2).
- [ ] **Deploy** — Push to GitHub and configure GitHub Pages / Cloudflare Pages + custom domain.
