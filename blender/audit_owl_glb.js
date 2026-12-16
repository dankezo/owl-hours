// No dependencies. This checks our own output, not all glTF requirements.
function auditOwlGLB(bytes){
  const check=(ok,x)=>{if(!ok)throw Error('Owl GLB / '+x)};
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const u=p=>v.getUint32(p,true),size=u(12),bin=28+size;
  check(u(0)===0x46546c67&&u(4)===2&&u(8)===bytes.length,'header');
  check(u(16)===0x4e4f534a&&u(bin-4)===0x004e4942&&bin+u(bin-8)===bytes.length,'chunks');
  const gltf=JSON.parse(Array.from(bytes.slice(20,size+20),b=>String.fromCharCode(b)).join(''));
  const rows=gltf.accessors.map(a=>{
    const w={SCALAR:1,VEC3:3,VEC4:4}[a.type],view=gltf.bufferViews[a.bufferView];
    const off=bin+view.byteOffset,step=a.componentType===5126?4:2;
    check(off%4===0&&view.byteLength===step*a.count*w&&off+view.byteLength<=bytes.length,'buffer range');
    return Array.from({length:a.count},(_,i)=>Array.from({length:w},(_,j)=>{
      let k=off+(i*w+j)*step,n=step===4?v.getFloat32(k,true):v.getUint16(k,true);
      check(Number.isFinite(n),'numeric data');return n;
    }));
  });
  let seen=new Set(),triangles=0;
  function visit(i){
    check(!seen.has(i)&&gltf.nodes[i],'hierarchy');seen.add(i);
    const node=gltf.nodes[i];
    if(node.mesh!==undefined){
      const p=gltf.meshes[node.mesh].primitives[0];
      const pos=rows[p.attributes.POSITION],nor=rows[p.attributes.NORMAL],indices=rows[p.indices].flat();
      check(indices.length%3===0&&indices.every(i=>i<pos.length),'triangle index');
      check(nor.length===pos.length&&nor.every(n=>Math.abs(Math.hypot(...n)-1)<.0001),'normals');
      const edge=new Map();
      for(let j=0;j<indices.length;j+=3)for(let u=0;u<3;u++){
        const a=indices[j+u],b=indices[j+(u+1)%3],key=Math.min(a,b)+'/'+Math.max(a,b);
        check(a!==b,'degenerate edge');
        edge.set(key,(edge.get(key)||0)+(a>b?1:-1));
      }
      check(edge.size*2===indices.length&&[...edge.values()].every(v=>!v),'closed surface');
      triangles+=indices.length/3;
    }
    (node.children||[]).forEach(visit);
  }
  visit(0);check(seen.size===gltf.nodes.length,'unattached node');
  check(gltf.animations.length===7,'clip count');
  for(const a of gltf.animations)for(const ch of a.channels){
    const s=a.samplers[ch.sampler],ts=rows[s.input].flat(),values=rows[s.output];
    check(ts.length===values.length&&ts[0]===0&&ts.every((t,i)=>!i||t>ts[i-1]),'time');
    const base=gltf.nodes[ch.target.node][ch.target.path];
    check([values[0],values[values.length-1]].every(row=>row.every((x,i)=>Math.abs(x-base[i])<1e-5)),'neutral seam');
    if(ch.target.path==='rotation')check(values.every(r=>Math.abs(Math.hypot(...r)-1)<1e-4),'unit quaternion');
    if(ch.target.path==='scale')check(values.every(r=>r.every(v=>v>0)),'positive scale');
  }
  return {bytes:bytes.length,nodes:seen.size,triangles,clips:gltf.animations.map(a=>a.name)};
}
if(typeof require!=='undefined'&&require.main===module){
 const {buildOwlGLB}=require('./build_owl_glb.js');
 console.log(auditOwlGLB(buildOwlGLB()));
}
