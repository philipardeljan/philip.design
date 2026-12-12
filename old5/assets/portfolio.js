const $ = selector => document.querySelector(selector);
const work = [
  [
    "../img/4 Maths Pathway - Student Platform.png",
    "Maths Pathway - Student Platform",
    "Education"
  ],
  [
    "../img/1 MarkMyWords - AI Upload Agent.png",
    "MarkMyWords - AI Upload Agent",
    "Education"
  ],
  [
    "../img/3 NZX Limited - Trading Interface.png",
    "NZX Limited - Trading Interface",
    "Agriculture"
  ],
  [
    "../img/2 Maths Pathway - Learning Platform.png",
    "Maths Pathway - Learning Platform",
    "Education"
  ],
  [
    "../img/5 Maths Pathway - Learning Platform.png",
    "Maths Pathway - Learning Platform",
    "Education"
  ],
  [
    "../img/6 Loaf - SVG Tool.png",
    "Loaf - SVG Tool",
    "Personal"
  ],
  [
    "../img/7 Maths Pathway - Learning Platform.png",
    "Maths Pathway - Learning Platform",
    "Education"
  ]
];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let slide = 0;
const gallery = $('.frame');
const track = document.createElement('div');
track.className = 'track';
const shot = $('#shot');
shot.removeAttribute('id');
gallery.append(track);
track.append(shot);
let gesture = null, motion = null;
const wrap = n => (n + work.length) % work.length;
function neighbour(offset){
  const image = new Image();
  image.alt = '';
  image.draggable = false;
  image.src = work[wrap(slide + offset)][0];
  return image;
}
function describe(){
  const [, title, category] = work[slide];
  track.children[1].alt = title;
  $('figcaption').replaceChildren(...[...title.split(' - '), category].map(label => {
    const span = document.createElement('span');
    span.textContent = label;
    return span;
  }));
  $('#count').textContent = [slide+1,work.length].map(n=>String(n).padStart(2,'0')).join(' / ');
}
track.prepend(neighbour(-1));
track.append(neighbour(1));
describe();
function settle(direction, from=0){
  const finish = () => {
    if(direction){
      track.children[1].alt = '';
      slide = wrap(slide + direction);
      if(direction>0){
        track.firstElementChild.remove();
        track.append(neighbour(1));
      }else{
        track.lastElementChild.remove();
        track.prepend(neighbour(-1));
      }
      describe();
    }
    track.style.transform = '';
    motion = null;
  };
  if(reduced.matches || !track.animate) return finish();
  const animation = track.animate([
    {transform:'translateX(calc(-100% + '+from+'px))'},
    {transform:'translateX('+(-100-direction*100)+'%)'}
  ],{duration:260,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'});
  motion = animation;
  animation.onfinish = () => {animation.cancel();finish()};
}
gallery.addEventListener('keydown',event=>{
    if(event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    if(!gesture && !motion) settle(event.key === 'ArrowRight' ? 1 : -1);
});
$('#workPrev').onclick = () => {if(!gesture && !motion) settle(-1)};
$('#workNext').onclick = () => {if(!gesture && !motion) settle(1)};
gallery.onpointerdown = e => {
  if(!e.isPrimary || e.button !== 0 || motion || gesture) return;
  gallery.setPointerCapture(e.pointerId);
  gesture = {id:e.pointerId,x:e.clientX,y:e.clientY,dx:0};
};
gallery.onpointermove = e => {
  if(gesture?.id !== e.pointerId) return;
  const dx = e.clientX - gesture.x;
  if(!gesture.dx && Math.abs(dx) < Math.max(6,Math.abs(e.clientY-gesture.y))) return;
  const limit = gallery.clientWidth;
  gesture.dx = Math.max(-limit,Math.min(limit,dx));
  track.style.transform = 'translateX(calc(-100% + '+gesture.dx+'px))';
};
gallery.onpointerup = gallery.onpointercancel = gallery.onlostpointercapture = e => {
  if(gesture?.id !== e.pointerId) return;
  const {dx} = gesture;
  gesture = null;
  if(!dx) return;
  const change = e.type === 'pointerup' && Math.abs(dx) > Math.min(65,gallery.clientWidth*.16);
  settle(change ? -Math.sign(dx) : 0,dx);
};


// Keep reading order independent of the three physical layers on the table.
const cards = [...document.querySelectorAll('.card')];
const stack = $('.stack');
let active = 0, layers = cards.slice(0,3), grab = null, dealing = false, pending = 0;
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
const pose = (x,y,r,s=1) => 'translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg) scale('+s+')';
const ease = 'cubic-bezier(.2,.78,.2,1)';
function positions(){
  const compact = innerWidth < 960;
  const gap = compact ? 5 : 8;
  return [pose(0,0,-1),pose(gap,-5,2,.99),pose(-gap,-6,-3,.978)];
}
function place(){
  const poses = positions();
  cards.forEach(card=>{
    const i = layers.indexOf(card);
    card.style.visibility = i<0 ? 'hidden' : 'visible';
    card.inert = i!==0;
    if(i>=0){
      card.style.zIndex = 3-i;
      card.style.transform = poses[i];
    }
  });
}
function cycle(dir, velocity=0){
  if(grab) return;
  if(dealing){pending=dir;return}
  const [out,middle,back] = layers;
  const focus = document.activeElement === out;
  const start = out.style.transform;
  const width = stack.clientWidth;
  active = (active+dir+cards.length)%cards.length;
  const incoming = cards[active];
  const second = incoming===middle ? back : middle;
  const prior = [incoming,second].map(el=>layers.includes(el) ? el.style.transform : pose(0,0,0,.87));
  layers = [incoming,second,out];
  place();
  if(focus) incoming.focus({preventScroll:true});
  if(reduced.matches || !out.animate){out.setAttribute('aria-pressed','false');return}
  dealing = true;
  const end = positions();
  const side = -dir;
  const duration = 660 - Math.min(180,Math.abs(velocity)*115);
  const lift = pose(side*width*1.14,-36,side*8,.985);
  // Change depth only at the outside of the arc, clear of the next face.
  const flight = out.animate([
    {transform:start,offset:0,easing:'cubic-bezier(.23,.55,.48,1)'},
    {transform:lift,offset:.39,easing:'cubic-bezier(.38,0,.17,1)'},
    {transform:pose(-10,-5,-3.6,.97),offset:.84,easing:ease},
    {transform:end[2]}
  ],duration);
  out.animate([{zIndex:'5',offset:0},{zIndex:'5',offset:.38},{zIndex:'1',offset:.39},{zIndex:'1'}],duration);
  [incoming,second].forEach((el,i)=>el.animate([
    {transform:prior[i],easing:ease},
    {transform:i ? pose(10,-6,2.4,.99) : pose(3,-5,-1,1.009),offset:.7,easing:ease},
    {transform:end[i]}
  ],duration));
  flight.onfinish = flight.oncancel = ()=>{
    out.setAttribute('aria-pressed','false');
    dealing=false;
    const queued=pending;
    pending=0;
    if(queued) cycle(queued);
  };
}
$('#cardNext').onclick=()=>cycle(1);
$('#cardPrev').onclick=()=>cycle(-1);
for(const el of cards){
  let moved=false;
  el.onpointerdown=e=>{
    if(grab || dealing || e.button!==0 || !e.isPrimary) return;
    moved=false;
    el.setPointerCapture(e.pointerId);
    grab={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,t:e.timeStamp,v:0,width:el.clientWidth};
    el.classList.add('held');
  };
  el.onpointermove=e=>{
    if(grab?.id!==e.pointerId) return;
    const dx=e.clientX-grab.x, dy=e.clientY-grab.y;
    if(!moved && Math.hypot(dx,dy)<5) return;
    moved=true;
    const dt=Math.max(5,e.timeStamp-grab.t);
    grab.v=grab.v*.55+.45*(e.clientX-grab.last)/dt;
    grab.last=e.clientX;
    grab.t=e.timeStamp;
    const x=clamp(dx,-grab.width*1.1,grab.width*1.1);
    const amount=Math.min(1,Math.abs(x)/90);
    if(!reduced.matches) el.style.transform=pose(x,clamp(dy*.45,-65,65)-amount*10,-2+11*x/grab.width,1+.035*amount);
  };
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
    if(grab?.id!==e.pointerId) return;
    const dx=e.clientX-grab.x;
    const v=e.timeStamp-grab.t>85 ? 0 : grab.v;
    const pass=Math.abs(dx)>Math.min(90,grab.width*.2) || (Math.abs(dx)>16 && Math.abs(v)>.48 && v*dx>0);
    grab=null;
    el.classList.remove('held');
    if(moved && pass && e.type==='pointerup') cycle(dx<0?1:-1,v);
    else {
      const from=el.style.transform;
      place();
      if(moved && !reduced.matches && el.animate) el.animate([{transform:from},{transform:el.style.transform}],{duration:400,easing:'cubic-bezier(.2,1.32,.32,1)'});
    }
  };
  el.onclick=e=>{
    if(!dealing && (!moved || !e.detail)) el.setAttribute('aria-pressed',el.getAttribute('aria-pressed')!=='true');
  };
  el.onkeydown=e=>{
    if(e.key==='ArrowLeft' || e.key==='ArrowRight'){
      e.preventDefault();cycle(e.key==='ArrowLeft'?-1:1);
    }
  };
}
place();
window.addEventListener('resize',()=>{if(!grab) place()});

// Keep native summary keyboard behaviour. Reverse from the current height on repeat taps.
for(const row of document.querySelectorAll('details')){
  const summary=row.querySelector('summary');
  const content=row.querySelector('p');
  let animation, fade;
  summary.addEventListener('click',event=>{
    if(reduced.matches || !row.animate) return;
    event.preventDefault();
    const opening=!row.open || row.classList.contains('closing');
    const start=row.getBoundingClientRect().height;
    const opacity=row.open ? getComputedStyle(content).opacity : 0;
    animation?.cancel();
    fade?.cancel();
    row.open=true;
    row.classList.toggle('closing',!opening);
    const end=opening ? row.getBoundingClientRect().height : summary.getBoundingClientRect().height+1;
    const duration=opening?350:265;
    animation=row.animate([{height:start+'px'},{height:end+'px'}],{duration,easing:'cubic-bezier(.22,.72,.18,1)',fill:'both'});
    fade=content.animate([{opacity,transform:'translateY('+(opening?-5:0)+'px)'},{opacity:opening?1:0,transform:'translateY('+(opening?0:-5)+'px)'}],{duration:duration*.82,easing:'ease',fill:'both'});
    animation.onfinish=()=>{
      row.open=opening;
      row.classList.remove('closing');
      animation.cancel();fade.cancel();
    };
  });
}
