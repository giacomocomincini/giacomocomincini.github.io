// Refresh public scholarly records on each visit. Keep the embedded snapshot if ORCID is unavailable.
async function refreshWorks() {
  const section=document.querySelector('.citations');
  if(!section)return;
  const response = await fetch('https://pub.orcid.org/v3.0/0009-0000-9523-2485/works', {headers:{Accept:'application/json'}});
  if (!response.ok) return;
  const data = await response.json();
  const types = new Set(['journal-article','book','book-chapter','edited-book','conference-paper','conference-output','book-review','dissertation-thesis']);
  const cards = [];
  for (const group of data.group) {
    const work = group['work-summary'].find(w => types.has(w.type) && w['publication-date']?.year?.value);
    if (!work) continue;
    const date = work['publication-date'];
    const published = [date.year.value,date.month?.value || '01',date.day?.value || '01'].join('-');
    if (published > new Date().toISOString().slice(0,10)) continue;
    const card = document.createElement('article');
    card.dataset.orcid=work['put-code'];
    const year = document.createElement('time');
    year.textContent = date.year.value;
    const details = document.createElement('div');
    const title = document.createElement('a');
    const url = work.url?.value;
    title.href = /^https?:[/][/]/i.test(url) ? url : 'https://orcid.org/0009-0000-9523-2485';
    title.textContent = work.title.title.value.replaceAll('·','–');
    const journal = document.createElement('p');
    journal.textContent = work['journal-title']?.value || '';
    details.append(title,journal);
    card.append(year,details);
    card.dataset.published = published;
    cards.push(card);
  }
  cards.sort((a, b) => b.dataset.published.localeCompare(a.dataset.published));
  if(section.dataset.curated==='true'){
    const known=new Set([...(section.dataset.known||'').split(','),...[...section.querySelectorAll('[data-orcid]')].map(el=>el.dataset.orcid)]);
    section.append(...cards.filter(el=>!known.has(el.dataset.orcid)).slice(0,Math.max(0,5-section.children.length)));
  }else section.replaceChildren(...cards.slice(0,5));
}
refreshWorks().catch(() => {});
