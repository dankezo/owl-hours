function owlMarkup(q=0,a=-1){
  q=Number.isInteger(q)&&q>=0&&q<=6?q:0;
  a=Number.isInteger(a)&&a>=0&&a<=6?a:-1;
  const n='ohj'+(owlMarkup.uid=(owlMarkup.uid||0)+1),live=a>=0;
  // Each pose controls tilt, lift, left/right flippers and gaze.
  const poses={
    ease:[0,-3,7,7,0],nod:[-3,5,10,14,0],listen:[10,0,7,25,4],
    nest:[-6,6,-16,-14,1],bow:[2,8,-15,-16,0],glide:[-7,-6,47,36,-4],
    wave:[5,-4,15,83,3],bounce:[0,-10,59,59,0],stretch:[-2,-7,80,80,0],
    peek:[-10,-3,75,5,-4],hush:[4,4,-10,8,-2],sway:[8,-2,28,45,2]
  };
  const story=[
    'nest hush nod glide bounce sway listen',
    'stretch sway hush nest nod bow listen',
    'bounce wave peek bow nest glide listen',
    'wave glide nod hush nest bow listen',
    'nod stretch sway glide peek wave listen',
    'wave hush glide bow stretch nest listen',
    'ease nod glide peek stretch listen sway'
  ];
  const pose=live?story[q].split(' ')[a]:'ease',p=poses[pose];
  const [tilt,lift,left,right,look]=p;
  const closed=['nest','bow','stretch'].includes(pose),wink=pose==='wave'||pose==='peek';
  const dur=live?650+(q*7+a)*7:4400,offset=live?(q%2?-1:1)*(a%3+1):0;
  const uid=id=>'url(#'+n+id+')';
  function grad(id,coords,colors,linear=false){
    const tag=linear?'linearGradient':'radialGradient';
    return `<${tag} id="${n}${id}" ${coords}>`+colors.map(c=>{
      const [where,hex,alpha=1]=c.split('/');
      return `<stop offset="${where}%" stop-color="#${hex}" stop-opacity="${alpha}"/>`;
    }).join('')+`</${tag}>`;
  }
  function eye(side){
    const close=closed||wink&&side===(pose==='peek'?-1:1),x=160+side*38;
    const raise=pose==='listen'&&side===1?-6:0;
    return `<g transform="translate(${x} 119)">
    <ellipse cy="4" rx="36" ry="35" fill="${uid('eyeMat')}" opacity=".68"/>
    <g transform="translate(${look-side*2} ${pose==='bow'?4:-1})">
    <g class="eye">${close?`<path d="M-16 -2Q0 ${pose==='stretch'?-20:17} 16 -2" fill="none" stroke="#16364b" stroke-width="6" stroke-linecap="round"/>`:
    `<ellipse cy="3" rx="21" ry="23" fill="#1a786d" opacity=".16"/>
    <ellipse rx="21" ry="23" fill="${uid('iris')}" stroke="#164052" stroke-width="1.3"/>
    <path d="M-14 10Q0 28 15 9Q13 21 0 21Q-11 21-14 10" fill="#71f9e0" opacity=".66"/>
    <ellipse cy="-3" rx="16" ry="18" fill="#0c1935"/>
    <ellipse cx="-7" cy="-11" rx="6.6" ry="5.7" transform="rotate(-22 -7 -11)" fill="white"/>
    <circle cx="8" cy="4" r="3.2" fill="#eaffff"/>
    <circle cx="3" cy="10" r="1.45" fill="#90fcf4"/>`}</g></g>
    <path d="M-12 ${-29+raise}Q0 ${-36+raise} 12 ${-30+raise}" stroke="#27716f" stroke-width="3.6" opacity=".84" stroke-linecap="round" fill="none"/>
    <g transform="translate(${23*side} 26)"><ellipse rx="13" ry="8.5" fill="${uid('blush')}"/>
    <path d="M-6 2l2-4m4 4 2-4m4 4 2-4" stroke="#f97d79" stroke-width="1.45" stroke-linecap="round" opacity=".8"/></g></g>`;
  }
  function limb(s){
    return `<g transform="${s===1?'translate(320 0) scale(-1 1)':'translate(0 0)'}">
    <g class="fin${s===1?'R':'L'}" style="transform-origin:77px 139px">
    <path d="M74 124C52 126 34 152 43 178C50 195 67 177 77 166C90 149 91 126 74 124Z" fill="${uid('fin')}" stroke="#398f95" stroke-opacity=".46" stroke-width="1.3"/>
    <path d="M67 132Q49 143 48 165" fill="none" stroke="white" opacity=".57" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M52 180Q68 174 76 146" fill="none" stroke="#75f9cb" stroke-width="3.2" stroke-linecap="round" opacity=".78"/>
    </g></g>`;
  }
  function sparkle(x,y,r,i){
    return `<g transform="translate(${x} ${y}) scale(${r/10})"><path class="spark" style="animation-delay:${-i*.68}s" d="M0 -12Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12" fill="${i%2?'#ffcc6d':'#68d3ca'}" stroke="${i%2?'#ffb549':'#52bcb4'}" stroke-width=".6"/></g>`;
  }
  const fin=(name,angle)=>`@keyframes ${n}${name}{0%,100%{transform:rotate(0)}28%{transform:rotate(${angle}deg)}53%{transform:rotate(${angle*(wink ? .42 : .75)}deg)}70%{transform:rotate(${angle*(wink?1:.29)}deg)}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260" width="100%" height="100%" aria-hidden="true" focusable="false" id="${n}" data-pose="${pose}" style="display:block;overflow:visible;pointer-events:none">
  <style>
  #${n} .hover{animation:${n}hover 4.4s ease-in-out infinite;transform-origin:160px 225px}
  #${n} .cast{animation:${n}cast 4.4s ease-in-out infinite;transform-origin:160px 241px}
  #${n} .eye{animation:${n}blink 5.3s ease-in-out infinite;transform-origin:0px 0px}
  #${n} .spark{animation:${n}spark 3.2s ease-in-out infinite;transform-origin:0 0}
  #${n} .finL{animation:${n}l ${dur}ms ease-in-out ${live?'1':'infinite'}}
  #${n} .finR{animation:${n}r ${dur}ms ease-in-out ${live?'1':'infinite'}}
  #${n} .jiggle{transform-origin:160px 155px;animation:${n}react ${dur}ms cubic-bezier(.25,.65,.4,1) ${live?'1':'0'}}
  @keyframes ${n}hover{0%,100%{transform:translateY(1px)}50%{transform:translateY(-6px)}}
  @keyframes ${n}cast{0%,100%{opacity:.84}50%{transform:scaleX(.82);opacity:.5}}
  @keyframes ${n}blink{0%,44%,48%,52%,56%,100%{transform:scaleY(1)}46%,54%{transform:scaleY(.055)}}
  @keyframes ${n}spark{0%,100%{transform:scale(.6);opacity:.54}48%{transform:scale(1.12);opacity:1}}
  @keyframes ${n}react{
  0%,100%{transform:none}
  14%{transform:translateY(3px) rotate(${-tilt/3}deg) scale(1.046,.935)}
  36%{transform:translateY(${lift}px) rotate(${tilt+offset/2}deg) scale(.956,1.053)}
  64%{transform:translateY(${lift/3}px) rotate(${-tilt*.4}deg) scale(1.02,.97)}
  82%{transform:rotate(${tilt*.19}deg) scale(.99,1.012)}}
  ${fin('l',left)}${fin('r',right)}
  @media(prefers-reduced-motion:reduce){#${n} *{animation:none!important;transition:none!important}}
  </style><defs>
  ${grad('body','cx=".39" cy=".25" r=".78"',['0/dffff2','30/96ffdc/.94','57/53e3ca/.86','78/27bcb7/.93','91/179eae','97/64ead2','100/287c8b'])}
  ${grad('fin','cx=".33" cy=".28" r=".86"',['0/9effef','49/4ee6d6','87/1a9cab','100/80f7d3'])}
  ${grad('iris','cx=".48" cy=".26" r=".78"',['0/164565','58/122844','83/207385','100/64e6ce'])}
  ${grad('eyeMat','cx=".42" cy=".47" r=".6"',['0/ffffed','72/fffef5','100/9edcc8'])}
  ${grad('blush','',['0/ff9683/.95','62/ff9983/.7','100/ff9389/0'])}
  ${grad('bib','x1="0" x2=".18" y1="0" y2="1"',['0/fffef9','35/fffee2','80/bff5db','100/75e4ca/.8'],true)}
  ${grad('honey','cx=".32" cy=".24" r=".78"',['0/fff3aa','39/ffce50','82/f58b27','100/d9622b'])}
  ${grad('shine','x1=".32" x2=".65" y1="0" y2="1"',['0/ffffff/.92','100/ffffff/0'],true)}
  ${grad('shadow','',['0/154551/.38','63/185167/.16','100/20485d/0'])}
  </defs>
  <ellipse class="cast" cx="160" cy="241" rx="93" ry="12" fill="${uid('shadow')}"/>
  ${sparkle(38,74,9,1)}${sparkle(59,52,4.5,2)}${sparkle(280,117,7,3)}${sparkle(261,203,6,4)}
  <g class="hover"><g class="jiggle">
  <path d="M160 39C120 39 104 18 84 25C72 29 78 59 72 77C65 95 57 117 61 153C65 203 100 225 160 225C220 225 255 203 259 153C263 117 255 95 248 77C242 59 248 29 236 25C216 18 200 39 160 39Z" fill="${uid('body')}" stroke="#157a89" stroke-opacity=".54" stroke-width="1.5"/>
  <path d="M89 57Q82 27 97 34L123 47ZM231 57Q238 27 223 34L197 47Z" fill="#50bebc" opacity=".58"/>
  <path d="M83 61Q79 24 97 30Q122 41 145 44Q95 47 75 100Z" fill="${uid('shine')}" opacity=".95"/>
  <path d="M83 88C91 56 129 44 173 49Q206 51 222 71C182 57 109 67 83 88" fill="${uid('shine')}" opacity=".77"/>
  <path d="M219 34Q239 24 238 48" fill="none" stroke="#eafffa" stroke-width="4.8" opacity=".72" stroke-linecap="round"/>
  <ellipse cx="106" cy="56" rx="12.5" ry="5.3" fill="white" transform="rotate(-19 106 56)" opacity=".83"/>
  <circle cx="126" cy="51" r="3.3" fill="white" opacity=".83"/>
  <path d="M160 89C129 55 77 71 77 116C77 145 98 155 104 175Q118 209 160 209Q202 209 216 175C222 155 243 145 243 116C243 71 191 55 160 89Z" fill="${uid('bib')}" stroke="white" stroke-width="2" stroke-opacity=".55"/>
  <path d="M130 172q6 9 12 0m12 0q6 9 12 0m12 0q6 9 12 0m-48 13q6 8 12 0m12 0q6 8 12 0" fill="none" stroke="#68c7b8" stroke-width="3.8" opacity=".61" stroke-linecap="round"/>
  <path d="M88 187Q119 223 191 213" stroke="#a2ffce" stroke-width="4.6" fill="none" opacity=".52" stroke-linecap="round"/>
  <g transform="translate(161 63) rotate(-24)"><path d="M2 -9A10 10 0 1 0 10 6A10 10 0 0 1 2 -9" fill="#2e988c" opacity=".4" transform="translate(0 1.5)"/><path d="M2 -9A10 10 0 1 0 10 6A10 10 0 0 1 2 -9" fill="#fff7c8"/><path d="M9 -8L10 -5L13 -4L10 -3L9 0L8 -3L5 -4L8 -5Z" fill="#fff"/></g>
  <g fill="#f4ffff" opacity=".62"><circle cx="244" cy="87" r="2"/><circle cx="240" cy="78" r="3.6"/><circle cx="235" cy="70" r="1.5"/><circle cx="98" cy="185" r="2.3"/><circle cx="103" cy="191" r="1"/></g>
  ${limb(-1)}${limb(1)}
  ${eye(-1)}${eye(1)}
  <path d="M147 144Q160 132 173 144Q160 171 147 144" fill="#617a5d" opacity=".22"/>
  <path d="M149 143Q160 132 171 143Q162 158 160 158Q156 158 149 143" fill="${uid('honey')}" stroke="#d98839" stroke-width="1"/>
  <path d="M154 142Q157 139 161 140" fill="none" stroke="#ffffd6" stroke-linecap="round" stroke-width="2"/>
  ${[130,190].map((x,i)=>`<g transform="translate(${x} 217) rotate(${i?-7:7})">
    <ellipse cy="-1" rx="18" ry="8" fill="#126774" opacity=".38"/>
    <path d="M-15 4Q-16-8 0-8Q16-8 15 4Q13 12 7 9Q0 15-7 9Q-13 11-15 4Z" fill="${uid('honey')}"/>
    <path d="M-6 8v-5M6 8v-5" stroke="#cc702a" stroke-opacity=".66" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="-5" cy="-3" rx="5" ry="2" fill="white" opacity=".6"/></g>`).join('')}
  </g></g></svg>`;
}