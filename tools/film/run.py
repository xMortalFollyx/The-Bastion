import sys,json,base64,subprocess,os,time;sys.path.insert(0,'/tmp/run')
import lib;from lib import *
FPS=30;W,H=[int(v) for v in os.environ.get('SIZE','1920x1080').split('x')];SP=21.5
cues=json.load(open('/home/claude/film/cues.json'))
for c in cues:c['t']=round(c['t']+SP,3)
C=[c['t'] for c in cues];gap=.35
B=[('rise',0,7.0),('side',7.0,12.0),('lead',12.0,17.0),('reveal',17.0,C[2]-gap),('colony',C[2]-gap,C[4]-gap),('speak',C[4]-gap,C[6]-gap),('hearth',C[6]-gap,C[7]-gap),('night',C[7]-gap,C[8]-gap),('faces',C[8]-gap,C[9]-gap),('close',C[9]-gap,C[11]-gap),('wall',C[11]-gap,C[12]-.25),('beside',C[12]-.25,C[13]-gap),('blades',C[13]-gap,C[14]-.25),('fleet',C[14]-.25,C[15]-gap),('stand',C[15]-gap,C[16]-gap),('oath',C[16]-gap,C[18]+cues[18]['d']+3.2)]
B.append(('card',B[-1][2],B[-1][2]+6.5))
B=[(n,round(a*FPS)/FPS,round(b*FPS)/FPS) for n,a,b in B]
c=lambda o,march,line,metal,trim,face,glow,**k:dict(o=o,march=march,line=line,metal=metal,trim=trim,face=face,glow=glow,**k)
cast=[c('leader_mortalfolly',[0,0],[0,.25],'#d68a1c','#f4b936','#a80f18','#ff8a30',s=1.06),
 c('leader_altius',[-1.5,-1.3],[-1.35,0],'#294a9b','#e0b04a','#1c3a86','#7cc8ff'),c('leader_hesiod',[1.5,-1.3],[1.35,0],'#1f7a55','#e6bd4c','#0f5f46','#ffa840'),
 c('leader_saturocat',[-3.0,-2.6],[-2.65,-.1],'#d9a019','#f6c744','#e65a9e','#ffb0d8'),c('leader_yuki',[3.0,-2.6],[2.65,-.1],'#dfe8f0','#ffffff','#52a9d6','#8fe6ff'),
 c('leader_lord_zhou',[-4.5,-3.9],[-3.95,-.2],'#25252b','#e8b83e','#17171b','#ff9c38'),c('leader_xeno',[4.5,-3.9],[3.95,-.2],'#3a2a55','#6d5a94','#1e1530','#8cff2e'),
 c('leader_bexerk',[-6.0,-5.2],[-5.25,-.3],'#4a3b3b','#a8a39c','#7a1a10','#ff5a12'),c('leader_lazy',[6.0,-5.2],[5.25,-.3],'#8a93a3','#c9d0da','#5f3597','#b98cff'),
 c('leader_spartan_f',[-1.0,-3.6],[-6.6,-.4],'#8c93a0','#c98b2a','#8a0c12','#ff8a3c'),c('leader_spartan_m',[1.0,-3.6],[6.6,-.4],'#8c93a0','#c98b2a','#8a0c12','#ff8a3c')]
mz=[(-2.6,-5.2),(0,-5.6),(2.6,-5.2),(-4.2,-6.7),(-1.4,-7.2),(1.4,-7.2),(4.2,-6.7),(-3,-9),(0,-9.2),(3,-9),(-5.6,-8.6),(5.6,-8.6)]
for i,m in enumerate(mz):
    x=-7.3+i*14.6/11;cast.append(c('trooper' if i%2 else 'trooperF',list(m),[x,-1.9-(i%3)*.12],'#323944','#a3adbb','#8a0c12' if i%2 else '#2f5fae','#ff4a34' if i%2 else '#5fb4ff'))
