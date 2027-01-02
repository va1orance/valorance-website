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
  typing:['typerise','night']
};
function chooseCollection(set){
  opening.dataset.set=set;
  choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.set===set)));
  for(const item of opening.querySelectorAll('.product,#projects a')){
    const key=item.getAttribute('href').split('/')[0];
    item.hidden=!groups[set].includes(key) && !(set==='all' && key==='typerise' && !item.matches('.product'));
    item.classList.remove('raised');
  }
  shift(0,0);
}
choices.forEach(b=>b.onclick=()=>chooseCollection(b.dataset.set));
controls.hidden=false;
const signature=opening.querySelector('.signature');
const lightButton=controls.querySelector('.replay');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');

// One connected stroke starts on the L and ends on the next tile’s A.
// The pen lifts between those strokes, so no light crosses the open gap.
function buildLightTrack(){
  const tile=signature.querySelector('#val-tile');
  const {width,height}=tile.viewBox.baseVal;
  const pitch=tile.width.baseVal.value;
  const row=tile.height.baseVal.value;
  const points=[[1530,256],[1916,925],[2174,925],[width+128,259],
    [width+364,259],[width+748,924],[width+1132,257],[width+1527,926]];
  let length=0;
  const track=points.map(([x,y],i)=>{
    if(i)length+=Math.hypot(x-points[i-1][0],y-points[i-1][1])*pitch/width;
    return {x:x*pitch/width,y:y*row/height,d:length};
  });
  return {track,length,pitch,row};
}
const {track,length:strokeLength,pitch:tileWidth,row:tileHeight}=buildLightTrack();
const segments=[...signature.querySelectorAll('.travel path')];
const tails=[45,88,74,60,46,31,14];
const longestTail=Math.max(...tails);
function position(distance,x,y){
  const i=track.findIndex(point=>point.d>=distance);
  const a=track[Math.max(0,i-1)],b=track[i];
  const t=i?(distance-a.d)/(b.d-a.d):0;
  return [x+a.x+(b.x-a.x)*t,y+a.y+(b.y-a.y)*t];
}
function paintLight(time){
  const paths=segments.map(()=>'');
  // Work in the same rotated coordinates as the pattern. Offset adjacent
  // rows to keep the pulses from forming a single sweeping stripe.
  for(let row=0;row<10;row++){
    const phase=time*.245+row*strokeLength*1.382;
    const head=phase%strokeLength;
    const start=Math.floor(phase/strokeLength)%3;
    for(let tile=start-6;tile<5;tile+=3){
      for(let prev=0;prev<=(head<longestTail?1:0);prev++){
        const x=(tile-prev)*tileWidth,y=row*tileHeight;
        const end=prev?strokeLength:head;
        // Skip the pulses outside the rotated viewport.
        const [u,v]=position(end,x,y);
        const front=u.toFixed(2)+' '+v.toFixed(2);
        const sx=.866*u+.5*v,sy=.866*v-.5*u;
        if(sx < -100 || sx>1540 || sy < -100 || sy>820)continue;
        for(let k=0;k<tails.length;k++){
          const from=Math.max(0,head-tails[k]+prev*strokeLength);
          if(from>=end)continue;
          const [px,py]=position(from,x,y);
          paths[k]+='M'+px.toFixed(2)+' '+py.toFixed(2);
          for(const point of track){
            if(point.d>from && point.d<end)paths[k]+='L'+(x+point.x).toFixed(2)+' '+(y+point.y).toFixed(2);
          }
          paths[k]+='L'+front;
        }
      }
    }
  }
  segments.forEach((path,i)=>path.setAttribute('d',paths[i]));
}
let enabled=!reduced.matches,visible=true,frame=0,last=0,elapsed=0;
function tick(now){
  if(last)elapsed+=Math.min(64,now-last);
  last=now;
  paintLight(elapsed);
  frame=requestAnimationFrame(tick);
}
function syncLight(){
  cancelAnimationFrame(frame);
  last=0;
  lightButton.toggleAttribute('data-running',enabled);
  lightButton.title=enabled?'Pause traveling light':'Play traveling light';
  lightButton.setAttribute('aria-label',lightButton.title);
  if(enabled && visible && !document.hidden)frame=requestAnimationFrame(tick);
}
lightButton.hidden=false;
lightButton.onclick=()=>{enabled=!enabled;syncLight()};
reduced.addEventListener('change',()=>{
  enabled=!reduced.matches;
  if(!enabled)segments.forEach(path=>path.removeAttribute('d'));
  syncLight();
});
document.addEventListener('visibilitychange',syncLight);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  syncLight();
}).observe(signature);
syncLight();
