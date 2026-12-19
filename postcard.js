(() => {
  const d=document.createElement("dialog");d.id="postcard";
  d.innerHTML=`<style>
  #postcard{position:fixed;inset:0;width:min(440px,95vw);max-height:97dvh;overflow:auto;background:#08182b;color:white;padding:14px 18px 17px;border:1px solid #a8caff66;border-radius:14px;touch-action:pan-y;text-align:center;font:14px var(--sans);box-shadow:0 14px 60px #0008}
  #postcard::backdrop{background:#010919d9}
  #postcard .pcTop{display:flex;align-items:center;justify-content:space-between;letter-spacing:.1em}
  #postcard button,#postcard a,#postcard select{border:1px solid #9abbd857;border-radius:10px;background:#112846;color:white;text-decoration:none;cursor:pointer;font:13px var(--sans);padding:9px;min-width:36px}
  #postcard #pcPicture{display:block;margin:10px auto;max-width:100%;height:min(52vh,116vw);aspect-ratio:3/4;object-fit:contain;user-select:auto;-webkit-touch-callout:default;touch-action:auto}
  #postcard select{display:block;width:100%;margin:9px auto}
  #postcard a{display:block;background:#ffe2ab;color:#3b2608;font-size:14px}
  #postcard small{font-size:11px;color:#ccdcf0;margin:8px 0 0;display:block}
  #postcard .pcNav{display:flex;align-items:center;justify-content:space-between}
  #postcard .pcActions{display:flex;align-items:center;justify-content:center;gap:7px;margin-bottom:8px}
  #postcard #pcSignArea{margin:8px 0;position:relative;background:#16324b;border-radius:10px;border:1px dashed #deb970aa;overflow:hidden}
  #postcard #pcPen{display:block;position:static;width:100%;height:auto;aspect-ratio:3/1;pointer-events:auto;touch-action:none;cursor:crosshair}
  #postcard [hidden]{display:none!important}
  #postcard:has(#pcSignArea:not([hidden])) #pcPicture{height:min(34vh,68vw)}
  #postcard button{font-size:13px;min-height:38px}
  </style><div class="pcTop"><span>冬日明信片</span><button id="pcClose" aria-label="关闭">×</button></div>
  <img alt="明信片预览" id="pcPicture"><div class="pcNav"><button aria-label="上一张" id="pcPrev">‹</button><span id="pcNumber"></span><button aria-label="下一张" id="pcNext">›</button></div>
  <select id="pcWish" aria-label="选择祝福"></select><div class="pcActions"><button id="pcSign">手写签名</button><button id="pcErase" hidden>清空</button><button id="pcShare" hidden>分享</button></div><div id="pcSignArea" hidden><canvas id="pcPen" width="900" height="300"></canvas></div><a id="pcDownload" download="圣诞明信片.png">保存明信片</a><small>也可长按上方图片保存</small>`;
  document.body.append(d);
  const get=id=>d.querySelector("#"+id), sel=get("pcWish"), pic=get("pcPicture"),save=get("pcDownload");
  const sheet=document.createElement("canvas");sheet.width=sheet.height=1;
  const c=sheet.getContext("2d");
  let index=0,callback,seq=0;
  const pad=get("pcPen"), pen=pad.getContext("2d"), area=get("pcSignArea");
  const share=get("pcShare");
  let drawn=false,held=null,blob=null,box=null;
  function mark(e) {
    const x=(e.clientX-box.left)/box.width*pad.width,y=(e.clientY-box.top)/box.height*pad.height;
    pen.strokeStyle="#ffe09d";pen.lineCap=pen.lineJoin="round";pen.lineWidth=7;
    if(e.type==="pointerdown"){pen.beginPath();pen.moveTo(x-.1,y)}
    pen.lineTo(x,y);pen.stroke();pen.beginPath();pen.moveTo(x,y);
    drawn=true;
  }
  pad.onpointerdown=e=>{if(held!==null)return;held=e.pointerId;pad.setPointerCapture(held);box=pad.getBoundingClientRect();mark(e)};
  pad.onpointermove=e=>{if(e.pointerId===held)mark(e)};
  pad.onpointercancel=pad.onpointerup=e=>{if(e.pointerId===held){held=null;refresh()}};
  get('pcSign').onclick=()=>{area.hidden=!area.hidden;get("pcErase").hidden=area.hidden;get("pcSign").textContent=area.hidden?"手写签名":"完成签名";if(!area.hidden)area.scrollIntoView({block:'nearest'})};
  get("pcErase").onclick=()=>{drawn=false;pen.clearRect(0,0,900,300);refresh()};
  share.onclick=async()=>{
    if(!blob)return;
    try{await navigator.share({files:[new File([blob],"圣诞明信片.png",{type:"image/png"})]})}
    catch(e){if(e.name!=="AbortError")d.querySelector("small").textContent="请先保存图片，再从相册分享"}
  };
  function label(text,x,y,font,color){
    c.font=font;c.textBaseline="middle";c.textAlign="center";c.fillStyle=color;c.fillText(text,x,y,925);
  }
  async function refresh(){
    const ticket=++seq, img=new Image();
    get("pcNumber").textContent="照片 "+(index+1)+" / 9";
    if(pic.dataset.photoIndex!==String(index)||!pic.getAttribute("src")){
      if(pic.src.startsWith("blob:"))URL.revokeObjectURL(pic.src);
      pic.src=WINTER.previews[index];
      pic.dataset.photoIndex=String(index);
    }
    blob=null;share.hidden=true;
    save.removeAttribute("href");save.textContent="正在准备…";
    const photoIndex=index;
    img.decoding="async";
    const read=src=>new Promise((resolve,reject)=>{
      img.onload=()=>{if(typeof img.decode==="function")img.decode().then(resolve,reject);else resolve()};
      img.onerror=reject;
      img.src=src;
    });
    try{
      try{await Promise.race([read(WINTER.photos[photoIndex]),new Promise((_,reject)=>setTimeout(reject,2200))])}
      catch{await read(WINTER.previews[photoIndex])}
      if(ticket!==seq||!d.open)return;
      if(sheet.width!==1080){sheet.width=1080;sheet.height=1440}
      const sky=c.createLinearGradient(0,0,0,1440);sky.addColorStop(0,"#07172f");sky.addColorStop(.55,"#234767");sky.addColorStop(1,"#06162f");
      c.fillStyle=sky;c.fillRect(0,0,1080,1440);
      for(let i=0;i<520;i++){
        const x=(i*557.27)%1080,y=(i*i*11.255)%1440;
        c.fillStyle="rgba(218,239,255,"+(.19+i%5*.1)+")";c.beginPath();c.arc(x,y,1+i%4*.65,0,Math.PI*2);c.fill();
      }
      c.strokeStyle="#dab985";c.lineWidth=2;c.strokeRect(36,36,1008,1368);
      label("Merry Christmas",540,121,"italic 76px Georgia,serif","#ffe2b2");
      const k=Math.min(870/img.naturalWidth,860/img.naturalHeight);
      const w=img.naturalWidth*k,h=img.naturalHeight*k;
      const x=(1080-w)/2,y=630-h/2;
      c.save();c.shadowBlur=42;c.shadowColor="#0008";c.fillStyle="#fff6e8";c.fillRect(x-18,y-18,w+36,h+36);c.restore();
      c.drawImage(img,x,y,w,h);
      const lines=WINTER.notes[+sel.value].split("\n");
      lines.forEach((line,i)=>label(line,540,1195+(i-(lines.length-1)*.5)*68,'48px "KaiTi","Songti SC",serif',"#fff8e4"));
      const when=new Date();
      const date=[when.getFullYear(),when.getMonth()+1,when.getDate()].map(k=>String(k).padStart(2,"0")).join("  ·  ");
      label("✦     "+date+"     ✦",540,1340,"30px Georgia,serif","#e9cb96");
      if(drawn){
        c.save();c.shadowColor="#031432";c.shadowBlur=8;
        c.drawImage(pad,645,949,342,114);c.restore();
      }
      const png=await new Promise(resolve=>sheet.toBlob(resolve,"image/png"));
      if(!png||ticket!==seq||!d.open)return;
      if(pic.src.startsWith('blob:'))URL.revokeObjectURL(pic.src);
      pic.src=URL.createObjectURL(png);blob=png;save.href=pic.src;save.textContent="保存明信片";
      share.hidden=!(navigator.share&&navigator.canShare?.({files:[new File([png],"圣诞明信片.png",{type:"image/png"})]}));
    }catch{if(ticket===seq&&d.open)save.textContent="无法读取照片，请重试"}
  }
  function change(delta){index=(index+delta+9)%9;refresh()}
  get("pcPrev").onclick=()=>change(-1);get("pcNext").onclick=()=>change(1);
  get("pcClose").onclick=()=>d.close();
  get("pcClose").addEventListener("touchend",e=>{if(e.cancelable){e.preventDefault();d.close()}},{passive:false});sel.onchange=refresh;
  d.onclose=()=>{++seq;sheet.width=sheet.height=1;if(pic.src.startsWith("blob:"))URL.revokeObjectURL(pic.src);blob=null;pic.removeAttribute("src");save.removeAttribute("href");const done=callback;callback=null;done?.()};
  for(const event of ["pointerdown","pointerup","click","keydown","keyup"])d.addEventListener(event,e=>e.stopPropagation());
  window.WinterPostcard={open(i,done){index=i;callback=done;area.hidden=true;get("pcErase").hidden=true;get("pcSign").textContent="手写签名";
    if(window.snowSignature?.length){
      pen.clearRect(0,0,900,300);
      const pts=window.snowSignature;
      let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
      for(const p of pts){l=Math.min(p.x,l);r=Math.max(p.x,r);t=Math.min(p.y,t);b=Math.max(p.y,b)}
      const k=Math.min(845/Math.max(1,r-l),262/Math.max(1,b-t));
      pen.beginPath();pen.strokeStyle="#ffe09d";pen.lineWidth=7;pen.lineCap=pen.lineJoin="round";
      for(const p of pts){
        const x=450+(p.x-(l+r)/2)*k,y=150+(p.y-(t+b)/2)*k;
        if(p.start)pen.moveTo(x-.1,y);pen.lineTo(x,y)
      }
      pen.stroke();drawn=true;window.snowSignature=null;
    }sel.replaceChildren(...WINTER.notes.map((t,j)=>new Option(t.replace(/\n/g," "),j)));sel.value=i;d.showModal();refresh()}};
})();




