import { MathUtils } from './assets/three.module.js';

const section = document.querySelector('.studies');
const scenes = [...section.querySelectorAll('.study')].map(article => {
  const canvas = article.querySelector('canvas');
  return {article, canvas, ctx: canvas.getContext('2d')};
});
const palettes = [
  ['#246888', '#59699e', '#387c78'],
  ['#52416f', '#38716e', '#905e79'],
  ['#365f60', '#68517d', '#935535']
];
const tau = 2 * Math.PI;
function line(ctx, steps, point) {
  ctx.beginPath();
  for(let i=0;i<=steps;i++){
    const [x,y]=point(i/steps);
    if(i) ctx.lineTo(x,y); else ctx.moveTo(x,y);
  }
  ctx.stroke();
}
function bead(ctx,x,y,r) {
  ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
}

// Parallel fibers compress into a modulated speech envelope.
function decoding(ctx, colors, time, scroll) {
  for(let k=0;k<32;k++){
    const v=k/31-.5;
    const track=t=>{
      const a=t*tau;
      const spread=Math.sin(Math.PI*t)**1.25;
      const phase=2*a-time*.55+scroll*2.2;
      return [(t-.5)*650, v*120*spread + Math.sin(phase+v*(4+scroll*2))*64*spread
        + Math.sin(phase*1.6+v*3)*21*spread];
    };
    ctx.strokeStyle=ctx.fillStyle=colors[k%3];
    ctx.globalAlpha=k%6===0?.88:.38;ctx.lineWidth=k%6===0?1.4:.85;
    line(ctx,150,track);
    if(k%3===0){ctx.globalAlpha=.95;bead(ctx,...track((time*.055+k*.137+scroll*.15)%1),2.8);}
  }
  terminals(ctx,colors,time);
}
// The signal starts at the electrode contact and lands at the decoder display.
function terminals(ctx, colors, time) {
  ctx.globalAlpha=1;
  ctx.strokeStyle=ctx.fillStyle=colors[0];
  ctx.lineWidth=1.8;
  ctx.beginPath();
  ctx.arc(-355,0,30,0,tau);ctx.stroke();
  ctx.beginPath();ctx.arc(-355,0,24,0,tau);ctx.stroke();
  for(let i=0;i<7;i++){
    const a=i*tau/6, r=i===6?0:12;
    bead(ctx,-355+Math.cos(a)*r,Math.sin(a)*r,2.5);
  }
  ctx.strokeRect(325,-23,61,46);
  ctx.strokeRect(330,-18,51,36);
  ctx.fillRect(340,-8,26,2);ctx.fillRect(340,-1,18,2);
  ctx.globalAlpha=.5+.5*Math.cos(time*2)**2;ctx.fillRect(340,6,12,2);
  ctx.globalAlpha=1;
  bead(ctx,-325,0,3);bead(ctx,325,0,3);
}
// Nested lobes drift into register around a common calibration axis.
function calibration(ctx,colors,time,scroll){
  for(let k=0;k<27;k++){
    const f=k/26, rotation=time*.09+scroll*1.3+f*1.55;
    const path=t=>{
      const a=t*tau, r=86+29*Math.cos(3*a+f*2+scroll)+11*Math.sin(2*a-f);
      const x=r*Math.cos(a)*(1.35+.32*f), y=r*Math.sin(a)*(.55+.32*f);
      return [1.55*(x*Math.cos(rotation)-y*Math.sin(rotation)),x*Math.sin(rotation)+y*Math.cos(rotation)];
    };
    ctx.strokeStyle=ctx.fillStyle=colors[k%3];ctx.globalAlpha=k%5===0?.85:.38;
    ctx.lineWidth=k%5===0?1.45:.85;line(ctx,184,path);
    if(k%4===0){ctx.globalAlpha=.95;bead(ctx,...path((time*.03+f)%1),2.8);}
  }
}
// Packets follow curved connections through successive inference layers.
function network(ctx,colors,time,scroll){
  const counts=[3,5,7,5,3];
  const node=(i,j)=>[(i-2)*154,(j-(counts[i]-1)/2)*35+8*Math.sin(time*.45+i+j*.7+scroll*3)];
  for(let i=0;i<4;i++){
    for(let j=0;j<counts[i];j++){
      const [x,y]=node(i,j);
      for(let k=0;k<counts[i+1];k++){
        if(Math.abs(j/(counts[i]-1)-k/(counts[i+1]-1))>.42)continue;
        const [endX,endY]=node(i+1,k);
        const edge=t=>[MathUtils.lerp(x,endX,t),MathUtils.lerp(y,endY,t*t*(3-2*t))];
        ctx.strokeStyle=ctx.fillStyle=colors[(j+k)%3];ctx.lineWidth=1;ctx.globalAlpha=.43;
        line(ctx,36,edge);
        if((j+k)%2===0){ctx.globalAlpha=.95;bead(ctx,...edge((time*.24+scroll*.55+i*.21+j*.37)%1),2);}
      }
    }
  }
  counts.forEach((count,i)=>{for(let j=0;j<count;j++){
    const [x,y]=node(i,j);ctx.fillStyle=ctx.strokeStyle=colors[(i+j)%3];ctx.globalAlpha=1;bead(ctx,x,y,3.1);
    ctx.beginPath();ctx.arc(x,y,7,0,tau);ctx.stroke();
  }});
}

const painters=[decoding,calibration,network];
let frame=0,last=0,time=0;
function draw(now){
  frame=0;
  const paused=document.body.classList.contains('motion-paused');
  if(!paused && last)time+=Math.min(64,now-last)/1000;
  last=now;
  const focus=innerHeight*.5, bounds=section.getBoundingClientRect();
  const boxes=scenes.map(s=>s.article.getBoundingClientRect());
  let chapter=-1;
  if(bounds.top<focus && bounds.bottom>focus){
    chapter=boxes.findIndex(box=>box.bottom>focus);
    if(chapter<0)chapter=2;
    if(document.body.dataset.chapter!==String(chapter))document.body.dataset.chapter=chapter;
  }else if('chapter' in document.body.dataset)delete document.body.dataset.chapter;
  let visible=false;
  scenes.forEach(({canvas,ctx},i)=>{
    const rect=canvas.getBoundingClientRect();
    if(rect.bottom<=0 || rect.top>=innerHeight || !rect.width || !rect.height)return;
    visible=true;
    const ratio=Math.min(devicePixelRatio,2);
    const width=Math.round(rect.width*ratio),height=Math.round(rect.height*ratio);
    if(canvas.width!==width || canvas.height!==height){canvas.width=width;canvas.height=height;}
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,width,height);
    const scale=Math.min(width/860,height/330);
    ctx.setTransform(scale,0,0,scale,width/2,height/2);
    const amount=paused?.5:MathUtils.clamp((focus-boxes[i].top)/boxes[i].height,0,1);
    painters[i](ctx,palettes[chapter<0?i:chapter],time,amount);
  });
  if(visible && !paused)schedule();
}
function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
addEventListener('scroll',schedule,{passive:true});
new ResizeObserver(schedule).observe(section);
document.addEventListener('motionchange',schedule);
schedule();
