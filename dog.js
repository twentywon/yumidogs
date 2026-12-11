/* 호두: the dog. A skinned body grown in build/dog_build.py, a coat of shell fur drawn over it, and the poses.
   Space of the model: +x forward, +y up, +z the dog's right. All bones rest with no rotation, so an angle about z is a pitch
   (positive lifts what points forward, and swings what hangs down forward), about y a turn to the left, about x a roll. */
const DOG=(()=>{
const NOISE=`float fh(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.23));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float fn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const mkU=()=>({furG:{value:new THREE.Vector3(0,-1,0)},furS:{value:new THREE.Vector3()},furDen:{value:1500},furWet:{value:0},furDirt:{value:0},furTint:{value:new THREE.Color(1,1,1)},furMo:{value:0}});
/* the coat: the same skin drawn again and again, each layer a little further out along the hair, and only the hairs that reach that far are kept */
function furMat(shell,U){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,envMapIntensity:1});
  m.defines={FUR_SHELL:shell?1:0};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader=`attribute vec4 _fur;attribute float _droop;${shell?'attribute float lay;':''}
uniform vec3 furG,furS;uniform float furWet,furMo;varying float vLay,vLen;varying vec3 vRest;
`+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
float fH=${shell?'lay':'0.0'},fL=_fur.w*(1.0-.4*furWet);
// the hair round the mouth lies back as the mouth opens, or the open mouth would stay hidden behind the moustache
{float mz=abs(position.z),md=(.2358-max(mz-.007,0.0)*.35)-position.y,mh=.011*(1.0-pow(min(mz/.0182,1.0),2.4))*furMo;
 fL*=1.0-furMo*smoothstep(.184,.194,position.x)*(1.0-smoothstep(.019,.025,mz))*smoothstep(-.010,-.003,md)*(1.0-smoothstep(mh+.002,mh+.008,md));}
transformed+=(normal*(1.0-_droop*fH*.8)+_fur.xyz*_droop*fH*1.15)*fL*fH;
vLay=fH;vLen=fL;vRest=position;`).replace('#include <skinning_vertex>',`#include <skinning_vertex>
transformed+=(furG*(.35+_droop)*(1.0+1.5*furWet)+furS)*fL*fH*fH;`);
    sh.fragmentShader=`uniform float furDen,furWet,furDirt,furMo;uniform vec3 furTint;varying float vLay,vLen;varying vec3 vRest;float fBump=0.0;
${NOISE}
`+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float fA=1.0;
// the mouth: as it opens, a lens of skin under the lip line is cut away so the inside shows, and a dark lip runs along its lower edge
if(furMo>0.0&&vRest.x>.18){float ma=abs(vRest.z)/.0182;if(ma<1.0){float md=(.2358-max(abs(vRest.z)-.007,0.0)*.35)-vRest.y,mh=.011*(1.0-pow(ma,2.4))*furMo;
 if(md>-.0003&&md<mh)discard;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.025,.025),.92*furMo*(1.0-smoothstep(mh+.0004,mh+.0024,md))*step(-.0003,md));}}
{float px=length(fwidth(vRest));
 float lock=clamp(vLen/.016,.55,2.6);                         // long hair gathers into thicker locks
 float den=furDen/lock;den=den/max(1.0,px*den*.6);
 float n=fn(vRest*den)*.6+fn(vRest*den*2.13+3.7)*.4;
 float clump=fn(vRest*120.0/lock)*.65+fn(vRest*47.0)*.35;     // tufts: some stand a little longer than their neighbours
 #if FUR_SHELL
 float hh=vLay/(.62+.38*clump);
 if(hh>1.0)discard;
 float tip=1.0-smoothstep(.72,1.0,hh);
 float thr=mix(.30,.74,pow(hh,.9))+furWet*.15*hh;
 float w=max(fwidth(n)*.9,.03);fA=smoothstep(thr-w,thr+w,n)*tip;
 if(fA<.1)discard;
 #else
 float hh=0.0;
 #endif
 float deep=clamp(vLen/.014,.2,1.0);
 float ao=mix(1.0-.30*deep,1.0,pow(hh,.6))*(.84+.16*smoothstep(.2,.8,clump));
 diffuseColor.rgb*=furTint*ao*(.96+.07*n);
 fBump=clump;
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.74,.66),furDirt*(.35+.65*clump));
 diffuseColor.rgb*=1.0-furWet*.22;
}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hx=dFdx(fBump),hy=dFdy(fBump);
 vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
 vec3 g=sign(det)*(hx*r1+hy*r2);normal=normalize(abs(det)*normal-.0035*clamp(vLen/.022,0.0,1.0)*g);}`).replace('#include <output_fragment>',`#include <output_fragment>
