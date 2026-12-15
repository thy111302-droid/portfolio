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

const covers = [
  ['puzzle.jpg', 'Your Idea and Our Marketing Strategy fit together. We Just Fit!'],
  ['chess.jpg', 'Orange queen facing a distant black king on a chessboard'],

].map(([file, alt]) => `<img class="cover" src="assets/${file}" alt="${alt}">`);
// The top photograph ends immediately above the first divider.
covers.push(`<svg class="cover summit" viewBox="0 0 1254 566" overflow="hidden" role="img"
  aria-label="Three attendees at the AsiaBerlin Summit exhibition booth">
  <image href="assets/events/summit-color.jpg" width="1254" height="1254"/>
</svg>`);
const labels=['Market strategy','Competitor analysis','Startup events'];
const descriptions=[
  'Connecting B2B customer needs with marketing ideas.',
  'Comparing competitor messaging and identifying potential audiences.',
  'Introducing WURP to founders and potential customers in Berlin.'
];
projectsData.forEach((project,i)=>{
  const panel=document.createElement('button');
  panel.className='panel';
  panel.id='work-'+(i+1);
  panel.setAttribute('aria-label','View '+project.title);
  panel.innerHTML=`<span class="print"><span class="crop">${covers[i]}</span><small>${labels[i]}</small></span>
    <span class="caption"><strong>${project.title}<b>↗</b></strong>${descriptions[i]}</span>`;
  $('#stack').append(panel);
  panel.onclick=()=>{
    history.pushState({caseView:true},'', '#'+project.id);
    showCase();
  };
  panel.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      panels[(i+(e.key==='ArrowLeft'?2:1))%3].focus();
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
const panels=[...document.querySelectorAll('.panel')];
const stage=$('.stage');
const footer=$('footer');
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
let distance,targets;
function measure(){
  const anchor=$('#projects');
  anchor.style.top=reduced.matches?Math.max(0,$('.gallery').offsetTop-100)+'px':'';
  distance=anchor.offsetTop;
  const mobile=matchMedia('(max-width:720px)').matches;
  const width=stage.clientWidth;
  const height=Math.min(innerHeight,stage.offsetHeight);
  const x=width*(mobile?.50:.692);
  const bottom=$('.intro').offsetTop+$('.intro').offsetHeight;
  const y=mobile?Math.max(bottom+Math.min(width*.33,height*.22),height*.715):Math.max(290,height*.52);
  // Read untransformed grid geometry so a resize never compounds the last frame.
  targets=panels.map((panel,i)=>{
    const print=panel.firstElementChild;
    const spread=mobile?width*.087:width*.066;
    const scale=mobile?Math.min(.78, height*.325/print.offsetHeight):Math.min(1.38,height*.59/print.offsetHeight);
    return {print,x:x+(i-1)*spread-panel.offsetLeft-print.offsetWidth/2,
      y:y+[0,-.045,.013][i]*height-panel.offsetTop-print.offsetHeight/2,
      rotation:[-6,0,6][i],scale:scale*(1-i*.043)};
  });
  sync();
}
function sync(){
  const p=reduced.matches?1:clamp(scrollY/Math.max(1,distance));
  const split=1-ease(p);
  const flat=1-ease(clamp(p/.88));
  for(const t of targets){
    t.print.style.transform=`translate3d(${t.x*split}px,${t.y*split}px,0) rotate(${t.rotation*flat}deg) scale(${1+(t.scale-1)*split})`;
    t.print.style.boxShadow=`0 ${2+10*split}px ${8+24*split}px rgb(0 0 0 / ${.04+.10*split})`;
  }
  stage.style.setProperty('--intro',1-ease(clamp(p/.42)));
  stage.style.setProperty('--show',ease(clamp((p-.64)/.36)));
  stage.classList.toggle('apart',p>.85);
  $('.intro').inert=p>.42&&!reduced.matches;
  const rect=footer.getBoundingClientRect();
  const end=reduced.matches?1:ease(clamp((innerHeight-rect.top)/Math.min(rect.height,innerHeight*.86)));
  footer.style.setProperty('--end',end);
}
let pending=false;
addEventListener('scroll',()=>{
  if(pending)return;
  pending=true;
  requestAnimationFrame(()=>{pending=false;sync()});
},{passive:true});
addEventListener('resize',measure);
new ResizeObserver(measure).observe(stage);
reduced.addEventListener('change',measure);
document.fonts.ready.then(measure);
measure();
