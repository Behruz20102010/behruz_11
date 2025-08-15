/* ================= Core Utils ================= */
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

const state = {
  name: localStorage.getItem('playerName') || '',
  best: JSON.parse(localStorage.getItem('bestScores') || '{"run":0,"react":9999,"orbit":0,"math":0}')
};

function saveName(){ state.name = $('#playerName').value.trim(); localStorage.setItem('playerName', state.name); $('#helloName').textContent = state.name || 'Explorer'; }
function saveBest(){ localStorage.setItem('bestScores', JSON.stringify(state.best)); renderLeaderboard(); }
function totalScore(){ const reactPts = state.best.react===9999 ? 0 : Math.max(0, Math.round(1000 - state.best.react)); return state.best.run + state.best.orbit + state.best.math + reactPts; }

/* ================= Theme & Tabs ================= */
const savedTheme = localStorage.getItem('theme') || 'dark';
if(savedTheme==='light') document.body.classList.add('light');
$('#themeToggle').addEventListener('click', ()=>{
  document.body.classList.toggle('light');
  localStorage.setItem('theme', document.body.classList.contains('light') ? 'light':'dark');
});

$$('.tab-btn').forEach(b=>b.addEventListener('click',()=>openTab(b.dataset.tab)));
$$('.card[data-go], .btn[data-go]').forEach(c=>c.addEventListener('click',()=>openTab(c.dataset.go)));
function openTab(id){
  $$('.tab-btn').forEach(b=>b.classList.toggle('active', b.dataset.tab===id));
  $$('.tab').forEach(t=>t.classList.toggle('active', t.id===id));
  gsap.from('#'+id+' .glass, #'+id+' .card, #'+id+' .game-card',{opacity:0,y:12,stagger:0.05,duration:.5,ease:'power2.out'});
}

/* ================= Background Stars (canvas) ================= */
const canvas = document.getElementById('bgStars');
const ctx = canvas.getContext('2d');
let W,H,stars=[]; 
function resize(){
  W=canvas.width=innerWidth; H=canvas.height=innerHeight;
  stars = Array.from({length: Math.min(400, Math.floor(W*H/6000))}, ()=>({x:Math.random()*W, y:Math.random()*H, z:Math.random()*2+0.5}));
}
addEventListener('resize', resize); resize();
let mx=0,my=0;
addEventListener('mousemove', e=>{ mx=e.clientX/W-0.5; my=e.clientY/H-0.5; });
function drawStars(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='white';
  stars.forEach(s=>{
    const px = s.x + mx*20*s.z, py = s.y + my*20*s.z;
    ctx.globalAlpha = 0.4 + s.z*0.3;
    ctx.fillRect(px,py,s.z,s.z);
  });
  requestAnimationFrame(drawStars);
}
drawStars();

/* ================= Player name init ================= */
$('#playerName').value = state.name;
$('#helloName').textContent = state.name || 'Explorer';
$('#playerName').addEventListener('input', saveName);

