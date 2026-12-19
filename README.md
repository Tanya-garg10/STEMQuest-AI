# STEMQuest AI

**Learn. Experiment. Explore.**

STEMQuest AI is a playful, child-safe educational web application for curious explorers aged **8–14**. It turns core physics and engineering concepts into interactive experiments, unlockable missions, adaptive quizzes, badges, and guided hints from **Nova**—a friendly space-robot science buddy supporting both **English** and **Hindi**.

---

## Who It's For & How It Addresses the Challenge

- **Target Audience:** Students aged **8–14**, parents, and educators looking for safe, hands-on STEM learning without physical lab equipment.
- **The Challenge:** Abstract physics and engineering concepts can feel intimidating when taught only through textbooks, and interactive tools are rarely available in regional languages or designed safely for kids.
- **How STEMQuest AI Solves It:**
  - **Interactive Virtual Labs:** Real-time physics simulations (Ohm's Law circuits, free-fall gravity with vacuum/air-drag comparison, and Newton's Second Law rocket launches) where learners test hypotheses directly.
  - **Bilingual & Inclusive:** Full **English** and **Hindi** support across the interface, missions, quizzes, and AI tutoring.
  - **Socratic AI Guidance (Nova):** Offers hints and kid-friendly analogies without spoiling quiz answers, and includes a built-in Science Guide so everything works even without an API key.
  - **Child-Safe by Design:** No ads, no public chat, and no personal data collection—all progress is stored locally in the browser (`localStorage`).

---

## Core Features

| Module | What It Does |
| --- | --- |
| **Circuit Builder Lab** | Interactive SVG circuit with `1.5V` / `3.0V` battery, clickable wires (`A`, `B`, `C`), switch lever, series bulbs (`1` / `2`), and material selector (`Copper`, `Graphite`, `Rubber`). Computes current via Ohm's Law (`I = V ÷ R`) and animates electron flow when closed. |
| **Gravity Lab** | Free-fall simulation across Earth (`9.81 m/s²`), Moon (`1.62 m/s²`), Mars (`3.72 m/s²`), and custom gravity. Includes **Feather vs. Heavy Object Compare Mode** (Vacuum vs. Air Drag), live kinematics (`t = √(2h/g)`, `v = g·t`, `PE = mgh`), and a trial comparison table. |
| **Rocket Launch Simulator** | Discrete flight model with adjustable thrust, fuel load, dry mass, and Earth/Moon pads. Demonstrates Newton's Second Law (`F = m × a`), thrust-to-weight checks, altitude milestones (`10 km`, `100 km` Karman Line), and a live Altitude vs. Time SVG chart. |
| **Nova AI Science Buddy** | Bilingual (`English` / `Hindi`) tutor with **Hint Mode** and **Explain Mode**. Uses Gemini via `/api/nova` when `GEMINI_API_KEY` is set, or falls back seamlessly to a built-in Science Guide. |
| **Missions & Adaptive Quizzes** | 6 progressive missions (3 starter + 3 unlockable) and a 3-tier adaptive quiz engine (`Beginner`, `Intermediate`, `Advanced`) that adjusts difficulty based on streaks. |
| **Explorer Dashboard & Passport** | Avatar/profile setup, STEM World Map, XP/Levels/Stars, 8 unlockable badges, celebration overlays, and a Learning Passport logging experiment history and quiz scores. |

---

## How to Run Locally

> **Zero-config friendly:** STEMQuest AI works out of the box without any API keys—Nova automatically uses its built-in bilingual Science Guide when `GEMINI_API_KEY` is not set.

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)

### Setup & Start

```bash
# 1. Clone the repository
git clone https://github.com/Tanya-garg10/STEMQuest-AI.git
cd STEMQuest-AI

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. (Optional) Copy environment template for live Gemini AI responses
cp .env.example .env

# 4. Start the full-stack development server (http://localhost:3000)
npm run dev
```

Open **http://localhost:3000** in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Express + Vite dev server on port `3000` |
| `npm run build` | Builds the production frontend bundle to `dist/` |
| `npm run start` | Starts the production server (`node server.ts`) |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |

### Environment Variables (`.env.example`)

