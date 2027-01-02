// Short, filtered noise envelopes share one buffer with the outdoor sound beds.
export function ambience(signal){
 let ctx,master,buffer,enabled=false,beds=[],bird,room,nextCrackle=0;
 function voice(freq,vol,duration,kind="lowpass",pan=0){
   const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), gain=ctx.createGain(), stereo=ctx.createStereoPanner();
   src.buffer=buffer;src.loop=true;filter.type=kind;filter.frequency.value=freq;gain.gain.value=vol;stereo.pan.value=pan;
   src.connect(filter).connect(gain).connect(stereo).connect(master);if(duration)stereo.connect(room);
   src.start(0,Math.random()*2);
   if(duration){gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);src.stop(ctx.currentTime+duration)}
   return {gain:gain.gain,pan:stereo.pan,filter};
 }
 function update(x,y,z,wet,rain,yaw=0,fire=0,speed=0){
   if(!ctx)return;
   const inside=Math.abs(x)<12&&Math.abs(z)<7&&y<8;
   const dx=21-x,dz=32-z,fx=-5-x,fz=-2.1-z;
   const distance=Math.hypot(fx,fz,y-1),level=wet?0:fire/(1+distance*distance*.14);
   room.gain.setTargetAtTime(inside?.22:0,ctx.currentTime,.17);
   const pan=(Math.cos(yaw)*fx-Math.sin(yaw)*fz)/Math.max(distance,.001);
   beds[4].pan.setTargetAtTime(pan,ctx.currentTime,.12);
   if(enabled&&level>.045&&ctx.currentTime>=nextCrackle){
     voice(1200+Math.random()*4300,.12*level,.04+Math.random()*.11,"highpass",pan);
     nextCrackle=ctx.currentTime+.04+Math.random()*.43;
   }
   beds[1].pan.setTargetAtTime(Math.cos(yaw)*dx/Math.hypot(dx,dz,.01)-Math.sin(yaw)*dz/Math.hypot(dx,dz,.01),ctx.currentTime,.1);
   beds[5].filter.frequency.setTargetAtTime(90+speed*16,ctx.currentTime,.2);
   [wet?0:inside?.028:.11,wet?0:.21/(1+Math.hypot(dx,dz)/6)+.06/(1+Math.abs(z-14)),rain*(inside?.012:.062),wet?.55:0,.17*level,speed*.036,speed*.009].forEach((v,i)=>beds[i].gain.setTargetAtTime(v,ctx.currentTime,.2));
 }
 signal.addEventListener("abort",()=>{clearInterval(bird);ctx?.close()});
 return {update,exhaust(pan,gain,accent){
   if(!enabled||gain<.06)return;
   voice(accent?770:980,gain*(accent?.32:.22),.39,"bandpass",pan);
   voice(190,gain*.28,.28,"lowpass",pan);
   if(accent)voice(1850,gain*.14,.095,"bandpass",pan);
 },toggle(){
   if(!ctx){
     ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);
     buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
     const a=buffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
     room=ctx.createGain();room.gain.value=0;
     const impulse=ctx.createBuffer(2,Math.floor(.55*ctx.sampleRate),ctx.sampleRate);
     for(let j=0;j<2;j++){
       const ch=impulse.getChannelData(j);
       for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length)**4;
     }
     const reverb=ctx.createConvolver();reverb.buffer=impulse;room.connect(reverb).connect(master);
     beds=[voice(520,.12),voice(2100,.06),voice(6200,0),voice(180,0),voice(380,0),voice(100,0),voice(3800,0)];
     bird=setInterval(()=>{
       if(!enabled||beds[3].gain.value>.1||beds[2].gain.value>.08)return;
       const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner(),t=ctx.currentTime;
       p.pan.value=Math.random()*2-1;o.frequency.setValueAtTime(2300+Math.random()*600,t);o.frequency.exponentialRampToValueAtTime(4200,t+.13);
       g.gain.setValueAtTime(.009,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g).connect(p).connect(master);o.start();o.stop(t+.2);
     },5800);
   }
   ctx.resume();enabled=!enabled;master.gain.setTargetAtTime(+enabled,ctx.currentTime,.05);return enabled;
 },play(type){
   if(!enabled)return;
   const args={stone:[740,.32,.17],wood:[390,.42,.22],sand:[2600,.12,.27],splash:[3100,.38,.85],door:[270,.45,.6],thunder:[140,1.8,4],swim:[950,.29,.54]};
   voice(...args[type]);
 }};
}
