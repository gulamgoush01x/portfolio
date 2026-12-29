'use strict';
(() => {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const replay=document.querySelector('#replay-burn');
  if(!replay)return;
  const root=document.documentElement;root.classList.add('motion-ready');
  let playCleanup=null;
  const rand=(i)=>{const z=Math.sin(i*127.1+311.7)*43758.5453123;return z-Math.floor(z)};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const passage=document.querySelector('#sunset-passage');
  const progress=()=>{const max=root.scrollHeight-innerHeight;const p=max>0?clamp(scrollY/max,0,1):0;root.style.setProperty('--read-progress',`${100*p}%`);if(motion.matches)return;root.style.setProperty('--world-sun-y',`${9+72*p}vh`);root.style.setProperty('--world-night',String(p*.84));root.style.setProperty('--ridge-back-shift',`${p*40}px`);root.style.setProperty('--ridge-front-shift',`${p*76}px`);if(passage){const r=passage.getBoundingClientRect(),v=clamp((innerHeight-r.top)/(innerHeight+r.height),0,1);passage.style.setProperty('--sun-y',`${11+v*68}%`);passage.style.setProperty('--night',String(v*.8));passage.style.setProperty('--haze',String(.68-v*.45));passage.style.setProperty('--far-shift',`${v*12}px`);passage.style.setProperty('--mid-shift',`${v*21}px`)}};
  let scrolling=false;addEventListener('scroll',()=>{if(!scrolling){scrolling=true;requestAnimationFrame(()=>{progress();scrolling=false})}},{passive:true});progress();
  if(!motion.matches)document.querySelectorAll('.project, .featured').forEach(card=>{
    card.addEventListener('pointermove',(e)=>{if(e.pointerType==='touch')return;const b=card.getBoundingClientRect();card.style.setProperty('--light-x',`${clamp(100*(e.clientX-b.left)/b.width,0,100)}%`);card.style.setProperty('--light-y',`${clamp(100*(e.clientY-b.top)/b.height,0,100)}%`)},{passive:true});
  });
  if(!motion.matches&&'IntersectionObserver' in window){const io=new IntersectionObserver((entries)=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('motion-reveal');io.unobserve(e.target)}})},{rootMargin:'0px 0px -3% 0px',threshold:.05});document.querySelectorAll('.section-head,.featured,.project,.about-grid>div,.stack-grid>div,.contact-inner>div').forEach((el,i)=>{el.style.setProperty('--reveal-delay',`${i%3*65}ms`);io.observe(el)});}
  // The paper is a textured sheet. A moving irregular burn front exposes the real page.
  function play(gate=false){
    if(playCleanup)return;
    const canvas=document.createElement('canvas');canvas.id='paper-burn';canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
    const skip=document.createElement('button');skip.id='paper-skip';skip.type='button';skip.textContent=gate?'Enter Portfolio':'Skip animation';skip.classList.toggle('enter-gate',gate);skip.setAttribute('aria-label',gate?'Enter Portfolio':'Skip animation');
    document.body.append(canvas,skip);
    let W=0,H=0,d=1,raf=0,prev=0,start=0,done=false,waiting=gate,particles=[];
    const covered=[...document.querySelectorAll('body > header, body > main, body > footer, body > .skip')];covered.forEach(el=>el.inert=true);root.classList.add('paper-intro-open');skip.focus({preventScroll:true});
    const noise=document.createElement('canvas');noise.width=128;noise.height=128;
    const n=noise.getContext('2d');const texture=n.createImageData(128,128);
    for(let i=0;i<128*128;i++){const c=rand(i+42);texture.data[i*4]=c>.55?238:36;texture.data[i*4+1]=c>.55?209:24;texture.data[i*4+2]=c>.55?183:17;texture.data[i*4+3]=Math.round(rand(i+77)*24)}n.putImageData(texture,0,0);
    let pattern;
    function resize(){W=innerWidth;H=innerHeight;d=Math.min(1.6,devicePixelRatio||1);canvas.width=Math.ceil(W*d);canvas.height=Math.ceil(H*d);ctx.setTransform(d,0,0,d,0,0);pattern=ctx.createPattern(noise,'repeat');if(waiting){cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}}
    const finish=()=>{if(done)return;done=true;cancelAnimationFrame(raf);removeEventListener('resize',resize);removeEventListener('keydown',onKey);motion.removeEventListener?.('change',onMotion);canvas.remove();skip.remove();covered.forEach(el=>el.inert=false);root.classList.remove('paper-intro-open');replay.hidden=motion.matches;playCleanup=null;progress();if(gate){const main=document.querySelector('main');main.setAttribute('tabindex','-1');main.focus({preventScroll:true})}else replay.focus({preventScroll:true})};
    const onMotion=()=>{if(motion.matches&&!waiting)finish()};const onKey=e=>{if(e.key==='Escape')finish()};
    const startBurn=()=>{if(!waiting){finish();return}if(motion.matches){finish();return}waiting=false;skip.classList.remove('enter-gate');skip.textContent='Skip animation';skip.setAttribute('aria-label','Skip animation');start=0;prev=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);setTimeout(()=>{if(!done&&!waiting)finish()},7400)};
    playCleanup=finish;skip.addEventListener('click',startBurn);addEventListener('keydown',onKey);addEventListener('resize',resize,{passive:true});motion.addEventListener?.('change',onMotion);resize();
    const ragged=(y,p)=>{
      const k=y/H,amp=clamp(W*.047,18,58);
      return -W*.17+p*W*1.44+(k-.5)*W*.24 +amp*(.61*Math.sin(k*21+p*6)+.32*Math.sin(k*53-p*8)+.19*Math.sin(k*137+p*13)+.08*Math.sin(k*307-p*11));
    };
    function trace(p,offset=0,close=false){const step=Math.max(2,H/220);ctx.beginPath();ctx.moveTo(ragged(0,p)+offset,0);for(let y=step;y<H;y+=step)ctx.lineTo(ragged(y,p)+offset,y);ctx.lineTo(ragged(H,p)+offset,H);if(close){ctx.lineTo(W+150,H+50);ctx.lineTo(W+150,-50);ctx.closePath()}}
    function frame(t){if(done)return;if(!start){start=t;prev=t}const dt=Math.min(45,t-prev);prev=t;
      let elapsed=waiting?0:t-start;const raw=clamp((elapsed-200)/4900,0,1);const p=raw*raw*(3-2*raw);
      ctx.clearRect(0,0,W,H);
      // Draw an irregularly cut sheet with fibrous grain and shadows.
      ctx.save();trace(p,0,true);ctx.clip();
      let g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#c7ae98');g.addColorStop(.42,'#e4cfb5');g.addColorStop(1,'#a68772');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      ctx.fillStyle=pattern;ctx.fillRect(0,0,W,H);
      const vignette=ctx.createRadialGradient(W*.54,H*.44,Math.min(W,H)*.08,W*.54,H*.44,Math.max(W,H)*.72);vignette.addColorStop(0,'rgba(255,245,217,.14)');vignette.addColorStop(1,'rgba(55,22,18,.25)');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);
      ctx.strokeStyle='#593a30';ctx.lineWidth=1;const inset=Math.max(18,Math.min(W,H)*.045);ctx.strokeRect(inset,inset,W-2*inset,H-2*inset);
      const title=clamp(W*.079,32,94);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#3b201d';ctx.font=`italic ${title}px Georgia, serif`;ctx.fillText('Aarav Siddiqui',W/2,H*.46, W-inset*2-10);
      ctx.font=`600 ${clamp(W*.013,10,15)}px system-ui`;ctx.fillStyle='#5a382e';ctx.fillText('AI & ML  /  PORTFOLIO',W/2,H*.46+title*.76);
      ctx.beginPath();ctx.moveTo(W*.36,H*.46+title*1.10);ctx.lineTo(W*.64,H*.46+title*1.10);ctx.strokeStyle='#6d4637a0';ctx.stroke();
      // Layered char, ember orange and fine white-orange burning fibres.
      trace(p,18);ctx.strokeStyle='#614032';ctx.lineWidth=40;ctx.globalAlpha=.8;ctx.stroke();ctx.globalAlpha=1;
      trace(p,8);ctx.strokeStyle='#211516';ctx.lineWidth=23;ctx.stroke();
      trace(p,1);ctx.shadowBlur=24;ctx.shadowColor='#f16821';ctx.strokeStyle='#ab351d';ctx.lineWidth=10;ctx.stroke();
      trace(p,1);ctx.shadowBlur=13;ctx.shadowColor='#ffb25c';ctx.strokeStyle='#e97e38';ctx.lineWidth=4;ctx.stroke();
      trace(p,1);ctx.shadowBlur=4;ctx.shadowColor='#ffc076';ctx.strokeStyle='#ffe0a1';ctx.lineWidth=1.3;ctx.stroke();
      ctx.restore();
      // Embers peel away from the front into the already-revealed side.
      if(raw>0&&raw<1){const count=W<640?3:6;for(let j=0;j<count;j++){const y=Math.random()*H,x=ragged(y,p);if(x>-20&&x<W+20)particles.push({x,y,vx:-.035-Math.random()*.16,vy:-.05-Math.random()*.12,size:.6+Math.random()*1.8,life:350+Math.random()*550,age:0})}}
      ctx.save();ctx.globalCompositeOperation='source-over';particles=particles.filter(q=>q.age<q.life&&q.x>-60&&q.y>-60);for(const q of particles){q.age+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;ctx.globalAlpha=Math.max(0,1-q.age/q.life);ctx.fillStyle=q.age<120?'#ffe2a4':'#e57a42';ctx.shadowColor='#e9763a';ctx.shadowBlur=7;ctx.beginPath();ctx.arc(q.x,q.y,q.size*(1-q.age/q.life*.5),0,Math.PI*2);ctx.fill()}ctx.restore();
      if((raw>=1&&particles.length===0)||elapsed>6600){finish();return}if(!waiting)raf=requestAnimationFrame(frame)
    }
    cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
    // A paused gate can wait indefinitely for the user; a playing animation has a failsafe.
    if(!gate)setTimeout(()=>{if(!done)finish()},7400);
  }
  replay.hidden=motion.matches;replay.addEventListener('click',()=>{window.scrollTo({top:0,behavior:'instant'});play(false)});
  if(!location.hash||location.hash==='#home'||location.hash==='#main')play(true);
})();
