import * as T from './three.module.min.js';

// Dimensions in millimetres. Build both shells around the same staggered
// switch centres, mirroring the outline but never the key legends.
export function createZen(canvas) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
  const scene=new T.Scene(), board=new T.Group();
  scene.add(board);
  const camera=new T.OrthographicCamera(-150,150,85,-85,1,800);
  camera.position.z=400;
  scene.add(new T.HemisphereLight(0xfffaff,0x777494,1.35));
  function light(color,strength,x,y,z){
    const source=new T.DirectionalLight(color,strength);
    source.position.set(x,y,z);
    scene.add(source);
  }
  light(0xfff5df,2,-3,5,7);
  light(0xc7dfff,2.7,6,1,1);
  light(0xffcb63,1.2,-4,-6,.5);

  function part(parent,geometry,color,x,y,z,metalness=.12){
    const material=new T.MeshStandardMaterial({color,metalness,roughness:.42});
    const mesh=new T.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function solid(shape,depth,bevel){
    return new T.ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4,curveSegments:5});
  }
  function rounded(w,h,r){
    const s=new T.Shape(),x=w/2,y=h/2;
    s.moveTo(-x+r,-y);
    s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);
    s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
    s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);
    s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
    return s;
  }
  function label(parent,text,x,y,z,w,h,ink,background){
    const face=document.createElement('canvas');
    face.width=256;face.height=Math.round(256*h/w);
    const ctx=face.getContext('2d');
    if(background){ctx.fillStyle=background;ctx.fillRect(0,0,256,face.height)}
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;
    const lines=text.split('|');
    ctx.font=lines.length===1?'600 155px Arial':'bold 51px monospace';
    lines.forEach((line,i)=>ctx.fillText(line,128,face.height/2+(i-(lines.length-1)/2)*83));
    const map=new T.CanvasTexture(face);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}));
    plane.position.set(x,y,z);parent.add(plane);
  }
  const cap=solid(rounded(14.4,13.4,1.8),2.3,1);
  const socket=solid(rounded(16,15,2),.55,.45);
  const palette={y:0xffcb10,p:0x604784,b:0x907168,g:0xc99b43};
  function key(half,x,y,angle,legend,color){
    const group=new T.Group();half.add(group);
    group.position.set(x,y,0);group.rotation.z=angle;
    part(group,socket,0x14151b,0,0,5.5);
    part(group,cap,palette[color]||0x454650,0,0,7.5);
    if(legend)label(group,legend,0,.25,10.84,10,10,color==='p'?'#fff4da':'#211d29');
  }
  for(const side of [-1,1]){
    const half=new T.Group();board.add(half);
    half.position.set(side*70,0,0);
    half.rotation.z=-side*.16;
    // The inside edge carries the e-paper display above the thumb fan.
    const outline=[[-55,-24],[-55,27],[-25,32],[-11,36],[14,36],[37,31],[55,31],[55,-20],[61,-40],[39,-49],[10,-41],[-16,-39],[-18,-25]];
    const shape=new T.Shape();
    const points=outline.map(([x,y])=>new T.Vector2(-side*x,y+5));
    for(let i=0;i<points.length;i++){
      const p=points[i],q=points[(i+1)%points.length];
      const mid=p.clone().lerp(q,.5);
      if(!i)shape.moveTo(mid.x,mid.y);
      const end=q.clone().lerp(points[(i+2)%points.length],.5);
      const a=q.clone().lerp(mid,Math.min(.85,3/mid.distanceTo(q)));
      const b=q.clone().lerp(end,Math.min(.85,3/end.distanceTo(q)));
      shape.lineTo(a.x,a.y);shape.quadraticCurveTo(q.x,q.y,b.x,b.y);
    }
    part(half,solid(shape,2,1),0x252632,0,0,-2,.45);
    part(half,solid(shape,3,1.3),0x888897,0,0,1.2,.62);
    part(half,solid(shape,.25,.32),0x353541,0,0,5.1,.33);
    const rows=side<0?['bflkq','nshtm','xvjdz']:['pgou.','ycaei',"'w/;,"];
    const hues=side<0?['bbgpp','yyyyb','pppgp']:['bbygp','bgyyy','pbppp'];
    rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
      const col=side<0?i:4-i;
      key(half,-side*(-45+18*col),[23,26,30,26,23][col]-17*j,0,ch,hues[j][i]);
    }));
    key(half,side*5,-25,0,'⇧','g');
    key(half,-side*14,-27,side*.13,side<0?'r':'␣','y');
    key(half,-side*34,-32,side*.38,'');
    const x=-side*45;
    part(half,solid(rounded(16,39,2),.6,.45),0x13151e,x,12,5.7);
    label(half,side<0?'▰▰▰| |ZEN| |01':'▰▰▰| |NITE| |BT',x,12,6.88,13.2,33,'#242731','#d6d9d0');
    for(const y of [-12,34]){
      const screw=part(half,new T.CylinderGeometry(1.2,1.2,.5,24),0xccccdd,x,y,5.8,.7);
      screw.rotation.x=Math.PI/2;
      part(half,new T.BoxGeometry(1.4,.27,.2),0x14141a,x,y,6.1);
    }
  }
  return (pitch=-.52,yaw=.08,width=2200)=>{
    if(canvas.width!==width)renderer.setSize(width,Math.round(width*17/30),false);
    board.rotation.set(pitch,yaw,-.045,'YXZ');
    renderer.render(scene,camera);
  };
}
