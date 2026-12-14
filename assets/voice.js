(() => {
  const fig = document.getElementById('voice');
  const canvas = fig.querySelector('canvas'), ctx = canvas.getContext('2d');
  const probe = fig.querySelector('.probe'), ru = document.documentElement.lang === 'ru';
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const samples = spectra.map(s => ({ ...s, energy: Array.from(s.bands, c => alphabet.indexOf(c)/63) }));
  const num = n => ru ? String(n).replace('.', ',') : String(n);
  let current = 0, last = 0, progress = 1, frame, selected = null;
  const start = () => {
    const s = samples[current];
    document.getElementById('model').textContent = s.model;
    document.getElementById('measure').textContent = (ru ? 'Синтез речи, ' : 'Speech synthesis, ') + num(s.time) + (ru ? ' с' : ' s');
    canvas.setAttribute('aria-label', (ru ? 'Спектр речи, ' : 'Speech spectrum, ') + s.model + ', ' + num(s.time) + (ru ? ' с' : ' s'));
  };
  function render() {
    const scale = canvas.width / 720;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,720,460);
    const data = samples[current], old = samples[last];
    const amp = (r,c) => {
      const p=(47-r)*120+c;
      const val=old.energy[p]*(1-progress)+data.energy[p]*progress;
      return Math.pow(val,1.35);
    };
    function point(r,c,a=0) {
      return [36 + c*4.25 + r*3.24, 303 + .83*c - r*2.62 - a*214];
    }
    function line(a,b,color,width=1) {
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
    }
    ctx.lineJoin='round';
    ctx.lineCap='round';
    for(let i=0;i<8;i++){
      const c=i*17;
      line(point(0,c),point(47,c),'#bccbf9',.75);
    }
    let marker=[],peak=[0,500];
    for(let r=47;r>=0;r--){
      const ratio=r/47;
      const row=[];
      for(let c=0;c<120;c++){
        const a=amp(r,c);
        const p=point(r,c,a);
        if(c===selected){
          marker.push(p);
          if(p[1]<peak[1])peak=p;
        }
        row.push(p);
      }
      const path=()=>{
        ctx.beginPath();ctx.moveTo(...row[0]);
        for(let c=1;c<119;c++){
          const [x,y]=row[c], [nx,ny]=row[c+1];
          ctx.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2);
        }
        ctx.lineTo(...row[119]);
      };
      path();ctx.lineTo(...point(r,119));ctx.lineTo(...point(r,0));ctx.closePath();
      const grad=ctx.createLinearGradient(0,65-r*1.1,0,376-r*2.9);
      grad.addColorStop(0,'#91fbff');grad.addColorStop(.31,ratio>.57?'#5688ff':'#163bff');
      grad.addColorStop(.58,'#113afd');grad.addColorStop(1,'#bccdff');
      ctx.fillStyle=grad;ctx.fill();
      path();ctx.strokeStyle=r%6===0?'#1031ba':(ratio>.59?'#3461fe':'#082dd9');
      ctx.lineWidth=r%6===0?1.85:1.28;ctx.stroke();
      ctx.translate(0,1.55);path();ctx.lineWidth=.85;ctx.strokeStyle='rgba(220,243,255,.92)';ctx.stroke();ctx.translate(0,-1.55);
    }
    const label=(title,x,y)=>{ctx.font='500 14px Onest, sans-serif';ctx.fillStyle='#445780';ctx.fillText(title,x,y)};
    const marks = [0,.5,1];
    marks.forEach((v,i)=>{
      const [x,y]=point(0,v*119);
      line([x-3,y+6],[x-11,y+13],'#7a8ec3',1.25);
      label(num(+(data.time*v).toFixed(2))+(ru?' с':' s'),x-(i?23:9),y+34);
    });
    if(marker.length) {
      ctx.beginPath();ctx.moveTo(...marker[0]);marker.forEach(p=>ctx.lineTo(...p));ctx.strokeStyle='#ff7652';ctx.lineWidth=2.7;ctx.stroke();
      ctx.fillStyle='#ff6c48';ctx.beginPath();ctx.arc(...peak,5,0,Math.PI*2);ctx.fill();
      probe.hidden=false;
      probe.style.left=Math.max(2,Math.min(74,peak[0]/7.2-6))+'%';
      probe.style.bottom=Math.min(89,101-peak[1]/4.56)+'%';
      probe.textContent=num((selected*data.time/119).toFixed(2))+(ru?' с':' s');
    }else probe.hidden=true;
  }
  function resize(){
    const dpr=Math.min(devicePixelRatio||1,2.5);
    canvas.width=Math.round(canvas.clientWidth*dpr);canvas.height=Math.round(canvas.clientHeight*dpr);
    render();
  }
  function change(step){
    last=current;current=(current+step+samples.length)%samples.length;start();
    cancelAnimationFrame(frame);
    const t0=performance.now();
    const update=t=>{progress=Math.min(1,Math.max(0,(t-t0)/360));progress=progress*progress*(3-2*progress);render();if(progress<1)frame=requestAnimationFrame(update)};
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){progress=1;render()}else frame=requestAnimationFrame(update);
  }
  fig.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>change(+button.dataset.step)));
  canvas.addEventListener('pointermove',ev=>{
    if(ev.pointerType!=='mouse')return;
    const c=Math.max(0,Math.min(119,Math.round((ev.offsetX/canvas.clientWidth*720-108)/4.25)));
    if(selected!==c){selected=c;render()}
  });
  canvas.addEventListener('pointerleave',()=>{selected=null;render()});
  new ResizeObserver(resize).observe(canvas);
  start();resize();document.fonts.ready.then(render);
})();
