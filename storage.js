const KEY="asmr-food-run-save-v1";
export function freshState(){return {coins:0,stars:{},best:{},levels:{1:true},chars:{mia:true},selectedChar:"mia",sfx:true,music:true};}
export function load(){try{const saved=JSON.parse(localStorage.getItem(KEY));return saved&&typeof saved==="object"?{...freshState(),...saved}:freshState();}catch{return freshState();}}
export function save(state){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){console.warn("Save failed",e);}}