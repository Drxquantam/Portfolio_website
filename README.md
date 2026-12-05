# Dhruv Rai: Developer Portfolio

My personal portfolio, themed around motorsport: projects are "builds" in a garage, skills are "performance specs", and the contact section is the "pit stop".

**Live:** _add your Vercel URL here_

![Portfolio hero section](docs/hero.jpg)

## Sections

| Section | What's in it |
|---|---|
| **Hero** | Intro with an animated dashboard-style gauge |
| **Performance Specs** | Languages, frontend, AI & integrations, backend & databases, tools |
| **The Garage** | Project showcase: pick a build from the list to see its details, stack and links |
| **Pit Stop** | Contact form, GitHub, LinkedIn, email and a resume download |

<details>
<summary>Full-page screenshot</summary>

![Full page](docs/full-page.jpg)

</details>

## Tech stack

React 19 · TypeScript · Vite 7 · Tailwind CSS 3 · deployed on Vercel (SPA rewrites in `vercel.json`)

## Run locally

```bash
pnpm install        # or npm install
pnpm dev            # http://localhost:5173
pnpm build          # type-check + production build to dist/
```

## Structure

```
src/components/   Navbar, Hero, PerformanceSpecs, Garage, PitStop
public/           car imagery, background video, resume.pdf
```

To update the resume, replace `public/resume.pdf`. The **Download PDF** button in Pit Stop links to that exact filename.
