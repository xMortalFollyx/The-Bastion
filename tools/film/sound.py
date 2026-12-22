"""Mixes the film's sound: speech, two songs from the mod, wind, marching feet, shields, blades, and the squad's answer."""
import json,subprocess,numpy as np
from scipy import signal
import voice as v
SR=48000;import os;os.environ.setdefault('SIZE','1920x1080')
SP=21.5;cues=json.load(open('cues.json'));C=[c['t']+SP for c in cues];END=C[18]+cues[18]['d']+3.2+6.5
END=round(END*30)/30;N=int(END*SR);T=np.arange(N)/SR;rng=np.random.default_rng(7);M='/home/claude/the-bastion/thebastion.mod/music/'
def load(p,ch=2,af='anull'): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float).reshape(-1,ch)
def ramp(pts): return np.interp(T,[a for a,_ in pts],[10**(b/20) if b>-90 else 0 for _,b in pts])
def bp(x,a,b,n=2): return signal.sosfilt(signal.butter(n,[a,b],'band',fs=SR,output='sos'),x)
mix=np.zeros((N,2))
def put(x,t,g=1,pan=0.):
    i=int(t*SR);x=x[:max(0,N-i)];mix[i:i+len(x),0]+=x*g*(1-max(0,pan));mix[i:i+len(x),1]+=x*g*(1+min(0,pan))
# wind over the dune
w=rng.standard_normal(N);slow=np.interp(T,np.arange(0,END+2,1.7),.55+.45*rng.random(len(np.arange(0,END+2,1.7))))
for ch in (0,1): mix[:,ch]+=(bp(rng.standard_normal(N),180,700)*.5+bp(w,500,1500)*.16*slow)*slow*.10*ramp([(0,-90),(1.2,0),(27,-2),(29,-7),(44,-5),(97,-5),(END-6.5,-6),(END-4,-90)])
# marching feet: 23 pairs, nearly together
half=np.pi/6.1;t=.4
def thud(): 
    n=int(.22*SR);q=np.arange(n)/SR;return np.sin(2*np.pi*(62-60*q)*q)*np.exp(-q*24)*.9+bp(rng.standard_normal(n),500,2600)*np.exp(-q*34)*.55
while t<23.2:
    g=.055 if t<7 else .05 if t<12 else .085 if t<17 else .07*max(.0,1-max(0,t-21.5)/1.8)
    for k in range(7): put(thud(),t+rng.normal(0,.022)+.02,g*(.5+.5*rng.random()),rng.uniform(-.5,.5))
    if rng.random()<.5: n=int(.16*SR);q=np.arange(n)/SR;put(sum(np.sin(2*np.pi*f*q)*np.exp(-q*30) for f in(2100,3170,4650))*.3,t+.1,g*.25,rng.uniform(-.6,.6))
    t+=half
# music: a slow road first, war drums from "lock your shields"
def song(name,t0,env):
    x=load(M+name+'.mp3');i=int(t0*SR);y=np.zeros((N,2));x=x[:N-i];y[i:i+len(x)]=x;return y*env[:,None]
sw=C[13]-.4;stop=C[16]-.05
mus=song('road-to-the-hot-gates',.8,ramp([(0,-90),(.8,-90),(4,-3),(20,-3),(sw-.6,-3),(sw+.5,-90)]))+song('molon-labe',sw-.02,ramp([(0,-90),(sw-.03,-90),(sw,-2.5),(END-6.6,-1),(END-6,-90)]))
sp=load('voice.wav',1)[:,0];S=np.zeros(N);i=int(SP*SR);S[i:i+len(sp)]=sp[:N-i]
env=signal.lfilter([1-np.exp(-1/(.06*SR))],[1,-np.exp(-1/(.06*SR))],np.abs(S));env=signal.filtfilt(*signal.butter(1,2.2,fs=SR),env);duck=1-.62*np.clip(env/.03,0,1)
mix+=mus*duck[:,None]*.88;mix+=S[:,None]*1.18
# shields lock, blades catch
def clang(f0,d): n=int(d*SR);q=np.arange(n)/SR;return sum(np.sin(2*np.pi*f0*r*q+rng.random()*6)*np.exp(-q*(5+3*r))/r**.6 for r in(1,1.51,2.32,2.9,4.1))*.3+bp(rng.standard_normal(n),900,5000)*np.exp(-q*30)*.5
for k in range(11): put(clang(rng.uniform(250,520),.9),C[13]+1.15+rng.normal(0,.035),.055,rng.uniform(-.7,.7))
for k in range(9):
    n=int(1.6*SR);q=np.arange(n)/SR;put((bp(rng.standard_normal(n),300,3200)*np.minimum(1,q/.09)*np.exp(-q*3.2)+.28*signal.sawtooth(2*np.pi*(92+k*4)*q)*np.minimum(1,q/.25)*np.exp(-q*1.5)),C[13]-.35+1.85+k*.06,.05,rng.uniform(-.7,.7))
# far engines as the fleet comes in
f0=C[14]-.25;e=ramp([(0,-90),(f0-.3,-90),(f0+1.5,0),(C[15],-4),(C[16],-90)]);r=signal.sosfilt(signal.butter(2,[28,120],'band',fs=SR,output='sos'),rng.standard_normal(N));mix+=(r*e*.30)[:,None]
# the squad answers, all together
x=v.say("The Bastion holds!",.95,-1.5);crowd=np.zeros(int(3.2*SR))
for k in range(26):
    f=rng.uniform(.84,1.13);y=np.interp(np.arange(0,len(x),f),np.arange(len(x)),x);d=int(abs(rng.normal(.03,.035))*SR);y=np.tanh(y/np.abs(y).max()*2.2);crowd[d:d+len(y)]+=y[:len(crowd)-d]*rng.uniform(.6,1)
crowd=v.h.peak(signal.sosfilt(signal.butter(2,110,'high',fs=SR,output='sos'),crowd),900,3,.8);crowd=crowd+signal.fftconvolve(crowd,v.HALL)[:len(crowd)]*1.4;crowd*=.17/np.sqrt((crowd[:int(1.6*SR)]**2).mean());ans=C[18]+cues[18]['d']+.35;put(crowd,ans,1)
for a in(ans,ans+.42,ans+.95):
    for k in range(6):put(thud(),a+rng.normal(0,.015),.16,rng.uniform(-.4,.4));put(clang(rng.uniform(180,360),.8),a+rng.normal(0,.02),.035,rng.uniform(-.6,.6))
# end card
q=load(M+'cue-victory.mp3');i=int((END-6.55)*SR);q=q[:N-i];fade=np.minimum(1,(len(q)-np.arange(len(q)))/(1.4*SR));mix[i:i+len(q)]+=q*.8*fade[:,None]
p=np.abs(mix).max();print('peak',p);mix=np.tanh(mix*1.05)/1.02;mix[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-15:TP=-1.2:LRA=11,aresample=48000','mix.wav'],input=mix.astype('<f4').tobytes(),check=True)
print('length',END,'answer at',ans)
for a,b,n in[(0,20,'march'),(21,60,'speech a'),(60,75,'speech b'),(75,97,'war')]:
    A=slice(int(a*SR),int(b*SR));print(n,'speech',round(20*np.log10(np.sqrt((S[A][np.abs(S[A])>.01]**2).mean()+1e-9))) if (np.abs(S[A])>.01).any() else '-','music under it',round(20*np.log10(np.sqrt(((mus*duck[:,None]*.88)[A]**2).mean()+1e-9))))
