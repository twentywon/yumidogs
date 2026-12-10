# Builds assets/dog-glb.b64.txt: 호두, a small white Maltese, as one skinned mesh grown from soft primitives.
# Space: +x forward, +y up, +z the dog's right; metres; standing with its feet on y=0.
# Run: python build/dog_build.py   (needs numpy, scikit-image, fast-simplification)
import numpy as np, json, struct, base64, os, sys
from skimage import measure
import fast_simplification

OUT=os.path.join(os.path.dirname(__file__),'..','assets','dog-glb.b64.txt')
V=lambda *a:np.array(a,float)

# ---------------- skeleton (rest rotations are identity, so game code can write plain Euler angles) ----------------
EYE=V(.1889,.2685,.0255); EYE_R=.013
BONES=[ # name, parent, rest position
 ('body',None,(0,.155,0)),
 ('chest','body',(.05,.16,0)),
 ('neck','chest',(.092,.187,0)),
 ('head','neck',(.134,.240,0)),
 ('jaw','head',(.160,.2365,0)),
 ('earL','head',(.142,.285,-.048)),('earR','head',(.142,.285,.048)),
 ('earL2','earL',(.139,.25,-.064)),('earR2','earR',(.139,.25,.064)),
 ('legFL','chest',(.078,.13,-.038)),('legFL2','legFL',(.074,.078,-.038)),('legFL3','legFL2',(.078,.026,-.038)),
 ('legFR','chest',(.078,.13,.038)),('legFR2','legFR',(.074,.078,.038)),('legFR3','legFR2',(.078,.026,.038)),
 ('legBL','body',(-.085,.135,-.042)),('legBL2','legBL',(-.06,.078,-.042)),('legBL3','legBL2',(-.1,.044,-.042)),
 ('legBR','body',(-.085,.135,.042)),('legBR2','legBR',(-.06,.078,.042)),('legBR3','legBR2',(-.1,.044,.042)),
 ('tail','body',(-.128,.182,0)),('tail2','tail',(-.156,.225,0)),('tail3','tail2',(-.148,.268,0)),('tail4','tail3',(-.114,.292,0)),
]
BI={b[0]:i for i,b in enumerate(BONES)}

# ---------------- primitives ----------------
# cap: a,b ends, ra,rb radii, sq=(sy,sz) squash of the cross-section; ell: c centre, r radii, rx tilt about x (rad)
# w: bone weights at end a and end b; fur: (len_a,len_b) m; col: base colour (linear-ish sRGB 0..1); k: blend radius
P=[]
WHITE=(.90,.89,.865); CREAM=(.88,.855,.80)
def cap(a,b,ra,rb,wa,wb=None,fur=(.02,.02),col=WHITE,k=.012,sq=(1,1),name=''):
    P.append(dict(t='cap',a=V(*a),b=V(*b),ra=ra,rb=rb,wa=wa,wb=wb or wa,fur=fur,col=col,k=k,sq=sq,name=name))
def ell(c,r,w,fur=.02,col=WHITE,k=.012,rx=0,name=''):
    P.append(dict(t='ell',c=V(*c),r=V(*r),wa=w,wb=w,fur=(fur,fur),col=col,k=k,rx=rx,name=name))
def both(fn,*a,**kw):
    # mirrors a left-side (z<0) primitive to the right; bone names with L become R
    fn(*a,**kw)
    def mz(p):return (p[0],p[1],-p[2])
    def mw(w):return {(n[:-1]+'R' if n.endswith('L') else n.replace('L2','R2').replace('L3','R3')):v for n,v in w.items()}
    a2=list(a)
    if fn is cap:
        a2[0]=mz(a[0]);a2[1]=mz(a[1]);a2[4]=mw(a[4])
        if len(a2)>5 and isinstance(a2[5],dict):a2[5]=mw(a2[5])
    else:a2[0]=mz(a[0]);a2[2]=mw(a[2])
    kw2=dict(kw)
    if 'wb' in kw2 and kw2['wb']:kw2['wb']=mw(kw2['wb'])
    if 'rx' in kw2:kw2['rx']=-kw2['rx']
    fn(*a2,**kw2)

