(()=>{
 const root=document.querySelector('.stop-demo');
 const slider=root.querySelector('input');
 const buttons=root.querySelectorAll('button');
 const lanes=root.querySelectorAll('.lane');
 let stopped=true;
 function draw(){
   const speed=Number(slider.value),travel=speed*.5;
   const bias=Math.max(-10,Math.min(10,travel/2));
   const direction=speed<0?'left':'right';
   root.classList.toggle('moving',!stopped);
   buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===Number(stopped))));
   root.querySelector('output').textContent=speed?Math.abs(speed)+' in/s '+direction:'At rest';
   const margins=[];
   lanes.forEach((lane,i)=>{
     const goal=i*bias,end=goal-travel;
     const steadyX=130+goal*5,brakeX=130+end*5;
     lane.querySelector('.rolling').setAttribute('cx',steadyX);
     lane.querySelector('.stopped').setAttribute('cx',brakeX);
     lane.querySelector('.cruise').setAttribute('d','M130 168L'+steadyX+' 30');
     lane.querySelector('.halt').setAttribute('d','M130 168L'+brakeX+' 30');
     lane.querySelector('.barrel').setAttribute('transform','rotate('+Math.atan2(end*5,138)*180/Math.PI+')');
     const margin=10-Math.abs(stopped?end:goal);
     margins.push(margin);
     const result=lane.querySelector('strong');
     result.textContent=margin===0?'On the edge':Math.abs(margin)+' in '+(margin>0?'inside':'outside');
     result.classList.toggle('miss',margin<0);
   });
   let note='At rest, both algorithms aim for the center.';
   if(speed){
     note=stopped?'Braking takes away '+Math.abs(travel)+' inches of travel. ':'At steady speed, the ball travels '+Math.abs(travel)+' inches '+direction+' with the robot. ';
     note+='I shift the target '+Math.abs(bias)+' inches '+direction+'. ';
     note+=!stopped?'That leaves more room on the opposite side.':margins[1]<0?'Even the full opening is too narrow for both shots.':margins[1]===0?'Both landings touch the edges.':'Both outcomes now fit inside the opening.';
   }
   root.querySelector('#stop-copy').textContent=note;
 }
 buttons.forEach((button,i)=>button.onclick=()=>{stopped=Boolean(i);draw()});
 slider.oninput=draw;
 draw();
})();
