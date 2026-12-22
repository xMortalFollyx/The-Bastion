import sys,base64,json,os;sys.path.insert(0,'/tmp/run')
from lib import *
M='/home/claude/the-bastion/thebastion.mod/'
rows={**json.load(open(M+'data/01-spartans.json'))['add'],**json.load(open(M+'leader.json'))['outfits']}
S='/tmp/run/mods/bastion.stage/';json.dump({'table':'OUTFITS','add':{k.replace('thebastion.mod','bastion.stage'):v for k,v in rows.items()}},open(S+'data/a.json','w'))
c=lambda o,x,z,metal,trim,face,glow,**k:dict(o=o,x=x,z=z,metal=metal,trim=trim,face=face,glow=glow,**k)
cast=[c('leader_mortalfolly',0,1.05,'#d68a1c','#f4b936','#a80f18','#ffd98a',s=1.06),
 c('leader_altius',-1.12,.55,'#294a9b','#e0b04a','#1c3a86','#7cc8ff',yaw=.08),c('leader_hesiod',1.12,.55,'#1f7a55','#e6bd4c','#0f5f46','#ffd45c',yaw=-.08),
 c('leader_saturocat',-2.2,.1,'#d9a019','#f6c744','#e65a9e','#ffd0e6',yaw=.14),c('leader_yuki',2.2,.1,'#dfe8f0','#ffffff','#52a9d6','#8fe6ff',yaw=-.14),
 c('leader_lord_zhou',-3.25,-.35,'#25252b','#e8b83e','#17171b','#ffc93c',yaw=.2),c('leader_xeno',3.25,-.35,'#3a2a55','#6d5a94','#1e1530','#8cff2e',yaw=-.2),
 c('leader_bexerk',-4.3,-.8,'#4a3b3b','#a8a39c','#7a1a10','#ff5a12',yaw=.26),c('leader_lazy',4.3,-.8,'#8a93a3','#c9d0da','#5f3597','#b98cff',yaw=-.26,tilt=.16)]
for i,x in enumerate([-3.75,-2.7,-1.65,-.55,.55,1.65,2.7,3.75]): cast.append(c('trooper' if i%2 else 'trooperF',x,-1.65-abs(x)*.12,'#323944','#a3adbb','#8a0c12' if x>0 else '#2f5fae','#ff2a1c' if x>0 else '#5fb4ff',yaw=-x*.05,shield=0,tilt=.02))
opt=dict(w=2560,h=1440,fov=25,cam=[0,1.5,19.4],at=[0,1.55,0],off=[.155,.20],cols=[[-5.6,-2.4,3.7,1],[5.55,-2.4,3.7,1],[-7.2,-1.2,1.3,0],[-9.6,-2.4,3.7,1],[-12.5,-1.6,.8,0]])
with sync_playwright() as p:
    b,g,L=open_game(p,['bastion.stage'],900,500);g.set_default_timeout(170000);g.wait_for_timeout(13000)
    g.evaluate(open('/tmp/run/view2.js').read()+';0')
    d=g.evaluate("([a,o])=>scene2(a,o)",[cast,opt]);print(g.evaluate('__dbg'));open('/tmp/run/squad3d.png','wb').write(base64.b64decode(d.split(',')[1]));print([x for x in L if 'GL Driver' not in x][-6:]);b.close()
from PIL import Image
i=Image.open('/tmp/run/squad3d.png').convert('RGBA');q=Image.new('RGBA',i.size,'#39465c');q.alpha_composite(i);q.convert('RGB').resize((1600,900)).save('/tmp/run/t.png');print(i.getchannel('A').getbbox())
