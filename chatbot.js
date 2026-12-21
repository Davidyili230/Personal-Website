(function () {
  // Fallback data — used if fetch fails (e.g. opened via file://).
  const DEFAULT_KB = {
    name: "Yi 'David' Li",
    about:
      "David (Yi Li) is a computer science student at Hunter College focused on building practical software. He primarily works with C++ and JavaScript, developing a strong foundation in data structures, algorithms, and OOP.",
    location: "Brooklyn, NY",
    email: "Davidyili230@gmail.com",
    phone: null,
    github: "https://github.com/Davidyili230",
      linkedin: "https://www.linkedin.com/in/davidyili/",
    resume: "downloads/Yi_Li__David__Resume.pdf",
    whyDavid:
      "David's real name is Yi Li. Back in elementary school, teachers and students constantly mispronounced it as 'Yee' instead of 'Ee'. His mom's American friend suggested 'David' as an easy alternative. The name stuck through high school — so much so that many close friends didn't find out his real name was Yi until graduation!",
    intro: null,
    education: {
      school: "Hunter College (CUNY)",
      grad: "Expected Graduation: June 2026",
      degree: "Bachelor of Science in Computer Science",
      city: "New York, NY",
    },
    certifications: [],
    technicalSkills: [
      { label: "Languages", value: "Python, C++, JavaScript, Swift" },
      { label: "Frontend", value: "HTML5, CSS3, React.js, SwiftUI, TypeScript, Responsive Design" },
      { label: "Backend & APIs", value: "Node.js, RESTful APIs, JSON, MVVM Architecture, Authentication" },
      { label: "Databases & Cloud", value: "Firebase, MySQL, MongoDB, Cloudinary" },
      { label: "Tools", value: "Git, GitHub, GitHub Actions (CI/CD pipelines), VS Code, Xcode, Netlify" },
      { label: "AI & Prompt Engineering", value: "Anthropic Claude API, Prompt Engineering, AI Integration, LLM, RAG (Retrieval-Augmented Generation)" },
    ],
    projects: [
      { name: "Personal Portfolio Website", tech: "HTML, CSS, JavaScript", desc: "A portfolio recording his journey as a first-gen college student — showcasing projects, resume, and skills." },
      { name: "MealFinder (iOS)", tech: "Swift, SwiftUI, Spoonacular API", desc: "iOS app that searches meals by ingredient and shows recipe details using MVVM architecture." },
      { name: "Project Clean", tech: "React, Tailwind, Firebase", desc: "Web app for reporting school maintenance issues with multi-user authorization and live-time updates." },
      { name: "Cravers Pizza", tech: "React, Node.js", desc: "Pizza restaurant site with a slideshow, add-to-cart, and checkout calculation — built for a web dev class." },
      { name: "CompanionCare", tech: "React.js, Node.js, TypeScript", desc: "Full-stack pet care platform with an LLM-driven assistant for personalized pet care guidance." },
    ],
    experience: [
      { role: "Medical Receptionist & IT Support Specialist", company: "Zhang & Cheng Medical P.C.", dates: "Jan 2022 – Present" },
    ],
    leadership: [
      { role: "Vice President", company: "Hunter Chinese Student & Scholar Association (CSSA)", dates: "Feb 2024 – Present" },
    ],
    hobbies: [
      "Exploring NYC for new food spots",
      "Traveling and spending time in nature",
      "Gaming with friends at night",
      "Playing pool with close friends",
    ],
    journey: [],
    socials: [
      { name: "github", url: "https://github.com/Davidyili230" },
      { name: "linkedin", url: "https://www.linkedin.com/in/davidyili/" },
    ],
  };

  let KB = DEFAULT_KB;

  async function loadKnowledge() {
    const data = {};
    await Promise.all(["about", "projects", "resume", "sidebar"].map(async name => {
      try { data[name] = await loadData(name); } catch { /* keep defaults */ }
    }));
    KB = mergeKB(data);
  }

  function mergeKB(data) {
    const kb = { ...DEFAULT_KB };
    const a = data.about;
    const p = data.projects;
    const r = data.resume;
    const s = data.sidebar;

    if (a?.profile?.email) kb.email = a.profile.email;
    if (a?.profile?.name) kb.name = a.profile.name;
    if (a?.sidebarAbout) kb.about = a.sidebarAbout;
    if (a?.sections?.intro) {
      kb.intro = [a.sections.intro.p1, a.sections.intro.p2, a.sections.intro.p3]
        .filter(Boolean)
        .join("\n\n");
    }
    if (Array.isArray(a?.sections?.whyDavid?.p)) {
      kb.whyDavid = a.sections.whyDavid.p.join("\n\n");
    }
    if (Array.isArray(a?.sections?.hobbies?.items)) {
      kb.hobbies = a.sections.hobbies.items.map(item => item.text || item).filter(item => typeof item === "string");
    }
    if (Array.isArray(a?.sections?.journey?.items)) {
      kb.journey = a.sections.journey.items.filter(item => item.text);
    }

    if (Array.isArray(p?.projects)) {
      kb.projects = p.projects.map((x) => ({
        name: x.title,
        tech: Array.isArray(x.tech) ? x.tech.join(", ") : x.tech || "",
        desc: x.description || "",
        link: x.link || "",
        status: x.status || "",
        updated: x.updated || "",
      }));
    }

    kb.work = r?.projects || [];
    if (r?.education) kb.education = r.education;
    if (r?.summary) kb.summary = r.summary;
    if (Array.isArray(r?.certifications)) kb.certifications = r.certifications;
    if (Array.isArray(r?.technicalSkills)) kb.technicalSkills = r.technicalSkills;
    if (Array.isArray(r?.experience)) {
      kb.experience = r.experience.map((e) => ({
        role: e.role,
        company: e.company,
        dates: e.dates,
        location: e.location,
        bullets: e.bullets || [],
      }));
    }
    if (Array.isArray(r?.leadershipExtracurricular)) {
      kb.leadership = r.leadershipExtracurricular.map((e) => ({
        role: e.role,
        company: e.company,
        dates: e.dates,
        bullets: e.bullets || [],
      }));
    }
    if (r?.header?.location) kb.location = r.header.location;
    if (Array.isArray(r?.header?.contacts)) {
      const phone = r.header.contacts.find((c) => c.alt === "phone");
      if (phone?.text) kb.phone = phone.text;
    }

    if (Array.isArray(s?.socials)) kb.socials = s.socials;
    return kb;
  }

  function truncate(s, n) {
    if (!s) return "";
    return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
  }

  // Page paths
  const P = {
    home: "index.html",
    about: "about.html",
    resume: "resume.html",
    projects: "projects.html",
    contact: "contact.html",
  };

  function linkTo(label, href) {
    return `<a href="${href}" style="color:inherit;text-decoration:underline;font-weight:600">${label} →</a>`;
  }

  function ext(label, href) {
    return `<a href="${href}" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;font-weight:600">${label}</a>`;
  }

  function more(label, href) {
    return `\n\n${linkTo(`More on ${label}`, href)}`;
  }

  // ======================== Knowledge base — facts (intents) ========================
  // Each fact: keywords (trigger words/phrases), response (short answer + page link).
  // Ordered specific → general; greeting last.
  function buildIntents() {
    return [
      {
        keywords: ["recruiter", "hiring", "hire david", "recruiter view"],
        response: () => linkTo("Review David’s work, skills, and experience", "recruiter.html"),
      },
      {
        keywords: ["demo", "demos", "project demo", "case studies", "case study"],
        response: () => "Choose Try demo on a project card to test a sample workflow. Click the project title for its case study." + more("Projects", P.projects),
      },
      // ---- Identity ----
      {
        keywords: ["about david", "who is david", "who is yi", "who are you", "introduce yourself", "tell me about david", "tell me about yourself", "tell me about him", "yourself", "introduce david", "describe david", "describe yourself"],
        response: () =>
          `David (Yi Li) is a full-stack developer based in ${KB.location}. He studied computer science at ${KB.education.school}.${more("his story", P.about)}`,
      },
      {
        keywords: ["summary", "professional summary", "overview", "elevator pitch", "profile"],
        response: () =>
          KB.summary
            ? `${KB.summary}${more("Resume", P.resume)}`
            : `David is a CS student and full-stack developer based in ${KB.location}.${more("Resume", P.resume)}`,
      },
      {
        keywords: ["why david", "nickname", "real name", "yi li", "name origin", "name come from", "called david", "why david name", "name story"],
        response: () =>
          `His real name is Yi — pronounced "Ee." Mispronunciation in elementary school led his mom's friend to suggest "David."${more("the full story", `${P.about}#Question`)}`,
      },
      {
        keywords: ["name", "first name", "last name", "full name", "real name", "actual name"],
        response: () =>
          `**${KB.name}** — most people call him David, but his legal name is Yi Li.${more("About", `${P.about}#Question`)}`,
      },
      {
        keywords: ["location", "lives", "where is he based", "based in", "city", "where is he", "where do you live", "where are you", "where is he from", "brooklyn", "nyc", "new york"],
        response: () => `David is based in **${KB.location}**.${more("Contact", P.contact)}`,
      },
      {
        keywords: ["age", "old", "year in school", "what year"],
        response: () =>
          `David’s résumé lists ${KB.education.grad.toLowerCase()} at Hunter College.${more("Resume", P.resume)}`,
      },

      // ---- Education ----
      {
        keywords: ["school", "schools", "college", "university", "education", "study", "studies", "studied", "degree", "hunter", "major", "graduate", "graduation", "when graduating", "when do you graduate", "attended", "attend"],
        response: () => {
          const e = KB.education;
          return `${e.degree} at **${e.school}** (${e.city || "Manhattan, NY"}). ${e.grad}.${more("Resume", P.resume)}`;
        },
      },
      {
        keywords: ["certification", "certifications", "certificate", "codepath", "cert"],
        response: () => {
          if (!KB.certifications.length) return `No certifications on file yet.${more("Resume", P.resume)}`;
          const c = KB.certifications[0];
          return `**${c.title}** (${c.date}) — ${c.detail || ""}${more("Resume", P.resume)}`;
        },
      },

      // ---- Skills ----
      {
        keywords: ["skill", "skills", "language", "languages", "tech", "stack", "tech stack", "framework", "frameworks", "tool", "tools", "programming", "what can you code", "what do you code", "what languages"],
        response: () => {
          const lang = KB.technicalSkills.find((t) => /language/i.test(t.label))?.value?.trim();
          const fw = KB.technicalSkills.find((t) => /frontend/i.test(t.label))?.value?.trim();
          return `**Languages**: ${lang}\n**Frontend**: ${fw}${more("Resume", P.resume)}`;
        },
      },
      {
        keywords: ["python", "c++", "cpp", "javascript", "swift", "do you know"],
        response: () =>
          `Yes — David codes in **Python, C++, JavaScript, and Swift**.${more("Resume", P.resume)}`,
      },
      {
        keywords: ["react", "node", "node.js", "swiftui", "firebase", "tailwind", "cloudinary", "html", "css"],
        response: () =>
          `He works with **React, Node.js, SwiftUI, Firebase, Tailwind**, and Cloudinary.${more("Resume", P.resume)}`,
      },

      // ---- Individual projects ----
      {
        keywords: ["mealfinder", "meal finder", "spoonacular", "recipe app", "recipes", "meal", "groceries", "ingredients", "pantry"],
        response: () => {
          const m = KB.projects.find((x) => /mealfinder/i.test(x.name));
          if (!m) return `MealFinder is David's iOS recipe app.${more("Projects", P.projects)}`;
          return `**${m.name}** (${m.tech}). ${truncate(m.desc, 140)}${m.link ? `\n\n${ext("Watch demo", m.link)}` : ""}${more("all projects", P.projects)}`;
        },
      },
      {
        keywords: ["project clean", "maintenance app", "school maintenance"],
        response: () => {
          const m = KB.projects.find((x) => /project clean/i.test(x.name));
          if (!m) return `Project Clean is a school-maintenance reporting app.${more("Projects", P.projects)}`;
          return `**${m.name}** (${m.tech}). ${truncate(m.desc, 140)}${m.link ? `\n\n${ext("Live site", m.link)}` : ""}${more("all projects", P.projects)}`;
        },
      },
      {
        keywords: ["cravers", "pizza"],
        response: () => {
          const m = KB.projects.find((x) => /cravers|pizza/i.test(x.name));
          if (!m) return `Cravers Pizza is a class project with cart + checkout.${more("Projects", P.projects)}`;
          return `**${m.name}** (${m.tech}). ${truncate(m.desc, 140)}${m.link ? `\n\n${ext("Live site", m.link)}` : ""}${more("all projects", P.projects)}`;
        },
      },
      {
        keywords: ["companion care", "companion", "pet care", "pet health", "pets", "companioncare"],
        response: () => {
          const m = KB.projects.find((x) => /companion/i.test(x.name));
          if (!m) return `Companion Care is a web app connecting users with care services.${more("Projects", P.projects)}`;
          return `**${m.name}** (${m.tech}). ${truncate(m.desc, 140)}${m.link ? `\n\n${ext("Live site", m.link)}` : ""}${more("all projects", P.projects)}`;
        },
      },
      {
        keywords: ["personal website", "this site", "this website", "portfolio site", "this portfolio"],
        response: () => {
          const m = KB.projects.find((x) => /personal (website|portfolio)/i.test(x.name));
          if (!m) return `This site is David's portfolio.${more("Projects", P.projects)}`;
          return `**${m.name}** (${m.tech}). ${truncate(m.desc, 140)}${more("all projects", P.projects)}`;
        },
      },
      {
        keywords: ["project", "projects", "portfolio", "built", "what has he made", "what have you built", "what did you build", "ios", "apps", "side projects"],
        response: () => {
          const list = KB.projects
            .slice(0, 5)
            .map((p) => `• **${p.name}**${p.link ? ` — ${ext("link", p.link)}` : ""}`)
            .join("\n");
          return `David has built **${KB.projects.length} projects**:\n${list}${more("the projects page", P.projects)}`;
        },
      },

      // ---- Experience / Work ----
      {
        keywords: ["experience", "job", "jobs", "work", "intern", "internship", "employment", "career"],
        response: () => {
          const lines = KB.experience.map((e) => `• **${e.role}** at ${e.company} (${e.dates})`).join("\n");
          return `Work experience:\n${lines}${more("Resume", P.resume)}`;
        },
      },
      {
        keywords: ["receptionist", "zhang", "cheng", "medical", "clinic", "it support", "current job"],
        response: () => {
          const e = KB.experience.find((x) => /medical|receptionist/i.test(`${x.role} ${x.company}`));
          if (!e) return `David is a medical receptionist & IT support.${more("Resume", P.resume)}`;
          return `**${e.role}** at ${e.company} (${e.dates}). Handles patient intake, EHR, and IT support.${more("Resume", P.resume)}`;
        },
      },
      {
        keywords: ["camp", "counselor", "summer", "kings bay", "jcc", "syep"],
        response: () => {
          const e = KB.experience.find((x) => /camp/i.test(x.role));
          if (!e) return `Worked as a summer camp counselor in 2021.${more("Resume", P.resume)}`;
          return `**${e.role}** at ${e.company} (${e.dates}). Supervised 25+ campers daily.${more("Resume", P.resume)}`;
        },
      },

      // ---- Leadership ----
      {
        keywords: ["leadership", "club", "clubs", "vp", "vice president", "president", "cssa", "chinese student", "extracurricular", "organization", "board"],
        response: () => {
          if (!KB.leadership.length) return `No leadership roles on record.${more("Resume", P.resume)}`;
          const l = KB.leadership[0];
          return `**${l.role}** at ${l.company} (${l.dates}). Leads a 20+ member exec board planning campus events.${more("Resume", P.resume)}`;
        },
      },

      // ---- Hobbies / Interests ----
      {
        keywords: ["hobby", "hobbies", "fun", "enjoy", "free time", "interest", "interests", "like to do", "what does he like", "what do you like", "what does david like", "outside of work", "outside of coding", "for fun", "passion", "passions"],
        response: () => {
          const items = KB.hobbies.slice(0, 4).map((h) => `• ${h.replace(/\.$/, "")}`).join("\n");
          return `Outside of coding, David likes to:\n${items}${more("his story on About", `${P.about}#Hobbies`)}`;
        },
      },
      {
        keywords: ["food", "nyc food", "restaurant", "restaurants", "eat", "eating", "cuisine", "foodie"],
        response: () =>
          `David loves exploring NYC for new food spots — hotpot in Flushing, Friendsgiving feasts, and Raising Cane's reunions show up in his journal.${more("the journey on About", `${P.about}#Journey`)}`,
      },
      {
        keywords: ["pool", "billiards"],
        response: () =>
          `He plays pool with close friends at night to unwind.${more("his hobbies", `${P.about}#Hobbies`)}`,
      },
      {
        keywords: ["game", "gaming", "games", "play games", "video game", "video games"],
        response: () =>
          `David games with friends at night — his way to relax and laugh.${more("his hobbies", `${P.about}#Hobbies`)}`,
      },
      {
        keywords: ["travel", "trip", "trips", "vacation", "nature", "outdoor"],
        response: () =>
          `He likes traveling to new places, spending time in nature, and has done resort trips with friends.${more("the journey", `${P.about}#Journey`)}`,
      },

      // ---- Hiking ----
      {
        keywords: ["hike", "hiking", "bear mountain", "bull hill", "mountain", "trail", "hiked", "summit"],
        response: () =>
          `David has hiked **Bull Hill** (1,400 ft, Apr 2025) and **Bear Mountain** (1,473 ft, Jul 2025) — the latter took 5 hours with deer sightings along the way.${more("the full stories", `${P.about}#Journey`)}`,
      },

      // ---- Specific journey events ----
      {
        keywords: ["hotpot", "secret santa", "badminton", "christmas hangout", "club hangout", "flushing"],
        response: () =>
          `**Dec 23, 2025** — David's club celebrated Christmas with badminton, Secret Santa, and hotpot in Flushing. The guys finished 21 plates of meat.${more("the full story", `${P.about}#Journey`)}`,
      },
      {
        keywords: ["friendsgiving", "thanksgiving"],
        response: () =>
          `**Nov 30, 2025** — His first-ever Friendsgiving. He cooked a perfect medium steak and played Mafia with new friends.${more("the full story", `${P.about}#Journey`)}`,
      },
      {
        keywords: ["raising cane", "high school friends", "reunion", "old friends"],
        response: () =>
          `**Aug 10, 2025** — He met two high school friends after 4 years at Raising Cane's. They caught up like nothing had changed.${more("the full story", `${P.about}#Journey`)}`,
      },
      {
        keywords: ["kalahari", "resort", "water park"],
        response: () =>
          `**Aug 2024** — David and 3 friends took a 2-day trip to Kalahari Resort — water slides, snacks, and a memorable ding-dong-ditch.${more("the full story", `${P.about}#Journey`)}`,
      },

      // ---- Recent / stories ----
      {
        keywords: ["recent", "recently", "lately", "this year", "this month", "what have you been up to", "story", "stories", "journey", "what did you do", "diary", "journal"],
        response: () => {
          if (!KB.journey.length) return `No journal entries available yet.${more("About", `${P.about}#Journey`)}`;
          const top = KB.journey[0];
          return `Most recently (**${top.date}**): ${truncate(top.text, 200)}${more("more stories on About", `${P.about}#Journey`)}`;
        },
      },

      // ---- Resume / CV ----
      {
        keywords: ["resume", "cv", "download resume", "download", "pdf"],
        response: () =>
          `<a href="${KB.resume}" download style="color:inherit;text-decoration:underline;font-weight:600">Download his resume (PDF) →</a>${more("the full Resume page", P.resume)}`,
      },

      // ---- Contact ----
      {
        keywords: ["phone", "phone number", "call him", "number", "telephone"],
        response: () => {
          if (!KB.phone) return `Best way to reach David is by email: **${KB.email}**.${more("Contact", P.contact)}`;
          return `📞 **${KB.phone}**\n📧 **${KB.email}**${more("Contact", P.contact)}`;
        },
      },
      {
        keywords: ["email", "e-mail", "gmail", "mail him"],
        response: () =>
          `📧 **${KB.email}**${more("the Contact form", P.contact)}`,
      },
      {
        keywords: ["contact", "reach", "hire", "recruiter", "get in touch", "message him", "send a message", "how to contact"],
        response: () => {
          const lines = [`📧 ${KB.email}`];
          if (KB.phone) lines.push(`📞 ${KB.phone}`);
          lines.push(`💼 linkedin.com/in/davidyili`);
          lines.push(`🐙 github.com/Davidyili230`);
          return `Reach David at:\n${lines.join("\n")}${more("the Contact form", P.contact)}`;
        },
      },
      {
        keywords: ["linkedin"],
        response: () => {
          const li = KB.socials.find((s) => s.name === "linkedin");
          return `💼 ${ext("linkedin.com/in/davidyili", li?.url || "https://www.linkedin.com/in/davidyili/")}${more("Contact", P.contact)}`;
        },
      },
      {
        keywords: ["github", "git"],
        response: () => {
          const gh = KB.socials.find((s) => s.name === "github");
          return `🐙 ${ext("github.com/Davidyili230", gh?.url || "https://github.com/Davidyili230")}${more("Projects", P.projects)}`;
        },
      },
      {
        keywords: ["instagram", "ig", "insta"],
        response: () => {
          const ig = KB.socials.find((s) => s.name === "instagram");
          if (!ig) return `David's Instagram isn't listed.${more("Contact", P.contact)}`;
          return `📷 ${ext(ig.url.replace(/^https?:\/\/(www\.)?/, ""), ig.url)}`;
        },
      },
      {
        keywords: ["facebook", "fb"],
        response: () => {
          const fb = KB.socials.find((s) => s.name === "facebook");
          if (!fb) return `David's Facebook isn't listed.${more("Contact", P.contact)}`;
          return `${ext(fb.url.replace(/^https?:\/\/(www\.)?/, ""), fb.url)}`;
        },
      },
      {
        keywords: ["twitter", "x.com"],
        response: () => {
          const t = KB.socials.find((s) => s.name === "twitter");
          if (!t) return `David's Twitter/X isn't listed.${more("Contact", P.contact)}`;
          return `${ext(t.url.replace(/^https?:\/\//, ""), t.url)}`;
        },
      },
      {
        keywords: ["social", "socials", "links", "online", "find you", "find him"],
        response: () =>
          `Find David online:\n${KB.socials
            .map((s) => `• **${s.name[0].toUpperCase() + s.name.slice(1)}**: ${ext(s.url.replace(/^https?:\/\/(www\.)?/, ""), s.url)}`)
            .join("\n")}${more("Contact", P.contact)}`,
      },

      // ---- Greeting / Help ----
      {
        keywords: ["hello", "hi", "hey", "yo", "hiya", "howdy", "help", "what can you do", "menu", "options", "start", "begin"],
        response: () =>
          `Hi! 👋 I'm David's assistant. Ask me about his **projects**, **skills**, **education**, **experience**, **hobbies**, **stories**, or how to **contact** him.`,
      },
    ];
  }

  // ======================== Fuzzy search corpus (fallback) ========================
  // If no intent matches confidently, scan free-text content across all pages for
  // the best snippet to return, with a link to the source page.
  function buildCorpus() {
    const docs = [];

    KB.journey.forEach((j) => {
      docs.push({
        text: j.text,
        prefix: `**${j.date}**`,
        page: `${P.about}#Journey`,
        label: "About — Journey",
      });
    });

    KB.projects.forEach((p) => {
      docs.push({
        text: `${p.name} ${p.tech} ${p.desc}`,
        prefix: `**${p.name}** (${p.tech})`,
        page: P.projects,
        label: "Projects",
        link: p.link,
        topic: p.name,
      });
    });

    for (const project of KB.work || []) {
      project.bullets.forEach(bullet => docs.push({
        text: project.name + " — " + bullet, prefix: "Project experience", page: P.resume + "#Projects", label: "Resume"
      }));
    }
    docs.push({text: Object.values(KB.education).join(" · "), prefix:"Education", page:P.resume, label:"Resume"});
    KB.experience.forEach((e) => {
      docs.push({
        text: `${e.role} ${e.company} ${(e.bullets || []).join(" ")}`,
        prefix: `**${e.role}** at ${e.company}`,
        page: P.resume,
        label: "Resume",
      });
    });

    KB.leadership.forEach((e) => {
      docs.push({
        text: `${e.role} ${e.company} ${(e.bullets || []).join(" ")}`,
        prefix: `**${e.role}** at ${e.company}`,
        page: P.resume,
        label: "Resume",
      });
    });

    KB.hobbies.forEach((h) => {
      docs.push({ text: h, prefix: `Hobby`, page: `${P.about}#Hobbies`, label: "About — Hobbies" });
    });

    if (KB.intro) docs.push({ text: KB.intro, prefix: `About David`, page: `${P.about}#Intro`, label: "About" });
    if (KB.whyDavid) docs.push({ text: KB.whyDavid, prefix: `Why "David"?`, page: `${P.about}#Question`, label: "About" });
    if (KB.about) docs.push({ text: KB.about, prefix: `About David`, page: P.about, label: "About" });

    KB.technicalSkills.forEach((t) => {
      docs.push({ text: `${t.label} ${t.value}`, prefix: `**${t.label}**`, page: P.resume, label: "Resume" });
    });

    return docs;
  }

  const STOPWORDS = new Set(
    "a an and any are as at be been being but by can could did do does doing for from get got had has have he her him his how i if in into is it its just like me my of on or our s she should so some such t than that the their them then there these they this those to too us was we were what when where which who why will with would you your yours yourself".split(
      " "
    )
  );

  function tokenize(s) {
    return (s.toLowerCase().match(/[a-z0-9'+#]+/g) || [])
      .map((t) => t.replace(/^'+|'+$/g, ""))
      .filter((t) => t && !STOPWORDS.has(t) && t.length > 1);
  }

  function fuzzySearch(query) {
    const qTokens = tokenize(query);
    if (!qTokens.length) return null;
    const corpus = buildCorpus();
    let best = null;
    let bestScore = 0;
    for (const doc of corpus) {
      const docText = doc.text.toLowerCase();
      const docTokens = new Set(tokenize(doc.text));
      let score = 0;
      for (const q of qTokens) {
        if (docTokens.has(q)) {
          score += 2; // exact token match
        } else if (docText.includes(q)) {
          score += 1; // substring match (handles plural/stems loosely)
        }
      }
      if (score > bestScore) {
        bestScore = score;
        best = doc;
      }
    }
    if (bestScore < 2) return null; // need at least one solid token hit
    return best;
  }

  // ======================== Matching / response ========================
  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function patternMatches(pattern, msg) {
    const re = new RegExp("(^|[^a-z0-9])" + escapeRegex(pattern) + "([^a-z0-9]|$)", "i");
    return re.test(msg);
  }

  function getResponse(input, matched) {
    const msg = input.toLowerCase().trim();

    // 1) Intent matching — best-scoring fact wins.
    const intents = buildIntents();
    let best = null;
    let bestScore = 0;
    for (const intent of intents) {
      let score = 0;
      for (const k of intent.keywords) {
        if (patternMatches(k, msg)) score += k.length;
      }
      if (score > bestScore) {
        bestScore = score;
        best = intent;
      }
    }
    if (best && bestScore >= 3) return best.response();

    // 2) Fuzzy fallback — free-text search across all KB content.
    const hit = matched?.similarity >= .49 ? matched : fuzzySearch(input);
    if (hit) {
      const linkRow = hit.link
        ? `\n\n${ext("Open link", hit.link)} · ${linkTo(`More on ${hit.label}`, hit.page)}`
        : `\n\n${linkTo(`More on ${hit.label}`, hit.page)}`;
      return `${hit.prefix}: ${truncate(hit.text, 200)}${linkRow}`;
    }

    // 3) Default.
    return `I'm not sure about that one! Try asking about David's **projects**, **skills**, **hobbies**, **education**, **experience**, **stories**, or **contact info**. 😊`;
  }

  function formatBotText(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>");
  }

  // ======================== Widget UI ========================
  const MAX_INPUT_LEN = 300;
  const HISTORY_KEY = "davidChatHistory";
  const HISTORY_MAX = 40;

  function loadHistory() {
    try {
      const raw = sessionStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveHistory(history) {
    try {
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-HISTORY_MAX)));
    } catch {
      /* quota or disabled storage — silently skip */
    }
  }

  function createWidget() {
    let ready;

    const widget = document.createElement("div");
    widget.id = "chat-widget";

    const bubbleWrap = document.createElement("div");
    bubbleWrap.className = "chat-bubble-wrap";

    const bubble = document.createElement("button");
    bubble.className = "chat-bubble-btn";
    bubble.setAttribute("aria-label", "Open chat assistant");
    bubble.setAttribute("aria-expanded", "false");
    bubble.setAttribute("aria-controls", "chat-window");
    // Pip is drawn on a 32-pixel grid. Animate individual parts to keep edges crisp.
    const chatIcon = `<svg class="pip" aria-hidden="true" shape-rendering="crispEdges" viewBox="0 0 32 32">
      <g class="pip-tail">
        <path fill="#241c46" d="M23 27h4v-4h2v-7h-3v-2h-3v6h2v3h-2z"/>
        <path fill="#ab8bec" d="M24 26h2v-4h2v-5h-3v-2h-1v4h2v4h-2z"/>
        <path fill="#ffdfb6" d="M24 15h2v2h2v2h-4z"/>
      </g>
      <path fill="#211938" d="M5 28v-7h2v-2H5v-2H3V9h2V3h5v2h2v2h6V5h2V3h5v6h2v8h-2v2h-2v2h2v7h-2v2H6v-2z"/>
      <path fill="#b69aff" d="M5 16v-6h2V5h2v2h2v2h8V7h2V5h2v5h2v6h-2v2h-2v2H9v-2H7v-2z"/>
      <path fill="#ffe1ee" d="M7 10V7h2v3zm14 0V7h2v3z"/>
      <path fill="#ece4ff" d="M9 11h12v1h2v5h-3v2H10v-2H7v-5h2z"/>
      <g class="pip-eyes" fill="#2b1d49"><path d="M10 12h2v4h-2zm8 0h2v4h-2z"/></g>
      <path fill="#fd97b5" d="M8 16h3v1H8zm11 0h3v1h-3z"/>
      <path fill="#33234e" d="M14 15h2v1h-2zm-1 1h1v1h-1zm3 0h1v1h-1z"/>
      <path fill="#8360e7" d="M8 21h14v2h1v4H7v-4h1z"/>
      <path fill="#75f2d4" d="M9 20h12v2H9zm9 2h3v4h-3z"/>
      <path fill="#e6daff" d="M8 26h4v2H8zm10 0h4v2h-4z"/>
    </svg>`;
    bubble.title = "Ask Pip about David";
    bubble.innerHTML = chatIcon;
    bubbleWrap.appendChild(bubble);

    const chatWin = document.createElement("div");
    chatWin.className = "chat-window";
    chatWin.id = "chat-window";
    chatWin.setAttribute("role", "dialog");
    chatWin.setAttribute("aria-label", "Chat with David's assistant");

    const header = document.createElement("div");
    header.className = "chat-header";
    header.innerHTML = `
      <div class="chat-header-info">
        ${chatIcon}
        <div>
          <strong>Pip · David’s assistant</strong>
          <div class="chat-subtitle">Search David’s portfolio</div>
        </div>
      </div>
      <button class="chat-close-btn" aria-label="Close chat">✕</button>
    `;

    const msgs = document.createElement("div");
    msgs.className = "chat-messages";
    msgs.setAttribute("role", "log");
    msgs.setAttribute("aria-live", "polite");

    const quickReplies = document.createElement("div");
    quickReplies.className = "quick-replies";
    ["About David", "Projects", "Hobbies", "Contact"].forEach((label) => {
      const btn = document.createElement("button");
      btn.className = "quick-reply-btn";
      btn.textContent = label;
      btn.addEventListener("click", () => sendMessage(label));
      quickReplies.appendChild(btn);
    });

    const inputArea = document.createElement("div");
    inputArea.className = "chat-input-area";
    const input = document.createElement("input");
    input.className = "chat-input";
    input.type = "text";
    input.placeholder = "Ask something...";
    input.maxLength = MAX_INPUT_LEN;
    input.setAttribute("aria-label", "Chat message input");
    const sendBtn = document.createElement("button");
    sendBtn.className = "chat-send-btn";
    sendBtn.setAttribute("aria-label", "Send message");
    sendBtn.innerHTML = icon("up");
    inputArea.appendChild(input);
    inputArea.appendChild(sendBtn);

    const aiBar=document.createElement('div');
    aiBar.className='pip-mode';
    aiBar.innerHTML='<span role="status">On-device search</span><button hidden></button>';
    const modeLabel=aiBar.querySelector('span');
    const modeButton=aiBar.querySelector('button');
    let generative=false, capability, running;
    function setMode() {
      modeLabel.textContent=generative?'On-device AI · Check answers':'On-device search';
      modeButton.hidden=!['available','downloadable','downloading'].includes(capability);
      modeButton.textContent=generative?'Use search':capability==='available'?'Enable AI':'Set up AI';
    }
    modeButton.onclick=()=>{
      if(running){running.abort();return;}
      if(!generative && capability!=='available' && !confirm("Your browser may need to download a model of several GB. Continue on this device?"))return;
      generative=!generative;
      setMode();
      if(generative && capability!=='available')modeLabel.textContent='Model downloads on your next question';
    };
    chatWin.appendChild(header);
    chatWin.appendChild(aiBar);
    chatWin.appendChild(msgs);
    chatWin.appendChild(quickReplies);
    chatWin.appendChild(inputArea);
    chatWin.hidden = true;
    widget.appendChild(chatWin);
    widget.appendChild(bubbleWrap);

    document.body.appendChild(widget);

    // Below desktop widths, leave the reading area free of floating controls.
    const compact = matchMedia("(max-width: 1100px)");
    function placeLauncher() {
      if (compact.matches) document.querySelector(".tools").prepend(bubbleWrap);
      else widget.appendChild(bubbleWrap);
    }
    compact.addEventListener("change", placeLauncher);
    placeLauncher();

    let history = loadHistory();
    let isResponding = false;
    let typingEl = null;

    if (history.length === 0) {
      const greetingMsg =
        "Hi, I’m Pip! I can help you find David’s projects, skills, or stories. Try asking me about a project demo.";
      history.push({ text: greetingMsg, type: "bot" });
      saveHistory(history);
    }
    history.forEach((m) => renderMessage(m.text, m.type));

    function setOpen(open, restoreFocus = true) {
      chatWin.hidden = !open;
      bubble.innerHTML = open ? icon("close") : chatIcon;
      bubble.title = open ? "Close chat" : "Ask Pip about David";
      bubble.setAttribute("aria-label", open ? "Close chat assistant" : "Open chat assistant");
      bubble.setAttribute("aria-expanded", String(open));
      if (open) {
        if(!ready){
          ready=loadKnowledge();
          portfolioAI.availability().then(value=>{capability=value;setMode();});
        }
        msgs.scrollTop = msgs.scrollHeight;
        input.focus();
        setMenu(false);
      } else if (restoreFocus) {
        bubble.focus();
      }
    }

    const avatar = header.querySelector(".pip");
    header.addEventListener("pointermove", event => {
      const box = avatar.getBoundingClientRect();
      const dx = event.clientX - box.left - box.width / 2;
      avatar.querySelector(".pip-eyes").style.translate = Math.abs(dx) < 10 ? "0" : (dx > 0 ? "1px" : "-1px");
    });
    header.addEventListener("pointerleave", () => avatar.querySelector(".pip-eyes").style.translate = "");
    input.addEventListener("input", () => avatar.classList.toggle("listening", Boolean(input.value)));

    bubble.addEventListener("click", () => {
      setOpen(chatWin.hidden);
    });

    header.querySelector(".chat-close-btn").addEventListener("click", () => {
      setOpen(false);
    });

    document.addEventListener("click", event => {
      if (!chatWin.hidden && !event.composedPath().includes(bubble) && !chatWin.contains(event.target)) {
        setOpen(false, false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !chatWin.hidden) {
        setOpen(false);
      }
    });

    sendBtn.addEventListener("click", submit);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submit();
    });

    function submit() {
      if (isResponding) return;
      const val = input.value.trim();
      if (!val) return;
      input.value = "";
      sendMessage(val);
    }

    function renderMessage(text, type) {
      const div = document.createElement("div");
      div.className = `chat-message ${type}`;
      if (type === "user" || type === "local") {
        div.textContent = text;
      } else {
        div.innerHTML = formatBotText(text);
      }
      msgs.appendChild(div);
      msgs.scrollTop = msgs.scrollHeight;
    }

    function addMessage(text, type) {
      renderMessage(text, type);
      history.push({ text, type });
      saveHistory(history);
    }

    function showTyping() {
      if (typingEl) return typingEl;
      const el = document.createElement("div");
      el.className = "typing-indicator";
      el.setAttribute("aria-label", "Assistant is typing");
      el.innerHTML =
        '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
      msgs.appendChild(el);
      msgs.scrollTop = msgs.scrollHeight;
      typingEl = el;
      return el;
    }

    async function sendMessage(text) {
      if (isResponding) return;
      const trimmed = text.slice(0, MAX_INPUT_LEN);
      addMessage(trimmed, "user");
      isResponding = true;
      input.readOnly = true;
      sendBtn.disabled = true;
      avatar.classList.remove("listening");
      avatar.classList.add("thinking");
      showTyping();
      try {
        await ready;
        const docs=buildCorpus();
        let matches=[];
        try {
          const rank=await portfolioAI.ranker();
          const followUp=/\b(it|that project|its|that app|that role|the same)\b/i.test(trimmed);
          const previousQuestion=followUp && history.filter(m=>m.type==='user').at(-2)?.text;
          matches=rank(previousQuestion ? previousQuestion+' '+trimmed : trimmed,docs);
        } catch {modeLabel.textContent="Keyword search · Local model unavailable";}
        if(generative){
          running=new AbortController();
          modeButton.textContent="Cancel";
          modeLabel.textContent="Thinking on this device…";
          const timer=setTimeout(()=>running?.abort(),capability==='available'?30000:180000);
          try {
            const previous=history.filter(m=>m.type==='user').slice(-3,-1).map(m=>m.text);
            const facts=[
              KB.name, KB.about, KB.location, KB.email,
              ...KB.projects.map(p=>p.name+" — "+p.tech),
              ...KB.technicalSkills.map(s=>s.label+" — "+s.value),
              ...matches.slice(0,5).map(m=>m.text.slice(0,640))
            ];
            const answer=await portfolioAI.generate(trimmed,facts,previous,running.signal,
              percent=>modeLabel.textContent='Downloading model · '+percent+'%');
            capability='available';
            addMessage(answer,'local');
            if(matches.length) addMessage(linkTo('Related '+matches[0].label,matches[0].page),'bot');
            setMode();
            return;
          }catch{
            generative=false;
            setMode();
            modeLabel.textContent=running.signal.aborted?'AI stopped · Search results':'AI unavailable · Search results';
          }finally{clearTimeout(timer);running=null;}
        }
        addMessage(getResponse(trimmed,matches[0]),"bot");
      }catch{
        addMessage("I couldn’t load that answer. Try another question or open the Projects page.","bot");
      }finally{
        typingEl?.remove();
        typingEl=null;
        avatar.classList.remove("thinking");
        avatar.classList.add("answered");
        setTimeout(() => avatar.classList.remove("answered"), 650);
        isResponding = false;
        input.readOnly = false;
        sendBtn.disabled = false;
        if (!chatWin.hidden && widget.contains(document.activeElement)) input.focus();
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createWidget);
  } else {
    createWidget();
  }
})();
