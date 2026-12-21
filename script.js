const SOCIAL_ICON_SVGS = {
  facebook: `<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>`,
  github: `<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>`,
  instagram: `<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>`,
  linkedin: `<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>`,
  twitter: `<path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/>`,
};

const icons = {
  ...SOCIAL_ICON_SVGS,
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon: '<path d="M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  file: '<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6"/>',
  email: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  right: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  down: '<path d="M12 3v18m-7-7 7 7 7-7"/>',
  up: '<path d="M12 21V3m-7 7 7-7 7 7"/>',
  download: '<path d="M12 2v13m-6-6 6 6 6-6M3 15v6h18v-6"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
  send: '<path d="m3 10 18-7-7 18-3-8-8-3Zm8 3L21 3"/>',
  folder: '<path stroke="none" fill="currentColor" fill-rule="evenodd" d="M1 4h9v2h3v1h9v2H3v10h18v-8h2v10H1zM3 6v1h6V6z"/><path stroke="none" fill="currentColor" opacity=".36" d="M3 9h18v10H3z"/>',
};
const $ = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));

function syncTheme() {
  const dark = document.documentElement.classList.contains('dark');
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon');
  $('#theme').setAttribute('aria-label', label);
  $('#theme').title = label;
}
syncTheme();
$('#theme').onclick = () => {
  const dark = document.documentElement.classList.toggle('dark');
  syncTheme();
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
};

const menu = $('#menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.innerHTML = icon(open ? 'close' : 'menu');
  $('#navigation').classList.toggle('open', open);
  if (open) $('#navigation a').focus();
}
menu.onclick = () => setMenu(!$('#navigation').classList.contains('open'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#navigation').classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
for (const type of ['click', 'focusin']) {
  document.addEventListener(type, event => {
    if (!event.composedPath().includes(menu) && !event.target.closest('#navigation') && $('#navigation').classList.contains('open')) setMenu(false);
  });
}

if ($('#ny-time')) {
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
  });
  function tick() { $('#ny-time').textContent = clock.format(new Date()); }
  tick();
  setInterval(tick, 10000);
}

// Keep one data source for the page and assistant.
const requests = new Map();
function loadData(name) {
  if (!requests.has(name)) {
    requests.set(name, fetch('data/' + name + '.json').then(response => {
      if (!response.ok) throw new Error(response.statusText);
      return response.json();
    }).catch(error => {
      requests.delete(name);
      throw error;
    }));
  }
  return requests.get(name);
}

async function renderData(target, name, render) {
  if (!target) return;
  target.setAttribute('aria-busy', 'true');
  try {
    render(await loadData(name));
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch (error) {
    console.error(error);
    target.innerHTML = '<p role="alert">This section couldn’t load. <button class="retry">Try again</button></p>';
    target.querySelector('button').onclick = () => renderData(target, name, render);
  } finally {
    target.setAttribute('aria-busy', 'false');
  }
}

loadData('sidebar').then(({ profile, socials, copyright }) => {
  $('#copyright').textContent = '© ' + copyright;
  const links = new Map(socials.map(s => [s.name, s.url]));
  links.set('email', 'mailto:' + profile.email);
  const labels = { github: 'GitHub', linkedin: 'LinkedIn', email: 'Email David', instagram: 'Instagram', facebook: 'Facebook', twitter: 'Twitter / X' };
  document.querySelectorAll('[data-socials]').forEach(row => {
    for (const name of row.dataset.socials.split(' ')) {
      if (!links.has(name)) continue;
      const a = document.createElement('a');
      a.href = links.get(name);
      a.title = labels[name];
      a.setAttribute('aria-label', labels[name]);
      a.innerHTML = icon(name);
      row.append(a);
    }
  });
}).catch(() => {
  document.querySelectorAll('[data-socials]').forEach(row => {
    row.innerHTML = '<a href="contact.html">Contact David</a>';
  });
});


// The JSON files remain the source of record. These covers and short captions
// are for browsing, with the full descriptions available in the detail view.
const showcase = {
  'Companion Care': ['care', 'A place to manage pet care, get guidance, and connect with other pet owners.'],
  'MealFinder (iOS)': ['meal', 'Find recipes for the ingredients you have on hand, right from your iPhone.'],
  'Project Clean': ['clean', 'Students report maintenance issues and school staff track them through resolution.'],
  'Cravers Pizza': ['pizza', 'Browse a pizza menu, build a cart, and calculate the total at checkout.'],
  'Personal Website': ['night', 'My portfolio, photo journal, and interactive guide to my work.']
};
const chips = tech => `<ul class="chips">${tech.map(t => `<li>${t}</li>`).join('')}</ul>`;
const art = project => `img/art/${showcase[project.title]?.[0] || 'day'}.webp`;
const dateLabel = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { dateStyle: 'medium' });
const newTab = 'target="_blank" rel="noopener noreferrer"';

