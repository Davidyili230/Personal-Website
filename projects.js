// Each demo is an isolated reproduction of one workflow. Nothing is submitted.
const studies = {
  'Companion Care': {
    problem: 'A household with several pets needs to keep reminders and care history attached to the right animal.',
    built: 'I worked on a React and Node.js app with a five-person team. I modeled relationships between owners and pets in Firestore and protected access to records with authenticated routes.',
    result: 'Owners can switch between pets, check reminders, and review care history. I kept API response times below 200 ms under live traffic.',
    demo: petDemo
  },
  'MealFinder (iOS)': {
    problem: 'A fridge full of ingredients is a difficult starting point when a recipe app expects a dish name.',
    built: 'I built the ingredient search in SwiftUI and used the Spoonacular API for recipe data. Filters narrow the results before the user opens a recipe.',
    result: 'Someone with a few ingredients can compare matching dishes and read the steps without leaving the app. I recorded the iOS workflow for the video demo.',
    demo: recipeDemo
  },
  'Project Clean': {
    problem: 'When a classroom needs a repair, the person reporting it and the staff member fixing it need different controls and the same status.',
    built: 'I designed a reporting flow with a student view and a separate staff dashboard. Students and professors can submit issues. Staff can update and resolve them.',
    result: 'Both sides see status changes without refreshing, so a student can follow a repair from the first report to resolution.',
    demo: reportDemo
  },
  'Cravers Pizza': {
    problem: 'A restaurant menu needs to keep the order total accurate as people change their minds.',
    built: 'For a Hunter College web development course, I built a React menu and shopping cart with a slideshow and checkout calculations.',
    result: 'Customers can edit quantities and see an updated price before checkout.',
    demo: cartDemo
  },
  'Personal Website': {
    problem: 'A hiring manager may have a minute to review my work. Friends visiting the same site might want to read a hiking story.',
    built: 'I separated content into JSON files and used vanilla JavaScript to present the same material in project cards, a recruiter view, and a searchable chat assistant.',
    result: 'Visitors can take a short path to my résumé or explore a project demo, photo journal, and Brooklyn skyline without creating an account.',
    demo: portfolioDemo
  }
};

function showProject(project, tryFirst = false) {
  const {title, status, updated, link, tech, description} = project;
  const study = studies[title];
  const action = status === 'Video Demo' ? 'Watch demo' : 'Visit site';
  const dialog = showDetail(`<article class="case">
    <div class="case-art"><img src="${art(project)}" alt="">
      <h2 id="detail-title">${title}</h2>
    </div>
    <div class="case-controls">
      <div role="group" aria-label="Project view">
        <button data-view="story">Case study</button>
        ${study ? '<button data-view="demo">Try demo</button><button data-view="system">Architecture</button>' : ''}
      </div>
      <a class="more" href="${link}" ${newTab}>${action} ${icon('external')}</a>
    </div>
    <section class="case-story">
      <div class="meta">${status} · Updated ${dateLabel(updated)}</div>
      ${chips(tech)}
      ${study ? `<h3>The problem</h3><p>${study.problem}</p>
        <h3>What I built</h3><p>${study.built}</p>
        <h3>The result</h3><p>${study.result}</p>` : `<p>${description}</p>`}
      ${study ? `<p><a class="more" href="lab.html#journey/${showcase[title][0]}">Explore project journey ${icon('right')}</a></p>` : ''}
      ${title === 'Personal Website' ? `<a class="more" href="https://github.com/Davidyili230/Personal-Website" ${newTab}>Source code ${icon('github')}</a>` : ''}
    </section>
    <section class="architecture" hidden></section>
    <section class="case-demo" hidden>
      <div class="demo-head"><span>Interactive sample · Local only</span><button class="more reset">Reset</button></div>
      <div class="sandbox"></div>
    </section>
  </article>`);
  dialog.className = 'project-dialog';
  const sandbox = dialog.querySelector('.sandbox');
  const views = dialog.querySelectorAll('[data-view]');
  const system = dialog.querySelector('.architecture');
  function switchView(view) {
    views.forEach(b => b.setAttribute('aria-pressed', String(view === b.dataset.view)));
    dialog.querySelector('.case-story').hidden = view !== 'story';
    dialog.querySelector('.case-demo').hidden = view !== 'demo';
    system.hidden = view !== 'system';
    if (system.hidden) system.dispatchEvent(new Event('hide-flow'));
    if (view === 'demo' && !sandbox.hasChildNodes()) study.demo(sandbox);
    if (view === 'system' && !system.hasChildNodes()) renderSystem(system, title);
    dialog.scrollTop = 0;
  }
  views.forEach(b => b.onclick = () => switchView(b.dataset.view));
  dialog.querySelector('.reset').onclick = () => study.demo(sandbox);
  switchView(study && tryFirst ? 'demo' : 'story');
}

