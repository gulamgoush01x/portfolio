'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const menu=document.querySelector('#menu-toggle'), links=document.querySelector('#navlinks');
menu.addEventListener('click',()=>{const open=links.classList.toggle('open'); menu.setAttribute('aria-expanded',String(open)); menu.textContent=open?'Close':'Menu'});
links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='Menu'}));
const navLinks=[...links.querySelectorAll('a')]; const sections=[...document.querySelectorAll('main section[id]')];
if('IntersectionObserver' in window){const o=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id))}}},{rootMargin:'-20% 0px -55% 0px'});sections.forEach(s=>o.observe(s));}
const scene=document.querySelector('#scene'),portrait=document.querySelector('#portrait'),canvas=document.querySelector('#orbit'),ctx=canvas.getContext('2d');
let w=0,h=0,rx=0,ry=0,px=0,py=0,visible=true;
const size=()=>{const b=scene.getBoundingClientRect();w=b.width;h=b.height;const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);if(reduced)draw(0)};
const project=(x,y,z,a,b)=>{const c=Math.cos(a),s=Math.sin(a),d=Math.cos(b),t=Math.sin(b);const X=x*c+z*s,Z=z*c-x*s,Y=y*d-Z*t,ZZ=y*t+Z*d;const perspective=560/(560+ZZ); return [w/2+X*perspective,h/2+Y*perspective,ZZ]};
function draw(time){ctx.clearRect(0,0,w,h);const scale=Math.min(w,h)*.38; const rot=time*.00018+rx; const pitch=.38+ry;
 for(let ring=0;ring<5;ring++){ctx.beginPath();for(let i=0;i<=144;i++){const a=i/144*Math.PI*2;const phi=(ring-2)*.32;const X=scale*Math.cos(a)*Math.cos(phi),Y=scale*Math.sin(phi),Z=scale*Math.sin(a)*Math.cos(phi);const p=project(X,Y,Z,rot,pitch);if(i===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);}ctx.strokeStyle='rgba(216,137,165,'+(ring===2?.40:.18)+')';ctx.lineWidth=1;ctx.stroke()}
 for(let j=0;j<5;j++){ctx.beginPath();const longitude=j*Math.PI/5;for(let i=0;i<=144;i++){const a=i/144*Math.PI*2;const p=project(scale*Math.cos(a)*Math.cos(longitude),scale*Math.sin(a),scale*Math.cos(a)*Math.sin(longitude),rot,pitch);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);}ctx.strokeStyle='rgba(237,166,188,.23)';ctx.stroke()}
 for(let i=0;i<22;i++){const a=i*2.399963,b=Math.acos(1-2*(i+.5)/22);const p=project(scale*Math.sin(b)*Math.cos(a),scale*Math.cos(b),scale*Math.sin(b)*Math.sin(a),rot,pitch);ctx.beginPath();ctx.arc(p[0],p[1],p[2]<0?2.3:1.3,0,Math.PI*2);ctx.fillStyle=p[2]<0?'rgba(252,185,209,.85)':'rgba(194,119,146,.32)';ctx.fill()}
}
function animate(t){rx+=(px-rx)*.035;ry+=(py-ry)*.035;if(visible)draw(t);requestAnimationFrame(animate)}
if(!reduced){scene.addEventListener('pointermove',e=>{const r=scene.getBoundingClientRect();px=(e.clientX-r.left-r.width/2)/r.width;py=(e.clientY-r.top-r.height/2)/r.height});scene.addEventListener('pointerleave',()=>{px=0;py=0});document.querySelectorAll('.tilt').forEach(card=>{card.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=card.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/r.width,y=(e.clientY-r.top-r.height/2)/r.height;card.style.transform='perspective(1200px) rotateX('+(-y*4)+'deg) rotateY('+(x*4)+'deg)'});card.addEventListener('pointerleave',()=>card.style.transform='')});requestAnimationFrame(animate)}
if('IntersectionObserver' in window)new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(scene);
new ResizeObserver(size).observe(scene);size();
