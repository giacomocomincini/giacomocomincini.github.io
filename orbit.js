const responsiveMotion = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
for (const panel of document.querySelectorAll('[data-orbit]')) {
  panel.addEventListener('pointermove', event => {
    if (!responsiveMotion.matches) return;
    panel.classList.add("tracking");
    const bounds = panel.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const travel = panel.dataset.orbit === 'about' ? Math.max(0, bounds.width * .96 - 205) : 96;
    const offset = panel.dataset.orbit === 'about' ? x * travel : (x - .5) * travel;
    panel.style.setProperty('--ox', offset + 'px');
    panel.style.setProperty('--oy', ((event.clientY - bounds.top) / bounds.height - .5) * 56 + 'px');
  });
  function settle(){
    panel.classList.remove('tracking');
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
