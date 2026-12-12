import * as T from 'three';
import {makeWorld} from './world.js';
import {car,dust} from './car.js';
import {engine} from './sound.js';
import {clamp,mix,angle,tourInput,fleet,Driver,selectRoute,road,track,circuits,LEN,sector,clock,note,gates,COUNT} from './road.js';
const $=s=>document.getElementById(s),field=$('field'),audio=engine(),v=new T.Vector3(),goal=new T.Vector3(),offset=new T.Vector3(),camera=new T.PerspectiveCamera(50,1,.075,2750);
const elem=(name,value,cls)=>{let o=document.createElement(name);if(value!=null)o.textContent=value;if(cls)o.className=cls;return o};
const text=(id,msg)=>{if($(id).textContent!==String(msg))$(id).textContent=msg};
let renderer,world,smoke,model,state='loading',previous='garage',carId=0,high=true,driver=new Driver(0),input={},t=0,time0=0,acc=0,view=0,anchorH=0,lean=0,stamp=0,toastTime=0,shake=0,drag=null,orbit=-.824,tilt=.222,zoom=1,spinTimer=0,routePath=[],pointer=new Map(),best=Infinity,ghost=null,ghostOld=null,record=[],storage=true,changing=false,autocam=true;
const maps=[],routeBtns=[],dots=[],durations=[107,132,94];
const fmt=n=>String(n).padStart(2,'0');
function clear(){down.clear();input={};pointer.clear();document.querySelectorAll('.held').forEach(o=>o.classList.remove('held'));drag=null}
function setState(next){if(next==='garage'){document.body.classList.remove('touring');text('splash','');text('notice','')}state=next;document.body.dataset.state=next;clear();$('overlay').hidden=!['pause','finish','help'].includes(state);if(state==='help'&&previous==='garage')document.body.dataset.state='garage';if(state!=='race')audio.update(driver,input,false,track,.1);acc=0;}
function error(e){console.error(e);setState('loading');text('loadtext',e?.message?.toLowerCase().includes('webgl')?'此窗口未能启动 WebGL 2。请用开启硬件加速的 Edge 或 Chrome 打开。':'场景加载失败，请重新打开本地游戏。');$('retry').hidden=false;}
$('retry').onclick=()=>location.reload();
function resize(){const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,high?1.45:1,Math.sqrt((high?2440000:920000)/(w*h))));renderer.setSize(w,h,false);renderer.shadowMap.enabled=high;renderer.shadowMap.type=T.PCFSoftShadowMap;}
function mapPath(){const path=Array.from({length:400},(_,i)=>road(i*LEN/400));const a=path.map(p=>p.x),b=path.map(p=>p.z),x0=Math.min(...a),z0=Math.min(...b),w=Math.max(...a)-x0,h=Math.max(...b)-z0,scale=.796/Math.max(w,h);return path.map(p=>[(p.x-x0-w/2)*scale+.5,(p.z-z0-h/2)*scale+.5])}
function drawMap(c,path,mode=0){let g=c.getContext('2d'),w=c.width,h=c.height;g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';const active=mode===2;
 function stroke(end,color,width){g.beginPath();path.slice(0,end).forEach(([x,z],j)=>{if(j===0)g.moveTo(x*w,z*h);else g.lineTo(x*w,z*h)});if(end>=path.length)g.closePath();g.strokeStyle=color;g.lineWidth=width;g.stroke()}
 if(active)stroke(400,'#11191bc7',17);stroke(400,mode===1?'#172431':'#ffffffd9',active?7:6);
 function dot(i,r,col){const p=path[Math.min(399,i)];g.fillStyle=col;g.beginPath();g.arc(p[0]*w,p[1]*h,r,0,Math.PI*2);g.fill()}
 if(active){const i=Math.round(driver.s/LEN*399);stroke(i+1,'#ff783e',7);for(let s of gates)dot(Math.floor(399*s/LEN),6,'#ffffff');if(driver.passed<10)dot(Math.floor(399*gates[driver.passed]/LEN),10,'#ffb052');dot(i,13,'#fff');dot(i,8,'#ff5723')}
 else dot(0,9,'#ff652e')
}
function routes(){for(let [i,o] of circuits.entries()){selectRoute(i);const a=elem('button'),c=elem('canvas'),label=elem('div');a.setAttribute('aria-label',o.name);c.width=160;c.height=150;maps.push(mapPath());label.append(elem('b',o.name),elem('small',`${(LEN/1000).toFixed(2)} km`));a.append(c,label);a.onclick=()=>change(i,carId);$('routes').append(a);routeBtns.push(a)}selectRoute(0);
 fleet.forEach((f,i)=>{const a=elem('button');a.setAttribute('aria-label',f.name+' '+f.id);a.title=f.name+' '+f.id;a.style.setProperty('--c',f.paint);a.append(elem('i'));a.onclick=()=>change(track,i);$('dots').append(a);dots.push(a)})}
