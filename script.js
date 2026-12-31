const root = document.documentElement;
const theme = document.querySelector('header button');
function applyTheme(value) {
  root.dataset.theme = value;
  document.querySelector('#learneth .try').href = 'learneth/demo/?theme='+value;
  for (const source of document.querySelectorAll("source[data-dark]")) source.srcset = source.dataset[value];
  for (const img of document.querySelectorAll("img[data-dark]")) img.src = img.dataset[value];
  theme.setAttribute('aria-label', value === 'dark' ? 'Use light theme' : 'Use dark theme');
  document.querySelector('meta[name=theme-color]').content = value === 'dark' ? '#101115' : '#ffffff';
}
applyTheme(root.dataset.theme);
theme.onclick = () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
};

const stage = document.querySelector('.showcase');
const motion = matchMedia('(prefers-reduced-motion:no-preference) and (pointer:fine)');
function shift(x,y) {
  stage.style.setProperty('--dx', x+'px');
  stage.style.setProperty('--dy', y+'px');
}
stage.onpointermove = e => {
  if (!motion.matches) return;
  const r = stage.getBoundingClientRect();
  shift(((e.clientX-r.left)/r.width-.5)*26, ((e.clientY-r.top)/r.height-.5)*15);
};
stage.onpointerleave = () => shift(0,0);
for (const item of document.querySelectorAll('.product,#projects a')) {
  const peer = document.querySelector((item.matches('.product')?'#projects':'.showcase')+' a[href="'+item.getAttribute('href')+'"]');
  if (!peer) continue;
  for (const event of ['pointerenter','pointerleave','focus','blur']) {
    item.addEventListener(event, () => peer.classList.toggle('raised',event==='focus'||event==='pointerenter'));
  }
}

// Track the project under the reading line without changing scroll position.
const rail = document.querySelector('.rail');
const links = [...rail.querySelectorAll('a')];
const stories = links.map(link => document.querySelector(link.hash));
let current;
function trackChapter() {
  const next = links[stories.findLastIndex(story => story.getBoundingClientRect().top <= innerHeight * .4)];
  if (next === current) return;
  current?.removeAttribute('aria-current');
  current = next;
  if (!current) return;
  current.setAttribute('aria-current','location');
  if (rail.scrollWidth > rail.clientWidth && !rail.querySelector(':focus-visible')) {
    const center = current.getBoundingClientRect().left + current.offsetWidth/2;
    rail.scrollLeft += center - rail.getBoundingClientRect().left - rail.clientWidth/2;
  }
}
addEventListener('scroll',trackChapter,{passive:true});
addEventListener('resize',trackChapter);
trackChapter();

// Keep the pre-rendered pose until the visitor requests WebGL.
const zen=document.querySelector('.zen');
const rotate=zen.querySelector('button');
const canvas=zen.querySelector('canvas');
const poster=zen.querySelector('img');
const statusText=zen.querySelector('[role=status]');
let render;
let pitch=-.52, yaw=.08;
function pose(x,y) {
  yaw=Math.max(-1.1,Math.min(1.1,x));
  pitch=Math.max(-1.25,Math.min(.6,y));
  render(pitch,yaw,Math.min(1800,Math.round(zen.clientWidth*devicePixelRatio*1.4)));
}
rotate.hidden=false;
rotate.onclick=async()=>{
  if(!canvas.hidden){
    canvas.hidden=true;
    poster.hidden=false;
    statusText.textContent='';
    rotate.textContent='Rotate in 3D';
    return;
  }
  rotate.disabled=true;
  rotate.textContent='Loading…';
  try {
    if(!render)render=(await import('./assets/zen/model.js')).createZen(canvas);
    pose(.08,-.52);
    canvas.hidden=false;
    poster.hidden=true;
    rotate.textContent='Close 3D view';
    statusText.textContent='Drag or use the arrow keys to rotate.';
    canvas.focus({preventScroll:true});
  } catch {
    statusText.textContent='3D view unavailable. Showing the still preview.';
    rotate.hidden=true;
  } finally {rotate.disabled=false}
};
let start;
canvas.onpointerdown=e=>{
  if(!e.isPrimary)return;
  canvas.setPointerCapture(e.pointerId);
  start={x:e.clientX,y:e.clientY,yaw,pitch};
};
canvas.onlostpointercapture=()=>{start=null};
canvas.onpointermove=e=>{
  if(start && e.isPrimary)pose(start.yaw+(e.clientX-start.x)*.007,start.pitch+(e.clientY-start.y)*.007);
};
canvas.onkeydown=e=>{
  const move={ArrowUp:[0,-.1],ArrowDown:[0,.1],ArrowLeft:[-.1,0],ArrowRight:[.1,0]}[e.key];
  if(move)pose(yaw+move[0],pitch+move[1]);
  else if(e.key==='Home')pose(.08,-.52);
  else if(e.key==='Escape'){rotate.click();rotate.focus()}
  else return;
  e.preventDefault();
};

// Each collection reuses the same project links and real product images.
const opening=document.querySelector('.opening');
const controls=opening.querySelector('.controls');
const choices=[...controls.querySelectorAll('[data-set]')];
const groups={
  all:['islandbridge','vista','learneth','macrolift','valenora'],
  android:['islandbridge','vista','macrolift','valenora'],
  study:['learneth','doro-doro'],
  typing:['typetris','night']
};
function chooseCollection(set){
  opening.dataset.set=set;
  choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.set===set)));
  for(const item of opening.querySelectorAll('.product,#projects a')){
    const key=item.getAttribute('href').split('/')[0];
    item.hidden=!groups[set].includes(key) && !(set==='all' && key==='typetris' && !item.matches('.product'));
    item.classList.remove('raised');
  }
  shift(0,0);
}
choices.forEach(b=>b.onclick=()=>chooseCollection(b.dataset.set));
controls.hidden=false;
const signature=opening.querySelector('.signature');
const replay=controls.querySelector('.replay');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function drawSignature(){
  if(!signature.hasAttribute('src'))signature.src='assets/val-intro.webm';
  signature.currentTime=0;
  signature.play().catch(()=>{signature.removeAttribute('src');signature.load()});
}
if(signature.canPlayType('video/webm')){
  replay.hidden=false;
  replay.onclick=drawSignature;
  if(!reduced.matches)drawSignature();
  reduced.addEventListener('change',()=>{
    if(reduced.matches){signature.pause();signature.removeAttribute('src');signature.load()}
  });
}
