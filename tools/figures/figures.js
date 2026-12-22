// Draws every Spartan's full figure, and every gun as its own layer, for the recruit and equipment windows.
window.figures=async function(cast,guns,o){
 const urls=performance.getEntriesByType('resource').map(e=>e.name);
 const parts=Object.values(await import(urls.find(u=>/boot-[\w-]+\.js/.test(u))));
 const game=parts.find(p=>p&&typeof p==='object'&&typeof p.setBody==='function'&&typeof p.lookFor==='function');
 const T=Object.values(await import(urls.find(u=>/three-[\w-]+\.js/.test(u))));
 const mk=t=>{for(const c of T){if(typeof c!=='function'||!c.prototype)continue;try{const x=new c();if(t(x))return c}catch{}}};
 const Scene=mk(x=>x.isScene),Cam=mk(x=>x.isPerspectiveCamera),Dir=mk(x=>x.isDirectionalLight),Hemi=mk(x=>x.isHemisphereLight),_m=0,Box=mk(x=>x.type==='BoxGeometry'),Cyl=mk(x=>x.type==='CylinderGeometry'),Mat=mk(x=>x.type==='MeshLambertMaterial')||mk(x=>x.type==='MeshStandardMaterial'),Grp=mk(x=>x.isGroup)||Scene;
 let Mesh=null;window.__dbg=[Box,Cyl,Mat,Grp].map(c=>c?String(c).slice(0,160):'none');let Ren;for(const c of T){if(typeof c==='function'){const s=Function.prototype.toString.call(c);if(/isWebGLRenderer/.test(s)&&/WebGLRenderer/.test(s)){Ren=c;break}}}
 const cv=document.createElement('canvas');cv.width=o.w;cv.height=o.h;const r=new Ren({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(o.w,o.h,false);r.setClearColor(0,0);
 r.shadowMap.enabled=true;
 const s=new Scene();s.add(new Hemi(0xc4d2f0,0x3a3034,1.7));
 const L=(c,i,p,sh)=>{const d=new Dir(c,i);d.position.set(...p);if(sh){d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-2,right:2,top:3,bottom:-1,near:.1,far:40});d.shadow.bias=-.0006;d.shadow.normalBias=.02}s.add(d)};
 L(0xfff0da,3.0,[3,6,7],1);L(0x86a6ff,1.8,[-6,3.5,-3]);L(0xff7a50,1.7,[6.5,3,-4]);
 const M={};const mat=(c,g)=>M[c+(g||'')]??=(()=>{const m=new Mat({color:c});m.flatShading=true;if(g&&m.emissive){m.emissive.set(c);}return m})();
 const add=(p,g,c,at,rot,gl)=>{const m=new Mesh(g,mat(c,gl));m.position.set(...at);if(rot)m.rotation.set(...rot);m.castShadow=m.receiveShadow=true;p.add(m);return m};
 const rod=(p,a,b,ra,rb,c,n=10)=>{const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d);const m=add(p,new Cyl(rb,ra,l,n),c,a.map((v,i)=>(v+b[i])/2));m.quaternion.setFromUnitVectors(new m.position.constructor(0,1,0),new m.position.constructor(...d.map(v=>v/l)));return m};
 const t=__api.getTable('OUTFITS'),R=Object.keys(t).filter(k=>t[k].squad?.includes('dropnaut'));
 const look=i=>{const n=R.indexOf('bastion.stage:'+i);for(let h=0;h<8;h++)for(let q=0;q<5;q++)if((h*3+q)%R.length===n)return{seed:1,kind:'dropnaut',h:1,w:1,skin:0,hair:h,tint:q,cloth:0,head:0,gear:0}};
 const H=game.HANDS,hh=H?.has,rg=game.ARMS?.rig;if(H)H.has=()=>true;if(game.ARMS)game.ARMS.rig=true;

 const forge=parts.find(p=>typeof p.propMesh==='function'&&typeof p.registerRecipe==='function');await forge.ensureAllRecipes?.();
 const c=new Cam(16,o.w/o.h,.05,100);c.position.set(1.5,1.75,7.9);c.lookAt(0,.985,0);c.updateProjectionMatrix();
 const out={};
 const person=it=>{const u={id:1,name:'x',role:'medic',side:'friendly',look:look(it.o),pos:{x:0,y:0,z:0},yaw:0,body:{},mesh:new Grp()};
  u.mesh.position.set(0,0,0);game.setBody(u,'',{scene:s});const g=u.mesh;g.traverse(m=>{if(m.isMesh&&m.type==='Mesh')Mesh??=m.constructor;if(m.isMesh)m.castShadow=m.receiveShadow=true});s.add(g);return g};
 const arms=(g,it)=>{const A=it.arm||'#16181f',H=it.arm||'#23262f',grip=[-.15,1.0,.27],fore=[.19,1.10,.31];
  rod(g,[-.27,1.29,0],[-.40,1.03,.05],.074,.064,it.metal);rod(g,[-.40,1.03,.05],grip,.06,.048,A);rod(g,[-.385,1.06,.08],[-.25,1.02,.2],.069,.058,it.trim);add(g,new Box(.085,.1,.09),H,grip);
  rod(g,[.27,1.29,0],[.40,1.05,.08],.074,.064,it.metal);rod(g,[.40,1.05,.08],fore,.06,.048,A);rod(g,[.385,1.055,.11],[.28,1.08,.22],.069,.058,it.trim);add(g,new Box(.1,.08,.09),H,fore);
  // the spatha at the hip
  const sw=new Grp();sw.position.set(.25,.93,-.02);sw.rotation.set(.32,0,.2);g.add(sw);add(sw,new Box(.05,.56,.085),'#23262f',[0,-.28,0]);for(const y of[-.03,-.3,-.55])add(sw,new Box(.056,.035,.092),it.trim,[0,y,0]);add(sw,new Box(.05,.035,.16),it.trim,[0,.03,0]);add(sw,new Cyl(.018,.018,.13,8),'#5b3a22',[0,.11,0]);add(sw,new Cyl(.034,.034,.035,10),it.trim,[0,.19,0]);add(sw,new Box(.012,.4,.02),it.glow,[.022,-.3,0],null,1)};
 const shoot=()=>{r.render(s,c);r.render(s,c);return cv.toDataURL('image/png')};
 {const g=person(cast[0]);s.remove(g)}
 for(const it of cast){const g=person(it);arms(g,it);out[it.o]=shoot();s.remove(g)}
 // Guns: the body hides what is behind it but isn't drawn.
 const g=person(cast[0]);arms(g,cast[0]);const hide=new Map();g.traverse(m=>{if(!m.isMesh)return;const one=q=>{if(!hide.has(q)){const k=q.clone();k.colorWrite=false;hide.set(q,k)}return hide.get(q)};m.material=Array.isArray(m.material)?m.material.map(one):one(m.material);m.castShadow=false});
 for(const id of guns){let m=forge.propMesh(id);const t0=performance.now();while(!forge.isForged?.(id)&&performance.now()-t0<9000)await new Promise(q=>setTimeout(q,60));m=forge.propMesh(id);
  const h=new Grp();h.add(m);const small=/Revolver|MachinePistol/.test(id);m.position.set(0,-.09,0);h.position.set(-.13,1.04,.30);h.rotation.set(0,-.10,.30);h.scale.setScalar(small?1.15:1.0);if(id==='wpnLauncher')h.position.y-=.02;s.add(h);out[id]=shoot();s.remove(h)}
 if(H)H.has=hh;if(game.ARMS)game.ARMS.rig=rg;r.dispose();return out}
