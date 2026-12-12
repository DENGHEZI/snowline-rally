import * as T from 'three';
import {road,LEN,roll} from './road.js';
import {texture} from './palette.js';
const tau=Math.PI*2;
export function landmarks({scene,box,pole,put,rock,floor,plane,glow,plain,softmap,rng,id}){
 const blades=[];let rain;
 const flag=new T.MeshBasicMaterial({map:texture(144,768,(g,w,h)=>{
 g.fillStyle='#fc5a21';g.fillRect(0,0,w,h);g.fillStyle='#15232b';g.fillRect(0,148,w,h);g.translate(73,728);g.rotate(-Math.PI/2);g.fillStyle='#fff';g.font='italic 900 81px Arial';g.fillText('SNOWLINE',0,26);g.fillStyle='#fff';for(let i=0;i<3;i++){g.beginPath();g.moveTo(607+i*32,-36);g.lineTo(629+i*32,-36);g.lineTo(602+i*32,36);g.lineTo(580+i*32,36);g.fill()}}),side:T.DoubleSide,toneMapped:false});
 for(let s=0;s<LEN;s+=LEN/5)for(let side of [-1,1])for(let q=0;q<4;q++){
  const a=road(s+12+q*13,side*8.7);pole(a.x,a.y+2.9,a.z,.039,5.8,0x323638);put(plane,flag,a.x,a.y+3.83,a.z,.886,4.743,1,0xffffff,-a.h-side*.56)
 }
 if(id===0){
   for(let i=0;i<14;i++){
    const p=road(LEN*(.61+i*.019),-68-rng()*83),x=p.x,z=p.z,y=floor(x,z).y-3;
    if(floor(x,z).d<25)continue;
    const h=43+rng()*26;
    put(new T.CylinderGeometry(.665,1.965,h,12),plain,x,y+h*.5,z,1,1,1,0xf4f2e6);box(x,y+h,z,3,2.65,5.9,0xd2d8d9);
    const hub=new T.Group();hub.position.set(x,y+h,z+3);hub.rotation.y=-.44;scene.add(hub);blades.push(hub);
    for(let k=0;k<3;k++){
     const blade=new T.Mesh(new T.ConeGeometry(1.12,h*.48,5),new T.MeshStandardMaterial({color:0xfff3e1}));blade.geometry.translate(0,h*.24,0);blade.rotation.z=k*tau/3;hub.add(blade)
    }
   }
   for(let j=0;j<22;j++){
    const p=road(j*LEN/22+62,-19-rng()*11),x=p.x,z=p.z,y=floor(x,z).y-.85;
    if(y<2||floor(x,z).d<12)continue;
    box(x,y+2.2,z,8.5,4.4,6.7,0x85523a,0,0,0,plain,true);
    for(let k of [-1,1]){box(x,y+5.24,z+k*1.896,9.65,.311,4.68,0x43484a,0,k*.51,0,plain,true);
      for(let w of [-1,0,1]){box(x+2.48*w,y+2.4,z+k*3.372,1.49,1.626,.12,0x342421);box(x+2.48*w,y+2.4,z+k*3.451,1.276,1.38,.072,0xffce80,0,0,0,glow);box(x+2.48*w,y+2.4,z+k*3.502,.09,1.38,.08,0x594739)}}
    box(x-2.98,y+6.08,z-1.228,.826,2.54,.726,0xa2826f)
   }
 }else if(id===1){
    // A mesa has continuous tilted strata and one irregular footprint shared by all levels.
    function mesa(seed){const rnd=roll(seed),ns=13,points=Array.from({length:ns},()=>.72+rnd()*.41),pos=[],color=[],idx=[];
      const rings=[[0,1.33,0x9c4427],[.16,1.06,0xb45c32],[.25,.96,0xe18643],[.29,.953,0xe3955a],[.305,.913,0x9b482a],[.364,.903,0xc16840],[.575,.87,0xa94d2e],[.604,.83,0xd97e42],[.636,.814,0xef9755],[.654,.766,0x994427],[.89,.733,0xc5663b],[.92,.763,0xb85d32],[.951,.761,0xde7843],[1,.691,0xef9a5f],[1.001,.001,0xe99858]];
      for(let j=0;j<rings.length;j++)for(let i=0;i<ns;i++){const [y,r,c]=rings[j],a=i/ns*tau,w=r*points[i]*(.99+.02*rnd());
       pos.push(w*Math.cos(a),y+Math.cos(a)*.041,w*Math.sin(a));color.push(...new T.Color(c).multiplyScalar(.85+.27*rnd()).toArray());let k=j*ns+i,o=j*ns+(i+1)%ns;if(j)idx.push(k,k-ns,o,k-ns,o-ns,o)}
      const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(pos,3));m.setAttribute('color',new T.Float32BufferAttribute(color,3));m.setIndex(idx);m.computeVertexNormals();return m
    }
    const mesas=[mesa(623),mesa(875),mesa(242)],strata=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    for(let i=0;i<139;i++){let a=i/139*tau,r=511+rng()*350,x=Math.cos(a)*r,z=Math.sin(a)*r,w=32+rng()*129;put(mesas[i%3],strata,x,-41,z,w,97+rng()*267,w*(.5+rng()),0xffffff,a)}
    for(let i=0;i<165;i++){const v=road(rng()*LEN,(rng()>.52?-1:1)*(25+rng()*78)),{y,d}=floor(v.x,v.z);if(d<23)continue;let w=4+rng()*Math.min(d*.41,29);put(mesas[i%3],strata,v.x,y-12,v.z,w,22+rng()*55,.78*w,0xffffff,rng()*tau)}
    for(let i=0;i<278;i++){
      const v=road(rng()*LEN,(rng()<.54?-1:1)*(13+rng()*23)),x=v.x,z=v.z,{y,d}=floor(x,z);if(d<12)continue;
      const h=1.54+rng()*3.54;pole(x,y+h*.45,z,.154,h*1.22,0x426844);
      for(let k of [-1,1]){let b=h*(.32+rng()*.33);box(x+.24*k,y+b,z,.53,.177,.174,0x476942);pole(x+.46*k,y+b+.46,z,.102,1.047,0x547345)}
    }
 }else{
   const windows=texture(256,512,(g,w,h)=>{g.fillStyle='#102039';g.fillRect(0,0,w,h);for(let i=0;i<11;i++)for(let j=0;j<32;j++){
     g.fillStyle=rng()>.71?(rng()>.58?'#8ecdf4':'#e9bb75'):'#1c3450';g.fillRect(i*23+4,j*16+3,13,7)
   }});
   const front=new T.MeshBasicMaterial({map:windows});const tower=new T.BoxGeometry();
   for(let i=0;i<236;i++){
     const a=rng()*tau,r=392+rng()*232,h=28+rng()**2*164,x=Math.cos(a)*r,z=Math.sin(a)*r;
     put(tower,front,x,h/2-6,z,23+rng()*23,h,24+rng()*16,0xffffff);box(x,h-5,z,12,3.78,12,0x233750);box(x,h-2,z,1,1,1,0xff482a,0,0,0,glow)
   }
   const shine=new T.MeshBasicMaterial({map:softmap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.52,toneMapped:false});
   for(let i=0;i<LEN;i+=21){let s=i%2===0?1:-1,c=i%3===0?0x6dcfff:0xffc57d,p=road(i,8.07*s),a=road(i,5.88*s),q=road(i,6.955*s);
     pole(p.x,p.y+3.73,p.z,.076,7.46,0x48566a);box(q.x,p.y+7.45,q.z,2.38,.122,.106,0x56677b,-p.h);box(a.x,p.y+7.342,a.z,1.199,.143,.383,c,-p.h,0,0,glow);
     put(plane,shine,a.x,p.y+7.325,a.z,6,6,1,c,-p.h);put(plane,shine,a.x,a.y+.082,a.z,6.3,16,1,c,-a.h,-Math.PI/2+a.grade);
     if(i%4===0){const v=road(i,-17.65),y=floor(v.x,v.z).y;for(let k=0;k<=Math.floor(rng()*3);k++){
       const cl=[0x255e83,0xa74638,0xc07737,0x356759][Math.floor(rng()*4)];box(v.x,y+1.49+2.932*k,v.z,3.202,2.882,12.19,cl,-v.h);
       for(let a=-5.83;a<6;a+=.586)box(v.x+v.rx*1.629+a*v.rz,y+1.49+2.932*k,v.z+v.rz*1.629-a*v.rx,.077,2.765,.068,0x445466,-v.h)
     }}
   }
   for(let i=0;i<11;i++){
     let p=road(i*LEN/11+72,64);if(floor(p.x,p.z).d<43)continue;
     for(let s of [-1,1])box(p.x+s*6,19,p.z,2,42,3,0xa55423,0,0,-.145*s);
     box(p.x,38,p.z,46,2,2,0xc77132);box(p.x+8,40.311,p.z,5.9,3.25,4.8,0x496889);box(p.x+8,41,p.z+2.43,5,.966,.22,0xffcd7a,0,0,0,glow);
     box(p.x+22,39.5,p.z,.46,.61,.61,0xf63429,0,0,0,glow);box(p.x-14,27,p.z,.093,21,.1,0x5b6470);box(p.x-14,16,p.z,3.6,.674,2.9,0xd39749)
   }
   const pos=[];for(let j=0;j<1100;j++){let x=rng()*52-26,y=rng()*29-8,z=rng()*52-26;pos.push(x,y,z,x+.058,y-.419,z-.033)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));rain=new T.LineSegments(g,new T.LineBasicMaterial({color:0xc3dbff,transparent:true,opacity:.27,depthWrite:false}));scene.add(rain)
 }
 return (t,cam)=>{blades.forEach((b,i)=>b.rotation.z=t*.29+i*2);if(rain)rain.position.set(cam.position.x,cam.position.y-(t*18%8),cam.position.z)};
}
