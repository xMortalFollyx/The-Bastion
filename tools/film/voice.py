"""The commander's speech: each line spoken by flite, then dropped, slowed and set in the mod's bronze hall."""
import subprocess,sys,json,importlib.util
import numpy as np
from scipy import signal
sys.argv=['x','/tmp']
import os;os.chdir('/home/claude/film')
spec=importlib.util.spec_from_file_location('h','/home/claude/the-bastion/tools/voices/heroic.py');h=importlib.util.module_from_spec(spec)
src=open('/home/claude/the-bastion/tools/voices/heroic.py').read().replace("OUT.mkdir(parents=True, exist_ok=True)","0").replace('thebastion.mod/sfx/voice/spartans','/tmp/x');exec(compile(src,'heroic','exec'),h.__dict__)
SR=48000
# text as spoken | caption | pause after | tempo | semitones | force 0..1
L=[
("Spartans. Look there.","Spartans. Look there.",1.5,.86,-3.2,.35),
("That is our colony.","That is our colony.",1.3,.84,-3.4,.3),
("White stone. Red roofs. Smoke rising from the hearths.","White stone. Red roofs. Smoke rising from the hearths.",.7,.86,-3.4,.25),
("We raised it with our own hands, at the very edge of the dark.","We raised it with our own hands, at the very edge of the dark.",1.4,.88,-3.4,.3),
("You ask why the Bastion holds this front.","You ask why the Bastion holds this front.",.6,.88,-3.0,.4),
("Because it is the front.","Because it is the front.",1.1,.82,-3.2,.5),
("Behind us, there are farms, and forges, and children asleep.","Behind us, there are farms, and forges, and children asleep.",.6,.88,-3.3,.35),
("Before us, there is only the night.","Before us, there is only the night.",1.0,.86,-3.5,.45),
("They offered us safer worlds. We asked for this one.","They offered us safer worlds. We asked for this one.",1.2,.88,-3.0,.55),
("We do not stand here because we have no fear.","We do not stand here because we have no fear.",.45,.9,-2.8,.55),
("We stand here, so that others will never have to.","We stand here, so that others will never have to.",1.2,.86,-2.8,.6),
("A wall is only stone.","A wall is only stone.",.5,.86,-3.0,.6),
("A Bastion is the warrior beside you.","A Bastion is the warrior beside you.",1.2,.88,-2.6,.7),
("So lock your shields! And light your blades!","So lock your shields! And light your blades!",.7,.94,-1.8,.85),
("Let them come, with all their ships, and all their numbers!","Let them come, with all their ships, and all their numbers!",.6,.96,-1.6,.9),
("They will find us here. They will find us standing!","They will find us here. They will find us standing!",.9,.93,-1.4,.95),
("We are Spartans!","We are Spartans!",.5,.88,-1.2,1),
("We are the Bastion!","We are the Bastion!",.6,.88,-.8,1),
("And the Bastion holds!","And the Bastion holds!",2.6,.84,-.8,1),
]
def say(text,tempo,semi):
    open('line.txt','w').write(text)
    r=subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i',"flite=textfile=line.txt:voice=rms",'-af',f"aresample=48000,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,asetrate={48000*.95:.0f},aresample=48000,rubberband=tempo={tempo*.92/.95:.4f}:pitch={2**(semi/12):.5f}:formant=preserved:pitchq=quality",'-ac','1','-f','f32le','-'],capture_output=True,check=True)
    return np.frombuffer(r.stdout,np.float32).astype(float)
h.SR=SR;h.rng=np.random.default_rng(300);HALL=h.hall()
def treat(x,force):
    x=x/np.abs(x).max()*.7
    x=signal.sosfilt(signal.butter(2,70,'high',fs=SR,output='sos'),x)
    x=h.peak(x,130,5.5,.8);x=h.peak(x,420,-2.5,1);x=h.peak(x,2700,2.5+3*force,.9);x=h.peak(x,6500,-5,1)
    # a second, lower throat under the first gives it weight
    low=signal.sosfilt(signal.butter(2,900,'low',fs=SR,output='sos'),np.interp(np.arange(len(x)),np.arange(len(x))+np.sin(np.arange(len(x))/SR*2*np.pi*.7)*40,x));d=int(.011*SR);x[d:]+=.35*low[:-d]
    x=h.squeeze(x);g=1.5+1.8*force;x=np.tanh(x*g)/g**.75
    loud=np.sqrt((x**2).mean());return x*(.10+.075*force)/loud
def build():
    t=0.;out=[];cues=[];
    for spoken,cap,pause,tempo,semi,f in L:
        x=treat(say(spoken,tempo,semi),f);cues.append(dict(t=round(t,3),d=round(len(x)/SR,3),text=cap));out.append((t,x));t+=len(x)/SR+pause
    y=np.zeros(int((t+1)*SR))
    for a,x in out:y[int(a*SR):int(a*SR)+len(x)]+=x
    y=y+signal.fftconvolve(y,HALL)[:len(y)]*1.0
    y=np.tanh(y/.95)*.95
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','voice.wav'],input=y.astype('<f4').tobytes(),check=True)
    json.dump(cues,open('cues.json','w'),indent=1);return cues,t
if __name__=='__main__':
    c,t=build()
    for q in c:print(q['t'],q['d'],q['text'])
    print(t)
