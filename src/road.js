import {CatmullRomCurve3,Vector3} from 'three';
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const mix=(a,b,k)=>a+(b-a)*k;
export const smooth=(a,b,v)=>{let t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const wrap=(x,n)=>((x%n)+n)%n;
export const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
export function roll(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
export const circuits=[
 {name:'雪岭湖湾',en:'ALPINE LAKE',surface:'山地碎石',grip:1,sky:0xd0e3ec,light:0xffebcd,labels:['湖湾松林','雪脊山口','白桦峡谷','高地风场','落日牧场'],path:[[-260,112,15],[-260,-12,11],[-249,-97,9],[-205,-174,13],[-217,-244,22],[-160,-300,29],[-58,-316,38],[35,-373,52],[129,-361,46],[154,-308,37],[100,-246,32],[141,-199,26],[244,-182,18],[281,-108,10],[259,-17,7],[298,81,13],[362,119,24],[363,183,36],[284,215,42],[227,184,35],[163,195,25],[117,278,18],[28,318,13],[-64,288,9],[-156,343,14],[-241,312,21],[-279,231,21]]},
 {name:'赤岩峡谷',en:'RED ROCK',surface:'沙砾土路',grip:.85,sky:0xf5bd8b,light:0xffc28a,labels:['日落台地','风蚀山谷','砂岩弯道','矿区路口','荒漠长直道'],path:[[-316,98,17],[-307,-32,19],[-362,-149,26],[-342,-241,31],[-222,-259,35],[-160,-190,24],[-89,-151,22],[6,-186,30],[43,-281,39],[151,-331,48],[263,-280,42],[304,-174,31],[258,-88,21],[126,-65,14],[100,6,13],[183,52,21],[307,25,25],[392,89,32],[357,171,27],[236,214,20],[130,315,24],[22,323,31],[-31,225,32],[-123,196,28],[-211,286,22],[-294,261,16]]},
 {name:'雨夜港区',en:'MIDNIGHT PORT',surface:'湿滑柏油',grip:.77,sky:0x1d3454,light:0xa9d1ff,labels:['船坞入口','集装箱场','灯塔弯','港口大道','滨海仓库'],path:[[-291,107,6],[-291,-49,6],[-291,-194,6],[-268,-244,6],[-166,-253,6],[-62,-253,6],[28,-187,10],[98,-192,11],[176,-269,7],[266,-262,6],[289,-188,6],[289,-70,6],[289,83,6],[240,141,6],[114,149,6],[48,197,10],[47,281,9],[-5,326,6],[-115,324,6],[-170,274,6],[-255,251,6],[-291,211,6]]}
];
export let LEN,N,STEP,pts,gates,track=0;export const WIDTH=6.2,COUNT=10;
export function selectRoute(id){track=id;const anchors=circuits[id].path;
const curve=new CatmullRomCurve3(anchors.map(([x,z])=>new Vector3(x,0,z)),true,'centripetal');
curve.arcLengthDivisions=6000;
const profile=new CatmullRomCurve3(anchors.map(([x,z,h])=>new Vector3(x,h,z)),true,'centripetal');
LEN=curve.getLength();N=Math.ceil(LEN/1.55);STEP=LEN/N;
pts=Array.from({length:N},(_,i)=>{let t=curve.getUtoTmapping(i/N),p=curve.getPoint(t);return {x:p.x,z:p.z,y:profile.getPoint(t).y+.26*Math.sin(i/N*Math.PI*36)+.11*Math.cos(i/N*94*Math.PI)}});
const at=i=>pts[wrap(i,N)];
pts.forEach((p,i)=>{const a=at(i-1),b=at(i+1);p.h=Math.atan2(b.x-a.x,a.z-b.z);p.grade=(b.y-a.y)/(2*STEP)});
pts.forEach((p,i)=>{p.k=angle(at(i+3).h-at(i-3).h)/(STEP*6);p.bank=clamp(-angle(at(i+7).h-at(i-7).h)*.205,-.083,.083)});
gates=[.074,.176,.269,.355,.466,.583,.687,.78,.89,1].map(x=>x*LEN);
}
selectRoute(0);
const at=i=>pts[wrap(i,N)];
export function road(s,lane=0){
 const a=wrap(s,LEN)/STEP,i=Math.floor(a),f=a-i,p=at(i),q=at(i+1);const h=p.h+angle(q.h-p.h)*f,rx=Math.cos(h),rz=Math.sin(h),bank=mix(p.bank,q.bank,f);
 return {x:mix(p.x,q.x,f)+rx*lane,z:mix(p.z,q.z,f)+rz*lane,y:mix(p.y,q.y,f)+lane*bank-.0019*lane*lane,h,rx,rz,bank,grade:mix(p.grade,q.grade,f),k:mix(p.k,q.k,f)};
}
export const sector=s=>circuits[track].labels[clamp(Math.floor(s*5/LEN),0,4)];
export const clock=t=>Number.isFinite(t)?`${String(Math.floor(t/60)).padStart(2,'0')}:${(t%60).toFixed(2).padStart(5,'0')}`:'--:--.--';
export function note(s){let k=0,best=0;for(let d=0;d<145;d+=6){let a=road(s+d).k;if(Math.abs(a)>Math.abs(k)+.0015){k=a;best=d}}
 const a=Math.abs(k);return {sign:a<.006?0:Math.sign(k),distance:best,kind:a<.006?'直道':(k>0?'右':'左')+(a>.022?'急弯':a>.013?'中弯':'缓弯'),speed:a<.006?155:Math.round(Math.sqrt(13.7/a)*3.6/5)*5}}
// Local Frenet coordinates keep the physical ribbon and the location of each timing gate identical.
export const fleet=[
 {id:'911 Dakar',name:'保时捷',type:'越野跑车',drive:'四驱',desc:'低重心配合四驱，出弯时能更早给油。',power:1.25,drag:.74,grip:1.18,turn:1.08,loose:.87,tone:1.13,paint:'#f4f5ee',bars:[98,96,82]},
 {id:'AX-07',name:'巡岭',type:'短轴越野车',drive:'四驱',desc:'抓地均衡，驶上路肩后容易控制。',power:1,drag:1,grip:1,turn:1,loose:.82,tone:1,paint:'#f36418',bars:[74,84,92]},
 {id:'RS-23',name:'霜隼',type:'拉力掀背车',drive:'四驱',desc:'转向灵敏，适合连续弯和精确走线。',power:1.13,drag:.84,grip:1.19,turn:1.13,loose:1.18,tone:1.32,paint:'#1664cf',bars:[92,97,63]},
 {id:'TR-61',name:'赤岩',type:'沙漠皮卡',drive:'后驱',desc:'直道后劲足，重刹入弯要留足距离。',power:1.05,drag:.69,grip:.88,turn:.91,loose:.77,tone:.79,paint:'#c32034',bars:[96,68,89]},
 {id:'BX-04',name:'沙燕',type:'管架沙滩车',drive:'后驱',desc:'起步轻快，松软路面和手刹滑行是强项。',power:1.22,drag:1.48,grip:.91,turn:1.22,loose:.48,tone:1.5,paint:'#f7c817',bars:[72,92,99]}
];
// The sightseeing driver only sends ordinary throttle/brake/steering commands.
export function tourInput(d,max=26){
 const u=Math.abs(d.u),aim=6+u*.48;
 const a=road(d.s,d.d),b=road(d.s+aim),err=angle(Math.atan2(b.x-a.x,a.z-b.z)-a.h-d.yaw)-d.rot*.111;
 let target=max;
 for(let dist=1;dist<100;dist+=3){const k=Math.abs(road(d.s+dist).k);target=Math.min(target,Math.sqrt(10.7/(k+.0004)+Math.max(0,dist-12)*24))}
 return {gas:u<target,back:u>target+1.6,right:err>.012,left:err<-.012};
}
export class Driver{
 constructor(car=0){this.car=fleet[car];this.reset()}
 reset(){Object.assign(this,{s:0,d:0,u:0,v:0,yaw:0,rot:0,steer:0,roll:0,pitch:0,spin:0,elapsed:0,penalty:0,passed:0,dirty:0,drift:0,slip:0,brake:0,top:0,cool:0,done:false,off:false,accel:0,splits:[],bumps:0,moving:0})}
 get time(){return this.elapsed+this.penalty}
 recover(){this.s=Math.max(0,Math.min(this.s,gates[this.passed]-7));this.d=this.u=this.v=this.yaw=this.rot=this.steer=this.roll=this.pitch=this.slip=this.dirty=0;this.cool=.75;this.penalty+=2}
 step(dt,input,signal=()=>{}){
 if(this.done)return; const p=road(this.s),before=this.u,abs=Math.abs(this.u),side=Math.abs(this.d),off=side>WIDTH-.4;
 this.elapsed+=dt;this.cool=Math.max(0,this.cool-dt);this.off=off;
 const steer=(input.right?1:0)-(input.left?1:0),brake=input.back&&this.u>1,hand=!!input.hand;
 this.steer=mix(this.steer,steer,1-Math.exp(-dt*(steer?6.9:10)));
 const tune=this.car;
 let gas=input.gas?(this.u<-.2?14:(10.6-abs*.102)*tune.power):input.back?(brake?-17.8*Math.sqrt(tune.grip):-5.7):0;
 if(hand)gas-=Math.sign(this.u)*Math.min(abs/dt,6.5);
 const resist=.74+abs*abs*.00355*tune.drag+(off?(1.2+abs*.32)*tune.loose:0)+Math.abs(this.steer)*abs*.052;
 const force=gas-clamp(Math.cos(this.yaw)*p.grade*9.81,-1.45,1.45);
 this.u=clamp(this.u+force*dt,-8,44);this.u-=Math.sign(this.u)*Math.min(Math.abs(this.u),resist*dt);
 if(!input.gas&&!input.back&&abs<.06)this.u=0;
 this.accel=(this.u-before)/dt;this.brake=!!(hand||input.back);
 const yawTarget=this.steer*tune.turn*(this.u*.135/(1+.0061*abs*abs))*(hand?1.47:1)*(off?.84:1);
 this.rot=mix(this.rot,yawTarget,1-Math.exp(-(hand?4.6:8)*dt));
 const traction=(hand?2.6:off?5.8:10.2)*tune.grip*circuits[track].grip;
 this.v=clamp((this.v-this.rot*this.u*dt)*Math.exp(-traction*dt),-12,12);
 this.slip=Math.min(1,Math.abs(this.v)/5+(hand?abs*.024:0));
 const longitudinal=this.u*Math.cos(this.yaw)-this.v*Math.sin(this.yaw),lateral=this.u*Math.sin(this.yaw)+this.v*Math.cos(this.yaw);
 const ds=longitudinal*dt/clamp(1-this.d*p.k,.56,1.6);
 this.s=clamp(this.s+ds,Math.max(-8,this.passed?gates[this.passed-1]-18:-8),LEN);
 this.d+=lateral*dt;
 this.yaw=angle(this.yaw+this.rot*dt-angle(road(this.s).h-p.h));
 if(side>7.65){this.dirty+=dt}else this.dirty=0;
 if(Math.abs(this.d)>8.15){
   const dir=Math.sign(this.d);this.d=dir*8.13;
   if(lateral*dir>0){this.v=-dir*Math.min(4,Math.abs(lateral)*.46);this.yaw=-dir*.085*Math.sign(this.u||1);this.rot=0;
    if(this.cool<=0){this.u*=.52;this.bumps++;this.cool=.68;signal('hit')}}
 }
 if(this.dirty>1.65){this.recover();signal('recover')}
 this.top=Math.max(this.top,abs*3.6);this.spin-=this.u*dt/.455;
 this.roll=mix(this.roll,clamp(this.rot*this.u*.004,-.115,.115),1-Math.exp(-dt*6.5));
 this.pitch=mix(this.pitch,clamp(this.accel*.0032,-.075,.046),1-Math.exp(-dt*7));
 if(this.slip>.47&&abs>8&&!off)this.drift+=abs*dt;
 this.moving+=abs*dt;
 if(this.s>=gates[this.passed]-.00001){
   if(Math.abs(this.d)>WIDTH){this.recover();signal('miss');return}
   this.splits.push(this.time);this.passed++;
   if(this.passed===COUNT){this.done=true;signal('finish')}else signal('gate');
 }
 }
}
