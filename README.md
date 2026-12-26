# Portfolio

My personal site: who I am, what I've worked on, and case studies of three projects.

**Live: https://adss0.github.io/portfolio/**

## Case studies

- **[Keepr](https://github.com/adss0/Keepr)**: a receipt keeper
- **[CareerPilot](https://github.com/adss0/CareerPilot)**: a job-application assistant
- **Plate VR**: our team's GreatUniHack concept for reading number plates through smart glasses

The project previews on the site are coded illustrations with sample data, not screenshots.

## Built with

- React 19 and TypeScript
- Vite
- Plain CSS, with no UI or animation libraries
- three.js for the V12 in the hero. It's drawn with its own source code, and runs on real engine maths. The 65° layout and high-revving note are inspired by the Aston Martin Valkyrie's V12; the sound is generated with Web Audio, not recorded: `src/lib/engine/`

Animations are reduced for visitors who have `prefers-reduced-motion` turned on.

## Run it locally

You need Node.js 22 or later.

```bash
git clone https://github.com/adss0/portfolio.git
cd portfolio
npm install
npm run dev
```

Then open http://localhost:5173/portfolio/.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Type-checks and builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |

## Where things are

| Path | Contents |
| --- | --- |
| `src/data/profile.ts` | Headline, links, skills, experience and education |
| `src/data/projects.ts` | Case study text |
| `src/components/` | Page sections and project previews |
| `src/lib/engine/` | The V12: part shapes, mechanics, code-covered surfaces and sound |
| `src/hooks/` | Scroll reveal, tilt, case study routing and reduced motion |
| `src/styles.css` | All styling |

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages through [GitHub Actions](.github/workflows/deploy.yml).