# torso
ell((.07,.157,0),(.062,.057,.049),{'chest':1},fur=.032,name='chest')
cap((.055,.157,0),(-.068,.16,0),.051,.049,{'chest':1},{'body':1},fur=(.032,.032),k=.02,name='mid')
ell((-.087,.16,0),(.052,.052,.048),{'body':1},fur=.03,name='rump')
ell((.106,.152,0),(.03,.04,.036),{'chest':1},fur=.03,k=.02,name='breast')
# neck
cap((.09,.182,0),(.13,.232,0),.039,.037,{'chest':.6,'neck':.4},{'neck':.5,'head':.5},fur=(.028,.022),k=.018,name='neck')
# head: a round skull, a short muzzle
ell((.150,.262,0),(.057,.048,.058),{'head':1},fur=.022,k=.012,name='skull')
both(ell,(.160,.243,-.030),(.03,.027,.027),{'head':1},fur=.026,k=.014,name='cheek')
cap((.176,.2475,0),(.2035,.2445,0),.0245,.0185,{'head':1},fur=(.012,.004),k=.012,sq=(.92,1.08),name='muzzle')
both(ell,(.185,.2405,-.0185),(.018,.0145,.015),{'head':1},fur=.024,k=.008,name='pad')
cap((.170,.2325,0),(.1975,.2295,0),.0155,.0115,{'jaw':1},fur=(.02,.012),k=.004,sq=(.8,1.15),name='jaw')
ell((.165,.232,0),(.02,.014,.024),{'head':.6,'jaw':.4},fur=.018,k=.01,name='throat')
# ears: a leather flap, the long silky hair is grown from it
both(ell,(.140,.268,-.058),(.017,.026,.0115),{'earL':1},fur=.024,col=CREAM,k=.008,rx=.45,name='ear1')
both(ell,(.137,.226,-.067),(.0195,.04,.0125),{'earL2':1},fur=.038,col=CREAM,k=.01,rx=.2,name='ear2')
# front legs: short and slim under the coat
both(cap,(.078,.132,-.038),(.074,.08,-.038),.024,.017,{'legFL':1},{'legFL':.5,'legFL2':.5},fur=(.024,.02),k=.014,name='fl1')
both(cap,(.074,.08,-.038),(.078,.027,-.038),.0155,.012,{'legFL2':1},{'legFL2':.4,'legFL3':.6},fur=(.018,.013),k=.008,name='fl2')
both(ell,(.085,.012,-.038),(.02,.012,.016),{'legFL3':1},fur=.009,k=.008,name='fpaw')
# hind legs
both(cap,(-.085,.138,-.042),(-.06,.08,-.042),.033,.02,{'legBL':1},{'legBL':.5,'legBL2':.5},fur=(.026,.02),k=.016,name='bl1')
both(cap,(-.06,.08,-.042),(-.1,.046,-.042),.016,.0125,{'legBL2':1},{'legBL2':.5,'legBL3':.5},fur=(.018,.014),k=.008,name='bl2')
both(cap,(-.1,.046,-.042),(-.095,.02,-.042),.012,.011,{'legBL3':1},fur=(.012,.01),k=.006,name='bl3')
both(ell,(-.086,.0115,-.042),(.02,.0115,.0155),{'legBL3':1},fur=.009,k=.008,name='bpaw')
# tail: carried in a curl over the back, a long plume
cap((-.125,.178,0),(-.156,.225,0),.015,.014,{'body':.5,'tail':.5},{'tail':.5,'tail2':.5},fur=(.028,.036),k=.012,name='t1')
cap((-.156,.225,0),(-.148,.268,0),.014,.014,{'tail2':1},{'tail2':.5,'tail3':.5},fur=(.036,.042),k=.006,name='t2')
cap((-.148,.268,0),(-.114,.288,0),.014,.014,{'tail3':1},{'tail3':.5,'tail4':.5},fur=(.042,.044),k=.006,name='t3')
cap((-.114,.288,0),(-.072,.27,0),.014,.009,{'tail4':1},fur=(.044,.04),k=.006,sq=(1.1,1),name='t4')

