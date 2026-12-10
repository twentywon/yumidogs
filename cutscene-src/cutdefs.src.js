/* --- the scenes: d = length in seconds, goAt = when the result happens, cam = the shot, near = how far it may step up to lean on what is in front, f = the acting --- */
const cutIn2=(C,k)=>{const a=PX.a,s=C.side;return[Math.sin(a)*s*k,Math.cos(a)*s*k]};   // towards the turtle's middle line, from its camera side
const cutBed=C=>C.P.beds&&C.P.beds.find(b=>b.h===C.hot);
Object.assign(CUTS,{
  // carries the watering can by its handle in its mouth and tips it over the bed
  water:{d:4.2,goAt:3.3,near:.1,cam:{az:1.2,el:.22,dist:1.25,lf:.26,ly:.19},f(C){const k=C.w,p=C.win(1.1,3.35,.45);
    C.head(.16-.46*p,0,k);C.pit-=.06*p;C.mouth(1+.4*k);C.ps.wag=.35+.3*p;C.ps.ear=.3*k;
    const g=C.carry('can',k,{tilt:.14-.8*p+Math.sin(C.t*5)*.04*p});C.hide(C.P.can);
    if(p>.5)C.after(()=>{C.once('s',()=>SND.splash(.4));const q=C.tip(g),[vx,vz]=C.fwdV(.4*C.z),fl=pgroundY(q.x,q.z)+.04;
      C.emit('w',60,()=>C.fx('#9bdcff',q,vx+(Math.random()-.5)*.1,-.05,vz+(Math.random()-.5)*.1,{s:.036*C.z,g:1.9,l:.6,fl}))})}},
  // holds the can out under the stream from the barrel until it is full
  fill:{d:3.6,goAt:2.7,near:.05,cam:{az:1.2,el:.22,dist:1.25,lf:.24,ly:.19},f(C){const k=C.w,p=C.win(.8,2.8,.35),h=C.hot;
    C.head(.1-.1*C.e(.9,2.7),0,k);C.mouth(1+.4*k);C.ps.wag=.4;C.ps.ear=.4*k;
    const g=C.carry('can',k,{tilt:.12+Math.sin(C.t*13)*.03*p});C.hide(C.P.can);
    if(p>.5&&h)C.after(()=>{C.once('s',()=>SND.splash(.5));const q=g.localToWorld(new THREE.Vector3(0,.05,0)),dx=q.x-h.x,dz=q.z-h.z,dl=Math.hypot(dx,dz)||1,T=.3,s=new THREE.Vector3(h.x+dx/dl*Math.min(dl*.6,.24),q.y+.22*C.z,h.z+dz/dl*Math.min(dl*.6,.24));
      C.emit('w',40,()=>C.fx('#9bdcff',s,(q.x-s.x)/T+(Math.random()-.5)*.04,(q.y-s.y)/T+.95*T,(q.z-s.z)/T+(Math.random()-.5)*.04,{s:.034*C.z,g:1.9,l:T}));C.emit('b',5,()=>C.fx('b',q,(Math.random()-.5)*.2,.3,(Math.random()-.5)*.2,{s:.022*C.z,g:.8,l:.4}))})}},
  // laps from a bowl, then licks its lips
  drink:{d:3.2,goAt:2.3,cam:{az:.85,el:.2,dist:1.1,lf:.2,ly:.1},f(C){const a=C.win(.25,2.35,.3),b=C.win(2.25,3.1,.25),lap=Math.max(0,Math.sin(C.t*11));C.put('bowl',DLOW[0],0,0,{solve:1});
    C.low(a);C.head(-.04-lap*.05,0,a);C.mouth(1+lap*.8*a+.5*b);C.ps.tongue=Math.max(lap*a,b*(.5+.5*Math.sin(C.t*9)));C.head(.26,0,b);if(b>.3)C.eyes(.35);C.ps.wag=.3+.5*b;
    if(a>.5)C.after(()=>{const q=C.mouthAt(.005,-.01,0);C.emit('d',7,()=>C.fx('#9bdcff',q,(Math.random()-.5)*.25,.25,(Math.random()-.5)*.25,{s:.02*C.z,g:2,l:.4}))});
    if(b>.5)C.after(()=>C.once('sp',()=>{const q=C.headAt();for(let i=0;i<4;i++)C.fx('s',q,(Math.random()-.5)*.3,.3+Math.random()*.2,(Math.random()-.5)*.3,{s:.05*C.z,g:.5,l:.8})}))}},
  // scrabbles a hole with its front paws, shakes the seed packet over it, then noses the soil back
  sow:{d:4.7,goAt:3.25,near:.12,cam:{mid:1,az:1.05,el:.32,dist:1.05,ly:.12},f(C){const t=C.t,a=C.win(.45,1.8,.25),b=C.win(1.7,3.35,.3),c=C.win(3.3,4.35,.25),s=Math.sin(t*20),pour=C.win(2.1,3.3,.3);
    C.low(.5*a+.75*c);C.pit-=.09*a;C.roll+=Math.sin(t*10)*.035*a;C.paw(0,.22+.5*Math.max(0,s),a,.5);C.paw(1,.22+.5*Math.max(0,-s),a,.5);C.head(-.1,0,a);C.ps.wag=.5+.3*a;C.ps.tail=1;
    if(a>.5)C.after(()=>{const q=C.pawsAt(),[fx,fz]=C.fwdV(1);C.emit('so',16,()=>C.fx('#7a5636',q,-fx*.5+(Math.random()-.5)*.5,.55+Math.random()*.3,-fz*.5+(Math.random()-.5)*.5,{s:.026*C.z,g:2.6,l:.5,fl:q.y-.01}))});
    if(b>.02){const g=C.carry('seeds',b,{tilt:-2.1*pour+Math.sin(t*17)*.14*pour,grip:[0,-.03,0]});C.head(.05-.42*pour,Math.sin(t*17)*.07*pour,b);C.mouth(1+.3*b);
      if(t>2.3&&t<3.15)C.after(()=>{C.once('pl',()=>SND.plop());const q=g.localToWorld(new THREE.Vector3(0,-.036,0)),[vx,vz]=C.fwdV(.2*C.z);C.emit('sd',14,()=>C.fx('#f0e2b2',q,vx+(Math.random()-.5)*.1,.05,vz+(Math.random()-.5)*.1,{s:.018*C.z,g:2.2,l:.55,fl:pgroundY(q.x,q.z)+.06}))})}
    if(c>.02){const n=Math.max(0,Math.sin(t*8.5));C.head(-.05,Math.sin(t*4.2)*.22,c);C.r.head.position.x+=.014*n*c}}},
  // takes the stalk in its teeth and heaves; out it pops, and into the basket it goes
  harvest:{d:4.8,goAt:2.4,near:.12,cam:{mid:1,az:1,el:.3,dist:1.1,ly:.13},f(C){const t=C.t,dn=C.win(.5,2.45,.3),hv=dn*C.sm(1,2.35,t)*(.55+.45*Math.abs(Math.sin(t*9))),up=C.win(2.4,3.5,.3),sd=C.win(3.4,4.55,.25),s=C.side,B=cutBed(C);
    C.put('basket',.15,.21,0,{rad:.09});C.low(.62*dn);C.pit+=.07*hv;C.fwd-=.035*hv;C.head(-.08+.16*hv,0,dn);C.roll+=Math.sin(t*18)*.03*hv;C.paw(0,.18*hv,dn,.2);C.paw(1,.18*hv,dn,.2);C.ps.wag=.4+.5*up;C.ps.ear=.4*up;
    if(B){B.crop.rotation.x=t<2.4?.28*dn+.34*hv:0;C.undo('lean',()=>{B.crop.rotation.x=0})}
    C.y+=Math.sin(Math.PI*C.sm(2.4,2.85,t))*.02;C.head(.3,0,up);C.head(-.12,s*.95,sd);C.low(.3*sd);
    const inM=C.e(2.4,2.5)*(1-C.e(3.98,4.04)),sun=C.arg&&C.arg.k==='sun';if(inM>.02){C.carry('crop',inM,sun?{tilt:-1.5708,off:[.05,0,0]}:{off:[.012,-.004,0]});C.mouth(1+.35*inM)}
    if(t>4.02){const g=C.put('crop',0,0,sun?.16:.075,{key:'cropB',on:'basket'});g.scale.multiplyScalar(.9);C.once('pl',()=>SND.plop())}
    if(t>2.4)C.after(()=>C.once('sp',()=>{const q=C.mouthAt(.02,0,0);for(let i=0;i<6;i++)C.fx(i%2?'s':'#7a5636',q,(Math.random()-.5)*.5,.4+Math.random()*.3,(Math.random()-.5)*.5,{s:(i%2?.05:.024)*C.z,g:i%2?.6:2.4,l:.7})}))}},
  // tugs the weed out and flings it aside with a toss of the head
  weed:{d:3.7,goAt:2.2,near:.12,cam:{mid:1,az:1,el:.3,dist:1.1,ly:.13},f(C){const t=C.t,dn=C.win(.5,2.3,.3),hv=dn*C.sm(.95,2.15,t)*(.55+.45*Math.abs(Math.sin(t*10))),up=C.win(2.2,3.4,.25),fl=C.sm(2.75,3,t),s=C.side,B=cutBed(C);
    C.low(.62*dn);C.pit+=.07*hv;C.fwd-=.035*hv;C.head(-.08+.16*hv,0,dn);C.roll+=Math.sin(t*18)*.03*hv;C.ps.wag=.4+.4*up;
    if(B&&B.wd){B.wd.rotation.x=t<2.2?.28*dn+.34*hv:0;C.undo('lean',()=>{B.wd.rotation.x=0})}
    C.head(.22+.2*fl,s*(.55-1.5*fl),up);const inM=C.e(2.2,2.3)*(1-C.e(2.92,2.98));if(inM>.02){C.carry('weed',inM,{off:[.012,-.004,0]});C.mouth(1+.3*inM)}
    if(t>2.94)C.after(()=>C.once('fl',()=>{const q=C.mouthAt(.02,0,0),[ix,iz]=cutIn2(C,.9);for(let i=0;i<7;i++)C.fx(i%2?'#3e7a2e':'#5a9a3a',q,-ix+(Math.random()-.5)*.3,.5+Math.random()*.4,-iz+(Math.random()-.5)*.3,{s:.035*C.z,g:2.2,l:.8})}))}},
  // shakes the sack out over the bed
  fert:{d:3.7,goAt:2.8,near:.1,cam:{az:1.15,el:.26,dist:1.25,lf:.24,ly:.18},f(C){const k=C.w,p=C.win(.9,2.95,.35),sh=Math.sin(C.t*19);
    C.head(.12-.4*p,sh*.09*p,k);C.tilt(sh*.12*p,k);C.pit-=.05*p;C.mouth(1+.4*k);C.ps.wag=.4;
    const g=C.carry('sack',k,{tilt:-1.95*p+sh*.16*p,grip:[0,-.05,0]});
    if(p>.6)C.after(()=>{const q=C.tip(g),[vx,vz]=C.fwdV(.3*C.z),fl=pgroundY(q.x,q.z)+.06;C.emit('p',26,()=>C.fx(Math.random()<.25?'#efe6d2':'#5e4027',q,vx+(Math.random()-.5)*.2,0,vz+(Math.random()-.5)*.2,{s:.024*C.z,g:2.2,l:.6,fl}))})}},
  // two trowels of compost, carried in its mouth, into the sack beside it
  compost:{d:4.2,goAt:3.2,near:.1,cam:{az:1.15,el:.3,dist:1.3,lf:.18,ly:.14},f(C){const t=C.t,act=C.win(.5,3,.3),ph=(t-.6)/1.15,k=(.5-.5*Math.cos(ph*6.283))*act,up=Math.sin(ph*6.283)>0,s=C.side;
    const sk=C.put('sack',.13,.22,.072,{key:'sackG',arg:{col:'#b98a5a',in:'#5e4027'},rad:.06});
    C.low(.5*act*(1-k));C.head(-.05+.2*k,s*.85*k,C.w);C.mouth(1+.35*C.w);C.ps.wag=.4;
    const g=C.carry('trowel',C.w,{tilt:-.55+.25*k-1.1*C.sm(.5,.66,ph-Math.floor(ph))*(k>.3?1:0)}),ld=g.getObjectByName('load');if(ld)ld.visible=act>.5&&up;
    if(act>.5)C.after(()=>{const n=Math.floor(ph);if(ph-n>.5&&ph-n<.64&&n>=0&&n<2)C.once('t'+n,()=>{const q=C.tip(g),T=.42,p=sk.position;
      for(let i=0;i<6;i++)C.fx('#5e4027',q,(p.x-q.x)/T+(Math.random()-.5)*.08,(p.y+.06*C.z-q.y)/T+1.1*T,(p.z-q.z)/T+(Math.random()-.5)*.08,{s:.03*C.z,g:2.2,l:T});SND.plop()})})}},
  // the food on a plate in front of it: eats it up bite by bite, then licks its chops
  munch:{d:3.9,goAt:3.05,cam:{az:.85,el:.22,dist:1.1,lf:.2,ly:.1},f(C){const t=C.t,eat=C.win(.6,3.15,.3),bt=Math.max(0,Math.sin(t*8.5))*eat,sh=1-.7*C.e(.9,3.05),b=C.win(3.05,3.8,.25),k=C.arg.k||'bun';
    C.put('plate',DLOW[0],0,0,{solve:1});if(t<3.1){const g=C.put('food',DLOW[0],0,(k==='lettuce'?.03:k==='berry'?.047:.04),{key:'foodG',solve:1});g.scale.multiplyScalar(sh);g.position.y-=(1-sh)*.028*C.z}
    C.low(eat);C.head(-.02-.07*bt,0,eat);C.mouth(1+1.0*bt+.5*b);C.head(.26,0,b);C.ps.tongue=b*(.5+.5*Math.sin(t*10));if(b>.4)C.eyes(.35);C.ps.wag=.5+.4*b;
    if(eat>.5)C.after(()=>{const q=C.mouthAt(.005,-.01,0);C.emit('c',8,()=>C.fx('#e7c98a',q,(Math.random()-.5)*.3,.15,(Math.random()-.5)*.3,{s:.018*C.z,g:2.2,l:.5}));const n=Math.floor((t-.7)/.8);if(n>=0&&n<3)C.once('ch'+n,()=>SND.chomp&&SND.chomp())})}},
  // sits and offers a paw, tail going
  wave:{d:2.9,goAt:2,cam:{az:.62,el:.16,dist:1.15,lf:.06,ly:.2},f(C){const s=C.side,j=C.hand,wv=C.win(.5,2.5,.3);C.sit(C.w);C.paw(j,1.2+Math.sin(C.t*10)*.2,wv,.5);C.head(.14,s*.3*wv,C.w);C.tilt(s*.2*wv,C.w);
    C.ps.wag=.5+.5*wv;C.ps.ear=.5*C.w;C.mouth(1+.55*wv);C.ps.tongue=.5*wv;
    if(wv>.6)C.after(()=>C.emit('h',1.6,()=>{const q=C.headAt();C.fx('h',q,(Math.random()-.5)*.15,.22,(Math.random()-.5)*.15,{s:.055*C.z,g:-.05,l:.9})}))}},
  // sits with the bouquet in its mouth and holds it out
  give:{d:3.8,goAt:2.75,cam:{two:1,az:1.42,el:.2,dist:.9,ly:.2},f(C){const ex=C.win(1.1,3.3,.4),gone=C.e(2.7,2.8),k=C.w;C.sit(k);C.head(.12+.12*ex,0,k);C.r.head.position.x+=.018*ex;
    C.ps.wag=.5+.5*ex;C.ps.ear=.4*k;C.mouth(1+.35*k*(1-gone)+.5*gone*k);C.ps.tongue=.5*gone*k;
    const g=C.carry('bouquet',k*(1-gone),{tilt:-1.25,grip:[0,-.06,0]});
    if(gone>.1)C.after(()=>C.once('sp',()=>{const q=C.mouthAt(.05,0,0);for(let i=0;i<7;i++)C.fx(i%2?'s':'h',q,(Math.random()-.5)*.4,.3+Math.random()*.3,(Math.random()-.5)*.4,{s:.055*C.z,g:.3,l:.9})}));if(gone>.5)C.eyes(.35)}},
  // sits by the fire and lets its eyes close
  warm:{d:4,goAt:3,cam:{az:1.3,el:.2,dist:1.2,lf:.25,ly:.19},f(C){const t=C.t,k=C.w,dz=C.win(.9,3.7,.4);C.sit(k);C.roll+=Math.sin(t*1.5)*.03*k;C.head(.08-.12*dz+Math.sin(t*1.5)*.03,0,k);if(dz>.4)C.eyes(.25);C.ps.wag=.15;C.ps.ear=-.2*dz;
    C.after(()=>{const q=C.pawsAt();q.y+=.1*C.z;C.emit('e',5,()=>C.fx('#ffb04a',q,(Math.random()-.5)*.12,.16,(Math.random()-.5)*.12,{s:.02*C.z,g:-.12,l:1}))})}},
  // lies down and dozes
  nap:{cam:{az:.8,el:.26,dist:1.1,lf:.05,ly:.1,orb:.5,push:.16},f(C){const k=C.w,t=C.t;C.down(k);C.head(-.3,0,k);C.ps.wag=0;C.ps.tail=1-.6*k;if(C.e(.25,.6)>.5&&t<C.d-.3){C.eyes(.05);C.ps.sleep=k}
    if(t>.8&&t<C.d-.5)C.after(()=>C.emit('z',.95,()=>{const q=C.headAt();C.fx('z',q,(Math.random()-.5)*.06,.11,(Math.random()-.5)*.06,{s:.06*C.z,g:-.02,l:1.5})}))}},
  // hide and seek: down on its elbows, nose tucked in and eyes shut, counting
  count:{cam:{az:.5,el:.16,dist:.95,lf:.1,ly:.1,orb:.2,push:.05},f(C){const k=C.w;C.down(k);C.head(-.42+Math.sin(C.t*5.9)*.05,0,k);if(k>.5)C.eyes(.05);C.ps.wag=.55;C.ps.tail=1}},
  // sits and looks around: over its shoulder we see what it sees
  gaze:{d:3.3,goAt:2.6,cam:{az:2.5,el:.28,dist:1.3,lf:.3,ly:.2,orb:.25},f(C){C.sit(C.w);C.head(.14,Math.sin(C.t*1.7)*.6*C.w,C.w);C.ps.ear=.7*C.w;C.ps.wag=.3}},
  // nose up, eyes shut, ears blown back in the breeze
  breeze:{d:3.5,goAt:2.8,cam:{az:.7,el:.14,dist:1.1,ly:.2,orb:.4},f(C){const t=C.t,k=C.w;C.sit(k);C.roll+=Math.sin(t*1.8)*.03*k;C.head(.3,Math.sin(t*1.1)*.15,k);if(C.win(.6,3.2,.3)>.4)C.eyes(.2);C.ps.ear=-.6*k;C.ps.wag=.25;
    C.after(()=>C.emit('lf',4,()=>{const a=PX.a,q=new THREE.Vector3(PX.x-Math.sin(a)*.5+(Math.random()-.5)*.3,pgroundY(PX.x,PX.z)+.12+Math.random()*.3,PX.z-Math.cos(a)*.5+(Math.random()-.5)*.3);C.fx(Math.random()<.5?'#8cc463':'#e9c46a',q,Math.sin(a)*.55,.03,Math.cos(a)*.55,{s:.03*C.z,g:.08,l:1.6})}))}},
  // leans out to watch the fish, head following them
  peer:{d:3.3,goAt:2.6,cam:{az:2.3,el:.5,dist:1.3,lf:.3,ly:.1},f(C){const t=C.t,k=C.w;C.low(.4*k);C.head(-.1+Math.sin(t*2)*.05,Math.sin(t*1.3)*.3,k);C.tilt(Math.sin(t*.9)*.18,k);C.ps.ear=.6*k;C.ps.wag=.45;
    C.after(()=>C.emit('b',2.2,()=>{const [fx,fz]=C.fwdV((.36+Math.random()*.25)*C.z),a=PX.a,o=(Math.random()-.5)*.3;C.fx('b',new THREE.Vector3(PX.x+fx-Math.sin(a)*o,.02,PX.z+fz-Math.cos(a)*o),0,.05,0,{s:.04*C.z,g:0,l:.9})}))}},
  // nose working at it, then a blissful sigh
  sniff:{d:3.3,goAt:2.6,cam:{az:.9,el:.2,dist:1.08,lf:.18,ly:.17},f(C){const t=C.t,a=C.win(.3,1.95,.3),b=C.win(1.85,3.1,.3);C.low(.28*a);C.head(.02+Math.sin(t*24)*.03,Math.sin(t*3.1)*.12*a,a);C.r.head.position.x+=.014*a;C.ps.ear=.5*a;C.ps.wag=.35+.4*b;
    C.head(.34,0,b);if(b>.4)C.eyes(.2);C.mouth(1+.4*b);
    C.after(()=>C.emit('p',3,()=>{const q=C.mouthAt(.02,.02,0);C.fx(Math.random()<.4?'s':'#ffb7c8',q,(Math.random()-.5)*.12,.14,(Math.random()-.5)*.12,{s:.035*C.z,g:-.03,l:1.1})}))}},
  // the feed sack in its mouth: three tosses of the head send the feed out over the water
  toss:{d:4,goAt:3.2,cam:{az:1,el:.3,dist:1.4,lf:.36,ly:.16},f(C){const t=C.t,k=C.w,act=C.win(.6,3.2,.3),th=(t-.8)/.78,n=Math.floor(th),p=th-n,thr=n>=0&&n<3?1:0;
    const sw=thr*act*(C.sm(0,.42,p)*(1-C.sm(.42,.6,p))),fl=thr*act*C.sm(.42,.6,p)*(1-C.sm(.7,.98,p));
    C.head(.08-.34*sw+.4*fl,C.side*(-.3*sw+.12*fl),k);C.pit-=.05*fl;C.mouth(1+.4*k);C.ps.wag=.5;C.ps.ear=.4*k;
    const g=C.carry('sack',k,{tilt:-.5-.5*sw-1.2*fl,grip:[0,-.05,0]});
    if(thr)C.after(()=>{if(p>.56)C.once('t'+n,()=>{const q=C.tip(g),[vx,vz]=C.fwdV(1);for(let i=0;i<7;i++){const v=(.75+Math.random()*.5)*C.z;C.fx('#c98235',q,vx*v+(Math.random()-.5)*.25,.85+Math.random()*.3,vz*v+(Math.random()-.5)*.25,{s:.022*C.z,g:2.3,l:.85})}});
      if(p>.95||n>0&&p<.3)C.once('s'+(p>.95?n:n-1),()=>{const [fx,fz]=C.fwdV(.78*C.z),q=new THREE.Vector3(PX.x+fx,.03,PX.z+fz);SND.plop();for(let i=0;i<6;i++)C.fx(i%2?'b':'#bfe6ff',q,(Math.random()-.5)*.4,.35+Math.random()*.2,(Math.random()-.5)*.4,{s:.03*C.z,g:1.8,l:.5})})})}},
  // picks a little thing up in its mouth and shows it off
  pick:{d:2.7,goAt:1.45,cam:{az:.9,el:.24,dist:1.05,lf:.14,ly:.14},f(C){const t=C.t,dn=C.win(.25,1.5,.25),up=C.win(1.4,2.5,.25);C.low(dn);C.head(-.02,0,dn);C.head(.3,C.side*.25,up);C.ps.wag=.4+.5*up;C.ps.ear=.5*up;
    const w=C.e(1.4,1.5)*(1-C.e(2.4,2.5));if(w>.02){C.carry('pebble',w,{off:[.008,-.004,0]});C.mouth(1+.3*w)}
    if(t>1.6)C.after(()=>C.once('sp',()=>{const q=C.mouthAt(.03,.02,0);for(let i=0;i<5;i++)C.fx('s',q,(Math.random()-.5)*.35,.3+Math.random()*.25,(Math.random()-.5)*.35,{s:.05*C.z,g:.5,l:.8})}))}},
  // nose down, tail up: sand flies out behind its paws
  dig:{d:3.5,goAt:2.9,cam:{az:1.25,el:.2,dist:1.12,lf:.08,ly:.12},f(C){const t=C.t,act=C.win(.3,2.95,.3),s=Math.sin(t*22),pk=C.win(2.9,3.4,.2);C.low(.5*act);C.pit-=.1*act;C.roll+=Math.sin(t*11)*.04*act;
    C.paw(0,.2+.55*Math.max(0,s),act,.5);C.paw(1,.2+.55*Math.max(0,-s),act,.5);C.head(-.06,0,act);C.head(.3,0,pk);C.ps.wag=.8*act+.4;C.ps.tail=1;C.ps.ear=.4*pk;
    if(act>.5)C.after(()=>{const [fx,fz]=C.fwdV(1),col=C.arg.col||'#e8d29c',q=C.pawsAt();C.emit('sa',30,()=>C.fx(col,q,-fx*(.5+Math.random()*.5)+(Math.random()-.5)*.5,.6+Math.random()*.5,-fz*(.5+Math.random()*.5)+(Math.random()-.5)*.5,{s:.024*C.z,g:2.6,l:.6,fl:q.y-.01}))})}},
  // carries the bucket of sand over, tips it out where the castle will stand, pats it with its paws, and sits back pleased
  castle:{d:4.8,goAt:3.4,near:.2,block:P=>P.castle?[[P.castle.position.x,P.castle.position.y+.08,P.castle.position.z,.16]]:[],cam:{mid:1,az:1.1,el:.3,dist:1.15,ly:.13},f(C){const t=C.t,A=C.win(.3,1.8,.3),B=C.win(1.75,3.45,.25),E=C.win(3.4,4.55,.3),cp=C.P.castle,ar={col:'#3f8fd0'};
    if(A>.02){const sc=C.win(.6,1.65,.3),g=C.carry('bucket',A,{tilt:-1.3*sc+Math.sin(t*15)*.06*sc,arg:ar});C.head(.12-.3*sc,0,A);C.low(.3*sc*A);C.mouth(1+.35*A);if(t>.75&&t<1.5)C.after(()=>{const q=C.tip(g);C.emit('sa',14,()=>C.fx('#e8d29c',q,(Math.random()-.5)*.3,.35,(Math.random()-.5)*.3,{s:.022*C.z,g:2.4,l:.5}))})}
    if(t>1.8&&t<4.15&&cp){const g=cutProp(C.P,'bucket',ar,'bkG');if(g.parent!==C.P.scene)C.P.scene.add(g);g.visible=true;const up=C.sm(3.4,4.1,t);g.scale.setScalar(1.15*(1-.5*C.sm(3.85,4.15,t)));g.position.set(cp.position.x,cp.position.y+.055+up*.32,cp.position.z);g.rotation.set(Math.PI,PX.a,up*.8)}
    const s=Math.sin(t*14);C.low(.25*B);C.head(-.12,0,B);C.paw(0,.45+.5*Math.max(0,s),B,.35);C.paw(1,.45+.5*Math.max(0,-s),B,.35);
    C.sit(E);C.y+=Math.abs(Math.sin(t*9))*.008*E;C.head(.16,C.side*.3,E);C.mouth(1+.5*E);C.ps.tongue=.5*E;C.ps.wag=.4+.6*E;if(E>.5)C.eyes(.45)}},
  // up on its hind legs with both paws on the trunk: push, push, until things fall out of the tree
  push:{d:3.4,goAt:2.5,near:.3,cam:{mid:1,az:1.35,el:.1,dist:1.25,ly:.24},f(C){const t=C.t,k=C.w,act=C.win(.6,2.6,.3),ph=Math.max(0,Math.sin(t*9)),h=C.hot;C.up(k);C.paw(0,.3+.25*ph*act,k,-.5);C.paw(1,.3+.25*ph*act,k,-.5);C.fwd-=.014*(1-ph)*act;C.head(.3,0,k);C.ps.wag=.7;C.ps.ear=.5*k;
    if(act>.5){if(ph>.9)C.P.shake=1;if(h)C.after(()=>C.emit('lf',9,()=>C.fx(Math.random()<.5?'#5a9a3a':'#8cc463',new THREE.Vector3(h.x+(Math.random()-.5)*.9,.9+Math.random()*.5,h.z+(Math.random()-.5)*.9),(Math.random()-.5)*.2,-.25,(Math.random()-.5)*.2,{s:.04*C.z,g:.35,l:1.7})))}}},
  // turns its side to the trunk, leans in and rubs along it
  scratch:{d:3.6,goAt:2.9,near:.3,cam:{az:1.2,el:.24,dist:1.7,lf:0,ly:.17},f(C){const t=C.t,tn=C.w,rub=C.win(.9,2.9,.3);C.yaw=Math.PI*.5*tn*C.side;C.roll-=C.side*(.14+Math.sin(t*9)*.05)*rub;C.fwd+=Math.sin(t*4.5)*.02*rub;C.y+=(.5+.5*Math.sin(t*9))*.006*rub;
    C.head(.22,Math.sin(t*2)*.3,rub);C.tilt(-C.side*.25*rub,1);if(rub>.5)C.eyes(.25);C.mouth(1+.5*rub);C.ps.tongue=.4*rub;C.ps.wag=.3+.3*rub}},
  // rides and games: the camera just comes along
  // heading a ball back and forth with a friend: a little hop of the head each time the ball comes down on it
  ball:{cam:{two:1,az:1.42,dist:1.1,ly:.2},f(C){const p=Math.pow(Math.max(0,Math.cos(C.t/3.2*6.283)),8)*C.w;C.sit(C.w);C.head(.26+.08*Math.sin(C.t*3.93)-.25*p,0,C.w);C.eyes(1-.5*p);C.ps.wag=.8;C.ps.ear=.5*C.w;C.mouth(1+.4*C.w)}},
  // riding the playground things: the action itself says where the dog is and how it leans; here it is only kept out of what it rides
  ride:{free:1,live:1,envR:3,cam:{az:1.35,el:.3,dist:1.9,lf:0,ly:.18,orb:.25,push:0,keep:1},f(C){const a=C.arg;if(a&&a.act)a.act(C,PX.busy)}},
  follow:{cam:{az:1.35,el:.3,dist:1.9,lf:0,ly:.18,orb:.25,push:0,keep:1}}
});
