import { MathUtils } from './assets/three.module.js';

const holder = document.querySelector('#scene');
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
const button = document.querySelector('#motion');
const preference = matchMedia('(prefers-reduced-motion: reduce)');

// Side profile, with a full cortical outline and fine internal sulci.
const folds = [
 'M 39,119 C 35,103 43,89 50,80 C 47,65 58,52 72,50 C 78,35 96,30 110,38 C 122,24 142,27 152,36 C 168,25 189,31 197,43 C 216,37 233,49 235,64 C 252,66 262,81 258,96 C 271,108 267,124 256,132 C 255,148 242,156 228,154 C 220,170 203,175 187,167 C 173,180 155,179 142,168 C 126,179 108,171 102,157 C 85,159 72,148 71,135 C 53,137 42,131 39,119 Z',
 'M 83,51 C 93,43 105,49 109,58 C 116,69 102,76 107,84 C 112,93 129,88 132,99 C 135,110 119,116 124,125 C 129,134 145,127 151,137',
 'M 119,38 C 124,47 139,46 141,56 C 144,66 130,73 136,81 C 141,89 158,81 164,91 C 170,101 154,110 160,119 C 166,128 181,120 187,130',
 'M 156,40 C 163,48 178,46 180,57 C 182,67 168,73 173,82 C 178,91 193,83 200,92 C 207,101 195,110 201,118 C 207,126 220,117 230,124',
 'M 69,83 C 79,74 91,83 89,94 C 87,104 72,107 76,117 C 80,126 94,120 101,129 C 106,137 98,145 92,148',
 'M 103,103 C 109,96 119,101 117,108 M 142,57 C 150,52 159,57 157,65 M 183,67 C 190,61 199,66 197,74',
 'M 84,59 C 79,65 82,72 88,74 M 145,88 C 151,82 159,85 161,90 M 212,94 C 218,87 228,91 229,98',
 'M 114,147 C 123,140 135,145 137,153 M 169,143 C 175,135 185,139 188,146 M 205,142 C 212,136 220,139 222,144',
 'M 243,133 C 251,141 247,153 238,158 C 233,168 221,171 212,166 C 207,177 195,180 184,175 C 180,168 185,160 193,157 C 199,149 210,151 215,145 C 222,138 233,139 243,133 Z',
 'M 148,166 C 144,179 151,187 159,195 C 164,202 160,207 155,211 C 149,205 145,197 139,192 C 132,185 134,174 142,168',
 'M 219,153 C 219,159 214,162 209,160 M 232,149 C 234,155 230,160 225,161',
 'M 57,100 C 62,93 70,94 73,99 M 54,115 C 61,110 67,113 68,119',
 'M 193,45 C 198,52 207,53 211,59 M 228,68 C 221,73 224,81 231,84',
 'M 95,40 C 100,46 107,45 111,42 M 171,34 C 174,40 183,41 188,39',
 'M 78,134 C 82,140 88,141 93,139 M 122,157 C 126,162 134,164 139,160',
];
const paths = [];
const strandCount = 78;
for (let index = 0; index < strandCount; index++) {
    const d = folds[index % folds.length];
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d', d);
    const length = path.getTotalLength();
    const steps = 220;
    const points = Array.from({length: steps+1}, (_,i) => {
      const t = i/steps;
      const p = path.getPointAtLength(t*length);
      const phase = index * 2 * Math.PI / strandCount;
      const angle = t * 2 * Math.PI;
      const radius = 1.62 + .59 * Math.cos(3 * angle + phase);
      const x = radius * Math.cos(2 * angle);
      const y = radius * Math.sin(2 * angle);
      const z = .86 * Math.sin(3 * angle + phase);
      return [p.x-150, p.y-105, 48*(.92*x+.39*z), -48*(.98*y-.19*z)];

    });
    paths.push({points,index});
}
let paused = preference.matches, time = paused ? 9 : 0, last = 0, visible = true, frame = 0;
function draw() {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  const density = Math.min(devicePixelRatio,2);
  if (canvas.width!==Math.round(width*density)||canvas.height!==Math.round(height*density)) {
    canvas.width=Math.round(width*density);canvas.height=Math.round(height*density);
  }
  ctx.setTransform(density,0,0,density,0,0);ctx.clearRect(0,0,width,height);
  ctx.translate(width/2,height/2);const scale=Math.min(height/240,width/310);ctx.scale(scale,scale);
  const cycle=time%18;
  const blend=MathUtils.smoothstep(cycle,4,8)*(1-MathUtils.smoothstep(cycle,13,17));
  ctx.rotate(.08*Math.sin(time*.6));ctx.lineCap='round';ctx.lineJoin='round';
  for (const {points,index} of paths) {
    ctx.globalAlpha = index < folds.length ? .85 : .60 * (1-blend);
    if (ctx.globalAlpha === 0) continue;
    const project = ([x,y,u,v])=>[u+(x-u)*blend,v+(y-v)*blend];
    ctx.beginPath();
    points.forEach((pt,i)=>{const [x,y]=project(pt);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});
    ctx.lineWidth=index===0?.78:.56;
    const palette=['rgba(205,233,196,.68)','rgba(117,205,194,.52)','rgba(153,174,239,.45)','rgba(233,169,135,.43)','rgba(199,162,225,.46)'];
    ctx.strokeStyle=palette[index%palette.length];
    ctx.shadowColor=index%3===0?'#7ed9cc':'#b7a0de';ctx.shadowBlur=0;ctx.stroke();
    const pos=Math.floor(((time*.15+index*.137)%1)*points.length);
    const [x,y]=project(points[pos]);ctx.beginPath();ctx.arc(x,y,.62,0,2*Math.PI);ctx.fillStyle=palette[(index+1)%palette.length].replace(/\.\d+\)/,'.8)');ctx.fill();
  }
}
function tick(now){
  frame=0;if(!visible||document.hidden)return;
  if(last)time+=Math.min(now-last,80)/1000;
  last=now;draw();if(!paused)frame=requestAnimationFrame(tick);
}
function refresh(){
  cancelAnimationFrame(frame);last=0;frame=0;draw();
  button.textContent=paused?'▷ Resume motion':'Ⅱ Pause motion';
  button.setAttribute('aria-pressed',String(paused));
  if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
}
if(ctx){
  holder.append(canvas);holder.classList.add('webgl-ready');
  button.addEventListener('click',()=>{paused=!paused;refresh()});
  preference.addEventListener('change',()=>{paused=preference.matches;if(paused)time=9;refresh()});
  document.addEventListener('visibilitychange',refresh);
  new ResizeObserver(refresh).observe(holder);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(holder);
  refresh();
}
