const menu=document.querySelector('[aria-controls]'),nav=document.querySelector('nav');
const compact=matchMedia('(max-width:1280px)');
const shade=document.getElementById('shade');
const destinations=[...nav.querySelectorAll('a[href^="#"]')];
function toggle(open){
 open=open && compact.matches;
 if(open && !nav.classList.contains('visible')){
  const active=destinations.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=innerHeight*.35).pop();
  const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  destinations.forEach(a=>{
   if(a===(atEnd?destinations.at(-1):active))a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
  });
 }
 nav.classList.toggle('visible',open);
 nav.inert=compact.matches && !open;
 shade.hidden=!open;
 document.documentElement.classList.toggle('menu-open',open);
 document.querySelector('main').inert=open;
 document.querySelector('footer').inert=open;
 menu.setAttribute('aria-expanded',open);
 menu.setAttribute('aria-label',labels[document.documentElement.lang][open?1:0]);
 if(!open)nav.scrollTop=0;
}
menu.onclick=()=>toggle(!nav.classList.contains('visible'));
nav.onclick=e=>{
 if(!e.target.closest('a') || !compact.matches)return;
 toggle(false);
 menu.focus({preventScroll:true});
};
shade.onclick=()=>{toggle(false);menu.focus({preventScroll:true})};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && nav.classList.contains('visible'))shade.click();
});
compact.addEventListener('change',()=>toggle(false));
const language=document.querySelector('#language');
const labels={
 en:['Menu','Close','Language','Biomedical Engineer'],
 es:['Menú','Cerrar','Idioma','Ingeniero biomédico'],
 ru:['Меню','Закрыть','Язык','Биомедицинский инженер']
};
const translations=Array.from(document.querySelectorAll('[data-es]'),element=>{
 const property=element.tagName==='IMG'?'alt':element.tagName==='BUTTON'?'ariaLabel':'textContent';
 return {element,property,en:element[property],es:element.dataset.es,ru:element.dataset.ru};
});
function applyLanguage(code){
 for(const button of language.children)button.setAttribute('aria-pressed',button.value===code);
 document.documentElement.lang=code;
 document.title='Kevin Rodríguez Sánchez — '+labels[code][3];
 language.setAttribute('aria-label',labels[code][2]);
 for(const item of translations)item.element[item.property]=item[code];
 toggle(nav.classList.contains('visible'));
}
let initial='en';
try{initial=localStorage.getItem('portfolio.language') || initial}catch{}
applyLanguage(Object.hasOwn(labels,initial)?initial:'en');
language.onclick=event=>{
 const code=event.target.value;
 if(!code)return;
 applyLanguage(code);
 try{localStorage.setItem('portfolio.language',code)}catch{}
};
document.querySelectorAll('.viewer').forEach(viewer=>{
const track=viewer.querySelector('.track');
const count=track.children.length;
const counter=viewer.querySelector('.controls output');
if(viewer.classList.contains('stories')){
 const mobile=matchMedia('(max-width:760px)');
 function fitStory(){
  const width=track.clientWidth;
  if(!mobile.matches || !width){
   track.style.removeProperty('height');
   track.style.removeProperty('overflow-y');
   return;
  }
  const index=Math.max(0,Math.min(count-1,Math.round(track.scrollLeft/width)));
  track.style.overflowY='hidden';
  track.style.height=track.children[index].offsetHeight+'px';
 }
 const observer=new ResizeObserver(fitStory);
 for(const story of track.children)observer.observe(story);
 mobile.addEventListener('change',fitStory);
 track.addEventListener('scroll',fitStory,{passive:true});
 fitStory();
}
function updateCounter(){
 const index=Math.round(track.scrollLeft/track.clientWidth);
 counter.textContent=String(index+1).padStart(2,'0')+' / '+String(count).padStart(2,'0');
}
function advance(step){
 const index=Math.round(track.scrollLeft/track.clientWidth);
 track.scrollTo({left:((index+step+count)%count)*track.clientWidth});
}
viewer.querySelectorAll('.controls button').forEach((button,i)=>{
 button.onclick=()=>advance(i===0?-1:1);
});
const caption=document.createElement('span');
counter.after(caption);
function describe(){
 const current=Math.round(track.scrollLeft/track.clientWidth);
 caption.textContent=track.children[current]?.querySelector('img').alt || '';
}
describe();
new MutationObserver(describe).observe(track,{attributes:true,attributeFilter:['alt'],subtree:true});
track.addEventListener('scroll',()=>{updateCounter();describe()});
track.onkeydown=e=>{
 if(['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();
  advance(e.key==='ArrowRight'?1:-1);
 }
};
});
const pause=document.querySelector('.ribbon button');
pause.onclick=()=>{
 const stopped=pause.parentElement.classList.toggle('stopped');
 pause.setAttribute('aria-pressed',stopped);
 pause.textContent=stopped?'▶':'Ⅱ';
};
document.querySelector('header .brand').onclick=()=>toggle(false);
const box=document.querySelector('#lightbox');
const canvas=box.querySelector('.canvas');
const photo=canvas.querySelector('img');
const [minus,plus,closePhoto]=box.querySelectorAll('button');
let scale=1;
function zoom(level,x=canvas.clientWidth/2,y=canvas.clientHeight/2){
 const previous=scale;
 scale=Math.max(1,Math.min(level,5));
 const left=(canvas.scrollLeft+x)*scale/previous-x;
 const top=(canvas.scrollTop+y)*scale/previous-y;
 photo.style.width=photo.style.height=scale*100+'%';
 canvas.scrollTo(left,top);
 minus.disabled=scale===1;
 plus.disabled=scale===5;
 box.querySelector('output').textContent=scale*100+'%';
 canvas.classList.toggle('enlarged',scale>1);
}
document.querySelectorAll('a.preview').forEach(link=>{
 link.setAttribute('aria-haspopup','dialog');
 link.onclick=e=>{
  e.preventDefault();
  box.querySelector('strong').textContent=link.querySelector('img').alt;
  photo.src=link.href;
  box.showModal();
  zoom(1);
  closePhoto.focus();
 };
});
minus.onclick=()=>zoom(scale-.5);
plus.onclick=()=>zoom(scale+.5);
closePhoto.onclick=()=>box.close();
box.onclick=e=>{if(e.target===box)box.close()};
box.onclose=()=>photo.removeAttribute('src');
box.onkeydown=e=>{
 if(e.key==='+'||e.key==='=')zoom(scale+.5);
 if(e.key==='-')zoom(scale-.5);
};
let drag;
canvas.onpointerdown=e=>{
 if(e.pointerType==='mouse' && e.button===0){
  drag={x:e.clientX,y:e.clientY,left:canvas.scrollLeft,top:canvas.scrollTop,moved:false};
  canvas.setPointerCapture(e.pointerId);
 }
};
canvas.onpointermove=e=>{
 if(!drag)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
 if(drag.moved)canvas.scrollTo(drag.left-dx,drag.top-dy);
};
canvas.onpointercancel=()=>drag=null;
canvas.onclick=e=>{
 const moved=drag?.moved;
 drag=null;
 if(moved)return;
 const rect=canvas.getBoundingClientRect();
 zoom(scale===1?2:1,e.clientX-rect.left,e.clientY-rect.top);
};
