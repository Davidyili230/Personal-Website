(() => {
  // Exact mentions and semantic retrieval are separate. Similarity can surface
  // related work, but cannot establish a qualification.
  const dictionary = [
    'React|React.js|ReactJS','JavaScript|JS|ES6','TypeScript|TS','Node.js|NodeJS|Node JS',
    'HTML|HTML5','CSS|CSS3','Swift','SwiftUI','iOS','Python','C++|CPP',
    'REST|RESTful','API|APIs','JSON','Git','GitHub','CI/CD|continuous integration',
    'GitHub Actions','Firebase','Firestore','MySQL','MongoDB','Cloudinary','Tailwind|Tailwind CSS',
    'MVVM','Authentication|auth','JWT','Xcode','Netlify','Responsive design|responsive web',
    'LLM|LLMs|large language models','RAG|retrieval-augmented generation','Prompt engineering',
    'AI|artificial intelligence','Full-stack|full stack|fullstack','Data structures','Algorithms',
    'Leadership|led a team|team lead','IT support','Mentoring|mentorship','HIPAA',
    'Java','Golang|Go developer','SQL','PostgreSQL|Postgres','Kotlin','Android','C#','Rust',
    'Ruby','Rails','PHP','Django','Flask','Spring Boot','AWS|Amazon Web Services','Azure',
    'GCP|Google Cloud','Docker','Kubernetes|K8s','Terraform','Redis','Kafka','GraphQL',
    'Next.js|NextJS','Vue|Vue.js','Angular','Machine learning','PyTorch','TensorFlow',
    'Figma','Linux','Jenkins','Jest','Playwright','React Native','Elasticsearch','.NET'
  ];
  const terms=dictionary.map(entry=>({
    name:entry.split('|')[0],
    regex:new RegExp('(?:^|[^a-z0-9.+#])(?:'+entry.replace(/[.+]/g,'\\$&')+')(?![a-z0-9+#])','i')
  }));
  const posting=$('#posting'),output=$('#evidence'),status=$('#match-status'),submit=$('#analyze');
  const sample='We’re looking for a full-stack engineer to build responsive dashboards with React and TypeScript. Design REST APIs in Node.js, secure routes with JWT authentication, and work with MongoDB. Experience with Docker and AWS is a plus.';
  let revision = 0;
  function invalidate(){
    revision++;
    output.replaceChildren();
    status.textContent='';
    submit.disabled=false;
  }
  posting.oninput=invalidate;
  $('#clear-post').onclick=()=>{posting.value='';invalidate();posting.focus();};
  $('#example').onclick=()=>{posting.value=sample;invalidate();posting.focus();};
  function records(r,projects){
    return [
      ...projects.map(p=>({label:p.title,text:[p.description, ...p.tech].join(' · '),project:p})),
      ...r.projects.flatMap(p=>p.bullets.map(text=>({label:p.name.split(' – ')[0],text,section:'Projects'}))),
      ...r.experience.flatMap(e=>e.bullets.map(text=>({label:e.role,text,section:'Experience'}))),
      ...r.leadershipExtracurricular.flatMap(e=>e.bullets.map(text=>({label:e.role,text:'Leadership · '+text,section:'Extracurricular'}))),
      ...r.technicalSkills.map(s=>({text:s.value,label:s.label,section:'Technical-Skills'})),
      ...r.certifications.map(c=>({text:c.title+' · '+c.date,label:'Certifications',section:'Certifications'}))
    ];
  }
  function display(query,docs,rank){
    const requested=terms.filter(term=>term.regex.test(query));
    const matched=requested.filter(term=>docs.some(doc=>term.regex.test(doc.text+' '+doc.label)));
    const missing=requested.filter(term=>!matched.includes(term));
    const ranked=rank?rank(query,docs):docs.map(doc=>({...doc,similarity:0}));
    for(const doc of ranked){
      doc.skills=matched.filter(term=>term.regex.test(doc.text+' '+doc.label)).map(t=>t.name);
      doc.score=doc.similarity+doc.skills.length*.34;
    }
    ranked.sort((a,b)=>b.score-a.score);
    const picks=[];
    for(const doc of ranked){
      const key=doc.label.toLowerCase().replaceAll(' ','');
      if(doc.section==='Technical-Skills'||picks.some(p=>p.key===key))continue;
      if(!doc.skills.length && (doc.similarity<.44 || requested.length&&!matched.length))continue;
      picks.push({...doc,key});
      if(picks.length===3)break;
    }
    status.textContent=(rank?'On-device AI search':'Keyword search · AI model unavailable')+
      ' · Matches show mentions in the portfolio. Check experience and years separately.';
    if(!requested.length&&!picks.length){
      output.textContent='No clear matches. Try naming a technology or describing a task in more detail.';
      return;
    }
    if(matched.length){
      const group=document.createElement('div');
      group.innerHTML='<h2>Found in the portfolio</h2>'+chips(matched.map(t=>t.name));
      output.append(group);
      const source=document.createElement('a');
      source.href='resume.html#Technical-Skills';
      source.className='more';
      source.textContent='Check résumé and skills →';
      group.append(source);
    }
    if(missing.length){
      const group=document.createElement('div');
      group.innerHTML='<h2>No explicit mention found</h2>'+chips(missing.map(t=>t.name));
      output.append(group);
    }
    if(picks.length){
      const heading=document.createElement('h2');
      heading.textContent='Related work';
      output.append(heading);
      for(const doc of picks){
        const row=document.createElement('article');
        const link=document.createElement(doc.project?'button':'a');
        if(doc.project)link.onclick=()=>showProject(doc.project);
        else link.href='resume.html#'+doc.section;
        link.textContent=doc.label+' →';
        link.className='more';
        const quote=document.createElement('p');
        quote.textContent=doc.text;
        row.append(link,quote);
        if(doc.skills.length)row.insertAdjacentHTML('beforeend',chips(doc.skills));
        output.append(row);
      }
    }
    const note=document.createElement('p');
    note.textContent='Only recognized terms are listed. Related work is ranked by wording and subject matter.';
    output.append(note);
  }
  submit.onclick=async()=>{
    invalidate();
    const query=posting.value.trim();
    if(!query){status.textContent='Paste a description or choose Try example.';posting.focus();return;}
    const request=revision;
    status.textContent='Searching the résumé and project records on this device…';
    submit.disabled=true;
    try{
      const [resume,portfolio,rank]=await Promise.all([
        loadData('resume'),loadData('projects'),portfolioAI.ranker().catch(()=>null)
      ]);
      if(request===revision)display(query,records(resume,portfolio.projects),rank);
    }catch{
      if(request===revision)status.textContent='The portfolio data couldn’t load. Check your connection and try again.';
    }finally{if(request===revision)submit.disabled=false;}
  };
})();
