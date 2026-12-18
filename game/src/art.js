// Original canvas scenery and metalwork. Every texture is deterministic.
const TAU = Math.PI * 2;
const noise = n => { const v = Math.sin(n * 127.13 + 31.7) * 43758.5453; return v - Math.floor(v); };
function linear(c, x, y, xx, yy, stops) { const g = c.createLinearGradient(x,y,xx,yy); stops.forEach(([p,color])=>g.addColorStop(p,color)); return g; }
function radial(c,x,y,r,color,outer='rgba(0,0,0,0)') { const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,color);g.addColorStop(1,outer);return g; }
function oval(c,x,y,rx,ry,fill,stroke,width=1) { c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU); if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();} }
function path(c,points,fill,stroke,width=1) { c.beginPath();points(c);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();} }
function line(c,x,y,xx,yy,color,width=1) {c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function round(c,x,y,w,h,r,fill,stroke,width=1) {c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
const brassStops=[[0,'#3b2917'],[.18,'#ad8950'],[.29,'#ead496'],[.38,'#92713e'],[.65,'#5c4326'],[.82,'#ba965a'],[1,'#372717']];
function brass(c,x,y,w,h){return linear(c,x,y,x+w,y+h,brassStops);}
function flourish(c,x,y,s=1,alpha=.5){c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha*=alpha;c.strokeStyle='#b29058';c.lineWidth=1;c.beginPath();c.moveTo(-64,0);c.bezierCurveTo(-40,0,-48,-16,-26,-12);c.bezierCurveTo(-8,-8,-17,10,0,4);c.bezierCurveTo(17,10,8,-8,26,-12);c.bezierCurveTo(48,-16,40,0,64,0);c.stroke();c.beginPath();c.moveTo(0,3);c.lineTo(-4,-4);c.lineTo(0,-10);c.lineTo(4,-4);c.closePath();c.stroke();c.restore();}
function windowArch(c,x,y,w,h,t){
 c.save();c.translate(x,y);
 const arch=()=>{c.beginPath();c.moveTo(0,h);c.lineTo(0,w/2);c.arc(w/2,w/2,w/2,Math.PI,TAU);c.lineTo(w,h);c.closePath();};
 arch();c.fillStyle=brass(c,0,0,w,h);c.fill();c.save();c.translate(9,10);const iw=w-18,ih=h-17;c.beginPath();c.moveTo(0,ih);c.lineTo(0,iw/2);c.arc(iw/2,iw/2,iw/2,Math.PI,TAU);c.lineTo(iw,ih);c.closePath();c.clip();c.fillStyle=linear(c,0,0,iw,ih,[[0,'#1b4c46'],[.4,'#0b2b2b'],[1,'#040f13']]);c.fillRect(0,0,iw,ih);
 for(let i=0;i<5;i++){c.fillStyle=`rgba(111,176,150,${.045+i*.009})`;path(c,p=>{p.moveTo(iw*.12+i*22,-10);p.lineTo(iw*.27+i*32,ih);p.lineTo(iw*.49+i*30,ih);p.lineTo(iw*.20+i*22,-10);p.closePath();},c.fillStyle);}
 for(let i=0;i<43;i++){const xx=noise(i+71)*iw, yy=(noise(i+90)*ih+t*.002*(i%3+1))%ih;oval(c,xx,yy,.4+noise(i+2)*1.1,.4+noise(i+2)*1.1,'rgba(147,199,171,.19)');}
 c.strokeStyle='rgba(163,190,150,.13)';c.lineWidth=1;for(let i=0;i<9;i++){const yy=40+i*24;c.beginPath();c.moveTo(0,yy);c.bezierCurveTo(iw*.2,yy-12,iw*.7,yy+8,iw,yy-6);c.stroke();}
 c.restore();line(c,w/2,10,w/2,h-5,'#2b382d',5);line(c,9,h*.61,w-9,h*.61,'#2d382c',5);line(c,w/2+2,12,w/2+2,h-6,'#948052',1);
 for(let i=0;i<6;i++){oval(c,5,h-i*26-12,1.5,1.5,'#b6a46c');oval(c,w-5,h-i*26-12,1.5,1.5,'#b6a46c');}
 c.shadowBlur=14;c.shadowColor='#000';round(c,-6,h-1,w+12,13,2,brass(c,0,h,w,12),'#241d13',2);c.restore();
}
export function drawRoom(c,t=0,mode='duel'){
 c.save();c.fillStyle=linear(c,0,0,0,720,[[0,'#071511'],[.24,'#132720'],[.65,'#071711'],[1,'#030c09']]);c.fillRect(0,0,1280,720);
 // Reeded council-house wall, aged green lacquer and a copper cornice.
 for(let i=0;i<17;i++){const x=i*82;line(c,x,0,x,268,'rgba(0,0,0,.3)',10);line(c,x+7,0,x+7,268,'rgba(161,155,97,.09)',1);}
 windowArch(c,28,-45,198,278,t);windowArch(c,1054,-45,198,278,t);
 for(const x of [255,1019]){round(c,x,0,10,255,1,brass(c,x,0,10,255));line(c,x+5,0,x+5,255,'#b89c61',1);}
 line(c,0,151,1280,151,'#0b100b',8);line(c,0,149,1280,149,'#75623c',1);line(c,0,157,1280,157,'#332e1d',3);
 // Chandelier is kept high, out of every play surface.
 line(c,640,0,640,35,'#827242',3);oval(c,640,37,11,4,brass(c,630,33,20,10));
 for(const sign of [-1,1]){path(c,p=>{p.moveTo(640,39);p.bezierCurveTo(640+sign*15,91,640+sign*112,91,640+sign*126,49);},null,'#837047',4);path(c,p=>{p.moveTo(640,41);p.bezierCurveTo(640+sign*30,79,640+sign*68,73,640+sign*67,49);},null,'#bba477',1.5);for(const dx of [67,126]){const x=640+sign*dx;oval(c,x,52,12,4,brass(c,x-12,48,24,8));line(c,x,40,x,51,'#eedab1',5);oval(c,x,35,3,7,'#e3b775');c.fillStyle=radial(c,x,36,43,'rgba(241,170,75,.12)');c.fillRect(x-43,-7,86,86);path(c,p=>{p.moveTo(x,77);p.lineTo(x+3,85);p.lineTo(x,91);p.lineTo(x-3,85);p.closePath();},'#729085','#c3b78c',.6);}}
 oval(c,640,79,22,5,brass(c,618,74,44,10));path(c,p=>{p.moveTo(640,85);p.lineTo(647,97);p.lineTo(640,112);p.lineTo(633,97);p.closePath();},'#567d6c','#b5bda0');
 // Heavy elliptical walnut rail frames a deep green velvet playing surface.
 c.shadowColor='#000';c.shadowBlur=25;c.shadowOffsetY=-8;path(c,p=>{p.moveTo(-40,245);p.bezierCurveTo(80,130,1200,130,1320,245);p.lineTo(1360,800);p.lineTo(-80,800);p.closePath();},linear(c,0,155,0,720,[[0,'#6d4b2d'],[.08,'#261d14'],[.12,'#8c6339'],[.16,'#33271b'],[1,'#171712']]));c.shadowBlur=0;c.shadowOffsetY=0;
 path(c,p=>{p.moveTo(-10,260);p.bezierCurveTo(150,160,1130,160,1290,260);p.lineTo(1330,756);p.lineTo(-50,756);p.closePath();},linear(c,0,186,0,720,[[0,'#1a332a'],[.35,'#102c24'],[.73,'#0e2821'],[1,'#193329']]),'#a08952',1.5);
 // A fine repeating weave and faint wear make the felt physical at full size.
 c.save();c.beginPath();c.moveTo(-10,260);c.bezierCurveTo(150,160,1130,160,1290,260);c.lineTo(1330,756);c.lineTo(-50,756);c.closePath();c.clip();
 for(let i=0;i<5000;i++){const x=noise(i*2+12)*1280,y=180+noise(i*2+13)*540;c.fillStyle=i%3===0?'rgba(157,178,139,.042)':'rgba(0,0,0,.065)';c.fillRect(x,y,1+noise(i)*3,.6);}
 c.fillStyle=radial(c,630,410,580,'rgba(130,148,96,.075)');c.fillRect(0,180,1280,540);
 for(const x of [52,1228]){line(c,x,300,x,686,'rgba(161,149,97,.25)');line(c,x+4,303,x+4,681,'rgba(161,149,97,.10)');flourish(c,x,320,.45,.25);flourish(c,x,662,.45,.25);}
 c.restore();
 // Hairline marquetry follows the front of the walnut rim.
 path(c,p=>{p.moveTo(-35,248);p.bezierCurveTo(150,143,1130,143,1315,248);},null,'rgba(227,188,111,.5)',1);path(c,p=>{p.moveTo(-35,240);p.bezierCurveTo(150,137,1130,137,1315,240);},null,'rgba(0,0,0,.6)',3);
 flourish(c,640,188,1.1,.35);
 drawLamp(c,82,230,.67);drawLamp(c,1198,230,.67);
 c.fillStyle=radial(c,640,370,750,'rgba(0,0,0,0)','rgba(0,0,0,.72)');c.fillRect(0,0,1280,720);
 if(mode==='title'){c.fillStyle='rgba(0,8,5,.12)';c.fillRect(0,0,1280,720);}
 c.restore();
}
export function drawLamp(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);
 c.fillStyle=radial(c,0,-48,180,'rgba(244,178,72,.22)');c.fillRect(-180,-228,360,360);
 oval(c,0,4,48,12,'rgba(0,0,0,.42)');oval(c,0,0,34,8,brass(c,-34,-8,68,16),'#b0985c',1);oval(c,0,-5,22,6,brass(c,-22,-11,44,12));
 path(c,p=>{p.moveTo(-11,-8);p.bezierCurveTo(-4,-21,-6,-36,-9,-40);p.lineTo(9,-40);p.bezierCurveTo(6,-36,4,-21,11,-8);p.closePath();},brass(c,-10,-40,20,35),'#5c4b2c');oval(c,0,-39,17,5,brass(c,-17,-44,34,10));
 path(c,p=>{p.moveTo(-13,-43);p.bezierCurveTo(-25,-62,-16,-78,-13,-95);p.lineTo(13,-95);p.bezierCurveTo(16,-78,25,-62,13,-43);p.closePath();},linear(c,-20,-65,20,-65,[[0,'rgba(154,192,153,.17)'],[.3,'rgba(222,208,138,.16)'],[.5,'rgba(244,224,167,.05)'],[1,'rgba(154,192,153,.19)']]),'rgba(223,221,164,.3)',1);
 line(c,-12,-91,-15,-56,'rgba(247,241,196,.53)',1.4);line(c,0,-48,0,-64,'#201b10',3);
 c.shadowColor='#f6b447';c.shadowBlur=19;path(c,p=>{p.moveTo(0,-76);p.bezierCurveTo(-12,-58,-9,-51,0,-50);p.bezierCurveTo(10,-52,6,-65,0,-76);},'#f0b85e');oval(c,0,-57,3,7,'#fff3be');c.shadowBlur=0;
 path(c,p=>{p.moveTo(-29,-88);p.quadraticCurveTo(-12,-105,-12,-111);p.lineTo(12,-111);p.quadraticCurveTo(12,-105,29,-88);p.closePath();},linear(c,-30,-88,30,-95,[[0,'#293d2b'],[.45,'#84936b'],[.6,'#6f825c'],[1,'#1b3527']]),'#baa471',1.2);oval(c,0,-88,29,4,'#143223','#b39c66',1);oval(c,0,-112,6,3,brass(c,-6,-115,12,6));line(c,0,-113,0,-120,'#a28a52',2);c.restore();
}
export function drawIvo(c,x,y,s=1,mode='calm'){
 c.save();c.translate(x,y);c.scale(s,s);
 // Dark borrowed evening coat, a patched velvet collar and a high shirt.
 oval(c,66,165,65,8,'rgba(0,0,0,.42)');
 path(c,p=>{p.moveTo(5,170);p.lineTo(11,123);p.quadraticCurveTo(18,110,47,106);p.lineTo(85,106);p.quadraticCurveTo(115,111,122,126);p.lineTo(132,170);p.closePath();},linear(c,0,110,130,170,[[0,'#080f10'],[.43,'#233030'],[.7,'#111b1c'],[1,'#040a0b']]),'#4e5d50',.7);
 path(c,p=>{p.moveTo(48,96);p.lineTo(47,118);p.lineTo(66,140);p.lineTo(84,117);p.lineTo(80,95);p.closePath();},linear(c,48,99,85,120,[[0,'#8c6b51'],[.5,'#ba9a77'],[1,'#645748']]));
 path(c,p=>{p.moveTo(43,107);p.lineTo(59,119);p.lineTo(66,150);p.lineTo(77,120);p.lineTo(88,108);p.lineTo(77,154);p.lineTo(56,154);p.closePath();},'#c3bd9f');
 path(c,p=>{p.moveTo(40,108);p.lineTo(55,130);p.lineTo(49,134);p.lineTo(65,170);p.lineTo(29,132);p.lineTo(35,121);p.lineTo(28,118);p.closePath();},linear(c,25,110,65,170,[[0,'#314537'],[.4,'#111d18'],[1,'#091411']]),'#647064',.7);
 path(c,p=>{p.moveTo(91,108);p.lineTo(76,132);p.lineTo(81,138);p.lineTo(65,170);p.lineTo(106,130);p.lineTo(99,119);p.lineTo(104,116);p.closePath();},'#1b3027','#667564',.7);
 path(c,p=>{p.moveTo(35,121);p.lineTo(44,126);p.lineTo(49,139);p.lineTo(37,132);p.closePath();},'#465040','#8a8b70',.7);for(let i=0;i<4;i++)line(c,35+i*3,123+i*2,36+i*3,126+i*2,'#a39c79',.7);
 path(c,p=>{p.moveTo(57,121);p.lineTo(66,126);p.lineTo(75,121);p.lineTo(72,133);p.lineTo(66,129);p.lineTo(60,134);p.closePath();},'#112321');oval(c,66,128,3,3,'#405044');
 // Skin is built with soft broad planes rather than a flat cartoon outline.
 oval(c,38,70,7,14,'#a18469');oval(c,91,69,6,13,'#8e7c62');
 path(c,p=>{p.moveTo(40,39);p.quadraticCurveTo(65,21,88,40);p.lineTo(90,74);p.quadraticCurveTo(87,99,69,108);p.quadraticCurveTo(51,105,43,87);p.closePath();},linear(c,38,53,91,83,[[0,'#6e6956'],[.26,'#a99473'],[.51,'#c4ab84'],[.75,'#ac9370'],[1,'#68644f']]),'#384238',.6);
 path(c,p=>{p.moveTo(43,66);p.lineTo(52,81);p.lineTo(54,94);p.lineTo(66,105);p.quadraticCurveTo(48,102,43,84);p.closePath();},'rgba(37,51,43,.22)');
 path(c,p=>{p.moveTo(68,65);p.lineTo(64,82);p.lineTo(71,84);},null,'#77654d',1);line(c,69,68,72,79,'#d4bb92',1.2);
 path(c,p=>{p.moveTo(49,65);p.quadraticCurveTo(56,61,62,65);},null,'#28352c',2);path(c,p=>{p.moveTo(74,65);p.quadraticCurveTo(81,61,87,64);},null,'#28352c',2);
 line(c,50,70,61,70,'#d1c39a',1.5);line(c,75,69,85,69,'#c9bd97',1.5);oval(c,57,70,1.7,1.6,'#142d2b');oval(c,79,69,1.7,1.6,'#142d2b');
 path(c,p=>{p.moveTo(59,91);p.quadraticCurveTo(68,94,76,90);},null,'#5c5143',1.4);line(c,64,97,72,96,'rgba(224,198,154,.47)',1);
 // Wet hair hangs in individually tapered locks across the forehead.
 path(c,p=>{p.moveTo(34,68);p.quadraticCurveTo(24,42,39,29);p.quadraticCurveTo(52,13,70,21);p.quadraticCurveTo(98,16,98,45);p.lineTo(90,69);p.lineTo(85,43);p.quadraticCurveTo(78,55,64,56);p.lineTo(73,39);p.quadraticCurveTo(58,58,44,60);p.lineTo(43,76);p.closePath();},linear(c,30,20,92,66,[[0,'#071110'],[.5,'#152b26'],[1,'#070e0d']]),'#35463b',.8);
 for(let i=0;i<7;i++){const xx=40+i*6;path(c,p=>{p.moveTo(xx,31+(i%2)*3);p.quadraticCurveTo(xx+14,36,xx+3,49+(i%3)*3);},null,`rgba(138,166,135,${.12+i*.015})`,.7);}
 line(c,34,72,37,80,'#cec9a6',1);oval(c,37,82,3.5,4.5,linear(c,34,78,40,86,[[0,'#f1e4bd'],[.45,'#d9ddc4'],[1,'#718b78']]),'#b6b291',.7);oval(c,36,81,1,1,'#fff4d1');
 oval(c,88,81,1,2,'rgba(175,208,178,.6)');oval(c,92,55,.7,1.6,'rgba(175,208,178,.6)');
 line(c,70,148,70,169,'#5b6350',.6);oval(c,74,157,1.7,1.7,'#998658');
 if(mode==='loss'){
   // His forearm folds across the coat as the council key disappears into it.
   path(c,p=>{p.moveTo(118,129);p.quadraticCurveTo(115,151,91,157);p.lineTo(64,148);p.lineTo(61,138);p.lineTo(86,141);p.lineTo(100,124);p.closePath();},'#182b26','#63705b',1);
   c.save();c.translate(58,136);c.rotate(-.4);oval(c,0,-9,8,10,null,'#dab46c',3);line(c,0,0,0,29,'#cba258',4);line(c,0,21,9,21,'#cba258',4);line(c,0,28,7,28,'#cba258',4);line(c,-1,1,-1,27,'#f0cf86',1);c.restore();
   path(c,p=>{p.moveTo(64,137);p.quadraticCurveTo(55,127,49,132);p.lineTo(45,140);p.lineTo(55,147);p.lineTo(67,148);p.closePath();},'#b19b78','#756d54',.8);line(c,50,134,59,140,'#d2bb91',1);line(c,48,138,57,144,'#6c654f',.6);
 }
 c.restore();
}
export function drawStrongbox(c,x,y,s=1,open=false,t=0){
 c.save();c.translate(x,y);c.scale(s,s);oval(c,133,157,143,16,'rgba(0,0,0,.48)');
 round(c,7,7,249,148,10,linear(c,5,0,260,150,[[0,'#4a614d'],[.3,'#233a2d'],[.65,'#10281f'],[1,'#091811']]),'#9b8751',2);round(c,19,18,224,125,4,'#0a1711','#5d6949',2);
 for(const xx of [16,245])for(const yy of [17,145]){oval(c,xx,yy,5,5,brass(c,xx-5,yy-5,10,10),'#2e3020');line(c,xx-2,yy-2,xx+2,yy+2,'#30271b',1);}
 if(open){
 c.fillStyle=radial(c,144,86,180,'rgba(255,204,111,.45)');c.fillRect(-30,-70,360,320);
 round(c,26,25,208,110,3,linear(c,26,26,234,135,[[0,'#493113'],[.4,'#b37c34'],[1,'#e5b861']]),'#ead19a',2);
 for(let i=0;i<26;i++){const xx=36+noise(i+801)*183,yy=97+noise(i+802)*32;oval(c,xx,yy,8,3,brass(c,xx-8,yy-3,16,6),'#cba85d',.6);}
 path(c,p=>{p.moveTo(30,28);p.lineTo(30,136);p.lineTo(-43,159);p.lineTo(-43,-3);p.closePath();},linear(c,-44,0,32,140,[[0,'#0b1f17'],[.4,'#47614a'],[.6,'#213d2b'],[1,'#9d8e59']]),'#d7bc78',2);
 path(c,p=>{p.moveTo(20,41);p.lineTo(20,123);p.lineTo(-32,138);p.lineTo(-32,14);p.closePath();},null,'#a99c68',1);oval(c,-11,78,7,20,brass(c,-18,57,14,40),'#e3ce91');line(c,-11,68,-11,92,'#152218',3);
 }else{
 round(c,25,23,208,112,5,linear(c,25,23,233,135,[[0,'#3e563c'],[.4,'#263f2d'],[.65,'#152d21'],[1,'#0b2018']]),'#ad9c67',1.5);round(c,34,32,190,94,3,null,'#5f7750',1);round(c,39,37,180,84,2,null,'#a69866',.5);
 for(const xx of [49,211]){for(let yy=49;yy<121;yy+=12)line(c,xx,yy,xx+(xx<100?8:-8),yy+3,'#7a8151',.7);}
 flourish(c,131,49,.64,.8);flourish(c,131,113,.64,.8);
 oval(c,130,80,28,26,brass(c,105,56,50,50),'#dac48e',1.5);oval(c,130,80,20,19,'#4e4b2c','#d4c38a',1);oval(c,130,77,5,6,'#07110b');path(c,p=>{p.moveTo(127,80);p.lineTo(124,91);p.lineTo(136,91);p.lineTo(133,80);p.closePath();},'#07110b');
 for(const yy of [44,112])round(c,231,yy,15,16,3,brass(c,231,yy,15,16),'#bca972',.7);
 }
 c.restore();
}
const metals={copper:{dark:'#69351e',mid:'#bf7645',light:'#e5b783',rim:'#efbd8a'},tin:{dark:'#65736d',mid:'#b8c4b6',light:'#f4edce',rim:'#d4dbca'},iron:{dark:'#263d48',mid:'#678089',light:'#a6bec0',rim:'#b3c7c3'},pearl:{dark:'#9d8581',mid:'#d6c4b0',light:'#fff2d5',rim:'#d8a39b'}};
export function drawPin(c,metal,x,y,s=1,depth=6){
 const m=metals[metal]||metals.iron;c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';
 c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=5;c.shadowOffsetY=3;
 path(c,p=>{p.moveTo(-4,5);p.lineTo(-4,66);p.lineTo(-1,78);p.lineTo(3,66);p.lineTo(4,5);p.closePath();},linear(c,-4,0,5,0,[[0,m.dark],[.28,m.light],[.5,m.mid],[.8,m.dark],[1,m.mid]]),'#39453b',.5);c.shadowBlur=0;c.shadowOffsetY=0;
 for(let i=0;i<depth;i++){const yy=26+i*4.1;line(c,-3,yy,2,yy,m.dark,1.2);line(c,-2,yy+1,3,yy+1,m.light,.6);}
 round(c,-7,16,14,5,2,linear(c,-7,16,7,21,[[0,m.dark],[.4,m.light],[1,m.dark]]),m.rim,.5);
 const metalFill=linear(c,-17,-18,18,15,[[0,m.dark],[.27,m.light],[.46,m.mid],[.68,m.light],[1,m.dark]]);
 c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=5;c.shadowOffsetY=2;
 if(metal==='copper'){oval(c,0,0,16,16,metalFill,m.rim,1);c.shadowBlur=0;c.shadowOffsetY=0;oval(c,0,0,11.5,11.5,null,'rgba(95,44,22,.65)',1);oval(c,0,0,8,8,null,'rgba(255,213,152,.35)',.7);path(c,p=>{p.moveTo(-5,0);p.lineTo(0,-5);p.lineTo(5,0);p.lineTo(0,5);p.closePath();},null,'rgba(91,48,28,.55)',.8);}
 else if(metal==='tin'){round(c,-19,-12,38,14,3,metalFill,m.rim,1);round(c,-7,-1,14,14,2,metalFill,m.rim,.8);c.shadowBlur=0;c.shadowOffsetY=0;line(c,-14,-8,14,-8,'rgba(255,250,223,.7)',1);line(c,-14,-3,14,-3,'rgba(70,84,75,.4)',.8);for(const xx of [-14,14])oval(c,xx,-5,1.3,1.3,m.dark);}
 else if(metal==='iron'){round(c,-15,-15,30,30,2,metalFill,m.rim,1);c.shadowBlur=0;c.shadowOffsetY=0;round(c,-10,-10,20,20,1,null,'#344f57',1);line(c,-8,8,8,-8,'rgba(191,216,213,.45)',.7);oval(c,0,0,3.5,3.5,m.dark,m.rim,.7);}
 else {path(c,p=>{p.moveTo(0,-23);p.bezierCurveTo(-5,-13,-17,-4,-15,6);p.bezierCurveTo(-13,21,13,21,15,6);p.bezierCurveTo(17,-4,5,-13,0,-23);p.closePath();},m.rim,m.rim,1);c.shadowBlur=0;c.shadowOffsetY=0;path(c,p=>{p.moveTo(0,-19);p.bezierCurveTo(-4,-11,-13,-3,-12,6);p.bezierCurveTo(-11,17,11,17,12,6);p.bezierCurveTo(13,-3,4,-11,0,-19);p.closePath();},radial(c,-4,-3,25,'#fff9df','#9c9690'));oval(c,-5,-2,3,6,'rgba(255,255,234,.75)');path(c,p=>{p.moveTo(5,11);p.quadraticCurveTo(12,6,8,-1);},null,'rgba(154,118,133,.65)',1);}
 c.restore();
}
export function drawParticles(c,x,y,t=0,color='#e4b76b'){
 c.save();for(let i=0;i<19;i++){const a=noise(i+640)*TAU,r=9+noise(i+300)*57,phase=(t*.0005+noise(i+543))%1,xx=x+Math.cos(a)*r*phase,yy=y+Math.sin(a)*r*phase-18*phase;c.globalAlpha=(1-phase)*.8;c.fillStyle=color;const size=1+noise(i)*2.5;c.save();c.translate(xx,yy);c.rotate(a+t*.0001);c.fillRect(-size,-size*.4,size*2,size*.8);c.restore();}c.restore();
}
