// An engine order model: fundamental firing rate, secondary harmonics, exhaust grit and filtered wind.
export function engine(){
 let ctx,master,rack,wind,grit,skid,rumble,rev=[],lastGear=0,cut=0,enabled=true;
 function start(){if(ctx){if(ctx.state==='suspended')ctx.resume();return}if(!window.AudioContext)return;
  ctx=new AudioContext();master=ctx.createGain();master.gain.value=enabled?.52:0;master.connect(ctx.destination);rack=ctx.createGain();rack.gain.value=0;rack.connect(master);
  let filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=520;filter.Q.value=.56;filter.connect(rack);rumble=filter;
  for(const [rate,vol,type] of [[.5,.24,'triangle'],[1,.25,'sawtooth'],[1.005,.16,'triangle'],[1.5,.07,'sawtooth'],[2,.075,'sine'],[3,.07,'triangle']]){
   const v=ctx.createOscillator(),g=ctx.createGain();g.gain.value=vol;v.type=type;v.connect(g);g.connect(filter);v.start();rev.push({rate,v})}
  let buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  function noise(freq,q){let v=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();v.buffer=buffer;v.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=0;v.connect(f);f.connect(g);g.connect(master);v.start();return g.gain}
  wind=noise(640,.63);skid=noise(1840,2.91);grit=noise(125,.5)
 }
 function set(p,x,dt=.06){p.setTargetAtTime(x,ctx.currentTime,dt)}
 function ping(hz=650,dur=.169,delay=0,vol=.194){if(!ctx)return;let v=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;v.type=hz<130?'triangle':'sine';v.frequency.value=hz;v.frequency.exponentialRampToValueAtTime(hz*(hz<130?.38:1.026),t+dur);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+dur);v.connect(g);g.connect(master);v.start(t);v.stop(t+dur+.03)}
 return {start,ping,toggle(){enabled=!enabled;start();if(ctx)set(master.gain,enabled?.52:0);return enabled},get enabled(){return enabled},
 update(d,input,active,id,dt){if(!ctx)return;const speed=Math.abs(d.u),gear=Math.max(1,Math.min(6,1+Math.floor(speed/8.6)));
 if(lastGear!==gear&&active){cut=.122;lastGear=gear}cut=Math.max(0,cut-dt);
 const freq=(40+(speed/(gear*.80+.2))*13+(input.gas?19:0))*d.car.tone*(cut>0?.86:1);
 for(let {v,rate} of rev)set(v.frequency,rate*freq,.046);set(rumble.frequency,172+freq*(input.gas?2.85:1.83));set(rack.gain,active?(cut>0?.09:input.gas?.41:.25):0);
 set(wind,active?.0048*speed:0);set(skid,active?d.slip*.19:0);set(grit,active?speed*(d.off?.015:id===2?.003:.005):0)}
 };
}
