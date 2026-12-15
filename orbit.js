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
}

function enableSectionRoutes() {
 const prefix = document.documentElement.lang === 'en' ? '/' : '/' + document.documentElement.lang + '/';
 const links = [...document.querySelectorAll('header nav a')];
 const ids = {scholarship:'publications', literature:'literatura-foiro', curriculum:'cv'};
 const sections = new Map(links.map(link => {
  const slug = new URL(link.href).pathname.split('/').filter(Boolean).pop();
  return [slug, document.getElementById(ids[slug] || slug)];
 }));
 if (![...sections.values()].every(Boolean)) return; // Privacy is its own document.
 const path = slug => prefix + (slug ? slug + '/' : '');
 const languageLinks = [...document.querySelectorAll('.languages a')];
 let active, pinned = false, frame;
 function select(slug, method) {
  if (location.pathname !== path(slug) || location.hash) {
   history[method](null, '', path(slug) + location.search);
  }
  active = slug;
  for (const link of languageLinks) {
   const lang = link.hreflang;
   link.href = (lang === 'en' ? '/' : '/' + lang + '/') + (slug ? slug + '/' : '');
  }
 }
 // Keep an explicit destination through layout shifts and long smooth scrolls.
 // The next user scroll gesture hands URL tracking back to the viewport.
 const resumeTracking = () => { pinned = false; };
 window.addEventListener('wheel', resumeTracking, {passive:true});
 window.addEventListener('touchmove', resumeTracking, {passive:true});
 window.addEventListener('pointerdown', event => {
  if (event.button === 1 || event.clientX >= document.documentElement.clientWidth - 1) resumeTracking();
 });
 window.addEventListener('keydown', event => {
  if (['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key)) resumeTracking();
 });
 function go(slug, method, behavior) {
  select(slug, method);
  pinned = true;
  if (slug) sections.get(slug).scrollIntoView({behavior, block:'start'});
  else window.scrollTo({top:0, behavior});
 }
 function restore() {
  const legacyTarget = document.getElementById(location.hash.slice(1));
  const old = [...sections].find(([, el]) => '#' + el.id === location.hash);
  const slug = old?.[0] || location.pathname.slice(prefix.length).replace(/\/$/, '');
  go(sections.has(slug) ? slug : '', 'replaceState', 'instant');
  if (legacyTarget && !old) legacyTarget.scrollIntoView({behavior:'instant'});
 }
 document.addEventListener('click', event => {
  const a = event.target.closest('header nav a, header .brand');
  if (!a || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const slug = a.classList.contains('brand') ? '' : new URL(a.href).pathname.split('/').filter(Boolean).pop();
  go(slug, 'pushState', matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth');
 });
 history.scrollRestoration = 'manual';
 window.addEventListener('popstate', restore);
 window.addEventListener('hashchange', restore);
 function track() {
  frame = 0;
  if (pinned) return;
  const edge = siteHeader.offsetHeight + 36;
  let current = '', lastTop = -Infinity;
  for (const [slug, el] of sections) {
   const top = el.getBoundingClientRect().top;
   if (top > edge) continue;
   // The two editorial links share a row. Retain an explicit literature selection.
   if (Math.abs(top - lastTop) > 1 || active === slug) current = slug;
   lastTop = top;
  }
  if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = 'contact';
  if (current !== active) select(current, 'replaceState');
 }
 window.addEventListener('scroll', () => {
  if (!pinned && !frame) frame = requestAnimationFrame(track);
 }, {passive:true});
 // Later scripts size the portrait and build the globe before positioning deep links.
 if (document.readyState === 'complete') restore();
 else window.addEventListener('load', restore, {once:true});
}
enableSectionRoutes();
