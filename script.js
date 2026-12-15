const projectsData = [
    {
      id: 'project-1',
      index: 'PROJECT 01 / 03',
      context: 'WURP · BERLIN TECH STARTUP (3 MONTHS)',
      title: 'B2B Market Research & Marketing Strategy',
      paragraphs: [
        'During my three-month experience at WURP, a Berlin-based tech startup, I contributed to market research and the development of its B2B marketing strategy.',
        'Coming from a background with more familiarity with B2C marketing, I initially found the B2B environment challenging. I had to understand a different market structure, customer needs and decision-making processes.',
        'To approach this, I explored different information sources, examined the market and researched potential customer groups. Through this process, I gradually developed a clearer understanding of the challenges and opportunities facing the business.',
        'I then used these insights to contribute ideas to the marketing strategy, connecting research with creative approaches to communication.'
      ],
      analytical: 'Mapped B2B market structures, customer needs and multi-step decision-making dynamics across information sources.',
      creative: 'Translated research insights into fresh marketing strategy and communication ideas.'
    },
    {
      id: 'project-2',
      index: 'PROJECT 02 / 03',
      context: 'MARKETING RESEARCH · POSITIONING & AUDIENCE',
      title: 'Competitor & Target Audience Research',
      paragraphs: [
        'As part of my marketing research work, I examined competitors to better understand their positioning, communication approaches and differences in the market.',
        'I also explored potential target audiences and their needs, looking beyond general assumptions to identify which groups could benefit most from the company\'s offering.',
        'This process taught me to look at a business from different perspectives and understand how research can support more informed marketing decisions.'
      ],
      analytical: 'Compared competitor positioning, messaging differences and audience needs beyond surface assumptions.',
      creative: 'Reframed the business from multiple audience viewpoints to guide clearer communication decisions.'
    },
    {
      id: 'project-3',
      index: 'PROJECT 03 / 03',
      context: 'STARTUP ECOSYSTEM · ASIABERLIN SUMMIT 2026',
      title: 'Startup Events & Communication',
      paragraphs: [
        'During my time at WURP, I attended several startup-related events, including founder gatherings, pitch events and the AsiaBerlin Summit 2026.',
        'My role involved introducing the startup\'s idea to potential audiences and engaging in conversations with people who might benefit from its solution. At the same time, these events gave me the opportunity to learn from founders and entrepreneurs with different backgrounds and perspectives.',
        'I became more comfortable approaching people, communicating ideas and adapting to different conversations. Beyond improving my communication skills, these experiences helped me better understand the challenges, ideas and opportunities within the startup ecosystem.'
      ],
      analytical: 'Observed founder challenges, ecosystem dynamics and audience reactions across diverse startup settings.',
      creative: 'Adapted how the startup\'s idea was introduced in live conversations with varied backgrounds.'
    }
  ];
const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');


const menu = $('#links');
const dialog = $('#case');
$('#menu').onclick=()=>menu.showModal();
async function closeMenu(){
  await transition(menu,true)?.finished;
  menu.close();
}
$('#close').onclick=closeMenu;
menu.oncancel=e=>{e.preventDefault(); closeMenu()};
menu.onclick=async e=>{
  const link=e.target.closest('nav a');
  if(!link)return;
  e.preventDefault();
  await closeMenu();
  location.hash=link.hash;
  const section=$(link.hash);
  section.tabIndex=-1;
  section.focus({preventScroll:true});
  section.scrollIntoView();
};