function storeKey(){return 'snowline-v2-'+track+'-'+carId}
function readRecord(){best=Infinity;ghostOld=null;try{const saved=JSON.parse(localStorage.getItem(storeKey()));if(saved&&Number.isFinite(saved.time)&&saved.time>1){best=saved.time;ghostOld=Array.isArray(saved.frames)?saved.frames:null}}catch{storage=false}}
function fillGarage(){const f=fleet[carId];text('idx',fmt(carId+1));text('make',carId?f.name:'保时捷  /  PORSCHE');text('title',f.id);text('spec',`${f.type}　·　${f.drive}`);text('bio',f.desc);$('stats').replaceChildren();
 ['极速','操控','越野'].forEach((k,i)=>{const a=elem('div'),bar=elem('div',null,'meter'),line=elem('i');line.style.width=f.bars[i]+'%';bar.append(line);a.append(elem('span',k),bar,elem('strong',f.bars[i]));$('stats').append(a)});
 for(const [i,o] of routeBtns.entries()){o.classList.toggle('active',i===track);o.setAttribute('aria-pressed',i===track);drawMap(o.firstChild,maps[i],i===track?1:0)}
 dots.forEach((o,i)=>{o.classList.toggle('active',i===carId);o.setAttribute('aria-pressed',i===carId)});
 text('pb',Number.isFinite(best)?'个人最佳　'+clock(best):'金牌目标　'+clock(durations[track]));
}
async function change(id,k){if(changing||!['loading','garage'].includes(state))return;changing=true;
 try{$('start').disabled=true;const fresh=!world||track!==id;const next=await car(k);if(model)world.scene.remove(model.root);if(ghost){world.scene.remove(ghost);ghost=null}
 if(fresh){if(world)world.dispose();selectRoute(id);world=makeWorld(renderer,high);smoke=dust(world.scene);routePath=maps[id];}
 carId=k;model=next;world.scene.add(model.root);driver=new Driver(k);smoke.reset();readRecord();fillGarage();setState('garage');stamp=0;view=0;shake=0;zoom=1;tilt=.225;orbit=-.852;spinTimer=t;autocam=true;pose(0,true);render();time0=performance.now();}
 catch(e){error(e)}finally{changing=false;$('start').disabled=false}}
function message(str,secs=1.5){text('notice',str);toastTime=secs}
function garage(){if(state==='garage')return;setState('garage');change(track,carId)}
let touring=false;const raceHints=$('hints').textContent;
function run(demo=false){if(changing||!model)return;touring=demo===true;document.body.classList.toggle('touring',touring);text('hints',touring?'自动试驾　·　C 切换视角　·　Esc 退出试驾':raceHints);audio.start();driver.reset();smoke.reset();time0=performance.now();shake=0;view=0;stamp=3;record=[];setState('count');text('splash','3');message('');audio.ping(511);$('hints').style.opacity=1;
 if(ghost)world.scene.remove(ghost);ghost=null;
 if(ghostOld?.length&&!touring){ghost=model.root.clone();const flat=new T.MeshBasicMaterial({color:0xbbeaff,opacity:.168,transparent:true,depthWrite:false});ghost.traverse(o=>{if(o.isMesh){if(o.material.transparent)o.visible=false;o.material=flat;o.castShadow=false}if(o.isLight)o.visible=false});ghost.visible=false;world.scene.add(ghost)}
 pose(0,true);hud()}
