import {createService, faults, prompts, keywords, retrieve} from './lab-core.mjs';

const tools = {
  sandbox:['Sandbox','M9 3h6m-5 0v7L4 20h16l-6-10V3M7 15h10'],
  mission:['Mission Control','M2 12h5l3-8 4 16 3-8h5'],
  eval:['AI Evaluation','M3 3v17h18M7 15l4-6 4 3 5-7'],
  review:['Code Review','M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18'],
  journey:['Project Journeys','M5 8v8m14-8v5a6 6 0 0 1-6 6H8M2 5h6v3H2zM2 16h6v6H2zM16 2h6v6h-6z']
};
const nav = $('.lab-nav');
nav.innerHTML=Object.entries(tools).map(([key,[title,path]])=>`<a href="#${key}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>${title}</a>`).join('');
const repo = 'https://github.com/Davidyili230/Personal-Website';
const when = at => new Date(at).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'});
const heading = (title,copy)=>`<div class="work-heading"><h2>${title}</h2><p>${copy}</p></div>`;
const escapeHTML = text => {
  const span=document.createElement('span');
  span.textContent=text;
  return span.innerHTML;
};
let controller;
async function openTool(){
  controller?.abort();
  controller=new AbortController();
  const [name,arg]=location.hash.slice(1).split('/');
  const key=Object.hasOwn(tools,name)?name:'sandbox';
  for(const a of nav.children){
    if(a.hash==='#'+key)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  document.title=tools[key][0]+' | Engineering Lab · David Li';
  const root=document.createElement('section');
  root.className='lab-tool';
  $('#workbench').replaceChildren(root);
  root.innerHTML='<p role="status">Loading…</p>';
  try{
    await ({sandbox,mission,eval:evaluate,review,journey})[key](root,controller.signal,arg);
  } catch(error) {
    if(error.name==='AbortError')return;
    root.innerHTML='<p role="alert">This tool couldn’t load. <button class="more">Try again</button></p>';
    root.querySelector('button').onclick=openTool;
  }
}
window.addEventListener('hashchange',openTool);
const machines=[
  '<path fill="#b8a4fa" d="M4 4h32v23H4zM2 29h36v3H2z"/><path fill="#231f48" d="M7 7h26v17H7z"/><path fill="#83f5db" d="M11 11h4v3h-4zm4 3h4v3h-4zm-4 3h4v3h-4zm9 0h7v3h-7z"/>',
  [4,14,24].map(y=>`<g transform="translate(0,${y})"><path fill="#b8a4fa" d="M5 0h30v8H5z"/><path fill="#392c69" d="M8 2h24v4H8z"/><path fill="#78f4cf" d="M9 3h4v2H9zm6 0h3v2h-3z"/></g>`).join(''),
  '<path fill="#b8a4fa" d="M6 7h28v23H6zM9 4h22v29H9zM13 2h14v4H13z"/><path fill="#57448e" d="M8 10h24v4H8zm0 9h24v4H8zm0 9h24v2H8z"/><path fill="#80f9dd" d="M24 15h5v3h-5zm0 9h5v3h-5z"/>'
];
function sandbox(root,signal){
  root.innerHTML=heading('Break the reporting flow','Send a sample repair request through Project Clean. Introduce a fault and follow the recovery.')+`
    <div class="console-grid">
      <div class="slab inputs">
        <div class="tiny">Project Clean · Simulation</div>
        <h3>Classroom 204</h3><p>Broken ceiling light</p>
        <label>Test condition<select id="fault">${Object.entries(faults).map(([id,[title]])=>`<option value="${id}">${title}</option>`).join('')}</select></label>
        <p class="hint"></p>
        <div class="control-line"><button class="button run">Send report</button><button class="more reset-lab">Reset</button></div>
        <small>In memory only. No live systems are affected.</small>
      </div>
      <div class="slab telemetry">
        <div class="schematic">${['Browser','API','Database'].map((node,i)=>`<div class="machine"><svg aria-hidden="true" viewBox="0 0 40 36" shape-rendering="crispEdges">${machines[i]}</svg><strong>${node}</strong></div>`).join('')}</div>
        <div class="trace-header"><h3>Request timeline</h3><span class="counter"></span></div>
        <ol class="trace" aria-label="Request events"></ol>
        <p class="receipt" role="status"></p>
      </div>
    </div>`;
  const fault=root.querySelector('select'), run=root.querySelector('.run'), log=root.querySelector('.trace');
  const nodes=root.querySelectorAll('.machine'), receipt=root.querySelector('.receipt');
  let service, start, generation=0, sequence=0;
  const update=()=>root.querySelector('.counter').textContent='Writes · '+service.count();
  function reset(){
    generation++;
    service=createService(fault.value,ms=>new Promise(resolve=>setTimeout(resolve,ms)));
    root.querySelector('.hint').textContent=faults[fault.value][1];
    nodes.forEach(n=>n.removeAttribute('data-state'));
    log.replaceChildren();
    receipt.textContent='Ready to send · Report R-204';
    run.textContent='Send report';
    run.disabled=false;
    fault.disabled=false;
    sequence=0;
    update();
  }
  fault.onchange=reset;
  root.querySelector('.reset-lab').onclick=reset;
  run.onclick=async()=>{
    const current=generation;
    const live=()=>current===generation&&!signal.aborted;
    fault.disabled=run.disabled=true;
    sequence++;
    if(sequence===1){
      start=performance.now();
      if(matchMedia('(max-width:800px)').matches)run.scrollIntoView({block:'start'});
    }
    else service.restore();
    function record(index,message,state='active'){
      if(!live())return;
      nodes.forEach(n=>n.removeAttribute('data-state'));
      nodes[index].dataset.state=state;
      const ms=Math.round(performance.now()-start);
      const li=document.createElement('li');
      li.dataset.state=state;
      li.innerHTML=`<time>+${ms} ms</time><span>${message}</span>`;
      log.append(li);
      update();
    }
    receipt.textContent='Attempt '+sequence+' in progress…';
    let status=await service.submit({id:'R-204',issue:'Broken ceiling light'},record);
    if(!live())return;
    if(status==='retry'){
      receipt.textContent='Retrying in 0.8 seconds with the same report ID…';
      await new Promise(resolve=>setTimeout(resolve,800));
      if(live())run.onclick();
      return;
    }
    if(status==='offline'){
      run.disabled=false;
      run.textContent='Restore & retry';
      receipt.textContent='Write failed. Restore the database to resend the saved draft.';
    }else{
      run.textContent='Delivered';
      fault.disabled=false;
      receipt.textContent='Saved once in '+sequence+(sequence===1?' attempt.':' attempts. The same ID prevents duplicate reports.');
    }
  };
  reset();
}

async function mission(root,signal){
  const history=await loadData('quality');
  if(signal.aborted)return;
  const latest=history.at(-1);
  const bars=(list,value,max)=>`<div class="history">${list.map(r=>`<span style="--bar:${Math.max(4,100*value(r)/max)}%" title="${when(r.at)} · ${value(r)}"></span>`).join('')}</div>`;
  root.innerHTML=heading('Mission Control','Check this host from your browser and compare the results with recorded quality checks.')+`
    <div class="metrics">
      <article class="slab"><h3>Lighthouse</h3><strong>${latest.performance}<small> / 100</small></strong>
        <p>Mobile performance · Home</p>${bars(history,r=>r.performance,100)}</article>
      <article class="slab"><h3>Accessibility</h3><strong>${latest.violations} <small>violations</small></strong>
        <p>${latest.passes} axe rules passed · Home</p>${bars(history,r=>r.passes,Math.max(...history.map(r=>r.passes)))}</article>
      <article class="slab"><h3>Automated tests</h3><strong>${latest.passed} <small>passed</small></strong>
        <p>${latest.failed} failed · Node test suite</p>${bars(history,r=>r.passed,Math.max(1,...history.map(r=>r.passed+r.failed)))}</article>
    </div>
    <details class="audit-notes"><summary>Local preview audit · ${when(latest.at)} · View history</summary>
      <p>Lighthouse ${latest.version} simulated mobile performance and axe ${latest.axe} scanned the home page. Automated rules cover only part of accessibility. Bars show performance score, passing rules and passing tests in run order.</p>
      ${history.slice().reverse().map(r=>`<p>${when(r.at)} · ${r.performance}/100 · ${r.passes} rules passed · ${r.violations} violations · ${r.passed} tests passed · ${r.failed} failed</p>`).join('')}
    </details>
    <div class="two-col">
      <article class="slab"><div class="control-line"><h3>Availability</h3><button class="more probe">Check now ↻</button></div>
        <p class="probe-result" role="status"></p><div class="probes"></div>
        <small>Checks index.html every minute while this view is visible. Results stay in this tab and depend on your connection.</small></article>
      <article class="slab"><div class="control-line"><h3>GitHub activity</h3><button class="more reload">Refresh ↻</button></div>
        <div class="activity" aria-live="polite"></div><small class="checked"></small></article>
    </div>`;
  const check=root.querySelector('.probe'),refresh=root.querySelector('.reload');
  const key='portfolio-probes-v1';
  let samples=[];
  try { samples=JSON.parse(sessionStorage.getItem(key))||[]; } catch {}
  check.onclick=async()=>{
    if(check.disabled)return;
    check.disabled=true;
    const start=performance.now();
    const status=root.querySelector('.probe-result');
    status.textContent='Checking this host…';
    let ok=false;
    try{
      const response=await fetch('index.html',{cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(7000)])});
      ok=response.ok&&(await response.text()).includes('id="intro"');
    }catch{}
    if(signal.aborted)return;
    const ms=Math.round(performance.now()-start);
    samples=[...samples.slice(-19),{ok,ms,at:Date.now()}];
    try{sessionStorage.setItem(key,JSON.stringify(samples));}catch{}
    status.textContent=(ok?'Home reachable':'Check failed')+' · '+ms+' ms · '+samples.filter(s=>s.ok).length+' of '+samples.length+' successful';
    root.querySelector('.probes').innerHTML=bars(samples,r=>r.ms,Math.max(1,...samples.map(r=>r.ms)))+
      `<details><summary>Response times · ${when(samples.at(-1).at)}</summary>${samples.slice().reverse().map(r=>`<p>${when(r.at)} · ${r.ok?'OK':'Failed'} · ${Number(r.ms)} ms</p>`).join('')}</details>`;
    check.disabled=false;
  };
  refresh.onclick=async()=>{
    refresh.disabled=true;
    const activity=root.querySelector('.activity');
    const checked=root.querySelector('.checked');
    checked.textContent='Checking public records…';
    const row=(label,text,url)=>`<p><b>${label}</b> <a class="more" href="${repo}${url}" ${newTab}>${escapeHTML(text)} ↗</a></p>`;
    const sources=[
      ['Actions','actions/runs?per_page=1','/actions',data=>{
        const run=data.workflow_runs[0];
        return run ? row('Actions',run.name+' · '+(run.conclusion||run.status)+' · '+run.head_branch,'/actions/runs/'+Number(run.id)) : row('Actions','No runs','/actions');
      }],
      ['Deployment','actions/workflows/153269943/runs?per_page=1','/deployments',data=>{
        const run=data.workflow_runs[0];
        return run?row('Pages',run.conclusion||run.status,'/actions/runs/'+Number(run.id)):row('Pages','No builds','/deployments');
      }],
      ['Release','releases?per_page=1','/releases',data=>row('Release',data[0]?.tag_name||'No releases','/releases')],
      ['Commits','commits?per_page=3','/commits/main',data=>data.map(c=>row(c.sha.slice(0,7),c.commit.message.split('\n')[0],'/commit/'+encodeURIComponent(c.sha))).join('')]
    ];
    const results=await Promise.all(sources.map(async ([label,path,url,render])=>{
      try{
        const response=await fetch('https://api.github.com/repos/Davidyili230/Personal-Website/'+path,
          {signal:AbortSignal.any([signal,AbortSignal.timeout(8000)]),credentials:'omit',referrerPolicy:'no-referrer'});
        if(!response.ok)throw Error();
        return render(await response.json());
      }catch{return row(label,'Unavailable',url);}
    }));
    if(signal.aborted)return;
    activity.innerHTML=results.join('');
    checked.textContent='Checked '+when(Date.now())+' · Commits on main';
    refresh.disabled=false;
  };
  check.onclick();
  refresh.onclick();
  const timer=setInterval(()=>{if(!document.hidden)check.onclick();},60000);
  signal.addEventListener('abort',()=>clearInterval(timer),{once:true});
}