def sd_prim(p,q):
    if p['t']=='cap':
        a,b=p['a'],p['b'];ab=b-a;sy,sz=p['sq']
        t=np.clip(((q-a)@ab)/(ab@ab),0,1)
        d=q-(a+t[...,None]*ab);d=d/np.array([1,sy,sz])
        return np.linalg.norm(d,axis=-1)-(p['ra']+(p['rb']-p['ra'])*t),t
    c,r=p['c'],p['r'];d=q-c
    if p.get('rx'):
        ca,sa=np.cos(p['rx']),np.sin(p['rx']);y=d[...,1]*ca+d[...,2]*sa;z=-d[...,1]*sa+d[...,2]*ca;d=np.stack([d[...,0],y,z],-1)
    k0=np.linalg.norm(d/r,axis=-1);k1=np.linalg.norm(d/(r*r),axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-9),np.zeros(q.shape[:-1])
def smin(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def sdf(q):
    d=None
    for p in P:
        di,_=sd_prim(p,q);d=di if d is None else smin(d,di,p['k'])
    return d

# ---------------- surface ----------------
H=.002
lo=V(-.23,-.012,-.125);hi=V(.25,.37,.125)
n=np.ceil((hi-lo)/H).astype(int)+1
gx,gy,gz=[lo[i]+np.arange(n[i])*H for i in range(3)]
G=np.stack(np.meshgrid(gx,gy,gz,indexing='ij'),-1).astype(np.float32)
D=np.empty(G.shape[:-1],np.float32)
for i in range(0,n[0],32):D[i:i+32]=sdf(G[i:i+32].astype(float))
vs,fs,_,_=measure.marching_cubes(D,0,spacing=(H,H,H));vs=vs+lo
TARGET=int(os.environ.get('DOG_TRIS','15000'))
vs,fs=fast_simplification.simplify(vs.astype(np.float32),fs.astype(np.int32),target_count=TARGET,agg=5)
vs=vs.astype(float)
# pull the simplified vertices back onto the surface, twice; normals from the field
def grad(q,e=.0008):
    g=np.zeros_like(q)
    for i in range(3):
        o=np.zeros(3);o[i]=e;g[:,i]=sdf(q+o)-sdf(q-o)
    return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
for _ in range(2):vs=vs-grad(vs)*sdf(vs)[:,None]
nr=grad(vs,.003)   # a wide stencil: soft normals, fur hides the rest

# ---------------- per-vertex data ----------------
N=len(vs);W=np.zeros((N,len(BONES)));FUR=np.zeros(N);COL=np.zeros((N,3));wt=np.zeros(N)
ds=[];
for p in P:ds.append(sd_prim(p,vs))
dmin=np.min([d for d,_ in ds],axis=0)
for p,(d,t) in zip(P,ds):
    inf=np.exp(-np.maximum(d-dmin,0)/max(.004,p['k']*.5))
    for nm,w in p['wa'].items():W[:,BI[nm]]+=inf*w*(1-t)
    for nm,w in p['wb'].items():W[:,BI[nm]]+=inf*w*t
    FUR+=inf*(p['fur'][0]*(1-t)+p['fur'][1]*t);COL+=inf[:,None]*np.array(p['col']);wt+=inf
FUR/=wt;COL/=wt[:,None]
W/=W.sum(1,keepdims=True)
# face: short hair round the eyes and on the nose bridge, bare rims, tear stains, a darker beard
az=np.abs(vs[:,2]);q=np.stack([vs[:,0],vs[:,1],az],1)
de=np.linalg.norm(q-EYE,axis=1)-EYE_R
onhead=(W[:,BI['head']]+W[:,BI['jaw']])>.5
front=vs[:,0]>.160
m=onhead&front
FUR[m]=np.minimum(FUR[m],.0014+np.clip(de[m],0,.03)*.95)
NOSE=V(.2185,.2495,0);dn=np.linalg.norm(vs-NOSE,axis=1)
FUR[m]=np.minimum(FUR[m],.001+np.clip(dn[m]-.011,0,.05)*.75)
rim=np.clip(1-de/.0025,0,1)*m                       # the dark skin of the lids
COL=COL*(1-rim[:,None])+np.array((.07,.05,.045))*rim[:,None]
# tear stain: below and inside each eye, fading down the side of the muzzle
ts=np.exp(-((q[:,0]-.196)/.012)**2-((q[:,1]-.254)/.011)**2-((q[:,2]-.017)/.008)**2)*m
ts=np.maximum(ts,.6*np.clip(1-de/.006,0,1)*m)
COL=COL*(1-.62*ts[:,None])+np.array((.50,.36,.27))*.62*ts[:,None]
# beard: the hair round the mouth is a shade greyer-brown
mo=np.exp(-((vs[:,0]-.196)/.016)**2-((vs[:,1]-.232)/.009)**2-(vs[:,2]/.02)**2)*onhead
COL=COL*(1-.5*mo[:,None])+np.array((.62,.53,.46))*.5*mo[:,None]
lip=np.exp(-((vs[:,1]-.2355)/.0022)**2)*(vs[:,0]>.178)*(az<.017)*onhead      # the line of the mouth
COL=COL*(1-.7*lip[:,None])+np.array((.12,.08,.08))*.7*lip[:,None];FUR=np.where(lip>.4,np.minimum(FUR,.002),FUR)
# paws: a little cream, short hair under the feet
low=np.clip(1-vs[:,1]/.03,0,1);COL=COL*(1-.25*low[:,None])+np.array(CREAM)*.25*low[:,None]
FUR=np.where(vs[:,1]<.006,np.minimum(FUR,.002),FUR)
# belly a touch shorter; inside of the ear flaps pink and nearly bare
bel=(nr[:,1]<-.5)&(W[:,BI['body']]+W[:,BI['chest']]>.6);FUR[bel]*=.7
ear=(W[:,BI['earL']]+W[:,BI['earL2']]+W[:,BI['earR']]+W[:,BI['earR2']])>.5
inner=ear&(nr[:,2]*np.sign(vs[:,2])<-.6)
COL[inner]=COL[inner]*.7+np.array((.93,.74,.70))*.3;FUR[inner]*=.6
# comb: the way the coat lies (unit, in the surface), and how much it droops (0 stands up .. 1 hangs)
def comb_dir(v,nrm):
    d=np.tile(V(-.45,-1,0),(len(v),1))
    hd=onhead&(v[:,0]>.13);d[hd]=V(-.9,-.55,0)                       # head: swept back from the nose
    d[m&(v[:,1]<.255)]=V(.15,-1,0)                                   # muzzle and beard: forward and down
    tl=(W[:,BI['tail']]+W[:,BI['tail2']]+W[:,BI['tail3']]+W[:,BI['tail4']])>.5
    d[tl]=V(.25,-1,0)
    d[ear]=V(0,-1,0)
    d=d+np.stack([np.zeros(len(v)),np.zeros(len(v)),np.sign(v[:,2])*.25],1)   # and a little outwards
    d=d-nrm*(d*nrm).sum(1,keepdims=True);l=np.linalg.norm(d,axis=1,keepdims=True)
    return np.where(l>1e-4,d/np.maximum(l,1e-9),0)
CMB=comb_dir(vs,nr)
DROOP=np.clip(.35+FUR/.05*.6,0,.95)
# keep the four strongest bones
idx=np.argsort(-W,axis=1)[:,:4];w4=np.take_along_axis(W,idx,1);w4/=w4.sum(1,keepdims=True)

# ---------------- small solid parts (not furred) ----------------
def uv_sphere(c,r,nu=20,nv=14,half=None):
    c=V(*c);r=np.array(r,float)*np.ones(3);ps=[];ns=[];ix=[]
    for j in range(nv+1):
        th=np.pi*j/nv
        for i in range(nu+1):
            ph=2*np.pi*i/nu;d=V(np.sin(th)*np.cos(ph),np.cos(th),np.sin(th)*np.sin(ph));ps.append(c+d*r);nn=d/r;ns.append(nn/np.linalg.norm(nn))
    for j in range(nv):
        for i in range(nu):
            a=j*(nu+1)+i;b=a+nu+1;ix+=[a,a+1,b,a+1,b+1,b]
    return np.array(ps),np.array(ns),np.array(ix,np.uint32)
PARTS=[] # name, bone, positions(local to bone), normals, indices, colour(rgb per vertex), material
def part(name,bone,ps,ns,ix,col,mat):
    bp=V(*BONES[BI[bone]][2]);PARTS.append(dict(name=name,bone=bone,p=(ps-bp).astype(np.float32),n=ns.astype(np.float32),i=ix,c=np.array(col,np.float32),mat=mat))
# eyes: a dark globe, the iris a warm brown ring round a wide pupil, looking forward and a little out
for sgn,nm in((-1,'L'),(1,'R')):
    c=EYE*V(1,1,sgn);ps,ns,ix=uv_sphere(c,EYE_R,28,20)
    look=V(1,.05,sgn*.32);look/=np.linalg.norm(look);ca=ns@look
    col=np.zeros((len(ps),3));col[:]=(.55,.5,.47)                    # sclera (hardly ever seen)
    col[ca>.2]=(.03,.02,.015);col[ca>.45]=(.04,.022,.012);col[ca>.7]=(.006,.005,.005)   # dark rim, deep brown iris, wide pupil
    part('eye'+nm,'head',ps,ns,ix,col,'eye')
    # upper lid: a cap just proud of the globe, parked up and back inside the brow; rotation about z brings it down
    lp,ln,li=uv_sphere(c,EYE_R+.0013,24,12)
    tri=li.reshape(-1,3);tri=tri[(lp[tri][:,:,1]>=c[1]-1e-6).all(1)]          # the upper half only
    lc_=np.tile((.30,.24,.21),(len(lp),1));edge=np.clip(1-(lp[:,1]-c[1])/.004,0,1)[:,None];lc_=lc_*(1-edge)+np.array((.05,.035,.03))*edge   # a dark lash line along its edge
    part('lid'+nm,'head',lp,ln,tri.reshape(-1).astype(np.uint32),lc_,'lid')
# nose: a black button with two nostrils pressed in
ps,ns,ix=uv_sphere(NOSE,(.0082,.0072,.0098),28,18)
for sgn in(-1,1):
    c=NOSE+V(.0072,-.0012,sgn*.0048);d=np.linalg.norm((ps-c)/V(.003,.0032,.0034),axis=1);dent=np.clip(1-d,0,1)
    ps=ps-V(1,0,0)*(dent**.7*.0035)[:,None]
part('nose','head',ps,ns,ix,np.tile((.018,.016,.016),(len(ps),1)),'nose')
# tongue: a flat pink leaf on the jaw (shown when the mouth opens)
tu=np.linspace(0,1,9);tv=np.linspace(-1,1,7);ps=[];ns=[]
for u in tu:
    for v in tv:
        wd=.0088*(1-.2*u**2)*np.sqrt(max(0,1-u**8))*np.sqrt(max(0,1-.12*v*v));ps.append(V(.170+.034*u,.2355-.0015*u-.0016*v*v+.001,v*wd));ns.append(V(0,1,0))
ix=[]
for a in range(len(tu)-1):
    for b in range(len(tv)-1):
        i0=a*len(tv)+b;ix+=[i0,i0+1,i0+len(tv),i0+1,i0+len(tv)+1,i0+len(tv)]
part('tongue','jaw',np.array(ps),np.array(ns),np.array(ix,np.uint32),np.tile((.86,.42,.46),(len(ps),1)),'tongue')
# the dark inside of the mouth: a small pocket between the muzzle and the jaw
ps,ns,ix=uv_sphere((.184,.2365,0),(.019,.005,.0125),16,8)
part('mouth','head',ps,-ns,ix,np.tile((.10,.035,.04),(len(ps),1)),'mouth')

# ---------------- write glb ----------------
buf=bytearray();views=[];accs=[]
def add(arr,target=None,minmax=False,ctype=None,typ=None):
    arr=np.ascontiguousarray(arr);off=len(buf);buf.extend(arr.tobytes())
    while len(buf)%4:buf.append(0)
    v={'buffer':0,'byteOffset':off,'byteLength':arr.nbytes}
    if target:v['target']=target
    views.append(v)
    ct={np.dtype('float32'):5126,np.dtype('uint32'):5125,np.dtype('uint16'):5123,np.dtype('uint8'):5121}[arr.dtype]
    a={'bufferView':len(views)-1,'componentType':ct,'count':len(arr),'type':typ or {1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'}[1 if arr.ndim==1 else arr.shape[1]]}
    if minmax:a['min']=arr.min(0).tolist();a['max']=arr.max(0).tolist()
    accs.append(a);return len(accs)-1
nodes=[];meshes=[]
for nm,par,pos in BONES:
    pp=V(*BONES[BI[par]][2]) if par else V(0,0,0)
    nodes.append({'name':'d_'+nm,'translation':(V(*pos)-pp).tolist()})
for i,(nm,par,pos) in enumerate(BONES):
    if par:nodes[BI[par]].setdefault('children',[]).append(i)
ibm=np.zeros((len(BONES),16),np.float32)
for i,(nm,par,pos) in enumerate(BONES):
    m4=np.eye(4,dtype=np.float32);m4[3,:3]=-np.array(pos);ibm[i]=m4.reshape(16)   # column-major: translation in the last column
mats=[{'name':'fur','pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':0,'roughnessFactor':.85}}]
MI={'fur':0}
def mat(name,rough,cc=None):
    if name in MI:return MI[name]
    d={'name':name,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':0,'roughnessFactor':rough}}
    mats.append(d);MI[name]=len(mats)-1;return MI[name]
col4=np.concatenate([np.clip(COL,0,1),np.ones((N,1))],1).astype(np.float32)
furA=np.concatenate([CMB,FUR[:,None]],1).astype(np.float32)
prim={'attributes':{'POSITION':add(vs.astype(np.float32),34962,True),'NORMAL':add(nr.astype(np.float32),34962),'COLOR_0':add(col4,34962),
      'JOINTS_0':add(idx.astype(np.uint16),34962),'WEIGHTS_0':add(w4.astype(np.float32),34962),'_FUR':add(furA,34962),'_DROOP':add(DROOP.astype(np.float32),34962)},
      'indices':add(fs.astype(np.uint32).reshape(-1),34963),'material':0}
meshes.append({'name':'dog_skin','primitives':[prim]})
skin={'joints':list(range(len(BONES))),'inverseBindMatrices':add(ibm,None,False,None,'MAT4'),'skeleton':0}
root_children=[0,len(nodes)];nodes.append({'name':'dog_skin','mesh':0,'skin':0})
RGH={'eye':.04,'lid':.8,'nose':.32,'tongue':.35,'mouth':.6}
for pt in PARTS:
    c4=np.concatenate([pt['c'],np.ones((len(pt['c']),1),np.float32)],1).astype(np.float32)
    pr={'attributes':{'POSITION':add(pt['p'],34962,True),'NORMAL':add(pt['n'],34962),'COLOR_0':add(c4,34962)},'indices':add(pt['i'].reshape(-1),34963),'material':mat(pt['mat'],RGH[pt['mat']])}
    meshes.append({'name':'dog_'+pt['name'],'primitives':[pr]});nodes.append({'name':'dog_'+pt['name'],'mesh':len(meshes)-1})
    nodes[BI[pt['bone']]].setdefault('children',[]).append(len(nodes)-1)
nodes.append({'name':'dog','children':root_children,'extras':{'eye':EYE.tolist(),'eyeR':EYE_R,'nose':NOSE.tolist(),'skull':[.150,.266,0],'mouth':[.2,.232,0]}})
J={'asset':{'version':'2.0','generator':'yumidogs dog_build'},'scene':0,'scenes':[{'nodes':[len(nodes)-1]}],'nodes':nodes,'meshes':meshes,'skins':[skin],'materials':mats,
   'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(buf)}]}
js=json.dumps(J,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
glb=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x004E4942)+bytes(buf)
open(OUT,'w').write(base64.b64encode(glb).decode())
print('dog: %d verts, %d tris, glb %.0f KB, fur %.1f..%.1f mm'%(N,len(fs),len(glb)/1024,FUR.min()*1000,FUR.max()*1000))
