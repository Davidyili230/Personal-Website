import * as T from './vendor/three.js';

// Orthographic cutaway. All props share the same world coordinates as their links.
export function createRoom(host, actions) {
  const renderer = new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-6,6,5,-5,.1,80);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  host.replaceChildren(canvas);
  const textures = new T.TextureLoader();
  const cube = new T.BoxGeometry();
  const materials = new Map();
  const targets = [];
  let building;
  function paint(color) {
    if (typeof color !== 'string') return color;
    if (!materials.has(color)) materials.set(color, color.startsWith('!')
      ? new T.MeshBasicMaterial({color:color.slice(1)})
      : new T.MeshStandardMaterial({color,roughness:.81}));
    return materials.get(color);
  }
  function put(geometry, color, x,y,z) {
    const mesh = new T.Mesh(geometry,paint(color));
    mesh.position.set(x,y,z);
    mesh.castShadow = mesh.receiveShadow = !mesh.material.isMeshBasicMaterial;
    if (building) {mesh.userData.action = building;targets.push(mesh);}
    scene.add(mesh);
    return mesh;
  }
  function box(x,y,z,w,h,d,color) {
    const mesh=put(cube,color,x,y,z);
    mesh.scale.set(w,h,d);
    return mesh;
  }
  function cylinder(x,y,z,top,bottom,h,color,n=16) {
    return put(new T.CylinderGeometry(top,bottom,h,n),color,x,y,z);
  }
  function oval(x,y,z,w,h,d,color) {
    const mesh=put(new T.SphereGeometry(1,12,9),color,x,y,z);
    mesh.scale.set(w,h,d);
    return mesh;
  }
  function lamp(x,y,z,color,power,range) {
    const light=new T.PointLight(color,power,range);
    light.position.set(x,y,z);
    scene.add(light);
  }
  function picture(src,x,y,z,w,h,side=false) {
    const map = typeof src === 'string' ? textures.load(src,render) : src;
    map.colorSpace=T.SRGBColorSpace;
    const plane=put(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z);
    if(side)plane.rotation.y=Math.PI/2;
    return plane;
  }
  function plant(x,y,z,size) {
    cylinder(x,y+size*.22,z,.29*size,.2*size,.44*size,'#ffe0b7');
    cylinder(x,y+size*.45,z,.30*size,.30*size,.08*size,'#e19084');
    cylinder(x,y+size*.49,z,.265*size,.265*size,.01*size,'#4a2b38');
    const leaves=['#54bb8c','#288976','#95d58b','#428e75'];
    for(let i=0;i<13;i++){
      const angle=2.4*i, r=size*(.08+.095*(i%4));
      const leaf=oval(x+r*Math.cos(angle),y+size*(.95-.08*(i%4)),z+r*Math.sin(angle),size*.115,size*.46,size*.115,leaves[i%4]);
      leaf.rotation.z=-Math.cos(angle)*r/size*2.7;
      leaf.rotation.x=Math.sin(angle)*r/size*2.7;
    }
  }
  const ink='#262039', trim='#443858', wood='#ac674d', honey='#efa570', cream='#ffe7d3', lilac='#9683e7';
  const palette=['#ef9571','#484779','#6fb8a4','#e4be88','#a46bb7','#d96472','#7393c6'];
  const lighting=new T.HemisphereLight('#ffe8fc','#ac97ec',1.65);
  scene.add(lighting);
  const sun=new T.DirectionalLight('#ffdbc2',2.05);
  sun.position.set(2.5,8,5);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-7,top:7,near:.1,far:22});
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.bias=-.0007;
  sun.shadow.normalBias=.018;
  scene.add(sun);
  lamp(1.3,3,-2.4,'#ffa170',8,6);
  lamp(-2.45,2,-1.4,'#ac8cff',5,4);

  // Planked floor, finished edges, walls and luminous trim.
  box(0,-.19,0,8.4,.42,6.65,ink);
  box(0,-.10,0,8.43,.055,6.68,'!#ae8dff');
  for(let i=0;i<18;i++){
    const z=-3.04+i*.358;
    const split=(i%4-1.5)*1.26;
    box((-4+split)/2,.042,z,4+split-.014,.08,.349,['#aa6b67','#bd8071','#bc7467'][i%3]);
    box((4+split)/2,.042,z,4-split-.014,.08,.349,['#c08470','#aa6c67','#ba7970'][i%3]);
  }
  box(0,2.2,-3.23,8.35,4.4,.18,'#8273aa');
  box(-4.08,2.2,0,.18,4.4,6.62,'#605787');
  for(const [y,h,c] of [[.19,.22,trim],[4.41,.14,trim],[4.26,.055,'!#db9efe']]){
    box(0,y,-3.18,8.45,h,.29,c);box(-4.04,y,0,.28,h,6.65,c);
  }
  box(-4.06,2.19,3.25,.25,4.45,.15,trim);box(4.1,2.19,-3.22,.16,4.45,.24,trim);
  for(let i=0;i<12;i++)box(-3.965,2.12,-2.85+i*.52,.03,4.08,.025,'#776a96');

  // City panorama with a deep sill, panes, curtains, and a cushioned window seat.
  building='city';
  box(1.6,2.63,-3.06,3.87,2.69,.17,ink);
  const skyline=picture('img/art/sunset.webp',1.6,2.63,-2.953,3.66,2.48); skyline.material.map.repeat.x=.67;
  for(const x of [.95,2.25])box(x,2.62,-2.9,.065,2.52,.09,ink);
  box(1.6,3.32,-2.9,3.68,.05,.09,ink);
  box(1.6,1.31,-2.93,4.08,.15,.51,wood);
  for(let i=0;i<4;i++) {
    box(3.78-.12*i,2.52,-2.81+(i%2)*.08,.15,3.2,.1,i%2?'#625383':'#af7ab5');
  }
  building=null;
  box(1.8,.44,-2.19,2.94,.68,1.14,'#8b505d');
  box(1.8,.87,-2.18,3,.25,1.23,'#ffa97e');
  box(1.8,1.1,-2.64,2.91,.41,.25,'#d67869');
  box(2.7,1.29,-2.36,.66,.66,.25,'#ffd68e').rotation.x=-.26;
  box(.97,1.27,-2.34,.71,.6,.32,'#af89d4').rotation.z=.2;
  plant(3.45,.09,-1.17,1.29);
  plant(.04,1.4,-2.82,.62);

  // Desk, terminal, illuminated keyboard and tower.
  box(-2,1.25,-2.1,3.67,.16,1.43,honey);
  box(-2,1.13,-2.1,3.58,.1,1.34,wood);
  box(-3.29,.63,-2.1,.79,1.1,1.16,trim);
  for(let i=0;i<3;i++){
    box(-3.29,.3+i*.35,-1.49,.72,.31,.08,wood);
    box(-3.29,.34+i*.35,-1.43,.25,.04,.06,cream);
  }
  for(const z of [-2.56,-1.59])box(-.38,.61,z,.14,1.08,.16,ink);
  building='projects';
  box(-2.16,1.37,-2.38,.76,.08,.45,ink);
  box(-2.16,1.68,-2.44,.16,.56,.16,ink);
  box(-2.16,2.17,-2.4,2.1,1.23,.14,'#201931');
  const screen=document.createElement('canvas');screen.width=480;screen.height=260;
  const c=screen.getContext('2d');
  c.fillStyle='#18122e';c.fillRect(0,0,480,260);
  ['#ff788c','#ffd478','#7cdbbf'].forEach((color,i)=>{c.fillStyle=color;c.fillRect(22+i*22,18,13,13);});
  c.font='bold 51px monospace';c.fillStyle='#d8c5ff';c.fillText('> David Li_',24,106);
  for(let i=0;i<5;i++){
    c.fillStyle=['#7ce8c4','#8b85e1','#ffbb9a'][i%3];c.fillRect(25+(i%3)*30,139+i*21,135+(i*67)%195,9);
  }
  picture(new T.CanvasTexture(screen),-2.16,2.17,-2.323,1.97,1.09);
  box(-.73,1.86,-2.36,.62,1.06,.78,ink);
  box(-.73,1.86,-1.955,.51,.96,.03,'#302958');
  for(const y of [1.64,2.09]){
    cylinder(-.73,y,-1.92,.18,.18,.038,'!#b38efa').rotation.x=Math.PI/2;
    cylinder(-.73,y,-1.89,.125,.125,.038,'#3c3264').rotation.x=Math.PI/2;
  }
  box(-2.11,1.348,-1.76,2.15,.035,.62,ink);
  box(-2.19,1.38,-1.77,1.2,.06,.41,trim);
  for(let row=0;row<4;row++)for(let col=0;col<13;col++)
    box(-2.732+.09*col,1.42,-1.91+row*.088,.072,.03,.064,col%5?'!#bcaaff':'!#80fae2');
  oval(-1.33,1.41,-1.75,.105,.061,.17,lilac);
  building=null;
  plant(-3.52,1.33,-2.42,.68);
  cylinder(-3.12,1.49,-1.72,.111,.094,.30,cream);
  cylinder(-3.12,1.641,-1.72,.092,.092,.01,'#60362a');

  // Books, records and personal photographs along the side wall.
  building='resume';
  box(-3.52,1,1.94,.91,1.84,2.15,wood);
  for(let r=0;r<2;r++) {
    box(-3.04,.58+.82*r,1.94,.04,.73,1.99,ink);
    for(let i=0;i<12;i++){
      const h=.40+((i*11+r*3)%7)*.045;
      box(-3.01,.24+.82*r+h/2,1.07+i*.155,.15,h,.137,palette[(i+4*r)%7]);
      box(-2.92,.35+.82*r,1.07+i*.155,.044,.04,.135,cream);
    }
  }
  box(-3.51,1.98,1.94,1.12,.16,2.32,honey);
  building=null;
  plant(-3.53,2.07,2.56,.85);
  box(-3.53,2.29,1.54,.63,.44,.87,'#332d55');
  for (const z of [1.31,1.77])cylinder(-3.2,2.29,z,.15,.15,.04,'#b692c1').rotation.z=Math.PI/2;
  building='journal';
  for(const [z,y,src] of [[2.04,3.26,'bull-hill'],[.59,3.05,'why-david'],[-.8,3.25,'sky']]){
    box(-3.90,y,z,.10,1.43,1.11,trim);
    box(-3.837,y,z,.04,1.29,1,cream);
    picture('img/optimized/'+src+'.webp',-3.812,y,z,.88,1.13,true);
  }
  building=null;
  // Woven rug, swivel chair and a low coffee table.
  box(.5,.108,.95,4.55,.046,3.49,'#382f5a');
  box(.5,.137,.95,4.36,.02,3.3,'#d298ab');
  box(.5,.155,.95,4.19,.018,3.11,'#654b82');
  for(let i=0;i<9;i++)for(let j=0;j<6;j++)if((i+j)%2===0)
    box(-1.30+i*.45,.168,-.18+j*.45,.21,.009,.21,'#966896').rotation.y=Math.PI/4;
  cylinder(-2,.27,-.56,.49,.46,.12,ink);
  cylinder(-2,.5,-.56,.078,.078,.47,ink);
  box(-2,.76,-.56,.94,.23,.84,'#43366c');
  box(-2,1.25,-.16,.93,1.12,.18,ink).rotation.x=.1;
  box(-2,1.29,-.047,.68,.87,.06,'#66589a').rotation.x=.1;
  box(-2,1.73,.025,.45,.12,.035,'!#bd9bff');
  for(const x of [-2.5,-1.5])box(x,1.03,-.55,.12,.12,.59,ink);
  for(const x of [.56,1.76])for(const z of [.50,1.28])box(x,.4,z,.11,.52,.11,wood);
  box(1.16,.71,.89,1.65,.14,1.15,honey);
  // Laptop on the low table opens the engineering lab.
  building='lab';
  box(1.14,.81,.96,1.12,.06,.68,trim);
  box(1.14,.85,.93,.97,.03,.31,ink);
  for(let i=0;i<3;i++)box(1.14,.87,.83+i*.09,.90,.012,.025,'!#c1b5fe');
  box(1.14,.85,1.19,.28,.015,.14,ink);
  box(1.14,1.18,.59,1.12,.75,.06,ink);
  box(1.14,1.18,.626,1.02,.64,.02,'!#332269');
  for(let i=0;i<7;i++)box(.86+i*.09,1.18,.65,.09,.065,.02,'!#8fffea').position.y+=Math.sin(i*1.4)*.15;
  building=null;
  // Pip on a velvet floor cushion.
  building='pip';
  cylinder(-.95,.29,1.75,.55,.51,.24,'#ef948a',12);
  box(-.95,.69,1.75,.58,.55,.50,lilac);
  box(-.95,1.07,1.75,.71,.57,.57,'#c7afff');
  box(-.95,1.04,2.05,.59,.35,.04,'#fff4ff');
  for(const x of [-1.18,-.72]){
    box(x,1.44,1.74,.17,.23,.25,lilac);
    box(x,1.42,1.875,.11,.135,.05,'#ff99b1');
    box(x,.49,1.98,.18,.14,.18,cream);
  }
  for(const x of [-1.1,-.8])box(x,1.08,2.08,.071,.105,.04,ink);
  box(-.95,1,2.09,.074,.05,.04,'#db707e');
  box(-.95,.79,1.78,.64,.10,.59,'!#71f8d4');
  box(-.56,.73,1.64,.13,.50,.16,lilac);
  box(-.54,.99,1.64,.14,.14,.17,cream);
  building=null;
  for(let i=0;i<16;i++){
    const x=-3.8+i*.49, y=4.18-.27*Math.abs(Math.sin(i*Math.PI/7.5));
    box(x,y-.04,-2.76,.027,.17,.023,ink);
    oval(x,y-.14,-2.76,.062,.082,.062,'!#ffe3a0');
    box(x+.22,y+.04,-2.76,.50,.023,.023,ink).rotation.z=-.11*Math.cos(i*Math.PI/7.5)*Math.sign(Math.sin(i*Math.PI/7.5));
  }
  const links = [
    ['lab','Laptop',1.14,1.19,.7],['projects','Monitor',-2.16,2.22,-2.28],['city','Window',1.6,2.67,-2.86],
    ['journal','Photos',-3.74,3.09,.59],['resume','Books',-2.91,1.18,1.85],['pip','Pip',-.95,1.97,1.78]
  ].map(([key,label,x,y,z])=>{
    const button=document.createElement('button');
    button.className='hotspot';
    button.setAttribute('aria-label',label+' · '+actions[key].title);
    button.innerHTML='<span>'+actions[key].title+'</span>';
    button.onclick=actions[key].go;
    host.append(button);
    return {button,point:new T.Vector3(x,y,z)};
  });
  let angle=.66, elevation=.51, zoom=1;
  function render(){
    const {clientWidth:w,clientHeight:h}=host;
    if(!w||!h)return;
    const scale=Math.max(10.8,12.1*h/w)/zoom;
    Object.assign(camera,{left:-scale*w/h/2,right:scale*w/h/2,top:scale/2,bottom:-scale/2});
    camera.position.set(18*Math.sin(angle),1.74+18*Math.tan(elevation),18*Math.cos(angle));
    camera.lookAt(0,1.74,0);
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    for(const {button,point} of links){
      const p=point.clone().project(camera);
      button.style.left=(p.x+1)*50+'%';
      button.style.top=(1-p.y)*50+'%';
      button.hidden=Math.abs(p.x)>.95||Math.abs(p.y)>.95;
    }
  }
  const resize=new ResizeObserver(()=>{
    if(!host.clientWidth)return;
    renderer.setSize(host.clientWidth,host.clientHeight,false);
    render();
  });
  resize.observe(host);
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function move(dx,dy,dz=0) {
    angle=clamp(angle+dx,.14,1.4);
    elevation=clamp(elevation+dy,.24,.85);
    zoom=clamp(zoom+dz,.8,1.62);
    render();
  }
  host.parentElement.querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>{
    const key=b.dataset.camera;
    if(key==='reset'){ angle=.66;elevation=.51;zoom=1;render(); }
    else if(key==='in'||key==='out') move(0,0,key==='in'?.15:-.15);
    else move(key==='left'?-.22:.22,0);
  });
  const ray=new T.Raycaster();
  function hit(e){
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);
    return ray.intersectObjects(targets,false)[0]?.object.userData.action;
  }
  let drag;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,total:0};
  };
  canvas.onpointermove=e=>{
    if(!drag){canvas.style.cursor=hit(e)?'pointer':'grab';return;}
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    drag.total+=Math.hypot(dx,dy);
    drag.x=e.clientX;drag.y=e.clientY;
    if(drag.total>4)move(-dx*.006,dy*.005);
  };
  canvas.onpointerup=e=>{
    const key=drag && drag.total<=4 && hit(e);
    drag=null;
    if(key)actions[key].go();
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  render();
}
