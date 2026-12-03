const motion = document.querySelector('#motion');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
function setPaused(paused) {
  document.body.classList.toggle('motion-paused', paused);
  document.dispatchEvent(new Event('motionchange'));
  motion.setAttribute('aria-pressed', String(paused));
  motion.textContent = paused ? 'Resume motion' : 'Pause motion';
}
setPaused(preference.matches);
motion.addEventListener('click', () => setPaused(motion.getAttribute('aria-pressed') !== 'true'));
preference.addEventListener('change', event => setPaused(event.matches));
for(const [button,dialog] of [['contact-open','contact-dialog'],['privacy-open','privacy-dialog']]){const d=document.getElementById(dialog);document.getElementById(button).addEventListener('click',()=>d.showModal());d.querySelector('.dialog-close').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});}
document.querySelector('#brief-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);const blob=new Blob([`Nervation collaboration inquiry\n\nName: ${f.get('name')}\nOrganization: ${f.get('organization')||'Not specified'}\n\n${f.get('message')}\n\nPrepared locally. This inquiry has not been sent.\n`],{type:'text/plain'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='nervation-collaboration-inquiry.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);document.querySelector('#download-status').textContent='Your brief is downloaded. It has not been sent.';});

const rail = document.querySelector('.page-rail');
const dots = [...rail.querySelectorAll('a')];
const panels = dots.map(dot => document.querySelector(dot.hash));
function readingPosition() {
  const middle = innerHeight / 2;
  return panels.reduce((current, panel, i) =>
    panel.getBoundingClientRect().top <= middle ? i : current, 0);
}
function updateIndex() {
  const index = readingPosition();
  rail.dataset.panel = panels[index].id;
  dots.forEach((dot, i) => {
    if (i === index) dot.setAttribute('aria-current', 'location');
    else dot.removeAttribute('aria-current');
  });
}
let scheduled = false;
function scheduleIndex() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => { scheduled = false; updateIndex(); });
}
addEventListener('scroll', scheduleIndex, {passive:true});
addEventListener('resize', scheduleIndex);
rail.addEventListener('click', () => rail.classList.add('expanded'));
function closeIndex() {
  rail.classList.remove('expanded');
  if (rail.contains(document.activeElement)) document.activeElement.blur();
}
document.addEventListener('pointerdown', event => {
  if (!rail.contains(event.target)) closeIndex();
});
document.addEventListener('focusin', event => {
  if (!rail.contains(event.target)) rail.classList.remove('expanded');
});
let keyboardTarget = null;
function clearTarget() { keyboardTarget = null; }
for (const type of ['wheel','touchstart','pointerdown','scrollend']) {
  document.addEventListener(type,clearTarget,{passive:true});
}
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      document.querySelector('dialog[open]') || event.target.isContentEditable ||
      event.target.closest('input,textarea,select,[role="slider"]')) return;
  if (event.key === 'Escape') { closeIndex(); return; }
  const offsets = {ArrowDown:1, PageDown:1, ArrowUp:-1, PageUp:-1};
  if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    keyboardTarget = event.key === 'Home' ? 0 : panels.length - 1;
    window.scrollTo(0,event.key === 'Home' ? 0 : document.documentElement.scrollHeight);
  } else if (Object.hasOwn(offsets,event.key)) {
    event.preventDefault();
    const next = Math.max(0, Math.min(panels.length-1, (keyboardTarget ?? readingPosition())+offsets[event.key]));
    keyboardTarget = next;
    panels[next].scrollIntoView({block:'start'});
  }
});
updateIndex();
