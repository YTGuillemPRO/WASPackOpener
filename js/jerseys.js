// The same fabric is used on shop mannequins and the 3D player meshes.
function jerseyCanvas(color, number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const style = kits.findIndex(k => k[1] === color);
  const ink = '#0b1131';
  const accent = ['#ecffff','#ffe2b3','#092e37','#fdb4ff','#fff688','#fff583'][style] || '#fff';
  const base = [color,color,color,'#29104e','#e64124',ink][style] || color;
  function rect(c,x,y,w,h) {
    ctx.fillStyle=c; ctx.fillRect(x,y,w,h);
  }
  function shape(c,...points) {
    ctx.fillStyle=c; ctx.beginPath();
    for (let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.closePath(); ctx.fill();
  }
  rect(base,0,0,256,256);
  switch(style) {
    case 0: // Sky: racing stripes with navy piping
      for(let x=10;x<256;x+=68) {
        rect(accent,x,0,32,256); rect('#005892',x+36,0,4,256);
      }
      break;
    case 1: // Cherry: two-tone hoops and diagonal sash
      for(let y=0;y<256;y+=32) rect('#cf123e',0,y,256,14);
      shape(accent,-30,220,230,-40,310,-40,0,270);
      shape(ink,0,204,204,0,246,0,0,246);
      break;
    case 2: // Mint: checkerboard
      for(let i=0;i<64;i++) if ((i+Math.floor(i/8))%2) rect(accent,i%8*32,Math.floor(i/8)*32,32,32);
      break;
    case 3: // Plasma: lightning
      for(const x of [-60,38,136,234]) {
        shape(color,x,0,x+76,0,x+16,102,x+58,95,x-30,256,x+3,134,x-32,144);
        shape(accent,x+62,0,x+76,0,x+16,102,x+58,95,x+3,110);
      }
      break;
    case 4: // Sunburst
      for(let i=0;i<16;i++) {
        const a=i*Math.PI/8;
        shape(i%2?accent:color,128,114,128+270*Math.cos(a),114+270*Math.sin(a),128+270*Math.cos(a+.23),114+270*Math.sin(a+.23));
      }
      break;
    case 5: // Champion: gold chevrons and stars
      for(let y=-20;y<250;y+=40) shape('#41385b',0,y,128,y+50,256,y,256,y+8,128,y+58,0,y+8);
      for(const x of [10,26,224,240]) rect(accent,x,0,6,256);
      ctx.fillStyle=accent; ctx.font='28px sans-serif'; ctx.textAlign='center'; ctx.fillText('★ ★ ★',128,78);
      break;
    case 6: case 7:
      rect('#071845',0,0,256,256);
      for(let x=-120;x<400;x+=52){
        shape(color,x,0,x+75,100,x+20,256,x+48,106);
        shape('#c1fdff',x,0,x+48,106,x+35,96);
      }
      if(style===7) shape('#ffdb61',85,49,110,67,128,44,146,67,171,49,158,82,98,82);
      break;
    case 8: // Inferno
      rect('#3a1027',0,0,256,256);
      for(let x=0;x<256;x+=32){
        shape(color,x,256,x+26,28+(x%96),x+18,155,x+47,95,x+32,256);
        shape('#ffd337',x,256,x+20,172,x+26,256);
      }
      break;
    case 9: // Orca
      for(let y=-45;y<260;y+=64) shape(ink,0,y,256,y+66,256,y+98,0,y+32);
      break;
    case 10: // Sakura
      ctx.font='38px serif'; ctx.fillStyle='#982458';
      for(let i=0;i<20;i++) ctx.fillText('✿',(i*83)%242-8,(i*47)%240+15);
      break;
    case 11: // Venom
      for(let y=-40;y<256;y+=54) shape('#122921',0,y,128,y+70,256,y,256,y+34,128,y+87,0,y+34);
      break;
    case 12: case 13:
      rect(ink,0,0,256,256);
      ctx.strokeStyle=color; ctx.lineWidth=12;
      for(let r=40;r<310;r+=36){
        ctx.beginPath();ctx.ellipse(128,128,r,r*.48,style===12?-.7:.7,0,Math.PI*2);ctx.stroke();
      }
      ctx.fillStyle='#fff';ctx.font='32px Arial';ctx.fillText('★',114,76);
      break;
    case 14: // Aurora
      rect('#101542',0,0,256,256);
      for(let x=0;x<256;x+=8){
        const wave=Math.sin(x/34)*40;
        rect(x%16?'#784af0':'#326bce',x,50+wave,8,150);
        rect(color,x,40+wave,6,45);
        rect('#d9fff5',x,40+wave,6,7);
      }
      break;
    case 15: // LIGHT — creator edition 001
      rect('#090b19',0,0,256,256);
      for(let j=0;j<8;j++)rect('#1a1d31',j*32,0,2,256);
      for(const side of [0,1]){
        const edge=side?256:0, dir=side?-1:1;
        shape(side?'#ff4caa':'#23edff',edge,0,edge+dir*58,0,edge+dir*21,95,edge+dir*46,221,edge,177);
        shape(color,edge,0,edge+dir*44,0,edge,93);
      }
      shape(color,133,52,99,104,123,101,111,125,158,79,132,82,151,52);
      ctx.textAlign='center';ctx.fillStyle=color;ctx.font='bold 19px Arial';ctx.fillText('CC  /  001',128,222);
      break;
    default: rect(accent,0,35,256,12);
  }
  const shade=ctx.createLinearGradient(0,0,256,0);
  shade.addColorStop(0,'#0006'); shade.addColorStop(.45,'#ffffff10'); shade.addColorStop(1,'#0005');
  rect(shade,0,0,256,256);
  shape(accent,66,0,128,50,190,0);
  shape(ink,80,0,128,37,176,0);
  rect(ink,0,239,256,17); rect(accent,0,242,256,6);
  ctx.textAlign='center'; ctx.lineJoin='round'; ctx.strokeStyle=ink;
  ctx.font=number ? '900 130px Arial' : 'italic 900 48px Arial';
  ctx.lineWidth=number?15:9; ctx.fillStyle=style===5?accent:'#fff';
  if(style===15)ctx.fillStyle=color;
  const text=number || (style===15?'LIGHT':'WAS'), y=number?192:164;
  ctx.strokeText(text,128,y); ctx.fillText(text,128,y);
  return canvas;
}
function wearJersey(avatar,color,number) {
  if (!avatar || avatar.fabric===color) return;
  avatar.fabric=color;
  const material=avatar.body.material;
  material.map?.dispose();
  material.map=new THREE.CanvasTexture(jerseyCanvas(color,number));
  material.color.setHex(0xffffff);
  material.needsUpdate=true;
  for(const arm of [avatar.armL,avatar.armR]) {
    if (!arm.userData.sleeve) {
      const sleeve=new THREE.Mesh(new THREE.BoxGeometry(.33,.42,.33),new THREE.MeshLambertMaterial());
      sleeve.position.y=.31;
      arm.add(sleeve);
      arm.userData.sleeve=sleeve;
    }
    arm.userData.sleeve.material.color.set(color);
  }
}
