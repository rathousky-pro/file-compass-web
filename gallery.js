const viewer=document.querySelector('.image-dialog');
const filters=document.querySelector('.gallery-filters');
const cards=[...document.querySelectorAll('[data-gallery-group]')];
const more=document.querySelector('.gallery-more'), count=document.querySelector('[data-gallery-count]');
const cs=document.documentElement.lang==='cs';
const highlights=['copy-progress','compression','preview','editor','images','analyzer','sync','duplicates','connections','cloud'];
let group='all', expanded=false, activeLink;
function render(){
 for(const card of cards){
  const featured=highlights.some(id=>card.querySelector('img').src.endsWith('/'+document.documentElement.lang+'-'+id+'.png'));
  card.hidden=group==='all'?!expanded&&!featured:card.dataset.galleryGroup!==group;
 }
 more.hidden=group!=='all';
 more.textContent=expanded?(cs?'Zobrazit výběr':'Show highlights'):(cs?'Zobrazit všechny':'Show all')+' ('+cards.length+')';
 count.textContent=count.dataset.label+': '+cards.filter(c=>!c.hidden).length;
}
filters.hidden=false;
filters.addEventListener('click',e=>{
 const button=e.target.closest('[data-gallery-filter]');
 if(!button)return;
 group=button.dataset.galleryFilter;
 filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 render();
});
more.onclick=()=>{expanded=!expanded;render();if(!expanded)filters.scrollIntoView({block:'center'});};
render();
if(viewer && viewer.showModal){
 const picture=viewer.querySelector('img'),caption=viewer.querySelector('p');
 const links=[...document.querySelectorAll('[data-lightbox]')];
 function show(link){
  activeLink=link;
  picture.src=link.href;
  picture.alt=link.querySelector('img').alt;
  caption.textContent=picture.alt+' · File Compass 0.9.5 beta';
  if(!viewer.open)viewer.showModal();
 }
 function step(n){
  const visible=links.filter(l=>!l.closest('[hidden]'));
  show(visible[(visible.indexOf(activeLink)+n+visible.length)%visible.length]);
 }
 links.forEach(link=>link.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();show(link);
 });
 viewer.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>step(Number(b.dataset.step)));
 viewer.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}};
 viewer.onclick=e=>{const r=viewer.getBoundingClientRect();if(e.target===viewer&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))viewer.close();};
}
