window.scene2=async function(cast,o){
 const urls=performance.getEntriesByType('resource').map(e=>e.name);
 const parts=Object.values(await import(urls.find(u=>/boot-[\w-]+\.js/.test(u))));
 const game=parts.find(p=>p&&typeof p==='object'&&typeof p.setBody==='function'&&typeof p.lookFor==='function');
 const T=Object.values(await import(urls.find(u=>/three-[\w-]+\.js/.test(u))));
 const mk=t=>{for(const c of T){if(typeof c!=='function'||!c.prototype)continue;try{const x=new c();if(t(x))return c}catch{}}};
 const Scene=mk(x=>x.isScene),Cam=mk(x=>x.isPerspectiveCamera),Dir=mk(x=>x.isDirectionalLight),Hemi=mk(x=>x.isHemisphereLight),_m=0,Box=mk(x=>x.type==='BoxGeometry'),Cyl=mk(x=>x.type==='CylinderGeometry'),Mat=mk(x=>x.type==='MeshLambertMaterial')||mk(x=>x.type==='MeshStandardMaterial'),Grp=mk(x=>x.isGroup)||Scene;
 let Mesh=null;window.__dbg=[Box,Cyl,Mat,Grp].map(c=>c?String(c).slice(0,160):'none');let Ren;for(const c of T){if(typeof c==='function'){const s=Function.prototype.toString.call(c);if(/isWebGLRenderer/.test(s)&&/WebGLRenderer/.test(s)){Ren=c;break}}}
 const cv=document.createElement('canvas');cv.width=o.w;cv.height=o.h;const r=new Ren({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(o.w,o.h,false);r.setClearColor(0,0);
 r.shadowMap.enabled=true;
 const s=new Scene();s.add(new Hemi(0x9db4e8,0x1c1420,1.15));
 const L=(c,i,p,sh)=>{const d=new Dir(c,i);d.position.set(...p);if(sh){d.castShadow=true;d.shadow.mapSize.set(4096,4096);Object.assign(d.shadow.camera,{left:-14,right:14,top:7,bottom:-3,near:.1,far:40});d.shadow.bias=-.0006;d.shadow.normalBias=.02}s.add(d)};
 L(0xffe2b8,3.1,[4.5,6,7],1);L(0x4f7dff,3.4,[-6,3.5,-4]);L(0xff4a30,2.8,[6.5,3,-5]);
 const M={};const mat=(c,g)=>M[c+(g||'')]??=(()=>{const m=new Mat({color:c});m.flatShading=true;if(g&&m.emissive){m.emissive.set(c);}return m})();
 const add=(p,g,c,at,rot,gl)=>{const m=new Mesh(g,mat(c,gl));m.position.set(...at);if(rot)m.rotation.set(...rot);m.castShadow=m.receiveShadow=true;p.add(m);return m};
 const rod=(p,a,b,ra,rb,c,n=10)=>{const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d);const m=add(p,new Cyl(rb,ra,l,n),c,a.map((v,i)=>(v+b[i])/2));m.quaternion.setFromUnitVectors(new m.position.constructor(0,1,0),new m.position.constructor(...d.map(v=>v/l)));return m};
 const t=__api.getTable('OUTFITS'),R=Object.keys(t).filter(k=>t[k].squad?.includes('dropnaut'));
 const look=i=>{const n=R.indexOf('bastion.stage:'+i);for(let h=0;h<5;h++)for(let q=0;q<5;q++)if((h*3+q)%R.length===n)return{seed:1,kind:'dropnaut',h:1,w:1,skin:0,hair:h,tint:q,cloth:0,head:0,gear:0}};
 const H=game.HANDS,hh=H?.has,rg=game.ARMS?.rig;if(H)H.has=()=>true;if(game.ARMS)game.ARMS.rig=true;
 for(const it of [{...cast[0],dummy:1},...cast]){const u={id:1,name:'x',role:'medic',side:'friendly',look:look(it.o),pos:{x:0,y:0,z:0},yaw:0,body:{},mesh:new Grp()};
  u.mesh.position.set(0,0,0);game.setBody(u,'',{scene:s});const g=u.mesh;g.traverse(m=>{if(m.isMesh&&m.type==='Mesh')Mesh??=m.constructor});if(it.dummy){s.remove(g);continue}g.position.set(it.x,it.y||0,it.z);g.rotation.y=it.yaw||0;g.scale.multiplyScalar(it.s||1);g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});
  const A='#16181f',hand='#23262f';
  rod(g,[-.27,1.27,0],[-.44,1.02,.03],.072,.062,A);rod(g,[-.44,1.03,.02],[-.45,1.10,.27],.062,.05,it.metal);add(g,new Box(.085,.1,.1),hand,[-.45,1.11,.3]);
  rod(g,[.27,1.27,0],[.44,1.02,.05],.072,.062,A);rod(g,[.44,1.02,.04],[.40,1.02,.24],.062,.05,A);
  const tilt=it.tilt??.04;const sp=new Grp();sp.position.set(-.45,1.1,.3);sp.rotation.set(0,0,tilt);g.add(sp);
  add(sp,new Cyl(.017,.017,2.25,8),'#5b3a22',[0,.12,0]);add(sp,new Cyl(.03,.03,.09,8),it.trim,[0,1.2,0]);add(sp,new Cyl(0,.055,.3,4),'#e8eef6',[0,1.39,0]);add(sp,new Cyl(.022,.022,.03,8),it.glow,[0,1.13,0],null,1);
  if(it.shield!==0){const sh=new Grp();sh.position.set(.43,.98,.30);sh.rotation.set(0,.28,0);g.add(sh);const q=Math.PI/2;
   add(sh,new Cyl(.335,.335,.035,28),it.trim,[0,0,0],[q,0,0]);add(sh,new Cyl(.27,.292,.06,28),it.face,[0,0,.012],[q,0,0]);
   for(const k of[-1,1])add(sh,new Box(.062,.33,.03),it.trim,[k*.072,-.005,.05],[0,0,k*.42]);
   add(sh,new Cyl(.306,.306,.012,28,1,true),it.glow,[0,0,.022],[q,0,0],1);}
 }
 if(H)H.has=hh;if(game.ARMS)game.ARMS.rig=rg;
 // the orbital acropolis
 const st='#b9b4aa',s2='#8d8a86',gd='#c48a2c';
 const W=44;[[W,.34,4.2,-.17,-.6],[W+1,.34,5.2,-.51,-.6],[W+2,.4,6.2,-.88,-.6]].forEach(([w,h,d,y,z],i)=>{add(s,new Box(w,h,d),i%2?s2:st,[0,y,z]);add(s,new Box(w+.02,.045,d+.02),gd,[0,y+h/2-.05,z])});
 add(s,new Box(W+1.4,1.1,5.4),'#2a2d36',[0,-1.6,-.6]);for(let i=-14;i<28;i++){add(s,new Box(.5,.7,.1),'#3b404c',[-6+i,-1.55,2.13]);add(s,new Box(.3,.05,.02),i%2?'#ff3a28':'#5fb4ff',[-6+i,-1.3,2.2],null,1)}
 const col=(x,z,h,top)=>{add(s,new Box(.92,.14,.92),st,[x,.07,z]);add(s,new Cyl(.40,.44,.12,16),st,[x,.2,z]);add(s,new Cyl(.31,.37,h,14),st,[x,.26+h/2,z]);for(let k=0;k<12;k++){const a=k*Math.PI/6;add(s,new Box(.05,h-.1,.05),s2,[x+Math.cos(a)*.345,.26+h/2,z+Math.sin(a)*.345],[0,-a,0])}
  if(top){add(s,new Cyl(.46,.33,.16,16),st,[x,.34+h,z]);add(s,new Box(1,.15,1),st,[x,.49+h,z]);add(s,new Box(1.02,.05,1.02),gd,[x,.44+h,z])}else add(s,new Cyl(.16,.33,.3,7),s2,[x+.05,.36+h,z],[.2,0,.25])};
 for(const c of o.cols)col(...c);
 const c=new Cam(o.fov,o.w/o.h,.05,100);c.position.set(...o.cam);c.lookAt(...o.at);c.setViewOffset(o.w,o.h,-o.off[0]*o.w,-o.off[1]*o.h,o.w,o.h);r.render(s,c);const d=cv.toDataURL('image/png');r.dispose();return d}