async function evaluate(root,signal){
  const [{projects},available]=await Promise.all([loadData('projects'),portfolioAI.availability()]);
  if(signal.aborted)return;
  const records=projects.map(project=>({project,text:[project.title,project.description,...project.tech].join(' · ')}));
  root.innerHTML=heading('Evaluate Pip’s search','Compare exact words with the on-device model Pip uses. Check the source before trusting an answer.')+`
    <div class="slab experiment">
      <label for="question">Ask about a project</label>
      <form><input id="question" required maxlength="300" autocomplete="off" spellcheck="false"><button class="button">Compare</button></form>
      <div class="control-line"><button class="more suite">Run all ${prompts.length} checks →</button><button class="more tricky">Try a misleading question</button></div>
      <div class="gen-mode"><span>Checking browser AI…</span> <button class="more" hidden>Enable generation</button></div>
      <p role="status"></p>
    </div>
    <div class="eval-output"></div>
    <details class="audit-notes"><summary>How scoring works</summary>
      <p>Each example names an expected project or expects no match. Accuracy counts correct first results across these seven examples. The keyword baseline counts distinct shared words. Semantic search uses Pip’s local model and project hints with a 0.49 similarity cutoff. The examples cover known topics and are a small demonstration, not an independent benchmark.</p>
      <p>Times include search only, after model loading. Optional browser generation uses the retrieved record and is timed separately. Read its response alongside the source to assess accuracy. This experiment uses just the project records. Pip’s full chat also has intent rules and résumé content.</p>
    </details>`;
  const input=root.querySelector('input'),form=root.querySelector('form'),status=root.querySelector('[role=status]');
  const area=root.querySelector('.eval-output'),button=root.querySelector('.gen-mode button'),option=root.querySelector('.gen-mode span');
  const suite=root.querySelector('.suite'),tricky=root.querySelector('.tricky');
  input.value=prompts[1][0];
  let enabled=false;
  button.hidden=!['available','downloadable','downloading'].includes(available);
  option.textContent=button.hidden?'Browser generation unavailable here. Both searches run locally.':'Optional on-device generation is off.';
  button.onclick=()=>{
    if(!enabled&&available!=='available'&&!confirm('The browser may download several GB for local generation. Continue?'))return;
    enabled=!enabled;
    button.textContent=enabled?'Disable generation':'Enable generation';
    option.textContent=enabled?'Browser generation enabled for each query.':'Optional on-device generation is off.';
  };
  const title=doc=>doc?.project.title??null;
  async function run(cases){
    if(form.querySelector('button').disabled)return;
    if(!cases[0][0].trim()){status.textContent='Enter a question first.';return;}
    const controls=root.querySelectorAll('form button,.suite,.tricky,.gen-mode button,input');
    controls.forEach(b=>b.disabled=true);
    area.replaceChildren();
    status.textContent='Loading local search…';
    if(matchMedia('(max-width:800px)').matches)form.scrollIntoView({block:'start'});
    const cancel=document.createElement('button');
    cancel.className='more';
    cancel.textContent='Stop evaluation';
    const stop=new AbortController();
    cancel.onclick=()=>stop.abort();
    status.after(cancel);
    const rank=await portfolioAI.ranker().catch(()=>null);
    let lexical=0, semantic=0;
    try{
      for(const [index,[question,expected]] of cases.entries()){
        if(signal.aborted||stop.signal.aborted)return;
        status.textContent='Checking '+(index+1)+' of '+cases.length+'…';
        const started=performance.now(),base=keywords(question,records), split=performance.now();
        const match=rank?retrieve(question,records,rank):null, ended=performance.now();
        if(title(base)===expected)lexical++;
        if(rank&&title(match)===expected)semantic++;
        const item=document.createElement('article');
        item.className='slab';
        const render=(doc,name,time)=>`<div><div class="tiny">${name} · ${time.toFixed(2)} ms</div>
          <h4>${escapeHTML(title(doc)||'No match')}</h4>
          ${doc?`<p>${escapeHTML(doc.text)}</p><a class="more" href="#journey/${showcase[title(doc)][0]}">Project record →</a>`:'<p>No supporting project retrieved.</p>'}</div>`;
        item.innerHTML=`<h3>${escapeHTML(question)}</h3>
          ${expected===undefined?'':`<p>Expected · ${expected||'No match'}</p>`}
          <div class="two-col">${render(base,'Keyword',split-started)}${rank?render(match,'Semantic',ended-split):'<p>Local model unavailable. Retry to reload.</p>'}</div>`;
        area.append(item);
        if(enabled){
          const answer=document.createElement('p');
          answer.className='answer';
          item.append(answer);
          answer.textContent='Generating on this device…';
          const t=performance.now();
          try{
            const reply=await portfolioAI.generate(question,match?[match.text]:[],[],
              AbortSignal.any([signal,stop.signal,AbortSignal.timeout(180000)]),
              pct=>answer.textContent='Model download · '+pct+'%');
            answer.textContent='Generated · '+Math.round(performance.now()-t)+' ms · '+reply;
          }catch{answer.textContent='Generation unavailable. Search results are still shown.';}
        }
      }
      status.textContent=cases.length>1?`Correct first results · Keyword ${lexical}/${cases.length} · Semantic ${rank?semantic+'/'+cases.length:'unavailable'}`:'Comparison complete';
    }finally{
      if(stop.signal.aborted)status.textContent='Evaluation stopped.';
      cancel.remove();
      controls.forEach(b=>b.disabled=false);
    }
  }
  input.oninput=()=>{area.replaceChildren();status.textContent='';};
  form.onsubmit=e=>{e.preventDefault();run([[input.value.trim()]]);};
  suite.onclick=()=>run(prompts);
  tricky.onclick=()=>{input.value=prompts.at(-1)[0];run([prompts.at(-1)]);};
}


