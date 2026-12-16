(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement("canvas");
  canvas.id = "snowPen";
  canvas.style.cssText="position:fixed;inset:0;z-index:32;pointer-events:auto;touch-action:none;cursor:crosshair;width:100%;height:100%;display:none;";
  document.body.append(canvas);
  const ctx=canvas.getContext("2d");
  const ink=document.createElement('canvas');
  ink.width=ink.height=40;
  const p=ink.getContext('2d'), g=p.createRadialGradient(20,20,0,20,20,20);
  g.addColorStop(0,'#ffffff');g.addColorStop(.14,'#fff5ca');g.addColorStop(.32,'#ffe9bc98');
  g.addColorStop(.55,'#9ccfff48');g.addColorStop(1,'#97bcff00');p.fillStyle=g;p.fillRect(0,0,40,40);
  let mode='', points=[], start=0, last, pointer, finish, raf;
  function size(){
    const d=Math.min(1.65,devicePixelRatio||1);
    canvas.width=Math.round(innerWidth*d);canvas.height=Math.round(innerHeight*d);ctx.setTransform(d,0,0,d,0,0);
    if(mode==='final')targets();
  }
  function targets(){
    const mask=document.createElement('canvas'),c=mask.getContext('2d',{willReadFrequently:true});
    mask.width=600;mask.height=172;
    c.font='bold 128px "Microsoft YaHei","PingFang SC",sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillText('圣诞快乐',300,90);
    const data=c.getImageData(0,0,600,172).data;
    const scale=Math.min(innerWidth*.94/600,innerHeight*.44/172,1.27);
    points=[];
    for(let y=1;y<172;y+=4) for(let x=1;x<600;x+=4) if(data[(y*600+x)*4+3]>96) {
      points.push({x:innerWidth/2+(x-300)*scale,y:innerHeight/2+(y-86)*scale,
        fromX:Math.random()*innerWidth,fromY:(Math.random()-.15)*innerHeight,delay:Math.random()*.46, r:4+scale*5});
    }
  }
  function draw(now){
    if(!mode)return;
    const sec=(now-start)/1000;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    const end=mode==='final';
    if(end){
      ctx.fillStyle="rgba(2,10,27,.75)";ctx.fillRect(0,0,innerWidth,innerHeight);
      if(sec>3.5){const done=finish;stop();done?.();return}
    }
    ctx.globalCompositeOperation='lighter';
    let keep=0;
    for(const a of points){
      let x=a.x,y=a.y,r=a.r,alpha=1;
      if(end){
        const t=reduced ? 1:Math.min(1,Math.max(0,(sec-a.delay)/1.3)), q=1-(1-t)**3;
        x=a.fromX+(x-a.fromX)*q;y=a.fromY+(y-a.fromY)*q;
        alpha=(.55+.37*q)*Math.min(1,(3.5-sec)*2.8);
        r*=1+.15*Math.sin(a.fromX+sec*4);
      }else{
        const t=(now-a.when)/1000;
        if(t>4.3)continue;
        const fall=Math.max(0,t-2.1);
        if(!reduced){x+=a.dx*fall+Math.sin(a.x+fall*2)*fall*9;y+=fall*fall*a.speed}
        alpha=Math.max(0,1-fall/2.2);r*=1-.27*fall;
        points[keep++]=a;
      }
      ctx.globalAlpha=alpha;ctx.drawImage(ink,x-r/2,y-r/2,r,r);
    }
    if(!end)points.length=keep;
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';raf=requestAnimationFrame(draw);
  }
  function stop(){
    cancelAnimationFrame(raf);mode='';pointer=null;last=null;points=[];finish=null;
    canvas.style.display="none";window.removeEventListener("resize",size);
  }
  function show(kind,done) {
    stop();mode=kind;finish=done;start=performance.now();canvas.style.display='block';size();
    window.addEventListener('resize',size);raf=requestAnimationFrame(draw);
  }
  function append(e){
    const x=e.clientX,y=e.clientY,now=performance.now();
    const count=last?Math.min(90,Math.ceil(Math.hypot(x-last.x,y-last.y)/2.6)):1;
    for(let i=1;i<=count;i++){
      points.push({x:last?last.x+(x-last.x)*i/count:x,y:last?last.y+(y-last.y)*i/count:y,
       when:now,dx:(Math.random()-.5)*35,speed:18+Math.random()*28,r:13+Math.random()*6});
    }
    if(points.length>1800)points.splice(0,points.length-1800);
    last={x,y};
  }
  canvas.onpointerdown=e=>{e.stopPropagation();if(mode!=='ink'||pointer!=null)return;pointer=e.pointerId;canvas.setPointerCapture(pointer);last=null;append(e)};
  canvas.onpointermove=e=>{if(e.pointerId===pointer)append(e)};
  canvas.onpointerup=canvas.onpointercancel=e=>{if(e.pointerId===pointer){last=null;pointer=null}};
  window.SnowPen={write:()=>show('ink'),stop,finale:done=>show('final',done)};
})();
