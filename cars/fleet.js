// Curbside exhibits share one street reflection probe per scene.
const fleet = (() => {
 const T=THREE, base=new URL('.',document.currentScript.src);
 const specs=[
   ['Ferrari F40','f40',140,-6.44,4.53,0xda1612,1],
   ['McLaren GT','gt-2020',162,6.44,4.68,0x157cc5,1],
   ['Lamborghini Urus','urus-2019',184,-6.44,5.11,0xffb319,1]
 ];
 const positions=specs.map(([name,,x,z,len])=>{
   const side=Math.sign(z);
   const offset=Math.max(3.2,Math.min(6,2.85*innerHeight/innerWidth))*len/4.65;
   return [name,x+side*offset,z-side*offset,side<0?Math.PI/4:-3*Math.PI/4,-Math.atan((len>5?.83:1.03)/(offset*Math.SQRT2))];
 });
 function initial(stops){
   const model=specs.find(([,id])=>location.hash==='#'+id);
   return model?Math.max(0,stops.findIndex(([name])=>name===model[0])):0;
 }
 function blocked(x,z){
   return specs.some(([,,a,b,l])=>Math.abs(x-a)<l/2+.28 && Math.abs(z-b)<1.35)
 }
 function shade(){
   const c=document.createElement('canvas');c.width=c.height=128;
   const ctx=c.getContext('2d');ctx.filter='blur(6px)';ctx.fillRect(13,15,102,98);
   const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),color:0x090605,opacity:.85,transparent:true,depthWrite:false});
   const mesh=new T.Mesh(new T.PlaneGeometry(1,1),m);mesh.rotation.x=-Math.PI/2;return mesh;
 }
 async function install(scene,renderer){
   const loader=window.vehicleLoader;
   const models=await Promise.all(specs.map(async ([,id])=> {
     try{return (await loader.loadAsync(new URL(id+'.glb',base).href)).scene}
     catch(e){console.error('Vehicle unavailable',id,e);return null}
   }));
   const target=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
   const probe=new T.CubeCamera(.4,1400,target);probe.position.set(156,1.45,0);
   probe.update(renderer,scene);
   const contact=shade();
   specs.forEach(([name,id,x,z,len,color,dir],i)=>{
     const car=models[i];if(!car)return;
     car.name=name;car.position.set(x,.026,z);car.rotation.y=dir*Math.sign(z)*Math.PI/2;
     car.traverse(o=>{
       if(!o.isMesh)return;
       o.castShadow=true;o.receiveShadow=true;
       const m=o.material;
       if('transmission' in m)m.transmission=0;
       m.envMap=target.texture;m.envMapIntensity=.62;
       if(m.name==='paint'){
         m.color.setHex(color);m.metalness=.43;m.roughness=.22;
         if('clearcoat' in m)m.clearcoat=1;
       }
       if(m.name==='windows'){
         m.color.setHex(0x43566b);m.metalness=.54;m.roughness=.085;m.transparent=true;
         m.opacity=.76;m.depthWrite=false;o.castShadow=false;
       }
       m.needsUpdate=true
     });
     const shadow=contact.clone();shadow.scale.set(len*1.23,2.57,1);shadow.position.set(x,.032,z);
     scene.add(shadow,car)
   });
   renderer.shadowMap.needsUpdate=true
 }
 return {install,initial,positions,blocked,specs}
})();