function showDetail(content) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby', 'detail-title');
  dialog.innerHTML = `<button class="icon-button close" aria-label="Close" autofocus>${icon('close')}</button>${content}`;
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
}

function showProject(project) {
  const { title, status, updated, link, tech, description } = project;
  const action = status === 'Video Demo' ? 'Watch demo' : 'Visit site';
  showDetail(`<article>
    <img src="${art(project)}" alt="">
    <div class="detail-body">
      <p class="meta">${status} · Updated ${dateLabel(updated)}</p>
      <h2 id="detail-title">${title}</h2>
      <p>${description}</p>
      ${chips(tech)}
      <div class="actions">
        <a class="button" href="${link}" ${newTab}>${action} ${icon('external')}</a>
        ${title === 'Personal Website' ? `<a class="more" href="https://github.com/Davidyili230/Personal-Website" ${newTab}>Source code ${icon('github')}</a>` : ''}
      </div>
    </div>
  </article>`);
}

const grid = $('#projectsGrid');
renderData(grid, 'projects', ({ projects, lastUpdated }) => {
  const heading = $('#featured') ? 'h3' : 'h2';
  function draw(list) {
    grid.innerHTML = list.map(({ title, tech, description }, i) => `
      <article class="project">
        <div class="cover"><img src="${art(list[i])}" alt="" loading="lazy"></div>
        <div class="project-body">
          <${heading}><button aria-haspopup="dialog">${title} ${icon('right')}</button></${heading}>
          <p>${showcase[title]?.[1] || description}</p>
          ${chips(tech)}
        </div>
      </article>`).join('');
    grid.querySelectorAll('button').forEach((button, i) => button.onclick = () => showProject(list[i]));
  }
  if ($('#featured')) {
    const selected = Object.keys(showcase).slice(0, 3)
      .map(title => projects.find(p => p.title === title)).filter(Boolean);
    draw(selected.length ? selected : projects.slice(0, 3));
    return;
  }
  $('#updated').textContent = 'Last updated ' + dateLabel(lastUpdated);
  const ios = project => project.tech.includes('SwiftUI');
  const filters = { All: projects, Web: projects.filter(p => !ios(p)), iOS: projects.filter(ios) };
  $('#filters').replaceChildren();
  for (const [label, list] of Object.entries(filters)) {
    const button = document.createElement('button');
    button.textContent = label + ' (' + list.length + ')';
    button.setAttribute('aria-pressed', String(label === 'All'));
    button.onclick = () => {
      $('#filters [aria-pressed="true"]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      draw(list);
    };
    $('#filters').append(button);
  }
  draw(projects);
});

function photo(src, alt = '') {
  if (!src) return '';
  const img = document.createElement('img');
  const base = src.split('/').pop().split('.')[0].toLowerCase();
  img.src = `img/optimized/${base}.webp`;
  img.dataset.original = src;
  img.loading = 'lazy';
  img.alt = alt;
  return img.outerHTML;
}
document.addEventListener('error', event => {
  const img = event.target;
  if (img.dataset?.original) {
    img.src = img.dataset.original;
    delete img.dataset.original;
  }
}, true);

renderData($('#stories'), 'about', ({ sections: { intro, whyDavid, journey, hobbies } }) => {
  const entries = journey.items.filter(entry => entry.title || entry.text);
  $('#stories').innerHTML = `
    <section class="chapter" id="Intro">
      ${photo('img/profile/profile.jpg', 'David at a Hunter College event')}
      <div><h2>Yi “David” Li</h2><p>${intro.p1}</p><p>${intro.p2}</p><p>${intro.p3}</p></div>
    </section>
    <section class="chapter" id="Question">
      <div><h2>${whyDavid.title}</h2>${whyDavid.p.map(p => `<p>${p}</p>`).join('')}</div>
      <div class="snapshots">${photo(whyDavid.photo, 'David by the New York skyline') }${photo(intro.photo, 'David as a child')}</div>
    </section>
    <section class="journal" id="Journey">
      <h2>Photo journal</h2>
      ${entries.map(entry => `<button aria-haspopup="dialog">
        ${photo(entry.photo) || `<span class="placeholder">${icon('file')}</span>`}
        <span><span class="meta">${entry.date}</span>${entry.title}</span>${icon('right')}
      </button>`).join('')}
    </section>
    <section id="Hobbies">
      <h2>In my free time</h2>
      <div class="hobbies">${hobbies.items.map(item => `<figure>${photo(item.photo)}<figcaption>${item.text}</figcaption></figure>`).join('')}</div>
    </section>`;
  document.querySelectorAll('.journal button').forEach((button, index) => {
    const entry = entries[index];
    button.onclick = () => showDetail(`<article class="entry">
      ${photo(entry.photo, entry.title)}
      <div class="detail-body"><p class="meta">${entry.date}</p>
      <h2 id="detail-title">${entry.title}</h2><p>${entry.text}</p></div>
    </article>`);
  });
});

renderData($('#resume'), 'resume', data => {
  const { header, education } = data;
  $('#pdf').href = header.download.href;
  const roles = items => items.map(item => `
    <article><div class="row"><h3>${item.role || item.name}</h3><span class="meta">${item.dates}</span></div>
    ${item.company ? `<p>${item.company} · ${item.location}</p>` : ''}
    <ul>${item.bullets.map(b => `<li>${b}</li>`).join('')}</ul></article>`).join('');
  const sections = [
    ['Summary', 'Summary', `<p>${data.summary}</p>`],
    ['Experience', 'Experience', roles(data.experience)],
    ['Projects', 'Projects', roles(data.projects)],
    ['Technical-Skills', 'Technical skills', `<dl>${data.technicalSkills.map(s => `<dt>${s.label}</dt><dd>${s.value}</dd>`).join('')}</dl>`],
    ['Education', 'Education', `<div class="row"><h3>${education.school}</h3><span class="meta">${education.grad}</span></div><p>${education.degree} · ${education.city}</p>`],
    ['Certifications', 'Certifications', data.certifications.map(c => `<article><div class="row"><h3>${c.title}</h3><span class="meta">${c.date}</span></div>${c.detail}</article>`).join('')],
    ['Extracurricular', 'Leadership', roles(data.leadershipExtracurricular)]
  ];
  $('#resume').innerHTML = `
    <nav class="jump" aria-label="Resume sections">${sections.map(([id, title]) => `<a href="#${id}">${title}</a>`).join('')}</nav>
    <div>
      <h2>${header.nameLine}</h2><p>${header.location}</p>
      <div class="contact-list">${header.contacts.filter(c => !c.download).map(c => `<a href="${c.href}">${c.text}</a>`).join('')}</div>
      ${sections.map(([id, title, body]) => `<section id="${id}"><h2>${title}</h2>${body}</section>`).join('')}
    </div>`;
});

const form = $('form');
if (form) {
  $('#copy').onclick = async () => {
    const email = $('.methods a').textContent.trim();
    try {
      await navigator.clipboard.writeText(email);
      $('#copy-status').textContent = 'Email address copied.';
    } catch {
      $('#copy-status').textContent = 'Select the email address above to copy it manually.';
    }
  };
  const count = () => $('#counter').textContent = form.elements.message.value.length + ' / 500';
  form.oninput = count;
  window.addEventListener('pageshow', count);
  form.onsubmit = async event => {
    event.preventDefault();
    const submit = $('button[type="submit"]');
    if (submit.disabled) return;
    const result = $('#result');
    const body = new FormData(form);
    submit.disabled = true;
    result.textContent = 'Sending…';
    const fields = form.querySelectorAll('input, textarea');
    fields.forEach(field => field.readOnly = true);
    try {
      const response = await fetch(form.action, {
        method: 'POST', headers: { Accept: 'application/json' }, body, signal: AbortSignal.timeout(20000)
      });
      if (!response.ok) throw new Error('Submission failed');
      form.reset();
      count();
      result.textContent = 'Thanks! Your message was sent.';
    } catch {
      result.textContent = 'Couldn’t confirm delivery. Your message is still here. Try again or email me directly.';
    } finally {
      submit.disabled = false;
      fields.forEach(field => field.readOnly = false);
    }
  };
}
