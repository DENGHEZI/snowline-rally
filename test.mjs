import assert from 'node:assert/strict';
import {Driver,road,tourInput,LEN,COUNT,gates,WIDTH,clock,selectRoute,circuits} from './src/road.js';
for (let id=0;id<circuits.length;id++) {selectRoute(id);console.log(circuits[id].name,LEN);
for(let s=0;s<LEN;s+=1){let p=road(s),q=road(s+1);assert.ok(Math.abs(p.y-q.y)<.35);assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<1.15);assert.ok(Math.abs(p.k)*8.15<.82)}
const dt=1/120;
function trial(max,car=0){
 const d=new Driver(car),events=[];let outside=0;
 for(let i=0;i<240*120&&!d.done;i++){
  d.step(dt,tourInput(d,max),a=>events.push(a));outside=Math.max(outside,Math.abs(d.d));
 }
 console.log({limit:max,stamps:d.passed,events:events.join(' '),time:clock(d.time),maxLateral:outside.toFixed(2),peak:Math.round(d.top)});
 assert.ok(d.done);assert.equal(d.passed,COUNT);assert.equal(events.filter(x=>x==='finish').length,1);assert.equal(d.penalty,0);assert.ok(outside<WIDTH);
}
for(let car=0;car<5;car++){trial(26,car);trial(44,car)}
let d=new Driver();d.step(dt,{gas:true});assert.ok(d.u>0);for(let i=0;i<100;i++)d.step(dt,{back:true});assert.ok(d.u<0);d.recover();assert.equal(d.penalty,2);assert.equal(d.u,0);d.s=gates[0]-.01;d.u=10;d.d=7.1;d.step(dt,{});assert.equal(d.passed,0);assert.equal(d.penalty,4);d.reset();d.u=28;d.d=8.14;d.yaw=.65;d.step(dt,{});assert.equal(d.bumps,1);assert.ok(d.u<18);console.log('Closed course, timing, reverse, rescue, missed gates and impact checks passed.');}