function petDemo(root) {
  const pets = [
    {name:'Maple', kind:'Golden retriever', tasks:['Morning walk', 'Refill water bowl', 'Evening brush']},
    {name:'Mochi', kind:'Tabby cat', tasks:['Breakfast', 'Clean litter box', 'Playtime']}
  ];
  root.innerHTML = `<h3>Today’s care</h3><p>Switch pets and check off a reminder.</p>
    <div class="choices">${pets.map(p => `<button>${p.name}</button>`).join('')}</div>
    ${pets.map(p => `<div class="pet-tasks">
      <div class="demo-line"><strong>${p.kind}</strong><output></output></div>
      <progress max="3" value="0" aria-label="${p.name} care progress"></progress>
      ${p.tasks.map(t => `<label><input type="checkbox"><span>${t}</span></label>`).join('')}
    </div>`).join('')}`;
  const buttons = root.querySelectorAll('button');
  const panels = root.querySelectorAll('.pet-tasks');
  panels.forEach((panel,i) => {
    function update() {
      const count = panel.querySelectorAll('input:checked').length;
      panel.querySelector('progress').value = count;
      panel.querySelector('output').textContent = count === 3 ? 'All done!' : `${count} of 3 done`;
    }
    panel.onchange = update;
    buttons[i].onclick = () => panels.forEach((el,j) => {
      el.hidden = i !== j;
      buttons[j].setAttribute('aria-pressed', String(i === j));
    });
    update();
  });
  buttons[0].click();
}

function recipeDemo(root) {
  const recipes = [
    ['Tomato fried rice', ['Rice','Egg','Tomato'], 'Scramble the egg and set it aside. Soften diced tomatoes in the pan, stir in cooked rice, then fold the egg back in.'],
    ['Spinach omelet', ['Egg','Spinach'], 'Wilt the spinach. Pour in beaten eggs, cook until set, then fold in half.'],
    ['Garden rice bowl', ['Rice','Spinach','Tomato'], 'Sauté spinach and tomatoes with olive oil. Spoon over warm rice and season to taste.'],
    ['Tomato toast', ['Tomato','Bread'], 'Toast thick slices of bread. Rub with a ripe tomato and finish with olive oil and salt.']
  ];
  const ingredients = [...new Set(recipes.flatMap(r => r[1]))];
  root.innerHTML = `<h3>What’s in your kitchen?</h3><p>Pick ingredients, then open a recipe to see the steps.</p>
    <div class="choices">${ingredients.map(i=>`<button aria-pressed="false">${i}</button>`).join('')}</div>
    <div class="matches" aria-live="polite"></div>`;
  const selected = new Set();
  const matches = root.querySelector('.matches');
  function draw() {
    const list = recipes.filter(r=>[...selected].every(i=>r[1].includes(i)));
    matches.innerHTML = list.length ? list.map(([title,items,steps]) =>
      `<details><summary>${title}</summary><strong>${items.join(' · ')}</strong><p>${steps}</p></details>`).join('') :
      '<p>No sample recipes use all those ingredients. Remove one or reset the demo.</p>';
  }
  root.querySelectorAll('button').forEach(button => button.onclick = () => {
    const item = button.textContent;
    if (selected.has(item)) selected.delete(item);
    else selected.add(item);
    button.setAttribute('aria-pressed', String(selected.has(item)));
    draw();
  });
  draw();
}

