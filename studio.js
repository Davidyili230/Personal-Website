// The recruiter view reads the same résumé and project records as the portfolio.
renderData($('#shortlist'), 'projects', ({projects}) => {
  const selected = Object.keys(showcase).slice(0,3).map(name=>projects.find(p=>p.title===name)).filter(Boolean);
  $('#shortlist').innerHTML = selected.map(project => `
    <button class="short-project" aria-haspopup="dialog">
      <img src="${art(project)}" alt="">
      <span><strong>${project.title}</strong><span>${showcase[project.title][1]}</span>
      <span class="meta">${project.tech.join(' · ')}</span></span>
      ${icon('right')}
    </button>`).join('');
  document.querySelectorAll('.short-project').forEach((button,i) => button.onclick = () => showProject(selected[i]));
});

renderData($('#qualifications'), 'resume', data => {
  const {education, header, technicalSkills, experience, leadershipExtracurricular} = data;
  $('#pdf').href = header.download.href;
  $('#roles').innerHTML = [...experience, ...leadershipExtracurricular].map(role => `
    <article><h3>${role.role}</h3><p>${role.company}</p>
      <p class="meta">${role.location} · ${role.dates}</p>
      <p>${role.bullets[0]}</p>
    </article>`).join('') + '<a class="more" href="resume.html">Read full resume ' + icon('right') + '</a>';
  $('#qualifications').innerHTML = `<section><h2>Technical skills</h2>
    <dl>${technicalSkills.map(s=>`<dt>${s.label}</dt><dd>${s.value}</dd>`).join('')}</dl></section>
    <section><h2>Education</h2><strong>${education.school}</strong><p>${education.degree}</p>
    <p class="meta">${education.grad}</p></section>
    <section><h2>Connect</h2>${header.contacts.filter(c=>['email','github','linkedin'].includes(c.alt))
      .map(c=>`<a href="${c.href}">${icon(c.alt)} ${c.text}</a>`).join('')}</section>`;
});

// This is a portfolio navigator. Only the commands below are recognized.
function openTerminal() {
  if ($('dialog[open]')) return;
  if ($('#chat-window:not([hidden])')) $('.chat-close-btn').click();
  if ($('#navigation.open')) setMenu(false);
  const dialog = showDetail(`<section class="terminal">
    <h2 id="detail-title">david@brooklyn <span>~/portfolio</span></h2>
    <div role="log" aria-label="Command output" tabindex="0"></div>
    <div class="prompt"><span aria-hidden="true">❯</span><input placeholder="Type a command" aria-label="Portfolio command" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="100">
    <button aria-label="Run command">${icon('right')}</button></div>
    <div class="command-list"></div>
  </section>`);
  dialog.className = 'console';
  const log = dialog.querySelector('[role="log"]');
  const input = dialog.querySelector('input');
  const history = [];
  let cursor = 0;
  function line(text, href, type) {
    const el = document.createElement(href ? 'a' : 'div');
    if (href) el.href = href;
    if (type) el.className = type;
    el.textContent = text;
    log.append(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }
  const commands = {
    help() { line('Available commands'); line(Object.keys(commands).join('  ·  ')); line('↑ ↓ history   ·   Esc close'); },
    lab() { line('Open the Engineering Lab →', 'lab.html'); },
    async whoami() {
      const {profile} = await loadData('sidebar');
      line(profile.name);
      line(profile.about);
      line('Read my story →', 'about.html');
    },
    async projects() {
      const {projects} = await loadData('projects');
      for (const project of projects) line(project.title + ' ↗', project.link);
      line('Try the demos →', 'projects.html');
    },
    async skills() {
      const {technicalSkills} = await loadData('resume');
      for (const skill of technicalSkills) line(skill.label + ' — ' + skill.value);
    },
    async resume() {
      const {header} = await loadData('resume');
      line('Open resume →', 'resume.html');
      line('Download PDF ↓', header.download.href).download = '';
    },
    contact() { line('Send David a message →', 'contact.html'); },
    recruiter() { line('Open recruiter view →', 'recruiter.html'); },
    clear() { log.replaceChildren(); },
    exit() { dialog.close(); }
  };
  async function run(value) {
    const cmd = value.trim().toLowerCase();
    if (!cmd || input.readOnly) return;
    input.value = '';
    history.push(cmd);
    cursor = history.length;
    line('❯ ' + cmd, null, 'echo');
    input.readOnly = true;
    try {
      if (Object.hasOwn(commands, cmd)) await commands[cmd]();
      else line('Unknown command. Type help to see what works.');
    } catch {
      line('Couldn’t load that record. Check your connection and try again.');
    } finally {
      input.readOnly = false;
      if (dialog.open) input.focus();
    }
  }
  dialog.querySelector('.prompt button').onclick = () => run(input.value);
  input.onkeydown = event => {
    if (event.isComposing) return;
    if (event.key === 'Enter') run(input.value);
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      cursor = Math.max(0, Math.min(history.length, cursor + (event.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[cursor] || '';
    }
  };
  for (const cmd of Object.keys(commands)) {
    const button = document.createElement('button');
    button.textContent = cmd;
    button.onclick = () => run(cmd);
    dialog.querySelector('.command-list').append(button);
  }
  line('Welcome to David’s portfolio. Try whoami or choose a command below.');
  input.focus();
}
$('.terminal-trigger').onclick = openTerminal;
document.addEventListener('keydown', event => {
  if (event.key !== '\u0060' || event.repeat || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.closest('input, textarea, select, [contenteditable], dialog')) return;
  event.preventDefault();
  openTerminal();
});