gl_FragColor.a=fA;`)};
  if(shell){m.alphaToCoverage=true;m.side=THREE.DoubleSide;m.shadowSide=THREE.FrontSide}
  return m}

/* bone angles of each posture: [x,y,z] per bone; root: rise (m), pitch, and how far it slides forward */
const POSE={
  sit:{root:[-.062,0,-.012],body:[0,0,.72],chest:[0,0,.06],neck:[0,0,-.34],head:[0,0,-.36],
    legF:[0,0,-.70],legF2:[0,0,-.06],legF3:[0,0,0],legB:[0,0,.52],legB2:[0,0,-1.42],legB3:[0,0,1.52],tail:[0,0,-.75],tail2:[0,0,-.35]},
  down:{root:[-.108,0,0],body:[0,0,.02],chest:[0,0,0],neck:[0,0,.12],head:[0,0,-.1],
    legF:[0,0,-.62],legF2:[0,0,2.18],legF3:[0,0,-1.5],legB:[0,0,1.06],legB2:[0,0,-1.72],legB3:[0,0,2.02],tail:[0,0,-.9],tail2:[0,0,-.5]},
  // on its back, belly up: the back rests on the floor (lift: how much higher the spine is on the back than on the side), the head curls up off the floor to look at you,
  // the front paws fold over the chest and the hind legs fall open
  flip:{root:[-.095,0,0],lift:.02,body:[0,0,0],chest:[0,0,-.12],neck:[0,0,-.62],head:[0,0,-.48],
    legF:[.22,0,.35],legF2:[0,0,1.45],legF3:[0,0,-1.45],legB:[.38,0,.5],legB2:[0,0,-1.15],legB3:[0,0,.95],tail:[0,0,-1.1],tail2:[0,0,-.6]},
  stand:{root:[.012,0,-.06],body:[0,0,1.22],chest:[0,0,.1],neck:[0,0,-.55],head:[0,0,-.62],
    legF:[0,0,.55],legF2:[0,0,1.45],legF3:[0,0,-1.25],legB:[0,0,-.62],legB2:[0,0,-.42],legB3:[0,0,-.12],tail:[0,0,-.3]}};
const LEGS=['FL','FR','BL','BR'],LOFF=[0,.5,.5,0];
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);

const LSIDE=[-1,1,-1,1];
const ALL=[];
/* the game was written for an animal whose parts it moves directly; these stand-ins take what it writes
   (head: nod z, turn y, tilt x, reach x; body: bob y, sway x; legs: sweep y, lift x; eyes: scale y; mouth: scale y)
   and update() turns it into the dog's own way of moving */
function handles(){const n=()=>new THREE.Object3D();return{head:n(),body:n(),tail:n(),legs:[n(),n(),n(),n()],eyes:[n(),n()],mouth:n()}}
function build(scene,o){o=o||{};
  const root=scene.getObjectByName('dog');return make(root,o)}
function clone(src,o){o=o||{};
  const root=src.root.clone(true);root.position.set(0,0,0);root.rotation.set(0,0,0);root.scale.set(1,1,1);
  // a clone of a skinned mesh still points at the old bones: bind it to its own
  const by={};root.traverse(n=>{if(n.isBone)by[n.name]=n});
  const coat=root.getObjectByName('dog_coat');if(coat)coat.parent.remove(coat);
  root.traverse(n=>{if(n.isSkinnedMesh){const sk=src.skin.skeleton;n.bind(new THREE.Skeleton(sk.bones.map(b=>by[b.name]),sk.boneInverses),src.skin.bindMatrix)}});
  // the markers and touch shapes were cloned with the bones; they are made anew
  const drop=[];root.traverse(n=>{if(n.userData&&n.userData.dogAux)drop.push(n)});drop.forEach(n=>n.parent.remove(n));
  return make(root,o,src)}
function make(root,o,src){
  const skin=root.getObjectByName('dog_skin');
  const B={};root.traverse(n=>{if(n.isBone)B[n.name.slice(2)]=n});
  const rest={};if(src)for(const k in B)rest[k]=src.rest[k].clone();else for(const k in B)rest[k]=B[k].position.clone();
  // where each bone stands in the model (no bone is turned at rest, so the offsets just add up)
  const abs={};for(const k in B){const v=new THREE.Vector3();let n=B[k];while(n&&n.isBone){v.add(rest[n.name.slice(2)]);n=n.parent}abs[k]=v}
  const U=mkU();if(o.tint)U.furTint.value.set(o.tint).convertSRGBToLinear();
  // the under-coat: the skin itself, dark at the roots; it also throws the dog's shadow
  const g0=skin.geometry;if(!src){g0.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.18,0),.6);g0.boundingBox=null}
  skin.material=furMat(false,U);skin.castShadow=o.shadow!==false;skin.receiveShadow=o.shadow!==false;skin.frustumCulled=false;
  // the shells: one instanced copy of the skin per layer
  const g=new THREE.InstancedBufferGeometry();g.index=g0.index;for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);
  const MAXL=40,lay=new THREE.InstancedBufferAttribute(new Float32Array(MAXL),1);g.setAttribute('lay',lay);g.boundingSphere=g0.boundingSphere;
  const coat=new THREE.SkinnedMesh(g,furMat(true,U));coat.bind(skin.skeleton,skin.bindMatrix);coat.frustumCulled=false;coat.receiveShadow=o.shadow!==false;coat.castShadow=false;coat.name='dog_coat';skin.parent.add(coat);
  function layers(n){n=Math.max(4,Math.min(MAXL,n|0));if(n===dog.nLay)return;for(let i=0;i<n;i++)lay.array[i]=(i+1)/n;lay.needsUpdate=true;g.instanceCount=n;g._maxInstanceCount=n;dog.nLay=n}
  // solid parts
  const part=n=>root.getObjectByName('dog_'+n);
  const eyes=[part('eyeL'),part('eyeR')],lids=[part('lidL'),part('lidR')],nose=part('nose'),tongue=part('tongue'),mouthIn=part('mouth');
  const ud=(src?src.root.userData:root.userData)||{},ex=ud.eye||[.1855,.2655,.027],sk=ud.skull||[.15,.266,0],mo=ud.mouth||[.205,.232,0];
  if(!src){
    const eyeM=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.16,metalness:0,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:.5});
    eyes.forEach(e=>{e.material=eyeM});
    const lidM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide});
    lids.forEach((l,i)=>{l.material=lidM;const c=new THREE.Vector3(ex[0],ex[1],ex[2]*(i?1:-1)).sub(abs.head);
      // turn the cap about the centre of its eye: re-centre its geometry there
      l.geometry.translate(-c.x,-c.y,-c.z);l.position.copy(c)});
    // the eyes narrow when it smiles: they are squashed about their own centres
    eyes.forEach((e,i)=>{const c=new THREE.Vector3(ex[0],ex[1],ex[2]*(i?1:-1)).sub(abs.head);e.geometry.translate(-c.x,-c.y,-c.z);e.position.copy(c)});
    nose.material=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.38,clearcoat:.6,clearcoatRoughness:.25,envMapIntensity:1.1});
    tongue.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,side:THREE.DoubleSide});
    mouthIn.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide});
    for(const p of [...eyes,...lids,nose,tongue,mouthIn]){p.castShadow=false;p.receiveShadow=false}}
  // the open mouth: the skin shader cuts a lens out under the lip line as the jaw drops; behind the cut sits this dark pocket with the tongue in it,
  // tied to the head and jaw exactly as the skin beside it is, so it stretches open with the cut
  let mouthS=root.getObjectByName('dog_mouthS');
  if(!mouthS){const lips=part('lips'),lp=lips&&lips.geometry.attributes.position;
    if(lp){const ZC=.0182,pos=[],col=[],nor=[],si=[],sw=[],idx=[],hi=skin.skeleton.bones.indexOf(B.head),ji=skin.skeleton.bones.indexOf(B.jaw);
      const lipAt=z=>{let sx=0,n=0;for(let i=0;i<lp.count;i++)if(Math.abs(lp.getZ(i)+abs.head.z-z)<.0013){sx+=lp.getX(i)+abs.head.x;n++}return[n?sx/n:.214,.2358-Math.max(Math.abs(z)-.007,0)*.35,z]};
      // how far the skin follows the jaw, by how far below the lip line it lies (read off the skin itself)
      const WJ=[[0,.05],[.0027,.09],[.0046,.15],[.0071,.31],[.0083,.38],[.0111,.52],[.0138,.58],[.02,.59]],wj=d=>{if(d<=0)return .05*Math.max(0,1+d/.004);let i=0;while(i<WJ.length-2&&d>WJ[i+1][0])i++;const p=WJ[i],q=WJ[i+1];return p[1]+(q[1]-p[1])*Math.max(0,Math.min(1,(d-p[0])/(q[0]-p[0])))};
      const hole=a=>.011*(1-Math.pow(Math.abs(a),2.4));
      const put=(a,d,inn,c,n)=>{const L=lipAt(a*ZC),w=wj(d);pos.push(L[0]-1.15*Math.max(0,d)-inn,L[1]-d,L[2]);col.push(c[0],c[1],c[2]);{const l=Math.hypot(n[0],n[1],n[2]);nor.push(n[0]/l,n[1]/l,n[2]/l)}si.push(hi,ji,0,0);sw.push(1-w,w,0,0);return pos.length/3-1};
      const grid=(nu,nv,f)=>{const g=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)g.push(f(i/nu*2-1,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=g[j*(nu+1)+i],b=a+1,c=g[(j+1)*(nu+1)+i],d=c+1;idx.push(a,b,c,b,d,c)}};   // wound to face out of the mouth
      // the inside: a shallow pocket reaching a little past the cut on every side, nearly black at its edge and dark red further in
      grid(24,9,(a,t)=>{const a2=a*1.05,H=hole(Math.min(1,Math.abs(a2))),d=-.0025+t*(H+.004),e=Math.min(1,Math.min(t,1-t)*4,(1.05-Math.abs(a2))*4),k=e*e*(3-2*e);
        return put(a2,d,.0036+.004*Math.sin(Math.PI*t)*(1-a*a),[.022+.07*k,.014+.008*k,.014+.012*k],[1,.3-.6*t,.5*a])});
      // the tongue: lying in the lower half, its tip on the lower lip, a soft groove down the middle
      grid(12,7,(u,v)=>{const wd=.62*Math.sqrt(1-.7*(1-v)*(1-v)),a=u*wd,H=hole(Math.abs(a)),d=H*(.34+.1*u*u+(.68-.2*u*u*u*u-.1*u*u)*v),g=1-.24*Math.exp(-u*u*30),sh=.78+.22*v;
        return put(a,d,.0022+.003*(1-v)*(1-v)-.0012*(1-u*u)*v,[.9*g*sh,.36*g*sh,.42*g*sh],[1,.1+.55*v,.9*u-.5*Math.sign(u)*Math.exp(-u*u*30)])});
      const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));mg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));mg.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
      mg.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));mg.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));mg.setIndex(idx);mg.boundingSphere=g0.boundingSphere;
      mouthS=new THREE.SkinnedMesh(mg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,side:THREE.DoubleSide}));mouthS.name='dog_mouthS';mouthS.bind(skin.skeleton,skin.bindMatrix);skin.parent.add(mouthS)}}
  if(mouthS){mouthS.frustumCulled=false;mouthS.castShadow=false;mouthS.receiveShadow=false;mouthS.visible=false}
  // markers the game reads: the middle of the head, and the front of the mouth
  const aux=x=>{x.userData.dogAux=1;return x};
  const skull=aux(new THREE.Object3D());skull.position.set(sk[0],sk[1],sk[2]).sub(abs.head);B.head.add(skull);
  const mouth=aux(new THREE.Object3D());mouth.position.set(mo[0],mo[1],mo[2]).sub(abs.head);B.head.add(mouth);
  // what a finger can touch: simple unseen shapes that ride on the bones
  const hitM=new THREE.MeshBasicMaterial({visible:false});
  const hit=(bone,c,r,sc)=>{const m=aux(new THREE.Mesh(new THREE.SphereGeometry(1,12,8),hitM));m.position.set(c[0],c[1],c[2]).sub(abs[bone]);m.scale.set(r*(sc?sc[0]:1),r*(sc?sc[1]:1),r*(sc?sc[2]:1));B[bone].add(m);m.userData.bone=bone;return m};
  const hitBody=[hit('chest',[.06,.16,0],.082,[1.05,1,.95]),hit('body',[-.055,.165,0],.082,[1.25,.95,.9])];
  const hitHead=[hit('head',[.152,.264,0],.072,[1,1,1.1]),hit('head',[.204,.243,0],.034)];
  const hitPaw=[hit('legFL2',[.078,.045,-.038],.04,[.8,1.5,.8]),hit('legFR2',[.078,.045,.038],.04,[.8,1.5,.8])];
  const hitTail=[hit('tail3',[-.135,.275,0],.06)];
  const dog={root,B,rest,skin,coat,eyes,lids,nose,tongue,mouthS,skull,mouth,hitBody,hitHead,hitPaw,hitTail,layers,U,nLay:0,h:handles(),direct:false,
    // the dog's own controls, set by the game on top of what the stand-ins carry
    P:{cyc:0,amp:0,k:0,duty:.55,sit:0,down:0,flip:0,fdir:1,stand:0,hx:0,hy:0,hz:0,lunge:0,reach:0,jaw:0,tongue:0,blink:0,ear:0,wag:0,tailUp:1,breath:1,pant:0,scratch:0,q:null,sleep:0,wet:0,dirt:0,bob:0,sway:0,sw:[0,0,0,0],lf:[0,0,0,0],rf:[0,0],rb:[0,0],run:0,rc:0,smile:0},
    S:{t:0,earL:[0,0,0,0],earR:[0,0,0,0],hp:new THREE.Vector3(),hv:new THREE.Vector3(),ok:false,wagPh:0,last:-1},
    update};
  ALL.push(dog);layers(o.layers||LAY);
  const add=(b,x,y,z)=>{const n=B[b];if(n){n.rotation.x+=x;n.rotation.y+=y;n.rotation.z+=z}};
  const q1=new THREE.Quaternion(),v1=new THREE.Vector3(),v2=new THREE.Vector3();
  // the upper lids hinge across the way each eye looks (a little outwards), so they close straight down over it
  const LAX=[new THREE.Vector3(.32,0,1).normalize(),new THREE.Vector3(-.32,0,1).normalize()];
  function read(){const h=dog.h,P=dog.P;
    P.hz=h.head.rotation.z;P.hy=h.head.rotation.y;P.hx=h.head.rotation.x;P.lunge=Math.max(0,h.head.position.x);
    P.bob=h.body.position.y;P.sway=h.body.rotation.x;
    for(let j=0;j<4;j++){const r=h.legs[j].rotation;P.sw[j]=r.y*LSIDE[j]*.6;P.lf[j]=Math.max(0,Math.min(1.6,-r.x*LSIDE[j]/.4))}
    P.blink=Math.max(0,Math.min(1,1-Math.min(h.eyes[0].scale.y,h.eyes[1].scale.y)));
    P.jaw=Math.max(0,Math.min(1,(h.mouth.scale.y-1)/1.1))}
  /* one frame: postures blended, then the walk, the tricks and the small living things on top */
  function update(dt,tm){const P=dog.P,S=dog.S;S.t=tm;
    if(!dog.direct)read();
    else{const C=P.cyc;for(let j=0;j<4;j++){let u=(C+LOFF[j])%1;if(u<0)u+=1;const D=P.duty;
      if(u<D){P.sw[j]=(1-2*u/D)*P.amp*P.k;P.lf[j]=0}else{const t=(u-D)/(1-D),e=t*t*(3-2*t);P.sw[j]=(2*e-1)*P.amp*P.k;P.lf[j]=Math.sin(Math.PI*t)*P.k}}
      const c2=C*Math.PI*2,st=P.k*Math.min(1,P.amp/.3);P.bob=Math.abs(Math.sin(c2))*.004*st;P.sway=Math.sin(c2)*.04*st}
    for(const k in B){B[k].rotation.set(0,0,0);B[k].position.copy(rest[k]);B[k].scale.set(1,1,1)}
    // rolling over is three things in a row: it drops to its elbows, tips onto its side, and only then turns belly up and lets its legs go
    const kf=Math.max(0,Math.min(1,P.flip)),kd=sm(kf/.38)*(1-sm((kf-.42)/.4)),kr=sm((kf-.32)/.6);
    const w={sit:sm(P.sit),down:Math.max(sm(P.down)*(1-sm((kf-.42)/.4)),kd),flip:sm((kf-.42)/.5),stand:sm(P.stand)};
    // to give a paw it sits down first (unless it is lying down or up on its hind legs already)
    if(P.q&&P.q.k==='paw'){const a=Math.min(1,P.q.t/P.q.dur);w.sit=Math.max(w.sit,sm(a/.2)*(1-sm((a-.84)/.16))*(1-Math.max(w.down,w.flip,w.stand)))}
    let ry=0,rx=0;
    for(const k in w){const a=w[k];if(a<=0)continue;const D=POSE[k];ry+=D.root[0]*a;rx+=D.root[2]*a;
      for(const b in D){if(b==='root'||b==='lift')continue;const r=D[b];
        if(b.startsWith('leg'))for(const s of 'LR')add(b.slice(0,4)+s+b.slice(4),r[0]*a*(s==='L'?1:-1),r[1]*a*(s==='L'?1:-1),r[2]*a);
        else add(b,r[0]*a,r[1]*a,r[2]*a)}}
    const up=1-Math.max(w.sit,w.down,w.flip,w.stand);          // how much it is on its four feet
    const fr=1-Math.max(w.down,w.flip,w.stand),bk=up;          // sitting, the front legs still step
    // the legs: a foot on the ground sweeps back; lifted, the leg folds and swings forward
    for(let j=0;j<4;j++){const n='leg'+LEGS[j],f=j<2,k=f?fr:bk,sw=P.sw[j]*k,lf=P.lf[j]*k;
      if(f){add(n,0,0,sw-lf*.12);add(n+'2',0,0,lf*.75);add(n+'3',0,0,-lf*.95+Math.max(0,-sw)*.45)}
      else{add(n,0,0,sw+lf*.2);add(n+'2',0,0,-lf*.7);add(n+'3',0,0,lf*.75-Math.max(0,sw)*.3)}}
    // a front paw lifted on purpose (rf: the whole leg swung forward and up, rb: the elbow bent), on top of any posture
    for(let i=0;i<2;i++){const a=P.rf[i],e=P.rb[i];if(!a&&!e)continue;const n='legF'+'LR'[i],sd=i?1:-1;add(n,sd*.1*Math.min(1,Math.abs(a)),0,a);add(n+'2',0,0,e);add(n+'3',0,0,-e*.85)}
    {const st=P.sway*up;add('body',st,st*.7,0);add('chest',0,-st*1.1,0);add('tail',st*2.5,0,0);ry+=P.bob*up-.002*Math.min(1,Math.abs(P.sway)*30)*up}
    // breathing, and panting when warm from play
    let jw=P.jaw;{const f=1.6+P.pant*9,b=Math.sin(tm*f)*(.006+P.pant*.004)*P.breath;B.chest.scale.set(1,1+b,1+b*1.4);jw=Math.max(jw,P.pant*(.5+.2*Math.sin(tm*f)),P.smile*(.82+.06*Math.sin(tm*2.6)))}   // a happy dog: mouth open and easy, tongue showing, eyes narrowed
    // reaching down to the floor: to sniff, to eat, to pick something up (the front end dips, the neck stretches)
    const rc=sm(P.reach)*(1-w.flip)*(1-w.stand),lowered=w.down+w.sit*.25;
    if(rc>0){const a=rc*(1-lowered*.75),u=a*up;add('body',0,0,-.16*u);add('chest',0,0,-.3*u);add('neck',0,0,-.95*a);add('head',0,0,-.42*a);for(const s of 'LR'){add('legF'+s,0,0,-.2*u);add('legF'+s+'2',0,0,.95*u);add('legF'+s+'3',0,0,-.3*u);add('legB'+s,0,0,.16*u)}B.body.position.y-=.012*u;B.neck.position.x+=.012*a}
    // the head: where it looks (hy turn, hz nod, hx tilt), shared with the neck
    add('neck',P.hx*.3,P.hy*.45,P.hz*.45);add('head',P.hx*.7,P.hy*.55,P.hz*.55);
    B.head.position.x+=P.lunge*.7;B.neck.position.x+=P.lunge*.3;
    const T2=S.tr||(S.tr={ry:0,rp:0,rr:0,rx:0});T2.ry=T2.rp=T2.rr=T2.rx=0;
    // at a run (run 0..1, rc: where it is in the stride) it gallops: the back arches as the hind feet come under and stretches out in the leap,
    // the front end dips as the front feet land, the whole dog rises twice a stride, and the ears and tail stream behind
    const run=sm(P.run)*up;
    if(run>0){const c=P.rc*Math.PI*2,g=Math.cos(c-2.64),air=.5+.5*Math.cos(2*(c-2.64));
      add('body',0,0,.1*g*run);add('chest',0,0,-.24*g*run);add('neck',0,0,(.16*g+.1)*run);add('head',0,0,(.05*g-.04)*run);
      for(const s of 'LR'){add('legF'+s,0,0,(.2-.12*g)*run);add('legB'+s,0,0,(.08+.16*g)*run);add('ear'+s,0,0,-.25*run);add('ear'+s+'2',0,0,(-.3+.25*Math.sin(2*c))*run)}
      T2.rp-=.085*Math.cos(c-1.07)*run;T2.ry+=(.006+.016*air)*run}
    if(P.q)trick(P.q,w,up,tm,T2);
    // jaw, tongue, lids
    jw=Math.max(0,Math.min(1,jw));B.jaw.rotation.z-=jw*.55;U.furMo.value=Math.min(1,jw*1.7);if(dog.mouthS)dog.mouthS.visible=jw>.03;
    const tg=Math.max(P.tongue,P.pant*.8,P.smile*.5);tongue.visible=P.tongue>.05&&P.smile<.3;   // only for a lick: an open mouth shows the tongue of the mouth sheet
    tongue.position.x=tg*.02+jw*.0075;tongue.position.y=jw*.0146;tongue.rotation.z=-tg*.2-jw*.06;   // lifted with the open jaw so it shows in the mouth, right under the lip line, and not as a pink tag below the chin fur
    tongue.scale.set(1+tg*.25,1,1+tg*.1);
    for(let i=0;i<2;i++){const l=lids[i],c=Math.max(.06,Math.min(1,Math.max(P.blink,P.sleep)));l.quaternion.setFromAxisAngle(LAX[i],1.3-1.92*c);l.visible=true;eyes[i].scale.y=1-.08*P.smile}
    // ears: lifted when it listens, laid back when shy; they swing a beat behind the head
    if(dt>0){spring(S.earL,dt,-1);spring(S.earR,dt,1)}
    {const e=P.ear,lift=Math.max(0,e)*.6,back=Math.max(0,-e)*.45;
      const up=lift*.7-back*.7-.06;                                   // the ears stand out from the head: + raises the tips, - lets them fall
      add('earL',up+S.earL[0],back*.3,S.earL[2]);add('earR',-up+S.earR[0],-back*.3,S.earR[2]);
      add('earL2',up*.7+S.earL[0]*1.4,0,S.earL[2]*1.3);add('earR2',-up*.7+S.earR[0]*1.4,0,S.earR[2]*1.3)}
    // tail: carried over the back, lower when sad or asleep; the wag runs down it like a whip
    {S.wagPh+=dt*(6+P.wag*12);const a=P.wag*(.3+.45*P.wag),wv=i=>Math.sin(S.wagPh-i*.55)*a*(1+i*.3),lo=Math.max(1-P.tailUp,.6*sm(P.run));
      add('tail',wv(0)*.6,wv(0)*.5,-lo*1.1);add('tail2',wv(1)*.5,wv(1)*.45,-lo*.7);add('tail3',wv(2)*.45,wv(2)*.4,-lo*.35);add('tail4',wv(3)*.4,wv(3)*.4,-lo*.2)}
    if(P.scratch>0){const a=P.scratch*up;add('legBR',-.25*a,0,1.0*a);add('legBR2',0,0,(-1.15+Math.sin(tm*30)*.4)*a);add('legBR3',0,0,.9*a);add('head',.4*a,0,-.15*a);add('neck',.25*a,0,-.2*a);add('body',.14*a,0,0)}
    // the body rides on the root bone: lift, slide, pitch and roll (the game turns and places the whole dog)
    B.body.position.y+=ry+T2.ry;B.body.position.x+=rx+T2.rx;B.body.rotation.z+=T2.rp;
    // on its back it is never quite still: it rocks a little from side to side
    const rock=w.flip*(1-(P.q&&P.q.k==='wmill'?1:0))*Math.sin(tm*2.3)*.09;
    const roll=T2.rr+(Math.PI*kr+rock)*P.fdir;
    if(roll){q1.setFromAxisAngle(v1.set(1,0,0),roll);B.body.quaternion.premultiply(q1);B.body.position.y+=(1-Math.cos(roll))*.5*(T2.rr?.033:POSE.flip.lift)}   // rolled over, it lies on its back
    // the coat hangs down whatever way up the dog is, and lags a little when it moves
    root.updateMatrixWorld(true);B.body.getWorldQuaternion(q1).invert();
    U.furG.value.set(0,-1,0).applyQuaternion(q1).multiplyScalar(.5);
    B.body.getWorldPosition(v1);if(S.ok&&dt>0){v2.subVectors(v1,S.hp).divideScalar(Math.max(dt,1e-3));S.hv.lerp(v2,Math.min(1,dt*6))}S.hp.copy(v1);S.ok=true;
    U.furS.value.copy(S.hv).multiplyScalar(-.28).clampLength(0,.6).applyQuaternion(q1);
    U.furWet.value=P.wet;U.furDirt.value=P.dirt}
  function spring(s,dt,sd){const P=dog.P,hx=P.hx,hz=P.hz,hy=P.hy;// s: [x angle, x speed, z angle, z speed]; driven by how the head turns and nods
    if(s.p===undefined)s.p=[hx,hz,hy];const dx=hx-s.p[0],dz=hz-s.p[1],dy=hy-s.p[2];s.p=[hx,hz,hy];dt=Math.min(dt,.033);
    s[1]+=(-90*s[0]-9*s[1])*dt-dx*2.2-dy*sd*1.2;s[0]+=s[1]*dt;s[3]+=(-90*s[2]-9*s[3])*dt-dz*2.5;s[2]+=s[3]*dt;
    s[0]=Math.max(-.7,Math.min(.7,s[0]));s[2]=Math.max(-.7,Math.min(.7,s[2]))}
  /* tricks: q={k,t,dur,dir,side,of}; they write on top of the postures. The turn of a spin is the game's (it turns the whole dog). */
  function trick(q,w,up,tm,T2){const S=dog.S,a=Math.min(1,q.t/q.dur),t=q.t,sg=(e0,e1,x)=>sm((x-e0)/(e1-e0)),env=(i,o)=>sg(0,i,a)*(1-sg(o,1,a));
    if(q.k==='paw'){const e=sg(.14,.36,a)*(1-sg(.7,.86,a)),s=q.side?'L':'R',o=q.side?'R':'L',sd=q.side?-1:1,hi=1-w.down*.6,si=w.sit,bob=Math.sin(t*8)*.09*sg(.36,.45,a);
      // the paw comes up to hand height with the elbow bent and the wrist loose, and bobs there as if it were being shaken; the weight goes onto the other leg
      add('legF'+s,sd*.14*e,0,(1.05+.5*si+bob)*e*hi+w.down*.3*e);add('legF'+s+'2',0,0,(.55+.3*si+bob*.8)*e);add('legF'+s+'3',0,0,-(.5+.45*si)*e);
      add('legF'+o,-sd*.06*e,0,-.05*e*si);add('body',-sd*.06*e,0,0);add('chest',-sd*.05*e,0,0);add('head',sd*.14*e,-sd*.12*e,.1*e);T2.rp+=.03*e*up}
    else if(q.k==='spin'){const e=env(.08,.9);add('body',0,q.dir*.3*e,0);add('chest',0,q.dir*.35*e,0);add('neck',0,q.dir*.35*e,0);add('head',-q.dir*.15*e,q.dir*.3*e,0)}
    else if(q.k==='shake'){const e=env(.12,.88),s=Math.sin(t*15);add('head',s*.55*e,s*.18*e,0);add('neck',s*.25*e,0,0);add('chest',-s*.12*e,0,0);add('body',-s*.08*e*up,0,0);S.earL[1]+=s*e*1.2;S.earR[1]+=s*e*1.2}
    else if(q.k==='hstand'){const uA=sg(0,.22,a),uB=sg(.6,.86,a),on=uA*(1-uB),dn=1-w.down;
      T2.rp+=-1.35*on;T2.ry+=(.085+.1*w.down)*on;T2.rx+=.03*on;for(const s of 'LR'){add('legF'+s,0,0,(1.25+.62*w.down)*on);add('legF'+s+'2',0,0,-2.18*w.down*on);add('legF'+s+'3',0,0,1.5*w.down*on);
        add('legB'+s,0,0,(-.9+Math.sin(t*8+(s==='L'?0:2))*.25)*on-1.06*w.down*on);add('legB'+s+'2',0,0,(1.3+1.2*w.down)*on);add('legB'+s+'3',0,0,(-1.6-1.2*w.down)*on)}
      add('neck',0,0,.5*on);add('head',0,0,.75*on);add('tail',0,0,.5*on)}
    else if(q.k==='wmill'){const e=env(.1,.9);for(const s of 'LR'){add('legF'+s,0,0,.3*Math.sin(t*9)*e);add('legB'+s,0,0,-.3*Math.sin(t*9)*e)}add('head',0,0,.15*e)}
    else if(q.k==='dance'){const e=env(.1,.9),b=t*7.5,s=Math.sin(b);T2.ry+=Math.abs(s)*.012*e;add('body',s*.1*e,0,0);
      add('legFL',0,0,(.25+s*.45)*e);add('legFR',0,0,(.25-s*.45)*e);add('head',-s*.2*e,Math.sin(b*.5)*.25*e,0);add('legBL',0,0,Math.max(0,s)*.25*e);add('legBR',0,0,Math.max(0,-s)*.25*e)}
    else if(q.k==='fail'){const e=env(.2,.8);add('body',Math.sin(t*10)*.08*e,0,0);add('head',Math.sin(t*14)*.2*e,0,-.2*e);T2.ry+=Math.abs(Math.sin(t*9))*.006*e}
    else if(q.k==='roll'){T2.rr+=q.ang||0;const c=Math.abs(Math.sin((q.ang||0)*.5));for(const s of 'LR'){add('legF'+s,0,0,.6*c);add('legF'+s+'2',0,0,1.0*c);add('legB'+s,0,0,.6*c);add('legB'+s+'2',0,0,-1.0*c)}
      add('chest',0,0,-.1*c);add('neck',0,0,-.62*c);add('head',0,0,-.4*c)}}   // going over its back it tucks its chin, so the head rolls over the floor and not through it
  return dog}
/* every dog standing in the scene about to be drawn is posed first */
let LAY=20;
function flush(scene,dt,tm){for(const d of ALL){let n=d.root;while(n.parent)n=n.parent;if(n!==scene||!d.root.visible)continue;if(d.S.last===tm&&!d.direct)continue;d.S.last=tm;d.update(dt,tm)}}
function quality(n){LAY=n;for(const d of ALL)d.layers(d.far?Math.max(6,n>>1):n)}
return{build,clone,flush,quality,POSE,ALL}})();