function reportDemo(root) {
  root.innerHTML = `<h3>Campus repairs</h3><p>Report an issue, then switch to staff to resolve it.</p>
    <div class="choices"><button aria-pressed="true">Student</button><button aria-pressed="false">Staff</button></div>
    <label>New issue<select><option>Broken light · Room 302</option><option>Leaking tap · Gym</option><option>Damaged chair · Library</option></select></label>
    <button class="button">File report</button>
    <div class="reports" aria-live="polite"></div>`;
  const [student, staff, file] = root.querySelectorAll('button');
  const select = root.querySelector('select');
  const reports = [];
  function draw(isStaff) {
    student.setAttribute('aria-pressed', String(!isStaff));
    staff.setAttribute('aria-pressed', String(isStaff));
    select.parentNode.hidden = file.hidden = isStaff;
    file.disabled = reports.some(r=>r.title === select.value && !r.done);
    file.textContent = file.disabled ? 'Already reported' : 'File report';
    const list = root.querySelector('.reports');
    list.innerHTML = reports.map((r,i) => `<div class="demo-line"><strong>#${i+1} · ${r.title}</strong>
      ${r.done ? 'Resolved' : isStaff ? `<button class="more" data-id="${i}">Resolve</button>` : 'Open'}</div>`).join('')
      || '<p>No reports yet. File one in the student view.</p>';
    list.querySelectorAll('button').forEach(b => b.onclick = () => {
      reports[b.dataset.id].done = true;
      draw(true);
      student.focus();
    });
  }
  select.onchange = student.onclick = () => draw(false);
  staff.onclick = () => draw(true);
  file.onclick = () => { reports.push({title:select.value, done:false}); draw(false); staff.focus(); };
  draw(false);
}

function cartDemo(root) {
  const menu = [['Margherita',1200],['Pepperoni',1450],['Garden veggie',1300]];
  const usd = cents => '$' + (cents/100).toFixed(2);
  const quantities = menu.map(() => 0);
  root.innerHTML = `<h3>Build a pizza order</h3><p>Adjust the quantities to update your sample total.</p>
    ${menu.map(([name,price]) => `<div class="demo-line">
      <div><strong>${name}</strong><p>${usd(price)}</p></div>
      <div class="stepper"><button aria-label="Remove ${name}">−</button><span>0</span><button aria-label="Add ${name}">+</button></div>
    </div>`).join('')}
    <div class="demo-line"><strong>Subtotal</strong><output></output></div>`;
  const controls = root.querySelectorAll('.stepper');
  function update() {
    controls.forEach((el,i) => {
      el.querySelector('span').textContent = quantities[i];
      el.firstElementChild.disabled = !quantities[i];
    });
    root.querySelector('output').textContent = usd(quantities.reduce((sum,n,i)=>sum+n*menu[i][1],0));
  }
  controls.forEach((el,i) => {
    el.firstElementChild.onclick = () => { quantities[i]--; update(); };
    el.lastElementChild.onclick = () => { quantities[i]++; update(); };
  });
  update();
}

function portfolioDemo(root) {
  const phases = ['Sunrise','Day','Sunset','Night'];
  root.innerHTML = `<h3>A day in Brooklyn</h3><p>Change the skyline without changing your site theme.</p>
    <img class="preview-scene" alt="Illustrated Brooklyn skyline">
    <div class="choices">${phases.map(label => `<button>${label}</button>`).join('')}</div>`;
  const buttons = root.querySelectorAll('button');
  buttons.forEach((button,i) => button.onclick = () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    root.querySelector('img').src = `img/art/${phases[i].toLowerCase()}.webp`;
  });
  buttons[2].click();
}
