window.makeShots=()=>{const{ground,crest,walkY:Y,mix,smooth}=F;const at=(x,z,h)=>[x,Y(x,z)+h,z],L=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
 const line=x=>crest(x);
 window.SHOTS={
 // the plumes and spears come up over the crest against the sky
 rise:(t,k,e)=>({squad:{walk:-15+t*1.35},cam:{p:[mix(1.5,.7,k),Y(0,7)+mix(.9,1.5,e),7.6],a:[mix(.5,.1,k),Y(0,0)+mix(1.5,1.35,e),0]},fov:36,shadow:13,focus:[0,14,-3],sand:1.6}),
 side:(t,k,e)=>{const w=-27+t*1.35;return{squad:{walk:w},cam:{p:[mix(15,13.5,k),Y(14,w+4)+.9,w+4.5],a:[0,Y(0,w-2)+2.0,w-2.6]},fov:36,shadow:14,focus:[0,Y(0,w-2),w-2],sand:1.4}},
 lead:(t,k,e)=>{const w=-13+t*1.3;return{squad:{walk:w},cam:{p:[1.3,Y(1.3,w+4.6)+1.35,w+4.6],a:[.05,Y(0,w)+1.42,w]},fov:33,shadow:9,focus:[0,Y(0,w)+1,w-2],shake:2}},
 reveal:(t,k,e)=>{const w=-9+Math.min(t,6.2)*1.3;return{squad:{walk:w,halt:t>6.2},cam:{p:[1.6,Y(0,-10)+mix(1.7,3.7,smooth(.12,.85,k)),mix(-15,-9.5,e)],a:[0,mix(15.9,13,smooth(.15,.85,k)),mix(6,100,smooth(.1,.8,k)**2)]},fov:mix(42,27,smooth(.35,1,k)),shadow:mix(13,75,smooth(.3,.62,k)),focus:[0,mix(14,2,smooth(.3,.62,k)),mix(-8,70,smooth(.3,.62,k))],sand:1.2}},
 colony:(t,k,e)=>({squad:{none:1},cam:{p:[mix(-46,-22,e),mix(27,22,e),mix(66,84,e)],a:[mix(2,8,e),2,mix(142,146,e)]},fov:34,shadow:64,focus:[0,0,142],kestrel:{p:[mix(-58,34,k),15+Math.sin(k*3)*1.2,mix(118,126,k)],y:-.09,r:.02},sand:.25}),
 speak:(t,k,e)=>({squad:{speak:1,yaw:{0:.22}},cam:{p:[mix(1.75,1.35,e),Y(0,2.6)+mix(1.75,1.95,e),line(0)+mix(3.5,3.1,e)],a:[.12,Y(0,0)+1.52,line(0)]},fov:33,shadow:9,focus:[0,Y(0,0)+1,0],shake:1}),
 hearth:(t,k,e)=>({squad:{none:1},cam:{p:[mix(20,14,e),mix(4.6,5.6,e),mix(112,116,e)],a:[mix(2,-2,e),3.4,140]},fov:36,shadow:40,focus:[0,0,134],sand:.3}),
 night:(t,k,e)=>({squad:{yawAll:Math.PI*.5},dark:mix(.75,1.15,e),cam:{p:[mix(-4.6,-4.2,e),Y(-4,1)+mix(2.1,2.4,e),line(0)+mix(3.0,2.6,e)],a:[14,Y(0,0)+3.4,line(6)-1]},fov:44,shadow:12,focus:[0,14,0],sand:1}),
 faces:(t,k,e)=>{const x=mix(-5.6,5.2,e);return{squad:{},cam:{p:[x+.7,Y(x,2.7)+1.55,line(x)+3.0],a:[x,Y(x,0)+1.5,line(x)-.3]},fov:33,shadow:11,focus:[x,Y(x,0)+1,line(x)]}},
 close:(t,k,e)=>({squad:{speak:1,yaw:{0:-.12}},cam:{p:[mix(-1.25,-.85,e),Y(0,1.8)+mix(1.72,1.78,e),line(0)+mix(2.45,1.9,e)],a:[0,Y(0,0)+1.62,line(0)]},fov:33,shadow:8,focus:[0,Y(0,0)+1,0],shake:1}),
 wall:(t,k,e)=>({squad:{none:1},cam:{p:[mix(-17,-11,k),2.3,91.6],a:[mix(-3,2,k),2.1,97.6]},fov:42,shadow:26,focus:[-4,2,97],sand:.7}),
 beside:(t,k,e)=>({squad:{yaw:{1:.9,2:-.9}},cam:{p:[mix(-2.6,-2.2,e),Y(-2,2.5)+1.55,line(-1.9)+mix(2.6,2.4,e)],a:[-1.35,Y(-1.3,0)+1.45,line(-1.3)-.2]},fov:36,shadow:8,focus:[-1.3,Y(0,0)+1,0]}),
 blades:(t,k,e)=>({squad:{},dark:.45,blade:smooth(1.7,2.4,t)*(1+.12*Math.sin(t*21)*Math.exp(-(t-2)*1.6)),cam:{p:[mix(-5.4,-4.2,e),Y(-4,2)+.85,line(-4)+2.5],a:[mix(.5,1.6,e),Y(0,0)+2.7,line(0)-.5]},fov:44,shadow:12,focus:[0,14,0]}),
 fleet:(t,k,e)=>({squad:{},dark:.6,blade:1,fleet:[.05,k],cam:{p:[mix(-1.8,-1.2,e),Y(0,-6)+mix(.9,1.3,e),line(0)-7.2],a:[.4,Y(0,0)+4.6,line(0)+8]},fov:50,shadow:14,focus:[0,14,0]}),
 stand:(t,k,e)=>({squad:{},dark:.3,blade:1,cam:{p:[mix(4.8,3.2,e),Y(3,6)+mix(.75,1.0,e),line(0)+mix(8.2,6.6,e)],a:[mix(-.4,0,e),Y(0,0)+1.9,line(0)]},fov:40,shadow:14,focus:[0,14,0]}),
 oath:(t,k,e,q)=>{const r=q.T-q.raise;return{squad:{raise:Math.max(0,Math.min(1.4,r*.75)),speak:r<0},dark:.15,blade:1,cam:{p:[mix(1.1,4.2,smooth(.12,1,k)),Y(0,4)+mix(1.5,2.2,smooth(.1,1,k)),line(0)+mix(5.0,12.5,smooth(.08,1,k))],a:[mix(0,.9,smooth(.12,1,k)),Y(0,0)+mix(1.7,2.3,k),line(0)]},fov:mix(40,43,k),shadow:18,focus:[0,14,0]}},
 card:(t,k)=>({black:1,cam:{p:[0,0,0],a:[0,0,1]},draw:(g,W,H,q,em)=>{const a=smooth(0,1.2,t);g.globalAlpha=a;const h=H*.44,w=h*em.width/em.height,z=1+t*.006;g.drawImage(em,W/2-w*z/2,H*.16-(z-1)*h/2,w*z,h*z);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f0c763';g.font=`700 ${H*.062}px "Barlow Condensed","Anton",sans-serif`;g.letterSpacing=H*.012+'px';g.fillText('THE BASTION HOLDS',W/2,H*.69);g.letterSpacing=H*.006+'px';g.font=`500 ${H*.03}px "Barlow Condensed",sans-serif`;g.fillStyle='#d9cdb6';g.fillText('A DROPNAUTS MOD',W/2,H*.765);g.letterSpacing='0px'}}),
 };};