/* ================= Planets ================= */
const planets = [
  { name:"Mercury", img:"https://upload.wikimedia.org/wikipedia/commons/4/4a/Mercury_in_true_color.jpg", info:"Smallest planet, closest to the Sun.", tex:"https://raw.githubusercontent.com/hms5232/SolarTexture/master/mercury.jpg" },
  { name:"Venus", img:"https://upload.wikimedia.org/wikipedia/commons/e/e5/Venus-real_color.jpg", info:"Hottest planet with thick atmosphere.", tex:"https://raw.githubusercontent.com/hms5232/SolarTexture/master/venus.jpg" },
  { name:"Earth", img:"https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg", info:"Our home planet — the Blue Marble.", tex:"https://raw.githubusercontent.com/hms5232/SolarTexture/master/earth-day.jpg" },
  { name:"Mars", img:"https://upload.wikimedia.org/wikipedia/commons/0/02/OSIRIS_Mars_true_color.jpg", info:"Red planet with the tallest volcano.", tex:"https://raw.githubusercontent.com/hms5232/SolarTexture/master/mars.jpg" },
  { name:"Jupiter", img:"https://upload.wikimedia.org/wikipedia/commons/e/e2/Jupiter.jpg", info:"Gas giant with the Great Red Spot.", tex:"https://raw.githubusercontent.com/hms5232/SolarTexture/master/jupiter.jpg" },
  { name:"Saturn", img:"https://upload.wikimedia.org/wikipedia/commons/c/c7/Saturn_during_Equinox.jpg", info:"Iconic rings made of ice and rock.", tex:"https://raw.githubusercontent.com/hms5232/SolarTexture/master/saturn.jpg" },
  { name:"Uranus", img:"https://upload.wikimedia.org/wikipedia/commons/3/3d/Uranus2.jpg", info:"Ice giant with tilted rotation.", tex:"https://raw.githubusercontent.com/hms5232/SolarTexture/master/uranus.jpg" },
  { name:"Neptune", img:"https://upload.wikimedia.org/wikipedia/commons/5/56/Neptune_Full.jpg", info:"Farthest planet; supersonic winds.", tex:"https://raw.githubusercontent.com/hms5232/SolarTexture/master/neptune.jpg" }
];
const grid = $('#planetGrid');
function renderPlanets(list){
  grid.innerHTML='';
  list.forEach(p=>{
    const el=document.createElement('div');
    el.className='p-card glass';
    el.innerHTML = \`<img src="\${p.img}" alt="\${p.name}" loading="lazy"/><h4>\${p.name}</h4><p>\${p.info}</p>\`;
    el.addEventListener('click', ()=>openViewer(p));
    grid.appendChild(el);
  });
}
renderPlanets(planets);
$('#searchBox').addEventListener('input', e=>{
  const t=e.target.value.toLowerCase();
  renderPlanets(planets.filter(p=>p.name.toLowerCase().includes(t)));
});

/* ================= 3D Viewer (Three.js) ================= */
let renderer, scene, camera, mesh, controls, animId;
function openViewer(planet){
  $('#viewerTitle').textContent = planet.name;
  $('#viewerInfo').textContent = planet.info;
  $('#viewer').classList.remove('hidden');
  // setup three
  const canvas = document.getElementById('viewerCanvas');
  renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  const w = Math.min(560, innerWidth-40), h = Math.min(380, innerHeight-180);
  renderer.setSize(w,h); renderer.setPixelRatio(devicePixelRatio||1);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, w/h, 0.1, 100);
  camera.position.set(0,0,2.6);
  const light = new THREE.DirectionalLight(0xffffff, 1.2); light.position.set(4,4,6); scene.add(light);
  const amb = new THREE.AmbientLight(0x999999, .6); scene.add(amb);
  const geo = new THREE.SphereGeometry(1.1, 48, 48);
  const tex = new THREE.TextureLoader().load(planet.tex);
  const mat = new THREE.MeshStandardMaterial({map:tex});
  mesh = new THREE.Mesh(geo, mat); scene.add(mesh);
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan=false; controls.minDistance=1.6; controls.maxDistance=4;
  const animate=()=>{
    animId = requestAnimationFrame(animate);
    mesh.rotation.y += 0.003;
    controls.update();
    renderer.render(scene, camera);
  };
  animate();
}
function closeViewer(){
  $('#viewer').classList.add('hidden');
  if(animId) cancelAnimationFrame(animId);
  if(renderer){ renderer.dispose(); renderer=null; }
  scene = camera = mesh = controls = null;
}
$('#viewerClose').addEventListener('click', closeViewer);
$('#viewer').addEventListener('click', e=>{ if(e.target.id==='viewer') closeViewer(); });

/* ================= Leaderboard ================= */
function renderLeaderboard(){
  $('#bestRun').textContent   = state.best.run || 0;
  $('#bestReact').textContent = (state.best.react===9999 ? '–' : state.best.react+' ms');
  $('#bestOrbit').textContent = state.best.orbit || 0;
  $('#bestMath').textContent  = state.best.math || 0;
  $('#bestTotal').textContent = totalScore();
}
renderLeaderboard();
$('#resetScores').addEventListener('click', ()=>{ state.best = {run:0, react:9999, orbit:0, math:0}; saveBest(); });

/* ================= Games ================= */
/* Run Clicker */
let runClicks=0, runTimer=null, runDur=5000, runStarted=false, barInt=null;
$('#runStart').addEventListener('click', ()=>{
  if(runStarted) return;
  runStarted=true; runClicks=0; $('#runScore').textContent='0';
  let start=performance.now();
  $('#runStart').textContent='CLICK!';
  const inc=()=>{ if(runStarted){ runClicks++; $('#runScore').textContent=runClicks; } };
  $('#runStart').addEventListener('click', inc);
  const bar = $('#runBar'); bar.style.width='0%';
  barInt = setInterval(()=>{
    const t = performance.now()-start;
    bar.style.width = Math.min(100, t/runDur*100)+'%';
  }, 30);
  runTimer=setTimeout(()=>{
    runStarted=false; $('#runStart').textContent='Start';
    clearInterval(barInt); barInt=null;
    $('#runStart').removeEventListener('click', inc);
    if(runClicks > (state.best.run||0)){ state.best.run = runClicks; saveBest(); }
    alert('Run score: '+runClicks);
  }, runDur);
});

/* Reaction Test */
let reactArmed=false, reactStartTime=0;
$('#reactStart').addEventListener('click', ()=>{
  if(reactArmed) return;
  $('#reactArea').textContent = 'Get ready...';
  $('#reactArea').style.background = 'transparent';
  reactArmed=true;
  const delay = 700 + Math.random()*2000;
  setTimeout(()=>{
    $('#reactArea').textContent = 'GO!';
    $('#reactArea').style.background = 'rgba(122,162,255,.25)';
    reactStartTime = performance.now();
  }, delay);
});
$('#reactArea').addEventListener('click', ()=>{
  if(!reactArmed) return;
  if($('#reactArea').textContent!=='GO!'){ // early
    $('#reactArea').textContent='Too early!'; $('#reactArea').style.background='rgba(229,72,77,.25)'; reactArmed=false; return;
  }
  const t = Math.round(performance.now()-reactStartTime);
  $('#reactLast').textContent = t+' ms';
  $('#reactArea').textContent='Wait...'; $('#reactArea').style.background='transparent';
  reactArmed=false;
  if(t < (state.best.react||9999)){ state.best.react=t; saveBest(); }
});

/* Orbit Fly (canvas) */
const oc = document.getElementById('orbitCanvas');
const octx = oc.getContext('2d');
let ship, starsC, rocks, playing=false, orbitScore=0, keys={};
function resetOrbit(){
  ship = {x:30,y:oc.height/2, r:9, vx:0, vy:0};
  starsC = Array.from({length:7}, ()=>({x: 80+Math.random()*(oc.width-100), y: 20+Math.random()*(oc.height-40), r: 4}));
  rocks  = Array.from({length:5}, ()=>({x: oc.width+Math.random()*220, y: 20+Math.random()*(oc.height-40), r: 8+Math.random()*9, vx: -1.6 - Math.random()*1.5}));
  orbitScore = 0; $('#orbitScore').textContent = orbitScore;
}
resetOrbit();
addEventListener('keydown', e=>keys[e.key]=true);
addEventListener('keyup', e=>keys[e.key]=false);
function stepOrbit(){
  if(!playing) return;
  if(keys['ArrowUp']) ship.vy-=0.3;
  if(keys['ArrowDown']) ship.vy+=0.3;
  if(keys['ArrowLeft']) ship.vx-=0.3;
  if(keys['ArrowRight']) ship.vx+=0.3;
  ship.vx*=0.95; ship.vy*=0.95;
  ship.x+=ship.vx; ship.y+=ship.vy;
  ship.x=Math.max(ship.r, Math.min(oc.width-ship.r, ship.x));
  ship.y=Math.max(ship.r, Math.min(oc.height-ship.r, ship.y));
  rocks.forEach(r=>{ r.x+=r.vx; if(r.x<-20){ r.x=oc.width+Math.random()*180; r.y=20+Math.random()*(oc.height-40);} });
  starsC.forEach(s=>{
    const dx=ship.x-s.x, dy=ship.y-s.y;
    if(dx*dx+dy*dy<(ship.r+s.r)*(ship.r+s.r)){ orbitScore++; $('#orbitScore').textContent=orbitScore; s.x=80+Math.random()*(oc.width-100); s.y=20+Math.random()*(oc.height-40); }
  });
  for(const r of rocks){
    const dx=ship.x-r.x, dy=ship.y-r.y;
    if(dx*dx+dy*dy<(ship.r+r.r)*(ship.r+r.r)){ endOrbit(); return; }
  }
  // draw
  octx.clearRect(0,0,oc.width,oc.height);
  // bg
  octx.fillStyle='rgba(255,255,255,.06)'; octx.fillRect(0,0,oc.width,oc.height);
  // stars
  octx.fillStyle='white'; starsC.forEach(s=>{ octx.beginPath(); octx.arc(s.x,s.y,s.r,0,Math.PI*2); octx.fill(); });
  // rocks
  octx.fillStyle='#e5484d'; rocks.forEach(r=>{ octx.beginPath(); octx.arc(r.x,r.y,r.r,0,Math.PI*2); octx.fill(); });
  // ship
  octx.fillStyle='#7aa2ff';
  octx.beginPath(); octx.moveTo(ship.x+ship.r,ship.y); octx.lineTo(ship.x-ship.r,ship.y-ship.r*.8); octx.lineTo(ship.x-ship.r,ship.y+ship.r*.8); octx.closePath(); octx.fill();
  requestAnimationFrame(stepOrbit);
}
let orbitTimer=null;
function startOrbit(){
  if(playing) return;
  resetOrbit(); playing=true; $('#orbitStart').textContent='Playing...';
  orbitTimer=setTimeout(endOrbit,20000); requestAnimationFrame(stepOrbit);
}
function endOrbit(){
  if(!playing) return;
  playing=false; clearTimeout(orbitTimer); orbitTimer=null; $('#orbitStart').textContent='Start';
  if(orbitScore>(state.best.orbit||0)){ state.best.orbit=orbitScore; saveBest(); }
  alert('Orbit score: '+orbitScore);
}
$('#orbitStart').addEventListener('click', startOrbit);

/* Math Sprint */
let mathPlaying=false, mathTimer=null, mathScore=0, currentAnswer=0;
function newMath(){
  const ops=['+','-','×']; const a=Math.floor(Math.random()*12)+1; const b=Math.floor(Math.random()*12)+1; const op=ops[Math.floor(Math.random()*ops.length)];
  currentAnswer = op==='+'? a+b : op==='-'? a-b : a*b;
  $('#mathQ').textContent = `${a} ${op} ${b} = ?`; $('#mathA').value=''; $('#mathA').focus();
}
function endMath(){
  mathPlaying=false; $('#mathStart').textContent='Start'; clearTimeout(mathTimer); mathTimer=null;
  if(mathScore>(state.best.math||0)){ state.best.math=mathScore; saveBest(); }
  alert('Math score: '+mathScore);
}
$('#mathStart').addEventListener('click', ()=>{
  if(mathPlaying) return;
  mathScore=0; $('#mathScore').textContent=mathScore; mathPlaying=true; $('#mathStart').textContent='Playing...';
  newMath(); mathTimer=setTimeout(endMath,30000);
});
$('#mathA').addEventListener('keydown', e=>{
  if(e.key==='Enter' && mathPlaying){ const v=Number($('#mathA').value); if(v===currentAnswer){ mathScore++; $('#mathScore').textContent=mathScore; } newMath(); }
});

/* Init */
$('#helloName').textContent = state.name || 'Explorer';
$('#playerName').value = state.name;
openTab('home');
gsap.from('.hero .neon',{opacity:0,y:8,duration:.6});