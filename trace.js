'use strict';
const openTrace=document.querySelector('#loadTrace');
const slider=document.querySelector('#time');
const clock=document.querySelector('#clock');
const tracks=document.querySelectorAll('.trace g');
const statusText=document.querySelector('#status');
openTrace.onclick=async()=>{
  openTrace.disabled=true;
  statusText.textContent=' Loading…';
  try{
    const response=await fetch('../assets/orientation-trace.csv');
    if(!response.ok) throw Error();
    const rows=(await response.text()).trim().split(/\r?\n/).slice(1);
    if(rows.length!==390) throw Error();
    const samples=new Float64Array(5*rows.length);
    rows.forEach((row,i)=>{
      const values=row.split(',').map(Number);
      if(values.length!==5||!values.every(Number.isFinite)) throw Error();
      samples.set(values,i*5);
    });
    function paint(){
      const n=slider.valueAsNumber;
      clock.textContent=samples[5*n].toFixed(3)+' s';
      slider.setAttribute('aria-valuetext',clock.textContent);
      tracks.forEach((g,i)=>{
        let line='',x,y;
        for(let j=Math.max(0,n-15);j<=n;j++){
          const offset=5*j+1+2*i;
          x=540*samples[offset]; y=300*samples[offset+1];
          line+=x+','+y+' ';
        }
        g.firstElementChild.setAttribute('points',line);
        g.lastElementChild.setAttribute('cx',x);
        g.lastElementChild.setAttribute('cy',y);
      });
    }
    slider.oninput=paint;
    paint();
    document.querySelector('#trace').hidden=false;
    openTrace.hidden=true;
    statusText.textContent='';
    slider.focus();
  }catch{
    openTrace.disabled=false;
    statusText.textContent=' Recording unavailable. Retry or download the CSV below.';
  }
};
