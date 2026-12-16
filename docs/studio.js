(function(){
'use strict';
function read(buffer){
  const dv=new DataView(buffer),num=i=>dv.getUint32(i,true);
  if(num(0)!==0x46546c67||num(4)!==2||num(8)!==buffer.byteLength||num(16)!==0x4e4f534a)throw Error('GLB v2');
  const offset=20+num(12);
  if(num(offset+4)!==0x004e4942)throw Error('No BIN');
  const json=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,num(12))));
  const data=json.accessors.map(ac=>{
    const view=json.bufferViews[ac.bufferView],T=({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[ac.componentType];
    const size=({SCALAR:1,VEC2:2,VEC3:3,VEC4:4})[ac.type];
    const pos=offset+8+(view.byteOffset||0)+(ac.byteOffset||0);
    if(!T||!size||ac.sparse||view.byteStride&&view.byteStride!==size*T.BYTES_PER_ELEMENT)throw Error('Accessor');
    return new T(buffer,pos,size*ac.count);
  });
  return {json,data};
}
function multiply(a,b){
  const r=new Float32Array(16);
  for(let i=0;i<16;i++){
    const j=i%4,k=i-j;
    r[i]=a[j]*b[k]+a[4+j]*b[k+1]+a[8+j]*b[k+2]+a[12+j]*b[k+3];
  }
  return r;
}
function matrix({translation:[a,b,c]=[0,0,0],scale:[i,j,k]=[1,1,1],rotation:[x,y,z,w]=[0,0,0,1]}){
  return [(1-2*y*y-2*z*z)*i,2*(x*y+z*w)*i,2*(x*z-y*w)*i,0,
   2*(x*y-z*w)*j,(1-2*x*x-2*z*z)*j,2*(y*z+x*w)*j,0,
   2*(x*z+y*w)*k,2*(y*z-x*w)*k,(1-2*x*x-2*y*y)*k,0,a,b,c,1];
}
function clipsFor(json,data){
 return (json.animations||[]).map(clip=>{
   let length=0;
   const advance=clip.channels.map(({sampler,target})=>{
     const s=clip.samplers[sampler],keys=data[s.input],v=data[s.output];
     length=Math.max(length,keys[keys.length-1]);
     const q=target.path==='rotation',n=q?4:3;
     return (nodes,t)=>{
       let r=0;while(r<keys.length-1&&keys[r]<t)r++;
       const l=Math.max(0,r-1);
       let b=l===r||s.interpolation==='STEP'?0:Math.max(0,Math.min(1,(t-keys[l])/(keys[r]-keys[l]))),a=1-b;
       if(q){
         let dot=0;for(let j=0;j<4;j++)dot+=v[l*4+j]*v[r*4+j];
         const angle=Math.acos(Math.min(1,Math.abs(dot)));
         if(angle>.001){a=Math.sin(a*angle)/Math.sin(angle);b=Math.sin(b*angle)/Math.sin(angle)}
         if(dot<0)b=-b;
       }
       const val=[];for(let j=0;j<n;j++)val.push(a*v[l*n+j]+b*v[r*n+j]);
       nodes[target.node][target.path]=val;
     };
   });
   return {name:clip.name,duration:length||1,apply:(nodes,t)=>advance.forEach(move=>move(nodes,t))};
 });
}
function model(g,gl,program,objects){
 const {json:j,data:d}=g,clips=clipsFor(j,d);
 const vertex=`attribute vec3 position, normal;
 uniform mat4 world;
 uniform vec2 fit;
 varying vec3 n;
 varying vec3 pos;
 void main(){
  vec3 x=world[0].xyz,y=world[1].xyz,z=world[2].xyz;
  n=normalize(mat3(cross(y,z),cross(z,x),cross(x,y))*normal);
  pos=(world*vec4(position,1.)).xyz;
  gl_Position=vec4(pos.xy*fit-vec2(0.,0.055),-pos.z*.32,1.);
 }`;
 const fragment=`precision highp float;
 varying vec3 n;
 varying vec3 pos;
 uniform vec4 base;
 uniform float gloss;
 void main(){
  vec3 N=normalize(n),V=normalize(vec3(-pos.xy*.10,1.));
  vec3 L=normalize(vec3(-.54,.75,.74)),R=reflect(-V,N);
  float light=clamp(dot(N,L)*.64+.46,0.,1.);
  float edge=pow(max(0.,1.-max(0.,dot(N,V))),3.);
  vec3 c=base.rgb*(vec3(.45,.56,.66)+light*vec3(.65,.54,.42));
  c+=base.rgb*max(0.,-N.y)*vec3(.05,.14,.14);
  c+=edge*(vec3(.08,.23,.26)+base.rgb*.19)*gloss;
  float spot=pow(max(0.,dot(N,normalize(L+V))),95.);
  float strip=pow(max(0.,dot(R,normalize(vec3(.95,.4,-.14)))),48.);
  float soft=pow(max(0.,dot(R,normalize(vec3(-.58,.87,.33)))),7.);
  c+=gloss*(vec3(spot*.72+soft*.16)+strip*vec3(.38,.78,.93));
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.454545)),1.);
 }`;
 function compile(type,src){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
   gl.attachShader(program,s);gl.deleteShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Shader');
 }
 compile(gl.VERTEX_SHADER,vertex);compile(gl.FRAGMENT_SHADER,fragment);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Program');
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 const attrs=['position','normal'].map(x=>gl.getAttribLocation(program,x));
 attrs.forEach(x=>gl.enableVertexAttribArray(x));
 const [world,fit,base,gloss]=['world','fit','base','gloss'].map(x=>gl.getUniformLocation(program,x));
 function buffer(i,type){
   const b=gl.createBuffer();objects.push(b);gl.bindBuffer(type,b);gl.bufferData(type,d[i],gl.STATIC_DRAW);return b;
 }
 const meshes=j.meshes.map(m=>{
   const p=m.primitives[0],mat=j.materials[p.material],pbr=mat.pbrMetallicRoughness;
   const arr=[p.attributes.POSITION,p.attributes.NORMAL].map(i=>buffer(i,gl.ARRAY_BUFFER));
   const idx=buffer(p.indices,gl.ELEMENT_ARRAY_BUFFER),count=d[p.indices].length;
   if(!(d[p.indices] instanceof Uint16Array))throw Error('Index format');
   const reflectivity=.32+.65*(1-(pbr.roughnessFactor??.35));
   return local=>{
     gl.uniformMatrix4fv(world,false,local);gl.uniform4fv(base,pbr.baseColorFactor);
     gl.uniform1f(gloss,reflectivity);
     arr.forEach((b,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(attrs[i],3,gl.FLOAT,false,0,0)});
     gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
   };
 });
 function draw(index,time,yaw,pitch,w,h){
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const z=Math.min(.63,w/h*.56);gl.uniform2f(fit,z*h/w,z);
   const nodes=j.nodes.map(o=>({...o}));
   const clip=clips[index];clip.apply(nodes,time%clip.duration);
   function visit(i,m){
     const node=nodes[i],local=multiply(m,node.matrix||matrix(node));
     if(node.mesh!=null)meshes[node.mesh](local);
     if(node.children)node.children.forEach(k=>visit(k,local));
   }
   function axis(x,y,a){return matrix({rotation:[x*Math.sin(a/2),y*Math.sin(a/2),0,Math.cos(a/2)]})}
   const rot=multiply(axis(1,0,pitch),axis(0,1,yaw));
   j.scenes[j.scene||0].nodes.forEach(i=>visit(i,rot));
 }
 return {clips,draw};
}
window.mountOwlStudio=function(container,vi=false){
 const tr=(a,b)=>vi?b:a,ctrl=new AbortController(),s=ctrl.signal;
 const add=(x,e,f)=>x.addEventListener(e,f,{signal:s});
 let dead=false,raf=0,gl,program,observer,view,vis=true;
 let yaw=0,pitch=.034,index=0,t=0,last=0,dirty=true,pointer=null;
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let play=!motion.matches;
 const objects=[];
 const root=document.createElement('section');
 root.className='ohsScene';
 root.innerHTML=`<style>
 .ohsScene{--mint:#acf2d7;position:relative;overflow:hidden;text-align:center;color:#f6fbff;background:#0e2039;border-radius:26px;isolation:isolate;min-width:0;font:14px/1.42 system-ui,sans-serif}
 .ohsScene *{box-sizing:border-box}
 .ohsScene .ohsSky{position:relative;overflow:hidden;background:radial-gradient(closest-side at 50% 48%,#20656877,#10203b00 97%),radial-gradient(ellipse at 50% 76%,#2c5d7b55,transparent 69%)}
 .ohsScene .ohsSky:before{content:"";position:absolute;inset:6% 8%;opacity:.67;background:radial-gradient(circle at 11% 31%,#b2f8ec 1.6px,transparent 2.1px),radial-gradient(circle at 84% 23%,#ffe4a3 2px,transparent 2.6px),radial-gradient(circle at 75% 8%,white 1px,transparent 1.5px),radial-gradient(circle at 6% 78%,white 1.1px,transparent 1.7px),radial-gradient(circle at 95% 57%,white 1.2px,transparent 2px),radial-gradient(circle at 25% 6%,#ffd694 1px,transparent 1.5px)}
 .ohsScene .ohsSky:after{content:"";position:absolute;bottom:5%;left:25%;width:50%;height:12%;background:radial-gradient(ellipse,#04132580,transparent 68%)}
 .ohsScene canvas{position:relative;z-index:1;width:100%;height:auto;aspect-ratio:1.26;max-height:420px;display:block;cursor:grab;touch-action:pan-y;outline-offset:-7px;opacity:1}
 .ohsScene canvas:active{cursor:grabbing}
 .ohsScene .ohsCue{color:#bee1e9;font-size:12px;padding:0 14px 10px}
 .ohsScene .ohsButtons{display:flex;gap:7px;justify-content:center;align-items:center;flex-wrap:wrap;padding:1px 14px 12px}
 .ohsScene button{font:600 13px/1.3 system-ui;color:#eeffff;border:1px solid #ffffff30;background:#ffffff08;border-radius:99px;cursor:pointer;padding:9px 14px;min-height:40px;box-shadow:none}
 .ohsScene button:hover{border-color:var(--mint)}
 .ohsScene button[aria-pressed="true"]{color:#0d3842;background:var(--mint)}
 .ohsScene :focus-visible{outline:2px solid #ffcc7e}
 .ohsScene .ohsTools{display:flex;justify-content:center;gap:24px;border-top:1px solid #ffffff1a;padding:4px 0}
 .ohsScene .ohsTools button{background:transparent;border:0;color:var(--mint);font-weight:500;padding-inline:6px}
 </style><div class="ohsSky"><canvas tabindex="0"></canvas></div><div class="ohsCue" role="status"></div><div class="ohsButtons" role="group"></div><div class="ohsTools"></div>`;
 container.replaceChildren(root);
 const [canvas,cue,list,tools]=['canvas','.ohsCue','.ohsButtons','.ohsTools'].map(q=>root.querySelector(q));
 canvas.setAttribute('aria-label',tr('Owl in 3D. Drag or use arrow keys to rotate.','Cú 3D. Kéo hoặc dùng phím mũi tên để xoay.'));
 list.setAttribute('aria-label',tr('Motion clips','Động tác'));
 cue.textContent=tr('Opening the studio…','Đang mở phòng dựng…');
 function release(){
   cancelAnimationFrame(raf);if(observer)observer.disconnect();ctrl.abort();
   if(gl){objects.forEach(o=>gl.deleteBuffer(o));if(program)gl.deleteProgram(program)}
   view=null;
 }
 function fallback(){
   if(dead)return;
   dead=true;release();
   const tile=root.querySelector('.ohsSky');
   tile.style.height='260px';tile.innerHTML=typeof owlMarkup==='function'?owlMarkup(0,-1):'';
   cue.textContent=tr('3D unavailable on this device. Showing the illustrated owl.','Thiết bị chưa mở được bản 3D. Đang hiển thị cú minh họa.');
   list.hidden=tools.hidden=true;list.replaceChildren();tools.replaceChildren();
 }
 function request(){if(!raf&&!dead&&vis&&view&&!document.hidden)raf=requestAnimationFrame(frame)}
 function render(){dirty=true;request()}
 function frame(now){
   raf=0;if(dead||!vis||document.hidden)return;
   if(play&&last)t+=Math.min(.064,(now-last)*.001);last=now;
   if(play||dirty){
     const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
     if(!w||!h)return;
     if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
     try{view.draw(index,t,yaw,pitch,w,h)}catch(e){fallback();return}
     dirty=false;
   }
   if(play)request();
 }
 function setPlay(ok){
   play=ok;last=0;
   toggle.textContent=play?tr('Ⅱ  Pause','Ⅱ  Tạm dừng'):tr('▷  Play','▷  Phát');
   render();
 }
 function button(parent,label,cb){
   const b=document.createElement('button');b.type='button';b.textContent=label;add(b,'click',cb);parent.appendChild(b);return b;
 }
 const toggle=button(tools,'',()=>setPlay(!play));
 button(tools,tr('Reset angle','Góc ban đầu'),()=>{yaw=0;pitch=.034;render()});
 async function start(){
  gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});
  if(!gl)throw Error('No WebGL');
  let buffer;
  if(window.OWL_BIN)buffer=Uint8Array.from(atob(window.OWL_BIN),x=>x.charCodeAt(0)).buffer;
  else{
    const response=await fetch('./assets/owl.glb',{signal:s});if(!response.ok)throw Error('Missing GLB');
    buffer=await response.arrayBuffer();
  }
  if(dead)return;
  program=gl.createProgram();view=model(read(buffer),gl,program,objects);
  const names={Idle:'Thở',Bounce:'Nhún',Blink:'Chớp mắt',Tilt:'Nghiêng đầu',Wave:'Vẫy cánh',Settle:'Thư giãn',Dream:'Mơ màng'};
  const clips=view.clips;
  if(!clips.length)throw Error('No animations');
  const buttons=clips.map((c,i)=>button(list,vi?names[c.name]||c.name:c.name,()=>{
    index=i;t=play?0:c.duration*.46;last=0;
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));render();
  }));
  buttons[0].setAttribute('aria-pressed','true');
  cue.textContent=tr('Drag to turn · Choose a motion','Kéo để xoay · Chọn một động tác');
  function turn(dx,dy){yaw+=dx;pitch=Math.max(-.72,Math.min(.72,pitch+dy));render()}
  add(canvas,'contextmenu',e=>e.preventDefault());
  add(canvas,'pointerdown',e=>{if(e.isPrimary){pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}});
  add(canvas,'pointermove',e=>{
   if(!pointer||pointer.id!==e.pointerId)return;
   turn((e.clientX-pointer.x)*.013,(e.clientY-pointer.y)*.009);
   pointer.x=e.clientX;pointer.y=e.clientY;
  });
  add(canvas,'lostpointercapture',()=>{pointer=null});
  add(canvas,'keydown',e=>{
   const d={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];
   if(d){e.preventDefault();turn(...d)}
  });
  add(canvas,'webglcontextlost',fallback);
  add(document,'visibilitychange',()=>{last=0;render()});
  if(motion.addEventListener)add(motion,'change',()=>setPlay(!motion.matches));
  add(window,'resize',render);
  if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(render);observer.observe(canvas)}
  if(typeof IntersectionObserver!=='undefined'){
    const io=new IntersectionObserver(entries=>{vis=entries[0].isIntersecting;last=0;if(vis)render()});
    io.observe(canvas);s.addEventListener('abort',()=>io.disconnect(),{once:true});
  }
  setPlay(play);
 }
 start().catch(fallback);
 return ()=>{if(!dead){dead=true;release()}root.remove()};
};
})();