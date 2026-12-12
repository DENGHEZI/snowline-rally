import * as T from 'three';
import {roll,clamp,mix,smooth} from './road.js';
export function texture(w,h,draw,periodic=false){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 if(periodic)t.wrapS=t.wrapT=T.RepeatWrapping;return t;
}
function hash(a,b){let t=Math.imul(a,1597334677)^Math.imul(b,3812015801);t=Math.imul(t^(t>>>16),0x45d9f3b);return ((t^(t>>>16))>>>0)/4294967295}
export function noise(x,y,n=65536){let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);a=(a+n)%n;b=(b+n)%n;let c=(a+1)%n,d=(b+1)%n;return mix(mix(hash(a,b),hash(c,b),u),mix(hash(a,d),hash(c,d),u),v)}
export function gravel(asphalt=false){return texture(768,768,(g,w,h)=>{
 const rng=roll(17),img=g.createImageData(w,h),base=asphalt?[105,109,110]:[176,141,102];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let u=x/w,v=y/h,n=(noise(u*9,v*9,9)-.5)*34+(noise(u*35,v*35,35)-.5)*19+(noise(u*143,v*143,143)-.5)*31+(rng()-.5)*52;
   let i=(y*w+x)*4;for(let k=0;k<3;k++)img.data[i+k]=base[k]+n;img.data[i+3]=255;
 }g.putImageData(img,0,0);
 for(let i=0;i<17500;i++){const x=rng()*w,y=rng()*h,l=.25+Math.pow(rng(),4)*2.8;g.fillStyle='rgba(36,24,14,.31)';g.fillRect(x,y,l,l*.8);g.fillStyle='rgba(255,247,222,.39)';g.fillRect(x+.5,y+.74,l*.85,l*.42)}
 if(!asphalt){for(let x=0;x<w;x++){
    const dx=(x/w-.5)*13.8;let oc=0;
    for(const track of [-4.2,-2.39,-1,.94,2.58,4.53])oc+=Math.exp(-((dx-track)**2)/.25)*.164;
    g.fillStyle=`rgba(53,32,21,${oc+.19*Math.pow(Math.abs(dx/6.91),6)})`;g.fillRect(x,0,1,h);
 }for(let k=0;k<170;k++){const x=rng()*w,y=rng()*h;g.fillStyle=rng()>.5?'rgba(67,34,19,.066)':'rgba(255,220,175,.073)';g.fillRect(x,y,1+rng()*5,20+rng()*230)}}
},true)}
export function groundTex(){return texture(512,512,(g,w,h)=>{const rng=roll(200),img=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let u=x/w,v=y/h,c=152+noise(u*6,v*6,6)*55+noise(u*25,v*25,25)*41+(rng()-.5)*57;
 let i=(y*w+x)*4;img.data[i]=c;img.data[i+1]=c;img.data[i+2]=c;img.data[i+3]=255;}g.putImageData(img,0,0)},true)}
