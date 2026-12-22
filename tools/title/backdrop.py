import numpy as np,cv2
from PIL import Image
W,H=2560,1440;r=np.random.default_rng(300)
def fbm(w,h,s,o=6,sx=1,sd=1):
    q=np.random.default_rng(sd);a=np.zeros((h,w),np.float32);amp=1;t=0
    for i in range(o):
        n=q.random((int(h/s*2**i)+3,int(w/s/sx*2**i)+3)).astype(np.float32);a+=amp*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC);t+=amp;amp*=.52
    return a/t
Y,X=np.mgrid[0:H,0:W].astype(np.float32);u,v=X/W,Y/H
img=np.zeros((H,W,3),np.float32)+np.array([.012,.016,.038],np.float32)
n=fbm(W,H,620,7,1.4,5);n2=fbm(W,H,420,7,1,8)
def cloud(n,lo,hi): return np.clip((n-lo)/(hi-lo),0,1)**1.6
blue=cloud(n,.42,.85)*np.exp(-((u-.36)/.26)**2-((v-.25)/.42)**2);red=cloud(n2,.42,.85)*np.exp(-((u-.92)/.27)**2-((v-.22)/.42)**2)
img+=blue[...,None]*np.array([.10,.26,.72])+red[...,None]*np.array([.85,.10,.09])
c=np.exp(-((u-.635)/.17)**2-((v-.34)/.34)**2);img+=(c*(.35+.9*n))[...,None]*np.array([.34,.25,.36])*.55
st=np.zeros((H,W),np.float32);k=5200;st[r.integers(0,H,k),r.integers(0,W,k)]=r.random(k)**5*1.4+.06
big=np.zeros((H,W),np.float32);k=70;big[r.integers(0,int(H*.7),k),r.integers(0,W,k)]=r.random(k)*9+3
st=st+cv2.GaussianBlur(st,(0,0),1.0)*1.5+cv2.GaussianBlur(big,(0,0),1.6)
img+=st[...,None]*(np.array([1,.95,.9])*(.6+.4*r.random((H,W,1)).astype(np.float32)))
# planet: a great dark world, sun coming up at its right shoulder
cx,cy,R=.60*W,2.06*H,1.44*H;dx,dy=X-cx,Y-cy;d=np.sqrt(dx*dx+dy*dy);ins=d<R
z=np.sqrt(np.clip(R*R-d*d,0,None))/R;tex=fbm(W,H,300,8,2.6,21);land=np.clip((tex-.49)*9,0,1)
nx,ny=dx/R,dy/R;sx=.74*W;sy=cy-np.sqrt(R*R-(sx-cx)**2);sun=np.exp(-(((X-sx)/(.30*W))**2))
depth=np.clip((R-d)/(.16*H),0,1);lit=np.exp(-depth*3.2)*(.18+1.15*sun)
base=np.stack([.05+.10*land,.075+.055*land,.15-.03*land],-1);col=base*(.35+2.6*lit)[...,None]*(.55+.9*tex)[...,None]+lit[...,None]*np.array([.30,.17,.13])*.55
ct=(fbm(W,H,34,3,1,33)>.66)*land*(r.random((H,W))>.55)*(1-sun*.7);col+=cv2.GaussianBlur(ct.astype(np.float32),(0,0),1.1)[...,None]*np.array([1.2,.62,.22])*.55
e=np.clip((R-d)/1.5+.5,0,1)[...,None];img=img*(1-e)+col*e
out=np.clip((d-R)/H,0,None);inn=np.clip((R-d)/H,0,None);at=np.where(d>R,np.exp(-out*34),np.exp(-inn*60));wide=np.where(d>R,np.exp(-out*7.5),0)
hue=np.clip((X-.34*W)/(.44*W),0,1)[...,None];tint=(1-hue)*np.array([.22,.52,1.25])+hue*np.array([1.45,.55,.24]);img+=(at*(.45+.9*sun))[...,None]*tint+(wide*(.10+.38*sun))[...,None]*tint
g=np.sqrt((X-sx)**2+((Y-sy)*1.0)**2)/H;img+=np.exp(-g*30)[...,None]*np.array([3.2,2.6,1.9])+np.exp(-g*7)[...,None]*np.array([.75,.36,.20])+(np.exp(-np.abs(Y-sy)/H*160)*np.exp(-np.abs(X-sx)/W*7))[...,None]*np.array([.9,.55,.35])
# the emblem, vast, behind the horizon haze
lg=Image.open('/home/claude/the-bastion/tools/art/bastion.png').convert('RGBA').crop((330,55,695,633));h=int(H*.72);w=int(lg.width*h/lg.height);lg=np.asarray(lg.resize((w,h),Image.LANCZOS)).astype(np.float32)/255
x0,y0=int(.635*W-w/2),int(.018*H);A=np.zeros((H,W),np.float32);C=np.zeros((H,W,3),np.float32);A[y0:y0+h,x0:x0+w]=lg[...,3];C[y0:y0+h,x0:x0+w]=lg[...,:3]
print('helm box %',x0/W,y0/H,w/W,h/H)
halo=cv2.GaussianBlur(A,(0,0),60);side=np.clip((X-(x0+w*.1))/(w*.8),0,1)[...,None];img+=(halo*(1-A))[...,None]*((1-side)*np.array([.10,.30,.85])+side*np.array([.95,.16,.10]))*.85
gx=cv2.GaussianBlur(A,(0,0),7);rl=np.clip(gx-np.roll(gx,-22,1),0,1)*A;rr=np.clip(gx-np.roll(gx,22,1),0,1)*A
rimR=np.clip(A-np.roll(cv2.GaussianBlur(A,(0,0),3),-9,1),0,1)*A;rimL=np.clip(A-np.roll(cv2.GaussianBlur(A,(0,0),3),9,1),0,1)*A
gray=C.mean(2,keepdims=True);sat=C.max(2,keepdims=True)-C.min(2,keepdims=True);helm=np.where(sat>.35,C*1.05,C*np.array([.95,1.05,1.3])*1.55+.018)
helm+=rimL[...,None]*np.array([.25,.6,1.6])*1.1+rimR[...,None]*np.array([1.7,.45,.22])*1.1
haze=np.clip((v-.40)/.34,0,1)[...,None]**1.3
hz=cv2.GaussianBlur(img,(0,0),40);helm=helm*(1-haze*.9)+hz*haze*.9
front=(1-e);m=(A[...,None]*front*(.98));img=img*(1-m)+helm*m
img+=np.exp(-g*9)[...,None]*np.array([.30,.15,.08])
img=1-np.exp(-img*1.35);img=np.clip(img,0,1)**(1/1.12)
img+=(r.random((H,W,1))-.5)/110
bg=Image.fromarray((np.clip(img,0,1)*255).astype('uint8'));bg.save('bg.png')
sq=Image.open('squad3d.png').convert('RGBA');a=np.asarray(sq).astype(np.float32)/255
rgb=a[...,:3];rgb=np.where(rgb<=1,rgb,1);f=np.clip((Y/H-.80)/.2,0,1)[...,None];rgb=rgb*(1-.62*f)
sq=Image.fromarray((np.dstack([np.clip(rgb,0,1),a[...,3]])*255).astype('uint8'),'RGBA');sq.save('fg.png')
t=bg.convert('RGBA');t.alpha_composite(sq);t.convert('RGB').resize((1600,900),Image.LANCZOS).save('t.png')
