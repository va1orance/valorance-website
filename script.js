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
