// Conceptual data paths, kept separate from the sandbox examples.
const flows = {
  'Companion Care': ['Open a pet profile',
    ['screen','React client','Select a pet','The owner chooses a pet in the dashboard. The client requests records for that profile.'],
    ['api','Node.js API','Verify access','A protected route checks the signed-in user and the permissions associated with the request.'],
    ['store','Firestore','Retrieve records','The app uses the relationship between owners and pets to look up the selected pet’s data.'],
    ['screen','Care dashboard','Display the profile','The client presents the pet’s care information, reminders, and history. Switching pets starts another request.']],
  'MealFinder (iOS)': ['Find a recipe',
    ['screen','SwiftUI','Choose ingredients','The ingredient picker captures what is available in the kitchen.'],
    ['api','View model','Prepare the search','The view model passes ingredient choices to the recipe search and manages the data the screen needs.'],
    ['cloud','Spoonacular','Fetch recipes','The API supplies matching recipes and details for the selected dish.'],
    ['screen','Recipe detail','Read the steps','SwiftUI presents the results and recipe details. The visitor can refine the filters and repeat the search.']],
  'Project Clean': ['Report a repair',
    ['screen','Student portal','Report a problem','A student or professor describes a maintenance issue and can attach a photo.'],
    ['api','Reporting API','Validate the action','The service distinguishes the person filing a report from the staff member who can resolve it.'],
    ['store','Issue records','Store the issue','The report and its status are saved so that staff and the person who filed it can follow the same issue.'],
    ['screen','Staff dashboard','Resolve and sync','Staff review and resolve a report. The status change becomes visible to the person who submitted it.']],
  'Cravers Pizza': ['Update the cart',
    ['screen','React menu','Browse the menu','The menu presents pizza options with prices and lets the customer choose an item.'],
    ['cart','Cart state','Change a quantity','Adding or removing a pizza changes the quantity associated with that item.'],
    ['api','Pricing logic','Recalculate','Each unit price is multiplied by its quantity. The line totals are added to calculate the order price.'],
    ['screen','Order review','Review the total','The checkout view shows the updated order so the customer can review it before proceeding.']],
  'Personal Website': ['Answer a question with Pip',
    ['screen','Chat panel','Ask a question','The browser accepts a question and opens the local portfolio search.'],
    ['store','Portfolio JSON','Gather evidence','Pip reads project descriptions, résumé sections, and journal entries from the same data files as the site.'],
    ['api','Local inference','Rank the records','A small embedding model ranks related text on the device. If enabled, the browser’s language model drafts a reply from the retrieved context.'],
    ['screen','Pip’s reply','Show the answer','The answer and a relevant page link appear in chat. Session storage keeps recent messages in this tab.']]
};
const systemIcons={
  screen:'M3 4h18v13H3zM12 17v4M8 21h8',
  api:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  store:'M4 6C4 1 20 1 20 6S4 11 4 6V18C4 23 20 23 20 18V6M4 12c0 5 16 5 16 0',
  cloud:'M6 18a4.5 4.5 0 0 1 0-9 6.5 6.5 0 0 1 12.5 1A4 4 0 0 1 18 18Z',
  cart:'M2 3h3l3 13h11l3-10H6M9 20h1M17 20h1'
};

function renderSystem(panel, title) {
  const [scenario,...steps]=flows[title];
  panel.innerHTML=`<div class="flow-top"><h3>${scenario}</h3><button class="more play-flow">Play flow</button></div>
    <div class="diagram" role="group" aria-label="Select an architecture step">
      ${steps.map(([symbol,label],i)=>`<button class="node">
        <span class="meta">0${i+1}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${systemIcons[symbol]}"/></svg>
        ${label}</button>`).join('')}
      <span class="wire east" aria-hidden="true"></span>
      <span class="wire south" aria-hidden="true"></span>
      <span class="wire west" aria-hidden="true"></span>
    </div>
    <div class="flow-detail" aria-live="polite"></div>
    <div class="flow-bottom"><button class="more previous">← Previous</button><span class="meta"></span><button class="more next">Next →</button></div>`;
  const nodes=panel.querySelectorAll('.node'),wires=panel.querySelectorAll('.wire');
  const play=panel.querySelector('.play-flow'),prev=panel.querySelector('.previous'),next=panel.querySelector('.next');
  let index=0, timer;
  function stop(){
    clearInterval(timer);
    timer=null;
    play.textContent=index===3?'Replay flow':'Play flow';
  }
  function select(i){
    index=i;
    nodes.forEach((node,j)=>node.setAttribute('aria-pressed', String(i===j)));
    wires.forEach((wire,j)=>wire.classList.toggle('active',j===i));
    panel.querySelector('.flow-detail').innerHTML=`<h3>${steps[i][2]}</h3><p>${steps[i][3]}</p>`;
    panel.querySelector('.flow-bottom span').textContent=(i+1)+' of '+nodes.length;
    prev.disabled=i===0;
    next.disabled=i===3;
    if(i===3||!timer)stop();
  }
  nodes.forEach((node,i)=>node.onclick=()=>{stop();select(i);});
  prev.onclick=()=>{stop();select(index-1);};
  next.onclick=()=>{stop();select(index+1);};
  play.onclick=()=>{
    if(timer){stop();return;}
    if(index===3)select(0);
    play.textContent='Pause';
    timer=setInterval(()=>select(index+1),3500);
  };
  panel.closest('dialog').addEventListener('close',stop,{once:true});
  panel.addEventListener('hide-flow',stop);
  select(0);
}