# the colony, seen from the dune (+z is away from the squad); fronts turned to face it
P=3.14159
town=[('colonyMonument',0,122,P),('colonyPlaza',0,134,P),('colonyAcademy',0,152,P/2*3),('colonyGovOffice',-17,150,P*1.5),('colonyLibrary',16,150,P*1.5),('fobColonyHall',-18,134,0),('colonyMarketHall',18,134,P),
 ('colonyCottage',-10,116,P),('colonyCottage',10,116,P),('colBTerraceRow',-24,118,P),('colBTerraceRow',25,118,P),('colonyCafe',12,124,P),('fobBakery',-11.5,124,P),('colonyWell',5.5,115,0),
 ('colonyTheatre',-34,146,P),('colonyApartment',34,146,P),('colonyApartment',-38,128,P),('colonyTenement',40,128,P),('colonyBathhouse',-34,162,P),('colonyTenement',-20,168,P),('colBApartmentTower',22,168,P),('colonyHighRise',4,176,P),
 ('fobSchoolhouse',38,114,P),('fobMeetingHall',-40,114,P),('fobGranary',-52,132,P),('fobGreenhouse',-54,118,P),('fobGreenhouse',-54,146,P),('fobFarmField',-70,126,P),('fobFarmField',-70,142,P),('fobFarmField',-70,158,P),('fobWaterTower',52,150,P),('fobWorkshop',52,134,P),('fobRefinery',54,118,P),('fobOreSmelter',66,128,P),('colonyWarehouse',50,166,P),('colonyPowerStation',66,150,P),('fobWindTurbine',76,120,0),('fobWindTurbine',82,140,0),('fobWindTurbine',78,162,0),('colonyClockTower',-4,164,P),('colonyBarracks',-30,106.5,P),('colonyArmory',30,106.5,P),('fobMilitiaPost',18,106,P),('fobTurret',-14,107,P/2),('fobTurret',14,107,P/2),('colonyPark',-52,160,0),('fobStorehouse',36,162,P),('colonyChapel',-50,104.5,P),('fobShipPad',66,104,0),('colonyCottage',-24,105,P),('colonyCottage',24,105,P)]
for i in range(-13,14):
    x=i*4
    if abs(i)==13 or abs(i)==7: town.append(('fobWatchtower',x,98.5,P))
    else: town.append(('fobGate' if i==0 else 'fobWall',x,98,P))
smoke=[(-11.5,6,124),(-10,5,116),(24,7,118),(54,9,118),(66,11,128),(-34,8,162),(66,16,150),(-24,5,105)]
def start(p,ss=1,aa=True):
    b,g,L=open_game(p,['bastion.probe','thebastion.mod'],700,400);g.set_default_timeout(900000);g.wait_for_timeout(14000)
    g.evaluate("(()=>{const p=window.__director?.pr;if(p)p.renderView=function(){};let n=0;for(let i=1;i<20000;i++){clearInterval(i)};document.querySelectorAll('#tb-title').forEach(e=>e.remove())})()")
    g.evaluate(open('/home/claude/film/film.js').read()+';0');o=dict(w=W,h=H,ss=ss,aa=aa,cast=cast,town=town,smoke=smoke,cues=cues,start=0,emblem='/mods/thebastion.mod/title/emblem.png',planets=[[.25,740,235,'#e9b98f','#a86d7a',1],[.33,430,52,'#d8cfe0','#8d86b0',0],[.77,560,120,'#d9a68c','#7b5a86',0]])
    print(g.evaluate("o=>setupFilm(o)",o));g.evaluate(open('/home/claude/film/shots.js').read()+';makeShots()');return b,g,L
def q(n,T):
    a,z=next((a,z) for m,a,z in B if m==n);f=0
    if n=='oath': f=max(0,(T-(z-1.1))/1.1)
    if n=='card': f=max(0,(T-(z-1.4))/1.4)
    return dict(shot=n,t=T-a,d=z-a,T=T,fade=f,**({'raise':C[18]-.1}))
