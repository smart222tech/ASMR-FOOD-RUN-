let ctx=null,master=null,musicTimer=null,musicOn=true,sfxOn=true,step=0;
function audio(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.35;master.connect(ctx.destination);}if(ctx.state==="suspended")ctx.resume();return ctx;}
function tone(freq=440,duration=.09,wave="sine",volume=.16){if(!sfxOn)return;try{const c=audio(),o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.value=freq;g.gain.setValueAtTime(volume,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g);g.connect(master);o.start();o.stop(c.currentTime+duration);}catch{}}
export const sfx={
 coin:()=>{tone(880,.08,"sine");setTimeout(()=>tone(1320,.1,"sine"),55);},
 pop:()=>tone(520,.07,"triangle",.1),hit:()=>tone(110,.22,"sawtooth",.18),swipe:()=>tone(340,.05,"sine",.08),
 gateGood:()=>{tone(660,.1);setTimeout(()=>tone(880,.12),90);},gateBad:()=>tone(180,.18,"triangle"),
 win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.2),i*110)),
 lose:()=>[392,330,262].forEach((f,i)=>setTimeout(()=>tone(f,.22),i*140)),
 byKey:()=>tone(480+Math.random()*240,.06,"triangle",.08)
};
export function unlockAudio(){try{audio();}catch{}}
export function setSfx(v){sfxOn=!!v;}
export function setMusic(v){musicOn=!!v;if(!musicOn&&musicTimer){clearInterval(musicTimer);musicTimer=null;}if(musicOn&&!musicTimer){musicTimer=setInterval(()=>{if(musicOn&&ctx&&ctx.state==="running"){const notes=[261.6,329.6,392,523.2];tone(notes[step++%notes.length],.16,"sine",.035);}},520);}}