let ctx=null,master=null,musicTimer=null,musicOn=true,sfxOn=true,step=0,musicStyle='happy',musicTick=0;
function audio(){if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.42;master.connect(ctx.destination);}if(ctx.state==='suspended')ctx.resume();return ctx;}
function tone(freq=440,duration=.1,wave='sine',volume=.12){if(!sfxOn)return;try{const c=audio(),o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.value=freq;g.gain.setValueAtTime(volume,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g);g.connect(master);o.start();o.stop(c.currentTime+duration);}catch{}}
function noise(duration=.12,filter=1200,volume=.07){if(!sfxOn)return;try{const c=audio(),n=Math.floor(c.sampleRate*duration),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=b;f.type='lowpass';f.frequency.value=filter;g.gain.value=volume;src.connect(f);f.connect(g);g.connect(master);src.start();}catch{}}
function musicTone(freq,duration=.28,wave='triangle',volume=.035){try{const c=audio(),o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.value=freq;g.gain.setValueAtTime(.001,c.currentTime);g.gain.linearRampToValueAtTime(volume,c.currentTime+.025);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g);g.connect(master);o.start();o.stop(c.currentTime+duration);}catch{}}
export const sfx={
coin:()=>{tone(880,.08,'sine',.1);setTimeout(()=>tone(1320,.1,'sine',.09),55);},
pop:()=>tone(520,.07,'triangle',.1),hit:()=>tone(110,.22,'sawtooth',.18),swipe:()=>noise(.08,700,.035),
gateGood:()=>{tone(660,.1);setTimeout(()=>tone(880,.12),90);},gateBad:()=>tone(180,.18,'triangle'),
win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.2),i*110)),lose:()=>[392,330,262].forEach((f,i)=>setTimeout(()=>tone(f,.22),i*140)),
step:()=>{tone(92,.055,'triangle',.045);noise(.045,240,.025);},breath:()=>noise(.32,520,.018),
jump:()=>{noise(.22,1500,.07);tone(460,.16,'triangle',.07);},slide:()=>{noise(.28,850,.065);tone(210,.2,'sine',.04);},
byKey:(key='bun')=>{const sounds={bun:[180,.1,550],sesame:[240,.08,900],patty:[95,.16,380],chicken:[150,.13,500],cheese:[420,.11,1600],lettuce:[700,.12,2400],tomato:[300,.1,1200],onion:[520,.09,2000],pickle:[900,.08,2600],bacon:[130,.16,700],egg:[260,.13,1100],sauce:[180,.16,600],fries:[600,.1,1800],dough:[210,.12,650],cherry:[760,.09,2200],apple:[820,.14,1800]};const [f,d,cut]=sounds[key]||sounds.bun;noise(d,cut,.1);tone(f,d,'triangle',.06);},
eatApple:()=>{noise(.15,2100,.11);tone(740,.12,'sine',.07);},eatBurger:()=>{noise(.22,500,.13);tone(145,.18,'triangle',.07);}
};
export function unlockAudio(){try{audio();}catch{}}
export function setSfx(v){sfxOn=!!v;}
export function setMusic(v,style=musicStyle){musicOn=!!v;musicStyle=style;if(musicTimer){clearInterval(musicTimer);musicTimer=null;}musicTick=0;if(!musicOn)return;const patterns={
happy:{tempo:260,melody:[523,659,784,659,587,698,880,698,523,659,784,1047,880,784,659,587],bass:[131,196,165,196],wave:'square',vol:.022},
calm:{tempo:650,melody:[392,440,523,659,587,523,440,392,330,392,440,523],bass:[98,131,110,147],wave:'sine',vol:.027},
sad:{tempo:520,melody:[440,392,349,293,330,392,349,261,293,349,392,330],bass:[110,87,98,82],wave:'triangle',vol:.025}
};const p=patterns[musicStyle]||patterns.happy;musicTimer=setInterval(()=>{if(!ctx||ctx.state!=='running')return;const i=musicTick++;musicTone(p.melody[i%p.melody.length],musicStyle==='happy'?.22:.5,p.wave,p.vol);if(i%4===0)musicTone(p.bass[(i/4)%p.bass.length|0],musicStyle==='calm'?.9:.42,'sine',.045);if(musicStyle==='happy'&&i%2===0)musicTone(p.melody[(i+2)%p.melody.length]*2,.09,'triangle',.008);},p.tempo);}
