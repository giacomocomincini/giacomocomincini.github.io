const responsiveMotion = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
for (const panel of document.querySelectorAll('[data-orbit], #about.glass-panel, #affiliations.glass-panel')) {
  panel.addEventListener('pointermove', event => {
    if (!responsiveMotion.matches || (event.pointerType === 'touch' && panel.classList.contains('glass-panel'))) return;
    panel.classList.add("tracking");
    const bounds = panel.getBoundingClientRect();
    if(panel.classList.contains('hero-main'))panel.parentElement.style.setProperty('--dx',((event.clientX-bounds.left)/bounds.width-.5)*Number(panel.dataset.travel||90)+'px');
    panel.style.setProperty('--ox', ((event.clientX - bounds.left) / bounds.width - .5) * Number(panel.dataset.travel || 96) + 'px');
    panel.style.setProperty('--oy', ((event.clientY - bounds.top) / bounds.height - .5) * 56 + 'px');
  });
  function settle(){
    panel.classList.remove('tracking');if(panel.classList.contains('hero-main'))panel.parentElement.style.removeProperty('--dx');
    panel.style.removeProperty('--ox');
    panel.style.removeProperty('--oy');
  }
  panel.addEventListener('pointerleave',settle);
  document.documentElement.addEventListener('pointerleave',settle);
  window.addEventListener('blur',settle);
}
for (const grid of document.querySelectorAll('.tiles-grid')) {
  grid.addEventListener('pointermove', event => {
    const card = event.target.closest('a');
    if (!card || !responsiveMotion.matches) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--light-x', (event.clientX - box.left) + 'px');
    card.style.setProperty('--light-y', (event.clientY - box.top) + 'px');
  });
}
document.addEventListener('pointermove',event=>{
 const feature=event.target.closest('[data-model=b] .citations article:first-child');
 if(!feature||!responsiveMotion.matches)return;
 const rect=feature.getBoundingClientRect();
 feature.style.setProperty('--gx',(event.clientX-rect.left)/rect.width*100+'%');
 feature.style.setProperty('--gy',(event.clientY-rect.top)/rect.height*100+'%');
});
document.addEventListener('pointerout',event=>{
 const feature=event.target.closest?.('[data-model=b] .citations article:first-child');
 if(feature&&!feature.contains(event.relatedTarget)){
  feature.style.removeProperty('--gx');
  feature.style.removeProperty('--gy');
 }
});

for(const section of document.querySelectorAll('.lf-list')){
 const count=Number(section.dataset.limit||3);
 [...section.children].forEach((item,i)=>item.hidden=i>=count);
}

const siteHeader=document.querySelector('body>header');
if(siteHeader){
 const updateOffset=()=>document.documentElement.style.setProperty('--header-offset',Math.ceil(siteHeader.getBoundingClientRect().height+8)+'px');
 updateOffset();new ResizeObserver(updateOffset).observe(siteHeader);
 const anchors=[...document.querySelectorAll('main [id]')].filter(el=>el.offsetWidth&&el.offsetHeight);
 document.querySelector('.languages')?.addEventListener('click',event=>{
  const link=event.target.closest('a');if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const edge=siteHeader.offsetHeight+36;
  const current=anchors.filter(el=>el.getBoundingClientRect().top<=edge&&el.getBoundingClientRect().bottom>edge).at(-1);
  const url=new URL(link.href);url.hash=current?.id||'';link.href=url.href;
 });
}
