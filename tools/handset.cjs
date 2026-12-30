// Studio renderer. Dimensions are in design units. Browser visitors receive
// only the transparent frame and stills, never a WebGL dependency.
const fs = require('node:fs');
const path = require('node:path');

async function createStudio(browser) {
  const studio = await browser.newPage();
  await studio.addScriptTag({path:path.join(path.dirname(require.resolve('three')), 'three.min.js')});
  await studio.evaluate(() => {
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
    const scene = new T.Scene();
    const device = new T.Group();
    scene.add(device);
    // Sweep the perimeter through a machined cross-section. Constant corner
    // centres keep the polished chamfers tangent even on the shortest sides.
    function loop(inset,z) {
      const points = [];
      for(let quadrant=0;quadrant<4;quadrant++){
        const cx=[144,-144,-144,144][quadrant],cy=[366,366,-366,-366][quadrant];
        for(let j=0;j<=48;j++){
          const a=(quadrant+j/48)*Math.PI/2;
          points.push([cx+(56-inset)*Math.cos(a),cy+(56-inset)*Math.sin(a),z]);
        }
      }
      return points;
    }
    function add(geometry,material) {
      const mesh = new T.Mesh(geometry,material);
      device.add(mesh);
      return mesh;
    }
    // Reflect long studio strip lights and flags into the brushed rail.
    function finish(brightness,roughness){
      return new T.ShaderMaterial({
        side:T.DoubleSide,
        uniforms:{base:{value:brightness},rough:{value:roughness}},
        vertexShader:`
          varying vec3 n; varying vec3 p;
          void main(){
            n=normalMatrix*normal; p=position;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`,
        fragmentShader:`
          varying vec3 n; varying vec3 p;
          uniform float base,rough;
          float lamp(float d,float w){return exp(-d*d/(w*w));}
          void main(){
            vec3 r=reflect(vec3(0.,0.,-1.),normalize(n));
            float t=dot(r,vec3(.52,.77,.29))+p.y*.0013+p.x*.00031;
            float lights=.75*lamp(t-.59,.08+rough)+.9*lamp(t+.32,.15+rough)
                        +.5*lamp(t+.95,.045+rough)+.52*lamp(t-.04,.024+rough);
            float grain=fract(sin(dot(floor(p.xy*vec2(2.,4.)),vec2(12.9898,78.233)))*43758.54);
            float v=base*(.33+lights+.16*r.y+rough*(grain-.5));
            if(abs(abs(p.y)-329.)<2.3 && abs(p.x)>194.) v*=.42;
            gl_FragColor=vec4(v*vec3(.975,.99,1.035)+.012,1.);
          }`
      });
    }
    function rail(profile,mat){
      const g=new T.BufferGeometry(),pos=[],indices=[];
      profile.forEach(([inset,z],row)=>{
        const ring=loop(inset,z),count=ring.length;
        ring.forEach((pt,i)=>{
          pos.push(...pt);
          if(row){
            const a=(row-1)*count+i, b=(row-1)*count+(i+1)%count;
            indices.push(a,b,a+count,b,b+count,a+count);
          }
        });
      });
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setIndex(indices);g.computeVertexNormals();add(g,mat);
    }
    rail([[8,-42],[3,-41],[.9,-39],[0,-35],[0,-7],[.35,-5.5],[1,-4.5]],finish(.86,.19));
    rail([[1,-4.5],[1.5,-3.7],[2.7,-2.9],[4.5,-2.3]],finish(1.18,.015));
    rail([[4.5,-2.3],[5.5,-2.15],[6.2,-1.8]],finish(.18,.06));
    rail([[6.2,-1.8],[6.8,-.8],[7.6,-.3],[8,0]],finish(.53,.018));
    rail([[8,0],[9,.25],[10,.36],[14,.38]],finish(.049,.02));
    function block(x,y,z,w,h,d,m){
      const mesh=add(new T.BoxGeometry(w,h,d),m);
      mesh.position.set(x,y,z);return mesh;
    }
    const black=new T.MeshBasicMaterial({color:0x060608});
    for(const [y,h] of [[220,109],[69,67]]){
      block(199.4,y,-20,4.8,h+2,13,black);
      const key = new T.Shape();
      key.moveTo(-3,-h/2);key.lineTo(0,-h/2);key.quadraticCurveTo(3,-h/2,3,-h/2+4);
      key.lineTo(3,h/2-4);key.quadraticCurveTo(3,h/2,0,h/2);key.lineTo(-3,h/2);
      const mesh=add(new T.ExtrudeGeometry(key,{depth:9,bevelSegments:6,bevelSize:.8,bevelThickness:1.1,steps:1}),finish(.99,.105));
      mesh.position.set(201,y,-24.5);
    }
    // Earpiece grille, sapphire lens, sensor and anti-reflection coatings.
    block(0,416.4,-1.5,60,2.2,.4,black);
    for(let i=-29;i<=29;i+=2)block(i,416.4,-1.2,.8,1,.4,finish(.42,.12));
    function disc(x,y,z,r,color){
      const m=add(new T.CircleGeometry(r,96),new T.MeshBasicMaterial({color}));
      m.position.set(x,y,z);
    }
    [0x28282b,0x040406,0x191f31,0x060716,0x151931,0x010412].forEach((c,i)=>disc(0,388,.55+i*.05,[8,7.5,5.2,4.6,3.6,2.9][i],c));
    disc(-1.75,390,.93,1.05,0x485075);disc(1.85,386.6,.96,.72,0x192358);
    // Screen opening and texture coordinates use identical outlines.
    const border=loop(13.8,.35);
    const g=new T.BufferGeometry(),pos=[0,0,.35],uv=[.5,.5],idx=[];
    border.forEach(([x,y,z],i)=>{
      pos.push(x,y,z);uv.push(x/372+.5,y/816+.5);
      idx.push(0,i+1,1+(i+1)%border.length);
    });
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const screen=add(g,new T.MeshBasicMaterial());
    window.renderDevice=async (image,angle,tilt,scale)=>{
      screen.visible=!!image;
      if(image){
        const tex=await new T.TextureLoader().loadAsync(image);
        tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
        screen.material.map=tex;screen.material.needsUpdate=true;
      }
      device.rotation.set(tilt,angle,0,'YXZ');
      const w=image?500:412,h=image?900:844;
      renderer.setSize(w*scale,h*scale);
      const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,2400);
      cam.position.z=1300;
      renderer.render(scene,cam);
      const result=renderer.domElement.toDataURL(image?'image/webp':'image/png',.96);
      if(image)screen.material.map.dispose();
      return result;
    };
  });
  return {
    async render(file,pixels=null,yaw=0,tilt=0,scale=3){
      const url=pixels?'data:image/png;base64,'+pixels.toString('base64'):null;
      const shot=await studio.evaluate(args=>window.renderDevice(...args),[url,yaw,tilt,scale]);
      fs.writeFileSync(file,Buffer.from(shot.split(',')[1],'base64'));
    },
    close:()=>studio.close()
  };
}
module.exports = {createStudio};
