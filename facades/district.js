// Coordinates in the reference photos are normalized to a width of 500.
const addHistoricBlock=(()=>{
 const base=new URL('.',document.currentScript.src);
 return function(scene,compact){
 const T=THREE, group=new T.Group(), loader=new T.TextureLoader();
 const surfaces=new Map(), cube=new T.BoxGeometry(), cache=new Map();
 function object(g,m,x,y,z){
   const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;group.add(o);return o;
 }
 function block(c,x,y,z,w,h,d){
   if(!cache.has(c))cache.set(c,new T.MeshLambertMaterial({color:c}));
   const o=object(cube,cache.get(c),x,y,z);o.scale.set(w,h,d);o.castShadow=true;return o
 }
 // Map a rectangular wall into an oblique photograph using a homography.
 function panel(id,pts,x,z,w,h,angle,y=.15,relief=()=>0){
   if(!surfaces.has(id)){
     const tex=loader.load(new URL(id+'.jpg',base).href);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
     surfaces.set(id,new T.MeshBasicMaterial({map:tex,color:id===0?0xffedd6:0xffead2}));
   }
   const [a,b,c,d,e,f,g,h0]=pts;
   const dx=c-e,dy=d-f,ex=g-e,ey=h0-f,px=a-c+e-g,py=b-d+f-h0;
   const det=dx*ey-dy*ex,k=(px*ey-py*ex)/det,l=(dx*py-dy*px)/det;
   const geo=new T.PlaneGeometry(w,h,96,80),uv=geo.attributes.uv;
   for(let i=0;i<uv.count;i++){
     const u=uv.getX(i),v=1-uv.getY(i),q=1+k*u+l*v;
     uv.setXY(i,(a+(c*(1+k)-a)*u+(g*(1+l)-a)*v)/q/500,1-(b+(d*(1+k)-b)*u+(h0*(1+l)-b)*v)/q/({0:375,2:281.24,6:333.33}[id]));
     geo.attributes.position.setZ(i,relief(u,v));
   }
   const o=object(geo,surfaces.get(id),x,y+h/2,z);o.rotation.y=angle;
 }
 const pi=Math.PI, sand=0xc3ac8a, red=0x804637;
 const bx=compact?72.8:79.75,bz=compact?12:12.56,bw=30.4,bh=19.1,bd=compact?18:29.3;
 block(0x987253,bx,9.63,bz+bd/2+.18,bw,bh,bd);
 panel(0,[70,122,333,12,341,345,34,335],bx,bz,bw,bh,pi,.15,(u,v)=>v<.73&&Math.abs(u*5-Math.round(u*5))<.095?.15:0);
 panel(0,[336,24,449,150,466,337,343,344],bx-bw/2-.02,bz+bd/2,bd,bh,-pi/2);
 for(let y of [4.98,18.46,19.28])block(sand,bx,y,bz+bd/2,bw+.42,.17,bd+.63);
 for(const [u,w,color] of [[.093,3.45,0x18345c],[.835,6.7,0x413932]]){
   block(color,bx+(.5-u)*bw,3.33,bz-.67,w,.16,1.7).rotation.x=-.58;
   block(color,bx+(.5-u)*bw,2.82,bz-1.34,w,.23,.1)
 }
 const left=compact?50:64,total=compact?38:34.5,join=left+total*.65,edge=left+total;
 const z=compact?-12:-10.6;
 for(const [a,b,h,pts] of [[left,join,9.65,[28,104,214,97,213,240,29,236]],[join,edge,13.25,[215,46,321,42,322,241,214,239]]]){
   const mid=(a+b)/2,w=b-a;
   block(red,mid,.15+h/2,z-9.1,w,h,18);
   panel(2,pts,mid,z,w,h,0);
   block(0x825745,mid,h+.18,z-.1,w+.18,.18,.46);
   if(a===left){
     block(0x725f50,mid,h-.25,z+.11,w+.2,.24,.61);
     block(0x9e3436,mid,3.78,z+.79,w-.2,.14,1.93).rotation.x=.50;
     block(0x7c2224,mid,3.28,z+1.62,w-.15,.21,.12);
   }else{
     block(red,mid,h+.53,z-.18,w*.44,.8,.5);
     panel(2,[244,30,291,28,291,45,244,46],mid,z+.09,w*.44,.98,0,h+.07);
     for(let i of [-.475,-.198,.198,.475])block(red,mid+i*w,h+.53,z+.04,.47,Math.abs(i)<.3?1.18:.65,.43)
   }
 }
 const cx=compact?265:330.6,cz=compact?25:26,depth=compact?25:29.5;
 block(0xbba78d,cx,8.18,cz+depth/2+.15,32.6,16,depth);
 panel(6,[146,119,294,62,295,220,146,218],cx,cz,32.6,16,pi,.15,(u,v)=>v>.15&&v<.74&&[.2,.38,.59,.78].some(a=>Math.abs(a-u)<.023)?.23:0);
 panel(6,[296,65,365,137,366,215,296,219],cx-16.32,cz+depth/2,depth,15.94,-pi/2);
 panel(6,[365,137,296,65,296,219,366,215],cx+16.32,cz+depth/2,depth,15.94,pi/2);
 for(let y of [4.4,14.86,16.18])block(0xcebfa9,cx,y,cz+depth/2,33.05,.2,depth+.57);
 const lawn=0x687936;
 block(lawn,cx,.156,(cz+9)/2,34,.05,cz-9);
 block(0xb59d85,cx,.193,(cz+9)/2,6,.05,cz-9);
 for(let i=0;i<5;i++)block(0xc5b39e,cx,.24+i*.105,cz-1.67+i*.34,7,.15,.36);
 const fz=cz-9;
 function basin(r,y,h,color){
  const o=object(new T.CylinderGeometry(r,r,h,6),new T.MeshPhongMaterial({color,shininess:75}),cx,y,fz);o.rotation.y=pi/6;return o
 }
 basin(4,.5,.67,0xb7a995);basin(4.12,.86,.14,0xdecfbb);basin(3.85,.944,.035,0x48858e);
 const water=new T.MeshBasicMaterial({color:0xc3efff,transparent:true,opacity:.56});
 for(let i=0;i<12;i++){
   const angle=i*pi/6,points=[];
   for(let j=0;j<=18;j++){
     const t=j/18,r=3.28-2.64*t;points.push(new T.Vector3(Math.sin(angle)*r,.96+3.65*t*(1-t),Math.cos(angle)*r))
   }
   object(new T.TubeGeometry(new T.CatmullRomCurve3(points),16,.026,4,false),water,cx,0,fz)
 }
 group.name='Dewey historic buildings';scene.add(group);
 }
})();
function historicStart(stops){
 const target={'#berryhill':'Berryhill','#bell':'King & Bell','#court':'Courthouse'}[location.hash];
 return target?Math.max(0,stops.findIndex(([name])=>name.endsWith(target))):fleet.initial(stops)
}
