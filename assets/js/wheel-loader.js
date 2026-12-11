/* ReelMela giant-wheel loader.
   Usage:
     var L = RMWheel.show({ steps: ['Gate khul raha hai', 'Creators bula rahe hain', ...] });
     L.set(40);            // move to 40%
     L.set(60, 'Custom');  // with a custom cloud message
     L.done();             // jumps to 100% and fades out
   Or L.auto(ms) to simulate progress until L.done() is called.
   Inline: any short "Loading…/Checking…/Counting…" text on the page is upgraded on its own
   into a mini wheel with a % cloud (RMWheel.inline(el) does it by hand). Content that
   replaces the text removes the mini wheel, so no page code changes are needed. */
(function () {
  var CSS = ''
  + '.rmw{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;'
  + 'background:radial-gradient(120% 90% at 50% 20%,#2A1749 0%,#150A26 62%);color:#FFF3D6;font-family:Nunito,system-ui,sans-serif;transition:opacity .5s ease}'
  + '.rmw.out{opacity:0;pointer-events:none}'
  + '.rmw-stage{position:relative;width:min(80vw,330px);max-width:100%}'
  + '.rmw-svg{display:block;width:100%;height:auto}'
  + '.rmw-spin{transform-box:view-box;transform-origin:150px 150px;animation:rmwSpin 10s linear infinite}'
  + '.rmw-gond{transform-box:fill-box;transform-origin:50% 0;animation:rmwCounter 10s linear infinite}'
  + '@keyframes rmwSpin{to{transform:rotate(360deg)}}'
  + '@keyframes rmwCounter{to{transform:rotate(-360deg)}}'
  + '.rmw-bulb{animation:rmwBlink 1.2s ease-in-out infinite}'
  + '@keyframes rmwBlink{50%{opacity:.25}}'
  + '.rmw-cloud{position:absolute;left:50%;top:30%;padding:8px 14px 9px;background:#FFF3D6;color:#33124D;border-radius:18px;'
  + 'font-weight:800;font-size:13.5px;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.35);opacity:0;'
  + 'animation:rmwFloat 2.6s cubic-bezier(.2,.7,.3,1) forwards}'
  + '.rmw-cloud b{font-family:"Baloo 2",Nunito,sans-serif;color:#FF5DA2;margin-right:6px;font-size:15px}'
  + '.rmw-cloud:after{content:"";position:absolute;left:22px;bottom:-7px;width:14px;height:14px;background:#FFF3D6;border-radius:50%;box-shadow:-10px 6px 0 -3px #FFF3D6}'
  + '@keyframes rmwFloat{0%{opacity:0;transform:translate(var(--x),40px) scale(.4)}15%{opacity:1;transform:translate(var(--x),0) scale(1)}'
  + '80%{opacity:1}100%{opacity:0;transform:translate(calc(var(--x) + var(--dx)),-120px) scale(.9)}}'
  + '.rmw-pct{margin-top:10px;font-family:"Baloo 2",Nunito,sans-serif;font-weight:800;font-size:40px;line-height:1;color:#FFB62E;text-shadow:0 0 22px rgba(255,182,46,.45)}'
  + '.rmw-bar{width:min(70vw,260px);height:8px;border-radius:99px;background:#3D2566;overflow:hidden;margin-top:10px}'
  + '.rmw-bar i{display:block;height:100%;width:0;background:repeating-linear-gradient(45deg,#FFB62E 0 10px,#FF8A1F 10px 20px);transition:width .5s ease}'
  + '.rmw-sub{margin-top:10px;font-family:"JetBrains Mono",monospace;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#C9B8E8}'
  + '[data-rmw]:before{display:none!important}'
  + '.rmwi{display:flex;align-items:center;gap:12px;padding:14px 4px;color:#C9B8E8;font-weight:800}'
  + '.rmwi-w{position:relative;width:58px;flex:0 0 58px}'
  + '.rmwi-w .rmw-svg{width:58px}'
  + '.rmwi-t{display:flex;flex-direction:column;gap:2px;line-height:1.25}'
  + '.rmwi-p{font-family:"Baloo 2",Nunito,sans-serif;color:#FFB62E;font-size:20px;line-height:1}'
  + '.rmwi-c{display:inline-block;background:#FFF3D6;color:#33124D;border-radius:14px;padding:4px 10px;font-size:12.5px;animation:rmwPop .35s ease}'
  + '@keyframes rmwPop{from{opacity:0;transform:translateY(6px) scale(.8)}}'
  + '@media (prefers-reduced-motion:reduce){.rmw-spin,.rmw-gond,.rmw-bulb{animation:none}.rmw-cloud{animation-duration:.01s;opacity:1}}';

  /* Same giant wheel as the homepage hero (index.html), restyled to spin faster. */
  var WHEEL = "<svg class=\"rmw-svg\" viewBox=\"0 0 300 330\" focusable=\"false\" aria-hidden=\"true\"><ellipse cx=\"150\" cy=\"325\" rx=\"96\" ry=\"5\" fill=\"rgba(0,0,0,.4)\"/><path d=\"M150 150 L100 312 M150 150 L200 312\" stroke=\"#3A2262\" stroke-width=\"5\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M150 150 L84 314 M150 150 L216 314\" stroke=\"#6A44A6\" stroke-width=\"8\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M150 150 L84 314 M150 150 L216 314\" stroke=\"#FFB62E\" stroke-width=\"2\" stroke-dasharray=\"4 7\" stroke-linecap=\"round\" fill=\"none\" opacity=\".8\"/><g stroke=\"#6A44A6\" stroke-width=\"4\" stroke-linecap=\"round\"><line x1=\"117\" y1=\"232\" x2=\"183\" y2=\"232\"/><line x1=\"101\" y1=\"272\" x2=\"199\" y2=\"272\"/><line x1=\"117\" y1=\"232\" x2=\"199\" y2=\"272\"/><line x1=\"183\" y1=\"232\" x2=\"101\" y2=\"272\"/></g><path d=\"M62,308 h176 v10 a6,6 0 0 1 -6,6 h-164 a6,6 0 0 1 -6,-6 Z\" fill=\"#3D2566\"/><rect x=\"58\" y=\"304\" width=\"184\" height=\"7\" rx=\"3\" fill=\"#FFB62E\"/><path d=\"M62,318 h176\" stroke=\"#FF4D5E\" stroke-width=\"2\"/><g><rect x=\"222\" y=\"282\" width=\"22\" height=\"22\" rx=\"2\" fill=\"#FF4D5E\"/><path d=\"M219,284 L233,272 L247,284 Z\" fill=\"#FFD97A\"/><rect x=\"227\" y=\"288\" width=\"12\" height=\"8\" rx=\"1.5\" fill=\"#2A1749\"/></g><g class=\"rmw-spin\"><circle cx=\"150\" cy=\"150\" r=\"108\" fill=\"none\" stroke=\"#FFB62E\" stroke-width=\"6\"/><circle cx=\"150\" cy=\"150\" r=\"99\" fill=\"none\" stroke=\"#FF7A29\" stroke-width=\"2.5\"/><path d=\"M150,44 L165.6,51.2 L182.8,49.2 L195.4,60.9 L212.3,64.2 L220.7,79.3 L235.8,87.7 L239.1,104.6 L250.8,117.2 L248.8,134.4 L256,150 L248.8,165.6 L250.8,182.8 L239.1,195.4 L235.8,212.3 L220.7,220.7 L212.3,235.8 L195.4,239.1 L182.8,250.8 L165.6,248.8 L150,256 L134.4,248.8 L117.2,250.8 L104.6,239.1 L87.7,235.8 L79.3,220.7 L64.2,212.3 L60.9,195.4 L49.2,182.8 L51.2,165.6 L44,150 L51.2,134.4 L49.2,117.2 L60.9,104.6 L64.2,87.7 L79.3,79.3 L87.7,64.2 L104.6,60.9 L117.2,49.2 L134.4,51.2 L150,44\" fill=\"none\" stroke=\"#FFD97A\" stroke-width=\"1.3\" opacity=\".7\"/><circle cx=\"150\" cy=\"150\" r=\"56\" fill=\"none\" stroke=\"#FF5DA2\" stroke-width=\"3\"/><g stroke=\"#FFF3D6\" stroke-width=\"2.6\" stroke-linecap=\"round\" opacity=\".85\"><line x1=\"150\" y1=\"134\" x2=\"150\" y2=\"51\"/><line x1=\"159.4\" y1=\"137.1\" x2=\"208.2\" y2=\"69.9\"/><line x1=\"165.2\" y1=\"145.1\" x2=\"244.2\" y2=\"119.4\"/><line x1=\"165.2\" y1=\"154.9\" x2=\"244.2\" y2=\"180.6\"/><line x1=\"159.4\" y1=\"162.9\" x2=\"208.2\" y2=\"230.1\"/><line x1=\"150\" y1=\"166\" x2=\"150\" y2=\"249\"/><line x1=\"140.6\" y1=\"162.9\" x2=\"91.8\" y2=\"230.1\"/><line x1=\"134.8\" y1=\"154.9\" x2=\"55.8\" y2=\"180.6\"/><line x1=\"134.8\" y1=\"145.1\" x2=\"55.8\" y2=\"119.4\"/><line x1=\"140.6\" y1=\"137.1\" x2=\"91.8\" y2=\"69.9\"/></g><g stroke=\"#FFF3D6\" stroke-width=\"1.2\" opacity=\".35\"><line x1=\"150\" y1=\"94\" x2=\"208.2\" y2=\"69.9\"/><line x1=\"182.9\" y1=\"104.7\" x2=\"150\" y2=\"51\"/><line x1=\"182.9\" y1=\"104.7\" x2=\"244.2\" y2=\"119.4\"/><line x1=\"203.3\" y1=\"132.7\" x2=\"208.2\" y2=\"69.9\"/><line x1=\"203.3\" y1=\"132.7\" x2=\"244.2\" y2=\"180.6\"/><line x1=\"203.3\" y1=\"167.3\" x2=\"244.2\" y2=\"119.4\"/><line x1=\"203.3\" y1=\"167.3\" x2=\"208.2\" y2=\"230.1\"/><line x1=\"182.9\" y1=\"195.3\" x2=\"244.2\" y2=\"180.6\"/><line x1=\"182.9\" y1=\"195.3\" x2=\"150\" y2=\"249\"/><line x1=\"150\" y1=\"206\" x2=\"208.2\" y2=\"230.1\"/><line x1=\"150\" y1=\"206\" x2=\"91.8\" y2=\"230.1\"/><line x1=\"117.1\" y1=\"195.3\" x2=\"150\" y2=\"249\"/><line x1=\"117.1\" y1=\"195.3\" x2=\"55.8\" y2=\"180.6\"/><line x1=\"96.7\" y1=\"167.3\" x2=\"91.8\" y2=\"230.1\"/><line x1=\"96.7\" y1=\"167.3\" x2=\"55.8\" y2=\"119.4\"/><line x1=\"96.7\" y1=\"132.7\" x2=\"55.8\" y2=\"180.6\"/><line x1=\"96.7\" y1=\"132.7\" x2=\"91.8\" y2=\"69.9\"/><line x1=\"117.1\" y1=\"104.7\" x2=\"55.8\" y2=\"119.4\"/><line x1=\"117.1\" y1=\"104.7\" x2=\"150\" y2=\"51\"/><line x1=\"150\" y1=\"94\" x2=\"91.8\" y2=\"69.9\"/></g><g fill=\"#FFF3D6\"><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"161.3\" cy=\"42.6\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.4s\" cx=\"183.4\" cy=\"47.3\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.8s\" cx=\"204\" cy=\"56.5\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"222.3\" cy=\"69.7\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.4s\" cx=\"237.4\" cy=\"86.5\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.8s\" cx=\"248.7\" cy=\"106.1\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"255.6\" cy=\"127.5\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.4s\" cx=\"258\" cy=\"150\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.8s\" cx=\"255.6\" cy=\"172.5\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"248.7\" cy=\"193.9\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.4s\" cx=\"237.4\" cy=\"213.5\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.8s\" cx=\"222.3\" cy=\"230.3\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"204\" cy=\"243.5\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.4s\" cx=\"183.4\" cy=\"252.7\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.8s\" cx=\"161.3\" cy=\"257.4\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"138.7\" cy=\"257.4\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.4s\" cx=\"116.6\" cy=\"252.7\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.8s\" cx=\"96\" cy=\"243.5\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"77.7\" cy=\"230.3\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.4s\" cx=\"62.6\" cy=\"213.5\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.8s\" cx=\"51.3\" cy=\"193.9\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"44.4\" cy=\"172.5\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.4s\" cx=\"42\" cy=\"150\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.8s\" cx=\"44.4\" cy=\"127.5\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"51.3\" cy=\"106.1\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.4s\" cx=\"62.6\" cy=\"86.5\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.8s\" cx=\"77.7\" cy=\"69.7\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"96\" cy=\"56.5\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.4s\" cx=\"116.6\" cy=\"47.3\" r=\"3\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.8s\" cx=\"138.7\" cy=\"42.6\" r=\"3\"/></g><g fill=\"#FFD97A\"><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"167.3\" cy=\"96.7\" r=\"2.6\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.6s\" cx=\"195.3\" cy=\"117.1\" r=\"2.6\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"206\" cy=\"150\" r=\"2.6\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.6s\" cx=\"195.3\" cy=\"182.9\" r=\"2.6\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"167.3\" cy=\"203.3\" r=\"2.6\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.6s\" cx=\"132.7\" cy=\"203.3\" r=\"2.6\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"104.7\" cy=\"182.9\" r=\"2.6\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.6s\" cx=\"94\" cy=\"150\" r=\"2.6\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.0s\" cx=\"104.7\" cy=\"117.1\" r=\"2.6\"/><circle class=\"rmw-bulb\" style=\"animation-delay:-0.6s\" cx=\"132.7\" cy=\"96.7\" r=\"2.6\"/></g><g transform=\"translate(150,42)\"><circle r=\"3.4\" fill=\"#FFD97A\" stroke=\"#C9851A\" stroke-width=\"1\"/><g transform=\"scale(1.18)\"><g class=\"rmw-gond\"><path d=\"M0,0 V9 M-9,15 L0,9 L9,15\" stroke=\"#FFF3D6\" stroke-width=\"1.8\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M-12,16 Q0,8 12,16 Z\" fill=\"#FF4D5E\"/><rect x=\"-11\" y=\"15\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#FF4D5E\"/><rect x=\"-8\" y=\"18\" width=\"16\" height=\"6\" rx=\"2\" fill=\"#2A1749\" opacity=\".75\"/><rect x=\"-11\" y=\"27\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#FFF3D6\" opacity=\".9\"/></g></g></g><g transform=\"translate(213.5,62.6)\"><circle r=\"3.4\" fill=\"#FFD97A\" stroke=\"#C9851A\" stroke-width=\"1\"/><g transform=\"scale(1.18)\"><g class=\"rmw-gond\"><path d=\"M0,0 V9 M-9,15 L0,9 L9,15\" stroke=\"#FFF3D6\" stroke-width=\"1.8\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M-12,16 Q0,8 12,16 Z\" fill=\"#FFB62E\"/><rect x=\"-11\" y=\"15\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#FFB62E\"/><rect x=\"-8\" y=\"18\" width=\"16\" height=\"6\" rx=\"2\" fill=\"#2A1749\" opacity=\".75\"/><rect x=\"-11\" y=\"27\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#FFF3D6\" opacity=\".9\"/></g></g></g><g transform=\"translate(252.7,116.6)\"><circle r=\"3.4\" fill=\"#FFD97A\" stroke=\"#C9851A\" stroke-width=\"1\"/><g transform=\"scale(1.18)\"><g class=\"rmw-gond\"><path d=\"M0,0 V9 M-9,15 L0,9 L9,15\" stroke=\"#FFF3D6\" stroke-width=\"1.8\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M-12,16 Q0,8 12,16 Z\" fill=\"#2ED3B7\"/><rect x=\"-11\" y=\"15\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#2ED3B7\"/><rect x=\"-8\" y=\"18\" width=\"16\" height=\"6\" rx=\"2\" fill=\"#2A1749\" opacity=\".75\"/><rect x=\"-11\" y=\"27\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#FFF3D6\" opacity=\".9\"/></g></g></g><g transform=\"translate(252.7,183.4)\"><circle r=\"3.4\" fill=\"#FFD97A\" stroke=\"#C9851A\" stroke-width=\"1\"/><g transform=\"scale(1.18)\"><g class=\"rmw-gond\"><path d=\"M0,0 V9 M-9,15 L0,9 L9,15\" stroke=\"#FFF3D6\" stroke-width=\"1.8\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M-12,16 Q0,8 12,16 Z\" fill=\"#FF5DA2\"/><rect x=\"-11\" y=\"15\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#FF5DA2\"/><rect x=\"-8\" y=\"18\" width=\"16\" height=\"6\" rx=\"2\" fill=\"#2A1749\" opacity=\".75\"/><rect x=\"-11\" y=\"27\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#FFF3D6\" opacity=\".9\"/></g></g></g><g transform=\"translate(213.5,237.4)\"><circle r=\"3.4\" fill=\"#FFD97A\" stroke=\"#C9851A\" stroke-width=\"1\"/><g transform=\"scale(1.18)\"><g class=\"rmw-gond\"><path d=\"M0,0 V9 M-9,15 L0,9 L9,15\" stroke=\"#FFF3D6\" stroke-width=\"1.8\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M-12,16 Q0,8 12,16 Z\" fill=\"#FF7A29\"/><rect x=\"-11\" y=\"15\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#FF7A29\"/><rect x=\"-8\" y=\"18\" width=\"16\" height=\"6\" rx=\"2\" fill=\"#2A1749\" opacity=\".75\"/><rect x=\"-11\" y=\"27\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#FFF3D6\" opacity=\".9\"/></g></g></g><g transform=\"translate(150,258)\"><circle r=\"3.4\" fill=\"#FFD97A\" stroke=\"#C9851A\" stroke-width=\"1\"/><g transform=\"scale(1.18)\"><g class=\"rmw-gond\"><path d=\"M0,0 V9 M-9,15 L0,9 L9,15\" stroke=\"#FFF3D6\" stroke-width=\"1.8\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M-12,16 Q0,8 12,16 Z\" fill=\"#8B5CFF\"/><rect x=\"-11\" y=\"15\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#8B5CFF\"/><rect x=\"-8\" y=\"18\" width=\"16\" height=\"6\" rx=\"2\" fill=\"#2A1749\" opacity=\".75\"/><rect x=\"-11\" y=\"27\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#FFF3D6\" opacity=\".9\"/></g></g></g><g transform=\"translate(86.5,237.4)\"><circle r=\"3.4\" fill=\"#FFD97A\" stroke=\"#C9851A\" stroke-width=\"1\"/><g transform=\"scale(1.18)\"><g class=\"rmw-gond\"><path d=\"M0,0 V9 M-9,15 L0,9 L9,15\" stroke=\"#FFF3D6\" stroke-width=\"1.8\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M-12,16 Q0,8 12,16 Z\" fill=\"#FF4D5E\"/><rect x=\"-11\" y=\"15\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#FF4D5E\"/><rect x=\"-8\" y=\"18\" width=\"16\" height=\"6\" rx=\"2\" fill=\"#2A1749\" opacity=\".75\"/><rect x=\"-11\" y=\"27\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#FFF3D6\" opacity=\".9\"/></g></g></g><g transform=\"translate(47.3,183.4)\"><circle r=\"3.4\" fill=\"#FFD97A\" stroke=\"#C9851A\" stroke-width=\"1\"/><g transform=\"scale(1.18)\"><g class=\"rmw-gond\"><path d=\"M0,0 V9 M-9,15 L0,9 L9,15\" stroke=\"#FFF3D6\" stroke-width=\"1.8\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M-12,16 Q0,8 12,16 Z\" fill=\"#2ED3B7\"/><rect x=\"-11\" y=\"15\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#2ED3B7\"/><rect x=\"-8\" y=\"18\" width=\"16\" height=\"6\" rx=\"2\" fill=\"#2A1749\" opacity=\".75\"/><rect x=\"-11\" y=\"27\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#FFF3D6\" opacity=\".9\"/></g></g></g><g transform=\"translate(47.3,116.6)\"><circle r=\"3.4\" fill=\"#FFD97A\" stroke=\"#C9851A\" stroke-width=\"1\"/><g transform=\"scale(1.18)\"><g class=\"rmw-gond\"><path d=\"M0,0 V9 M-9,15 L0,9 L9,15\" stroke=\"#FFF3D6\" stroke-width=\"1.8\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M-12,16 Q0,8 12,16 Z\" fill=\"#FFB62E\"/><rect x=\"-11\" y=\"15\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#FFB62E\"/><rect x=\"-8\" y=\"18\" width=\"16\" height=\"6\" rx=\"2\" fill=\"#2A1749\" opacity=\".75\"/><rect x=\"-11\" y=\"27\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#FFF3D6\" opacity=\".9\"/></g></g></g><g transform=\"translate(86.5,62.6)\"><circle r=\"3.4\" fill=\"#FFD97A\" stroke=\"#C9851A\" stroke-width=\"1\"/><g transform=\"scale(1.18)\"><g class=\"rmw-gond\"><path d=\"M0,0 V9 M-9,15 L0,9 L9,15\" stroke=\"#FFF3D6\" stroke-width=\"1.8\" fill=\"none\" stroke-linejoin=\"round\"/><path d=\"M-12,16 Q0,8 12,16 Z\" fill=\"#FF5DA2\"/><rect x=\"-11\" y=\"15\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#FF5DA2\"/><rect x=\"-8\" y=\"18\" width=\"16\" height=\"6\" rx=\"2\" fill=\"#2A1749\" opacity=\".75\"/><rect x=\"-11\" y=\"27\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#FFF3D6\" opacity=\".9\"/></g></g></g></g><circle cx=\"150\" cy=\"150\" r=\"17\" fill=\"#FF4D5E\" stroke=\"#FFF3D6\" stroke-width=\"3\"/><g fill=\"#FFD97A\"><ellipse cx=\"150\" cy=\"141.5\" rx=\"2.6\" ry=\"5\" transform=\"rotate(0 150 150)\"/><ellipse cx=\"150\" cy=\"141.5\" rx=\"2.6\" ry=\"5\" transform=\"rotate(45 150 150)\"/><ellipse cx=\"150\" cy=\"141.5\" rx=\"2.6\" ry=\"5\" transform=\"rotate(90 150 150)\"/><ellipse cx=\"150\" cy=\"141.5\" rx=\"2.6\" ry=\"5\" transform=\"rotate(135 150 150)\"/><ellipse cx=\"150\" cy=\"141.5\" rx=\"2.6\" ry=\"5\" transform=\"rotate(180 150 150)\"/><ellipse cx=\"150\" cy=\"141.5\" rx=\"2.6\" ry=\"5\" transform=\"rotate(225 150 150)\"/><ellipse cx=\"150\" cy=\"141.5\" rx=\"2.6\" ry=\"5\" transform=\"rotate(270 150 150)\"/><ellipse cx=\"150\" cy=\"141.5\" rx=\"2.6\" ry=\"5\" transform=\"rotate(315 150 150)\"/></g><circle cx=\"150\" cy=\"150\" r=\"4\" fill=\"#FFF3D6\"/></svg>";

  var DEFAULT_STEPS = ['Mela ka gate khul raha hai', 'Jhoola ghoom raha hai', 'Creators bula rahe hain', 'Reels load ho rahi hain', 'Bas ek chakkar aur', 'Mela taiyaar!'];

  function show(opts) {
    opts = opts || {};
    css();
    var steps = opts.steps || DEFAULT_STEPS;
    var el = document.createElement('div');
    el.className = 'rmw'; el.setAttribute('role', 'progressbar'); el.setAttribute('aria-valuemin', '0'); el.setAttribute('aria-valuemax', '100');
    el.innerHTML = '<div class="rmw-stage">' + WHEEL + '</div>'
      + '<div class="rmw-pct">0%</div><div class="rmw-bar"><i></i></div>'
      + '<div class="rmw-sub">' + (opts.label || 'ReelMela') + '</div>';
    document.body.appendChild(el);
    var stage = el.querySelector('.rmw-stage'), pctEl = el.querySelector('.rmw-pct'), bar = el.querySelector('.rmw-bar i');
    var cur = 0, lastStep = -1, side = 1, timer = null;

    var lastCloud = 0, queue = [];
    function cloud(p, msg) {
      var wait = Math.max(0, lastCloud + 650 - Date.now());
      lastCloud = Date.now() + wait;
      if (wait) { setTimeout(function () { pop(p, msg); }, wait); return; }
      pop(p, msg);
    }
    function pop(p, msg) {
      if (!stage.isConnected) return;
      var c = document.createElement('div'); c.className = 'rmw-cloud';
      side = -side;
      c.style.setProperty('--x', 'calc(-50% + ' + (side * (10 + Math.random() * 25)) + 'px)');
      c.style.top = (18 + Math.random() * 16) + '%';
      c.style.setProperty('--dx', (side * (10 + Math.random() * 15)) + 'px');
      c.innerHTML = '<b>' + p + '%</b>' + msg;
      stage.appendChild(c);
      setTimeout(function () { c.remove(); }, 2700);
    }

    function set(p, msg) {
      p = Math.max(cur, Math.min(100, Math.round(p)));
      cur = p;
      pctEl.textContent = p + '%'; bar.style.width = p + '%'; el.setAttribute('aria-valuenow', p);
      var n = steps.length - 1;
      var idx = p >= 100 ? n : Math.min(n - 1, Math.floor(p / (100 / n)));
      if (msg) cloud(p, msg);
      else if (idx !== lastStep) { lastStep = idx; cloud(p, steps[idx]); }
    }

    function done() {
      if (timer) clearInterval(timer);
      set(100);
      setTimeout(function () { Array.prototype.forEach.call(el.querySelectorAll('.rmw-cloud'), function (c) { c.remove(); }); el.classList.add('out'); setTimeout(function () { el.remove(); }, 550); }, opts.holdMs || 1100);
    }

    function auto(ms) {
      ms = ms || 4000;
      var start = Date.now();
      timer = setInterval(function () {
        var f = (Date.now() - start) / ms;
        set(Math.min(94, 100 * (1 - Math.pow(1 - Math.min(f, 1), 2))));
      }, 120);
    }

    set(0);
    return { set: set, done: done, auto: auto, el: el };
  }

  function css() {
    if (!document.getElementById('rmw-css')) {
      var st = document.createElement('style'); st.id = 'rmw-css'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
    }
  }

  var INLINE_LINES = ['Jhoola ghoom raha hai', 'Gondola upar ja rahi hai', 'Bas ek chakkar aur', 'Mela sajaa rahe hain'];
  function inline(el, label) {
    if (!el || el.getAttribute('data-rmw')) return;
    css();
    label = label || (el.textContent || '').trim() || 'Loading…';
    el.setAttribute('data-rmw', '1');
    el.innerHTML = '<span class="rmwi" role="status" aria-live="polite"><span class="rmwi-w">' + WHEEL + '</span>'
      + '<span class="rmwi-t"><span class="rmwi-p">0%</span><span class="rmwi-l"></span><span><span class="rmwi-c"></span></span></span></span>';
    el.querySelector('.rmwi-l').textContent = label;
    var pEl = el.querySelector('.rmwi-p'), cEl = el.querySelector('.rmwi-c'), start = Date.now(), last = -1;
    var t = setInterval(function () {
      if (!document.documentElement.contains(pEl)) { clearInterval(t); return; }
      var f = Math.min((Date.now() - start) / 3500, 1), p = Math.round(94 * (1 - Math.pow(1 - f, 2)));
      pEl.textContent = p + '%';
      var i = Math.min(INLINE_LINES.length - 1, Math.floor(p / 25));
      if (i !== last) { last = i; var c = cEl.cloneNode(); c.textContent = INLINE_LINES[i]; cEl.parentNode.replaceChild(c, cEl); cEl = c; }
    }, 150);
  }

  var RX = /^(loading|checking|counting|still loading)\b.*(…|\.\.\.)$/i;
  function candidate(el) {
    if (!el || el.nodeType !== 1 || el.getAttribute('data-rmw') || el.getAttribute('data-no-wheel')) return false;
    if (/^(BUTTON|OPTION|INPUT|TEXTAREA|SELECT|SCRIPT|STYLE|TITLE|A|LABEL)$/.test(el.tagName)) return false;
    if (el.children.length) return false;
    if (el.closest && el.closest('[data-rmw],.rmw')) return false;
    var t = (el.textContent || '').trim();
    return t.length < 70 && RX.test(t);
  }
  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (candidate(root)) { inline(root); return; }
    var all = root.querySelectorAll('p,div,span,h3,h4,li,small');
    for (var i = 0; i < all.length; i++) if (candidate(all[i])) inline(all[i]);
  }
  function watch() {
    if (!document.body) return;
    scan(document.body);
    if (!window.MutationObserver) return;
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'characterData') { var pe = m.target.parentNode; if (candidate(pe)) inline(pe); continue; }
        if (candidate(m.target)) { inline(m.target); continue; }
        for (var j = 0; j < m.addedNodes.length; j++) scan(m.addedNodes[j]);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();

  window.RMWheel = { show: show, inline: inline };
})();
