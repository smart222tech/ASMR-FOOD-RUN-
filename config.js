export const INGREDIENTS = {
  bun:{name:"Burgerbrötchen",color:0xe8b45b,geo:"bun"},
  sesame:{name:"Sesambrötchen",color:0xf2c879,geo:"sesame"},
  patty:{name:"Rindfleisch",color:0x75452b,geo:"patty"},
  chicken:{name:"Chicken Patty",color:0xc98b4d,geo:"chicken"},
  cheese:{name:"Cheddar",color:0xffd447,geo:"cheese"},
  lettuce:{name:"Salat",color:0x69c76b,geo:"lettuce"},
  tomato:{name:"Tomate",color:0xf04444,geo:"tomato"},
  onion:{name:"Zwiebel",color:0xf0c6e8,geo:"onion"},
  pickle:{name:"Gewürzgurke",color:0x4eaa48,geo:"pickle"},
  bacon:{name:"Bacon",color:0xa94e35,geo:"bacon"},
  egg:{name:"Spiegelei",color:0xfff0b3,geo:"egg"},
  sauce:{name:"BBQ-Sauce",color:0x9b3d22,geo:"sauce"},
  fries:{name:"Pommes",color:0xffc247,geo:"fries"},
  dough:{name:"Teig",color:0xe9c99a,geo:"dough"},
  cherry:{name:"Kirsche",color:0xd7264d,geo:"cherry"},
  apple:{name:"Apfel",color:0xe94343,geo:"apple"}
};
export const THEMES = {
  burger:{pool:["bun","sesame","patty","chicken","cheese","lettuce","tomato","onion","pickle","bacon","egg","sauce","fries"]},
  dessert:{pool:["dough","cherry","apple","bun","cheese","egg"]},
  garden:{pool:["lettuce","tomato","onion","pickle","cherry","apple","cheese"]},
  bbq:{pool:["bun","sesame","patty","bacon","cheese","onion","pickle","sauce"]},
  beach:{pool:["bun","chicken","lettuce","tomato","egg","fries","apple","sauce"]}
};
const burger=[0xff9ec4,0xffd6e7], sweet=[0xffc6ff,0xffe6a8], green=[0x8be0b2,0xd4f7a1], bbq=[0xf59a65,0xffcf82], sea=[0x76d7e8,0xb7f3e7];
export const LEVELS = [
 {id:1,name:"Burger Boulevard",theme:"burger",length:360,speed:9.5,gap:[8,12],track:burger,bg:0x9ee6ff,ground:0x7bd389,dishName:"Classic Burger"},
 {id:2,name:"Cheese Coast",theme:"burger",length:390,speed:9.8,gap:[7.8,11],track:[0xffd166,0xffefad],bg:0xb7e8ff,ground:0x8bd69b,dishName:"Cheese Burger"},
 {id:3,name:"Sweet Dessert Road",theme:"dessert",length:420,speed:10,gap:[7.5,11],track:sweet,bg:0xf6d7ff,ground:0x9edb9e,dishName:"Sweet Stack"},
 {id:4,name:"Fresh Garden Run",theme:"garden",length:450,speed:10.2,gap:[7.4,10.5],track:green,bg:0xc9f3ff,ground:0x78c98b,dishName:"Garden Burger"},
 {id:5,name:"Bacon Bridge",theme:"bbq",length:480,speed:10.4,gap:[7.2,10],track:bbq,bg:0xffd5b5,ground:0x9cbd77,dishName:"BBQ Bacon"},
 {id:6,name:"Chicken City",theme:"beach",length:500,speed:10.6,gap:[7,9.8],track:sea,bg:0x9de8ef,ground:0x7dc7a0,dishName:"Chicken Deluxe"},
 {id:7,name:"Mega Cheese Highway",theme:"burger",length:520,speed:10.8,gap:[6.8,9.5],track:[0xffb3c7,0xffe0a6],bg:0xa8dcff,ground:0x79c77f,dishName:"Mega Cheese"},
 {id:8,name:"Golden BBQ Run",theme:"bbq",length:540,speed:11,gap:[6.6,9.2],track:[0xf6a56b,0xffd08a],bg:0xffd4a3,ground:0x8cb879,dishName:"Golden BBQ"},
 {id:9,name:"Tropical Burger Bay",theme:"beach",length:560,speed:11.2,gap:[6.5,9],track:[0x67d9d2,0xffdf8c],bg:0x8be5ef,ground:0x76c98c,dishName:"Tropical Burger"},
 {id:10,name:"Neon Food District",theme:"burger",length:580,speed:11.4,gap:[6.2,8.8],track:[0xb69cff,0xff8fc7],bg:0x8b9cff,ground:0x668d91,dishName:"Neon Burger"},
 {id:11,name:"Chef's Challenge",theme:"bbq",length:610,speed:11.6,gap:[6,8.5],track:[0xff8b72,0xffd166],bg:0xffbd9b,ground:0x8bb47a,dishName:"Chef Special"},
 {id:12,name:"Burger World Finale",theme:"burger",length:650,speed:11.8,gap:[5.8,8.2],track:[0xff70a9,0xffd166],bg:0xa3dfff,ground:0x78c98b,dishName:"Ultimate Burger"}
];
export const CHARACTERS = [
 {id:"mia",name:"Mia",desc:"Sportliche Läuferin",shirt:0xff72ad,hair:0x6a382b,hairStyle:"long",pants:0x43517a,shoes:0xffffff,cost:0,speedMul:1,coinMul:1},
 {id:"chef",name:"Lina Chef",desc:"Köchin mit Münzbonus",shirt:0x55b9e8,hair:0x3c2924,hairStyle:"bun",pants:0x34495e,shoes:0xffffff,hat:true,cost:250,speedMul:1,coinMul:2},
 {id:"star",name:"Stella",desc:"Schnell wie ein Stern",shirt:0xb28cff,hair:0x5b326e,hairStyle:"fringe",pants:0x29234a,shoes:0xffd166,cost:400,speedMul:1.12,coinMul:1},
 {id:"rosa",name:"Rosa",desc:"Stylische Sprinterin",shirt:0xff477e,hair:0x8a3d24,hairStyle:"long",pants:0x8a315c,shoes:0xffffff,cost:550,speedMul:1.08,coinMul:1},
 {id:"max",name:"Maya",desc:"Sammelt extra viele Münzen",shirt:0x46b5a5,hair:0x30251f,hairStyle:"bun",pants:0x285b58,shoes:0xffd166,cost:700,speedMul:1,coinMul:3},
 {id:"chefina",name:"Amira",desc:"Profi-Köchin mit Turbo",shirt:0xffc857,hair:0x4b2d26,hairStyle:"fringe",pants:0x5c3c28,shoes:0xffffff,hat:true,cost:900,speedMul:1.15,coinMul:2}
];