async function review(root){
  const reviews=await loadData('reviews');
  root.innerHTML=heading('Code Review Studio','Compare real revisions from this site. Select a review note to highlight the relevant line.')+`
    <label class="pick">Review<select>${reviews.map(r=>`<option>${r.title}</option>`).join('')}</select></label>
    <div class="review-grid"><div class="source"></div><aside class="notes"></aside></div>`;
  const pick=root.querySelector('select'),source=root.querySelector('.source'),notes=root.querySelector('.notes');
  function display(){
    const change=reviews[pick.selectedIndex];
    source.innerHTML=`<div class="file-bar"><strong>${change.after.file}</strong>
      <div><button>Before</button><button>After</button><button>Compare</button></div></div><div class="files"></div>`;
    const buttons=source.querySelectorAll('button');
    const files=source.querySelector('.files');
    const file=version=>{
      const {file,sha,start,lines}=change[version];
      return `<section class="revision ${version}"><div><span>${version==='before'?'Before':'After'} · ${sha.slice(0,7)}</span>
        <a href="${repo}/blob/${sha}/${file}#L${start}-L${start+lines.length-1}" ${newTab}>Source ↗</a></div>
        <pre tabindex="0" aria-label="${version} code"><code>${lines.map((line,i)=>`<span class="line" data-n="${start+i}">${line||' '}</span>`).join('')}</code></pre></section>`;
    };
    function switchTo(i){
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      files.innerHTML=i===2?file('before')+file('after'):file(i?'after':'before');
      notes.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
    }
    buttons.forEach((b,i)=>b.onclick=()=>switchTo(i));
    notes.innerHTML='<h3>Review notes</h3>'+change.notes.map(([n,title,copy])=>
      `<button><strong>L${n} · ${title}</strong><span>${copy}</span></button>`).join('')+
      `<a class="more" href="${repo}/commit/${change.after.sha}" ${newTab}>View commit ↗</a>`;
    notes.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
      switchTo(1);
      button.setAttribute('aria-pressed','true');
      const line=files.querySelector('[data-n="'+change.notes[i][0]+'"]');
      line.classList.add('marked');
      if(line.getBoundingClientRect().top<0||line.getBoundingClientRect().bottom>innerHeight)line.scrollIntoView({block:'center'});
    });
    switchTo(1);
  }
  pick.onchange=display;
  display();
}