const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit'});
function tick(){ $('#berlin').textContent=clock.format(new Date()); }
tick();
setInterval(tick,15000);
const hero=$('#home');
const knot=$('#knot');
let turns=0;
knot.onclick=()=>knot.style.setProperty('--spin', (++turns*120)+'deg');
hero.onpointermove=e=>{
  if(reduced.matches || e.pointerType!=='mouse')return;
  knot.style.setProperty('--x',(e.clientX/innerWidth-.5)*46+'px');
  knot.style.setProperty('--y',(e.clientY/innerHeight-.5)*34+'px');
};
hero.onpointerleave=()=>{knot.style.removeProperty('--x');knot.style.removeProperty('--y')};
const covers = [
  ['puzzle.jpg', 'Your Idea and Our Marketing Strategy fit together. We Just Fit!'],
  ['chess.jpg', 'Orange queen facing a distant black king on a chessboard'],

].map(([file, alt]) => `<img class="cover" src="assets/${file}" alt="${alt}">`);
// The top photograph ends immediately above the first divider.
covers.push(`<svg class="cover summit" viewBox="0 0 1254 566" overflow="hidden" role="img"
  aria-label="Three attendees at the AsiaBerlin Summit exhibition booth">
  <image href="assets/events/summit-color.jpg" width="1254" height="1254"/>
</svg>`);
const labels=['Market strategy','Audience research','Startup events'];
projectsData.forEach((project,i)=>{
  const panel=document.createElement('div');
  panel.className='panel theme'+i;
  panel.id='work-'+(i+1);
  panel.innerHTML=`<button class="open" aria-label="View ${project.title}">
    <span class="caption"><small>0${i+1} / 03 &nbsp; · &nbsp; ${labels[i]}</small>
    <strong>${project.title}</strong><span class="desc">${project.creative}</span>
    <span class="cta">View case study <b>↗</b></span></span>
    <span class="print">${covers[i]}</span></button>
    <div class="controls"><button aria-label="Previous project preview">←</button><button aria-label="Next project preview">→</button></div>`;
  $('#stack').append(panel);
  const open=panel.querySelector('.open');
  open.onpointermove=e=>{
    if(e.pointerType!=='mouse'||reduced.matches)return;
    const rect=open.getBoundingClientRect();
    open.style.setProperty('--px',((e.clientX-rect.left)/rect.width-.5)*-20+'px');
    open.style.setProperty('--py',((e.clientY-rect.top)/rect.height-.5)*-20+'px');
  };
  open.onclick=()=>{
    history.pushState({caseView:true},'', '#'+project.id);
    showCase();
  };
  function jump(direction){
    const target=$('#work-'+((i+direction+3)%3+1));
    target.scrollIntoView();
    target.querySelector('.open').focus({preventScroll:true});
  }
  panel.querySelectorAll('.controls button').forEach((btn,j)=>btn.onclick=()=>jump(j?1:-1));
  panel.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(e.key==='ArrowLeft'?-1:1)}
  };
  let start;
  open.ontouchstart=e=>start=e.touches[0];
  open.ontouchend=e=>{
    const end=e.changedTouches[0], dx=end.clientX-start.clientX;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.5){
      e.preventDefault();jump(dx<0?1:-1);
    }
  };
});
let active = 0;
function transition(element,reverse=false){
  if(reduced.matches) return;
  const frames = [{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}];
  return element.animate(reverse ? frames.reverse() : frames,{
    duration:parseFloat(getComputedStyle(element).getPropertyValue('--move')),
    easing:'cubic-bezier(.2,.8,.2,1)'
  });
}
async function showCase(){
  const i = projectsData.findIndex(p=>'#'+p.id===location.hash);
  if(i<0){
    if(dialog.open){
      await transition(dialog,true)?.finished;
      if(!projectsData.some(p=>'#'+p.id===location.hash)) dialog.close();
    }
    return;
  }
  active=i;
  $('#caseNumber').textContent = '0'+(i+1)+' / 0'+covers.length;
  dialog.className='theme'+i;
  const p=projectsData[i];
  $('#case article').innerHTML = `<div><small>${p.context}</small><h2 id="caseTitle">${p.title}</h2></div>
    <figure>${covers[i]}
      <figcaption><button id="enlarge" aria-expanded="false">Enlarge</button></figcaption>
    </figure><div class="story">${p.paragraphs.map(text=>'<p>'+text+'</p>').join('')}
    <h3>Analytical thinking</h3><p>${p.analytical}</p><h3>Creative problem-solving</h3><p>${p.creative}</p><button class="cta" id="readNext">Next case study <b>→</b></button></div>`;
  $('#readNext').onclick=()=>stepCase(1);
  $('#enlarge').onclick = event=>{
    const large = $('article figure').classList.toggle('large');
    event.currentTarget.setAttribute('aria-expanded',large);
    event.currentTarget.textContent = large ? 'Reduce' : 'Enlarge';
    $('article figure').scrollIntoView({block:'center'});
  };
  if(dialog.open){
    transition($('#case article'));
    if(!dialog.contains(document.activeElement))$('#back').focus();
  }
  else { dialog.showModal(); transition(dialog); }
  dialog.scrollTop=0;
}
function stepCase(direction){
  const next=projectsData[(active+direction+projectsData.length)%projectsData.length];
  history.replaceState(history.state,'','#'+next.id);
  showCase();
};
$('#next').onclick=()=>stepCase(1);
$('#previous').onclick=()=>stepCase(-1);
$('#back').onclick=()=>{
  if(history.state?.caseView) history.back();
  else {
    history.replaceState(null,'','#projects');
    showCase();
    $('#projects').scrollIntoView();
  }
};
dialog.oncancel=e=>{e.preventDefault();$('#back').click()};
addEventListener('hashchange',showCase);
showCase();

