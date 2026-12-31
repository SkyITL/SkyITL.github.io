(()=>{
 const group=document.querySelector('.takes'), buttons=[...group.querySelectorAll('button')];
 function show(active){
  buttons.forEach(button=>{
   const selected=button===active, take=document.getElementById(button.getAttribute('aria-controls'));
   if(!selected)take.querySelector('video').pause();
   take.hidden=!selected;
   button.setAttribute('aria-pressed',String(selected));
  });
 }
 for(const button of buttons)button.addEventListener('click',()=>show(button));
 show(buttons[0]);
 group.hidden=false;
})();
for(const preview of document.querySelectorAll('.take .preview')){
 const video=preview.nextElementSibling;
 video.hidden=true;
 preview.hidden=false;
 preview.onclick=()=>{
  preview.hidden=true;
  video.hidden=false;
  video.focus({preventScroll:true});
  video.play().catch(()=>{ /* Native controls remain available. */ });
 };
}
(()=>{
 // Reuse each lazy-loaded original for the corresponding English message art.
 for(const panel of document.querySelectorAll('.exchange')){
  const img=panel.querySelector('img');
  const ready=()=>panel.classList.add('loaded');
  if(img.complete && img.naturalWidth)ready();
  else img.addEventListener('load',ready,{once:true});
 }
 const links=[...document.querySelectorAll('.qq-links a')];
 function select(view){
  for(const link of links){
   const current=link===view;
   link.setAttribute('aria-current',String(current));
   document.getElementById(link.getAttribute('aria-controls')).hidden=!current;
  }
 }
 function fromHash(){
  const match=links.find(link=>link.hash===location.hash);
  select(match||links[0]);
 }
 links.forEach(link=>link.onclick=e=>{
  if(e.metaKey||e.shiftKey||e.ctrlKey||e.altKey)return;
  e.preventDefault();
  select(link);
  history.replaceState(history.state,'',link.hash);
 });
 fromHash();
 addEventListener('hashchange',()=>{
  fromHash();
  // An incoming fragment may point to a previously hidden panel.
  if(links.some(link=>link.hash===location.hash)){
   document.getElementById(location.hash.slice(1)).scrollIntoView();
  }
 });
})();
