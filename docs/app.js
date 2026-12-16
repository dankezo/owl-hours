(()=>{'use strict';
const $=id=>document.getElementById(id),root=$('app'),KEY='owlhours.local3',langKey='owlhours.lang3',pad=n=>String(n).padStart(2,'0');
let vi=true,mode=0,night=false,stage=0,focus=false,draft={},edit=false,history=[],data={rows:[],plans:{}},keep=false,playing=false,days=14,preview=false,unmount,installEvent,lastTouch=0;
const t=(v,e)=>vi?v:e,now=()=>new Date(),ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),today=()=>ymd(now()),iso=n=>new Date(n).toISOString(),clock=d=>pad(d.getHours())+':'+pad(d.getMinutes()),shift=(day,n)=>{let d=new Date(day+'T12:00:00');d.setDate(d.getDate()+n);return ymd(d)},tonight=(n=now())=>shift(ymd(n),n.getHours()>=6?1:0),target=(k,v)=>new Date((+v.slice(0,2)>=12?shift(k,-1):k)+'T'+v+':00');
const okDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&shift(s,0)===s,valid=(v,m)=>Number.isInteger(v)&&v>=0&&v<=m;
function clean(raw){
 if(!Array.isArray(raw?.rows)||raw.rows.length>20000)throw Error('Invalid rows');
 let a={rows:[],plans:{}},seen=new Set();
 for(let r of raw.rows){
  if(!okDate(r.day)||seen.has(r.day)||!(r.hrs===null||valid(r.hrs,5))||!valid(r.level,3)||!valid(r.why,6)||!(r.focus==null||valid(r.focus,3)))throw Error('Invalid day');
  seen.add(r.day);a.rows.push({day:r.day,hrs:r.hrs,level:r.level,why:r.why,focus:r.focus??null,early:r.early===true,slip:Number.isInteger(r.slip)&&Math.abs(r.slip)<1440?r.slip:null,checked:typeof r.checked==='string'&&Number.isFinite(Date.parse(r.checked))?iso(r.checked):null})
 }
 for(let [k,p] of Object.entries(raw.plans||{})){
  if(!okDate(k)||typeof p!=='object'||!p)throw Error('Invalid plan');
  let o={};for(let x of ['created','target','start'])if(Number.isSafeInteger(p[x])&&Math.abs(p[x]-Date.parse(k+'T00:00:00'))<=36*3600000)o[x]=p[x];
  if(p.target===null)o.target=null;if(valid(p.wake,2))o.wake=p.wake;a.plans[k]=o
 }
 a.rows.sort((x,y)=>x.day.localeCompare(y.day));return a
}
try{vi=localStorage.getItem(langKey)!=='en';let s=localStorage.getItem(KEY);if(s){data=clean(JSON.parse(s));keep=true}}catch(e){}
function toast(s){$('notice')?.remove();let e=document.createElement('div');e.className='oh-toast';e.id='notice';e.setAttribute('role','status');e.textContent=s;document.body.append(e);setTimeout(()=>e.remove(),4300)}
function save(){try{if(keep)localStorage.setItem(KEY,JSON.stringify(data))}catch(e){keep=false;toast(t('Không lưu được. Hãy xuất nhật ký trước khi đóng.','Save failed. Export before closing.'))}}
function slip(p){return p&&Number.isFinite(p.target)&&p.created<p.target&&p.start>=p.created?Math.round((p.start-p.target)/60000):null}
const stored=()=>data.rows.find(r=>r.day===today());
function setRow(r){data.rows=data.rows.filter(x=>x.day!==r.day).concat(r).sort((a,b)=>a.day.localeCompare(b.day));save()}
function labels(){return [
 t(['Dưới 5 giờ','5 đến dưới 6 giờ','6 đến dưới 7 giờ','7 đến dưới 8 giờ','8 đến dưới 9 giờ','Từ 9 giờ','Không nhớ rõ'],['Under 5 h','5 to under 6 h','6 to under 7 h','7 to under 8 h','8 to under 9 h','9 h or more','Not sure']),
 t(['Tỉnh táo','Hơi buồn ngủ','Khó giữ tỉnh táo','Đã ngủ gật'],['Alert','A little sleepy','Hard to stay awake','Dozed off']),
 t(['Không thức muộn','Muốn thức thêm','Quên mất giờ','Có việc bắt buộc','Cố ngủ mà khó ngủ','Chưa buồn ngủ','Nhiều lý do hoặc chưa rõ'],['No delay','Chose to stay up','Lost track of time','Work or other duties','Tried but could not sleep','Not sleepy yet','Mixed or unclear']),
 t(['Dễ dàng','Hơi khó','Rất khó','Không làm được','Chưa thử việc gì'],['Easy','A bit difficult','Very difficult','Unable to do it','Too early to tell']),
 t(['Có, giờ cố định','Không, khá linh hoạt','Chưa biết'],['Yes, a fixed time','Flexible','Not sure yet']),
 t(['Lưu giờ này','Không định giờ'],['Save this time','No fixed plan'])]}
function questions(){return [
 t('Đêm qua bạn ngủ được bao lâu?','How much did you sleep last night?'),
 t('Giờ bạn thấy thế nào?','How sleepy do you feel right now?'),
 t('Điều gì khiến bạn thức muộn?','Did you stay up later than you wanted?'),
 t('Bạn tập trung làm việc thường ngày thế nào?','How easy was it to focus on a usual task?'),
 t('Bạn phải dậy đúng giờ vào sáng tới?','Do you have a fixed wake time tomorrow?'),
 t('Bạn định thử ngủ lúc nào?','When will you try to sleep?')]}
function reset(){history=[];draft={};edit=false;focus=false;stage=0}
function go(n){mode=n;preview=false;reset();render();window.scrollTo(0,0)}
function answer(q,a,v){
 let d=today(),k=tonight(),p=data.plans[k]||{},ms=+now();
 if(q<3){
  if(!q)draft.day=d;
  if(draft.day!==d){reset();return t('Ngày mới rồi, hãy ghi lại nhé.','New day. Please restart.')}
  draft[['hrs','level','why'][q]]=q===0&&a===6?null:a;stage=q+1;
  if(q===2){let prev=stored();setRow({...draft,focus:prev?.focus??null,early:prev?.early||false,slip:slip(data.plans[d]),checked:iso(ms)});edit=false;stage=0;draft={}}
 }else if(q===3){if(stored())setRow({...stored(),focus:a<4?a:null,early:a===4});focus=false}
 else if(q===4){data.plans[k]={...p,wake:a};save()}
 else if(q===5){
  if(p.start)return;
  if(a===0){
   let at=target(k,v);if(!v||!isFinite(+at)||+at<=ms||clock(at)!==v||+at-ms>86400000)return t('Chọn một giờ sắp tới trong đêm này.','Choose a future time for this night.');
   p.target=+at
  }else p.target=null;
  data.plans[k]={...p,created:ms};save()
 }
 history.push([q,a]);return ''
}
function countSummary(rows,to,n){
 let list=rows.filter(r=>r.day>=shift(to,1-n)&&r.day<=to);
 return {list,n:list.length,known:list.filter(r=>r.hrs!=null).length,high:list.filter(r=>r.level>=2).length,decided:list.filter(r=>r.why===1).length,lost:list.filter(r=>r.why===2).length,focus:list.filter(r=>r.focus!=null).length,difficult:list.filter(r=>r.focus>=2).length,plans:list.filter(r=>r.slip!=null).length,late:list.filter(r=>r.slip>0).length}
}
function sample(){return [2,3,3,1,2,4,3,3,1,2,4,3,1,2].map((h,i)=>({day:shift(today(),i-13),hrs:h,why:[2,0,0,1,2,3,0,4,1,3,0,0,1,2][i],level:[1,0,1,2,1,1,0,2,3,2,1,0,2,1][i],focus:i%4===0?null:[2,0,1][i%3],slip:i%2===0?null:[-4,0,34][i%3]}))}
const paths={home:'M3 10 12 3l9 7v10H3Z M9 20v-7h6v7',reports:'M4 20V10M12 20V4M20 20v-7',people:'M16 20v-2a6 6 0 0 0-12 0v2 M10 3a4 4 0 1 1-.01 0M17 4a4 4 0 0 1 0 7m1 3q4 1 4 6',read:'M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 1v14',cube:'M12 2 2.8 7v10L12 22l9.2-5V7ZM3 7l9 5 9-5m-9 5v10',user:'M12 3a4 4 0 1 1-.01 0M4 21a8 8 0 1 1 16 0',sun:'M12 7a5 5 0 1 1-.01 0 M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11ZM17 3v6M14 6h6',chev:'M6 12h12m-5-5 5 5-5 5',check:'M4 12l5 5L20 6',shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6'};
const icon=k=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const btn=(act,s,cls='oh-link',alt='')=>'<button type="button" data-act="'+act+'" class="'+cls+'" '+(alt?'aria-label="'+alt+'"':'')+'>'+s+'</button>';
const brand='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 6q9 6 16 6T36 6v15c0 9-7 15-16 15S4 30 4 21z" fill="currentColor"/><path d="M10 22a4 4 0 0 1 8 0m4 0a4 4 0 0 1 8 0" fill="none" stroke="#142754" stroke-width="2.6" stroke-linecap="round"/><path d="m20 24 3 2-3 4-3-4z" fill="#e29a39"/></svg>';
let paused=false;try{paused=localStorage.getItem('owlhours.still')==='1'}catch{}
function voyage(q,a){
 const lights=Array.from({length:25},(_,i)=>'<i style="left:'+(i*37%97)+'%;top:'+(4+i*43%47)+'%;--d:-'+(i%9)+'.'+i%4+'s"></i>').join('');
 const rings='<svg class="rings" viewBox="0 0 320 60" aria-hidden="true"><g fill="none" stroke-width="1.6" stroke="#fce2b4"><ellipse cx="160" cy="26" rx="121" ry="9"/><ellipse cx="160" cy="26" rx="135" ry="14"/></g></svg>';
 const boat='<svg class="boat" viewBox="0 0 300 92" aria-hidden="true"><defs><linearGradient id="fold" x2="0.2" y2="1"><stop stop-color="#fffbdd"/><stop offset="1" stop-color="#f2ad79"/></linearGradient></defs><path fill="#b26449" d="M15 8 220 74 292 8 91 73Z"/><path fill="#ffce85" d="M12 7 154 54 292 7 220 77 86 77Z"/><path fill="url(#fold)" d="m12 7 142 47-68 23Z"/><path fill="#fff0bd" d="m292 7-72 70-66-23z"/><path fill="#db7354" d="m86 77 68-23 66 23Z"/><path d="m12 7 142 47L292 7" fill="none" stroke="#fffbe2" stroke-width="2"/></svg>';
 const raft='<div class="skiff">'+btn('pet',owlMarkup(q,a),'owl',t('Chạm vào Cú','Pet the owl'))+boat+'</div>';
 return '<section class="oh-art'+(paused?' still':'')+'"><div class="fireflies" aria-hidden="true">'+lights+'</div><div class="voyage">'+rings+raft+'</div></section>'
}
function phase(i){
 let a=['M12 2A10 10 0 0 0 12 22Q-1 12 12 2','M12 2A10 10 0 0 0 12 22Q5 12 12 2','M12 2A10 10 0 0 0 12 22Z','M12 2A10 10 0 0 0 12 22Q19 12 12 2','M12 2A10 10 0 0 0 12 22Q25 12 12 2','M12 2A10 10 0 1 0 12.01 2Z'][i];
 return '<svg class="phase" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#f8deaa" fill-opacity=".11" stroke="currentColor" stroke-width="1.2"/><path d="'+a+'" fill="currentColor"/></svg>'
}
function learn(pair=history.at(-1)){
 if(!pair)return '';let f=OH_FACTS.facts[pair[0]][pair[1]],s=OH_FACTS.sources[f[2]];
 return '<aside class="oh-fact" aria-live="polite"><span class="oh-kicker">'+t('Ghi chú từ nghiên cứu','Research note')+'</span>'+t(f[0],f[1])+' <a target="_blank" rel="noopener noreferrer" href="'+s.url+'">'+s.author+' · '+s.year+' ↗</a></aside>'
}
function warning(){return '<div role="alert" class="oh-alert">'+t('Buồn ngủ thì không lái xe, kể cả xe máy. Nếu đang lái, dừng ở nơi an toàn và tìm phương tiện khác. Nên đi khám nếu hay ngủ gật hoặc từng suýt gặp tai nạn.','Do not drive or ride while sleepy. If driving, stop somewhere safe and arrange another ride. Seek clinical advice for repeated dozing or near misses.')+'</div>'}
function ask(q){
 let choice=labels()[q],k=tonight(),p=data.plans[k]||{},help=[t('Chỉ tính lúc ngủ, trừ thời gian nằm thức.','Estimate actual sleep, leaving out time awake.'),t('Chọn mức buồn ngủ gần nhất với cảm giác lúc này.','Pick the closest match right now.'),t('Chọn lý do chính, hoặc chọn “Không thức muộn”.','Pick the main reason, if any.'),t('Câu tùy chọn. Chọn “Chưa thử” nếu vừa thức dậy.','Optional. Choose “Too early” if you just woke up.'),t('Dành cho sáng ngày ','For the morning of ')+k,t('Chọn giờ bạn sẽ bắt đầu thử ngủ. Không cần ép mình ngủ.','Choose the time you intend to try sleeping.')][q];
 let top='<div class="stepper"><div class="oh-step">'+Array.from({length:q<3?3:q===3?1:2},(_,i)=>'<i class="'+(i<=(q>=4?q-4:q)?'on':'')+'"></i>').join('')+'</div><span>'+(q<3?t('Câu ','Question ')+(q+1)+' / 3':t('Tùy chọn','Optional'))+'</span></div>';
 let opt=(i,s)=>btn('a:'+q+':'+i,(q===0?phase(i):'')+'<span>'+s+'</span>','oh-opt'+(q!==0&&i===choice.length-1&&i%2===0?' wide':''));
 let options=q===5?'<div class="oh-flow" style="margin-top:14px"><input aria-label="'+t('Giờ thử ngủ','Attempt time')+'" id="clock" class="oh-time" type="time"><div class="spread">'+btn('a:5:0',choice[0],'oh-primary')+btn('a:5:1',choice[1])+'</div></div>':'<div class="oh-grid">'+choice.slice(0,q===0?6:choice.length).map((s,i)=>opt(i,s)).join('')+'</div>';
 return top+'<h1 tabindex="-1" class="oh-type oh-title">'+questions()[q]+'</h1><p class="oh-help">'+help+'</p>'+(q===2&&draft.level>=2?warning():'')+options+'<div class="spread">'+(q===0?btn('a:0:6',choice[6]):q<=2?btn('back',t('← Quay lại','← Back')):q===3?btn('nofocus',t('Để sau','Later')):q===5?btn('rewake',t('← Giờ dậy','← Wake schedule')):'')+(edit?btn('cancel',t('Hủy sửa','Cancel edit')):'')+'</div>'+learn()
}
function nightView(){
 let k=tonight(),p=data.plans[k]||{};
 if(p.wake==null&&!p.start)return ask(4);
 if(!p.created&&!p.start)return ask(5);
 let delta=slip(p);
 return '<div class="oh-flow"><span class="oh-kicker">'+t('Đêm trước ngày ','Night before ')+k+'</span><h1 class="oh-type oh-title">'+(p.start?t('Chúc bạn ngủ ngon','Rest well'):p.target?t('Hẹn lúc ','Aiming for ')+clock(new Date(p.target)):t('Tối nay không đặt giờ','No fixed bedtime tonight'))+'</h1><p>'+labels()[4][p.wake]+'</p>'+(p.start?'<p>'+t('Bắt đầu thử ngủ lúc ','First attempt at ')+clock(new Date(p.start))+(delta===null?'':' · '+(delta>0?'+':'')+delta+t(' phút so với dự định',' min vs plan'))+'</p>':btn('start',t('Bắt đầu thử ngủ ngay','Trying to sleep now'),'oh-primary'))+'<p class="oh-help">'+t('Đây là thời điểm thử ngủ. Thời gian ngủ thật có thể khác.','This records an attempt. Actual sleep may begin later.')+'</p>'+learn()+btn('replan',t('Xóa kế hoạch đêm này','Clear this night’s plan'))+'</div>'
}
function complete(r){let l=labels(),tips=t(['Nếu lịch này hợp với bạn, hãy giữ nhịp sinh hoạt quen thuộc.','Tối nay hãy chọn trước tập phim hoặc ván cuối cùng.','Thử tắt tự động phát hoặc đặt báo thức nhắc dừng.','Ghi nhận việc bắt buộc. Hãy chừa thời gian ngủ ở cơ hội tiếp theo.','Nếu tình trạng khó ngủ kéo dài hoặc ảnh hưởng ban ngày, hãy trao đổi với bác sĩ.','Thử xem lịch muộn hơn có phù hợp với giờ phải dậy không.','Không cần ép mình chọn một nguyên nhân.'],['If this routine works for you, keep it steady.','Choose the last episode or game before you start.','Try disabling autoplay or setting a stop cue.','Protect time to sleep after unavoidable commitments.','Discuss persistent or disruptive difficulty sleeping with a clinician.','Consider how a later routine fits your wake time.','Several reasons can overlap.']);
 return '<div class="oh-flow"><span class="oh-kicker">'+icon('check')+t(' Đã ghi hôm nay',' Recorded today')+'</span><h1 class="oh-type oh-title">'+l[1][r.level]+'</h1><p class="oh-help">'+l[0][r.hrs??6]+' · '+l[2][r.why]+'</p>'+(r.level>=2?warning():'<p>'+tips[r.why]+'</p>')+learn()+'<div class="flx">'+btn('nav:1',t('Xem báo cáo ','My report ')+icon('chev'),'oh-primary')+btn('focus',r.focus!=null?t('Tập trung · ','Focus · ')+l[3][r.focus]:t('+ Ghi mức tập trung','+ Add focus'),'oh-secondary')+'</div>'+(!keep?'<div class="oh-answer-tip"><p class="oh-help">'+t('Nhật ký sẽ mất khi tải lại. Chỉ lưu trên thiết bị riêng.','Entries clear on reload. Save only on a private device.')+'</p>'+btn('remember',t('Lưu nhật ký trên máy','Remember diary on device'))+'</div>':'')+'<div class="spread">'+btn('edit',t('Sửa buổi sáng','Edit morning'))+btn('logfacts',t('Xem lại nguồn','Review facts'))+'</div><div id="morefacts"></div></div>'
}
function home(){
 let r=stored(),last=history.at(-1),q=night?4:focus?3:stage;
 const date=now().toLocaleDateString(vi?'vi-VN':'en-GB',{weekday:'long',day:'numeric',month:'long'});
 const tabs='<div class="oh-switch">'+btn('morning',icon('sun')+t('Buổi sáng','Morning'),night?'':'sel')+btn('night',icon('moon')+t('Tối nay','Tonight'),night?'sel':'')+'</div>';
 return '<div class="oh-home">'+voyage(last?last[0]:q,last?last[1]:-1)+'<section class="oh-check"><div class="journal-head">'+tabs+'<time datetime="'+today()+'">'+date+'</time></div><div class="oh-section" aria-live="polite">'+(night?nightView():focus&&r?ask(3):r&&!edit?complete(r):ask(stage))+'</div></section></div>'
}
let metric='level',lastDay=today();
function chart(rows){
 let w=days===14?500:370,step=(w-38)/days,max=metric==='level'?3:5;
 let vals=Array.from({length:days},(_,i)=>{let k=shift(today(),i-days+1),r=rows.find(z=>z.day===k);return [k,r?.[metric]]});
 let labelsY=metric==='level'?['0','1','2','3']:['<5','5–6','6–7','7–8','8–9','9+'];
 let graph='<svg class="oh-chart" role="img" aria-label="'+t('Biểu đồ theo ngày, xem chi tiết ở bảng dưới','Daily chart, details in the table below')+'" viewBox="0 0 '+w+' 204">';
 for(let i=0;i<=max;i++){let y=162-i*138/max;graph+='<text font-size="12" x="0" y="'+(y+4)+'" fill="#4f6779">'+labelsY[i]+'</text><path d="M33 '+y+'H'+(w-4)+'" stroke="#dbe1ed" stroke-dasharray="3 4"/>'}
 let list='';
 vals.forEach(([k,v],i)=>{let x=33+(i+.5)*step,y=v==null?170:162-v*138/max,bw=step*.52;
 graph+='<text font-size="12" x="'+x+'" text-anchor="middle" y="196" fill="#4a5e71">'+k.slice(-2)+'</text>'+(v==null?'<path d="M'+(x-4)+' 170h8" stroke="#abbaba" stroke-width="2"/>':'<rect class="g" style="--d:'+i*33+'ms" x="'+(x-bw/2)+'" y="'+(y-4)+'" width="'+bw+'" height="'+(170-y)+'" rx="5" fill="'+(metric==='level'&&v>=2?'#cb7043':'#455da1')+'"><title>'+k+' · '+labels()[metric==='level'?1:0][v]+'</title></rect>');
 list+='<div class="oh-line"><span>'+k+'</span><span>'+(v==null?'—':labels()[metric==='level'?1:0][v])+'</span></div>'
 });return graph+'</svg><p class="oh-help">'+(metric==='level'?t('0 tỉnh táo · 1 hơi buồn ngủ · 2 khó thức · 3 ngủ gật','0 alert · 1 a little sleepy · 2 struggling · 3 dozed'):t('Khoảng giờ ngủ. Mốc trên không tính vào nhóm.','Sleep bands in hours. Upper endpoints excluded.'))+t(' · Gạch ngang là thiếu dữ liệu.',' · Dash means missing.')+'</p><details><summary>'+t('Bảng theo ngày','Daily table')+'</summary>'+list+'</details>'
}
function reports(){
 let stats=countSummary(preview?sample():data.rows,today(),days),n=stats.n;
 const meter=(k,a,b)=>'<div class="oh-row"><span>'+k+'</span><b>'+a+' / '+b+'</b></div><div class="oh-bar"><i style="--v:'+(a/b*100)+'%"></i></div>';
 let head='<div class="spread">'+(preview?'<span class="oh-tag">'+t('Dữ liệu minh họa','Fictional example')+'</span>':widthTabs())+btn('sample',preview?t('Về nhật ký thật','Exit example'):t('Xem ví dụ','View example'))+'</div>';
 if(!n)return head+'<section class="oh-empty oh-flow"><h2 class="oh-type">'+t('Bắt đầu bằng một buổi sáng','Start with one morning')+'</h2><p>'+t('Bạn chưa có lần ghi nào trong khoảng này. Dùng ví dụ để thử tương tác.','No entries in this window. Explore the interactive sample.')+'</p>'+btn('morning',t('Ghi ngay','Check in'),'oh-primary')+'</section>';
 let bands=Array.from({length:6},(_,i)=>{let xs=stats.list.filter(r=>r.hrs===i);return xs.length>=3?meter(labels()[0][i],xs.filter(r=>r.level>=2).length,xs.length):''}).join('');
 return head+'<section class="oh-surface oh-flow" style="margin-top:14px"><div class="spread"><div><p class="oh-count">'+n+' / '+days+'</p><p class="oh-help">'+t('buổi sáng đã ghi','mornings recorded')+'</p></div><div class="oh-list">'+['level','hrs'].map((m,i)=>btn('metric:'+m,i?t('Giờ ngủ','Duration'):t('Buồn ngủ','Sleepiness'),'oh-secondary '+(m===metric?'selected':''))).join('')+'</div></div>'+chart(stats.list)+'</section><div class="oh-panel"><section class="oh-surface"><h2 class="oh-type">'+t('Nhịp sinh hoạt','Evening habits')+'</h2>'+meter(t('Chọn thức thêm','Chose to stay up'),stats.decided,n)+meter(t('Quên giờ','Lost track'),stats.lost,n)+(stats.plans?meter(t('Thử ngủ muộn hơn kế hoạch','Later than planned'),stats.late,stats.plans):'<p class="oh-help">'+t('Ghi giờ dự kiến và lúc thử ngủ để so sánh.','Log a plan and an attempt to compare timing.')+'</p>')+'</section><section class="oh-surface"><h2 class="oh-type">'+t('Ban ngày','During the day')+'</h2>'+meter(t('Khó thức hoặc đã ngủ gật','Struggled or dozed'),stats.high,n)+(stats.focus?meter(t('Rất khó tập trung hoặc không làm được','Severe task difficulty'),stats.difficult,stats.focus):'<p class="oh-help">'+t('Chưa ghi mức tập trung.','No focus reports yet.')+'</p>')+'</section></div><section class="oh-surface oh-flow"><h2 class="oh-type">'+t('Những sáng khó giữ tỉnh táo','Mornings with marked sleepiness')+'</h2>'+bands+'<p class="oh-help">'+t('Mỗi nhóm cần 3 lần ghi. Chỉ đếm mức 2 và 3. Đây chưa phải mức ngủ tối ưu của bạn.','Each band needs 3 entries. Counts include levels 2 and 3. No optimal duration is inferred.')+'</p></section>'
}
function widthTabs(){return '<div class="oh-list">'+[7,14].map(n=>btn('days:'+n,n+t(' ngày',' days'),'oh-secondary '+(n===days?'selected':''))).join('')+'</div>'}
function prefs(){return '<div class="oh-panel"><section class="oh-surface oh-flow"><h2 class="oh-type">'+t('Nhật ký trên máy','On-device diary')+'</h2><p>'+t('Nhật ký tách khỏi tài khoản. Chỉ chọn lưu lâu dài trên thiết bị riêng. Bộ nhớ trình duyệt và tệp xuất không mã hóa.','Your diary stays separate from your account. Remember it only on private devices. Browser storage and exports are unencrypted.')+'</p>'+btn('remember',keep?t('Chuyển sang lưu tạm','Use session only'):t('Ghi nhớ nhật ký trên máy','Remember diary on device'),'oh-secondary')+'<div class="spread">'+btn('export',t('Xuất JSON','Export JSON'))+(location.hostname==='appassets.androidplatform.net'?'':btn('import',t('Nhập JSON','Import JSON')))+btn('wipe',t('Xóa nhật ký','Erase diary'),'oh-link oh-danger')+'</div><input class="oh-hide" id="inputFile" type="file" accept=".json,application/json"><div id="copy"></div><details><summary>'+t('Các lần ghi','Entries')+' · '+data.rows.length+'</summary>'+data.rows.slice().reverse().map(r=>'<div class="oh-line">'+r.day+' · '+labels()[0][r.hrs??6]+btn('del:'+r.day,t('Xóa','Remove'))+'</div>').join('')+'</details></section><section class="oh-surface oh-flow"><h2 class="oh-type">'+t('Dùng an toàn','Safety')+'</h2><p>'+t('Dành cho người lớn sinh hoạt ban ngày. Không tự giảm ngủ để thử. Ứng dụng không chẩn đoán và không xác nhận khả năng lái xe. Nếu hay ngưng thở, thở hổn hển lúc ngủ hoặc khó ngủ kéo dài, nên đi khám.','For adults on daytime schedules. Do not shorten sleep to test the app. No diagnoses or fitness-to-drive clearance. Seek assessment for breathing pauses, gasping or persistent sleep difficulties.')+'</p>'+warning()+'<p><a target="_blank" rel="noreferrer" href="https://www.nhtsa.gov/risky-driving/drowsy-driving">NHTSA ↗</a> · <a target="_blank" rel="noreferrer" href="https://www.nhlbi.nih.gov/health/sleep-apnea/symptoms">NHLBI ↗</a> · <a href="./privacy.html" target="_blank" rel="noreferrer">'+t('Riêng tư','Privacy')+'</a></p></section></div>'}
function render(){
 if(typeof unmount==='function')unmount();unmount=null;
 document.documentElement.lang=vi?'vi':'en';document.title='Owl Hours · '+t('Nhật ký giấc ngủ','Sleep diary');
 let titles=t(['Hôm nay','Báo cáo','Cộng đồng','Nghiên cứu','Cú 3D','Tài khoản'],['Today','Reports','Community','Research','Owl 3D','Account']);
 root.className=(mode===0?'lake':'paper')+(paused?' quiet':'');let bar='<header class="oh-top">'+btn('nav:0',brand+'Owl Hours','oh-brand')+'<nav class="oh-nav">'+['home','reports','people','read','cube'].map((k,i)=>btn('nav:'+i,icon(k)+titles[i],mode===i?'sel':'').replace('<button ',mode===i?'<button aria-current="page" ':'<button ')).join('')+'</nav><div class="oh-tools">'+btn('language',vi?'EN':'VI','',vi?'English':'Tiếng Việt')+btn('nav:5',icon('user'),mode===5?'sel':'',titles[5])+'</div></header>';
 let banner='<div class="oh-banner"><h1 class="oh-type">'+titles[mode]+'</h1>'+btn('nav:4',owlMarkup(6,-1),'oh-mini','3D')+'</div>';
 let content=mode===0?home():'<section class="oh-page oh-section">'+(mode===4?'':banner)+'<div id="panel" class="oh-content">'+(mode===1?reports():'')+'</div>'+(mode===5?prefs():'')+'</section>';
 root.innerHTML=bar+'<main class="oh-main">'+content+'<footer class="oh-foot"><span>'+t('Nhật ký cá nhân · ','Private diary · ')+(keep?t('Đã bật lưu trên máy','On-device storage'):t('Tạm thời, mất khi tải lại','Session only, clears on reload'))+'</span><div class="flx">'+btn('nav:5',t('Dữ liệu & an toàn','Data & safety'))+(mode===0?btn('pause',paused?t('Bật chuyển động','Resume motion'):t('Tắt chuyển động','Pause motion')):'')+(installEvent?btn('install',t('Cài ứng dụng','Install app')):'')+'</div></footer></main>';
 if(mode===3)mountStudies($('panel'),vi);
 if(mode===2)window.mountCommunity($('panel'),vi,data.rows);
 if(mode===4)unmount=window.mountOwlStudio($('panel'),vi);
 if(mode===5)window.mountAccount($('panel'),vi)
}
function jsonOut(){
 let text=JSON.stringify({schema:'owl-3',...data},null,2);
 if(location.hostname==='appassets.androidplatform.net'){
 $('copy').innerHTML='<textarea readonly class="oh-textarea" aria-label="JSON"></textarea>';let a=$('copy').firstChild;a.value=text;a.select();return
 }
 let a=document.createElement('a');a.download='Owl-Hours-'+today()+'.json';a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
root.addEventListener('change',async e=>{
 if(e.target.id!=='inputFile')return;
 let file=e.target.files[0];if(!file)return;
 try{
 if(file.size>4e6)throw Error('size');let raw=JSON.parse(await file.text());if(!['owl-3','owl-2.2'].includes(raw.schema))throw Error('schema');
 let incoming=clean(raw);
 if(confirm(t('Thay nhật ký hiện tại bằng ','Replace current diary with ')+incoming.rows.length+t(' lần ghi?',' entries?'))){data=incoming;save();reset();render()}
 }catch(e){toast(t('Tệp nhật ký không hợp lệ.','Invalid journal file.'))}
});
root.addEventListener('click',e=>{
 let b=e.target.closest('button[data-act]');if(!b||!root.contains(b)||b.closest('#panel')&&mode!==1)return;
 let [cmd,x,y]=b.dataset.act.split(':');let k=tonight(),r=stored();
 if(cmd==='nav')return go(+x);
 if(cmd==='language'){vi=!vi;try{localStorage.setItem(langKey,vi?'vi':'en')}catch(e){}}
 if(cmd==='pause'){paused=!paused;try{localStorage.setItem('owlhours.still',paused?'1':'0')}catch{}}
 if(cmd==='pet'){b.innerHTML=owlMarkup(1,0);return}
 if(cmd==='morning'||cmd==='night'){night=cmd==='night';return go(0)}
 if(cmd==='a'){
  if(Date.now()-lastTouch<180)return;
  lastTouch=Date.now();let error=answer(+x,+y,$('clock')?.value);
  if(error){toast(error);return}
 }
 if(cmd==='edit'){reset();edit=true}
 if(cmd==='cancel')reset();
 if(cmd==='back'){stage=Math.max(stage-1,0);history.pop()}
 if(cmd==='focus'){focus=true;history=[]}
 if(cmd==='nofocus'){focus=false;history=[]}
 if(cmd==='rewake'||cmd==='replan'){delete data.plans[k];if(data.rows.find(a=>a.day===k))data.rows.find(a=>a.day===k).slip=null;history=[];save()}
 if(cmd==='start'&&data.plans[k]&&!data.plans[k].start){data.plans[k].start=+now();save();history=[]}
 if(cmd==='logfacts'&&r){
  let pairs=[[0,r.hrs??6],[1,r.level],[2,r.why]];if(r.focus!=null||r.early)pairs.push([3,r.focus??4]);
  let plan=data.plans[today()];if(plan?.wake!=null)pairs.push([4,plan.wake]);if(plan?.created)pairs.push([5,plan.target?0:1]);
  $('morefacts').innerHTML=$('morefacts').innerHTML?'':pairs.map(pair=>learn(pair)).join('');return
 }
 if(cmd==='metric')metric=x;
 if(cmd==='days')days=+x;
 if(cmd==='sample'){preview=!preview;if(preview)days=14}
 if(cmd==='remember'){
   try{if(keep){localStorage.removeItem(KEY);keep=false}else{localStorage.setItem(KEY,JSON.stringify(data));keep=true}}
   catch(e){toast(t('Trình duyệt chặn lưu. Xuất JSON để giữ nhật ký.','Storage blocked. Export a JSON copy.'))}
 }
 if(cmd==='del'&&confirm(t('Xóa lần ghi và kế hoạch ngày ','Remove entry and plan for ')+x+'?')){data.rows=data.rows.filter(r=>r.day!==x);delete data.plans[x];save()}
 if(cmd==='wipe'&&confirm(t('Xóa tất cả nhật ký trên thiết bị này?','Erase the entire diary on this device?'))){data={rows:[],plans:{}};reset();save()}
 if(cmd==='export')return jsonOut();
 if(cmd==='import')return $('inputFile').click();
 if(cmd==='install'&&installEvent){installEvent.prompt();installEvent=null}
 render();
 if(cmd==='a'||cmd==='back'||cmd==='focus'){root.querySelector('h1')?.focus({preventScroll:true});if(window.innerWidth<761)window.scrollTo(0,0)}
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;if(mode===0)render()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&lastDay!==today()){lastDay=today();night=false;reset();render()}});
if('serviceWorker' in navigator&&location.protocol==='https:'&&location.hostname!=='appassets.androidplatform.net'&&window.top===window)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
render();
})();