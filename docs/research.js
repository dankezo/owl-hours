function mountStudies(host,vi){
'use strict';
const T=(en,vn)=>vi?vn:en;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const topics=[T('All','Tất cả'),T('Delay','Trì hoãn'),T('Focus','Chú ý'),T('Timing','Giờ ngủ'),T('Habits','Thói quen')];
const data=[
[1,'Kok',2026,'Kok VJT, Yabuki H, Chua S, Lee NCY, Titus M, Rukmini AV, Sreenivasulu B, Gooley JJ. Socially motivated bedtime procrastination impairs sleep and wellbeing in residential college students. Sleep. 2026. 49(10), zsag195.','10.1093/sleep/zsag195',
T('When a good conversation runs late','Khi cuộc trò chuyện kéo dài'),
T('On nights students stayed up to socialize in person, their sleep started later and their overnight sleep window was shorter.','Vào những đêm sinh viên thức thêm để gặp gỡ bạn bè, họ bắt đầu ngủ muộn hơn và khoảng thời gian từ lúc ngủ đến lúc thức cũng ngắn hơn.'),
T('104 students · 2 weeks','104 sinh viên · 2 tuần'),T('Difference from nights without a delay, hours','Chênh lệch so với đêm không trì hoãn, giờ'),
[-2,2],2,'ci',[[T('Sleep onset','Lúc bắt đầu ngủ'),1.63,1.29,1.96],[T('Sleep window','Khoảng ngủ'),-1.36,-1.77,-.94]],
T('Figure 1 and Table S2. Wrist sensors estimated the interval from sleep onset to final waking, including brief awakenings. Students gave one reason the next morning.','Hình 1 và bảng S2. Thiết bị đeo ước tính khoảng từ lúc ngủ đến lần thức cuối, gồm cả lúc tỉnh giữa đêm. Sinh viên chọn một lý do vào sáng hôm sau.'),
T('A shared college setting may shape both socializing and sleep. The comparison is observational.','Môi trường ký túc xá có thể ảnh hưởng đến cả giao tiếp và giấc ngủ. Đây là nghiên cứu quan sát.')],
[1,'Pu',2025,'Pu Z, Ng ASC, Suh S, Chee MWL, Massar SAA. Failing to plan: Bedtime planning, bedtime procrastination, and objective sleep in university students. Sleep Medicine. 2025. 132, 106556.','10.1016/j.sleep.2025.106556',
T('Wake times were planned more often','Giờ dậy thường được định trước hơn giờ ngủ'),
T('Students reported a wake time plan on more than half of days. Fewer than one in four reports included a bedtime plan.','Sinh viên định sẵn giờ dậy trong hơn nửa số lần ghi. Chưa đến một phần tư số lần ghi có giờ đi ngủ dự kiến.'),
T('119 students · 2,538 reports','119 sinh viên · 2.538 lượt ghi'),T('Reports with a plan, %','Tỷ lệ lượt ghi có kế hoạch, %'),[0,100],2,'bar',[[T('Bedtime','Giờ ngủ'),23.80],[T('Wake time','Giờ dậy'),54.65]],
T('Figure 1A. Out of 2,538 reports, 604 had a bedtime plan and 1,387 had a wake time plan. One report can include both.','Hình 1A. Trong 2.538 lượt ghi, 604 có giờ ngủ dự kiến và 1.387 có giờ dậy dự kiến. Một lượt có thể ghi cả hai.'),
T('The same people responded repeatedly. Plans were recalled after the night. No plan does not imply a delay.','Mỗi người trả lời nhiều lần và nhớ lại kế hoạch sau khi ngủ dậy. Không có kế hoạch chưa đủ để kết luận là trì hoãn.')],
[2,'Banks',2010,'Banks S, Van Dongen HPA, Maislin G, Dinges DF. Neurobehavioral dynamics following chronic sleep restriction: dose-response effects of one night for recovery. Sleep. 2010. 33(8), 1013–1026.','10.1093/sleep/33.8.1013',
T('How much changed after one longer night?','Một đêm ngủ bù giúp được đến đâu?'),
T('After five nights limited to four hours in bed, the 10-hour group averaged fewer attention lapses than the 4-hour group. Its own rested average had been 3.1.','Sau năm đêm chỉ được nằm giường bốn giờ, nhóm có mười giờ để ngủ trung bình ít mất tập trung hơn nhóm bốn giờ. Trước đó, khi nghỉ đủ, nhóm mười giờ có trung bình 3,1 lần.'),
T('142 adults · randomized groups','142 người lớn · chia nhóm ngẫu nhiên'),T('Hours in bed → mean lapses per 10-minute test','Giờ nằm giường → số lần mất tập trung trung bình mỗi bài 10 phút'),[0,24],1,'bar',
[[T('0 h','0 giờ'),21.3],[T('2 h','2 giờ'),15.2],[T('4 h','4 giờ'),13.0],[T('6 h','6 giờ'),6.9],[T('8 h','8 giờ'),7.6],[T('10 h','10 giờ'),5.6]],
T('Tables 1–2. Each lapse was a response taking at least 500 ms. The six groups had 13, 27, 29, 25, 21 and 27 people. Their standard deviations were 11.0, 13.2, 9.6, 6.3, 8.1 and 7.2 lapses.','Bảng 1–2. Một lần mất tập trung là một phản ứng từ 500 mili giây trở lên. Sáu nhóm lần lượt có 13, 27, 29, 25, 21 và 27 người. Độ lệch chuẩn tương ứng là 11,0, 13,2, 9,6, 6,3, 8,1 và 7,2 lần.'),
T('Different people received different windows. Time in bed can include wakefulness. Do not copy the restricted schedules.','Mỗi nhóm gồm những người khác nhau. Thời gian nằm giường có thể gồm cả lúc thức. Đừng thử các lịch hạn chế ngủ này.')],
[2,'Wüst',2024,'Wüst LN, Capdevila NC, Lane LT, Reichert CF, Lasauskaite R. Impact of one night of sleep restriction on sleepiness and cognitive function: A systematic review and meta-analysis. Sleep Medicine Reviews. 2024. 76, 101940.','10.1016/j.smrv.2024.101940',
T('One short night can affect attention','Khả năng chú ý sau một đêm ngủ ít'),
T('Participants felt sleepier. On sustained attention tasks, responses were slower and lapses more frequent.','Người tham gia thấy buồn ngủ hơn. Khi làm bài cần chú ý liên tục, họ phản ứng chậm hơn và mất tập trung nhiều lần hơn.'),
T('Meta-analysis · 44 studies','Phân tích gộp · 44 nghiên cứu'),T('Standardized mean difference, SD units','Chênh lệch trung bình chuẩn hóa, đơn vị độ lệch chuẩn'),[0,1],3,'bar',[[T('Sleepiness','Buồn ngủ'),.986],[T('Reaction time','Thời gian phản ứng'),.512],[T('Lapses','Số lần mất tập trung'),.489]],
T('Abstract. Sleep opportunity was limited to 2–6 hours for one night. Larger positive values indicate greater impairment. All three reported p values were below 0.001.','Tóm tắt. Thời gian dành cho ngủ giới hạn ở 2–6 giờ trong một đêm. Giá trị dương cao hơn biểu thị suy giảm nhiều hơn. Cả ba giá trị p dưới 0,001.'),
T('These pooled estimates use different measures. No percentages or individual safety thresholds can be read from this scale.','Các ước tính gộp dùng những phép đo khác nhau. Không thể suy ra phần trăm hoặc ngưỡng an toàn cá nhân từ thang này.')],
[3,'Scott',2025,'Scott H, Lechat B, Sansom K, Pinilla L, Manners J, Phillips AJK, Nguyen DP, Bailly S, Pepin JL, Escourrou P, Naik G, Catcheside P, Eckert DJ. Variations in sleep duration and timing: weekday and seasonal variations in sleep are common in an analysis of 73 million nights from an objective sleep tracker. Sleep. 2025. 48(9), zsaf099.','10.1093/sleep/zsaf099',
T('On weekends, mornings shifted most','Cuối tuần, giờ ra khỏi giường thay đổi nhiều nhất'),
T('Weekend sleep ran longer. People also got out of bed roughly an hour later, a bigger shift than the change in bedtime.','Cuối tuần, mọi người ngủ lâu hơn. Giờ ra khỏi giường muộn hơn khoảng một tiếng, thay đổi nhiều hơn giờ lên giường.'),
T('116,879 adults · under-mattress sensors','116.879 người lớn · cảm biến dưới nệm'),T('Weekend change from weekdays, minutes','Chênh lệch cuối tuần so với ngày trong tuần, phút'),[0,80],0,'range',[[T('Longer sleep','Ngủ lâu hơn'),null,20,35],[T('Later bedtime','Lên giường muộn hơn'),null,30,40],[T('Later rise','Rời giường muộn hơn'),null,60,80]],
T('Abstract and Figure 1. Registered sensor users contributed at least 28 nights. Bars show published approximate ranges.','Tóm tắt và hình 1. Người dùng cảm biến đóng góp ít nhất 28 đêm. Các đoạn màu thể hiện khoảng xấp xỉ được công bố.'),
T('Weekends can include work. The sensors did not establish why someone slept later.','Cuối tuần vẫn có thể là ngày đi làm. Cảm biến không xác định được lý do ngủ muộn.')],
[4,'Jeoung',2023,'Jeoung S, Jeon H, Yang HC, An H, Suh S. A randomized controlled trial of a behavioral intervention for decreasing bedtime procrastination using a wait-list control group in a non-clinical sample of young adults. Sleep Medicine. 2023. 108, 114–123.','10.1016/j.sleep.2023.06.001',
T('What was staying up doing for people?','Thức thêm để làm gì?'),
T('The program group reported 46 minutes less bedtime delay than the wait-list comparison. The team also examined what participants gained from staying up.','Nhóm tham gia chương trình ghi nhận thời gian trì hoãn ngắn hơn khoảng 46 phút so với nhóm chờ. Nhóm nghiên cứu cũng xem xét lý do mọi người thức thêm.'),
T('60 young adults · randomized trial','60 người trẻ · thử nghiệm ngẫu nhiên'),T('Three most common functions reported, %','Ba mục đích thường gặp nhất, %'),[0,40],1,'bar',[[T('Managing feelings','Điều hòa cảm xúc'),31.3],[T('Compensation','Bù đắp'),26.5],[T('Social connection','Kết nối xã hội'),18.1]],
T('Abstract. The authors’ functional analysis describes reasons for delay. The separate diary result was a 46.29-minute decrease. The trial assigned 32 people to treatment and 28 to a wait-list.','Tóm tắt. Biểu đồ thể hiện mục đích trì hoãn. Kết quả riêng từ nhật ký cho thấy mức giảm 46,29 phút. Có 32 người tham gia can thiệp và 28 người trong nhóm chờ.'),
T('This was a small, unblinded study. The bars describe motives, not the effectiveness of an app or a particular reminder.','Nghiên cứu nhỏ và người tham gia biết mình thuộc nhóm nào. Biểu đồ không đo hiệu quả của ứng dụng hay lời nhắc.')],
[4,'Gardiner',2025,'Gardiner CL, Weakley J, Burke LM, Fernandez F, Johnston RD, Leota J, Russell S, Munteanu G, Townshend A, Halson SL. Dose and timing effects of caffeine on subsequent sleep: a randomized clinical crossover trial. Sleep. 2025. 48(4), zsae230.','10.1093/sleep/zsae230',
T('Caffeine timing and sleep length','Thời điểm dùng caffeine và độ dài giấc ngủ'),
T('With 400 mg of caffeine four hours before bed, men slept about 51 minutes less than with placebo. The earlier comparisons were uncertain.','Khi dùng 400 mg caffeine trước giờ ngủ bốn tiếng, nam giới trong nghiên cứu ngủ ít hơn khoảng 51 phút so với giả dược. Kết quả ở hai mốc sớm hơn còn chưa chắc chắn.'),
T('23 men · crossover trial','23 nam giới · thử nghiệm bắt chéo'),T('Time before bed → effect on sleep vs placebo, Cohen’s d','Thời gian trước lúc ngủ → mức ảnh hưởng so với giả dược, Cohen’s d'),[-.6,.1],2,'ci',
[[T('12 h','12 giờ'),-.22,-.44,.01],[T('8 h','8 giờ'),-.21,-.43,.02],[T('4 h','4 giờ'),-.36,-.59,-.14]],
T('Figure 3 and objective sleep results. Negative values mean shorter sleep. Estimated differences were −30.0, −28.7 and −50.6 minutes. Intervals on this chart refer to standardized effects.','Hình 3 và kết quả đo giấc ngủ. Số âm biểu thị ngủ ngắn hơn. Chênh lệch ước tính là −30,0, −28,7 và −50,6 phút. Các khoảng trên biểu đồ dùng đơn vị chuẩn hóa.'),
T('Only men with moderate habitual caffeine intake took part. A personal cutoff time cannot be inferred.','Chỉ nam giới thường dùng lượng caffeine vừa phải tham gia. Chưa thể suy ra giờ ngừng dùng riêng cho từng người.')]
];
const css=`
.ohLib{--pine:#12685e;--night:#162740;--dim:#536469;--border:#d6dfda;color:var(--night);background:#faf9f4;line-height:1.5;font:15px/1.52 system-ui,sans-serif;min-width:0;width:100%;margin:0 auto;max-width:850px;text-align:left;container-type:inline-size;color-scheme:light}
.ohLib *{box-sizing:border-box;min-width:0}
.ohLib button,.ohLib summary,.ohLib a{font:inherit;color:inherit;text-align:left;cursor:pointer;touch-action:manipulation}
.ohLib button{border:0;background:transparent;box-shadow:none;border-radius:0;padding:0;margin:0;min-height:40px;letter-spacing:normal;text-transform:none}
.ohLib :focus-visible{outline:2px solid #b7541c;outline-offset:2px}
.ohLib .ohFilters{display:flex;flex-wrap:wrap;gap:4px 14px;border-block:1px solid var(--border);padding:4px 0;margin:0 0 16px}
.ohLib .ohFilters button{font-size:13px;color:var(--dim);border-bottom:2px solid transparent}
.ohLib .ohFilters [aria-pressed=true]{color:var(--pine);border-color:var(--pine);font-weight:700}
.ohLib .ohNav,.ohLib .ohPair,.ohLib .ohMast,.ohLib .ohScale,.ohLib summary{display:flex;justify-content:space-between;align-items:center;gap:10px}
.ohLib .ohNav{margin-bottom:10px}
.ohLib .ohMast,.ohLib .ohMark{letter-spacing:1.45px;font-size:11px;color:var(--pine);text-transform:uppercase;font-weight:750}
.ohLib .ohMast{margin:0 0 12px}
.ohLib .ohMast b{font:italic 22px/1.1 Georgia,serif;letter-spacing:.1px;text-transform:none;color:var(--night)}
.ohLib .ohNav button{border:1px solid #b7c9c3;border-radius:50%;width:40px;height:40px;display:grid;place-items:center;font-size:19px;min-height:40px;flex:none}
.ohLib .ohNav button:disabled{opacity:.35;cursor:default}
.ohLib button:enabled:hover,.ohLib a:hover{color:#8a431b}
.ohLib article{padding:0;background:none;border:none;box-shadow:none}
.ohLib h3{margin:0 0 8px;font:400 clamp(23px,5cqw,34px)/1.15 Georgia,serif;letter-spacing:-.025em;text-wrap:balance;color:var(--night)}
.ohLib p{margin:0 0 12px;font-size:14px;line-height:1.55;color:#304554}
.ohLib figure{border:none;border-radius:16px;background:#eef3ed;padding:clamp(12px,3.3cqw,22px);margin:15px 0 12px}
.ohLib figcaption{font:600 13px/1.42 system-ui,sans-serif;letter-spacing:0;color:var(--night);margin-bottom:16px}
.ohLib .ohLine{margin:0 0 12px}
.ohLib .ohNums,.ohLib .ohScale{display:flex;align-items:baseline;justify-content:space-between;gap:2px 8px;flex-wrap:wrap;font-size:13px;line-height:1.36;font-variant-numeric:tabular-nums}
.ohLib .ohNums b{font-weight:750;color:#0c564e;white-space:nowrap}
.ohLib .ohNums em{font:12px system-ui,sans-serif;color:var(--dim)}
.ohLib .ohBar{height:8px;position:relative;margin-top:7px;background:#dae5dd;border-radius:5px}
.ohLib .ohBand{position:absolute;top:0;height:8px;border-radius:5px;background:#16796c;animation:ohlGrow 580ms cubic-bezier(.22,.82,.22,1) both;transform-origin:left}
.ohLib .ohDot{position:absolute;top:50%;width:12px;height:12px;border-radius:50%;background:#f1a869;border:2px solid #82451c;transform:translate(-50%,-50%);animation:ohlShow 470ms 180ms both}
.ohLib .ohZero{position:absolute;top:-3px;bottom:-3px;width:1px;background:#344b5f}
.ohLib .ohScale{position:relative;display:block;height:17px;margin:0;font-size:11px;color:var(--dim)}
.ohLib .ohScale span{position:absolute}
.ohLib .ohFine{font-size:12px;color:var(--dim);line-height:1.5;margin:6px 0}
.ohLib .ohLimit{font-size:13px;line-height:1.5;margin-bottom:12px;border-left:3px solid #f1a869;padding-left:11px}
.ohLib .ohMeta{font-size:12px;font-weight:600;color:var(--pine)}
.ohLib details{margin:10px 0 16px;border-block:1px solid var(--border);padding:0;background:none}
.ohLib summary{font-size:13px;font-weight:650;min-height:44px;list-style:none;color:var(--pine)}
.ohLib summary::-webkit-details-marker{display:none}
.ohLib summary::after{content:'+';font-size:19px}
.ohLib details[open] summary::after{content:'−'}
.ohLib .ohCite{font-size:12px;line-height:1.55;overflow-wrap:anywhere;margin:12px 0;color:#41525f}
.ohLib a{display:inline-block;color:var(--pine);font-weight:600;text-decoration:underline;text-underline-offset:3px;padding:7px 0 9px}
.ohLib .ohIndex{padding:0;margin:0}
.ohLib .ohIndex button{width:100%;padding:12px 0;display:grid;grid-template-columns:26px 1fr 16px;gap:8px;align-items:center;border-bottom:1px solid var(--border);font-size:14px;line-height:1.36}
.ohLib .ohIndex [aria-current=true]{color:var(--pine);font-weight:650}
.ohLib .ohIndex small{display:block;color:var(--dim);font-size:11px;font-weight:500;margin-top:5px}
.ohLib .ohIndex i{font:italic 17px Georgia,serif;color:var(--pine)}
.ohLib .ohSide .ohMark{margin:9px 0 3px}
.ohLib .ohPage{animation:ohlShow 340ms both}
@keyframes ohlGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes ohlShow{from{opacity:0}to{opacity:1}}
@container (min-width:680px){.ohLib .ohCols{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(0,1fr);gap:28px}.ohLib .ohSide{padding-left:19px;border-left:1px solid var(--border)}}
@media(prefers-reduced-motion:reduce){.ohLib .ohPage,.ohLib .ohBand,.ohLib .ohDot{animation:none!important}}
`;
function chart(d){
 const [lo,hi]=d[9],digits=d[10],kind=d[11];
 const fmt=(n,dp=digits)=>n.toFixed(dp).replace('-', '−').replace('.',vi?',':'.');
 const x=n=>100*(n-lo)/(hi-lo);
 const rows=d[12].map(([label,value,l,h],i)=>{
  const left=x(kind==='bar'?0:l),right=x(kind==='bar'?value:h);
  let range=kind==='bar'?'':fmt(l)+' – '+fmt(h);
  let numeric=kind==='ci'?fmt(value)+' <em>['+fmt(l)+' … '+fmt(h)+']</em>':kind==='range'?range:fmt(value);
  return '<div class="ohLine"><div class="ohNums"><span>'+esc(label)+'</span><b>'+numeric+'</b></div><div class="ohBar" aria-hidden="true"><span class="ohBand" style="left:'+left+'%;width:'+(right-left)+'%;animation-delay:'+i*50+'ms"></span>'+(lo<0?'<span class="ohZero" style="left:'+x(0)+'%"></span>':'')+(kind==='ci'?'<span class="ohDot" style="left:'+x(value)+'%"></span>':'')+'</div></div>'
 }).join('');
 let scale=[lo,lo<0?0:hi/2,hi].map((t,i)=>'<span style="left:'+x(t)+'%;transform:translateX(-'+50*i+'%)">'+fmt(t,Number.isInteger(t)?0:1)+'</span>').join('');
 let foot=kind==='ci'?T('Dot = estimate. Band = 95% confidence interval. Zero marks no difference.','Chấm là ước tính. Dải màu là khoảng tin cậy 95%. Mốc 0 nghĩa là không chênh lệch.'):kind==='range'?T('Approximate ranges reported by the authors, not confidence intervals.','Khoảng xấp xỉ do tác giả báo cáo, không phải khoảng tin cậy.'):T('Published group estimates. Uncertainty intervals are not shown.','Ước tính theo nhóm do tác giả công bố. Không hiển thị khoảng bất định.');
 return '<figure><figcaption>'+esc(d[8])+'</figcaption>'+rows+'<div class="ohScale" aria-hidden="true">'+scale+'</div><div class="ohFine">'+foot+'</div></figure>'
}
let filter=0,index=0;
const pad=i=>String(i+1).padStart(2,'0'), subset=()=>data.filter(d=>!filter||d[0]===filter);
const root=document.createElement('section');
root.className='ohLib';root.lang=vi?'vi':'en';
root.innerHTML='<style>'+css+'</style><div class="ohMast"><b>'+T('Sleep studies','Nghiên cứu giấc ngủ')+'</b><span>07</span></div><div class="ohFilters" role="group" aria-label="'+T('Topic','Chủ đề')+'">'+topics.map((s,i)=>'<button type="button" data-topic="'+i+'">'+esc(s)+'</button>').join('')+'</div><div class="ohCols"><div><div class="ohNav"><div class="ohMark"></div><div class="ohPair"><button type="button" aria-label="'+T('Previous paper','Bài trước')+'" data-step="-1">←</button><button type="button" data-step="1" aria-label="'+T('Next paper','Bài tiếp')+'">→</button></div></div><div class="ohSlot"></div></div><div class="ohSide"><div class="ohMark">'+T('Reading list','Danh mục')+'</div><div class="ohIndex"></div><p class="ohFine">'+T('Charts redrawn from published results. These group findings cannot certify individual recovery.','Biểu đồ dựng lại từ số liệu công bố. Kết quả theo nhóm chưa thể xác nhận mức hồi phục của riêng bạn.')+'</p></div></div>';
host.replaceChildren(root);
const get=s=>root.querySelector(s);
function draw(){
 const list=subset(),d=list[index],id=pad(index)+' / '+String(list.length).padStart(2,'0');
 root.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.topic===filter)));
 root.querySelectorAll('[data-step]').forEach(b=>b.disabled=list.length===1);
 get('.ohNav .ohMark').textContent=id+'  ·  '+d[1]+' '+d[2];
 get('.ohSlot').innerHTML='<article class="ohPage"><h3 tabindex="-1" aria-live="polite">'+esc(d[5])+'</h3><p>'+esc(d[6])+'</p><div class="ohMeta">'+esc(d[7])+'</div>'+chart(d)+'<p class="ohLimit">'+esc(d[14])+'</p><details><summary>'+T('How they measured it & full citation','Cách đo và trích dẫn đầy đủ')+'</summary><p>'+esc(d[13])+'</p><div class="ohCite">'+esc(d[3])+'<br><a href="https://doi.org/'+esc(d[4])+'" target="_blank" rel="noopener noreferrer">DOI '+esc(d[4])+' ↗</a></div></details></article>';
 get('.ohIndex').innerHTML=list.map((r,i)=>'<button type="button" data-study="'+i+'" aria-current="'+(i===index)+'"><i>'+pad(i)+'</i><span>'+esc(r[5])+'<small>'+esc(r[1])+' · '+r[2]+'</small></span><span aria-hidden="true">'+(i===index?'●':'↗')+'</span></button>').join('')
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||!root.contains(b))return;
 const a=b.dataset,n=subset().length;
 if(a.topic!==undefined){filter=+a.topic;index=0}
 else if(a.study!==undefined)index=+a.study;
 else if(a.step!==undefined)index=(index+n+Number(a.step))%n;
 else return;
 draw();
 if(a.study!==undefined){get('.ohSlot h3').focus({preventScroll:true});get('.ohNav').scrollIntoView({block:'nearest',behavior:'instant'})}
});
draw();
}