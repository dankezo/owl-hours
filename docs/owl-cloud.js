/* Owl Hours | classic browser script. Leave OWL_CLOUD unset for local use. */
(function () {
'use strict';
const cfg=window.OWL_CLOUD||{},url=String(cfg.url||'').replace(/\/$/,''),key=String(cfg.key||'');
const ready=/^https:\/\/[a-z0-9]{15,40}\.supabase\.co$/.test(url)&&/^sb_publishable_[\w-]{15,}$/.test(key);
const sk='owlsession.v1.'+url;
let mem=null,volatile=false,inFlight=null,epoch=0,cooldown=0;
function read(){
  if(volatile)return mem;
  try{return JSON.parse(localStorage.getItem(sk)||'null')}catch(e){return null}
}
function save(session,keep){
  const user=session&&session.user;
  if(session&&(!session.access_token||!session.refresh_token||!user||!user.email))throw Error('session');
  const x=session?{access:session.access_token,refresh:session.refresh_token,email:user.email,until:Date.now()+(session.expires_in||300)*1000}:null;
  epoch++;mem=x;volatile=Boolean(x&&!keep);
  try{
    if(keep&&x)localStorage.setItem(sk,JSON.stringify(x));else localStorage.removeItem(sk)
  }catch(e){volatile=true;return false}
  return true;
}
async function call(path,body,token){
  if(!ready)throw Error('unconfigured');
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),18000);
  try{
    const h={'Content-Type':'application/json',apikey:key};
    if(token)h.Authorization='Bearer '+token;
    const r=await fetch(url+path,{method:'POST',headers:h,body:JSON.stringify(body),credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:ctl.signal});
    const text=await r.text();
    if(!r.ok){let err=Error('request');err.status=r.status;throw err}
    return text?JSON.parse(text):null;
  }finally{clearTimeout(timer)}
}
async function active(){
  if(inFlight)return inFlight;
  const renew=async()=>{
    const old=read(),ver=epoch,temp=volatile;
    if(!old)throw Error('signin');
    if(old.until>Date.now()+60000)return old;
    try{
      const r=await call('/auth/v1/token?grant_type=refresh_token',{refresh_token:old.refresh});
      if(ver!==epoch||read()?.refresh!==old.refresh)throw Error('changed');
      save(r,!temp);return read()
    }catch(e){
      if([400,401,403].includes(e.status)&&ver===epoch&&read()?.refresh===old.refresh)save(null,false);
      throw e
    }
  };
  inFlight=(navigator.locks?.request?navigator.locks.request(sk,renew):renew()).finally(()=>{inFlight=null});
  return inFlight
}
const rpc=async(name,args={})=>call('/rest/v1/rpc/owl_'+name,args,(await active()).access);
const style='.oc{font:15px/1.55 system-ui,sans-serif;color:#162740;max-width:740px;overflow-wrap:anywhere;text-align:left;margin:0 auto;padding:clamp(10px,3vw,24px);background:#faf9f4;border-radius:18px}.oc *{box-sizing:border-box}.oc h2{font:normal clamp(24px,4vw,34px)/1.15 Georgia,serif;margin:6px 0 12px}.oc h3{font:600 17px system-ui;margin:14px 0 8px}.oc p{margin:9px 0 14px}.oc small{font:13px/1.45 system-ui;color:#506078;display:block}.oc .k{font-size:11px;text-transform:uppercase;font-weight:750;letter-spacing:1.4px;color:#12685e}.oc button,.oc input{font:inherit;border-radius:14px;min-height:44px;border:1px solid #9ab8ad;background:white;color:#162740;padding:10px 14px;max-width:100%}.oc button{cursor:pointer;margin:5px 6px 5px 0}.oc button:disabled{opacity:.6;cursor:wait}.oc .b{color:#fff;border-color:#12685e;background:#12685e}.oc .danger{color:#912f25;border-color:#cc9185}.oc input:not([type=checkbox]){display:block;width:100%;margin:6px 0 14px}.oc label{display:block;margin:7px 0}.oc input[type=checkbox]{min-height:0;margin-right:7px;vertical-align:middle;accent-color:#12685e}.oc .slab{background:#e6f2ec;border-radius:16px;padding:16px;margin:12px 0}.oc .sample{background:#f9ecdc}.oc .status{color:#90421c;font-size:14px}.oc .bar{height:11px;background:#ffffffb0;border-radius:6px;overflow:hidden;margin:5px 0 15px}.oc .bar i{display:block;height:100%;background:#12685e;transform-origin:left center;border-radius:6px}.oc .bar:nth-of-type(2) i{background:#ca7735}.oc .bar:nth-of-type(3) i{background:#5b7295}.oc :focus-visible{outline:3px solid #e99a4d;outline-offset:2px}@media(prefers-reduced-motion:no-preference){.oc .bar i{animation:ocfill .74s cubic-bezier(.2,.8,.25,1) both}}@keyframes ocfill{from{transform:scaleX(0)}to{transform:scaleX(1)}}';
function node(tag,el,txt,cls){
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(txt!=null)n.textContent=txt;
 el.appendChild(n);return n
}
function view(host,vi){
 const t=(en,vn)=>vi?vn:en;
 host.replaceChildren();
 const box=node('section',host,null,'oc');
 node('style',box,style);
 const body=node('div',box),msg=node('div',box,'','status');msg.setAttribute('role','status');
 let wait=false;
 function error(e){
   msg.textContent=e.status===429?t('Too many requests. Try again later.','Bạn thao tác quá nhanh. Vui lòng đợi thêm.'):
   e.message==='signin'||!read()&&e.status===401?t('Sign in again.','Vui lòng đăng nhập lại.'):
   t('Could not confirm this action. Check your connection and try again.','Chưa xác nhận được thao tác. Hãy kiểm tra kết nối và thử lại.')
 }
 async function run(fn){
   if(wait)return;wait=true;msg.textContent='';
   let list=[...body.querySelectorAll('button:not([disabled]),input:not([disabled])')];list.forEach(b=>b.disabled=true);
   try{await fn()}catch(e){error(e)}finally{list.forEach(b=>b.disabled=false);wait=false}
 }
 function button(el,label,fn,cls=''){
   const n=node('button',el,label,cls);n.type='button';n.addEventListener('click',()=>run(fn));return n
 }
 function form(el,title,type,label,fn){
   const f=node('form',el),l=node('label',f,title),i=node('input',l);
   i.required=true;i.type=type;
   i.autocomplete=type==='email'?'email':'one-time-code';
   if(type==='text'){i.inputMode='numeric';i.pattern='[0-9]{8}';i.maxLength=8}
   const btn=node('button',f,label,'b');btn.type='submit';
   f.addEventListener('submit',e=>{e.preventDefault();run(()=>fn(i.value.trim()))});
   return {i,f}
 }
 return {t,body,msg,button,form,error,run}
}
window.mountAccount=function(host,vi){
 const {t,body:b,msg,button,form,run}=view(host,vi);
 let email='',remember=false,expires=0;
 function header(){
  b.replaceChildren();node('h2',b,t('Email sign-in','Đăng nhập qua email'));
  node('p',b,t('Keep your diary on this device. An account is only needed to join the weekly poll.','Nhật ký nằm trên máy này. Bạn chỉ cần tài khoản để tham gia bình chọn hằng tuần.'))
 }
 const offline=t('Local edition. Email sign-in is not connected. You can still use the diary and reports.','Bản cục bộ chưa kết nối đăng nhập email. Bạn vẫn có thể ghi nhật ký và xem báo cáo.');
 function start(){
   header();
   if(!ready){node('p',b,offline,'slab');return}
   const s=read();if(s)return signed(s);
   if(cfg.emailDelivery!==true){node('p',b,t('Email sign-in is in testing. You can use the full diary without signing in.','Đăng nhập đang thử nghiệm. Bạn có thể dùng toàn bộ nhật ký mà không cần tài khoản.'),'slab');return}
   const {i}=form(b,'Email','email',t('Send a code','Gửi mã'),async v=>{email=v;await send()});
   i.value=email;
   node('small',b,t('The first sign-in creates an account. Each new sign-in needs a fresh code.','Lần đăng nhập đầu tạo tài khoản. Mỗi lần đăng nhập mới cần một mã mới.'));
 }
 async function send(){
   if(Date.now()<cooldown){msg.textContent=t('Please wait before requesting another code.','Vui lòng chờ trước khi yêu cầu mã khác.');return}
   await call('/auth/v1/otp',{email,create_user:true});
   expires=Date.now()+600000;cooldown=Date.now()+60000;
   verify()
 }
 function verify(){
   header();
   node('p',b,t('If delivery is available, enter the one-time code sent to ','Nếu nhận được thư, nhập mã dùng một lần gửi đến ')+email);
   const {f,i}=form(b,t('8 digits · valid for 10 minutes','8 chữ số · hiệu lực 10 phút'),'text',t('Sign in','Đăng nhập'),async token=>{
     if(Date.now()>=expires){msg.textContent=t('Request a fresh code.','Hãy lấy mã mới.');return}
     let x;
     try{x=await call('/auth/v1/verify',{email,token,type:'email'})}
     catch(e){if([400,401,403,422].includes(e.status)){msg.textContent=t('Invalid or expired code.','Mã không hợp lệ hoặc đã hết hạn.');return}throw e}
     const ok=save(x,remember);start();if(!ok)msg.textContent=t('Storage unavailable. This session is temporary.','Không lưu được. Phiên này chỉ tạm thời.')
   });
   const l=node('label',f),c=node('input',l);c.type='checkbox';c.checked=remember;
   c.addEventListener('change',()=>{remember=c.checked});
   l.append(t('Remember on this private device','Ghi nhớ trên thiết bị riêng này'));
   const retry=button(b,'',send);
   (function tick(){
     const n=Math.max(0,Math.ceil((cooldown-Date.now())/1000));
     retry.disabled=n>0;retry.textContent=t('Resend','Gửi lại')+(n?' · '+n+'s':'');
     if(n&&b.contains(retry)&&host.isConnected)setTimeout(tick,1000)
   })();
   button(b,t('Change email','Đổi email'),start);
   i.focus()
 }
 function signed(s){
   node('p',b,s.email,'slab');
   node('small',b,volatile?t('This session only','Chỉ phiên hiện tại'):t('Remembered on this device','Đã ghi nhớ trên máy này'));
   button(b,t('Sign out','Đăng xuất'),async()=>{
     let ok=false;
     try{await call('/auth/v1/logout?scope=local',{},(await active()).access);ok=true}
     finally{save(null,false);email='';remember=false;start();if(!ok)msg.textContent=t('Locally signed out. Remote revocation unconfirmed.','Đã thoát trên máy này. Chưa xác nhận được việc thu hồi phiên trên máy chủ.')}
   });
   button(b,t('Delete account…','Xóa tài khoản…'),()=>{
     header();
     node('p',b,t('This permanently deletes your account and current poll vote. Published grouped results and local diary entries remain. Use the diary’s data controls separately. Sign in afresh first if more than five minutes have passed.','Tài khoản và phiếu đang mở sẽ bị xóa vĩnh viễn. Thống kê đã công bố và nhật ký trên máy vẫn giữ nguyên. Xóa nhật ký riêng trong phần dữ liệu. Nếu đã đăng nhập quá năm phút, hãy đăng nhập lại trước.'));
     button(b,t('Cancel','Hủy'),start);
     button(b,t('Permanently delete','Xóa vĩnh viễn'),async()=>{
       if(read()?.email!==s.email)throw Error('changed');
       try{await rpc('delete_me')}catch(e){msg.textContent=t('Deletion not confirmed. Sign out, sign back in and retry.','Chưa xác nhận việc xóa. Hãy thoát, đăng nhập lại và thử lần nữa.');return}
       save(null,false);email='';remember=false;start();msg.textContent=t('Account deleted.','Đã xóa tài khoản.')
     },'danger')
   },'danger');
 }
 if(!ready||!read())start();
 else run(async()=>{try{await active()}finally{start()}})
};
window.mountCommunity=function(host,vi,rows){
 const {body:b,t,button,msg,run}=view(host,vi);
 const choices=vi?['Dừng đúng lúc','Giữ lịch đều','Để ý cơn buồn ngủ']:['Pick a stopping time','Keep a steady routine','Notice sleepiness'];
 function chart(at,demo,parts,label){
   const card=node('section',at,null,demo?'slab sample':'slab');
   node('small',card,demo?t('Example only · fictional','Minh họa · số liệu giả lập'):t('Published week starting ','Tuần công bố bắt đầu ')+label,'k');
   node('h3',card,t('What we want to practise','Thói quen muốn rèn'));
   parts.forEach((v,j)=>{
     node('div',card,choices[j]+' · '+v+'%');
     let line=node('div',card,null,'bar');line.setAttribute('aria-hidden','true');
     node('i',line).style.width=v+'%'
   });
   node('small',card,demo?t('Illustration, no actual votes.','Ví dụ, chưa dùng phiếu thật.'):t('Rounded to five percentage points. Totals may differ from 100%.','Làm tròn theo 5 điểm phần trăm. Tổng có thể khác 100%.'))
 }
 function skeleton(){
   b.replaceChildren();node('small',b,t('Weekly poll · optional','Bình chọn tuần · tùy chọn'),'k');
   node('h2',b,t('The night circle','Hội cú đêm'));
   node('p',b,t('Choose one habit to practise. Your diary is never sent to the poll.','Chọn một thói quen muốn rèn. Nhật ký của bạn không được gửi vào cuộc bình chọn.'));
   node('small',b,t('Previous week only. Results need 50 accounts and at least 5 votes per choice. Week closes Monday at 00:00 UTC.','Chỉ hiện tuần trước khi có từ 50 tài khoản và mỗi lựa chọn đạt ít nhất 5 phiếu. Chốt lúc 07:00 thứ Hai giờ Việt Nam.'))
 }
 async function display(){
   skeleton();
   if(!ready||!read()){
     node('p',b,ready?(cfg.emailDelivery===true?t('Sign in from Account to view the poll.','Đăng nhập ở Tài khoản để xem bình chọn.'):t('Voting has not opened yet. Explore a published study below.','Bình chọn chưa mở. Bạn có thể xem kết quả nghiên cứu dưới đây.')):t('Local edition. Community service is not connected.','Bản cục bộ chưa kết nối dịch vụ cộng đồng.'));
     const stat=node('section',b,null,'slab');
     node('small',stat,t('A student cohort · not app users','Nghiên cứu trên sinh viên · dữ liệu ngoài ứng dụng'),'k');
     node('h3',stat,t('How often did students have a bedtime plan?','Sinh viên đã định giờ ngủ bao nhiêu lần?'));
     node('p',stat,t('604 of 2,538 diary reports included a plan.','604 trong 2.538 lượt ghi có giờ dự định.'));
     const track=node('div',stat,null,'bar');node('i',track).style.width='23.8%';
     node('small',stat,t('23.8% · 119 university students. Repeated reports.','23,8% · 119 sinh viên, mỗi người ghi nhiều lần.'));
     const cite=node('a',stat,'Pu et al. · Sleep Medicine 2025 ↗');cite.href='https://doi.org/10.1016/j.sleep.2025.106556';cite.target='_blank';cite.rel='noreferrer noopener';
     const example=node('details',b);node('summary',example,t('Preview a sample weekly poll','Xem ví dụ bình chọn tuần'));chart(example,true,[45,35,20]);return
   }
   const owner=read()?.email,r=await rpc('poll');
   if(!host.contains(b)||read()?.email!==owner)return;
   if(r?.report&&Array.isArray(r.report.pct)&&r.report.pct.length===3&&r.report.pct.every(x=>Number.isInteger(x)&&x>=0&&x<=100)){
     chart(b,false,r.report.pct,r.report.week)
   }else{
     node('p',b,t('No published group result for last week.','Tuần trước chưa có kết quả đủ điều kiện công bố.'),'slab');
   }
   node('h3',b,t('This week','Tuần này'));
   if(Number.isInteger(r.mine))node('p',b,t('You chose ','Bạn đã chọn ')+choices[r.mine]);
   node('small',b,t('Your choice is linked to your account until the weekly close. You can change or remove it before then. After processing, only rounded group results remain.','Lựa chọn gắn với tài khoản đến khi chốt tuần. Bạn có thể đổi hoặc rút trước hạn. Sau khi xử lý, chỉ còn kết quả nhóm đã làm tròn.'));
   const l=node('label',b),consent=node('input',l);consent.type='checkbox';l.append(t('I agree to share one poll choice for this week.','Tôi đồng ý gửi một lựa chọn cho tuần này.'));
   async function vote(v){
     if(v!==null&&!consent.checked){msg.textContent=t('Tick the consent box before sharing.','Vui lòng xác nhận đồng ý trước khi gửi.');return}
     if(owner!==read()?.email)throw Error('changed');
     await rpc('vote',{p_choice:v,p_week:r.week});
     await display();msg.textContent=v===null?t('Vote removed.','Đã rút phiếu.'):t('Vote saved.','Đã ghi nhận.')
   }
   choices.forEach((s,i)=>button(b,s,()=>vote(i),r.mine===i?'b':''));
   if(Number.isInteger(r.mine))button(b,t('Withdraw vote','Rút phiếu'),()=>vote(null),'danger')
 }
 run(display);
};
})();
