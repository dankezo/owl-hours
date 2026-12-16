'use strict';
const fs=require('node:fs');
const read=s=>fs.readFileSync('docs/'+s,'utf8');
const OH_FACTS=new Function(read('evidence.js')+';return OH_FACTS')();
const app=read('app.js'),owl=read('owl.js');
const stub={innerHTML:'',addEventListener(){}};
const code=app.replace(/render\(\);\s*\}\)\(\);\s*$/,'render();\n'+"let passed=0;\nfunction test(ok,msg){if(!ok)throw Error(msg);passed++}\ntest(questions().length===6&&labels().map(x=>x.length).join()==='7,4,7,5,3,2','items');\nfor(let q=0;q<6;q++)for(let a=0;a<labels()[q].length;a++){\n test(learn([q,a]).includes('https:')&&owlMarkup(q,a).includes('svg'),'fact or owl');\n}\nlet k='2026-12-17',p=+target(k,'23:50');\ntest(ymd(new Date(p))==='2026-12-16'&&slip({created:p-10000,target:p,start:+target(k,'00:20')})===30,'crosses midnight');\ntest(slip({created:p-10000,target:null,start:p})===null,'missing');\nanswer(0,6);answer(1,3);test(ask(2).includes('role=\"alert\"'),'sleepy warning');\nanswer(2,4);test(data.rows.length===1&&stored().hrs===null,'three');\nanswer(3,4);test(countSummary(data.rows,today(),7).focus===0,'early excluded');\nreset();answer(0,2);answer(1,1);answer(2,0);answer(3,1);\ntest(data.rows.length===1&&stored().focus===1,'edit');\nanswer(4,0);answer(5,1);test(data.plans[tonight()].target===null,'no plan');\ntest(clean(JSON.parse(JSON.stringify(data))).rows.length===1,'roundtrip');\nlet bad=false;try{clean({rows:[stored(),stored()]})}catch(e){bad=true}test(bad,'duplicate');\ntest(countSummary(sample(),today(),14).n===14&&countSummary(sample(),today(),7).n===7,'windows');\npreview=true;test(reports().includes('oh-chart')&&data.rows.length===1,'demo isolated');\nvi=false;test(complete(stored()).includes('Recorded today'),'english');\ntest(countSummary(sample(),today(),14).lost===3,'lost time');\nreturn passed;"+'\n})()').replace("(()=>{","return (()=>{");
const passed=new Function('window','document','navigator','location','localStorage','OH_FACTS',owl+'\n'+code)({addEventListener(){}},{documentElement:{},getElementById:()=>stub,addEventListener(){}},{},{protocol:'file:'},{getItem(){return null}},OH_FACTS);
if(passed!==42)throw Error('incomplete run');
console.log(passed+' app checks passed');
for(const name of fs.readdirSync('docs').filter(s=>s.endsWith('.js')))new Function(read(name));
const built=require('../blender/build_owl_glb.js').buildOwlGLB();
const raw=fs.readFileSync('docs/assets/owl.glb');
const assert=require('node:assert/strict');
const structure=x=>JSON.parse(x.subarray(20,20+x.readUInt32LE(12)).toString('utf8'),(k,v)=>typeof v==='number'?Math.round(v*1e6)/1e6:v);
const actual=structure(raw),expected=structure(Buffer.from(built));
assert.deepEqual(actual,expected);
const data=buf=>buf.subarray(28+buf.readUInt32LE(12));
const a=data(raw),b=data(Buffer.from(built));
let peak=0;
for(const ac of actual.accessors){
  const row=actual.bufferViews[ac.bufferView],off=row.byteOffset||0;
  if(ac.componentType===5126){
    for(let i=off;i<off+row.byteLength;i+=4)peak=Math.max(peak,Math.abs(a.readFloatLE(i)-b.readFloatLE(i)));
  }else assert.deepEqual(a.subarray(off,off+row.byteLength),b.subarray(off,off+row.byteLength));
}
assert(peak<=1e-6,'GLB float deviation '+peak);
console.log('GLB topology and metadata verified. Maximum float deviation',peak);
