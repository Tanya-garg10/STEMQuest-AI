# STEMQuest AI

**Learn. Experiment. Explore.**

STEMQuest AI is a playful, child-safe educational web application for curious explorers aged **8–14**. It turns core physics and engineering concepts into interactive experiments, unlockable missions, adaptive quizzes, badges, and guided hints from **Nova**—a friendly space-robot science buddy supporting both **English** and **Hindi**.

## Who It's For & How It Addresses the Challenge

- **Target Audience:** Students aged **8–14**, parents, and educators looking for safe, hands-on STEM learning without needing physical lab kits.
- **The Challenge:** Many young learners find physics and engineering abstract or intimidating when taught only through textbooks, and interactive tools are rarely accessible in regional languages or safe for kids (no ads, no public chat, no personal data collection).
- **Our Solution:**
  - **Hands-On Virtual Labs:** Real-time, physics-driven simulations (Ohm's Law circuits, free-fall gravity with vacuum/drag comparison, and Newton's Second Law rocket launches) where kids learn by experimenting.
  - **Bilingual & Inclusive:** Full **English** and **Hindi** support across UI, missions, quizzes, and AI tutoring.
  - **Socratic AI Buddy (Nova):** Guides learners with hints and kid-friendly analogies rather than giving away quiz answers, with an automatic built-in fallback guide so it works even offline/without an API key.
  - **Gamified Progression:** Unlockable missions, adaptive quizzes, XP, levels, and a local Learning Passport stored strictly in browser `localStorage`.

---

## Features

1. **Landing Page** — Animated space-themed hero with Nova mascot spotlight, interactive feature cards, 3-step How It Works section, and starter mission previews.
2. **Explorer Profile** — Choose a cartoon avatar, nickname, age group (`8–10`, `11–12`, `13–14`), favorite subjects, and language (`English` or `Hindi`). Stored strictly in browser `localStorage` with zero sensitive personal information collected.
3. **Explorer Dashboard** — Personalized welcome banner, XP/Level/Stars tracker, Daily Mission card, interactive STEM World Map (Circuit Island, Gravity Observatory, Rocket Launch Pad), and achievement badge collection.
4. **Circuit Builder Lab** — Working interactive SVG electrical simulation with battery voltage (`1.5V` / `3.0V`), clickable wires (`A`, `B`, `C`), interactive switch lever, series bulbs (`1` / `2`), and material selector (`Copper` conductor, `Graphite` resistor, `Rubber` insulator). Computes current using Ohm’s Law (`I = V ÷ R`) and animates electron flow only when the loop is complete and conducting.
5. **Gravity Lab** — Interactive free-fall simulation featuring Earth (`9.81 m/s²`), Moon (`1.62 m/s²`), Mars (`3.72 m/s²`), and custom gravity controls. Includes adjustable height, object mass, optional **Feather vs. Heavy Object Compare Mode** (Vacuum vs. Air Drag), live animated drop column, exact physics readouts (`t = √(2h/g)`, `v = g·t`, `PE = mgh`), and a session comparison table.
6. **Rocket Launch Simulator** — Discrete physics flight model with adjustable engine thrust, fuel load, rocket dry mass, and Earth/Moon launch pads. Demonstrates Newton’s Second Law (`F = m × a`), live thrust-to-weight ratio check, liftoff animation, fuel consumption, altitude milestones (`10 km Stratosphere`, `100 km Karman Space Line`), and a real-time Altitude vs. Time SVG chart.
7. **Nova AI Science Buddy** — Bilingual (`English` / `Hindi`) robot assistant with **Hint Mode** (Socratic clues without spoiling quiz answers) and **Explain Mode** (kid-friendly analogies). Calls Gemini through the secure server-side `/api/nova` endpoint when `GEMINI_API_KEY` is configured, and gracefully uses a transparent built-in Science Guide when no key is available.
8. **Unlockable Mission System** — 6 progressive missions (3 starter + 3 unlockable) combining lab objectives, step-by-step instructions, inline knowledge checks, and duplicate-safe XP/Star rewards.
9. **Adaptive Quizzes** — Multiple-choice bilingual quiz engine spanning `Beginner`, `Intermediate`, and `Advanced` tiers that automatically steps up after 2 consecutive correct answers and gently steps down after 2 misses.
10. **Rewards & Celebration System** — XP points, Explorer levels, stars, 8 unlockable achievement badges, and spring-animated celebration overlays.
11. **Learning Passport** — Full record of completed missions, subject-wise progress, quiz scores, logged experiment history (with real metrics), earned badges, and a safe local reset control.
12. **Safety & Accessibility** — No public chat, no personal data collection, keyboard-accessible interactive controls, visible focus rings, tabular numeric displays, and dual-coded state labels.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide React
- **Persistence:** Browser `localStorage` (`stemquest_profile_v1`, `stemquest_progress_v1`)
- **AI Backend:** Express (`server.ts`) and Vercel Serverless Function (`api/nova.ts`) using `@google/genai` (server-side only)

---

## How to Run Locally

> **Zero-config friendly:** STEMQuest AI runs out of the box without any API keys—Nova automatically uses its built-in bilingual Science Guide when `GEMINI_API_KEY` is not set.