const copy=$('#copy');
copy.onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('#email').textContent);
    copy.textContent='Copied!';
  }catch{
    getSelection().selectAllChildren($('#email'));
    copy.textContent='Copy manually from the selected address';
  }
  setTimeout(()=>copy.textContent='Copy email',3500);
};

dialog.onkeydown=e=>{
  if(e.altKey||e.metaKey)return;
  if(e.key==='Escape'){
    e.preventDefault();
    $('#back').click();
    return;
  }
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')stepCase(e.key==='ArrowLeft'?-1:1);
};
document.querySelectorAll('details').forEach((item,i)=>{
  const summary=item.querySelector('summary');
  summary.dataset.index=i<2?String(2026-i):'0'+(i-1);
  summary.onclick=async e=>{
    if(reduced.matches)return;
    e.preventDefault();
    if(item.getAnimations().length)return;
    const wasOpen=item.open;
    item.open=true;
    const frames=[{height:(summary.offsetHeight+parseFloat(getComputedStyle(item).paddingTop)+parseFloat(getComputedStyle(item).paddingBottom)+2)+'px'},{height:item.offsetHeight+'px'}];
    await item.animate(wasOpen?frames.reverse():frames,{duration:360,easing:'cubic-bezier(.22,.7,.25,1)'}).finished;
    item.open=!wasOpen;
  };
});
const words=$('.quote');
for(const node of [...words.childNodes]){
  if(node.nodeType!==3)continue;
  const fragment=document.createDocumentFragment();
  for(const token of node.textContent.split(/(\s+)/)){
    if(!token.trim()){fragment.append(token);continue}
    const word=document.createElement('span');
    word.textContent=token;
    fragment.append(word);
  }
  node.replaceWith(fragment);
}
const sections=[...document.querySelectorAll('main section')];
const clamp=v=>Math.min(1,Math.max(0,v));
const panels=[...document.querySelectorAll('.panel')];
function sync(){
  const height=innerHeight;
  const current=sections.filter(s=>s.getBoundingClientRect().top<=height*.33).pop()||hero;
  const label=current===hero?'Home':current.querySelector('h2').firstChild.textContent.trim();
  if($('#where').textContent!==label) $('#where').textContent=label;
  $('header').classList.toggle('compact',scrollY>70);
  $('header').classList.toggle('light',current.id==='contact'||current.id==='skills');
  $('#progress').style.transform='scaleX('+clamp(scrollY/(document.documentElement.scrollHeight-height))+')';
  for(const a of menu.querySelectorAll('nav a')){
    if(a.hash==='#'+current.id)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  if(reduced.matches)return;
  hero.style.setProperty('--exit',clamp(scrollY/hero.offsetHeight));
  const read=clamp((height*.94-words.getBoundingClientRect().top)/(height*.56));
  [...words.children].forEach((word,i)=>word.style.opacity=.22+.78*clamp(read*10-i));
  panels.forEach((panel,i)=>{
    const next=panels[i+1];
    const overlap=next?clamp(1-(next.getBoundingClientRect().top-85)/panel.offsetHeight):0;
    panel.style.setProperty('--overlap',overlap);
  });
  const timeline=$('#experience');
  timeline.style.setProperty('--line',clamp((height*.7-timeline.getBoundingClientRect().top)/timeline.offsetHeight));
  $('#contact').style.setProperty('--in',clamp((height-$('#contact').getBoundingClientRect().top)/height));
}
let pending=false;
function schedule(){
  if(pending)return;
  pending=true;
  requestAnimationFrame(()=>{pending=false;sync()});
}
addEventListener('scroll',schedule,{passive:true});
new ResizeObserver(schedule).observe(document.body);
addEventListener('resize',schedule);
sync();
let lastPoint,trailIndex=0;
words.onpointermove=e=>{
  if(e.pointerType!=='mouse'||reduced.matches||innerWidth<900)return;
  const {clientX:x,clientY:y}=e;
  if(lastPoint && Math.hypot(x-lastPoint.x,y-lastPoint.y)<150)return;
  lastPoint={x,y};
  const image=panels[trailIndex++%panels.length].querySelector('.cover').cloneNode(true);
  image.classList.add('trail');
  image.setAttribute('aria-hidden','true');
  image.style.left=x+'px';
  image.style.top=y+'px';
  document.body.append(image);
  image.animate([
    {transform:'translate(-50%,-70%) scale(.6)',opacity:0},
    {transform:'translate(-50%,-95%) rotate(9deg)',opacity:1,offset:.3},
    {transform:'translate(-50%,-125%) rotate(-7deg)',opacity:0}
  ],{duration:690}).onfinish=()=>image.remove();
};
