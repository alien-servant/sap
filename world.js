'use strict';
const T=THREE,$=id=>document.getElementById(id),PI=Math.PI,V=T.Vector3,
scene=new T.Scene(), cam=new T.PerspectiveCamera(59,1,.075,1550),
renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'}),
mobile=matchMedia('(pointer:coarse)').matches;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
scene.fog=new T.FogExp2(0xffe3c6,.00255);
scene.background=new T.Color(0xffdebb);
const sun=new T.DirectionalLight(0xffcf95,3.15);
sun.castShadow=true;
sun.shadow.mapSize.setScalar(mobile?2048:4096);
Object.assign(sun.shadow.camera,{left:-85,right:85,top:85,bottom:-85,near:1,far:420});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias=.032;sun.shadow.bias=-.00012;
scene.add(sun,sun.target,new T.HemisphereLight(0xfff5f0,0xc6afae,1.92));
let seed=66;
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const lit=(map,extra={})=>new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,...extra}),
plain=lit(null),unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),
boxes=new T.BoxGeometry(),panel=new T.PlaneGeometry(),round=new T.CylinderGeometry(1,1,1,12),globe=new T.SphereGeometry(1,12,9),
obj=new T.Object3D(),v=new V(),normal=new T.Matrix3(),color=new T.Color();
let contact,panes,lobby;
let batches=new Map(),red,tan,paving,asphalt,shops,leaf,sky;
// Bake static primitives into material batches, keeping city sectors independently culled.
function part(g,m,x,y,z,w,h,d,c=0xffffff,a=0,rx=0,rz=0,u=1,t=1){
 let b=batches.get(m);
 if(!b)batches.set(m,b={position:[],normal:[],uv:[],color:[],index:[]});
 obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,a,rz,'YXZ');obj.updateMatrix();
 normal.getNormalMatrix(obj.matrix);color.set(c);
 let start=b.position.length/3,{position:P,normal:N,uv:U}=g.attributes;
 for(let i=0;i<P.count;i++){
  v.fromBufferAttribute(P,i).applyMatrix4(obj.matrix);b.position.push(v.x,v.y,v.z);
  v.fromBufferAttribute(N,i).applyNormalMatrix(normal);b.normal.push(v.x,v.y,v.z);
  b.uv.push(U.getX(i)*u,U.getY(i)*t);b.color.push(color.r,color.g,color.b);
 }
 if(g.index)for(let j of g.index.array)b.index.push(start+j);
 else for(let j=0;j<P.count;j++)b.index.push(start+j)
}
function flush(shadows=true){
 for(let [m,b] of batches){
  let g=new T.BufferGeometry();
  for(let k of ['position','normal','uv','color'])g.setAttribute(k,new T.Float32BufferAttribute(b[k],k==='uv'?2:3));
  g.setIndex(b.index);let mesh=new T.Mesh(g,m);mesh.castShadow=shadows&&m!==unlit&&m!==contact;mesh.receiveShadow=true;
  scene.add(mesh)
 }
 batches.clear()
}
function box(x,y,z,w,h,d,c,a=0,m=plain){part(boxes,m,x,y,z,w,h,d,c,a,0,0,w/3,h/3)}
function plane(m,x,y,z,w,h,a=0,c=0xffffff,u=1,t=1){part(panel,m,x,y,z,w,h,1,c,a,0,0,u,t)}
function floor(m,x,y,z,w,d,c,a=0,s=5){part(panel,m,x,y,z,w,d,1,c,a,-PI/2,0,w/s,d/s)}
function pole(x,z,h,r,c,y=0){part(round,plain,x,y+h/2,z,r,h,r,c)}
function label(str,bg,fg,font='bold 68px Georgia'){
 let canvas=document.createElement('canvas');canvas.width=768;canvas.height=110;
 let ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,110);ctx.strokeStyle=fg;ctx.lineWidth=3;ctx.strokeRect(6,6,756,98);
 ctx.fillStyle=fg;ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,384,57,725);
 return lit(texture(canvas))
}
function texture(img){let tex=new T.CanvasTexture(img);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex}
function cut(img,i,n){
 let canvas=document.createElement('canvas'),w=canvas.width=Math.floor(img.width/n)-6,h=canvas.height=Math.floor(img.height/2)-6;
 canvas.getContext('2d').drawImage(img,Math.round(i%n*img.width/n)+3,Math.floor(i/n)*img.height/2+3,w,h,0,0,w,h);
 return lit(texture(canvas))
}
async function build(){
 let [tiles,facades,tree,horizon]=await Promise.all(['tile','front','tree','sky'].map(name=>new Promise((resolve,reject)=>{
  let im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Missing texture: '+name));im.src='art/'+name+'.webp'
 })));
 [asphalt,paving,red,tan]=[0,1,2,3].map(i=>cut(tiles,i,2));
 let shade=document.createElement('canvas');shade.width=shade.height=128;
 let brush=shade.getContext('2d'),gradient=brush.createRadialGradient(64,64,8,64,64,64);
 gradient.addColorStop(0,'#000d');gradient.addColorStop(.53,'#000a');gradient.addColorStop(1,'#0000');
 brush.fillStyle=gradient;brush.fillRect(0,0,128,128);
 contact=new T.MeshBasicMaterial({map:texture(shade),transparent:true,depthWrite:false});
 if(!mobile)asphalt=new T.MeshPhongMaterial({map:asphalt.map,bumpMap:asphalt.map,bumpScale:.018,specular:0x52402f,shininess:19,vertexColors:true});
 shops=Array.from({length:8},(_,i)=>cut(facades,i,4));leaf=lit(texture(tree),{alphaTest:.48});
 function detail(x,y,w,h){
  let c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d').drawImage(facades,x,y,w,h,0,0,w,h);return lit(texture(c))
 }
 panes=[detail(38,109,39,100),detail(498,525,59,106),detail(941,91,46,104)];
 lobby=[detail(1390,305,116,121),detail(480,724,132,140),detail(1524,327,74,109)];
 let sphere=new T.SphereGeometry(1100,128,144),uv=sphere.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setY(i,Math.min(.99,Math.max(.005,.08+(uv.getY(i)-.5)*1.95)));
 let fade=[];
 for(let i=0;i<uv.count;i++){
  let a=T.MathUtils.smoothstep(uv.getY(i),.049,.111);
  fade.push(a)
 }
 sphere.setAttribute('fade',new T.Float32BufferAttribute(fade,1));
 sky=new T.Mesh(sphere,new T.MeshBasicMaterial({map:texture(horizon),side:T.BackSide,fog:false}));sky.material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float fade; varying float strength;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstrength=fade;');
  shader.fragmentShader='varying float strength;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(vec3(1.,.768,.565),diffuseColor.rgb,strength);')
 };sky.rotation.y=PI+.14;scene.add(sky);
 city();downtown();flush();start();fleet.install(scene,renderer).catch(console.error)
}
const solids=[],district=(x,z)=>x>-125&&x<373&&Math.abs(z)<128;
function solid(x,z,w,d){solids.push([x-w/2,z-d/2,x+w/2,z+d/2])}
function elm(x,z,h){
 let a=rand()*PI;
 for(let i=0;i<3;i++)plane(leaf,x,h/2,z,h*.9,h,a+i*PI/3,0xe8e7d6)
}
function city(){
 const sections=new Map();
 function sector(x,z){
  let key=Math.floor(x/300)+','+Math.floor(z/300);
  if(!sections.has(key))sections.set(key,new Map());
  batches=sections.get(key)
 }
 for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++)floor(paving,i*530,-.19,j*530,530,530,0x839354,0,8);
 floor(paving,117,-.055,0,525,278,0xa69f98);
 flush(false);
 for(let [name,width,line] of roads){
  for(let i=1;i<line.length;i++){
   let [a,b]=line[i-1],[c,d]=line[i],x=(a+c)/2,z=(b+d)/2,l=Math.hypot(a-c,b-d);
   if(!l)continue;
   sector(x,z);
   let local=district(x,z),w=local&&name.includes('Dewey')?16:local&&width>4?name.includes('Main')?17:13:width;
   floor(asphalt,x,-.03+w*.0006,z,w,l+w*.68,0xabaeb5,Math.atan2(c-a,d-b),6)
  }
 }
 for(let poly of water){
  sector(...poly[0]);let g=new T.ShapeGeometry(new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z))));
  part(g,plain,0,-.065,0,1,1,1,0x427e88,0,-PI/2)
 }
 const clay=[0xa56448,0xb9a288,0xac8066,0x865d4e,0xcfbfa6];
 for(let [name,p] of buildings){
  let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x1=Math.min(...xs),x2=Math.max(...xs),z1=Math.min(...zs),z2=Math.max(...zs),
  x=(x1+x2)/2,z=(z1+z2)/2,w=x2-x1,d=z2-z1;
  if(w<1||d<1)continue;
  let local=district(x,z);
  if(local&&((x>0&&x<360&&(Math.abs(z1)<16||Math.abs(z2)<16))||name==='Creek County Courthouse'))continue;
  sector(x,z);
  let h=local?5+Math.floor(rand()*3)*3.1:w*d>550?6:3.8+rand()*1.5;
  if(local){
   roofDetail(x,h+.16,z,w,d);
   solid(x,z,w,d);
   box(x,h/2-.06,z,w,h,d,0xc9b9a9,0,rand()<.5?red:tan);
   box(x,h,z,w+.3,.25,d+.3,0x80746a);
   for(let s of [-1,1])for(let i=x1+2;i<x2-1;i+=3.3)for(let j=2;j<h-1;j+=3.1)
    plane(plain,i,j,z+s*(d/2+.04),1.55,1.94,s<0?PI:0,0x34424b);
   continue
  }
  let c=clay[Math.floor(rand()*clay.length)];
  for(let j=0;j<p.length;j++){
   let [a,b]=p[j],[e,f]=p[(j+1)%p.length],l=Math.hypot(e-a,f-b);
   if(l>.01)plane(plain,(e+a)/2,h/2-.1,(f+b)/2,l,h,Math.atan2(b-f,e-a),c)
  }
  let roof=new T.ShapeGeometry(new T.Shape(p.map(([a,b])=>new T.Vector2(a,-b))));
  part(roof,plain,0,h-.1,0,1,1,1,rand()<.5?0x574f4b:0x82786e,0,-PI/2);
  if(rand()<.57)elm(x1-2,z1,6+rand()*6)
 }
 for(let b of sections.values()){batches=b;flush(false)}
 batches=new Map()
}
const iron=0x282c2a,stone=0xdfcdb2,glass=0x304251;
function roofDetail(x,y,z,w,d){
 floor(paving,x,y+.025,z,w-.1,d-.1,0x635f5a);
 for(let i=-1;i<=1;i++){
  let q=z+d*i*.22;
  box(x,y+.39,q,1.7,.75,1.25,0x96918a);
  pole(x,q,.075,.48,iron,y+.77);
  for(let k=0;k<5;k++)box(x,y+.18+k*.098,q-.635,1.41,.039,.05,0x4e5050)
 }
 for(let side of [-1,1])box(x+side*(w/2-.11),y+.16,z,.2,.38,d,0xa28d7c)
}
function storefront(x1,x2,s,f,d,id,h){
 const x=(x1+x2)/2,w=x2-x1,z=f*s,a=s>0?PI:0;
 solid(x,z+s*d/2,w,d);
 box(x,h/2,z+s*d/2,w,h,d,0xdac5af,0,[1,3,5].includes(id)?tan:red);
 roofDetail(x,h,z+s*d/2,w,d);
 plane(shops[id],x,h/2+.065,z-s*.045,w,h-.13,a);
 for(let edge of [x1+.1,x2-.1])box(edge,h/2,z-s*.08,.18,h,.22,0x9e7861);
 box(x,h,z,w+.08,.2,.56,stone);
 box(x,h-.35,z,.99*w,.09,.38,0x725140);
 if(id===0||id===2){
  let col=id===0?0x75282a:0x173d39;
  part(panel,plain,x,h*.415,z-s*.72,w-.35,1.65,1,col,a,-1.04);
  box(x,h*.367,z-s*1.43,w-.36,.24,.065,col)
 }
 if(id>=4)box(x,h*.503,z,w-.28,.12,.45,0x73533d);
}
function landmark(x,z,w,d,levels,court){
 let h=4.9+(levels-1)*3.53,bays=court?7:5;
 solid(x,z+d/2,w,d);
 box(x,h/2,z+d/2,w,h,d,court?0xd9cec0:0xffffff,0,court?paving:tan);
 roofDetail(x,h,z+d/2,w,d);
 for(let y of [.4,4.7,h-.42,h])box(x,y,z+d/2,w+.6,.31,d+.6,stone);
 for(let i=0;i<bays;i++){
  let a=x+w*((i+.5)/bays-.5);
  box(a,2.38,z-.09,w/bays-.68,3.83,.2,glass);
  for(let j=-1;j<=1;j++)plane(lobby[i===3&&j===0?2:(i+1)%2],a+j*(w/bays-.8)/3,2.28,z-.247,(w/bays-.8)/3-.06,3.66,PI,court?0xb5afab:0xeeeeee);
  for(let j=-1;j<=1;j++)box(a+j*1.2,2.38,z-.22,.1,3.9,.08,iron);
  for(let k=1;k<levels;k++){
   let y=3.03+3.53*k;
   for(let j=-1;j<=1;j++){
    let xx=a+j*(court?1.04:1.48);
    box(xx,y,z-.07,court?.96:1.37,2.25,.15,0x25303b);
    plane(panes[(i+k)%3],xx,y,z-.195,court?.91:1.32,2.2,PI);
    box(xx,y+.55,z-.155,court?.8:1.2,.96,.03,0x596069);
    box(xx,y-.52,z-.155,court?.8:1.2,.97,.03,rand()<.22?0xb18c60:0x394550);
   }
   box(a,y-1.17,z-.21,w/bays-.84,.17,.44,stone)
  }
 }
 for(let i=0;i<=bays;i++)box(x-w/2+i*w/bays,h/2,z-.15,.56,h,.45,stone);
 for(let s of [-1,1])for(let j=0;j<6;j++)for(let i=1;i<levels;i++){
  let xx=x+s*(w/2+.04),zz=z+(j+.5)*d/6;
  for(let t of [-1,1]){
   plane(panes[(j+i)%3],xx,3.03+3.53*i,zz+t*.72,1.22,2.2,s*PI/2);
   box(xx,1.87+3.53*i,zz+t*.72,.32,.14,1.31,stone)
  }
 }
 if(court){
  for(let i=-5;i<=5;i+=2){
   pole(x+i*1.37,z-1.86,h-2,.54,stone,1);
   for(let y of [1.5,h-1.3])box(x+i*1.37,y,z-1.86,1.4,.42,1.4,stone)
  }
  for(let i=0;i<9;i++)box(x,.08+i*.16,z-3.8+i*.19,17,.16,4.2-i*.38,stone);
  box(x,h-.44,z-1.42,17,1.22,3.2,stone)
 }
 plane(label(court?'CREEK COUNTY COURTHOUSE':'B E R R Y H I L L','#dfcdb1','#392a22'),court?x:x+6,court?h-.44:4.17,z-(court?3.06:.56),court?14:5.7,court?1:.86,PI)
}
function lamp(x,z){
 pole(x,z,4.58,.069,iron);pole(x,z,.72,.144,iron);
 for(let y of [.14,.72,3.9,4.38,4.99])pole(x,z,.11,y>4?.24:.18,iron,y);
 part(globe,unlit,x,4.7,z,.235,.35,.235,0xffe1a1);
 pole(x,z,.18,.09,iron,5.08)
}
function car(x,z,col){
 solid(x,z,4.55,1.87);
 part(panel,contact,x,.029,z,7.2,3.1,1,0xffffff,0,-PI/2);
 // Swept sedan shell and glazed cabin
 for(let [pts,c] of [[[[ -2.3,.26],[-2.35,.68],[-2.11,.89],[-1.36,.99],[1.55,.94],[2.22,.77],[2.34,.46],[2.18,.25]],col],[[[-1.64,.91],[-.88,1.45],[-.62,1.51],[.61,1.49],[1.46,.92]],0x253039]]){
  let g=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:c===col?1.68:1.48,bevelThickness:.07,bevelSize:.055,bevelSegments:3});
  g.center();let bounds=g.boundingBox;
  part(g,plain,x,c===col?.61:1.195,z,1,1,1,c)
 }
 box(x-.1,1.54,z,1.44,.066,1.54,col);
 for(let s of [-1,1]){
  box(x-.14,1.19,z+s*.82,.105,.59,.06,iron);
  box(x,.945,z+s*.92,3.18,.041,.042,0xc4beb5);
  box(x+.94,1.08,z+s*.97,.22,.14,.23,col);
  box(x+2.28,.66,z+s*.57,.13,.16,.48,0xffedbd);
  box(x-2.36,.69,z+s*.61,.09,.2,.47,0xb0200e);
  for(let j of [-1,1]){
   let a=x+j*1.48;
   part(round,plain,a,.34,z+s*.85,.375,.25,.375,0x171617,0,PI/2);
   part(round,plain,a,.34,z+s*.99,.233,.04,.233,0xa6a29a,0,PI/2);
   for(let k=0;k<6;k++)box(a+.141*Math.cos(k*PI/3),.34+.141*Math.sin(k*PI/3),z+s*1.02,.08,.08,.024,iron)
  }
 }
 box(x+2.35,.47,z,.1,.22,.69,iron);
 box(x-2.365,.5,z,.075,.16,.36,stone)
}
function downtown(){
 for(let x=-143;x<387;x+=10)floor(asphalt,x+5,0,0,10,16,0xb0b4bf,0,5);
 for(let [l,r,s,f,d,ids] of [[15,58,1,12.9,34,[3,4,0,5]],[95,110,1,12.6,29,[7]],[64,110,-1,10.6,34,[6,0,3,2]],[135,181,-1,10,23,[4,5,2,7]],[186,232,-1,12,52,[3,6,1,0]],[149,180,1,12,39,[2,4,5]],[186,232,1,12.5,97,[7,3,6,4]],[256,304,1,12,45,[5,0,6,2]],[256,302,-1,12,47,[0,7,5,3]],[308,339,-1,12,48,[6,4,7]]]){
  ids.forEach((id,i)=>storefront(l+i*(r-l)/ids.length,l+(i+1)*(r-l)/ids.length,s,f,d,id,l===95?5.2:8.6+rand()*2.2))
 }
 landmark(79.75,12.56,30.46,29.3,5,false);landmark(330.6,20.3,32.6,29.5,4,true);
 for(let i=0;i<4;i++)storefront(15+i*10.25,25.25+i*10.25,-1,11.4,30,[5,3,7,4][i],8.7+i*.17);
 const dewey=label('E  DEWEY  AVE','#155341','#fff','bold 74px Arial');
 for(let i=-1;i<=3;i++){
  let xc=i*122,left=xc+(i===0?10:8),right=xc+114;
  for(let s of [-1,1]){
   let z=s*8.13;
   box((right+left)/2,.038,s*11.13,right-left,.17,6.24,0xe0dfd9,0,paving);
   for(let x=left;x<right;x+=2.4)box(x,.128,s*11,.019,.008,5.8,0x68615a);
   box((left+right)/2,.079,z,right-left,.2,.26,0xbdb7ae);
   for(let x=left+5;x<right;x+=21)lamp(x,z+s*.5);
   for(let x=left+12;x<right-3;x+=34)elm(x,z+s*.82,5.1+rand()*2.6);
   let sign=label(['POPLAR ST','MAIN ST','WATER ST','PARK ST','ELM ST'][i+1],'#145643','#fff','bold 76px Arial');
   pole(left+1,z+s*.68,3.54,.046,iron);
   plane(sign,left+1,3.27,z+s*.68,1.55,.28,-PI/2);
   plane(dewey,left+1,3.58,z+s*.68,1.82,.29,s>0?PI:0);
   for(let x=left+4;x<right-2;x+=7.5)floor(plain,x,.009,s*6.7,.084,2.4,0xc6c2ae);
   floor(plain,(left+right)/2,.019,s*.103,right-left,.089,0xd49a3c);
   for(let j=0;j<8;j++)floor(plain,xc+s*(i===0?11:8.6),.017,-6.3+1.8*j,2.8,.54,0xd7d2bb)
  }
  if(i===1){for(const [,,x,z,l] of fleet.specs)solid(x,z,l,2.15)}else for(let j=0;j<4;j++)car(left+18+j*21+(rand()-.5)*7,j%2?6.47:-6.47,[0x942e21,0x3a515d,0xe1d9cc,0x313339,0x9f9385][Math.floor(rand()*5)]);
  if(i>=0&&i<3){
   for(let s of [-1,1]){
    let xx=xc+s*7.55;
    pole(xx,8.8*s,6.5,.105,iron);
    box(xx,6.36,3.4*s,.13,.17,11.1,iron);
    for(let j=0;j<2;j++){
     let z=s*(1.65+3.2*j);
     box(xx,5.74,z,.36,1.3,.49,iron);
     for(let q of [-1,1])for(let k=0;k<3;k++)
      part(round,k===2?unlit:plain,xx+q*.2,6.14-k*.4,z,.146,.1,.146,[0x56170e,0x604522,0x49ffb8][k],0,0,PI/2)
    }
   }
  }
 }
 for(let x=-120;x<405;x+=14)for(let s of [-1,1])elm(x,145*s+rand()*18,7+rand()*8)
}
