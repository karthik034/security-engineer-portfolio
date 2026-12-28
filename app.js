(()=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const root=document.body, reduce=matchMedia('(prefers-reduced-motion: reduce)');
const embedded=window.parent!==window && new URLSearchParams(location.search).has('review');
let linked=embedded;
let storedMotion=null;
try{storedMotion=localStorage.getItem('kn-motion-mode')}catch{}
let noMotion=linked?false:(reduce.matches||storedMotion==='professional');
if(linked)document.documentElement.classList.add('linked');
const clamp=n=>Math.min(1,Math.max(0,n)), ease=n=>1-(1-n)**3;
const hero=$('.hero'), mast=$('.poster'), letters=[...mast.textContent].map(l=>{let el=document.createElement('span');el.textContent=l;return el});
mast.replaceChildren(...letters);
function fit(){
 mast.style.setProperty('--fit',($('.mast').clientWidth+4)/mast.offsetWidth);
}
fit();document.fonts.ready.then(()=>{fit();queueScroll()});
// The source photo stays untouched. Key out the light studio backdrop only at the outer edges.
const photo=$('#photo'),img=$('.subject img');
function renderPortrait(){
 if(!img.naturalWidth)return;
 const scale=Math.min(1,720/img.naturalWidth);
 let w=photo.width=Math.round(img.naturalWidth*scale),h=photo.height=Math.round(img.naturalHeight*scale),c=photo.getContext('2d');
 c.drawImage(img,0,0,w,h);let data=c.getImageData(0,0,w,h),p=data.data;
 for(let y=0;y<h;y++){
  const cut=(a,b,step)=>{
   for(let x=a;x!==b;x+=step){
    let k=(y*w+x)*4,low=Math.min(p[k],p[k+1],p[k+2]);
    if(low<144)break;
    p[k+3]=255*clamp((248-low)/104);
   }
  };
  cut(0,w,1);cut(w-1,0,-1);
  for(let x=0;x<w;x++){
   let k=(y*w+x)*4;
   const noise=((x*13+y*37+x*y*17)%71)/71-.5;
   const v=((p[k]*.34+p[k+1]*.53+p[k+2]*.13)-16)*1.16+noise*13;
   const t=clamp((.205-y/h)*25);
   const val=v*(1-.55*t);
   p[k]=val*1.025;p[k+1]=val*.99;p[k+2]=val;
  }
 }
 c.putImageData(data,0,0);$('.subject').classList.add('ready');
}
if(img.complete)renderPortrait();else img.addEventListener('load',renderPortrait,{once:true});

const canvas=$('#trail'), ctx=canvas.getContext('2d'), motion=$('#motion');
const bar=$('.transport'), chapter=$('#chapter'), track=$('.track');
const links=all('#navigation a'), sections=all('main section'), line=$('.timeline-line');
const smooth=n=>n*n*(3-2*n), mix=(a,b,u)=>a+(b-a)*u;
const colors=['#ffb7be','#ffe19f','#b4f3df','#bdeaff','#ddd0ff','#fff','#f8cfa0','#9debd5'];
const cursors=Array.from({length:26},(_,i)=>({i,x:0,y:0,color:colors[i%colors.length],alpha:0}));
let W,H,compact,N,request=0,last=0,lastY=scrollY,dirty=true,now=0;
let current=0,introStart=-9000,closing=0,activeCount=0,energy=0,waitingForRows=false;
const tour=$("#tour");
let safeAreas=[],reflow=true,lift=0;
let hover=null,mouse={x:-200,y:-200,at:-2000},portraitFrame=null;
const scenes=[],active=new Set(),lookups=new Map(),trail=[];
const style=(node,key,value)=>node.style.setProperty(key,value);
const rect=el=>el.getBoundingClientRect();
const number=v=>Math.round(v*100)/100;

// The schedule of each group starts when its own first row enters the viewport.
// Children retain their normal layout and remain accessible during the reveal.
function scene(node,base=0){
 const parent=typeof node==='string'?$(node):node;
 const group={parent,section:sections.indexOf(parent.closest('section')),items:[],state:'ready',base};
 scenes.push(group);
 const add=(target,delay=0,duration=990,kind='type')=>{
  const el=typeof target==='string'?parent.querySelector(target):target;
  if(!el)throw new Error('Missing motion target '+target);
  const item={el,kind,delay,duration,group,id:lookups.size,done:false};
  group.items.push(item);lookups.set(el,item);return item;
 };
 const each=(selector,start,interval,duration,kind)=>
   [...parent.querySelectorAll(selector)].forEach((el,i)=>add(el,start+i*interval,duration,kind));
 return {group,add,each};
}
{
 const {add,each}=scene('.hero');
 add('.mast',1390,1430,'poster');
 add('.hello',1460,1090,'reveal');
 add('.given',1760,1230,'name');
 add('.surname',2050,900,'reveal');
 add('.job',2090,1340);
 add('.bio p',1630,1280);
 each('.actions a',1850,194,1220,'reveal');
 each('.hero-socials a',2220,125,760,'reveal');
 each('.stats a',2090,148,1070,'reveal');
 add('.visual',2830,2290,'photo');
 add('.caption',4080,960,'reveal');
 all('.specialties a').forEach((el,i)=>{
  const small=matchMedia('(max-width:600px)').matches;
  const row=small?scene(el,i*180).add:add;
  const t=small?0:[2240,3770,4220][i];
  row(el,t,1340,'box');
  row(el,t+1300,940,'trace');
  row(el.querySelector('small'),t+20,720,'reveal');
  row(el.querySelector('strong'),t+180,995);
  row(el.querySelector('a > span'),t+350,1080)
 });
 each('.stack span',4250,117,780,'reveal');
}
for(const head of all('.section-head')){
 const {add}=scene(head);
 // Section labels are optional: revised About content has no eyebrow.
 if(head.querySelector('.eyebrow'))add('.eyebrow',0,880,'reveal');
 add('h2',170,1280);
 const desc=head.querySelector('p,a');if(desc)add(desc,550,1230);
}
{
 const {add,each}=scene('.about-copy',250);
 // Animate all current About content without requiring optional new blocks.
 add('p',0,1670);add('p+p',480,1830);
 each('p:nth-of-type(n+3)',960,240,1670);
 each('h3',1120,180,1100);
 each('.socials a',1390,150,880,'reveal');
 add('.callout',1120,1580)
}
all('.principle').forEach((el,i)=>{
 const {add}=scene(el,520+i*510);
 add(el,0,1340,'red');add('h3',110,1090);add('p',400,1220)
});
{
 const {add}=scene('.feature-top',220);
 add($('.feature'),0,2120,'scan');add('.category',165,890,'reveal');add('h3',330,1190);
 add('.subtitle',570,1220);add('.lead',900,1570)
}
all('.specs>div').forEach((el,i)=>{
 const {add}=scene(el,420+i*280);add(el,0,1090,'box');add('b',235,880);add('span',425,920)
});
{
 const {add,each}=scene('.feature-tabs',280);
 add('h4',0,1050);each('button',670,345,1060,'reveal');
 each('button',1450,330,1010,'trace');
}
{
 const {add}=scene('.tab-panel',650);
 add($('.tab-panel'),0,1160,'red');add('h4',170,930);add('p',390,1260);
 const linkGroup=scene('.linkline',710);linkGroup.each('a',0,185,960,'reveal');linkGroup.add($('.feature .case-study summary'),420,900,'reveal')
}
// Stage a visual copy for the short drag between grid cells, then replace it
// with the destination's own writing sequence. The duplicate is never focusable.
function carry(add,source,destination,delay,duration,tourDelay){
 const item=add(source,delay,duration,'carry');
 item.destination=destination;item.tourDelay=tourDelay;
}
const projects=all('.project-card'),skills=all('.skill-card');
projects.forEach((el,i)=>{
 const {add,each}=scene(el,140+i*2490);
 add(el,0,1360,'box');
 const outline=add(el,1640,1150,'trace');
 if(!i){
   outline.tourDelay=1040;
   carry(add,el,projects[1],2140,835,1600);
 }
 add('.category',125,960,'reveal');add('h3',390,1350);
 add('p',765,1490);if(el.querySelector('.metric'))add('.metric',1140,1000,'reveal');
 each('li',1250,170,1090);
 const base=scene(el.querySelector('.tags'),810+i*2600);
 base.add(el.querySelector('.tags'),0,1090,'reveal');
 base.add(el.querySelector('.text-link'),315,1010,'reveal');base.add(el.querySelector('.case-study summary'),475,880,'reveal')
});
{
 const {each}=scene('.filters',230);
 each('button',0,156,930,'reveal');each('button',725,205,980,'trace');
}
const skillGroups=skills.map((el,i)=>{
 const {add,group}=scene(el,260+i%4*476);
 add(el,0,1170,'box');add(el,1850+i%4*310,1170,'trace');add('.domain',115,920,'reveal');add('h3',330,1050);add('p',640,1270);
 add('.skill-list',1070,1000,'reveal');if(el.querySelector('.skill-evidence'))add('.skill-evidence',1370,720,'reveal');
 if(i===0){
   carry(add,el,skills[4],2440,800,4790);
   carry(add,el,skills[5],2500,810,4815);
 }
 return group
});
all('.role-row').forEach((el,i)=>{
 const {add}=scene(el,130+i%2*255);
 add(el,1050,1440,'trace');add('.date',0,1110,'reveal');add('h3',170,1150);add('.company',430,1120);
 add('p',690,1510);add('.tools',970,1090,'redReveal')
});
{
 const {add}=scene('.featured-article',155);
 add($('.featured-article'),0,1470,'scan');add('.eyebrow',200,1100,'reveal');
 add('.article-graphic',470,1270,'reveal');add('h3',740,1280);
 add('p',980,1500);add('a',1450,1030,'reveal')
}
all('.article-link').forEach((el,i)=>{
 const {add}=scene(el,260+i*310);
 add(el,0,1350,'red');add(el,1150,1140,'trace');add('.meta',70,880,'reveal');if(el.querySelector('.article-thumb'))add('.article-thumb',90,820,'reveal');add('h3',290,1190);add('b',670,880,'reveal')
});
all('.credential,.education article').forEach((el,i)=>{
 const {add}=scene(el,150+i%2*380);
 add(el,0,1240,'red');add(el,1310,1260,'trace');if(el.querySelector('.eyebrow'))add('.eyebrow',0,900,'reveal');
 add('h3',140,1080);add('p',470,1120);if(el.querySelector('.credential-mark'))add('.credential-mark',120,820,'reveal');if(el.querySelector('.text-link'))add('.text-link',680,780,'reveal')
});
{
 const {add,each}=scene('#contact .shell');
 add('.eyebrow',0,990,'reveal');add('h2',160,1530);add('.contact-intro',690,1590);
 add('.mail',1350,1440);add('#copy-email',1670,1460,'redReveal');
 each('.socials a',2210,280,1310,'reveal');
 add($('.footer span'),2540,1060,'reveal');add($('.footer a'),2700,920,'reveal')
}

// Use actual line breaks of the rendered text. No clones, HTML splitting or
// per-character DOM writes, so resizing does not alter text selection or links.
function linesOf(el,box){
 const range=document.createRange(),lines=[];
 range.selectNodeContents(el);
 for(const r of range.getClientRects()){
  if(r.width<1||r.height<1)continue;
  const last=lines.at(-1);
  if(last&&Math.abs(r.top-box.top-last.y)<r.height*.5)last.end=Math.max(last.end,r.right-box.left);
  else lines.push({x:r.left-box.left,y:r.top-box.top,end:r.right-box.left,h:r.height});
 }
 return lines;
}
function resetItem(item){
 item.done=false;item.lines=null;
 if(!['box','red','scan','trace','carry'].includes(item.kind))item.el.style.opacity=0;
 item.el.style.clipPath='';
}
function finish(item){
 if(item.done)return;
 item.done=true;item.lines=null;
 if(item.copy){item.copy.remove();item.copy=null}
 item.el.style.opacity='';item.el.style.clipPath='';
 if(item.kind==='photo'){
  for(const el of [$('.ink'),photo,$('.print')]){el.style.clipPath='';el.style.opacity='';el.style.rotate=''}
 }
 if(item.kind==='name')item.el.firstElementChild.style.clipPath='';
 if(item.kind==='poster')letters.forEach(letter=>letter.style.clipPath='');
 active.delete(item);
 if(item.owner){item.owner.job=null;item.owner=null}
}
function finishGroup(g){
 g.items.forEach(finish);g.state='finished'
}
function resetGroup(g){
 finishGroup(g);g.items.forEach(resetItem);g.state='ready';
}
function tourSceneRatio(g){return W<=960 && g!==scenes[0] ? .62 : 1}
function begin(g,t,wait=0){
 g.state='playing';g.time=t;g.end=t;
 for(const item of g.items){
  if(item.done)continue;
  const ratio=linked?tourSceneRatio(g):g.section===0?1:.58;
  item.start=t+Math.min(wait,linked||g.section===0?wait:300)+(linked?(item.tourDelay??item.delay):item.delay)*ratio;
  item.playDuration=item.duration*ratio;
  g.end=Math.max(g.end,item.start+(item.playDuration??item.duration));active.add(item)
 }
}
function assign(item,x,y){
 let best,score=Infinity;
 for(let k=0;k<(compact?N:cursors.length);k++){
  const c=cursors[k];if(c.job)continue;
  const d=Math.hypot(c.x-x,c.y-y)+(c.alpha<.1?100:0);
  if(d<score){best=c;score=d}
 }
 if(best){best.job=item;item.owner=best}
}
function aim(item,x,y,tilt=.05){
 if(!item.owner)assign(item,x,y);
 const c=item.owner;if(!c)return;
 c.tx=x;c.ty=y;c.ta=1;c.tilt=tilt;c.scale=compact?.9:1.36;
}

// Canvas selections are in CSS pixels. All drawn layers ignore hit testing.
function cross(x,y,r=3.4){
 ctx.fillRect(x-r,y-.65,r*2,1.3);ctx.fillRect(x-.65,y-r,1.3,r*2)
}
// A second pass follows the perimeter after the cursor finishes typing.
// Sampling the four edges separately keeps the speed consistent across card sizes.
function traceFrame(item,b,q){
 const inset=2.5, x=b.left-inset,y=b.top-inset,w=b.width+inset*2,h=b.height+inset*2;
 const d=2*(w+h), p=clamp(q/.55), leave=smooth(clamp((q-.76)/.24));
 const bias=Math.sin(item.id*13.2)*1.15;
 const point=t=>{
  const k=clamp(t)*d;
  if(k<w)return [k,bias*(1-k/w)];
  if(k<w+h)return [w+bias*(k-w)/h,k-w];
  if(k<2*w+h)return [2*w+h-k,h+bias*(2*w+h-k)/w];
  return [0,d-k+bias*(k-2*w-h)/h];
 };
 ctx.save();ctx.translate(x,y);
 ctx.globalAlpha=(1-leave)*clamp(q*12);
 ctx.strokeStyle='#ff493a';ctx.lineWidth=h>170?3.45:1.95;ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(...point(0));
 for(const k of [w,w+h,2*w+h,d])if(k<p*d)ctx.lineTo(...point(k/d));
 ctx.lineTo(...point(p));ctx.stroke();
 if(p<1){
   const [a,b]=point(p);
   ctx.fillStyle='#ffb498';cross(a,b,3);
   aim(item,x+a,y+b,-.12);
 }else if(item.owner){item.owner.job=null;item.owner=null}
 ctx.restore();
}
function drawFrame(item,box,q){
 if(item.kind==='trace'){traceFrame(item,box,q);return}
 const {kind,id}=item;
 const red=['scan','red','redReveal'].includes(kind);
 const h=Math.round(box.height)+6,w=Math.round(box.width)+6;
 const x=Math.round(box.left)-3.5,y=Math.round(box.top)-3.5;
 const u=clamp((q-.1)/.43),end=w*smooth(u);
 const alpha=clamp((1-q)*4)*clamp(q*9);
 if(q<.1){
  ctx.fillStyle='#fff';ctx.globalAlpha=alpha;cross(x,y,4);ctx.globalAlpha=1;
  aim(item,x,y);return
 }
 ctx.save();ctx.translate(x,y);
 ctx.globalAlpha=alpha;
 ctx.strokeStyle=red?'#ff4033':'#32baff';
 ctx.lineWidth=1.35;
 const v=kind==='scan'?0:end;
 if(kind==='scan'){
  // The long red selection guide stays at the left while the copy writes in.
  ctx.globalAlpha=alpha*.52;ctx.strokeRect(0,0,w,h);
  const extent=H*smooth(clamp((q-.10)/.22));
  const retract=H*smooth(clamp((q-.76)/.24));
  ctx.globalAlpha=alpha;ctx.fillStyle='#ff4738';
  const lineX=compact?0:Math.min(15,W*.01);
  ctx.fillRect(lineX,H-y-extent,2.6,Math.max(0,extent-retract));
  ctx.fillStyle='#168fc7';ctx.fillRect(lineX-16,H-y-extent+6,37,14);
  ctx.fillStyle='#fff';ctx.font='10px monospace';ctx.fillText(Math.round(extent)+' px',lineX-14,H-y-extent+17);
 }else{
  const mask=(1-clamp((q-.31)/.34))*(red?.055:(kind==='box'?.19:.34));
  ctx.fillStyle=red?'rgba(255,60,43,'+mask+')':'rgba(183,182,188,'+mask+')';
  ctx.fillRect(0,0,end,h);
  ctx.strokeRect(0,0,end,h);
  ctx.fillStyle=red?'#ff766b':'#fff';
  for(const x0 of [0,end])for(const y0 of [0,h])cross(x0,y0,red?2.1:3.15);
  if(!red&&end>102&&h>=29&&q>.27&&(!compact||h>40)&&kind!=='box'){
   ctx.font='11px monospace';
   const label=Math.round(box.width)+' × '+Math.round(box.height);
   const size=Math.ceil(ctx.measureText(label).width)+10;
   const lx=(end-size)*.5,ly=(y+h+22<H?h+3:-19);
   ctx.fillStyle='#087fc5';ctx.fillRect(lx,ly,size,16);
   ctx.fillStyle='white';ctx.fillText(label,lx+5,ly+11.7);
  }
 }
 ctx.restore();
 const edge=kind==='scan'?clamp((H*.5-y)/h):(id%2?1:0);
 aim(item,x+v,y+edge*h,id%2?-.09:.09)
}
function dragCard(item,b,q){
 const to=rect(item.destination);
 const filtered=item.el===skills[0]&&filters[0].getAttribute('aria-pressed')!=='true';
 if(W<=960||!to.width||to.top>H+96||b.bottom<0||filtered){
   if(item.copy)item.copy.hidden=true;
   return;
 }
 if(!item.copy){
   const ghost=item.el.cloneNode(true);
   ghost.classList.add('moving-copy');
   ghost.inert=true;ghost.setAttribute('aria-hidden','true');
   for(const node of [ghost,...ghost.querySelectorAll('*')]){
     node.removeAttribute('id');node.removeAttribute('style');
     node.removeAttribute('href');node.removeAttribute('tabindex');
   }
   item.copy=ghost;root.appendChild(ghost);
 }
 const ghost=item.copy;
 ghost.hidden=false;
 const isRow=item.el===skills[0],travel=smooth(clamp(q/(isRow?.33:.59)));
 const lift=Math.sin(travel*Math.PI)*(isRow?13:51);
 const x=mix(b.left,to.left,travel),y=mix(b.top,to.top,travel)-lift;
 ghost.style.width=to.width+'px';ghost.style.height=to.height+'px';
 ghost.style.transform='translate3d('+x+'px,'+y+'px,0)';
 ghost.style.opacity=clamp(q*14)*clamp((1-q)*3.7);
 ghost.style.borderColor=q<(isRow?.49:.61)?'#ff4b37':'#32baff';
 aim(item,x+to.width*.15,y+27,-.19);
}
function renderItem(item,b){
 const {el,kind}=item;
 const q=clamp((now-item.start)/(item.playDuration??item.duration));
 if(q>=1){finish(item);return}
 if(kind==='carry'){dragCard(item,b,q);return}
 if(!b.width||!b.height||b.top>H+25||b.bottom<-25)return;
 drawFrame(item,b,q);
 if(kind==='box'||kind==='red'||kind==='scan'||kind==='trace')return;
 const f=clamp((q-.32)/.58);
 if(kind==='name'){
  el.style.opacity=clamp((q-.19)*10);
  el.style.clipPath='inset(-16% '+(100-110*ease(clamp((q-.16)/.29)))+'% -16% -9%)';
  el.firstElementChild.style.clipPath='inset(-20% '+(100-110*ease(clamp((q-.53)/.36)))+'% -20% -3%)';
 }else if(kind==='photo'){
  el.style.opacity=clamp((q-.12)*8);
  const k=smooth(clamp((q-.13)*4.2));
  el.style.clipPath='inset(-11% -15% '+(100-k*120)+'% -15%)';
  photo.style.opacity=clamp((q-.315)*6);
  $('.print').style.rotate=((1-smooth(f))*2.5)+'deg';
  // The recording flashes red once, briefly restores the matte and then
  // settles on the final print as the first short scroll completes.
  const first=smooth(clamp((q-.482)/.073));
  const matte=smooth(clamp((q-.625)/.078));
  const color=smooth(clamp((q-.885)/.108));
  const coverage=first-matte+color;
  $('.ink').style.clipPath='inset('+(100-100*coverage)+'% 0 0 0)';
  if(q>.47)aim(item,b.right,b.bottom-b.height*coverage);
 }else if(kind==='poster'){
  el.style.opacity=1;
  letters.forEach((l,i)=>{
   const k=smooth(clamp((f-.194-i*.011)/.385));
   l.style.clipPath='inset(-4% -9% '+(100-106*k)+'% -9%)'
  });
 }else if(kind==='type'){
  if(f===0)return;
  el.style.opacity=1;
  if(!item.lines)item.lines=linesOf(el,b);
  const lines=item.lines;
  if(!lines.length)return;
  const at=Math.min(lines.length-.0001,f*lines.length);
  const i=Math.floor(at),line=lines[i],next=lines[i+1];
  const x=number(mix(line.x,line.end,at-i)), y=i?number(line.y-2):-4;
  const bottom=next?number(next.y-2):number(b.height+4);
  el.style.clipPath='polygon(-4px -4px,105% -4px,105% '+y+'px,'+x+'px '+y+'px,'+x+'px '+bottom+'px,-4px '+bottom+'px)';
  if(q>.5){
   const ty=b.top+line.y+line.h;
   aim(item,b.left+x+3,ty,.12);
   ctx.fillStyle='#93d9ff';ctx.fillRect(b.left+x+1,ty-line.h,1,line.h)
  }
 }else{
  el.style.opacity=clamp(f*6);
  el.style.clipPath='inset(-38% '+(100-112*ease(f))+'% -38% -4%)'
 }
}

function arrow(x,y,alpha,scale,tilt,color){
 if(alpha<.03)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(scale,scale);
 ctx.globalAlpha=clamp(alpha);ctx.fillStyle=color;ctx.strokeStyle='#09090b';ctx.lineWidth=1.1;
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(3,16);ctx.lineTo(6.7,10);
 ctx.lineTo(13.5,8.6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
}
// Park idle cursors in open spaces. Cache document positions until layout changes.
function mapText(){
 const zones=[], walker=document.createTreeWalker($('main'),NodeFilter.SHOW_TEXT);
 const range=document.createRange();
 while(walker.nextNode()){
  const node=walker.currentNode;
  if(!node.data.trim()||node.parentElement.closest('.mast'))continue;
  range.selectNodeContents(node);
  for(const r of range.getClientRects()){
   if(r.width>1)zones.push({l:r.left-20,r:r.right+8,t:r.top+scrollY-19,b:r.bottom+scrollY+7});
  }
 }
 zones.sort((a,b)=>a.t-b.t);
 safeAreas=zones;reflow=false
}
function restsOnType(x,y){
 const pageY=y+lastY;
 for(const r of safeAreas){
  if(r.t>pageY)break;
  if(pageY<r.b&&x>r.l&&x<r.r)return true
 }
 return false
}
// The initial swirl becomes tiny crosshairs, then dissolves into selection
// handles. The field of idle pointers stays behind the active writing edge.
function targets(){
 const elapsed=now-introStart,beat=elapsed/1000;
 const elapsedClose=closing?(now-closing)/1000:-10;
 const gatherStart=elapsedClose-.99;
 const radius=Math.min(W,H)*(compact?.08:.134);
 for(const c of cursors){
  const i=c.i,u=i*2.399963,phase=beat*(.43+i%4*.075)+u;
  const side=i%2?1:-1;
  const inside=i!==3&&i!==9;
  let x=inside?W*(.19+((i*37)%63)/100+.102*Math.sin(phase)):W*(.5+side*(.42+.028*Math.sin(phase)));
  let y=H*(.18+((i*49)%66)/100+.084*Math.cos(phase*.95));
  if(compact){x=(side<0?8:W-18)+Math.cos(phase)*4;y+=Math.sin(phase)*26}
  if(portraitFrame&&y>portraitFrame.top-22&&y<portraitFrame.bottom&&x>portraitFrame.left-18&&x<portraitFrame.right+6){
   x=(x<(portraitFrame.left+portraitFrame.right)*.5?portraitFrame.left-31:portraitFrame.right+16)+Math.cos(phase)*10
  }
  let alpha=i<N?.97:0;
  if(i>=6&&i<N&&!compact)alpha*=smooth(clamp(.45+1.35*Math.sin(phase*1.6)));
  if(elapsed>1460&&gatherStart<=0&&alpha&&restsOnType(x,y)){
   let step=1;
   for(;step<=16;step++){
    const offset=Math.ceil(step/2)*17*(step%2?1:-1);
    if(y+offset>72&&y+offset<H-42&&!restsOnType(x,y+offset)){y+=offset;break}
   }
   if(step>16)alpha=0;
  }
  let size=compact?.85:1.31+(i%4)*.074,angle=.18*Math.cos(phase);
  if(elapsed<2500){
   const a=u+elapsed*.0048;
   const dist=(.08+.116*Math.sin(i*13)**2)*Math.min(W,H);
   const burst=smooth(clamp((elapsed-837-i%5*36)/420));
   const release=smooth(clamp((elapsed-1420-i%6*52)/714));
   const pinX=(i%5===0?.895:i%5===1?.407:.065+.013*(i%6))*W;
   const pinY=H*(.093+.82*((i*17)%26)/26);
   x=mix(mix(W*.565+Math.cos(a)*dist,pinX,burst),x,release);
   y=mix(mix(H*.486+Math.sin(a)*dist*.89,pinY,burst),y,release);
   angle=(a-2.12)*(1-burst)+angle*burst;size=(compact?.84:1.28)+(i%4)*.092;
   alpha=mix(1,alpha,release);
  }else if(gatherStart>0){
   // A low sweep up the right margin leads into a compact clockwise arc.
   const join=smooth(clamp((gatherStart-.013*i)/1.12));
   const swing=smooth(clamp((elapsedClose-2.08)/.74));
   const rise=smooth(clamp((elapsedClose-2.59)/1.42));
   const head=4.96+1.89*(elapsedClose-4.69)+.65*(1-rise);
   const spread=1+.31*smooth(clamp((elapsedClose-5.2)/1.58));
   const tail=(i-11)*(.055+.0014*i)*spread+(i>22?(i-22)*.162:i===0?-.92:0);
   const spin=head+tail+.068*Math.sin(phase*3);
   const r=radius*(.99+.115*Math.cos(u+phase*4))*(1+.235*smooth(clamp((elapsedClose-5.04)/2)));
   const cx=W*(compact?.825:.866+.035*(1-rise)),cy=H*(compact?.15:.367+.266*(1-rise));
   x=mix(x,mix(W*(.927+.071*Math.cos(u)),cx+Math.cos(spin)*r,swing),join);
   y=mix(y,mix(H*(.795+.133*Math.sin(u)),cy+Math.sin(spin)*r*.96,swing),join);
   alpha=mix(alpha,.98,join);angle=spin-2;size=(compact?.8:1.31)+i%3*.09;
  }
  const dx=x-mouse.x,dy=y-mouse.y,d=Math.hypot(dx,dy);
  if(!linked&&d<100&&elapsed>1500&&now-mouse.at<1700){
   x+=dx*(1-d/100)*1.4;y+=dy*(1-d/100)*1.4
  }
  c.tx=x;c.ty=y;c.ta=alpha;c.tilt=angle;c.scale=size
 }
}
function drawCursors(dt){
 const elapsed=now-introStart;
 for(const c of cursors){
  const speed=c.job?.072:elapsed<1650?.029:closing?.019:.0065;
  const k=1-Math.exp(-speed*dt);
  c.x=mix(c.x,c.tx,k);c.y=mix(c.y,c.ty,k);
  c.alpha=mix(c.alpha,c.ta,1-Math.exp(-dt*.013));
  if(elapsed>932&&elapsed<2000+c.i%5*125&&!c.job){
   ctx.globalAlpha=c.alpha;ctx.fillStyle=c.color;cross(c.x,c.y,6);ctx.globalAlpha=1;
  }else arrow(c.x,c.y,c.alpha,c.scale+(energy*.09),c.tilt,c.color)
 }
 for(let i=trail.length-1;i>=0;i--){
  const g=trail[i],q=clamp((now-g.at)/390);
  if(q===1){trail.splice(i,1);continue}
  arrow(g.x+Math.sin(i)*9*q,g.y-13*q,.74*(1-q),.88-q*.46,-.05,g.color)
 }
}
function guideHover(){
 if(!hover||now-hover.at>1140||activeCount>2)return;
 const r=rect(hover.el),u=clamp((now-hover.at)/1140);
 ctx.save();ctx.globalAlpha=.84*clamp((1-u)*3);ctx.fillStyle='#ff756b';
 ctx.strokeStyle='#ff493f';ctx.lineWidth=1;
 const w=r.width+8,h=r.height+8,x=r.left-4,y=r.top-4;
 ctx.setLineDash([smooth(clamp(u*2.5))*(w+h)*2,2*(w+h)+2]);
 ctx.strokeRect(x,y,w,h);cross(x,y,3);cross(x+w,y+h,3);ctx.restore();
 let i=0;
 for(const c of cursors){
  if(c.job||c.i>=N)continue;
  const f=clamp((1-u)*4);
  c.tx=mix(c.tx,x+(i?w:0),f);c.ty=mix(c.ty,y+(i?h:0),f);c.ta=.94;
  if(++i===2)break;
 }
}

function measure(){
 dirty=false;
 const y=Math.max(0,scrollY),diff=y-lastY;
 if(reflow)mapText();
 const hh=hero.offsetHeight,den=Math.max(1,document.documentElement.scrollHeight-H);
 const boxes=sections.map(rect),entries=linked||noMotion?null:scenes.map(s=>rect(s.parent)),lt=rect(line);
 portraitFrame=y<hh?rect($('.visual')):null;
 if(diff!==0){
  hover=null;energy=clamp(Math.abs(diff)/70);
  for(const c of cursors)c.y-=Math.sign(diff)*Math.min(48,Math.abs(diff)*.35)
 }
 if(!linked&&y>28&&now-introStart<6600){
  introStart=-9000;finishGroup(scenes[0]);$('.topbar').style.opacity='';root.classList.remove('burst')
 }
 let next=0;
 boxes.forEach((b,i)=>{if(b.top<H*.44)next=i});
 if(y>=den-5)next=sections.length-1;
 if(next!==current||!chapter.dataset.started){
  current=next;chapter.dataset.started='yes';
  chapter.textContent=current?links[current-1].textContent:'Intro';
  links.forEach((link,i)=>{
   link.classList.toggle('active',i+1===current);
   if(i+1===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
  })
 }
 bar.classList.toggle('subtle',!noMotion&&!linked&&current!==0&&current!==sections.length-1&&Math.abs(diff)>2);
 if(!linked){if(current===sections.length-1){if(!closing)closing=now+1380}else closing=0;}
 style($('#progress'),'width',clamp(y/den)*100+'%');
 const shift=noMotion||W<=960?0:clamp(y/hh)*hh;
 style(hero,'--mastY',shift*-.24+'px');style(hero,'--mastA',1-clamp(shift/hh*2.3));
 style(hero,'--photoY',Math.min(22,shift*.043)+'px');
 style(hero,'--bioY',-shift*.055+'px');style(hero,'--asideY',shift*.018+'px');
 style(line,'--length',noMotion?1:clamp((H*.64-lt.top)/lt.height));
 lastY=y;
 if(noMotion||linked)return;
 scenes.forEach((g,i)=>{
  if(!i)return;
  if(!g.section&&now-introStart<3600){waitingForRows=true;return}
  const b=entries[i];
  if(!b.width||b.top>H*1.32||b.bottom<-.34*H){
   if(g.state==='playing')finishGroup(g);
   return
  }
  if(b.bottom>0&&b.top<H*.985&&g.state==='ready'){
   let base=W<=960?Math.min(210,g.base):g.base;
   if(W>960&&g.parent.classList.contains('skill-card')){
    const n=skillGroups.indexOf(g);
    if(n>=4&&skillGroups[0].state==='playing'){
     base+=Math.max(0,skillGroups[0].time+2440-now);
    }
   }
   begin(g,now,Math.round(base*(b.top<H*.14?.45:1)));
  }
 })
}
function setupGuides(elapsed){
 if(elapsed<1370||elapsed>2770)return;
 const fill=smooth(clamp((elapsed-1400)/720));
 const fade=1-smooth(clamp((elapsed-2210)/470));
 ctx.save();
 ctx.fillStyle='#83919d';ctx.globalAlpha=.43*fade;
 ctx.fillRect(0,0,W*fill,H*fill);
 ctx.strokeStyle='#34baff';ctx.globalAlpha=.9*fade;ctx.strokeRect(.5,.5,W*fill,H*fill);
 for(const [n,element] of [$('.topbar'),$('.visual'),$('.bio p'),$('.specialties a'),$('.job'),$('.actions a'),$('.stats')].entries()){
  const b=rect(element),p=clamp((elapsed-1420-n*21)/320);
  if(b.top>=H||b.width<1)continue;
  const w=b.width*smooth(p);
  ctx.globalAlpha=fade*(n===1?.82:.61);
  ctx.fillStyle=n===1?'#09090b':'#161b21';
  ctx.fillRect(b.left,b.top,w,b.height);
  ctx.globalAlpha=fade*p;ctx.strokeRect(b.left,b.top,w,b.height);
  ctx.fillStyle='#fff';
  for(const x of [b.left,b.left+w])for(const y of [b.top,b.bottom])cross(x,y,3.8);
 }
 ctx.restore();
}
function paint(t){
 request=0;
 const dt=Math.max(1,Math.min(66,t-last||16));
 if(!linked&&!dirty&&!active.size&&energy<.02&&t-last<34){draw();return}
 now=t;last=now;energy*=.91;
 const drop=!noMotion&&W>960&&scrollY<28?Math.round(H*.078*(1-smooth(clamp((now-introStart-3810)/1530)))):0;
 if(drop!==lift){
   lift=drop;style(hero,'--drop',drop+'px');
   if(!lift)reflow=true;
   dirty=true
 }
 if(dirty)measure();
 ctx.clearRect(0,0,W,H);
 if(noMotion)return;
 const elapsed=now-introStart;
 if(waitingForRows&&elapsed>=3600){waitingForRows=false;queueScroll()}
 if(elapsed>=2590&&root.classList.contains('burst'))root.classList.remove('burst');
 if(energy<.02&&bar.classList.contains('subtle'))bar.classList.remove('subtle');
 if(linked&&elapsed>=0&&elapsed<3290)$('.topbar').style.opacity=clamp((elapsed-2420)/725);
 if(elapsed>=3290&&$('.topbar').style.opacity)$('.topbar').style.opacity='';
 setupGuides(elapsed);targets();activeCount=0;
 const pending=[];let end=0,start=Infinity;
 for(const item of active){
  if(item.group.section===current){end=Math.max(end,item.start+(item.playDuration??item.duration));start=Math.min(start,item.group.time)}
  if(item.start>now)continue;
  const box=rect(item.el);
  if(box.bottom>=0&&box.top<H)activeCount++;
  pending.push([item,box])
 }
 for(const [item,box] of pending)renderItem(item,box);
 const percent=end>now?clamp((now-start)/(end-start)):1;
 style(track,'--played',number(percent));guideHover();drawCursors(dt);draw()
}
function draw(){if(!linked&&!request&&!document.hidden)request=requestAnimationFrame(paint)}
function queueScroll(){dirty=true;draw()}
function resize(){
 reflow=true;W=document.documentElement.clientWidth;H=document.documentElement.clientHeight;compact=W<761;N=compact?8:W<1050?9:12;
 const dpr=Math.min(1.75,devicePixelRatio||1);
 canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 for(const item of active)item.lines=null;
 fit();queueScroll()
}
function startIntro(){
 if(noMotion)return;
 root.classList.add('burst');introStart=performance.now();closing=0;hover=null;
 for(const c of cursors){c.x=W*.565;c.y=H*.486;c.alpha=0}
 for(const g of scenes)if(!g.section)resetGroup(g);
 begin(scenes[0],introStart);
 $('.topbar').style.opacity='';queueScroll()
}
function setMotion(off,persist=false){
 root.classList.remove('burst');noMotion=off;introStart=-9000;hover=null;trail.length=0;
 document.documentElement.classList.toggle('motion-disabled',off);
 root.classList.toggle('motion-off',off);
 motion.title=off?'Enable motion':'Pause motion';motion.setAttribute('aria-label',motion.title);
 motion.setAttribute('aria-pressed',String(off));
 $('#mode-label').textContent=off?'Cinematic mode':'Professional mode';
 $('#mode-label').setAttribute('aria-label',off?'Enable cinematic mode':'Enable professional mode');
 if(persist)try{localStorage.setItem('kn-motion-mode',off?'professional':'cinematic')}catch{}
 $('.topbar').style.opacity='';style(track,'--played',1);
 scenes.forEach((g,i)=>{if(off||!i||g.state==='playing')finishGroup(g);else if(g.state==='ready')resetGroup(g)});
 for(const key of ['rx','ry','px','py'])hero.style.removeProperty('--'+key);
 queueScroll()
}
motion.onclick=()=>setMotion(!noMotion,true);
$('#mode-label').onclick=()=>setMotion(!noMotion,true);
reduce.addEventListener('change',e=>{if(!linked)setMotion(e.matches)});
$('#replay').onclick=()=>{
 closeMenu();if(noMotion)setMotion(false);
 if(!current){
  if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);
  scrollTo({top:0,behavior:'instant'});startIntro();return
 }
 const section=sections[current],b=rect(section);
 if(b.top>H*.27||b.bottom<H*.52)section.scrollIntoView({behavior:'instant'});
 for(const g of scenes)if(g.section===current)resetGroup(g);
 if(section.id==='contact')closing=performance.now()+1380;
 hover=null;queueScroll()
};
window.addEventListener('pointermove',e=>{
 if(linked||noMotion||e.pointerType==='touch')return;
 const at=performance.now(),dx=e.clientX-mouse.x,dy=e.clientY-mouse.y;
 if(Math.hypot(dx,dy)>9&&at-mouse.at>40){
  mouse={x:e.clientX,y:e.clientY,at};
  trail.push({...mouse,color:colors[Math.floor(at/43)%colors.length]});
 }
 if(portraitFrame&&!compact){
  const x=e.clientX/W-.5,y=e.clientY/H-.5;
  style(hero,'--rx',-4*y+'deg');style(hero,'--ry',6*x+'deg');
  style(hero,'--px',7*x+'px');style(hero,'--py',-2+4*y+'px')
 }
},{passive:true});
document.addEventListener('pointerover',e=>{
 if(linked||noMotion||e.pointerType==='touch')return;
 const el=e.target.closest('.skill-card,.project-card,.article-link,.credential,.principle,.specialties a,.role-row,.socials a,.tab-btn,.filter-btn,.actions a,.linkline a');
 if(el&&el!==hover?.el)hover={el,at:performance.now()};
 else if(!el)hover=null
});
document.addEventListener('toggle',e=>{if(e.target.matches('details')){reflow=true;queueScroll()}},true);
document.addEventListener('focusin',e=>{
 if(linked||!e.target.matches(':focus-visible'))return;
 for(const g of scenes)if(g.items.some(item=>item.el.contains(e.target)))finishGroup(g);
 queueScroll()
});
window.addEventListener('scroll',queueScroll,{passive:true});
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)queueScroll()});
document.fonts.ready.then(()=>{for(const item of active)item.lines=null;resize()});
resize();setMotion(noMotion);
if(!linked&&(!location.hash||location.hash==='#home')&&scrollY<8&&!noMotion)startIntro();
document.documentElement.classList.remove('starting');
const menu=$('#menu'),nav=$('#navigation');
function closeMenu(){
 menu.setAttribute('aria-expanded','false');nav.classList.remove('open')
}
menu.addEventListener('click',()=>{
 const open=menu.getAttribute('aria-expanded')!=='true';
 menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)
});
document.addEventListener('click',e=>{
 if(!menu.contains(e.target))closeMenu()
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}
});
const moduleContent=[['Model Sandbox','Inspects local safetensors checkpoints and checks file integrity within an isolated loading workflow, without executing arbitrary model code.'],['Adversarial Fuzzer','Generates baseline, edge-case and trigger-word prompts to compare model responses within the forensic workflow.'],['Activation Tracker','Uses PyTorch forward hooks to observe hidden-layer responses and visualize anomalous activation intensity for further analysis.'],['Forensic Desktop UI','Presents analysis in an offline PyQt6 desktop interface, with heatmaps and automated PDF security-report export.']];
const moduleButtons=all('[data-module]');
function selectModule(i,focus=false){
 reflow=true;
 moduleButtons.forEach((btn,j)=>{
  btn.setAttribute('aria-selected',String(i===j));btn.tabIndex=i===j?0:-1;
 });
 $('#module-title').textContent=moduleContent[i][0];
 $('#module-desc').textContent=moduleContent[i][1];
 $('#module-info').setAttribute('aria-labelledby','tab-'+i);
 if(focus)moduleButtons[i].focus();
 if(!noMotion){
  const g=lookups.get($('#module-title')).group;
  resetGroup(g);begin(g,performance.now()-200);
 }
 queueScroll()
}
moduleButtons.forEach((btn,i)=>{
 btn.addEventListener('click',()=>selectModule(i));
 btn.addEventListener('keydown',e=>{
  const length=moduleButtons.length;
  const map={ArrowRight:(i+1)%length,ArrowLeft:(i+length-1)%length,Home:0,End:length-1};
  if(!(e.key in map))return;
  e.preventDefault();selectModule(map[e.key],true)
 })
});
const filters=all('[data-filter]');
filters.forEach(btn=>btn.addEventListener('click',()=>{
 reflow=true;const f=btn.dataset.filter;$('#skills-matrix').classList.toggle('filtered',f!=='all');
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
 let i=0;
 skillGroups.forEach(g=>{
  const card=g.parent;
  card.hidden=f!=='all'&&!card.dataset.categories.split(' ').includes(f);
  if(!noMotion){
   resetGroup(g);
   if(!card.hidden)begin(g,performance.now()-150+(i++%4)*170)
  }
 });
 queueScroll()
}));
$('#copy-email').addEventListener('click',async()=>{
 const email=$('.mail').textContent,status=$('#copy-status');
 try{
  await navigator.clipboard.writeText(email);
  status.textContent='Email copied.'
 }catch{
  const ta=document.createElement('textarea');
  ta.value=email;ta.style.position='fixed';ta.style.left='-2000px';
  document.body.appendChild(ta);ta.select();let ok=false;
  try{ok=document.execCommand('copy')}catch{}
  ta.remove();status.textContent=ok?'Email copied.':email
 }
});
// The guided pass and the comparison share one layout-aware scroll track.
// Manual scroll uses the same scene definitions and triggers them on entry.
{
  const epoch = 16000;
  const tourDuration = 73.13, tourTimeScale = 45/tourDuration;
  const times = {
    home:0, about:6.22, projects:12.35, skills:32.42, experience:45.7,
    research:51.54, credentials:56.6, contact:61.51
  };
  const groupCues = [
    ['.about-copy',7.06],['.principle',8.72,.44],
    ['.feature-top',14.52],['.specs>div',16.94,.53],
    ['.feature-tabs',18.92],['.tab-panel',21.08],['.linkline',23.03],
    ['.project-card',26.88,2.22],['.project-card .tags',30.25,.67],
    ['.filters',33.34],['.skill-card',36.37,.79],
    ['.role-row',46.36,1.04],['.featured-article',51.96],['.article-link',52.62,.49],
    ['.credential',57.12,.47],['.education article',58.96,.46]
  ];
  for(const group of scenes) {
    let at = times[sections[group.section].id];
    for(const [selector,first,interval=0] of groupCues){
      if(group.parent.matches(selector)){
        at = first+all(selector).indexOf(group.parent)*interval;
        break;
      }
    }
    if(group.parent.matches('.skill-card')){
      const n=skillGroups.indexOf(group);
      at=n<4?36.4+n*.73:[41.76,41.89,42.41,42.76][n-4];
      // The first row is outlined as a second pass after all four titles.
      const outline=group.items.find(item=>item.kind==='trace');
      if(n>0&&n<4)outline.duration=720;
      if(n<4)outline.tourDelay=1000*([40.46,39.18,39.43,39.69][n]-at);
      else outline.tourDelay=1570;
    }
    group.at = at;
    group.span = Math.max(...group.items.map(item=>(item.tourDelay??item.delay)+item.duration))/1000;
    group.desktopAt = at;
    group.until = at+group.span;
  }

  let cues,prev=-100;
  function plan(){
    // Stacked mobile sections need their own scroll route. Schedule each
    // reveal when its actual element enters the viewport, not a desktop row.
    if(W<=960){
      const end=Math.max(0,document.documentElement.scrollHeight-H);
      const starts=[0,10,19,34,47,55,61,67];
      const position=el=>Math.max(0,Math.min(end,rect(el).top+scrollY-H*.14));
      cues=[[0,0],[4.8,0],...sections.slice(1).map((el,i)=>[starts[i+1],position(el)]),[71.5,end],[74,end]];
      for(let i=1;i<cues.length;i++)cues[i][1]=Math.max(cues[i-1][1],cues[i][1]);
      const entering=y=>{
        if(y<=0)return 0;
        for(let i=1;i<cues.length;i++){
          const [a,y0]=cues[i-1],[b,y1]=cues[i];
          if(y<=y1&&y1>y0){
            const x=clamp((y-y0)/(y1-y0));
            let lo=0,hi=1;
            for(let j=0;j<12;j++){const m=(lo+hi)/2;if(.4*m+.6*smooth(m)<x)lo=m;else hi=m}
            return mix(a,b,(lo+hi)/2);
          }
        }
        return 71.5;
      };
      for(const group of scenes){
        const span=group.span*tourSceneRatio(group);
        const entry=group===scenes[0]?0:entering(rect(group.parent).top+scrollY-H*.86);
        group.at=Math.max(0,Math.min(entry,tourDuration-span));
        group.until=group.at+span;
      }
      return;
    }
    for(const group of scenes){group.at=group.desktopAt;group.until=group.at+group.span}
    // Pin scroll landmarks to the real headings, including after font loading.
    const pos=(selector,fraction)=>rect($(selector)).top+scrollY-fraction*H;
    const head=(name,fraction)=>pos('#'+name+' .section-head',fraction);
    const end=document.documentElement.scrollHeight-H;
    cues=[
      [0,0],[5.48,0],[6.13,head('about',.95)],[7.17,head('about',.712)],
      [10.46,head('about',.487)],[11,head('about',.477)],[13.14,head('projects',.80)],
      [14.7,head('projects',.619)],[16.76,head('projects',.448)],
      [18.75,head('projects',.36)],[20.55,head('projects',.277)],
      [21.45,pos('.feature-tabs',.812)],[22.76,pos('.feature-tabs',.69)],[24.42,pos('.feature-tabs',.55)],
      [26.25,pos('.project-grid',.95)],[28.61,pos('.project-grid',.765)],
      [29.53,pos('.project-grid',.68)],[31.2,pos('.project-grid',.535)],[32.9,head('skills',.825)],
      [35.9,head('skills',.676)],[37.47,head('skills',.597)],
      [39.61,head('skills',.477)],[41.16,head('skills',.318)],
      [43.29,head('skills',.153)],[45.4,pos('.matrix',.065)],
      [46.57,head('experience',.17)],[47.7,head('experience',.12)],
      [50.88,head('research',.91)],[52.18,head('research',.16)],
      [54.96,head('research',.085)],[55.8,head('research',.085)],
      [57.32,head('credentials',.16)],[59.88,head('credentials',.08)],
      [61.06,head('credentials',.08)],[62.36,pos('#contact .eyebrow',.78)],
      [64.58,pos('#contact .eyebrow',.507)],[67.25,end],[74,end]
    ];
    // Keep the route monotone even if the card text wraps differently.
    for(let i=1;i<cues.length;i++)cues[i][1]=Math.max(cues[i-1][1],Math.min(end,cues[i][1]));
  }
  function seek(sec){
    if(!cues)plan();
    if(prev===sec)return;
    const gap=sec-prev;
    const jump=gap<0||gap>.22;
    const i=cues.findIndex(p=>p[0]>sec);
    const [a,y0]=cues[i-1], [b,y1]=cues[i];
    const u=clamp((sec-a)/(b-a));
    const top=mix(y0,y1,.4*u+.6*smooth(u));
    if(Math.abs(top-scrollY)>=.5)scrollTo({top,behavior:'instant'});
    introStart=epoch;
    root.classList.toggle('burst',sec<2.59);
    if(sec>=50&&sec<58)style(root,'--clock',-sec+'s');
    const closingAt=W<=960?68:66.06;
    closing=sec>=closingAt ? epoch+closingAt*1000 : 0;
    const t=epoch+sec*1000;
    if(jump){
      for(const g of scenes)if(g.state==='playing')resetGroup(g);
      for(const c of cursors){c.alpha=0;c.x=W/2;c.y=H/2}
      lastY=scrollY;energy=0;
    }
    for(const g of scenes){
      if(sec>=tourDuration||sec>=g.until){
        if(g.state!=='finished')finishGroup(g);
      }else if(sec>=g.at){
        if(g.state!=='playing'){resetGroup(g);begin(g,epoch+g.at*1000)}
      }else if(g.state!=='ready'||prev<0)resetGroup(g)
    }
    if(jump){
      now=t;measure();targets();
      for(const c of cursors){c.x=c.tx;c.y=c.ty;c.alpha=c.ta}
      last=t-60;
    }
    dirty=true;paint(t);prev=sec;
  }
  const relayout=()=>{cues=null;prev=-100;resize()};
  if(embedded)window.review={seek,relayout};
  else{
    let playID=0,tourSeconds=0,lastStamp=0,flight=0,dest=0,wheelTime=0;
    function stopFlight(){
      cancelAnimationFrame(flight);flight=0;
    }
    function coast(stamp){
      const dy=dest-scrollY;
      const k=1-Math.exp(-Math.min(55,Math.max(1,stamp-wheelTime))/90);
      wheelTime=stamp;
      const next=Math.abs(dy)<6?dest:scrollY+k*dy,from=scrollY;
      scrollTo({top:next,behavior:'instant'});
      flight=Math.abs(dy)<6||scrollY===from?0:requestAnimationFrame(coast);
    }
    function stopTour(){
      if(!linked)return;
      cancelAnimationFrame(playID);playID=0;linked=false;
      const t=performance.now(),offset=t-now;
      introStart+=offset;if(closing)closing+=offset;
      for(const item of active)item.start+=offset;
      for(const g of scenes)if(g.state==='playing'){g.time+=offset;g.end+=offset}
      now=last=t;lastStamp=0;
      document.documentElement.classList.remove('linked');
      tour.textContent='Play tour';tour.title='Play the full scroll tour';
      tour.setAttribute('aria-pressed','false');root.style.removeProperty('--clock');
      resize();
    }
    function progress(stamp){
      if(!linked)return;
      // Keep the original choreography in a shorter guided pass.
      // Use real elapsed time so slow frames do not extend the tour duration.
      const elapsed=lastStamp?Math.max(0,stamp-lastStamp):0;
      lastStamp=stamp;
      tourSeconds=Math.min(tourDuration,tourSeconds+elapsed/(1000*tourTimeScale));
      seek(tourSeconds);
      if(tourSeconds>=tourDuration){stopTour();return}
      playID=requestAnimationFrame(progress);
    }
    tour.onclick=()=>{
      if(linked){stopTour();return}
      stopFlight();closeMenu();
      if(noMotion)setMotion(false);
      if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);
      if(filters[0].getAttribute('aria-pressed')!=='true')filters[0].click();
      if(moduleButtons[0].getAttribute('aria-selected')!=='true')selectModule(0);
      cancelAnimationFrame(request);request=0;linked=true;
      hover=null;trail.length=0;waitingForRows=false;
      for(const key of ['rx','ry','px','py'])hero.style.removeProperty('--'+key);
      document.documentElement.classList.add('linked');
      tour.textContent='Stop tour';tour.title='Return to manual scrolling';
      tour.setAttribute('aria-pressed','true');
      relayout();tourSeconds=0;lastStamp=performance.now();seek(0);playID=requestAnimationFrame(progress);
    };
    window.stopPortfolioTour=stopTour;
    window.addEventListener('resize',()=>{if(linked)relayout()});
    document.addEventListener('visibilitychange',()=>{
      if(!linked)return;
      if(document.hidden){lastStamp=0;cancelAnimationFrame(playID);playID=0}
      else if(!playID){lastStamp=performance.now();playID=requestAnimationFrame(progress)}
    });
    function takeOver(e){
      stopFlight();if(!tour.contains(e.target))stopTour();
    }
    document.addEventListener('pointerdown',takeOver,true);
    document.addEventListener('click',takeOver,true);
    document.addEventListener('keydown',e=>{
      if(['Escape','PageUp','PageDown','Home','End','ArrowUp','ArrowDown','Tab',' '].includes(e.key)){
        stopFlight();if(e.key!==' '||e.target!==tour)stopTour();
      }
    });
    reduce.addEventListener('change',e=>{stopFlight();if(linked){stopTour();setMotion(e.matches)}});
    // Preserve precise touchpad deltas, modified wheel gestures and native
    // scrolling at the boundaries. Ease discrete mouse-wheel steps only.
    window.addEventListener('wheel',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented||!e.deltaY)return;
      stopTour();
      if(noMotion||compact||!e.cancelable||e.deltaX||(!e.deltaMode&&Math.abs(e.deltaY)<70)){
        stopFlight();return;
      }
      const direction=Math.sign(e.deltaY),limit=document.documentElement.scrollHeight-H;
      if((scrollY<=0&&direction<0)||(scrollY>=limit-1&&direction>0)){stopFlight();return}
      e.preventDefault();
      if(!flight||Math.sign(dest-scrollY)!==direction)dest=scrollY;
      dest=Math.min(limit,Math.max(0,dest+e.deltaY*(e.deltaMode===1?24:e.deltaMode===2?H:1)));
      if(!flight){wheelTime=performance.now();flight=requestAnimationFrame(coast)}
    },{passive:false});
  }
}

})();
