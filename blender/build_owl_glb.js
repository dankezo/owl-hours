// Owl Hours | original jelly owl. No imports, DOM, file access or network.
// Returns a GLB 2.0 byte array. The scene can be opened directly in Blender.
function buildOwlGLB() {
  const PI = Math.PI, {sin,cos,sqrt,max,pow} = Math;
  const doc = {asset:{version:'2.0',generator:'Owl Hours / procedural character studio'},
    scene:0,scenes:[{name:'Jelly owl',nodes:[0]}],nodes:[],meshes:[],materials:[],
    extensionsUsed:['KHR_materials_clearcoat','KHR_materials_transmission'],
    animations:[],buffers:[],bufferViews:[],accessors:[]};
  const bin=[], shapes={}, meshIds={}, colors={};
  const align=a=>{while(a.length%4)a.push(0)};
  function access(a,width,indices=false,bounds=false,target=0){
    align(bin);
    const offset=bin.length, size=indices?2:4, buf=new DataView(new ArrayBuffer(a.length*size));
    a.forEach((v,i)=>{
      if(!Number.isFinite(v))throw Error('Non-finite element');
      if(indices)buf.setUint16(i*2,v,true);else buf.setFloat32(i*4,v,true);
    });
    for(const b of new Uint8Array(buf.buffer))bin.push(b);
    const view={buffer:0,byteOffset:offset,byteLength:buf.byteLength};
    if(target)view.target=target;
    const ac={bufferView:doc.bufferViews.push(view)-1,componentType:indices?5123:5126,
      type:['','SCALAR','VEC2','VEC3','VEC4'][width],count:a.length/width};
    if(bounds){
      ac.min=Array(width).fill(Infinity);ac.max=Array(width).fill(-Infinity);
      for(let j=0;j<a.length;j++){
        let c=j%width,v=Math.fround(a[j]);ac.min[c]=Math.min(ac.min[c],v);ac.max[c]=max(ac.max[c],v);
      }
    }
    return doc.accessors.push(ac)-1;
  }
  function material(name,rgb,rough,coat=0,trans=0,shine=0) {
    const m={name,pbrMetallicRoughness:{baseColorFactor:[...rgb,1],metallicFactor:0,roughnessFactor:rough}};
    if(coat)m.extensions={KHR_materials_clearcoat:{clearcoatFactor:coat,clearcoatRoughnessFactor:.12}};
    if(trans)m.extensions.KHR_materials_transmission={transmissionFactor:trans};
    if(shine)m.emissiveFactor=rgb.map(c=>shine*c);
    colors[name]=doc.materials.push(m)-1;
  }
  material('SeaGlass',[.086,.76,.60],.21,.68,.15);
  material('Turquoise',[.032,.515,.457],.24,.52,.09);
  material('Mint',[.278,.862,.671],.27,.37,.06);
  material('Porcelain',[1,.925,.717],.35,.22);
  material('Ink',[.005,.038,.065],.16,.92);
  material('Honey',[1,.481,.054],.25,.5);
  material('Apricot',[1,.403,.326],.38,.25);
  material('Gleam',[1,.997,.944],.14,.2,0,.38);
  // Each surface has one vertex per pole and shares seam vertices.
  // Radial longitude increases along +X at the camera-facing meridian.
  function surface(type) {
    if(shapes[type])return shapes[type];
    const high=type==='body', ring=type==='crescent'||type==='arc';
    const n=high?64:type==='plush'?32:ring?10:20, k=high?36:ring?24:n/2;
    let P=[], I=[];
    for(let i=0;i<=k;i++){
      const phi=PI*(i/k-.5),u=sin(phi),rr=cos(phi);
      for(let j=0;j<((i===0||i===k)?1:n);j++){
        let a=2*PI*j/n, x=sin(a)*rr,y=u,z=cos(a)*rr;
        if(type==='body'){
          let girth=1.022-.087*y+.104*y*y;
          x*=girth;z*=girth;
        } else if(type==='ear'){
          x=x*(.88-.56*u)+.36*u+.21*u*u;
          z*=.84-.42*u;
        } else if(type==='drop'){
          x*=.82+.36*u;z*=.94+.30*u;
        } else if(ring){
          const v=i/k,w=type==='crescent',angle=(v-.5)*(w?3.91:2.33);
          const r=(w?.26:.17)*pow(max(0,sin(PI*v)),.64);
          // The generatrix is tangent to X and thickens toward the center.
          const radius=1+r*sin(a);x=sin(angle)*radius;y=cos(angle)*(-radius)+.35;z=r*cos(a);
        }
        P.push(x,y,z);
      }
    }
    const ix=(i,j)=>i===0?0:i===k?1+(k-1)*n:1+(i-1)*n+(j+n)%n;
    for(let i=0;i<k;i++)for(let j=0;j<n;j++){
      const a=ix(i,j),b=ix(i,j+1),c=ix(i+1,j),d=ix(i+1,j+1);
      if(i>0)I.push(a,b,c);
      if(i<k-1)I.push(b,d,c);
    }
    let N=P.map(()=>0);
    for(let i=0;i<I.length;i+=3){
      const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;
      const e=[0,1,2].map(j=>P[b+j]-P[a+j]),f=[0,1,2].map(j=>P[c+j]-P[a+j]);
      for(let j=0;j<3;j++){
        const s=(j+1)%3,t=(j+2)%3,v=e[s]*f[t]-e[t]*f[s];
        N[a+j]+=v;N[b+j]+=v;N[c+j]+=v;
      }
    }
    for(let i=0;i<N.length;i+=3){
      const len=Math.hypot(N[i],N[i+1],N[i+2]);
      for(let j=0;j<3;j++)N[i+j]/=len;
    }
    return shapes[type]={attributes:{POSITION:access(P,3,false,true,34962),NORMAL:access(N,3,false,false,34962)},
      indices:access(I,1,true,false,34963)};
  }
  const Q=(axis,rad)=>[0,1,2,3].map(i=>i===axis?sin(rad/2):i===3?cos(rad/2):0);
  const Z=a=>Q(2,a),Y=a=>Q(1,a), X=a=>Q(0,a);
  const O=[0,0,0],U=[1,1,1];
  function part(parent,name,t=O,s=U,col=null,shape='ball',q=Z(0)){
    let node={name,translation:t,rotation:q,scale:s};
    if(col){
      const key=shape+'/'+col;
      if(meshIds[key]===undefined)meshIds[key]=doc.meshes.push({name:key,
        primitives:[{...surface(shape),material:colors[col]}]})-1;
      node.mesh=meshIds[key];
    }
    const id=doc.nodes.push(node)-1;
    if(parent!==null)(doc.nodes[parent].children??=[]).push(id);
    return id;
  }
  const root=part(null,'Pip'),body=part(root,'Jelly'),eyes=[],wings=[],feet=[],ears=[];
  part(body,'Moon drop',O,[.995,1.0,.81],'SeaGlass','body');
  part(body,'Milk bib',[0,-.406,.647],[.655,.509,.235],'Porcelain','plush',X(.30));
  for(const side of [-1,1]){
    let label=side<0?'Left ':'Right ';
    // Mirror tufts by rotating the local sculpt, keeping all scales positive.
    const ear=part(body,label+'tuft hinge',[.635*side,.735,-.03],U,null,'ball',Z(-side*.17));
    ears.push(ear);
    part(ear,label+'tuft',O,[.288,.365,.276],'SeaGlass','ear',Y(side<0?PI:0));
    part(ear,label+'velvet',[.044*side,.085,.146],[.121,.208,.088],'Mint','ear',Y(side<0?PI:0));
    const disk=part(body,label+'mask pivot',[side*.378,.131,.683],U,null,'ball',Y(side*.359));
    part(disk,label+'mask',O,[.464,.471,.196],'Porcelain','plush');
    const eye=part(disk,label+'blink',[-side*.046,.021,.177]);eyes.push(eye);
    part(eye,label+'eye',O,[.195,.236,.081],'Ink','plush');
    part(eye,label+'window',[-.052,.081,.074],[.047,.054,.013],'Gleam');
    part(eye,label+'drop',[.052,-.045,.08],[.018,.019,.009],'Gleam');
    const blush=part(disk,label+'apple',[side*.163,-.208,.156],U,null,'ball',Z(-side*.154));
    part(blush,label+'blush',O,[.105,.047,.022],'Apricot');
    for(let i=-1;i<=1;i++)part(blush,label+'light '+i,[.037*i,0,.021],[.006,.017,.004],'Porcelain','ball',Z(-.42));
    const wing=part(body,label+'wing hinge',[side*.892,.015,.119],U,null,'ball',Z(side*.37));wings.push(wing);
    part(wing,label+'flipper',[0,-.272,0],[.196,.403,.238],'Turquoise','drop');
    part(wing,label+'tip',[0,-.291,.207],[.08,.179,.024],'Mint','drop');
    const foot=part(body,label+'foot',[side*.339,-.909,.26]);feet.push(foot);
    for(let i=-1;i<=1;i++)part(foot,label+'toe '+i,[i*.112,0,.024*(1-Math.abs(i))],
      [.094,.087,.129],'Honey','ball',Y(.24*i));
  }
  part(body,'Honey beak',[0,-.044,.921],[.113,.131,.081],'Honey','drop');
  for(let i=0;i<2;i++)for(let j=0;j<3-i;j++){
    const x=(j-1+.5*i)*.234;
    part(body,'Scallop '+i+' '+j,[x,-.421-i*.18,.902-.34*x*x-i*.042],[.088,.079,.084],'Mint','arc',X(.30));
  }
  const charm=part(body,'Charm',[-.021,.686,.626],U,null,'ball',X(-.685));
  part(charm,'Waxing moon',O,[.101,.101,.085],'Honey','crescent',Z(-.52));
  part(body,'Spark',[.107,.735,.595],[.017,.047,.018],'Honey','ball',Z(-.19));
  part(body,'Spark ray',[.107,.735,.595],[.042,.015,.018],'Honey','ball',Z(-.19));
  // All clips are in-place. The seven end poses coincide exactly.
  const styles=[
    ['Idle',3.2,.034,.024,.047,.076,.052,.075],
    ['Bounce',1.3,.30,.126,-.096,.22,.14,.17],
    ['Blink',1.55,.051,.033,.071,.053,.14,.11],
    ['Tilt',1.56,.065,.039,.234,.12,.08,.14],
    ['Wave',1.8,.125,.047,-.089,.21,.11,.13],
    ['Settle',1.94,-.075,.074,-.03,-.09,.076,.07],
    ['Dream',2.64,.074,.052,-.136,.053,.078,.11]
  ];
  for(const [name,dur,amp,amount,lean,flap,kick,flick] of styles){
    const count=Math.ceil(dur*22),ts=Array.from({length:count+1},(_,i)=>i/count);
    const anim={name,channels:[],samplers:[]},input=access(ts.map(t=>t*dur),1,false,true);
    const fade=t=>sin(PI*t)**2, pulse=(t,m,w)=>Math.exp(-(((t-m)/w)**2));
    const jump=name==='Bounce', wave=name==='Wave', slow=name==='Dream', idle=name==='Idle';
    const tilt=t=>fade(t)*(jump?sin(2*PI*t):1)*lean;
    const squash=t=>amount*(jump?(pulse(t,.145,.076)+pulse(t,.755,.081)-.75*pulse(t,.31,.08)-.23*pulse(t,.9,.07))*Math.min(1,fade(t)*15)
      :fade(t)*(.27+.73*cos(2*PI*t)));
    function add(node,path,fn){
      const values=ts.map((t,i)=>i===0||i===count?doc.nodes[node][path]:fn(t));
      const output=access(values.flat(),values[0].length);
      const sampler=anim.samplers.push({input,output,interpolation:'LINEAR'})-1;
      anim.channels.push({sampler,target:{node,path}});
    }
    add(root,'translation',t=>[0,jump?amp*pulse(t,.46,.18)*fade(t)-.88*squash(t):
      amp*fade(t)*(idle?cos(4*PI*t):1),0]);
    add(root,'rotation',t=>Z(tilt(t)));
    add(body,'scale',t=>{const h=1-squash(t),s=1/sqrt(h);return [s,h,s]});
    add(body,'rotation',t=>X(fade(t)*(slow?.19:wave?-.085:name==='Settle'?.125:.047*cos(PI*t*3))));
    for(let i=0;i<2;i++){
      const side=i?1:-1;
      add(eyes[i],'scale',t=>{
        const m=slow?Math.min(1,fade(t)*1.65):name==='Blink'?
          pulse(t,.33,.067)+pulse(t,.62,.06):pulse(t,(idle?.66:.48)+side*.008,idle?.033:.059);
        return [1+.06*m,max(.065,1-.97*m),1];
      });
      add(wings[i],'rotation',t=>Z(side*(.37+fade(t)*(
        wave&&i?1.49+.285*sin(8*PI*t):flap*(1+.59*sin(4*PI*t+side*.29))))));
      add(ears[i],'rotation',t=>Z(-side*(.17+flick*fade(t)*sin(5*PI*t+side*.48))));
      add(feet[i],'rotation',t=>X(kick*fade(t)*cos(4*PI*t+side*1.32)));
    }
    doc.animations.push(anim);
  }
  align(bin);
  doc.buffers.push({byteLength:bin.length});
  const json=JSON.stringify(doc);
  const jsonBytes=Array.from(json,s=>s.charCodeAt(0));
  if(jsonBytes.some(b=>b>127))throw Error('Expected ASCII scene');
  while(jsonBytes.length%4)jsonBytes.push(32);
  const glb=new Uint8Array(28+jsonBytes.length+bin.length),v=new DataView(glb.buffer);
  [0x46546c67,2,glb.length,jsonBytes.length,0x4e4f534a].forEach((num,i)=>v.setUint32(4*i,num,true));
  glb.set(jsonBytes,20);
  const at=20+jsonBytes.length;
  v.setUint32(at,bin.length,true);v.setUint32(at+4,0x004e4942,true);glb.set(bin,at+8);
  return glb;
}
if(typeof module!=='undefined'&&module.exports)module.exports={buildOwlGLB};