function showGhost(){if(!ghost)return;const f=driver.time*10,i=Math.floor(f),a=ghostOld[i],b=ghostOld[i+1];if(!a||!b||Math.abs(a[0]-driver.s)<2.9||Math.abs(a[0]-driver.s)>128){ghost.visible=false;return}const p=road(mix(a[0],b[0],f-i),mix(a[1],b[1],f-i));ghost.visible=true;ghost.position.set(p.x,p.y,p.z);ghost.rotation.set(p.grade,-p.h-mix(a[2],b[2],f-i),p.bank,'YXZ')}
function resume(){if(state==='help'&&previous==='garage'){setState('garage');return}if(state==='finish'){garage();return}setState(previous==='count'?'count':'race');audio.start();time0=performance.now()}
function popup(type,heading,label,desc,rows,buttons){setState(type);text('eyebrow',heading);text('label',label);$('detail').replaceChildren();$('commands').replaceChildren();if(desc)$('detail').append(elem('p',desc));for(let [a,b] of rows){const row=elem('div',null,'row');row.append(elem('span',a),elem('b',b));$('detail').append(row)}for(let [k,fn] of buttons){const b=elem('button',k,$('commands').childElementCount?'sub':'primary');b.onclick=fn;$('commands').append(b)}}
function pause(){if(state==='pause'||state==='help')return resume();if(touring&&['race','count'].includes(state))return garage();if(!['count','race'].includes(state))return;previous=state;popup('pause','SNOWLINE    /    PAUSE','比赛暂停',`${circuits[track].name}　·　${fleet[carId].id}`,[['本圈用时',clock(driver.time)],['计时门',driver.passed+' / 10']],[['继续驾驶',resume],['重新起跑',run],['返回车库',garage]])}
function help(){if(state==='help')return resume();if(!['count','race','garage'].includes(state))return;previous=state;popup('help','DRIVER GUIDE','驾驶说明','按顺序穿过 10 道计时门。过弯前松油、轻刹，出弯再加速。跑出有效成绩后，下次可追赶自己的半透明影车。',[
 ['加速 / 刹车，停稳后倒车','W / S　或　↑ / ↓'],['转向','A / D　或　← / →'],['手刹滑行','空格'],['切换三种视角','C'],['回到道路中央，罚时 2 秒','R'],['暂停 / 静音 / 全屏','Esc / M / F'],['车库选车 / 选赛道','← → / 1 2 3']],[['知道了',resume]])}
function finish(){const d=driver;if(touring){popup('finish','自动试驾','试驾结束',`${fleet[carId].id} 刚刚完成了${circuits[track].name}的全程试驾。自动试驾不计入个人最佳。`,[['里程',(LEN/1000).toFixed(2)+' km'],['用时',clock(d.time)]],[['开始计时赛',run],['返回车库',garage]]);return}const win=d.time<best;const delta=d.time-best;const target=durations[track],medal=d.time<=target?'金牌':d.time<=target*1.17?'银牌':'铜牌';
 if(win){best=d.time;ghostOld=record.slice(0,4800);try{localStorage.setItem(storeKey(),JSON.stringify({time:best,frames:ghostOld}))}catch{storage=false}}
 const result=win?'刷新个人最佳':'距个人最佳 +'+delta.toFixed(2)+' 秒';
 audio.ping(622,.26);audio.ping(830,.36,.12);audio.ping(1244,.65,.26);
 popup('finish',`${medal}　/　${circuits[track].name}`,clock(d.time),fleet[carId].id+'　·　'+result+(storage?'':'（本窗口无法保存成绩）'),[['计时门','10 / 10'],['最高时速',Math.round(d.top)+' km/h'],['罚时','+'+d.penalty+' 秒'],['漂移距离',Math.round(d.drift)+' m'],['金牌目标',clock(target)]],[['再跑一圈',run],['返回车库',garage]])}
function signal(type){if(type==='gate'){audio.ping(740,.16);audio.ping(990,.23,.085);message('通过 '+fmt(driver.passed)+'　·　'+clock(driver.time),1.33)}else if(type==='finish'){finish()}
 else if(type==='hit'){audio.ping(90,.26,0,.87);shake=.34;message('碰到护栏　减速',.99)}else{audio.ping(182,.31);message((type==='miss'?'漏过计时门，已退回':'车辆回正')+'　+2 秒');pose(0,true)}}
