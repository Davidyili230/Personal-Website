(() => {
  const actions = {
    lab: {title:'Engineering Lab',go:()=>location.href='lab.html'},
    projects: {title:'Projects',go:()=>location.href='projects.html'},
    city: {title:'GitHub City',go:()=>location.hash='city'},
    journal: {title:'Photo journal',go:()=>location.href='about.html#Journey'},
    resume: {title:'Resume',go:()=>location.href='resume.html'},
    pip: {title:'Ask Pip',go:()=>setTimeout(()=>$('.chat-bubble-btn').click(),0)}
  };
  $('#room-chat').onclick=actions.pip.go;
  let started=false, cityStarted=false;
  async function navigate(){
    const city=location.hash==='#city';
    $('#room-view').hidden=city;
    $('#city-view').hidden=!city;
    $('#experience').innerHTML=(city?'GitHub City':'Developer room')+'<span>.</span>';
    document.querySelectorAll('.switcher a').forEach(a=>{
      if(a.hash===(city?'#city':'#room'))a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    if(city){
      if(!cityStarted){cityStarted=true;startCity();}
    }else if(!started){
      started=true;
      const host=$('#world');
      function fallback(){
        host.innerHTML='<img class="room-preview" alt="David’s developer room" src="img/art/room.webp">';
        $('.room-controls').hidden=true;
        $('.room-hint').textContent='Static preview · Use the links below to explore';
      }
      try{
        const {createRoom}=await import('./room.js');
        createRoom(host,actions);
        host.querySelector('canvas').addEventListener('webglcontextlost',fallback,{once:true});
      }catch(error){ console.warn('Room preview',error); fallback(); }
    }
  }
  window.addEventListener('hashchange',navigate);

  function startCity(){
    const towers=$('#towers'),select=$('#repo-select'),info=$('.repo-info'),status=$('#freshness');
    const refresh=$('#refresh-city');
    const key='github-city-v1', ttl=30*60*1000;
    let snapshot;
    const date=stamp=>new Date(stamp).toLocaleDateString('en-US',{month:'short',year:'numeric',day:'numeric'});
    function choose(index){
      const repo=snapshot.rows[index];
      select.selectedIndex=index;
      [...towers.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      const link=document.createElement('a');
      link.className='more';
      link.href='https://github.com/Davidyili230/'+encodeURIComponent(repo.name);
      link.textContent=repo.name+' ↗';
      link.target='_blank'; link.rel='noopener';
      const title=document.createElement('h2');
      title.append(link);
      const stats=document.createElement('p');
      stats.textContent=`${repo.count??'Unknown'} commits · ${repo.branch} · ${repo.language||'No main language'} · ${repo.stars} ★`;
      const latest=document.createElement('p');
      latest.className='meta';
      latest.textContent=repo.latest?'Last default-branch commit · '+date(repo.latest):'No default-branch commit data';
      info.replaceChildren(title,stats,latest);
    }
    select.onchange=()=>choose(select.selectedIndex);
    function draw(data,source){
      const active=select.value;
      snapshot=data;
      towers.replaceChildren();
      select.replaceChildren();
      data.rows.forEach((repo,i)=>{
        select.add(new Option(repo.name,repo.name));
        const tower=document.createElement('button');
        tower.className='tower';
        const floors=Math.min(26,5+Math.round(Math.log2((repo.count||0)+1)*2.1));
        tower.style.setProperty('--height',floors*3.7+'%');
        tower.style.setProperty('--tone',['#ffc58c','#95f4ef','#ff9fc2','#bdadff'][i%4]);
        tower.setAttribute('aria-label',repo.name+' · '+(repo.count??'unknown')+' commits');
        const facade=document.createElement('span');
        facade.className='facade';
        const count=5*floors;
        const lights=Math.min(count,Math.ceil(Math.sqrt(repo.count||0)*4));
        for(let j=0;j<count;j++){
          const win=document.createElement('i');
          if(((j*37+i*17)%count)<lights)win.className='lit';
          facade.append(win);
        }
        const badge=document.createElement('span');
        badge.className='tower-name';
        badge.textContent=repo.name;
        tower.append(facade,badge);
        tower.onclick=()=>choose(i);
        towers.append(tower);
      });
      status.textContent=source+' · '+new Date(data.at).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'});
      choose(Math.max(0,data.rows.findIndex(r=>r.name===active)));
    }
    async function request(path){
      const response=await fetch('https://api.github.com/'+path,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)});
      if(response.status===409 && path.endsWith('/commits?per_page=1'))return new Response('[]');
      if(!response.ok)throw new Error('GitHub '+response.status);
      return response;
    }
    async function sync(manual){
      lastCheck=Date.now();
      refresh.disabled=true;
      status.textContent='Checking public repositories…';
      try{
        const response=await request('users/Davidyili230/repos?type=owner&sort=pushed&per_page=100');
        const repos=(await response.json()).filter(r=>!r.private&&!r.fork&&r.owner.login==='Davidyili230').slice(0,12);
        const rows=[];
        for(const r of repos){
          const cached=snapshot?.rows.find(row=>row.name===r.name&&row.pushed===r.pushed_at&&row.branch===r.default_branch);
          let count=cached?.count,latest=cached?.latest;
          if(!cached||manual){
            const res=await request('repos/Davidyili230/'+encodeURIComponent(r.name)+'/commits?per_page=1');
            const list=await res.json();
            count=Number(res.headers.get('Link')?.match(/[?&]page=(\d+)>; rel="last"/)?.[1]||list.length);
            latest=list[0]?.commit.committer.date;
          }
          rows.push({name:r.name,branch:r.default_branch,language:r.language,stars:r.stargazers_count,pushed:r.pushed_at,count,latest});
        }
        if(!rows.length)throw new Error('No repositories returned');
        draw({rows,at:Date.now()},'GitHub');
        try{sessionStorage.setItem(key,JSON.stringify(snapshot));}catch{}
      }catch{
        status.textContent=snapshot?'GitHub unavailable · Showing saved data from '+date(snapshot.at):'Couldn’t load repository data. Try refreshing.';
      }finally{refresh.disabled=false;}
    }
    refresh.onclick=()=>sync(true);
    async function init(){
      refresh.disabled=true;
      let cache;
      try{cache=JSON.parse(sessionStorage.getItem(key));}catch{}
      try{draw(cache||await loadData('github-city'),'Saved data');}catch{}
      if(!cache||Date.now()-cache.at>=ttl)await sync(false);
      refresh.disabled=false;
    }
    let lastCheck=0;
    function checkForUpdates(){
      if(document.hidden || $('#city-view').hidden || refresh.disabled)return;
      if(Date.now()-Math.max(snapshot?.at||0,lastCheck)>=ttl)sync(false);
    }
    document.addEventListener('visibilitychange',checkForUpdates);
    window.addEventListener('hashchange',checkForUpdates);
    setInterval(checkForUpdates,60000);
    init();
  }
  navigate();
})();
