window.setupFilm=async function(o){
 const urls=performance.getEntriesByType('resource').map(e=>e.name),parts=Object.values(await import(urls.find(u=>/boot-[\w-]+\.js/.test(u))));
 const game=parts.find(p=>p&&typeof p==='object'&&typeof p.setBody==='function'&&typeof p.lookFor==='function'),forge=parts.find(p=>p&&typeof p.propMesh==='function'&&typeof p.registerRecipe==='function');
 const T=Object.values(await import(urls.find(u=>/three-[\w-]+\.js/.test(u))));
 const mk=t=>{for(const c of T){if(typeof c!=='function'||!c.prototype)continue;try{const x=new c();if(t(x))return c}catch{}}};
 const Scene=mk(x=>x.isScene),Cam=mk(x=>x.isPerspectiveCamera),Dir=mk(x=>x.isDirectionalLight),Hemi=mk(x=>x.isHemisphereLight),Box=mk(x=>x.type==='BoxGeometry'),Cyl=mk(x=>x.type==='CylinderGeometry'),Lam=mk(x=>x.type==='MeshLambertMaterial'),Bas=mk(x=>x.type==='MeshBasicMaterial'),Grp=mk(x=>x.isGroup),Plane=mk(x=>x.type==='PlaneGeometry'),Sph=mk(x=>x.type==='SphereGeometry'),Fog=mk(x=>x.isFog),Col=mk(x=>x.isColor),BA=mk(x=>x.type==='BufferGeometry').prototype&&null;
 const Tex=(()=>{for(const c of T)if(typeof c==='function'){try{const x=new c(document.createElement('canvas'));if(x.isCanvasTexture)return c}catch{}}for(const c of T)if(typeof c==='function'){try{const x=new c();if(x.isTexture&&!x.isDataTexture&&!x.isRenderTargetTexture)return c}catch{}}})();
 let Ren;for(const c of T)if(typeof c==='function'&&/isWebGLRenderer/.test(Function.prototype.toString.call(c))){Ren=c;break}
 const W=o.w,H=o.h,cv=document.createElement('canvas');const r=new Ren({canvas:cv,antialias:!!o.aa,preserveDrawingBuffer:true});r.setSize(W*o.ss,H*o.ss,false);r.shadowMap.enabled=true;
 const s=new Scene();const V=new Cam().position.constructor;
 const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
 // --- ground: one great dune with its crest along x, a valley beyond it for the colony
 const ripple=(x,z)=>Math.sin(x*.21+Math.sin(z*.17)*1.7)*.12;
 const crest=x=>Math.sin(x*.045)*2.2+Math.sin(x*.011+1)*5-4.2;
 const ground=(x,z)=>{const c=z-crest(x);let h=c<0?15*(1-smooth(0,62,-c)*1)-Math.min(0,0):15*(1-smooth(0,44,c));
  const far=smooth(60,260,Math.abs(x)*.9+Math.max(0,-z)*.4)*1;
  h+=far*(Math.sin(x*.021+z*.013)*6+Math.sin(x*.008-z*.02)*5+4);
  const valley=smooth(56,80,z)*(1-smooth(225,330,z))*(1-smooth(105,170,Math.abs(x)));
  const hills=smooth(235,420,z)*(13+Math.sin(x*.017)*9+Math.sin(x*.041+z*.02)*4)+smooth(110,240,Math.abs(x))*smooth(40,120,z)*(10+Math.sin(z*.03+x*.01)*7);
  h+=hills;return h*(1-valley)+valley*0};
 const sandTex=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,512,512);const im=g.getImageData(0,0,512,512),d=im.data;for(let y=0;y<512;y++)for(let x=0;x<512;x++){const w=Math.sin((y+Math.sin(x/512*Math.PI*4)*14+Math.sin(x/512*Math.PI*10)*5)/512*Math.PI*2*18),n=Math.random();const v=222+w*17+(n-.5)*20;const i=(y*512+x)*4;d[i]=v;d[i+1]=v*.985;d[i+2]=v*.96}g.putImageData(im,0,0);const t=new Tex(c);t.wrapS=t.wrapT=1000;t.colorSpace='srgb';t.anisotropy=8;t.needsUpdate=true;return t})();
 const land=(x0,x1,z0,z1,nx,nz,ease)=>{const g=new Plane(1,1,nx,nz),p=g.attributes.position,uv=g.attributes.uv;let i=0;for(let b=0;b<=nz;b++)for(let a=0;a<=nx;a++,i++){const x=mix(x0,x1,a/nx),z=mix(z1,z0,b/nz);p.setXYZ(i,x,ground(x,z)+(ease?ripple(x,z)*.5:-.06),z);uv.setXY(i,x/7,z/7)}
  const m=new Mesh(g,new Lam({color:0xd79a58,map:sandTex}));const ix=g.index;for(let k=0;k<ix.count;k+=3){const t=ix.getX(k+1);ix.setX(k+1,ix.getX(k+2));ix.setX(k+2,t)}g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let k=0;k<ix.count;k+=3){const t=ix.getX(k+1);ix.setX(k+1,ix.getX(k+2));ix.setX(k+2,t)}g.computeVertexNormals()}g.computeBoundingSphere();m.receiveShadow=true;s.add(m);return m};
 // --- people
 const rows=Object.entries(window.__api.getTable('OUTFITS')).filter(([,q])=>q.squad?.includes('dropnaut')).map(([k])=>k);
 const look=i=>({seed:1,kind:'dropnaut',h:1,w:1,skin:0,hair:0,tint:0,cloth:0,head:20+rows.indexOf('thebastion.mod:'+i),gear:0});
 let Mesh=null;const HH=game.HANDS,hh=HH?.has,rg=game.ARMS?.rig;if(HH)HH.has=()=>true;if(game.ARMS)game.ARMS.rig=true;
 const M={};const mat=(c,k='')=>M[c+k]??=(()=>{const m=new Lam({color:c});m.flatShading=true;return m})();
 const tips=[];const glowMat=(c)=>M['g'+c]??=(()=>{const m=new Lam({color:'#e8eef6'});m.emissive.set(c);m.emissiveIntensity=0;m.flatShading=true;tips.push(m);return m})();
 const add=(p,g,m,at,rot)=>{const q=new Mesh(g,m);q.position.set(...at);if(rot)q.rotation.set(...rot);q.castShadow=q.receiveShadow=true;p.add(q);return q};
 const rod=(p,a,b,ra,rb,c)=>{const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d);const m=add(p,new Cyl(rb,ra,l,9),mat(c),a.map((v,i)=>(v+b[i])/2));m.quaternion.setFromUnitVectors(new V(0,1,0),new V(...d.map(v=>v/l)));return m};
 const people=[];
 const person=it=>{const u={id:1,name:'x',role:'medic',side:'friendly',look:look(it.o),pos:{x:0,y:0,z:0},yaw:0,body:{},mesh:new Grp()};
  game.setBody(u,'',{scene:s});const g=u.mesh;g.traverse(m=>{if(m.isMesh&&m.type==='Mesh')Mesh??=m.constructor;if(m.isMesh)m.castShadow=m.receiveShadow=true});if(it.dummy){s.remove(g);return}
  const A='#16181f',hand='#23262f',S=[-.27,1.27,0],up=new Grp();g.add(up);// moves with the chest
  const aR=new Grp();aR.position.set(...S);up.add(aR);const at=v=>v.map((q,i)=>q-S[i]);
  rod(aR,at([-.27,1.27,0]),at([-.44,1.02,.03]),.072,.062,A);rod(aR,at([-.44,1.03,.02]),at([-.45,1.1,.27]),.062,.05,it.metal);add(aR,new Box(.085,.1,.1),mat(hand),at([-.45,1.11,.3]));
  const sp=new Grp();sp.position.set(...at([-.45,1.1,.3]));aR.add(sp);
  add(sp,new Cyl(.017,.017,2.25,8),mat('#5b3a22'),[0,.12,0]);add(sp,new Cyl(.03,.03,.09,8),mat(it.trim),[0,1.2,0]);const tip=add(sp,new Cyl(0,.055,.34,4),glowMat(it.glow),[0,1.41,0]);
  rod(up,[.27,1.27,0],[.44,1.02,.05],.072,.062,A);rod(up,[.44,1.02,.04],[.4,1.02,.24],.062,.05,A);
  const sh=new Grp();sh.position.set(.43,.98,.3);sh.rotation.set(0,.28,0);up.add(sh);const q=Math.PI/2;
  add(sh,new Cyl(.335,.335,.035,26),mat(it.trim),[0,0,0],[q,0,0]);add(sh,new Cyl(.27,.292,.06,26),mat(it.face),[0,0,.012],[q,0,0]);for(const k of[-1,1])add(sh,new Box(.062,.33,.03),mat(it.trim),[k*.072,-.005,.05],[0,0,k*.42]);
  const sw=new Grp();sw.position.set(.24,.93,-.1);sw.rotation.set(.45,0,.18);up.add(sw);add(sw,new Box(.05,.56,.085),mat('#23262f'),[0,-.28,0]);add(sw,new Box(.05,.035,.16),mat(it.trim),[0,.03,0]);add(sw,new Cyl(.018,.018,.13,8),mat('#5b3a22'),[0,.11,0]);
  g.scale.multiplyScalar(it.s||1);s.add(g);const P={...it,g,b:u.body,aR,sp,tip,up,ph:people.length*1.7%6.28,y0:u.body.upper.position.y};people.push(P)};
 person({o:'leader_mortalfolly',dummy:1});for(const it of o.cast)person(it);
 land(-46,46,-64,52,230,290,1);land(-520,520,-420,640,170,180,0);
 // --- light and air: a low sun behind the squad, the planet's cool light in front
 const sun=new Dir(0xffd2a0,3.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;s.add(sun);s.add(sun.target);
 const fill=new Dir(0x9fb6ff,1.0);fill.position.set(3,4,8);s.add(fill);const hemi=new Hemi(0xbfc6ea,0xb07a48,1.35);s.add(hemi);
 s.fog=new Fog(0xe3a878,70,620);
 const sky=(()=>{const c=document.createElement('canvas');c.width=4096;c.height=2048;const g=c.getContext('2d');const q=g.createLinearGradient(0,0,0,1100);q.addColorStop(0,'#1a1c3e');q.addColorStop(.4,'#4a3a68');q.addColorStop(.68,'#a35f6c');q.addColorStop(.86,'#e2925f');q.addColorStop(.96,'#f3bd84');q.addColorStop(1,'#e3a878');g.fillStyle=q;g.fillRect(0,0,4096,2048);
  g.fillStyle='#e3a878';g.fillRect(0,1040,4096,1008);
  // night side (centre of the texture faces +x)
  let R=7;const rnd=()=>(R=(R*16807)%2147483647)/2147483647;for(let i=0;i<1500;i++){const y=rnd()**1.6*760,a=(1-y/800)*rnd();g.fillStyle=`rgba(255,240,225,${a})`;const z=rnd()<.04?3.2:1.6;g.fillRect(rnd()*4096,y,z,z)}
  for(let i=0;i<46;i++){const y=560+rnd()*400,x=rnd()*4096,w=300+rnd()*700,h=5+rnd()*16;const k=g.createRadialGradient(0,0,0,0,0,1);k.addColorStop(0,`rgba(255,${180+rnd()*40|0},150,.30)`);k.addColorStop(1,'rgba(255,190,150,0)');for(const X of[x-4096,x,x+4096]){g.save();g.translate(X,y);g.scale(w,h);g.fillStyle=k;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}}
  const planet=(x,y,rad,a,b,ring)=>{g.save();g.beginPath();g.arc(x,y,rad,0,7);g.clip();const k=g.createLinearGradient(x-rad,y+rad,x+rad,y-rad);k.addColorStop(0,a);k.addColorStop(.55,b);k.addColorStop(1,'rgba(60,44,92,.35)');g.fillStyle=k;g.fillRect(x-rad,y-rad,2*rad,2*rad);g.globalAlpha=.16;for(let i=0;i<14;i++){g.fillStyle=i%2?'#fff0dd':'#6b3b4a';g.fillRect(x-rad,y-rad+i*rad/7+Math.sin(i)*8,2*rad,rad/12)}g.restore();if(ring){g.save();g.translate(x,y);g.rotate(-.35);g.scale(1,.2);g.strokeStyle='rgba(255,225,190,.55)';g.lineWidth=rad*.16;g.beginPath();g.arc(0,0,rad*1.62,0,7);g.stroke();g.lineWidth=rad*.05;g.beginPath();g.arc(0,0,rad*1.85,0,7);g.stroke();g.restore();g.save();g.beginPath();g.arc(x,y,rad,3.0,6.0);g.closePath();g.clip();g.beginPath();g.arc(x,y,rad,0,7);const k=g.createLinearGradient(x-rad,y+rad,x+rad,y-rad);k.addColorStop(0,a);k.addColorStop(.55,b);k.addColorStop(1,'rgba(74,58,104,1)');g.fillStyle=k;g.fill();g.restore()}};
  for(const[p,...a]of o.planets)planet(p*4096,...a);
  const m=new Mesh(new Sph(900,48,32),new Bas({map:Object.assign(new Tex(c),{colorSpace:'srgb',needsUpdate:true})}));m.material.side=1;m.material.fog=false;m.material.depthWrite=false;m.renderOrder=-5;s.add(m);
  return m})();
 const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),k=g.createRadialGradient(64,64,0,64,64,64);k.addColorStop(0,'rgba(255,255,255,1)');k.addColorStop(.4,'rgba(255,255,255,.45)');k.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=k;g.fillRect(0,0,128,128);const t=new Tex(c);t.needsUpdate=true;return t})();
 const board=(c,op,addb)=>{const m=new Mesh(new Plane(1,1),new Bas({map:soft,color:c,transparent:true,opacity:op}));m.material.depthWrite=false;if(addb)m.material.blending=2;s.add(m);return m};
 const sunDir=new V(-.62,.36,-.7).normalize();const glare=board(0xff9c5c,.8,1);glare.material.fog=false;const halo=board(0xff9a50,.55,1);halo.material.fog=false;
 // --- the colony
 await forge.ensureAllRecipes?.();
 const put=async(id,x,z,ry=0,y=0)=>{const k=id.includes(':')?id:'thebastion.mod:'+id;const t=performance.now();try{forge.buildProp?.(k)}catch(e){return null}const m=forge.propMesh(k);m.position.set(x,y+(y?0:Math.max(0,ground(x,z))),z);m.rotation.y=ry;m.traverse(q=>{if(q.isMesh){q.castShadow=q.receiveShadow=true}});s.add(m);return m};
 for(const[id,x,z,ry]of o.town)await put(id,x,z,ry||0);
 const kes=new Grp();s.add(kes);for(const id of ['kestrelHull']){const m=await put(id,0,0,0,.001);if(m){s.remove(m);m.position.set(0,0,0);kes.add(m)}}
 const smoke=[];for(const[x,y,z]of o.smoke)for(let i=0;i<9;i++)smoke.push({m:board(0xe8d2c4,.3),x,y,z,i});
 const fleet=[];for(let i=0;i<26;i++){const m=board(i%5?0xff5030:0xffc080,.95,1);m.material.fog=false;fleet.push({m,a:(i*.618%1-.5)*1.5,h:.18+(i*.377%1)*.42,k:i})}
 const tipGlow=people.map(p=>{const m=board(p.glow,.0,1);return m});
 const walkY=(x,z)=>ground(x,z)+ripple(x,z)*.5;
 // --- one frame. q: {shot, t (seconds in shot), d (length), T (film time)}
 const out=document.createElement('canvas');out.width=W;out.height=H;const g2=out.getContext('2d');g2.imageSmoothingQuality='high';const emblem=new Image();emblem.src=o.emblem;await emblem.decode();for(const f of ['600 40px Barlow','700 40px "Barlow Condensed"','500 40px "Barlow Condensed"'])await document.fonts.load(f);
 const cam=new Cam(35,W/H,.1,2000);const hold={};
 window.frame=q=>{const k=q.t/q.d,e=smooth(0,1,k),Sx=window.SHOTS[q.shot](q.t,k,e,q);const st=Sx.squad||{};
  people.forEach((p,i)=>{const f=st.walk!=null?p.march:p.line;const adv=st.walk!=null?st.walk:0;const x=f[0],z=(st.walk!=null?f[1]+adv:crest(f[0])+f[1]);p.g.position.set(x,walkY(x,z),z);p.g.visible=!(st.only&&!st.only.includes(i))&&!st.none;const w=st.walk!=null&&!st.halt;const c=q.T*6.1+p.ph;const sw=w?Math.sin(c)*.52:0;p.b.legL.rotation.x=sw;p.b.legR.rotation.x=-sw;
   const bob=w?Math.abs(Math.cos(c))*.045:Math.sin(q.T*1.3+p.ph)*.004;p.b.upper.position.y=p.y0+bob;p.up.position.y=bob;const yaw=(st.yaw?.[i]??0)+(st.yawAll||0);p.g.rotation.y=yaw;const lean=w?.06:0;p.b.upper.rotation.x=lean*.0;p.g.rotation.x=lean;
   const tw=w?Math.sin(c)*.05:0;p.b.upper.rotation.y=tw+(i===0&&st.speak?Math.sin(q.T*1.1)*.07:0);p.up.rotation.y=p.b.upper.rotation.y;
   const ra=st.raise?smooth(0,1,(st.raise-i%7*.06)*2.4)*-1.95:(i===0&&st.speak?Math.max(0,Math.sin(q.T*.9))*-.16:0);p.aR.rotation.x=ra+(w?Math.sin(c)*-.09:0);p.sp.rotation.x=-ra*.93-(w?Math.sin(c)*-.09:0);p.sp.rotation.z=w?.05:.03});
  const C=Sx.cam;cam.fov=Sx.fov||35;cam.position.set(...C.p);const shk=Sx.shake||0;cam.position.x+=Math.sin(q.T*1.7)*.012*shk;cam.position.y+=Math.sin(q.T*2.3+1)*.012*shk;cam.lookAt(...C.a);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
  sky.position.copy(cam.position);const f=Sx.focus||C.a,R=Sx.shadow||14;sun.target.position.set(...f);sun.position.set(f[0]+sunDir.x*150,f[1]+sunDir.y*150,f[2]+sunDir.z*150);Object.assign(sun.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:20,far:300});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=R>30?.25:.03;
  const dk=Sx.dark||0;hemi.intensity=1.35-dk*.7;sun.intensity=3.3-dk*1.9;
  const face=(m,sz,x,y,z,sy)=>{m.position.set(x,y,z);m.quaternion.copy(cam.quaternion);m.scale.set(sz,sy||sz,1)};
  const cp=cam.position;face(glare,95,cp.x+sunDir.x*780,cp.y+sunDir.y*780,cp.z+sunDir.z*780);face(halo,520,cp.x+sunDir.x*790,cp.y+sunDir.y*790,cp.z+sunDir.z*790);
  smoke.forEach(q2=>{const a=((q.T*.075+q2.i/9)%1);face(q2.m,2+a*8,q2.x+a*9+Math.sin(q2.i*2.4)*a*1.5,q2.y+a*17,q2.z-a*3);q2.m.material.opacity=.42*Math.sin(Math.PI*Math.min(1,a*1.02))*(1-a*.5)});
  fleet.forEach(f2=>{f2.m.visible=!!Sx.fleet;if(!Sx.fleet)return;const a=f2.a+Sx.fleet[0],h=f2.h-Sx.fleet[1]*.10*(1+f2.k%3*.4),d=600;const sz=(f2.k%5?11:20)*(.85+.3*Math.sin(q.T*7+f2.k*2));face(f2.m,sz,cp.x+Math.sin(a)*d,cp.y+h*d,cp.z+Math.cos(a)*d,sz*(f2.k%5?2.6:1))});
  const kf=Sx.kestrel;kes.visible=!!kf;if(kf){kes.position.set(...kf.p);kes.rotation.set(0,kf.y||0,kf.r||0)}
  const bl=Sx.blade||0;tips.forEach(m=>m.emissiveIntensity=bl*2.4);people.forEach((p,i)=>{const m=tipGlow[i];m.visible=bl>0&&p.g.visible;if(m.visible){p.g.updateMatrixWorld(true);const v=new V().setFromMatrixPosition(p.tip.matrixWorld);face(m,.62*bl,v.x,v.y,v.z);m.material.opacity=.6*bl}});
  if(!Sx.black)r.render(s,cam);
  g2.globalAlpha=1;g2.fillStyle='#000';g2.fillRect(0,0,W,H);if(!Sx.black)g2.drawImage(cv,0,0,W,H);
  if(!Sx.black){// grade, drifting sand, vignette
   g2.globalCompositeOperation='soft-light';g2.globalAlpha=.5;const a=g2.createLinearGradient(0,0,0,H);a.addColorStop(0,'#5b5fae');a.addColorStop(.55,'#e08a50');a.addColorStop(1,'#7a3a20');g2.fillStyle=a;g2.fillRect(0,0,W,H);g2.globalCompositeOperation='source-over';
   if(dk){g2.globalAlpha=Math.min(.8,dk*.5);g2.fillStyle='#0a0c24';g2.fillRect(0,0,W,H)}
   const n=Sx.sand??1;g2.lineCap='round';for(let i=0;i<110*n;i++){const v=.55+(i*.37%1)*.9,x=((i*197.3+q.T*W*.42*v)%(W*1.15))-W*.07,y=((i*83.7)%H)+Math.sin(q.T*2+i)*6+(H*.0),z=(i%4?1:2)*W/1280;g2.globalAlpha=(i%4?.16:.28)*(y/H*.8+.2);g2.strokeStyle='#ffdcae';g2.lineWidth=z;g2.beginPath();g2.moveTo(x,y);g2.lineTo(x-(9+v*16)*W/1280,y+2);g2.stroke()}
   g2.globalAlpha=1;const vg=g2.createRadialGradient(W/2,H/2,H*.42,W/2,H/2,H*1.02);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(8,3,10,.62)');g2.fillStyle=vg;g2.fillRect(0,0,W,H)}
  if(Sx.draw)Sx.draw(g2,W,H,q,emblem);
  const bar=Math.round(H*.105);g2.globalAlpha=1;g2.fillStyle='#000';g2.fillRect(0,0,W,bar);g2.fillRect(0,H-bar,W,bar);
  const cu=o.cues.find(c=>q.T>=c.t-.08&&q.T<c.t+c.d+.35);if(cu){const a=Math.min(1,(q.T-cu.t+.08)/.18,(cu.t+cu.d+.35-q.T)/.2);g2.globalAlpha=Math.max(0,a);g2.font=`600 ${Math.round(H*.036)}px "Barlow","Carlito",sans-serif`;g2.textAlign='center';g2.textBaseline='middle';g2.fillStyle='#f7ead0';g2.fillText(cu.text,W/2,H-bar/2);g2.globalAlpha=1}
  const fd=Math.max(0,1-(q.T-o.start)/1.6,q.fade||0);if(fd>0){g2.globalAlpha=Math.min(1,fd);g2.fillStyle='#000';g2.fillRect(0,0,W,H);g2.globalAlpha=1}
  return out.toDataURL('image/jpeg',.92)};
 window.F={ground,crest,walkY,smooth,mix,people,cam,s,r};
 if(HH)HH.has=hh;if(game.ARMS)game.ARMS.rig=rg;
 return {people:people.length,Mesh:!!Mesh,kes:kes.children.length}};
