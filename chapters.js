(()=>{
 const index=document.querySelector('.chapters details'),wide=matchMedia('(min-width:1100px)');
 function layout(){index.open=wide.matches}
 layout();wide.addEventListener('change',layout);
 const links=[...index.querySelectorAll('a[href^="#"]')];
 const entries=links.map(a=>[a,document.getElementById(a.hash.slice(1))]).filter(e=>e[1]);
 const list=index.querySelector('.toc');
 function keepInView(link) {
   if (!index.open) return;
   const box=link.getBoundingClientRect(), panel=list.getBoundingClientRect();
   if (box.top<panel.top || box.bottom>Math.min(panel.bottom,innerHeight))
     list.scrollTop+=box.top-panel.top-80;
 }
 function track(){
   // The last accordions can share one viewport. Prefer the requested
   // section when the end of the page stops it reaching the top.
   const limit=Math.max(78,Math.min(150,innerHeight*.18));
   const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-3;
   let selected=entries[0][0];
   for(const [link,target] of entries){
     const y=target.getBoundingClientRect().top;
     if(y<=limit || (atEnd && y<innerHeight)) selected=link;
     if (link.hash===location.hash && y>=42 && (y<=limit || (atEnd && y<innerHeight))) break;
   }
   if(!selected.hasAttribute('aria-current')){
     links.forEach(a=>a.removeAttribute('aria-current'));
     selected.setAttribute('aria-current','location');
     keepInView(selected);
   }
 }
 index.addEventListener('toggle',()=>{
   if(index.open)keepInView(index.querySelector('[aria-current]')||links[0]);
 });
 addEventListener('hashchange',()=>requestAnimationFrame(track));
 addEventListener('pageshow',track);
 document.addEventListener('click',e=>{
   if(!wide.matches&&(!index.contains(e.target)||e.target.closest('a')))index.open=false;
 });
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&index.open){index.open=false;index.querySelector('summary').focus()}
 });
 addEventListener('scroll',track,{passive:true});addEventListener('resize',track);track();
})();
// Preserve incoming links to the full engineering notes.
(()=>{
 function reveal(hash){
   if(!hash)return;
   const section=document.getElementById(hash.slice(1));
   const fold=section?.querySelector(':scope > .chapter-fold');
   if(fold)fold.open=true;
 }
 reveal(location.hash);
 addEventListener('hashchange',()=>reveal(location.hash));
 document.addEventListener('click',e=>{
   const link=e.target.closest('a[href^="#"]');
   if(link&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)reveal(link.hash);
 });
})();

const reader=document.querySelector('#notebook .reader');
if(reader){
 const sheet=reader.querySelector('.sheet'), photo=sheet.querySelector('img');
 reader.querySelector('.leaves').addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  reader.querySelector('[aria-current=true]').setAttribute('aria-current','false');
  a.setAttribute('aria-current','true');
  sheet.href=photo.src=a.href;
  photo.alt=a.dataset.alt;
  reader.querySelector('small').textContent='Foshan · p. '+a.dataset.page;
  reader.querySelector('h3').textContent=a.dataset.title;
  reader.querySelector('p').textContent=a.dataset.copy;
 });
}

const board=document.querySelector('.aim-board');
if(board){
 const showBoard=()=>board.querySelectorAll('template').forEach(t=>t.replaceWith(t.content));
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){
    showBoard();
    observer.disconnect();
   }
  },{rootMargin:'400px 0px'});
  observer.observe(board);
 }else showBoard();
}
