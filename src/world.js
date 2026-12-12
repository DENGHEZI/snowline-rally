import * as T from 'three';
import {road,roll,mix,smooth,clamp,LEN,STEP,N,track,WIDTH,circuits,gates} from './road.js';
import {texture,gravel,groundTex,pine,soft,noise,peakRange,addSky} from './palette.js';
import {landmarks} from './places.js';
const V=T.Vector3, C=T.Color,TAU=Math.PI*2;
export function makeWorld(renderer,high){
 const id=track,desert=id===1,night=id===2,map=circuits[id],rng=roll(100+id),scene=new T.Scene();
 scene.fog=new T.FogExp2(map.sky,night?.00245:desert?.00137:.00103);scene.background=new C(map.sky);
 const sky=addSky(scene,renderer,id);
 if(id===0)peakRange(scene);
 const key=new T.DirectionalLight(map.light,night?1.43:desert?3.05:2.55);scene.add(key,key.target);
 scene.add(new T.HemisphereLight(night?0xaccafd:0xe2f1ff,night?0x50436b:0xa48661,night?.92:1.22));
 const rim=new T.DirectionalLight(night?0x54caff:0xe1efff,night?2.2:.71);rim.position.set(5,2,4);scene.add(rim);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.027;key.shadow.bias=-.00035;
 Object.assign(key.shadow.camera,{left:-24,right:24,bottom:-24,top:24,near:2,far:116});key.shadow.camera.updateProjectionMatrix();
 const lightDir=new V(-.65,desert?.56:.93,-.83).normalize().multiplyScalar(62);
 const batches=new Map(),boxGeo=new T.BoxGeometry(),rockGeo=new T.DodecahedronGeometry(1,0),poleGeo=new T.CylinderGeometry(1,1,1,8),obj=new T.Object3D();
 const plain=new T.MeshLambertMaterial(),glow=new T.MeshBasicMaterial({toneMapped:false}),metal=new T.MeshStandardMaterial({metalness:.52,roughness:.38});
 function put(geo,mat,x,y,z,sx,sy,sz,color,yaw=0,ax=0,az=0,shadow=false){
    const key=geo.id+'_'+mat.id+'_'+shadow;let b=batches.get(key);if(!b)batches.set(key,b={geo,mat,shadow,rows:[]});
    obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);obj.rotation.set(ax,yaw,az,'YXZ');obj.updateMatrix();b.rows.push([obj.matrix.clone(),new C(color)]);
 }
 const box=(x,y,z,w,h,l,c,a=0,b=0,d=0,m=plain,shadow=false)=>put(boxGeo,m,x,y,z,w,h,l,c,a,b,d,shadow);
 const pole=(x,y,z,r,h,c,m=plain,shadow=false)=>put(poleGeo,m,x,y,z,r,h,r,c,0,0,0,shadow);
 const rock=(x,y,z,w,h,l,c,a=0)=>put(rockGeo,plain,x,y,z,w,h,l,c,a,.38,.1,true);
 const plane=new T.PlaneGeometry(1,1);
 function surface(positions,uv,indices,mat,col){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(indices);g.computeVertexNormals();const o=new T.Mesh(g,mat);o.receiveShadow=true;scene.add(o);return o}
 // Height field. Each sample keeps the closest centerline station; the same bank and crown feed tire heights.
 const cells=288,span=1152,step=span/cells,sides=cells+1,half=span/2;
 const dd=new Float32Array(sides*sides).fill(1e6),heights=new Float32Array(dd.length),bh=new Float32Array(dd.length),offset=new Float32Array(dd.length);
 for(let j=0;j<N;j+=2){let p=road(j*STEP),a=Math.round((p.x+half)/step),b=Math.round((p.z+half)/step);
   for(let v=Math.max(0,b-19);v<=Math.min(cells,b+19);v++)for(let u=Math.max(0,a-19);u<=Math.min(cells,a+19);u++){
     const dx=u*step-half-p.x,dz=v*step-half-p.z,d=dx*dx+dz*dz,i=v*sides+u;
     if(d<dd[i]){let l=dx*p.rx+dz*p.rz;dd[i]=d;offset[i]=l;bh[i]=p.y+p.grade*(dx*p.rz-dz*p.rx)+clamp(l,-11,11)*p.bank-.0019*Math.min(l*l,105)}
   }
 }
 const vtx=[],uv=[],tri=[],colors=[],grassA=new C(desert?0xba6541:night?0x354157:0x477147),grassB=new C(desert?0xffbe79:night?0x5d646c:0xb1b75c);
 for(let b=0;b<sides;b++)for(let a=0;a<sides;a++){
    const x=a*step-half,z=b*step-half,i=b*sides+a,d=Math.sqrt(dd[i]),rad=Math.hypot(x,z);
    const h=noise(x/82,z/82),k=noise(x/21,z/21),ridge=noise(x/158+13,z/158-4),outer=smooth(215,425,rad);
    const wilderness=night?(-3+outer*8):desert?(-13+ridge*37+h*31+k*6):(-22+outer*(50+ridge*50+h*56)+k*6);
    let y=mix(bh[i]-.31,wilderness,smooth(12,69,d));
    if(d<69&&!night)y+=smooth(10,31,d)*(k-.49)*5;
    if(night&&d<65)y=mix(bh[i]-.31,offset[i]>0?-3:5,smooth(13,24,d));
    heights[i]=y;vtx.push(x,y,z);uv.push(x*.07,z*.07);
    const q=grassA.clone().lerp(grassB,.45*h+.55*k);if(id===0&&y>58)q.lerp(new C(0x788080),smooth(58,112,y));if(id===0&&y<4)q.lerp(new C(0xc6b697),smooth(4,0,y));colors.push(...q.toArray());
    if(a<cells&&b<cells)tri.push(i,i+sides,i+1,i+1,i+sides,i+sides+1);
 }
 surface(vtx,uv,tri,new T.MeshLambertMaterial({vertexColors:true,map:groundTex()}),colors);
 function floor(x,z){const X=clamp((x+half)/step,0,cells-.01),Z=clamp((z+half)/step,0,cells-.01),i=Math.floor(X)+Math.floor(Z)*sides;
 return {y:mix(mix(heights[i],heights[i+1],X%1),mix(heights[i+sides],heights[i+1+sides],X%1),Z%1),d:Math.sqrt(dd[i])}}
 const roadTex=gravel(night),roadMat=new T.MeshStandardMaterial({color:night?0x505967:desert?0xffc99c:0xf6eddb,map:roadTex,roughness:night?.276:.958,metalness:night?.17:0,bumpMap:roadTex,bumpScale:night?.032:.064});
 const berm=new T.MeshLambertMaterial({map:roadTex,color:night?0x767777:desert?0xe2b28d:0xd4cba6});
 function ribbon(lanes,mat,rise=0,period=13.8,start=0,end=N){const v=[],uv=[],idx=[],nw=lanes.length;
   for(let j=start;j<=end;j++)for(let k=0;k<nw;k++){
      let d=lanes[k],p=road(j*STEP,d);const m=(j-start)*nw+k;
      v.push(p.x,p.y+rise-(Math.abs(d)>10?1.9:0),p.z);uv.push((d-lanes[0])/(lanes[nw-1]-lanes[0]),j/N*Math.round(LEN/period));
      if(j<end&&k+1<nw)idx.push(m,m+1,m+nw,m+1,m+nw+1,m+nw);
   }return surface(v,uv,idx,mat)}
 ribbon([-6.2,-4,-2,0,2,4,6.2],roadMat);ribbon([-12,-9.5,-7.3,-6.2],berm);ribbon([6.2,7.3,9.5,12],berm);
 const markings=new T.MeshBasicMaterial({color:night?0xbad9f9:0xffdfb0,transparent:true,opacity:night?.76:.48,depthWrite:false});
 for(let s of [-1,1])ribbon(s===1?[5.76,5.88]:[-5.88,-5.76],markings,.022,16);
 if(night){const dashes=texture(16,128,g=>{g.fillStyle='#fff1bc';g.fillRect(0,0,16,54)},true);ribbon([-.073,.073],new T.MeshBasicMaterial({map:dashes,alphaTest:.5}),.024,9)}
 let water=null;
 if(!desert){water=new T.Mesh(new T.PlaneGeometry(1250,1250),new T.ShaderMaterial({uniforms:{time:{value:0}},
 vertexShader:`varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`uniform float time;varying vec3 wp;void main(){vec3 v=normalize(cameraPosition-wp);float wave=sin(.46*wp.x+sin(wp.z*.31+time)*.68+time)*.37+sin(wp.z*2.77+wp.x*.32-time)*.26+sin(wp.z*6.9+.93*wp.x+time*.7)*.21;float f=clamp(pow(1.-abs(v.y),4.)+.061*wave,.0,1.);
 vec3 c=mix(${night?'vec3(.004,.012,.039),vec3(.034,.089,.14)':'vec3(.021,.247,.28),vec3(.323,.635,.74)'},f);float k=sin(wp.x*.097+wave*.48+wp.z*.047);c+=${night?'vec3(.11,.39,.68)*smoothstep(.945,1.,k)':'vec3(.16,.22,.21)*smoothstep(.69,.86,wave)'};gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));water.rotation.x=-Math.PI/2;water.position.y=night?1:1.28;scene.add(water)}
 const softmap=soft(),shadeMat=new T.MeshBasicMaterial({map:softmap,color:0x221a14,transparent:true,opacity:.48,depthWrite:false});
 if(id===0){
   const needles=[0,1].map(k=>new T.MeshLambertMaterial({map:pine(234+k),side:T.DoubleSide,alphaTest:.41}));
   for(let i=0;i<3850;i++){
     let x=rng()*1050-525,z=rng()*1050-525;
     if(i<1320){const a=road(rng()*LEN,(rng()>.48?-1:1)*(12+rng()*52));x=a.x;z=a.z}
     let {y,d}=floor(x,z);if(y<1.75||d<11.7||y>116||(z>46&&z<171&&x>-262&&x<-140)||noise(x*.019,z*.019)<.26)continue;
     const height=5+rng()*14,span=height*(.39+rng()*.18),spin=rng()*TAU,c=new C().setHSL(.28+rng()*.12,.145,.69+rng()*.28);
     for(let q=0;q<3;q++)put(plane,needles[i%2],x,y+height*.47,z,span,height,1,c,spin+q*Math.PI/3,0,0,d<33);
     if(d<45)put(plane,shadeMat,x,y+.15,z,span*1.7,span*1.43,1,0xffffff,0,-Math.PI/2);
   }
 }
 if(!night){
    const grass=new T.ConeGeometry(.14,1,4),grassMat=new T.MeshLambertMaterial({side:T.DoubleSide});
    for(let i=0;i<5000;i++){
      let d=(i%2?1:-1)*(8.6+rng()**2*21),p=road(rng()*LEN,d),y=Math.abs(d)<10?p.y-.067:floor(p.x,p.z).y-.11;
      if(y<1.68&&!desert)continue;
      if(i%5===0){const a=.16+rng()**2*(Math.abs(d)>12?3.2:.48);rock(p.x,y,p.z,a*1.2,a*.78,a,desert?(i%3?0xb45634:0xa57453):i%3?0x827c72:0x989182,rng()*5)}
      else if(!desert||i%4===0){let l=.23+rng()*.7,tone=desert?0xd3974d:i%7?0x819440:0xe0b955;
       for(let n=-1;n<=1;n++)put(grass,grassMat,p.x+n*.103,y+l*.29,p.z,.51,l,.51,tone,rng()*6,.18,n*.47)}
    }
 }
 // Signage and barriers use station coordinates so they turn and climb with the road.
 const arrows=[-1,1].map(sign=>new T.MeshBasicMaterial({map:texture(256,160,g=>{g.fillStyle='#0b171d';g.fillRect(0,0,256,160);g.fillStyle='#ffbc49';g.translate(128,80);g.scale(sign,1);for(let x of [-84,19]){g.beginPath();g.moveTo(x,-59);for(let [a,b] of [[51,-59],[97,0],[51,59],[0,59],[46,0]])g.lineTo(x+a,b);g.fill()}})}));
 for(let s=0;s<LEN;s+=4){let u=road(s);for(let dir of [-1,1]){
   const p=road(s,dir*9.04),q=road(s+4,dir*9.04);let bend=dir*u.k<-.009;
   if(night||bend||(!desert&&dir>0)||Math.abs(u.k)>.013){
    box(p.x,p.y+.294,p.z,.121,1.044,.17,night?0x4f6270:0x6a6862,-p.h);
    box((p.x+q.x)/2,(p.y+q.y)/2+.633,(p.z+q.z)/2,.14,.334,Math.hypot(q.x-p.x,q.z-p.z)+.07,night?0x54657d:0xabb0ae,-Math.atan2(q.x-p.x,p.z-q.z),Math.atan2(q.y-p.y,4),0,metal);
    box(p.x-dir*.087*p.rx,p.y+.701,p.z-dir*.087*p.rz,.06,.115,.194,dir<0?0xff6239:0xffecba,-p.h,0,0,glow);
   }else if(s%12===0){box(p.x,p.y+.394,p.z,.147,1.139,.167,0xe6e1cc,-p.h);box(p.x,p.y+.78,p.z,.15,.25,.176,0xcb4820,-p.h)}
   if(bend&&s%16===0){box(p.x,p.y+1.266,p.z,.094,1.54,.1,0x6e6b62);put(plane,arrows[dir<0?1:0],p.x,p.y+1.924,p.z,2.23,1.41,1,0xffffff,-p.h-dir*.49)}
 }}
 const gatePanels=[];
 gates.forEach((s,i)=>{
   // Start and finish share one gantry, with an open sight line for the parked camera.
   const end=i===gates.length-1,p=road(s),yl=p.y+5.65;
   for(let d of [-1,1]){const side=road(s,d*7.293);box(side.x,(yl+side.y)/2,side.z,.359,yl-side.y+.25,.446,0x192630,-p.h,0,0,plain,true);
    box(side.x,side.y+1.18,side.z,.642,2.36,.667,0xf36422,-p.h);
    for(let h of [.61,1.514,2.36,4.12])box(side.x,side.y+h,side.z,.656,.142,.683,0xfff4df,-p.h,0,0,glow);
   }
   box(p.x,yl,p.z,15.03,1.04,.409,0x192733,-p.h,0,0,plain,true);
   const panel=new T.Mesh(plane,new T.MeshBasicMaterial({map:texture(1536,112,(g,w,h)=>{g.fillStyle='#12212a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='italic 900 72px Arial';g.textAlign='center';g.fillText(end?'SNOWLINE    /    FINISH':`GATE    ${String(i+1).padStart(2,'0')}    /    10`,w/2,83);
   for(let s of [1,-1])for(let k=0;k<6;k++){let x=w/2+s*(456+k*45);g.fillStyle=k>3?'#fff':'#ff6022';g.beginPath();g.moveTo(x,4);g.lineTo(x+28,4);g.lineTo(x-12,108);g.lineTo(x-40,108);g.fill()}}),toneMapped:false}));
   panel.rotation.y=-p.h;panel.position.set(p.x-p.rz*.219,yl,p.z+p.rx*.219);panel.scale.set(14.97,1,1);scene.add(panel);gatePanels.push(panel);
   if(end){for(let i=0;i<22;i++)for(let j=0;j<2;j++){const q=road(-.32-j*.552,(i-10.5)*.553);box(q.x,q.y+.027,q.z,.555,.011,.558,(i+j)%2?0x222428:0xe9e1ce,-q.h,Math.atan(q.grade),Math.atan(q.bank-.0038*(i-10.5)*.553),plain)}}
 });
 const decor=landmarks({scene,box,pole,put,rock,floor,plane,glow,plain,softmap,rng,id});
 // Group large runs into cells. Culling distant grass and hidden track sections also cuts shadow work.
 const detailCells=[];
 for(let {geo,mat,rows,shadow} of batches.values()){
   const cellSize=rows.length>2400?169:rows.length>900?266:0,clusters=new Map();
   for(let row of rows){const e=row[0].elements,k=cellSize?Math.floor(e[12]/cellSize)+','+Math.floor(e[14]/cellSize):'all';if(!clusters.has(k))clusters.set(k,[]);clusters.get(k).push(row)}
   for(let chunk of clusters.values()){
    const m=new T.InstancedMesh(geo,mat,chunk.length);chunk.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)});m.castShadow=shadow;m.receiveShadow=!mat.transparent;scene.add(m);
    if(cellSize&&geo!==plane){m.computeBoundingSphere();detailCells.push([m,geo.type==='ConeGeometry'?86:347])}
   }
 }
 batches.clear();
 return {scene,key,update(cam,t,pos){sky(cam,t);for(const [m,range] of detailCells)m.visible=m.boundingSphere.center.distanceTo(cam.position)<m.boundingSphere.radius+range;key.position.copy(pos).add(lightDir);key.target.position.copy(pos);if(water)water.material.uniforms.time.value=t;decor(t,cam)},
 dispose(){const items=new Set([scene.environment]);scene.traverse(o=>{if(o.isInstancedMesh)items.add(o);if(o.geometry)items.add(o.geometry);if(o.material){items.add(o.material);for(let x of Object.values(o.material))if(x?.isTexture)items.add(x)}});for(let v of items)v.dispose();key.shadow.dispose();scene.clear()}};
}