// Recorded project behavior is separate from proposed work and illustrative demos.
const stories={
  care:['a4fb0ac1dd93eda1b55a1bc119d3e89a1e335134',
    'The central record is a pet profile. Owners, pets and reminders need to stay associated as a household switches between animals.',
    'A valid login alone does not establish which records a person may read. The API also needs to enforce roles and ownership.',
    'The team shipped the platform in six months. The résumé records API responses below 200 ms under live traffic. This is a reported result, not a measurement by this site.',
    'Add automated checks covering shared households, removed access and attempts to open another owner’s records.'],
  meal:['82193defa6341f888726a9b03e5bbeb48fefca30',
    'Ingredient selection starts the workflow. The video shows the iOS experience without requiring an App Store install.',
    'Searching and filtering must stay in sync as the selection changes. A slow response for the previous selection could overwrite a newer result.',
    'The recorded demo shows ingredient search, filtering and recipe details in one flow.',
    'Cancel superseded searches, then test the view model with responses arriving in reverse order.'],
  clean:['a74fb84119ede866487a369e7938ac1104d52079',
    'A student submits a maintenance report. A separate staff view gives the person responsible for repairs a place to act.',
    'Students need to see the status change without refreshing. They also need a clear answer if a submission fails.',
    'The reporting interface and staff dashboard display status changes in real time. The lab models a possible retry strategy separately.',
    'Give each submission a stable ID and test recovery when the server saves a report but the receipt never arrives.'],
  pizza:['a74fb84119ede866487a369e7938ac1104d52079',
    'The course project starts with a menu and slideshow. Choosing a pizza moves an item into a shopping cart.',
    'Adding the same item twice, removing the last slice or adjusting a quantity must keep the item count and price consistent.',
    'The cart supports quantity edits and displays a recalculated checkout price. The portfolio demo uses sample items and prices.',
    'Test every quantity transition and store prices as integer cents to avoid rounding drift.'],
  night:['a74fb84119ede866487a369e7938ac1104d52079',
    'Early commits built a single page with section links. Dedicated project and contact pages followed.',
    'The same project appears in several places. Repeating the content risks showing a recruiter one description and giving Pip another.',
    'The redesign added a shared data loader. The next two revisions added interactive demos, then local search and a 3D room.',
    'Add automated content checks for broken links and stale project records before each release.']
};
async function journey(root,signal,arg){
  const {projects}=await loadData('projects');
  if(signal.aborted)return;
  const options=projects.filter(p=>stories[showcase[p.title]?.[0]]);
  const project=options.find(p=>showcase[p.title][0]===arg)||options[0];
  const key=showcase[project.title][0],study=studies[project.title];
  const [sha,scope,challenge,result,next]=stories[key];
  const chapters=[['Problem',study.problem],['Starting point',scope],['Challenge',challenge],['Implementation',study.built],['Outcome',result],['Next experiment',next]];
  root.innerHTML=heading('Project journeys','Follow a design choice from the original problem to a working demo and a proposed next step.')+`
    <label class="pick">Project<select>${options.map(p=>`<option value="${showcase[p.title][0]}" ${p===project?'selected':''}>${escapeHTML(p.title)}</option>`).join('')}</select></label>
    <div class="journey-view slab"><div class="chapters">
      ${chapters.map(([name],i)=>`<button><span>0${i+1}</span>${name}</button>`).join('')}
    </div>
    <div class="journey-copy" aria-live="polite"></div>
    <figure><img alt=""><figcaption></figcaption></figure></div>
    <div class="journey-links">
      <button class="button demo-link">Try demo →</button><button class="more architecture-link">Architecture</button>
      <a class="more" href="${project.link}" ${newTab}>${key==='meal'?'Watch original demo':'Visit project'} ↗</a>
      <a class="more" href="${repo}/commit/${sha}" ${newTab}>Portfolio entry · ${sha.slice(0,7)} ↗</a>
      ${key==='clean'?'<a class="more" href="#sandbox">Simulate failures →</a>':''}
      ${key==='night'?'<a class="more" href="#review">Compare code →</a>':''}
    </div>`;
  const select=root.querySelector('select');
  select.onchange=()=>location.hash='journey/'+select.value;
  if(arg)select.focus({preventScroll:true});
  root.querySelector('.demo-link').onclick=()=>showProject(project,true);
  root.querySelector('.architecture-link').onclick=()=>{
    showProject(project);
    $('dialog [data-view=system]').click();
  };
  const buttons=root.querySelectorAll('.chapters button'),chapter=root.querySelector('.journey-copy');
  function choose(i){
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    const [title,copy]=chapters[i];
    chapter.innerHTML=`<div class="tiny">${escapeHTML(project.title)} · ${i+1}/6</div><h3>${title}</h3>
      <p>${escapeHTML(copy)}</p><button class="more">${i===5?'Back to start':'Next chapter'} →</button>`;
    chapter.querySelector('button').onclick=()=>{choose((i+1)%6);chapter.querySelector('button').focus({preventScroll:true});};
    const img=root.querySelector('figure img');
    img.src=i===0||i===2?art(project):'img/art/workflow-'+key+'.webp';
    img.alt=project.title+(i===0||i===2?' illustration':' portfolio demo screenshot');
    root.querySelector('figcaption').textContent=i===0||i===2?'Project illustration':'Interactive demo · Sample data';
  }
  buttons.forEach((b,i)=>b.onclick=()=>choose(i));
  choose(0);
}
openTool();