function recover(){if(state==='race'&&!touring){driver.recover();signal('recover')}}
function changeView(){if(!['race','count'].includes(state))return;view=(view+1)%3;message(['跟车视角','高位追踪','引擎盖视角'][view],1);pose(0,true)}
function sound(){const enabled=audio.toggle();$('speaker').setAttribute('href',enabled?'#audio':'#mute');if(enabled)audio.ping()}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('fs').style.display='none';if(state==='race')message('此窗口不支持全屏')}}
$('fs').onclick=fullscreen;$('help').onclick=help;$('sound').onclick=sound;$('pauseBtn').onclick=pause;$('tour').onclick=()=>run(true);$('start').onclick=run;$('closeBtn').onclick=resume;$('camBtn').onclick=changeView;$('rescue').onclick=recover;
$('prev').onclick=()=>change(track,(carId+4)%5);$('next').onclick=()=>change(track,(carId+1)%5);
$('quality').onclick=()=>{high=!high;text('quality',high?'高清':'流畅');resize();world.scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})};
let down=new Set();const keys={KeyW:'gas',ArrowUp:'gas',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyS:'back',ArrowDown:'back',Space:'hand'};
function inputs(){input={};for(let k of down)if(keys[k])input[keys[k]]=true;for(let k of pointer.values())input[k]=true}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||state==='loading')return;let k=e.code;
 if(keys[k]||k==='Enter'||k==='Escape')e.preventDefault();if(e.repeat)return;
 if(k==='KeyM')return sound();if(k==='KeyF')return fullscreen();if(k==='KeyH')return help();if(k==='Escape'||k==='KeyP')return pause();
 if(state==='garage'){if(k==='Enter'||k==='Space'||k==='KeyW'||k==='ArrowUp'){run();if(keys[k]&&keys[k]==='gas'){down.add(k);inputs()}}else if(k==='ArrowLeft'||k==='KeyA')$('prev').click();else if(k==='ArrowRight'||k==='KeyD')$('next').click();else if(['Digit1','Digit2','Digit3'].includes(k))change(+k.slice(-1)-1,carId);return}
 if(k==='Enter'){if(state==='finish')run();else if(state==='pause'||state==='help')resume();return}
 if(k==='KeyC')return changeView();if(k==='KeyR')return recover();if(state==='race'||state==='count'){down.add(k);inputs()}
});
window.addEventListener('keyup',e=>{down.delete(e.code);inputs()});window.addEventListener('blur',()=>{down.clear();clear();if(['count','race'].includes(state))pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&['count','race'].includes(state))pause()});
for(let btn of document.querySelectorAll('[data-key]')){btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);pointer.set(e.pointerId,btn.dataset.key);btn.classList.add('held');inputs()};btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=e=>{pointer.delete(e.pointerId);btn.classList.remove('held');inputs()}}
field.onpointerdown=e=>{if(state!=='garage')return;drag={x:e.clientX,y:e.clientY};field.setPointerCapture(e.pointerId);autocam=false};field.onpointerup=field.onpointercancel=()=>drag=null;
field.onpointermove=e=>{if(drag&&state==='garage'){orbit+=(e.clientX-drag.x)*.009;tilt=clamp(tilt+(e.clientY-drag.y)*.005,.061,.89);drag.x=e.clientX;drag.y=e.clientY}};
field.onwheel=e=>{if(state==='garage'){e.preventDefault();zoom=clamp(zoom+e.deltaY*.00056,.7,1.64);autocam=false}};
function pose(dt,snap=false){
 const d=driver,garage=state==='garage'||(state==='help'&&previous==='garage');
 if(garage){const p=road(52,0);model.pose(d,p,true);const aspect=camera.aspect,portrait=aspect<.92;const height=carId===0?.69:carId===2?.819:1.038;
   const a=orbit+(autocam?.131*Math.sin((t-spinTimer)*.35):0)+p.h;
   const dist=(portrait?6.38/Math.max(.382,aspect):Math.max(6.21,10.64/aspect))*(carId===1||carId===3?1.122:1)*zoom;
   goal.set(p.x,p.y+height,p.z);offset.set(Math.sin(a)*Math.cos(tilt),Math.sin(tilt),-Math.cos(a)*Math.cos(tilt));camera.position.copy(goal).addScaledVector(offset,dist);
   camera.fov=portrait?48:40;camera.clearViewOffset();camera.updateProjectionMatrix();camera.lookAt(goal);
   const shift=portrait?0:-Math.min(.176,.119*aspect),dy=portrait?.086:.028;camera.setViewOffset(innerWidth,innerHeight,innerWidth*shift,innerHeight*dy,innerWidth,innerHeight);camera.updateProjectionMatrix();return;
 }
 const p=road(d.s,d.d),ahead=road(d.s+clamp(8+Math.abs(d.u)*.38,8,23),d.d*.72);
 model.pose(d,p);camera.clearViewOffset();let h=p.h+d.yaw*(view===2?1:.672);
 anchorH=snap?h:anchorH+angle(h-anchorH)*(1-Math.exp(-dt*8));const speed=Math.abs(d.u),factor=speed/44;let y=carId===0?-.338:carId===2?-.169:0;
 let far=view===1?10.96:7.32+factor*.672,up=view===1?5.8:3.26+y;
 if(view===2){const y=carId===0?1.194:carId===2?1.54:carId===4?1.65:1.858;v.set(0,y,-1.104).applyQuaternion(model.root.quaternion).add(model.root.position);goal.set(0,y-.76,-17.9).applyQuaternion(model.root.quaternion).add(model.root.position);camera.position.copy(v);camera.lookAt(goal);camera.fov=73+factor*5;camera.updateProjectionMatrix();return}
 const behind=road(d.s-far,d.d);v.set(p.x-Math.sin(anchorH)*far,Math.max(p.y+up-p.grade*far*.66,behind.y+1.46),p.z+Math.cos(anchorH)*far);
 goal.set(mix(p.x+Math.sin(anchorH)*14,ahead.x,.442),p.y+.77+(ahead.y-p.y)*.69,mix(p.z-Math.cos(anchorH)*14,ahead.z,.442));
 camera.position.copy(v);if(shake>0)camera.position.y+=Math.sin(t*133)*shake*.33;
 camera.lookAt(goal);lean=mix(lean,d.roll*.19,1-Math.exp(-dt*5));camera.rotateZ(-lean);camera.fov=(view===1?58:54)+factor*7;camera.updateProjectionMatrix();
}
function hud(){let d=driver,speed=Math.round(Math.abs(d.u)*3.6),gap=Math.max(0,Math.ceil((gates[d.passed]??LEN)-d.s)),next=note(d.s);
 text('sector',`${touring?'自动试驾':circuits[track].name}  /  ${sector(d.s)}`);text('time',clock(d.time));text('gateInfo',`计时门　${fmt(d.passed)} / 10`);$('progress').style.width=clamp(d.s/LEN*100,0,100)+'%';text('speed',speed);text('distance',`下一门　${gap} m`);
 $('rpm').style.width=Math.min(100,8+Math.abs(d.u)%8.6*10.5)+'%';text('gear',d.u<-.23?'R':speed<1?'N':Math.min(6,1+Math.floor(Math.abs(d.u)/8.6)));text('surface',d.off?'路肩 · 低抓地':circuits[track].surface);
 let wrong=Math.abs(d.yaw)>1.86||d.u<-2;let msg=wrong?'逆向 · R 回正':next.sign===0?'前方直道':`${next.distance<12?'当前':next.distance+' m'}　${next.kind}`;text('callout',msg);text('advice',wrong?'回正罚时 2 秒':next.sign?`建议 ${next.speed} km/h`:'保持加速');
 $('bendPath').setAttribute('d',wrong?'M11 34V15A9 9 0 0 1 29 15V30M22 24L29 31L36 24':!next.sign?'M20 35V6M10 16 20 6 30 16':'M10 35V23Q10 13 20 13H34M26 5L34 13L26 21');$('bend').style.transform=next.sign<0&&!wrong?'scaleX(-1)':'';$('bend').style.color=wrong||speed>next.speed+10&&next.sign?'#ff833c':'white';$('hints').style.opacity=d.elapsed<8?1:0;drawMap($('map'),routePath,2);
}
function render(){world.update(camera,t,model.root.position);renderer.render(world.scene,camera)}
function frame(ms){requestAnimationFrame(frame);if(!model||document.hidden||state==='loading'||changing)return;const dt=Math.min(.12,Math.max(0,(ms-time0)/1000));time0=ms;
 if(['pause','help','finish'].includes(state))return;
 t+=dt;shake=Math.max(0,shake-dt);if(toastTime>0&&(toastTime-=dt)<=0)message('',0);
 if(state==='count'){const n=Math.ceil(stamp);stamp-=dt;if(stamp<=0){state='race';document.body.dataset.state='race';audio.ping(991,.41);text('splash','出发');stamp=.748}else if(Math.ceil(stamp)!==n){text('splash',Math.ceil(stamp));audio.ping(511)}}
 if(state==='race'){
  if(stamp>0&&(stamp-=dt)<=0)text('splash','');acc+=dt;
  while(acc>=1/120&&!driver.done){if(touring)input=tourInput(driver);driver.step(1/120,input,signal);acc-=1/120;
   if(record.length<4800&&driver.time*10>=record.length)record.push([+driver.s.toFixed(3),+driver.d.toFixed(3),+driver.yaw.toFixed(4)])}
  smoke.tick(dt,driver,model.root);showGhost();hud()
 }
 audio.update(driver,input,state==='race'||state==='count',track,dt);pose(dt);render();
}
async function boot(){renderer=new T.WebGLRenderer({canvas:field,antialias:true,alpha:false,powerPreference:'high-performance'});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
 if(!document.fullscreenEnabled)$('fs').hidden=true;high=!(navigator.hardwareConcurrency<5||innerWidth<700);text('quality',high?'高清':'流畅');resize();addEventListener('resize',resize);routes();await change(0,0);requestAnimationFrame(frame)}
boot().catch(error);
