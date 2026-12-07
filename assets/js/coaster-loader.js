/* ReelMela roller coaster loader. RMCoaster.show({label}) -> {set(p), auto(ms), done()} */
(function(){var st=document.createElement('style');st.textContent='.rmc{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(#0B0518 0%,#1E0F3A 55%,#33124D 100%);overflow:hidden;transition:opacity .6s ease}.rmc.out{opacity:0;pointer-events:none}.rmc-stage{position:relative;width:min(96vw,620px)}.rmc-stage svg{display:block;width:100%;height:auto;overflow:visible}.tw{animation:tw 2.4s ease-in-out infinite}@keyframes tw{50%{opacity:.15}}.blb{animation:blb 1s steps(2) infinite}@keyframes blb{50%{fill:#FF5DA2}}.rec{animation:rec 1s steps(2) infinite}@keyframes rec{50%{opacity:0}}.bgw{transform-origin:520px 120px;animation:sp 30s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}.rmc-cloud{position:absolute;padding:7px 13px 8px;background:#FFF3D6;color:#33124D;border-radius:18px;font-weight:800;font-size:13px;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.4);transform:translate(-50%,-100%);animation:fl 2.6s cubic-bezier(.2,.7,.3,1) forwards;pointer-events:none;z-index:3}.rmc-cloud b{color:#FF5DA2;margin-right:6px;font-size:15px}.rmc-cloud:after{content:"";position:absolute;left:30%;bottom:-6px;border:7px solid transparent;border-top-color:#FFF3D6;border-bottom:0}.rmc-cloud.scream{background:#FF4D5E;color:#FFF3D6;font-size:15px;transform-origin:50% 100%}.rmc-cloud.scream b{color:#FFD97A}.rmc-cloud.scream:after{border-top-color:#FF4D5E}@keyframes fl{0%{opacity:0;transform:translate(-50%,-60%) scale(.3) rotate(-8deg)}14%{opacity:1;transform:translate(-50%,-100%) scale(1.08) rotate(2deg)}22%{transform:translate(-50%,-100%) scale(1) rotate(0)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-240%) scale(.9)}}.fw{position:absolute;width:0;height:0;z-index:2}.fw i{position:absolute;width:5px;height:5px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c);animation:fw 1.3s ease-out forwards}@keyframes fw{0%{transform:rotate(var(--a)) translateX(0);opacity:1}100%{transform:rotate(var(--a)) translateX(46px);opacity:0}}.cf{position:absolute;top:-12px;width:8px;height:12px;z-index:4;animation:cf linear forwards}@keyframes cf{to{transform:translateY(110vh) rotate(720deg)}}.rmc-pct{margin-top:2px;font-family:"Baloo 2",Nunito,sans-serif;font-weight:800;font-size:44px;line-height:1;color:#FFB62E;text-shadow:0 0 24px rgba(255,182,46,.5);font-variant-numeric:tabular-nums}.tkt{position:relative;display:flex;align-items:stretch;margin-top:12px;width:min(78vw,300px);height:34px;background:#3D2566;border-radius:6px;overflow:hidden;font-family:"JetBrains Mono",monospace;font-size:10px;letter-spacing:.14em}.tkt .stub{flex:0 0 66px;display:flex;align-items:center;justify-content:center;background:#FF4D5E;color:#FFF3D6;font-weight:700;border-right:3px dotted #150A26}.tkt .run{position:relative;flex:1}.tkt .run i{position:absolute;inset:0 auto 0 0;width:0;background:repeating-linear-gradient(90deg,#FFB62E 0 14px,#FF8A1F 14px 16px);transition:width .3s ease}.tkt .run span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#FFF3D6;text-shadow:0 1px 2px #33124D,0 0 6px #33124D;font-weight:700}.tkt:before,.tkt:after{content:"";position:absolute;left:60px;width:12px;height:12px;border-radius:50%;background:#1E0F3A;z-index:2}.tkt:before{top:-6px}.tkt:after{bottom:-6px}';document.head.appendChild(st);})();
(function(){
var NS='http://www.w3.org/2000/svg';
var TRACK='M20,262 L84,262 L176,62 Q194,30 212,66 L252,206 Q268,252 304,236 C366,206 360,112 318,112 C276,112 278,206 344,230 Q372,242 390,206 Q406,174 424,206 Q442,240 474,238 C516,232 510,170 484,170 C458,170 462,232 506,240 L590,240';
var STEPS=[[0,'Ticket le liya, chalo!'],[12,'Dheere dheere upar...'],[26,'Yahan se poora Mela dikh raha!'],[34,'AAAAAAA!',1],[48,'Ulta latak gaye!',1],[64,'Reel record ho rahi hai'],[76,'Ek aur loop!',1],[90,'Station aa gaya'],[100,'Utro, Mela taiyaar!']];
var CARS=['#FF4D5E','#FFB62E','#2ED3B7'],SKIN=['#F2C49B','#C98E5F','#E7B184'];
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
window.RMCoaster={show:function(opts){
  opts=opts||{};
  var o=document.createElement('div');o.className='rmc';o.setAttribute('role','progressbar');o.setAttribute('aria-label',opts.label||'Loading ReelMela');
  o.innerHTML='<div class="rmc-stage"></div><div class="rmc-pct">0%</div><div class="tkt"><div class="stub">ADMIT 1</div><div class="run"><i></i><span>'+(opts.label||'REELMELA RIDE')+'</span></div></div>';
  document.body.appendChild(o);
  var stage=o.querySelector('.rmc-stage');
  var svg=el('svg',{viewBox:'0 0 610 300','aria-hidden':'true'});stage.appendChild(svg);
  /* sky */
  for(var s=0;s<34;s++)el('circle',{class:'tw',cx:(s*97)%600+5,cy:(s*53)%120+4,r:s%5?0.9:1.6,fill:'#FFF3D6',style:'animation-delay:-'+(s%7)*.35+'s'},svg);
  el('circle',{cx:70,cy:40,r:16,fill:'#FFD97A'},svg);el('circle',{cx:78,cy:34,r:14,fill:'#150A26'},svg);
  /* background giant wheel + tents */
  var bw=el('g',{class:'bgw',opacity:.28},svg);
  el('circle',{cx:520,cy:120,r:70,fill:'none',stroke:'#FFB62E','stroke-width':3},bw);
  for(var w=0;w<12;w++){var a=w*Math.PI/6;el('line',{x1:520,y1:120,x2:520+70*Math.cos(a),y2:120+70*Math.sin(a),stroke:'#FFB62E','stroke-width':1.4},bw);
    el('rect',{x:520+70*Math.cos(a)-6,y:120+70*Math.sin(a)-5,width:12,height:10,rx:3,fill:w%2?'#FF4D5E':'#2ED3B7'},bw);}
  el('path',{d:'M500,280 L520,120 L540,280',fill:'none',stroke:'#51337F','stroke-width':5,opacity:.6},svg);
  var tents=el('g',{opacity:.55},svg);
  [[130,'#FF4D5E'],[230,'#2ED3B7'],[400,'#FF5DA2'],[560,'#FFB62E']].forEach(function(t){
    el('path',{d:'M'+(t[0]-26)+',284 L'+t[0]+',250 L'+(t[0]+26)+',284 Z',fill:t[1]},tents);
    el('line',{x1:t[0],y1:250,x2:t[0],y2:242,stroke:t[1],'stroke-width':2},tents);});
  el('rect',{x:0,y:284,width:610,height:16,fill:'#0B0518'},svg);
  /* track */
  var sup=el('g',{stroke:'#51337F','stroke-width':4,'stroke-linecap':'round'},svg),lat=el('g',{stroke:'#6A44A6','stroke-width':1.4,opacity:.8},svg);
  el('path',{d:TRACK,fill:'none',stroke:'#FF7A29','stroke-width':1.6,transform:'translate(0,6)'},svg);
  el('path',{d:TRACK,fill:'none',stroke:'#FFF3D6','stroke-width':6,'stroke-dasharray':'1.5 9',transform:'translate(0,3)',opacity:.4},svg);
  var path=el('path',{d:TRACK,fill:'none',stroke:'#FFB62E','stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round'},svg);
  var L=path.getTotalLength(),prev=null;
  function inLoop(p){return (p.x>270&&p.x<366&&p.y<222)||(p.x>452&&p.x<516&&p.y<232);}
  for(var d=0;d<=L;d+=20){var p=path.getPointAtLength(d);if(inLoop(p))continue;
    el('line',{x1:p.x,y1:p.y+6,x2:p.x,y2:284},sup);
    if(prev&&p.y<236)el('line',{x1:prev.x,y1:284,x2:p.x,y2:p.y+8},lat);prev=p;}
  var bulbs=el('g',{fill:'#FFF3D6'},svg);
  for(var b=0,i=0;b<=L;b+=16,i++){var q=path.getPointAtLength(b);el('circle',{class:'blb',cx:q.x,cy:q.y-5,r:1.9,style:'animation-delay:-'+(i%2)*.5+'s'},bulbs);}
  /* stations */
  el('rect',{x:10,y:266,width:84,height:16,rx:3,fill:'#3D2566'},svg);
  el('path',{d:'M6,238 L52,220 L98,238 Z',fill:'#FF4D5E'},svg);
  el('rect',{x:12,y:238,width:80,height:4,rx:2,fill:'#FFD97A'},svg);
  var sign=el('text',{x:52,y:234,'text-anchor':'middle','font-size':8,'font-weight':800,fill:'#FFF3D6','font-family':'Nunito,sans-serif'},svg);sign.textContent='TICKET';
  el('rect',{x:552,y:220,width:46,height:20,rx:3,fill:'#3D2566'},svg);
  el('path',{d:'M546,222 L575,206 L604,222 Z',fill:'#FFB62E'},svg);
  /* train */
  var cars=CARS.map(function(c,k){var g=el('g',{},svg);
    var riders=el('g',{},g);
    el('circle',{cx:-5,cy:-21,r:3.6,fill:SKIN[k]},riders);el('circle',{cx:5,cy:-21,r:3.6,fill:SKIN[(k+1)%3]},riders);
    el('path',{d:'M-8.5,-23 Q-5,-27 -1.5,-23',fill:'#2A1749'},riders);el('path',{d:'M1.5,-23 Q5,-27 8.5,-23',fill:'#2A1749'},riders);
    var arms=el('g',{stroke:SKIN[k],'stroke-width':2,'stroke-linecap':'round'},g);
    var a1=el('line',{x1:-7,y1:-17,x2:-11,y2:-14},arms),a2=el('line',{x1:7,y1:-17,x2:11,y2:-14},arms);
    el('rect',{x:-14,y:-15,width:28,height:13,rx:5,fill:c},g);
    el('path',{d:'M-14,-9 L14,-9',stroke:'#FFF3D6','stroke-width':1.2,opacity:.6},g);
    el('circle',{cx:-7,cy:-1,r:3,fill:'#FFF3D6'},g);el('circle',{cx:7,cy:-1,r:3,fill:'#FFF3D6'},g);
    if(k===0){var ph=el('g',{transform:'translate(13,-27)'},g);el('rect',{x:-3,y:-5,width:7,height:11,rx:1.5,fill:'#150A26',stroke:'#FFF3D6','stroke-width':.8},ph);el('circle',{class:'rec',cx:.5,cy:-2,r:1.3,fill:'#FF4D5E'},ph);}
    return {g:g,a1:a1,a2:a2};});
  var sparks=el('g',{},svg);
  var pctEl=o.querySelector('.rmc-pct'),bar=o.querySelector('.tkt i');
  var START=46,END=L-34,shown=0,target=0,si=0,raf,timer,fwAt=[25,50,75,100],fwi=0,lastC=null;
  function pt2pc(pt){return {x:pt.x/610*100,y:pt.y/300*100};}
  function cloud(pc,msg,sc,pt){var c=document.createElement('div');c.className='rmc-cloud'+(sc?' scream':'');
    var q=pt2pc(pt);c.style.top=Math.max(6,q.y-10)+'%';
    c.innerHTML='<b>'+pc+'%</b>'+msg;
    if(lastC){var lc=lastC;lc.style.transition='opacity .25s';lc.style.opacity=0;setTimeout(function(){lc.remove()},260);}
    stage.appendChild(c);lastC=c;
    var W=stage.clientWidth,cw=c.offsetWidth,x=q.x/100*W;x=Math.min(W-cw/2-4,Math.max(cw/2+4,x));c.style.left=x+'px';
    setTimeout(function(){c.remove();if(lastC===c)lastC=null;},2700);}
  function firework(x,y){var f=document.createElement('div');f.className='fw';f.style.left=x+'%';f.style.top=y+'%';
    var cols=['#FFB62E','#FF5DA2','#2ED3B7','#FFF3D6'];
    for(var n=0;n<14;n++){var d=document.createElement('i');d.style.setProperty('--a',(n*360/14)+'deg');d.style.setProperty('--c',cols[n%4]);f.appendChild(d);}
    stage.appendChild(f);setTimeout(function(){f.remove()},1400);}
  function confetti(){var cols=['#FFB62E','#FF5DA2','#2ED3B7','#FF4D5E','#FFF3D6'];
    for(var n=0;n<60;n++){var c=document.createElement('div');c.className='cf';c.style.left=Math.random()*100+'%';c.style.background=cols[n%5];
      c.style.animationDuration=(1.6+Math.random()*1.6)+'s';c.style.animationDelay=Math.random()*.5+'s';o.appendChild(c);}}
  function place(pc){var lead=START+(END-START)*pc/100,maxAng=0;
    cars.forEach(function(c,k){var d=Math.max(2,lead-k*31),a=path.getPointAtLength(d),b=path.getPointAtLength(Math.min(L,d+1));
      var ang=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;c.g.setAttribute('transform','translate('+a.x+','+a.y+') rotate('+ang+')');
      var up=(ang>18&&ang<160)||Math.abs(ang)>100; /* arms up on drops and in loops */
      c.a1.setAttribute('x2',up?-10:-11);c.a1.setAttribute('y2',up?-29:-14);c.a2.setAttribute('x2',up?10:11);c.a2.setAttribute('y2',up?-29:-14);
      if(k===0)maxAng=ang;});
    var head=path.getPointAtLength(lead);
    if(maxAng>25&&maxAng<120&&Math.random()<.6){var s=el('circle',{cx:head.x-8+Math.random()*16,cy:head.y+3,r:1.5,fill:'#FFD97A'},sparks);
      setTimeout(function(){s.remove()},300);}
    return head;}
  function tick(){shown+=(target-shown)*.07;if(Math.abs(target-shown)<.2)shown=target;
    var pc=Math.round(shown),pt=place(shown);pctEl.textContent=pc+'%';bar.style.width=pc+'%';
    while(si<STEPS.length&&pc>=STEPS[si][0]){cloud(pc,STEPS[si][1],STEPS[si][2],pt);si++;}
    while(fwi<fwAt.length&&pc>=fwAt[fwi]){firework(20+Math.random()*60,8+Math.random()*18);if(fwAt[fwi]===100){firework(30,12);firework(70,16);confetti();}fwi++;}
    raf=requestAnimationFrame(tick);}
  tick();
  var api={set:function(p){target=Math.max(target,Math.min(100,p));},
    auto:function(ms){var t0=Date.now();timer=setInterval(function(){var f=Math.min((Date.now()-t0)/ms,1);api.set(95*(1-Math.pow(1-f,2)));},120);},
    done:function(){clearInterval(timer);api.set(100);
      setTimeout(function(){o.classList.add('out');setTimeout(function(){cancelAnimationFrame(raf);o.remove();},650);},opts.hold||1100);}};
  return api;}};
})();
