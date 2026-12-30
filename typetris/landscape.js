// Original pixel landscape. Draw once per viewport size, not on each game tick.
(() => {
  const canvas = document.getElementById('valley');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  function paint() {
    const h = 300;
    const w = Math.min(1080, Math.max(160, Math.round(h * innerWidth / innerHeight)));
    canvas.width = w;
    canvas.height = h;
    let seed = 152;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const rect = (x,y,a,b,c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b));
    };
    function disc(x,y,r,c) {
      for(let i=-r;i<=r;i++) {
        const dx=Math.round(Math.sqrt(r*r-i*i));
        rect(x-dx,y+i,2*dx+1,1,c);
      }
    }
    const sky = ctx.createLinearGradient(0,0,0,236);
    ['#161534','#43316f','#9453a0','#fc9090','#ffd39a'].forEach((c,i)=>sky.addColorStop(i/4,c));
    rect(0,0,w,h,sky);
    for(let i=0;i<w*.55;i++) {
      const x=rnd()*w,y=rnd()*124;
      rect(x,y,1,1,'#fff4d388');
      if(i%21===0){rect(x-1,y,3,1,'#fff0d4');rect(x,y-2,1,5,'#fff0d4')}
    }
    const sx=Math.round(w*.82);
    for(const [r,c] of [[52,'#ffc4a414'],[43,'#ffd6b120'],[33,'#ffe9ce30'],[27,'#fff0bd']])disc(sx,67,r,c);
    disc(sx-13,58,6,'#f9d9ac');disc(sx+6,74,4,'#f9d9ac');disc(sx+10,51,2,'#f9d9ac');
    for(let i=0;i<22;i++){
      const x=rnd()*w,y=55+rnd()*96;
      for(let j=0;j<9;j++)rect(x+rnd()*45,y+rnd()*7,8+rnd()*26,1+rnd()*2,'#ffb7a760');
    }
    // Faceted distant peaks with narrow snow lines.
    for(let layer=0;layer<3;layer++){
      const colors=[['#976398','#c27ea7'],['#624981','#9063a0'],['#41386b','#654c8b']][layer];
      for(let x=-50;x<w+120;x+=38+rnd()*68) {
        const y=89+layer*37+rnd()*46, pitch=.6+rnd()*.6;
        for(let dx=-110;dx<=110;dx++) {
          const top=y+Math.abs(dx)*pitch+Math.sin(dx*.34)*2+rnd()*2;
          if(top>230)continue;
          rect(x+dx,top,1,232-top,colors[dx>0?0:1]);
          if(top-y<15+rnd()*7)rect(x+dx,top,1,1+rnd()*5,dx>0?'#b987b3':'#ffc0ac');
        }
      }
    }
    rect(0,230,w,70,'#302960');
    for(let i=0;i<w*1.7;i++){
      const y=rnd()*70;
      rect(rnd()*w,230+y,1+rnd()*11,1,'#998ada44');
      if(i%7===0)rect(w/2+rnd()*96-48,230+y*.7,rnd()*12,1,'#ffab9e99');
    }
    function pine(x,y,size,c) {
      rect(x-1,y-size,2,size,c);
      for(let i=0;i<size*.86;i++) {
        const d=Math.round((i*.185+1)*(1-(i%9)/19)+rnd()*2);
        rect(x-d,y-size+i,2*d,1,c);
      }
    }
    for(const side of [0,1]){
      for(let d=0;d<w*.44;d+=2){
        const x=side?w-d:d, y=184+d/w*216+Math.sin(d*.13)*4;
        rect(x,y,2,h-y,'#211c44');
        if(rnd()<.43)pine(x,y,12+rnd()*35,'#211c44');
      }
      for(let d=0;d<w*.37;d+=3) {
        const x=side?w-d-3:d,y=Math.floor((218+d/w*216+Math.sin(d*.06)*6)/4)*4;
        rect(x,y,3,310-y,'#110f2a');
        rect(x,y,3,3,'#493f75');
        if(rnd()<.12)pine(x,y,26+97*rnd()*(1-d/(w*.37)),'#110f2a');
        if(rnd()<.12){rect(x,y-6,1,6,'#ddaea0');rect(x-2,y-7,5,2,'#ff708b')}
      }
    }
    for(let i=0;i<28;i++)rect(rnd()*w,215+rnd()*82,1,1,'#ffda80');
  }
  paint();
  let frame;
  addEventListener('resize',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)});
})();
