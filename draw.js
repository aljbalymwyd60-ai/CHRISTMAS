/* The drawing card, copied from ../files/index.html (same brushes, tools and behavior).
   Changes: the file name carries the person's name, and resizing or rotating the
   screen keeps the picture. */
const Draw = { fileName: () => 'christmas-drawing.png', clear() {}, init: initDraw };
const FL=[
 {name:"Snowflake",shape:"flake",glow:"rgba(190,230,255,.95)"},
 {name:"Soft snow",shape:"dot",glow:"rgba(220,240,255,.95)"},
 {name:"Poinsettia",petals:7,shape:"point",center:"#f2c14e",palette:["#ff6b7f","#e63e5a","#ff8c9c","#d12c4a"],glow:"rgba(255,100,120,.9)"},
 {name:"Daisy sunshine",petals:9,shape:"petal",center:"#eda44e",palette:["#ffe9c9","#ffd9a6","#fff6e2","#ffc98f"],glow:"rgba(255,208,150,.9)"},
 {name:"Cherry blossom",petals:5,shape:"notch",center:"#ff8fa8",palette:["#ffb9cc","#ffd3e2","#ffe9f1","#f79fbe"],glow:"rgba(255,164,199,.9)"},
 {name:"Rose velvet",petals:12,shape:"rose",center:"#d94f77",palette:["#ff9fb2","#f77f9f","#ffc1cd","#e86a8a"],glow:"rgba(255,128,150,.9)"},
 {name:"Tulip dots",petals:3,shape:"tulip",center:"#e8743f",palette:["#ffb088","#ff8f7a","#ffcf9e","#ffa582"],glow:"rgba(255,168,120,.9)"},
 {name:"Surprise mix",shape:"mix",glow:"rgba(255,222,190,.9)"}
];
const GR={snow:[0,1],flower:[2,3,4,5,6,7]};let grp='snow',gi=0,cur=()=>FL[GR[grp][gi]];
let erase=false,dInit=false,dw=0,dh=0,dsize=20,idle=0,snap=null,dirty=false;
const rnd=(a,b)=>a+Math.random()*(b-a);
function initDraw(){
  const c=$('#draw'),x=c.getContext('2d'),bc=$('#dbg'),bx=bc.getContext('2d');
  const fit=()=>{const d=Math.min(devicePixelRatio||1,2);
    // keep the picture; an untouched copy is reused so rotating back and forth never shrinks it
    if(dw&&dh&&(dirty||!snap)){const o=document.createElement('canvas');o.width=c.width;o.height=c.height;o.getContext('2d').drawImage(c,0,0);snap={o,w:dw,h:dh};dirty=false}
    dw=c.clientWidth;dh=c.clientHeight;
    for(const k of [c,bc]){k.width=dw*d;k.height=dh*d}
    x.setTransform(d,0,0,d,0,0);bx.setTransform(d,0,0,d,0,0);dsize=Math.max(13,Math.min(26,dw/26));
    if(snap){const s=Math.min(1,dw/snap.w,dh/snap.h),w=snap.w*s,h=snap.h*s;x.drawImage(snap.o,(dw-w)/2,(dh-h)/2,w,h)}
    const g=bx.createRadialGradient(dw/2,dh/2,0,dw/2,dh/2,Math.hypot(dw,dh)/1.5);
    g.addColorStop(0,'rgba(34,52,84,.96)');g.addColorStop(.6,'rgba(16,28,48,.97)');g.addColorStop(1,'rgba(7,12,22,.98)');
    bx.fillStyle=g;bx.fillRect(0,0,dw,dh);bx.fillStyle='#e6f2ff';
    for(let i=0;i<Math.max(26,Math.min(90,dw*dh/26000));i++){bx.globalAlpha=rnd(.12,.4);bx.beginPath();bx.arc(Math.random()*dw,Math.random()*dh,rnd(.6,1.8),0,7);bx.fill()}
    bx.globalAlpha=1};
  const name=()=>{const p=$('#dname');p.textContent='✦ '+(erase?'Eraser':cur().name)+' ✦';p.classList.remove('pop');void p.offsetWidth;p.classList.add('pop')};
  const ui=()=>{$$('#drawV [data-g]').forEach(o=>o.classList.toggle('sel',!erase&&o.dataset.g===grp));$('#ers').classList.toggle('sel',erase);name()};
  const poke=()=>{clearTimeout(idle);$$('#drawV .ctl').forEach(e=>e.classList.remove('idle'));idle=setTimeout(()=>$$('#drawV .ctl').forEach(e=>e.classList.add('idle')),3500)};
  const petal=(sh,s)=>{x.beginPath();
    if(sh==='petal')x.ellipse(0,-s*.34,s*.32,s*.44,0,0,7);
    else if(sh==='rose')x.ellipse(0,-s*.26,s*.36,s*.34,0,0,7);
    else if(sh==='notch'){const r=s*.44;x.moveTo(0,-r);x.bezierCurveTo(r*.55,-r*.5,r*.62,-r*.05,0,r*.3);x.bezierCurveTo(-r*.62,-r*.05,-r*.55,-r*.5,0,-r)}
    else if(sh==='point'){x.moveTo(0,0);x.quadraticCurveTo(s*.3,-s*.25,0,-s*.7);x.quadraticCurveTo(-s*.3,-s*.25,0,0)}
    else{x.moveTo(0,-s*.52);x.bezierCurveTo(s*.42,-s*.2,s*.34,s*.32,0,s*.42);x.bezierCurveTo(-s*.34,s*.32,-s*.42,-s*.2,0,-s*.52)}
    x.closePath();x.fill()};
  function stamp(px,py){
    dirty=true;
    if(erase){x.save();x.globalCompositeOperation='destination-out';x.shadowColor='#000';x.shadowBlur=14;x.beginPath();x.arc(px,py,Math.max(24,dsize*1.8),0,7);x.fill();x.restore();return}
    let st=cur();if(st.shape==='mix')st=FL[2+(Math.random()*5|0)];
    const s=dsize*rnd(.85,1.18);
    x.save();x.translate(px,py);x.rotate(st.shape==='tulip'?0:rnd(-.25,.25));x.shadowColor=st.glow;x.shadowBlur=15;
    if(st.shape==='flake'){x.rotate(rnd(0,6));x.strokeStyle='#fff';x.lineWidth=1.6;x.lineCap='round';
      for(let i=0;i<6;i++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-s*.6);
        x.moveTo(0,-s*.35);x.lineTo(s*.18,-s*.5);x.moveTo(0,-s*.35);x.lineTo(-s*.18,-s*.5);x.stroke()}}
    else if(st.shape==='dot'){x.fillStyle='#fff';for(let i=0;i<3;i++){x.beginPath();x.arc(rnd(-s*.4,s*.4),rnd(-s*.4,s*.4),rnd(1.5,s*.2),0,7);x.fill()}}
    else{for(let i=0;i<st.petals;i++){x.rotate(Math.PI*2/st.petals);x.fillStyle=st.palette[i%st.palette.length];petal(st.shape,s)}
      x.shadowBlur=8;x.fillStyle=st.center;x.beginPath();x.arc(0,0,Math.max(s*.16,2.4),0,7);x.fill()}
    x.restore()}
  const first=!dInit;
  if(first){dInit=true;
    let on=false,last=null;
    const pt=e=>{const b=c.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}};
    c.addEventListener('pointerdown',e=>{e.preventDefault();on=true;last=pt(e);stamp(last.x,last.y);poke();try{c.setPointerCapture(e.pointerId)}catch(_){}});
    c.addEventListener('pointermove',e=>{if(!on)return;const p=pt(e),d=Math.hypot(p.x-last.x,p.y-last.y),step=erase?7:Math.max(13,dsize*.5);
      if(d>=step){const n=Math.min(Math.floor(d/step),40);for(let i=1;i<=n;i++)stamp(last.x+(p.x-last.x)*i/n,last.y+(p.y-last.y)*i/n);last=p}poke()});
    const end=()=>{on=false};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
    Draw.clear=()=>{dirty=true;x.clearRect(0,0,dw,dh)};
    $('#clr').onclick=()=>{Draw.clear();poke()};
    $('#ers').onclick=()=>{erase=!erase;ui();poke()};
    $('#dstyle').onclick=()=>{erase=false;gi=(gi+1)%GR[grp].length;ui();poke()};
    $$('#drawV [data-g]').forEach(bt=>bt.onclick=()=>{erase=false;grp=bt.dataset.g;gi=0;ui();poke()});
    addEventListener('resize',()=>{if($('#drawV').classList.contains('on'))fit()});
    $('#dsave').onclick=()=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const q=o.getContext('2d');q.drawImage(bc,0,0);q.drawImage(c,0,0);const a=document.createElement('a');a.href=o.toDataURL('image/png');a.download=Draw.fileName();document.body.append(a);a.click();a.remove()};
  }
  if(first||c.clientWidth!==dw||c.clientHeight!==dh)fit();
  ui();poke();
}