```bash
# 1. Clone the repository
git clone https://github.com/Tanya-garg10/STEMQuest-AI.git
cd STEMQuest-AI

# 2. Install dependencies
npm install

# 3. (Optional) Copy environment template for live Gemini AI responses
cp .env.example .env

# 4. Start the full-stack development server (runs on http://localhost:3000)
npm run dev
```

Open **http://localhost:3000** in your browser.

### Environment Variables (`.env.example`)

```env
# Optional: Enables live AI replies from Nova via /api/nova (server-side only).
# When unset, STEMQuest AI transparently runs Nova's built-in Science Guide.
GEMINI_API_KEY="MY_GEMINI_API_KEY"

# Hosting URL used for runtime configuration
APP_URL="MY_APP_URL"
```

> Never expose `GEMINI_API_KEY` in frontend code or `VITE_*` variables.

---

## Scripts

- `npm run dev` — Starts Express + Vite dev server on port `3000`
- `npm run build` — Builds the production frontend bundle to `dist/`
- `npm run lint` — Runs TypeScript type checking (`tsc --noEmit`)
- `npm run start` — Starts the production server (`node server.ts`)

---

## Deployment

### Deploying on Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project into [Vercel](https://vercel.com/).
3. Vercel automatically detects Vite and serves `api/nova.ts` as a serverless endpoint using `vercel.json`.
4. (Optional) Add `GEMINI_API_KEY` under **Project Settings → Environment Variables** to enable live Gemini AI responses for Nova.
5. Click **Deploy**.

### Deploying with Node.js

```bash
npm run build
NODE_ENV=production npm start
```

---

## Demo Instructions

1. **Create an Explorer Profile:** Click **Start Exploring**, choose an avatar, enter a nickname (e.g., `Orbit`), select English or Hindi, and save.
2. **Circuit Builder:** Click **Labs → Circuit Builder**. Notice the bulb is off because Wires B and C are disconnected and the switch is OFF. Click Wire B, Wire C, and the Switch lever—watch electrons flow and the bulb glow! Click **Save Experiment Result** to unlock the *First Spark* badge and complete the *Light Up the Beacon* lab objective. Try switching material to **Rubber (Insulator)** to test electrical safety!
3. **Gravity Lab:** Select the **Moon** preset (`1.62 m/s²`), enable **Compare with Feather (Vacuum)**, and click **Drop Object**. Both objects land together! Check the live trial comparison table below.
4. **Rocket Launch Simulator:** Try launching with low thrust first to see the Thrust-to-Weight warning. Then raise **Thrust** (e.g., `60+ kN`), add **Fuel** (`100 kg`), lower **Dry Mass** (`15 kg`), and launch past the **100 km Karman Line**!
5. **Missions & Adaptive Quiz:** Open **Missions** to pass the knowledge check and claim your one-time XP reward (unlocking intermediate/advanced missions). Try **Quizzes** to watch the difficulty automatically adapt.
6. **Nova & Learning Passport:** Open **Nova** to ask a science question in English or Hindi (toggle between **Hint Mode** and **Explain Mode**), then visit **Passport** to inspect your logged experiments, quiz scores, badges, and progress bars.

---

## Project Structure

```text
STEMQuest-AI/
├── api/nova.ts              # Vercel serverless endpoint for Nova AI (/api/nova)
├── server.ts                # Express + Vite dev/production server
├── src/
│   ├── assets/images/       # Custom illustrations (hero lab, Nova mascot, STEM worlds)
│   ├── components/          # UI & interactive labs (CircuitBuilder, GravityLab, RocketLaunchLab, QuizLab, etc.)
│   ├── data/content.ts      # Bilingual missions, adaptive quizzes, badges, and Nova fallback guide
│   ├── hooks/               # LocalStorage state & progression store (useStemQuestStore.ts)
│   └── types.ts             # TypeScript interfaces
├── .env.example             # Environment variable template
├── package.json             # Dependencies and npm scripts
└── vercel.json              # Vercel deployment routing config
```

---

## Assets & Resources

- **Visual Assets (`src/assets/images/`):** Custom-generated space lab, Nova mascot, Circuit Island, Gravity Observatory, and Rocket Pad illustrations, plus bespoke SVG components (`AvatarArt.tsx`, interactive lab canvases).
- **Curriculum & Quiz Dataset (`src/data/content.ts`):** Hand-crafted bilingual (English & Hindi) missions, 3-tier adaptive quiz bank, achievement badges, and Nova's offline Science Guide.
- **Libraries & APIs:**
  - [React 19](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
  - [Vite](https://vite.dev/) & [Tailwind CSS v4](https://tailwindcss.com/)
  - [Framer Motion](https://www.framer.com/motion/) for physics-inspired UI animations
  - [Lucide React](https://lucide.dev/) for accessible iconography
  - [Express](https://expressjs.com/) & [Google GenAI SDK (`@google/genai`)](https://www.npmjs.com/package/@google/genai) for secure server-side Gemini integration

---

## Credits & Acknowledgements

- **Open-Source Ecosystem:** Built on top of React, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Express, and TypeScript.
- **AI & Tutoring:** Powered optionally by the Google Gemini API (`@google/genai`) for Nova's bilingual Socratic hints and explanations; AI coding assistants were used to help scaffold and refine components and bilingual content.
- **Scientific Models:** Physics simulations follow standard educational kinematics (`t = √(2h/g)`), Ohm's Law (`I = V ÷ R`), and Newton's Second Law of Motion (`F = m × a`).
