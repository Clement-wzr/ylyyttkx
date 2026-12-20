(()=>{
  "use strict";
  const TAU=Math.PI*2;
  window.XmasScene={
    mount(api){
      const {app,view,ctx,photoCtx,photoCards,clamp,smoothstep,getSprite,clearPhotoCanvas}=api;
      const spiralSteps=360;
      const spiral=Array.from({length:spiralSteps+1},(_,i)=>{
        const u=i/spiralSteps,a=u*TAU*5.86,r=.47*Math.pow(1-u,.93);
        return {u,x:r*Math.sin(a),z:r*Math.cos(a),y:.434-.965*u};
      });
      const glints=Array.from({length:innerWidth<760?175:305},()=>({
        i:Math.floor((1-Math.random()**1.3)*spiralSteps),
        dx:(Math.random()-.5)*.024,dy:(Math.random()-.5)*.024,
        phase:Math.random()*TAU,r:.003+Math.random()*.010
      }));
      const mounts=[[-.032,-.251],[.078,-.143],[-.118,-.045],[.018,.031],[.165,.112],
        [-.167,.155],[-.052,.259],[.105,.330],[-.245,.359]];
      const cache=new Map();
      const signature=$("signature");
      const signatureText=$("signatureText");
      function position(){
        signature.style.top=(view.cy+view.treeH*.496)+"px";
        signature.style.setProperty("--sign-size",clamp(view.treeH*.078,20,57)+"px");
        signature.style.letterSpacing=view.w<410?".005em":".015em";
      }
      function drawGarland(now,cosY,sinY,open){
        if(open>.63||app.rise<.004)return;
        const h=view.treeH,t=now/1000,end=Math.min(spiralSteps,Math.ceil(app.rise*spiralSteps));
        const power=(1-smoothstep(.05,.63,open))*app.intro;
        for(let i=0;i<=end;i++){
          const p=spiral[i],depth=p.z*cosY-p.x*sinY;
          p.px=view.cx+h*(p.x*cosY+p.z*sinY);
          p.py=view.cy+h*(p.y+depth*.078);
          p.front=.39+.61*smoothstep(-.02,.19,depth);
        }
        ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
        for(let band=0;band<3;band++){
          ctx.strokeStyle=band===1?"#effaff":"#8ccfff";
          ctx.lineWidth=Math.max(.45,h*[.0052,.00125,.0008][band]);
          for(let i=0;i<end;i+=6){
            const last=Math.min(i+6,end),p=spiral[i];
            const along=1-smoothstep(.01,.16,app.rise-p.u);
            ctx.globalAlpha=power*p.front*([.065,.32,.17][band]+along*.18);
            ctx.beginPath();ctx.moveTo(p.px,p.py+Math.sin(i*.155+t*1.32)*h*.0048);
            for(let j=i+1;j<=last;j++){
              const q=spiral[j];
              ctx.lineTo(q.px,q.py+Math.sin(j*.155+t*1.32)*h*.0048);
            }
            ctx.stroke();
          }
        }
        const sprite=getSprite("ice");
        for(const p of glints){
          if(p.i>end)continue;
          const q=spiral[p.i],spark=.36+.64*(.5+.5*Math.sin(t*2.4+p.phase));
          const d=p.r*h*(1+Math.sin(t*1.2+p.phase)*.18);
          ctx.globalAlpha=power*q.front*(.22+.54*spark);
          ctx.drawImage(sprite,q.px+p.dx*h-d/2,q.py+p.dy*h-d/2,d,d);
        }
        ctx.restore();
      }
      let starSprite=null;
      function star(){
        if(starSprite)return starSprite;
        const c=starSprite=document.createElement("canvas");c.width=c.height=384;
        const g=c.getContext("2d");g.translate(192,192);
        const glow=g.createRadialGradient(0,0,1,0,0,184);
        glow.addColorStop(0,"#fff");glow.addColorStop(.24,"#fff9e4a1");
        glow.addColorStop(.61,"#b5e0ff38");glow.addColorStop(1,"#9fceff00");
        g.fillStyle=glow;g.fillRect(-192,-192,384,384);
        for(let i=0;i<12;i++){
          const n=i%3===0?190:i%2?82:121;
          const beam=g.createLinearGradient(0,0,n,0);
          beam.addColorStop(0,"#fff");beam.addColorStop(.3,"#fff4dbb8");
          beam.addColorStop(1,"#dbf6ff00");
          g.fillStyle=beam;g.beginPath();g.moveTo(0,-2.5);g.lineTo(n,0);g.lineTo(0,2.5);g.fill();
          g.rotate(TAU/12);
        }
        for(let i=0;i<10;i++){
          const a=i*TAU/10-Math.PI/2,r=i%2?34:81;
          const x=Math.cos(a)*r,y=Math.sin(a)*r;
          if(i===0){g.beginPath();g.moveTo(x,y)}else g.lineTo(x,y);
        }
        g.closePath();g.fillStyle="#fff7d4";g.strokeStyle="#fff";g.lineWidth=3;g.fill();g.stroke();
        return c;
      }
      function travellingStar(now){
        if(app.openness>.64||app.rise<.003)return;
        const t=now/1000,u=app.rise,angle=TAU*5.86*u+app.spiralTurn;
        const r=.47*Math.pow(1-u,.93)*smoothstep(.02,.11,u);
        const dep=r*Math.cos(angle);
        const x=view.cx+view.treeH*r*Math.sin(angle),y=view.cy+view.treeH*(.434-.965*u+dep*.078);
        const flash=Math.exp(-Math.pow((now-app.startTime-7000)/350,2));
        const size=view.treeH*(.105+flash*.08+.025*Math.sin(t*2.3));
        photoCtx.save();photoCtx.translate(x,y);
        photoCtx.globalAlpha=app.intro*(1-smoothstep(.06,.64,app.openness));
        photoCtx.rotate(-u*TAU*1.8+Math.sin(t*.72)*.06);
        photoCtx.drawImage(star(),-size/2,-size/2,size,size);photoCtx.restore();
      }
      function ornament(card){
        if(cache.has(card.index))return cache.get(card.index);
        const c=document.createElement("canvas");c.width=c.height=224;
        const g=c.getContext("2d"),im=card.preview;
        g.translate(112,112);
        const gold=g.createLinearGradient(-86,-74,82,81);
        [[0,"#c09a60"],[.18,"#fff9d6"],[.43,"#d3a66d"],[.68,"#fff3cd"],[1,"#9e754c"]]
          .forEach(([t,color])=>gold.addColorStop(t,color));
        g.beginPath();g.arc(0,0,84,0,TAU);g.fillStyle=gold;g.shadowColor="#ffe5ae9c";g.shadowBlur=13;g.fill();g.shadowBlur=0;
        g.beginPath();g.arc(0,0,77,0,TAU);g.fillStyle="#112b53";g.fill();
        const crop=Math.min(im.naturalWidth,im.naturalHeight);
        g.save();g.beginPath();g.arc(0,0,75,0,TAU);g.clip();
        g.drawImage(im,(im.naturalWidth-crop)/2,(im.naturalHeight-crop)*.42,crop,crop,-76,-76,152,152);
        const glass=g.createRadialGradient(-24,-28,8,0,0,93);
        glass.addColorStop(0,"#ffffff00");glass.addColorStop(.54,"#d9edff03");
        glass.addColorStop(.87,"#031d4050");glass.addColorStop(.97,"#ffffffaa");glass.addColorStop(1,"#fffef5");
        g.fillStyle=glass;g.fillRect(-78,-78,156,156);g.restore();
        g.beginPath();g.ellipse(-39,-47,20,6,-.58,0,TAU);g.fillStyle="#ffffffa1";g.fill();
        g.beginPath();g.arc(38,42,3.5,0,TAU);g.fillStyle="#ffffffeb";g.fill();
        g.fillStyle=gold;g.fillRect(-15,-91,30,11);
        g.beginPath();g.arc(0,-96,8,Math.PI*.9,TAU+.31);g.strokeStyle="#fff2c7";g.lineWidth=3;g.stroke();
        cache.set(card.index,c);return c;
      }
      function bauble(card,x,y,d,alpha,hang){
        if(!card.loaded||alpha<.012)return;
        if(hang){
          photoCtx.globalAlpha=alpha*.76;photoCtx.strokeStyle="#f0deb9";
          photoCtx.lineWidth=1;photoCtx.beginPath();
          photoCtx.moveTo(x,y-d*.65);photoCtx.lineTo(x,y-d*.88);photoCtx.stroke();
        }
        photoCtx.globalAlpha=alpha;
        const scale=d*(224/170);
        photoCtx.drawImage(ornament(card),x-scale/2,y-scale/2,scale,scale);
      }
      function decorate(now){
        const idleTree=app.openness<=.04;
        if(!idleTree){signature.style.opacity="0";return}
        clearPhotoCanvas();
        photoCtx.save();
        const t=now/1000,h=view.treeH,front=app.front||0;
        for(const card of photoCards){
          const [nx,ny]=mounts[card.index],phase=card.index*2.3;
          const frontEase=smoothstep(-.10,.14,ny-front);
          const place=(.434-ny)/.965;
          const reveal=app.introDone?1:smoothstep(place-.055,place+.055,app.rise);
          const visible=reveal;
          card.x=view.cx+h*(nx+Math.sin(t*.52+phase)*.008+Math.sin(app.treeYaw||0)*(.35+ny)*.034);
          card.y=view.cy+h*(ny+.008*Math.sin(t*.45+phase));
          const size=clamp(h*.060,34,60)*(1+.035*Math.sin(phase+t*.75));
          card.baseW=card.baseH=size;card.visible=visible;
          bauble(card,card.x,card.y,size*(.48+.52*visible),visible,true);
        }
        photoCtx.restore();
        travellingStar(now);
        signature.style.opacity=app.introDone?"1":"0";
      }
      return {drawGarland,decorate,position};
    }
  };
  function $(id){return document.getElementById(id)}
})();

