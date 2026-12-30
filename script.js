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
