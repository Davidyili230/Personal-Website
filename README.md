# Personal Website – Yi Li (David Li)

🔗 Live Site:  
https://davidyili230.github.io/Personal-Website/

This is my personal website and portfolio, built to showcase who I am, what I’m working on, and how to get in touch. It highlights my background in computer science, my projects, my resume, and my interests outside of coding.

---

## Local preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open [localhost](http://127.0.0.1:8000/). The browser fetches content from `data/`, so opening the HTML files directly from disk will leave some sections empty. No build step is required.

## 📌 Purpose

The goal of this website is to:
- Present a clear and professional online portfolio
- Showcase current and past projects
- Provide an easily accessible resume
- Offer a simple way to contact me
- Experiment with front-end fundamentals and performance optimization

The site is designed to be **fast, responsive, accessible, and SEO-friendly**.

---

## 🧱 Tech Stack

- **HTML5** – semantic structure and accessibility
- **CSS3** – layout, responsiveness, dark mode
- **JavaScript (Vanilla)** – interactivity, animations, theme toggle
- **GitHub Pages** – static hosting

The pages use vanilla JavaScript. The interactive room loads a local build of [Three.js](https://threejs.org/) on demand.

---

## 📄 Pages Overview

### `index.html` — Home / Portfolio
- A Brooklyn skyline that follows New York time and weather
- Navigation to all major sections
- Featured projects and a short introduction

### `about.html` — About Me
- Fun facts and hobbies
- Personal interests
- Journal-style reflections

### `resume.html` — Resume
- Downloadable PDF resume
- Summary of skills, experience, and projects

### `projects.html` — Projects
- Current and previous projects
- Filter by platform and open project details
- Includes tech stack and project descriptions
- Open **Architecture** to step through or play a four-stage walkthrough. The explanations are maintained in `architecture.js`.

### `explore.html` — Developer room and GitHub City
- Drag the 3D room to rotate it, use the camera buttons, or follow any of the five object links. Devices without WebGL get a rendered preview and the same links.
- Select a GitHub City building or use the repository menu to inspect a project and open its source. The skyline shows up to 12 recently pushed public repositories owned by David, excluding forks.
- The city reads public GitHub data without a token. Commit totals cover each default branch and include collaborators. It caches results in the current tab for 30 minutes and checks for updates while the city is visible. The bundled snapshot in `data/github-city.json` remains available during outages or rate limits.

### `recruiter.html` — Recruiter view
- Selected projects, technical skills, experience, and direct links to the résumé PDF and contact options

### `contact.html` — Contact
- Contact form to send a message
- Alternative contact methods (email, LinkedIn, GitHub)

---

## ⚡ Performance & SEO

- Local variable fonts and optimized WebP images
- Semantic headings (`h1`–`h3`)
- Unique `<title>` and `<meta description>` for every page
- Canonical URLs for GitHub Pages
- Accessible navigation and form labels
- Optimized images and minimal render-blocking scripts

---

## ♿ Accessibility

- Proper heading structure
- Descriptive `alt` text for images
- Associated labels for form inputs
- Keyboard-friendly navigation
- ARIA attributes where appropriate

---

## 🌙 Features

- Dark mode toggle (saved via `localStorage`)
- Reduced-motion support and keyboard-accessible dialogs
- Responsive layout for desktop and mobile
- Social links, a contact form with retry support, and a portfolio assistant with per-tab history
- Back-to-top links

### Exploring the portfolio

- Open the temperature beside the Brooklyn clock to preview sunrise, day, sunset, or night. Choose a weather effect, pause motion, or reset to live conditions. Appearance settings are separate from the skyline.
- The homepage requests current conditions, sunrise, and sunset for fixed Brooklyn coordinates from [Open-Meteo](https://open-meteo.com/). It checks for updates every 15 minutes while the page is visible. Recent data is cached in session storage. No browser location permission is used. If data expires during an outage, the scene uses approximate New York hours and the temperature disappears.
- Choose a project title to read its case study or **Try demo** to explore a sample workflow. Demos use temporary sample data in the dialog and reset on close. They do not write to the project apps or send orders.
- Pip, the animated pixel cat, opens the existing portfolio assistant. It answers from local portfolio content and saves chat history for the current tab.
- Press the backtick key outside text fields or use the **>_** button in the footer for the portfolio terminal. Type **help** for commands. The up and down arrows recall commands, and Escape closes the terminal. Commands only navigate and display portfolio information.

### Local search and AI

Open **Match a job description** in the recruiter view to compare a posting with the résumé and projects. The matcher checks a curated vocabulary and ranks related passages separately. It does not grade a candidate or verify proficiency. The posting stays in the page and is never sent to a server.

Pip and the matcher use a local copy of [Model2Vec potion-base-2M](https://huggingface.co/minishlab/potion-base-2M/tree/389b9f64be5aa4ae7a6bc6fe95ef20ce485ae5da). The vocabulary and vectors load on demand (about 2.3 MB). Each row in `vendor/potion.bin` contains one little-endian float32 scale followed by 64 signed 8-bit weights in token ID order. Keyword matching remains available if these assets fail to load.

On supported devices, Pip can also use the browser’s [Prompt API](https://developer.chrome.com/docs/ai/prompt-api) for conversational replies. This is opt-in and may require a large browser-managed model download. Generated answers can contain mistakes. Check the linked portfolio records for details. The local model and Three.js licenses are in `vendor/`.

Run `node --test tests/local-ai.test.cjs` with Node.js 20 or later to check local retrieval, asset failures and optional model cleanup. No package installation is needed.

## Updating content

Edit the JSON files in `data/` for projects, photos, journal entries, and social links. The first three entries of `showcase` in `script.js` select the featured projects by title and supply their covers and short captions. The matching entries in `studies` in `projects.js` provide the case studies and demos. Projects without a case study use their JSON description.

The résumé workflow regenerates `data/resume.json` from `resume.tex`. The downloadable PDF in `downloads/` is maintained separately.

For journal photos, store a WebP copy in `img/optimized/` with the lowercase basename of the original. The original photo path is the fallback. The skyline and project covers in `img/art/` are AI-generated illustrations. Font licenses are in `fonts/`.

---

## 🚀 Deployment

The site is deployed using **GitHub Pages**.

To deploy updates:
1. Push changes to the `main` branch
2. GitHub Pages automatically rebuilds and publishes the site

---

## 📬 Contact

- Email: `Davidyili230@gmail.com`
- LinkedIn: https://www.linkedin.com/in/davidyili/
- GitHub: https://github.com/Davidyili230

---

## 📜 License

This project is for personal and educational use.  
You are welcome to reference the structure or ideas, but please do not copy the content directly.

---

Built and maintained by **Yi Li (David Li)**.
