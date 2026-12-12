import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import porsche from '../model/911-Dakar.glb';
import ax from '../model/AX-07.glb';
import rs from '../model/RS-23.glb';
import tr from '../model/TR-61.glb';
import bx from '../model/BX-04.glb';
import {texture,soft} from './palette.js';
import {road,track,fleet,mix,clamp} from './road.js';
const files=[porsche,ax,rs,tr,bx],loaded=[];
function paintMark(text,width,height,background,ink,size=84){const map=texture(768,160,(g,w,h)=>{if(background){g.fillStyle=background;g.fillRect(0,0,w,h)}g.fillStyle=ink;g.font=`900 ${size}px Arial`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h*.54,w*.94)});return new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))}
export async function car(id){if(loaded[id])return loaded[id];
 const model=await new GLTFLoader().parseAsync(files[id].buffer,'');const root=new T.Group(),shell=new T.Group();root.add(shell);let tail;
 // All transforms are baked in local wheel space. The four rolling axes stay independent of body pitch and roll.
 const wheels=[],parts=new Map();model.scene.updateMatrixWorld(true);
 for(const name of ['WheelFL','WheelFR','WheelRL','WheelRR']){const src=model.scene.getObjectByName(name),pivot=new T.Group(),roll=new T.Group();src.getWorldPosition(pivot.position);root.add(pivot);pivot.add(roll);wheels.push({pivot,roll,src,r:pivot.position.y})}
 model.scene.traverse(o=>{if(!o.isMesh||o.name==='Cube')return;
   let n=o,wh;while(n&&!wh){wh=wheels.find(w=>w.src===n);n=n.parent}
   const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(let name in geo.attributes)if(!['normal','position'].includes(name))geo.deleteAttribute(name);
   geo.applyMatrix4(o.matrixWorld);if(wh)geo.translate(...wh.pivot.position.clone().negate().toArray());
   const tgt=wh?wh.roll:shell,mat=o.material,key=tgt.uuid+mat.name;
   if(!parts.has(key))parts.set(key,{tgt,mat,list:[]});parts.get(key).list.push(geo);
 });
 for(let {tgt,mat,list} of parts.values()){
   if(mat.name==='Smoke'){mat.roughness=.152;mat.metalness=.57;mat.envMapIntensity=1.095;mat.color.set(0x172b38)}
   if(['Ceramic','Enamel','Enzian','Ivory'].includes(mat.name)){mat=new T.MeshPhysicalMaterial({color:mat.color,roughness:.275,metalness:.19,clearcoat:.74,clearcoatRoughness:.157})}
   if(mat.name==='Tail'){tail=mat;mat.emissive.set(0xff1a08);mat.emissiveIntensity=.83}
   const mesh=new T.Mesh(mergeGeometries(list),mat);mesh.castShadow=true;mesh.receiveShadow=false;tgt.add(mesh);for(let g of list)g.dispose();
 }
 function addMark(label,x,y,z,rot=0){label.position.set(x,y,z);label.rotation.y=rot;shell.add(label)}
 if(id===0){
   addMark(paintMark('P  O  R  S  C  H  E',.722,.095,null,'#d8e2e8',83),0,.708,2.267);
   addMark(paintMark('S   911   DK',.489,.11,'#e0e4dc','#0a111a',112),0,.533,2.298);
   for(let s of [-1,1]){addMark(paintMark('9 1 1    D A K A R',.746,.112,null,'#eff2ed',105),s*.876,.384,-.038,s*Math.PI/2);}
 }else if(id===2||id===3)addMark(paintMark(fleet[id].id,.423,.134,'#eff1e7','#192434',108),0,.851,2.203);
 const shade=soft();function patch(x,z,w,h,a){const v=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:shade,color:0x080604,transparent:true,opacity:a,depthWrite:false}));v.position.set(x,.031,z);v.rotation.x=-Math.PI*.5;root.add(v)}
 patch(0,0,4.15,7.26,.84);patch(0,0,3.26,5.91,.69);for(const w of wheels)patch(w.pivot.position.x,w.pivot.position.z,1.04,1.44,.78);
 const beams=new T.SpotLight(0xfff5d2,315,43,.53,.66,1.35);beams.position.set(0,1.02,-1.8);beams.target.position.set(0,.0,-12);root.add(beams,beams.target);
 const stop=new T.PointLight(0xff1c09,0,3,1.5);stop.position.set(0,.494,2.47);root.add(stop);
 function pose(d,sample=road(d.s,d.d),showroom=false){
    const yaw=showroom?0:d.yaw,bank=sample.bank-.0038*d.d,grade=sample.grade;
    root.position.set(sample.x,sample.y+.014,sample.z);
    root.rotation.set(Math.atan(grade*Math.cos(yaw)+bank*Math.sin(yaw)),-sample.h-yaw,Math.atan(bank*Math.cos(yaw)-grade*Math.sin(yaw)),'YXZ');
    const z=showroom?0:(track===2?.0028:.009)*Math.min(1,Math.abs(d.u)*.095)*(d.off?2.7:1);
    shell.rotation.x=showroom?0:d.pitch*.82; shell.rotation.z=showroom?0:d.roll*.64;shell.position.y=z*Math.sin(d.s*1.54);
    for(let i=0;i<4;i++){const w=wheels[i];w.pivot.rotation.y=i<2?(showroom?.095:-d.steer*.342):0;w.roll.rotation.x=showroom?0:d.spin*.455/w.r;w.pivot.position.y=w.r+z*Math.sin(3*d.s+i*1.67)}
    if(tail)tail.emissiveIntensity=(!showroom&&d.brake)?4.8:.8;beams.visible=track===2;stop.intensity=track===2?(d.brake?6.6:1.8):0;
 }
 return loaded[id]={root,pose};
}
export function dust(scene){
 const texture=soft(),pool=[],pos=new T.Vector3();let cursor=0,age=0;
 for(let i=0;i<54;i++){let item=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,color:track===0?0xe0bf99:track===1?0xe2a477:0xc5daea}));item.visible=false;scene.add(item);pool.push({item,life:0,velocity:new T.Vector3()})}
 return {reset(){pool.forEach(p=>{p.life=0;p.item.visible=false})},tick(dt,d,root){let speed=Math.abs(d.u);age+=dt;
 if(speed>4&&age>.018){age=0;for(let s of [-1,1]){let e=pool[cursor++%pool.length];pos.set(s*.9,.114,1.635);pos.applyQuaternion(root.quaternion).add(root.position);e.item.position.copy(pos);e.life=1;e.item.visible=true;e.intensity=clamp((.19+d.slip*.44+(d.off?.28:0))*speed/20,.042,.64);e.velocity.set(Math.random()*2-1,.92+Math.random(),Math.random()*2-1)}}
 for(let p of pool)if(p.life>0){p.life-=dt*(track===2?1.8:1.11);p.item.material.opacity=p.intensity*p.life*p.life;p.item.position.addScaledVector(p.velocity,dt);p.item.scale.setScalar((1-p.life)*3.5+.36);if(p.life<=0)p.item.visible=false}
 }}
}
