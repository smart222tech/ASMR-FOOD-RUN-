export const INGREDIENTS = {
  bun:{name:"Brötchen",color:0xe8b45b,geo:"bun"}, patty:{name:"Patty",color:0x75452b,geo:"patty"},
  cheese:{name:"Käse",color:0xffd447,geo:"cheese"}, lettuce:{name:"Salat",color:0x69c76b,geo:"lettuce"},
  tomato:{name:"Tomate",color:0xf04444,geo:"tomato"}, onion:{name:"Zwiebel",color:0xf0c6e8,geo:"onion"},
  fries:{name:"Pommes",color:0xffc247,geo:"fries"}, dough:{name:"Teig",color:0xe9c99a,geo:"dough"},
  cherry:{name:"Kirsche",color:0xd7264d,geo:"cherry"}
};
export const THEMES = {
  burger:{pool:["bun","patty","cheese","lettuce","tomato","onion","fries"]},
  dessert:{pool:["dough","cherry","bun","cheese","tomato"]},
  garden:{pool:["lettuce","tomato","onion","cherry","cheese"]}
};
export const LEVELS = [
 {id:1,name:"Burger Boulevard",theme:"burger",length:360,speed:10,gap:[8,12],track:[0xff9ec4,0xffd6e7],bg:0x9ee6ff,ground:0x7bd389,dishName:"Burger"},
 {id:2,name:"Sweet Dessert Road",theme:"dessert",length:430,speed:10.5,gap:[7.5,11],track:[0xffc6ff,0xffe6a8],bg:0xf6d7ff,ground:0x9edb9e},
 {id:3,name:"Fresh Garden Run",theme:"garden",length:500,speed:11,gap:[7,10],track:[0x8be0b2,0xd4f7a1],bg:0xc9f3ff,ground:0x78c98b}
];
export const CHARACTERS = [
 {id:"mia",name:"Mia",desc:"Ausgewogen und schnell",shirt:0xff72ad,hair:0x6a382b,cost:0,speedMul:1,coinMul:1},
 {id:"chef",name:"Chef Leo",desc:"Sammelt mehr Münzen",shirt:0x55b9e8,hair:0x3c2924,hat:true,cost:250,speedMul:1,coinMul:2},
 {id:"star",name:"Star Girl",desc:"Extra schnell",shirt:0xb28cff,hair:0x5b326e,cost:400,speedMul:1.12,coinMul:1}
];