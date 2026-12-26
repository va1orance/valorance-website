const root=document.documentElement, toggle=document.querySelector('#theme');
function label(){toggle.textContent=root.dataset.theme==='dark'?'Light':'Dark'}
label();
toggle.onclick=()=>{
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
  try{localStorage.setItem('islandbridge-theme',root.dataset.theme)}catch{}
  label();
};
const lines=document.querySelector('#wave g');
for(let i=0;i<36;i++){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',`M -10 ${548+i*2} C 350 ${665-i*4},510 ${620+i*4},707 ${340-i*4} S 1040 ${40+i*10},1175 ${208+i*6} S 1340 ${356-i*6},1470 ${130+i*2}`);
  path.setAttribute('opacity',String(.1+.35*(1-i/36)));
  lines.append(path);
}