```env
# Optional: Enables live AI replies from Nova via /api/nova (server-side only).
# When unset, STEMQuest AI uses Nova's built-in bilingual Science Guide.
GEMINI_API_KEY="MY_GEMINI_API_KEY"

# Optional: Hosting URL used for runtime configuration
APP_URL="MY_APP_URL"
```

> Never expose `GEMINI_API_KEY` in frontend code or `VITE_*` variables.

---

## Deployment

### Deploying on Vercel (Recommended)

1. Go to [vercel.com](https://vercel.com/) and import **`Tanya-garg10/STEMQuest-AI`** from GitHub.
2. Under **Build & Development Settings**, override **Install Command** to:
   ```bash
   npm install --legacy-peer-deps
   ```
3. *(Optional)* Add `GEMINI_API_KEY` under **Project Settings → Environment Variables** to enable live Gemini responses for Nova.
4. Click **Deploy** — Vercel automatically serves the Vite frontend and `api/nova.ts` using `vercel.json`.

### Deploying with Node.js (Render, Railway, VPS)

```bash
npm install --legacy-peer-deps
npm run build
NODE_ENV=production npm start
```

---

## Quick Demo Walkthrough for Judges

1. **Create an Explorer Profile:** Click **Start Exploring**, pick an avatar, enter a nickname (e.g., `Orbit`), choose **English** or **Hindi**, and save.
2. **Circuit Builder:** Open **Labs → Circuit Builder**. Click **Wire B**, **Wire C**, and the **Switch** lever to complete the circuit and watch electrons flow. Click **Save Experiment Result** to earn the *First Spark* badge, or switch the material to **Rubber (Insulator)** to test safety.
3. **Gravity Lab:** Pick the **Moon** preset (`1.62 m/s²`), enable **Compare with Feather (Vacuum)**, and click **Drop Object** to see both objects land simultaneously.
4. **Rocket Launch Simulator:** Try a low-thrust launch first to trigger the Thrust-to-Weight warning, then raise **Thrust** (`60+ kN`), add **Fuel** (`100 kg`), lower **Dry Mass** (`15 kg`), and launch past the **100 km Karman Line**.
5. **Missions & Adaptive Quiz:** Complete a mission knowledge check in **Missions** to claim XP and unlock new missions, then test **Quizzes** to see difficulty adapt automatically.
6. **Nova & Learning Passport:** Ask **Nova** a science question in English or Hindi (toggle **Hint Mode** / **Explain Mode**), and check **Passport** to view your logged experiments, quiz scores, and badges.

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
├── vercel.json              # Vercel deployment routing config
└── vite.config.ts           # Vite + Tailwind CSS v4 configuration
```

---

## Assets & Resources

- **Visual Assets (`src/assets/images/`):** Custom-generated space lab, Nova mascot, Circuit Island, Gravity Observatory, and Rocket Pad illustrations, plus custom SVG components (`AvatarArt.tsx` and interactive lab canvases).
- **Curriculum & Quiz Dataset (`src/data/content.ts`):** Hand-crafted bilingual (English & Hindi) missions, 3-tier adaptive quiz bank, achievement badges, and Nova's offline Science Guide.
- **Libraries & APIs:**
  - [React 19](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
  - [Vite](https://vite.dev/) & [Tailwind CSS v4](https://tailwindcss.com/)
  - [Framer Motion](https://www.framer.com/motion/) for physics-inspired UI animations
  - [Lucide React](https://lucide.dev/) for accessible iconography
  - [Express](https://expressjs.com/) & [Google GenAI SDK (`@google/genai`)](https://www.npmjs.com/package/@google/genai) for server-side Gemini integration

---

## Credits & Acknowledgements

- **Open-Source Ecosystem:** Built with React, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Express, and TypeScript.
- **AI & Tutoring:** Optionally powered by the Google Gemini API (`@google/genai`) for Nova's bilingual Socratic hints and explanations; AI coding assistants were used to help scaffold and refine components and bilingual content.
- **Scientific Models:** Physics simulations follow standard educational kinematics (`t = √(2h/g)`), Ohm's Law (`I = V ÷ R`), and Newton's Second Law of Motion (`F = m × a`).
