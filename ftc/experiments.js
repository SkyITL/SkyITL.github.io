(()=>{
 const size=document.querySelector('#size');
 function intake(){
   const r=34+size.value*.18, gap=84, deflect=Math.max(0,2*r-gap);
   document.querySelector('#cutaway').innerHTML=`
   <defs><radialGradient id="shell" cx=".32" cy=".23" r=".77"><stop stop-color="#dcefff"/><stop offset=".48" stop-color="#71b5ff"/><stop offset="1" stop-color="#1742b5"/></radialGradient>
   <linearGradient id="rail" x2="0" y2="1"><stop stop-color="#b3bdd3"/><stop offset="1" stop-color="#39475d"/></linearGradient></defs>`+
   [0,1].map(i=>{
     const jam=!i&&deflect>0, x=jam?132-Math.sqrt((r+30)**2-(114-r)**2):132;
     const bottom=164+i*deflect;
     return `<g transform="translate(${i*270},0)">
       <text x="132" y="18" text-anchor="middle" fill="#fff" font-size="21" font-weight="600">${i?'Rubber bands':'Rigid floor'}</text>
       <path d="M24 164H240" stroke="#8492ab" stroke-dasharray="5 5"/>
       <circle cx="132" cy="50" r="30" fill="url(#rail)" stroke="#e5ecff"/>
       <circle cx="132" cy="50" r="23" fill="#202635" stroke="#7284aa" stroke-width="6" stroke-dasharray="5 4"/>
       <circle cx="132" cy="50" r="8" fill="url(#rail)"/>
       <circle cx="${x}" cy="${bottom-r}" r="${r}" fill="url(#shell)"/>
       <path d="M${x-r*.78} ${bottom-r*1.48}q${r*.67} ${r*.54} ${r*1.55} 0" stroke="#174bbd" stroke-width="2" fill="none" opacity=".5"/>
       ${i?[6,3,0].map(y=>`<path d="M24 ${164+y} Q95 ${bottom+y} 132 ${bottom+y} T240 ${164+y}" stroke="${y?'#ba7930':'#ffd481'}" fill="none" stroke-width="3"/>`).join(''):'<rect x="24" y="164" width="216" height="11" rx="3" fill="url(#rail)"/>'}
       <circle cx="24" cy="166" r="6" fill="#dae2fb"/><circle cx="240" cy="166" r="6" fill="#dae2fb"/>
       <text x="132" y="224" text-anchor="middle" font-size="21" fill="${jam?'#ffb372':'#8be3c8'}">${jam?'Blocked':i&&deflect?'Floor gives':'Clear'}</text></g>`;
   }).join('');
   document.querySelector('#fit').textContent=size.value<45?'Smaller':'Larger';
   document.querySelector('#clearance').textContent=deflect?'The larger ball wedges against the rigid floor. The bands stretch down so it can pass.':'The ball fits through both gaps. Neither floor needs to move.';
 }
 size.oninput=intake;intake();
})();
(()=>{
 const form=document.querySelector('#bounds'),get=k=>form.elements.namedItem(k);
 const fields=[
 ['speed2','Chassis speed',0,55,1,40,'in/s'],['width','Usable opening',10,40,1,20,'in'],
 ['bias','Intended offset',-20,20,.1,0,'in'],
 ['position','Position ±',0,6,.1,1,'in'],['speedError','Chassis speed ±',0,8,.5,2,'in/s'],
 ['launch','Launch speed ±',0,12,.5,3,'in/s'],['flight','Flight time ±',0,80,1,10,'ms'],
 ['loop','Loop interval',0,90,.1,18.4,'ms'],['signal','Extra signal delay',0,25,1,2,'ms'],
 ['release','Feed to release',0,140,1,40,'ms'],['stop','Time to stop',30,400,5,150,'ms']];
 const groups=['Shot','','','Error bounds','','','','Timing','','',''];
 const ranges=form.querySelector('#ranges');
 ranges.innerHTML=fields.map(([key,name,min,max,step,value,unit],i)=>
   (i===3||i===7?'<details><summary>'+groups[i]+'</summary>':'')+
   `<div class="knob"><label for="u-${key}">${name}<output for="u-${key}"></output></label><input id="u-${key}" name="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></div>`+
   (key==='loop'?'<div class="presets"><button type="button" data-ms="18.4">Median</button><button type="button" data-ms="31.1">95th percentile</button></div>':'')+
   (i===6||i===10?'</details>':'')).join('');
 const signed=n=>(n>=.05?'+':'')+(Math.abs(n)<.05?0:n).toFixed(1);
 function update(){
  const num=k=>+get(k).value;
  const axial=get('axis').value==='back',sign=get('axis').value==='1'?1:-1;
  const T=.5,R=axial?60:0,v=sign*num('speed2'),w=num('width')/2;
  const h=(num('loop')+num('signal')+num('release'))/1000;
  const stop=num('stop')/1000,q=Math.min(stop,h),D=v*q/stop,L=D*(h-q/2);
  get('bias').min=-w;get('bias').max=w;
  function limits(b){
    const rows=[];
    for(const brake of [true,false]){
     const cases=[];
     for(const e of [-1,1])for(const f of [-1,1])for(const g of [-1,1])for(const j of [-1,1]){
       const s=f*num('speedError'),t=T+j*num('flight')/1000;
       const x=e*num('position')+s*h-(brake?L:0);
       const speed=v+s-(brake?D:0);
       const u=(R+b)/T-v+g*num('launch');
       const y=x+(speed+u)*t-R;
       cases.push({x,speed,u,t,y});
     }
     cases.sort((a,b)=>a.y-b.y);
     rows.push([cases[0],cases.at(-1)]);
    }
    const lo=Math.min(...rows.map(r=>r[0].y)),hi=Math.max(...rows.map(r=>r[1].y));
    return {rows,lo,hi,margin:w-Math.max(-lo,hi)};
  }
  let b=0;
  if(get('rule').value==='auto'){
    let a=-w,z=w;
    for(let i=0;i<30;i++){
     const mid=(a+z)/2,{lo,hi}=limits(mid);
     if(lo+hi>0)z=mid;else a=mid;
    }
    b=(a+z)/2;
  }else if(get('rule').value==='manual')b=num('bias');
  get('bias').parentNode.hidden=get('rule').value!=='manual';
  fields.forEach(([k,,,,,,unit])=>get(k).previousElementSibling.querySelector('output').textContent=num(k)+' '+unit);
  const {rows,lo,hi,margin}=limits(b);
  form.querySelector('#timeline').innerHTML='<b>Sample to release · '+(1000*h).toFixed(1)+' ms</b><div class="strip">'+['loop','signal','release'].map(k=>'<i style="width:'+num(k)/.255+'%"></i>').join('')+'</div><div class="stages2"><span>Loop '+num('loop')+'</span><span>Signal '+num('signal')+'</span><span>Feed '+num('release')+'</span></div>';
  form.querySelector('#loss').textContent='During braking the robot loses '+Math.abs(D).toFixed(1)+' in/s by release. That shifts the starting point by '+Math.abs(L).toFixed(1)+' in and the half-second flight by another '+Math.abs(D*T).toFixed(1)+' in '+(axial?'long':sign>0?'left':'right')+'.';
  const ghosts=[rows[0][sign>0?0:1],rows[1][sign>0?1:0]];
  const scale=149/Math.max(16,w,Math.abs(lo),Math.abs(hi),...ghosts.map(g=>Math.abs(g.x)+4));
  const X=x=>180+x*scale;
  const colors=['#ffad64','#6ccaff'];
  const [left,right]=axial?['Short','Long']:['Left','Right'];
  form.querySelector('#envelope').innerHTML=`
    <defs><pattern id="fieldGrid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#52607b"/></pattern></defs>
    <rect y="46" width="360" height="218" fill="url(#fieldGrid)" opacity=".55"/>
    <g fill="#c2cbde" font-size="13" text-anchor="middle"><text x="26" y="20">${left}</text><text x="180" y="20">Goal · ±${w} in</text><text x="334" y="20">${right}</text></g>
    <path d="M180 34V260" stroke="#99acc9" stroke-dasharray="4 6"/>
    <rect x="${X(-w)}" y="36" width="${2*w*scale}" height="28" rx="5" fill="#235748" stroke="#77d2ac"/>
    <path d="M${X(lo)} 79H${X(hi)}" stroke="${margin<0?'#f79e8d':'#67d6b3'}" stroke-width="4" stroke-linecap="round"/>
    <path d="M${X(ghosts[0].x)} 243 L${X(ghosts[0].y)} 50 H${X(ghosts[1].y)} L${X(ghosts[1].x)} 243Z" fill="#abcfff" opacity=".11"/>
    <path d="M180 243L${X(b)} 50" stroke="white" stroke-dasharray="4 5"/>
    ${ghosts.map(({x,y,speed},i)=>{
     const a=X(x),z=X(y),c=colors[i],tip=a+speed*1.15;
     return `<g stroke="${c}" stroke-width="2" fill="${c}">
       <path d="M${a} 243L${z} 50" opacity=".88" ${i?'':'stroke-dasharray="7 3"'}/>
       <rect x="${a-17}" y="227" width="34" height="32" rx="6" fill-opacity=".22"/>
       <circle cx="${a}" cy="243" r="6" fill-opacity=".6"/>
       <circle cx="${z}" cy="50" r="${i?5:8}" fill-opacity=".7"/>
       <path d="M${z} 59V81" stroke-width="1"/>
       <g transform="translate(${a},${271+12*i})"><path d="M0 0h${tip-a}"/>${Math.abs(speed)>2?`<path transform="translate(${tip-a},0) scale(${Math.sign(speed)},1)" d="M0 0l-5 -3v6Z"/>`:'<circle r="2"/>'}</g></g>`;
    }).join('')}
    <path d="M${X(b)} 42l8 8-8 8-8-8Z" stroke="white" stroke-width="2" fill="#142037"/>
    <text x="180" y="309" text-anchor="middle" font-size="13" fill="#c2cbde">Chassis speed at release · in/s</text>`;
  const edge=margin>=-1e-8?'to spare':'past the edge';
  form.querySelector('#verdict').innerHTML=`<b>${Math.abs(margin).toFixed(1)} in ${edge}</b>Target ${signed(b)} in · Landing ${signed(lo)} to ${signed(hi)} in`;
  const row=(label,fn)=>'<tr><th>'+label+'</th>'+ghosts.map(g=>'<td>'+fn(g)+'</td>').join('')+'</tr>';
  form.querySelector('#cases').innerHTML=`<table><caption>Two outer cases · sample age ${(h*1000).toFixed(1)} ms</caption><thead><tr><th>At release</th><th>Braking</th><th>Steady</th></tr></thead><tbody>`+
   row('Position error (in)',g=>signed(g.x))+row('Chassis (in/s)',g=>signed(g.speed))+row('Launch relative to robot (in/s)',g=>signed(g.u))+row('Flight (ms)',g=>Math.round(g.t*1000))+row('Landing error (in)',g=>signed(g.y))+'</tbody></table>';
 }
 if(matchMedia('(min-width:761px)').matches)ranges.querySelector('details').open=true;
 form.addEventListener('input',update);
 form.addEventListener('reset',()=>requestAnimationFrame(update));
 form.querySelectorAll('[data-ms]').forEach(btn=>btn.onclick=()=>{get('loop').value=btn.dataset.ms;update()});
 update();
})();
