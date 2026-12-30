// Self-contained example. A practice answer never enters a tutor request.
(() => {
  const lessons = [
    ['Velocity','A cyclist travels 60 metres east in 10 seconds.','What is her average velocity in metres per second east?',6,'60 m ÷ 10 s = 6 m/s east.','Divide displacement by elapsed time. Keep the direction.'],
    ['Acceleration','She speeds up from 6 to 12 m/s in 3 seconds.','What is her average acceleration in m/s²?',2,'(12 − 6) m/s ÷ 3 s = 2 m/s².','Find the change in velocity, then divide by 3 seconds.'],
    ['Distance','She holds a steady speed of 12 m/s for 10 seconds.','How far does she ride in metres?',120,'12 m/s × 10 s = 120 m.','Multiply speed by elapsed time.']
  ];
  const el = id => document.getElementById(id);
  const topics = [...el('topics').children], solved = new Set();
  let current = 0;
  function draw(index) {
    current = index;
    const [title,context,question] = lessons[index];
    el('practice-title').textContent = title;
    el('context').textContent = context;
    el('question').textContent = question;
    el('estimate').value = '';
    el('verdict').textContent = '';
    el('advance').hidden = !solved.has(index);
    el('rider').getAnimations().forEach(a=>a.cancel());
    topics.forEach((button,i)=>button.setAttribute('aria-current',i===index?'step':'false'));
  }
  topics.forEach((button,i)=>button.onclick=()=>draw(i));
  el('hint').onclick=()=>{el('verdict').textContent=lessons[current][5]};
  el('ride').onclick=()=>{
    const rider = el('rider');
    rider.getAnimations().forEach(a=>a.cancel());
    rider.animate([{transform:'translateX(0px)'},{transform:'translateX(490px)'}],{
      duration:matchMedia('(prefers-reduced-motion:reduce)').matches?0:current===2?1450:2900,
      easing:current===1?'cubic-bezier(.33,.21,.67,.55)':'linear',fill:'forwards'
    });
  };
  el('practice-form').onsubmit=e=>{
    e.preventDefault();
    const [, , , answer,explanation,hint]=lessons[current];
    if(el('estimate').valueAsNumber!==answer){
      el('verdict').textContent='Try again. '+hint;
      return;
    }
    solved.add(current);
    topics[current].classList.add('solved');
    el('mastery').value=solved.size;
    el('mastery-text').textContent=solved.size+' of 3 complete';
    el('verdict').textContent='Correct. '+explanation;
    el('advance').hidden=false;
    if(solved.size===3) el('advance').textContent='Practice again ↻';
  };
  el('advance').onclick=()=>{
    if(solved.size===3){
      solved.clear();
      topics.forEach(t=>t.classList.remove('solved'));
      el('mastery').value=0;
      el('mastery-text').textContent='0 of 3 complete';
      el('advance').textContent='Next topic →';
    }
    draw(lessons.findIndex((_,i)=>!solved.has(i)));
    el('practice-title').focus();
  };
  draw(0);
})();