export function pine(seed){return texture(256,512,(g,w,h)=>{
 const r=roll(seed);g.fillStyle='#504035';g.beginPath();g.moveTo(122,512);g.lineTo(128,3);g.lineTo(136,512);g.fill();g.lineCap='round';
 for(let i=0;i<176;i++){
   const f=1-i/180,y=12+f*420,x=128+(r()-.5)*6,s=i%2===0?1:-1,span=(.18+f*.82)*(36+r()*80)*s;
   const droop=(.22+r()*.39)*Math.abs(span),a=(.44+.6*r())*(1.13-.26*f);
   g.strokeStyle=`rgb(${Math.floor(a*51)},${Math.floor(a*87)},${Math.floor(a*66)})`;g.lineWidth=1+f*6;
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+span*.37,y+droop*.68,x+span,y+droop*.7);g.stroke();
   for(let j=0;j<29;j++){
     const t=r(),px=x+span*t,py=y+droop*t*(1.4-t*.7),l=(.09+f)*(.85-t*.55)*(13+r()*40),q=a*(.75+r()*.56);
     g.fillStyle=`rgb(${Math.floor(66*q)},${Math.floor(116*q)},${Math.floor(89*q)})`;
     g.beginPath();g.moveTo(px-4,py+2);g.lineTo(px+s*l*.64,py-l*.55);g.lineTo(px+s*l*.22,py+2);g.lineTo(px+s*l*.79,py+l*.55);g.lineTo(px+3,py+3);g.fill();
   }
 }
})}
export function soft(){return texture(128,128,g=>{let r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.34,'rgba(255,255,255,.76)');r.addColorStop(.72,'rgba(255,255,255,.19)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)})}
export function addSky(scene,renderer,theme){
 const sky=new T.Mesh(new T.SphereGeometry(2050,44,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
 uniforms:{tick:{value:0}},vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;uniform float tick;
 float H(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float N(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
 void main(){vec3 d=normalize(dir);float up=max(0.,d.y);float s=max(0.,dot(d,normalize(vec3(-.65,.46,-.83))));
 vec3 c=mix(vec3(.80,.886,.899),vec3(.073,.31,.58),1.-exp(-up*3.3));
 vec2 p=d.xz/(up+.045)*1.95+vec2(0.,tick*.006);float f=N(p)*.56+N(2.05*p)*.27+N(4.2*p)*.13+N(9.*p)*.06;
 float clouds=smoothstep(.478,.652,f)*smoothstep(.01,.25,up)*.84;c=mix(c,vec3(1.04,1.07,1.07)*(.87+.26*f),clouds);
 c+=vec3(1.,.78,.46)*(.38*pow(s,10.)+.62*pow(s,150.)+7.*smoothstep(.99977,.99997,s));if(${theme}.0==1.){c=mix(vec3(1.1,.58,.27),vec3(.205,.36,.56),smoothstep(.0,.63,up));c=mix(c,vec3(1.06,.76,.6),clouds*.91);c+=vec3(1.,.53,.175)*(.68*pow(s,7.)+4.*pow(s,170.));}
 if(${theme}.0==2.){c=mix(vec3(.071,.117,.245),vec3(.003,.008,.039),smoothstep(0.,.49,up));c+=vec3(.015,.021,.034)*clouds;}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));sky.renderOrder=-10;scene.add(sky);
 // A generated panoramic light field gives coated metal and windows a horizon reflection.
 const pano=texture(1024,512,(g,w,h)=>{
 let grad=g.createLinearGradient(0,0,0,h);for(const [x,c] of [[0,'#4374a8'],[.31,'#a4d7fc'],[.49,'#f9f7ea'],[.516,'#7c8c89'],[.54,'#38463f'],[.59,'#aa9770'],[1,'#644b34']])grad.addColorStop(x,c);
 g.fillStyle=grad;g.fillRect(0,0,w,h);const r=roll(55);
 for(let x=0;x<1024;x+=3){const a=26+noise(x*.013,1)*35+r()*12;g.fillStyle=r()>.4?'#32493e':'#364d44';g.beginPath();g.moveTo(x,264);g.lineTo(x+5,264-a);g.lineTo(x+11,264);g.fill()}
 for(const x of [120,515,765]){g.fillStyle='#fffef9';g.fillRect(x,130,90,52)}
 });pano.mapping=T.EquirectangularReflectionMapping;scene.environment=pano;scene.environmentIntensity=theme===2?.38:.89;
 return (c,t)=>{sky.position.copy(c.position);sky.material.uniforms.tick.value=t};
}
export function peakRange(scene){
 const base=new T.Color(),rock=new T.Color(0x607485),low=new T.Color(0x3e5c61),snow=new T.Color(0xf9fcff);
 const arr=[],colors=[],idx=[],n=504,m=44;
 for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
  const a=i/n*Math.PI*2,r=435+j*22,x=Math.cos(a)*r,z=Math.sin(a)*r;
  const f=(k)=>noise(23.3+x*k,3.6+z*k),ridge=(k)=>1-Math.abs(f(k)*2-1);
  const y=-32+smooth(440,1070,r)*(106+f(.0035)*275+ridge(.008)*92+ridge(.021)*48+f(.063)*39)+smooth(440,705,r)*ridge(.016)*58-270*smooth(1210,1400,r);
  arr.push(x,y,z);const k=j*n+i;
  if(j<m){let next=j*n+(i+1)%n;idx.push(k,next,k+n,next,next+n,k+n)}
  base.copy(low).lerp(rock,smooth(35,219,y)).multiplyScalar(.78+ridge(.028)*.51);base.lerp(snow,smooth(238,280,y+(f(.019)-.5)*99+f(.06)*51));colors.push(...base.toArray());
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));scene.add(mesh);
}
