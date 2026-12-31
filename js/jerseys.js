// The same fabric is used on shop mannequins and the 3D player meshes.
function jerseyCanvas(color, number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const style = kits.findIndex(k => k[1] === color);
  if(style===19){
    const image=new Image();
    image.onload=()=>ctx.drawImage(image,0,0,512,512,0,0,256,256);
    image.src='images/jackpot-atlas.webp';
    return canvas;
  }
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
    case 16: case 17:
      rect('#0b0b24',0,0,256,256);
      for(let j=0;j<6;j++)shape(j%2?color:'#6844ad',0,j*28,128,85+j*28,256,j*28,256,j*28+6,128,91+j*28,0,j*28+6);
      ctx.textAlign='center';ctx.fillStyle=color;ctx.font='bold 24px Arial';ctx.fillText(style===16?'♛ OWNER':'✦ MASTER',128,211);break;
    case 18:
      rect(color,0,0,256,256);
      for(const side of [0,1]){
        ctx.save();if(side){ctx.translate(256,0);ctx.scale(-1,1);}
        shape('#375977',0,0,65,0,128,45,128,77,20,30,40,90,0,75);
        shape('#214968',0,103,60,256,0,256);
        shape('#d1fb4a',0,92,48,236,0,118);
        shape('#d1fb4a',53,0,128,46,128,51,46,0);
        for(let i=0;i<6;i++)shape('#27384e',89,68+i*6,128,84+i*6,128,87+i*6);
        ctx.restore();
      }
      shape('#cfff54',28,54,66,54,52,78,48,66,54,60,35,60);
      shape('#cfff54',184,55,221,55,218,78,203,89,186,78);
      shape(color,188,59,217,59,214,76,203,84,190,76);
      ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='italic 900 19px Arial';ctx.fillText('S',203,76);
      ctx.font='italic 1000 53px Arial';ctx.fillStyle='#b8de50';ctx.fillText('SPYZO',128,158);
      ctx.fillStyle='#fff';ctx.fillText('SPYZO',128,155);
      if(number)ctx.fillText(number,128,220);
      return canvas;
    case 15:
      rect('#fff',0,0,256,256);
      for(const side of [0,1]){
        const edge=side?256:0, dir=side?-1:1;
        shape('#101cf2',edge,0,edge+dir*110,0,edge,66);
        shape('#ed1034',edge,0,edge+dir*49,0,edge+dir*34,8,edge,14);
        shape('#ef123e',edge,89,edge+dir*32,151,edge+dir*46,256,edge,256);
        shape('#101cf2',edge,102,edge+dir*26,155,edge+dir*39,256,edge,256);
      }
      ctx.fillStyle='#101cf2';ctx.beginPath();ctx.arc(128,-88,120,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(128,-103,120,0,Math.PI*2);ctx.fill();
      lightMark(ctx,128,126,181);
      if(number){ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='900 46px Arial';ctx.fillText(number,128,215);}
      return canvas;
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

  const text=number || (style===16?'GUILLEM':style===17?'ALBUM':'WAS'), y=number?192:164;
  ctx.strokeText(text,128,y); ctx.fillText(text,128,y);
  return canvas;
}
function wearJersey(avatar,color,number) {
  if (!avatar || avatar.fabric===color) return;
  avatar.fabric=color;
  const light=color===kits[15][1];
  if(avatar.legL){
    avatar.legL.material.color.set(light?'#101cf2':'#111633');
    for(const leg of [avatar.legL,avatar.legR]){
      if(light && !leg.userData.shorts){
        const shorts=new THREE.Mesh(new THREE.BoxGeometry(.53,.42,.56),new THREE.MeshLambertMaterial({color:0x101cf2}));
        shorts.position.y=.27;leg.add(shorts);leg.userData.shorts=shorts;
      }
      if(leg.userData.shorts)leg.userData.shorts.visible=light;
    }
  }
  const vegas=color===kits[19][1];
  const geometry=avatar.body.geometry;
  // BoxGeometry uses separate vertices per face: +Z front, -Z back.
  if(vegas && !geometry.userData.originalUV){
    const uv=geometry.attributes.uv;
    geometry.userData.originalUV=uv.clone();
    geometry.groups.forEach(({start,count},face)=>{
      const indices=geometry.index.array.subarray(start,start+count);
      for(const i of new Set(indices)){
        const u=uv.getX(i);
        uv.setX(i,face===5?.501+.498*u:face===4?.001+.498*u:.003+.026*u);
      }
    });
    uv.needsUpdate=true;
  }else if(!vegas && geometry.userData.originalUV){
    geometry.setAttribute('uv',geometry.userData.originalUV);
    delete geometry.userData.originalUV;
  }
  const material=avatar.body.material;
  material.map?.dispose();
  material.map=vegas ? new THREE.TextureLoader().load('images/jackpot-atlas.webp') : new THREE.CanvasTexture(jerseyCanvas(color,number));
  material.color.setHex(0xffffff);
  material.needsUpdate=true;
  for(const arm of [avatar.armL,avatar.armR]) {
    if (!arm.userData.sleeve) {
      const sleeve=new THREE.Mesh(new THREE.BoxGeometry(.33,.42,.33),new THREE.MeshLambertMaterial());
      sleeve.position.y=.31;
      arm.add(sleeve);
      arm.userData.sleeve=sleeve;
    }
    const sleeve=arm.userData.sleeve;
    sleeve.material.map?.dispose();
    sleeve.material.map=vegas ? new THREE.TextureLoader().load('images/jackpot-sleeve.webp') : null;
    sleeve.material.needsUpdate=true;
    sleeve.material.color.set(vegas?'#ffffff':light?'#101cf2':color);
    if((light || color===kits[18][1]) && !sleeve.userData.trim){
      const trim=new THREE.Mesh(new THREE.BoxGeometry(.34,.046,.34),new THREE.MeshLambertMaterial({color:0xed1034}));
      trim.position.y=-.15;sleeve.add(trim);sleeve.userData.trim=trim;
    }
    if(sleeve.userData.trim){
      sleeve.userData.trim.visible=light || color===kits[18][1];
      sleeve.userData.trim.material.color.set(light?'#ed1034':'#d1fb4a');
    }
  }
}

// Shared hand-drawn slanted lettering and lightning underline for both fabrics.
function lightMark(ctx,x,y,width){
  const letters=[[[12, 0], [25, 0], [16, 35], [29, 35], [26, 46], [0, 46]], [[45, 0], [58, 0], [46, 46], [33, 46]], [[68, 0], [106, 0], [103, 11], [76, 11], [69, 35], [85, 35], [87, 29], [77, 29], [80, 19], [102, 19], [95, 46], [52, 46], [62, 7]], [[112, 0], [125, 0], [121, 17], [135, 17], [139, 0], [152, 0], [140, 46], [127, 46], [132, 28], [118, 28], [113, 46], [100, 46]], [[157, 0], [200, 0], [197, 11], [182, 11], [173, 46], [160, 46], [169, 11], [154, 11]], [[5, 51], [99, 51], [88, 67], [126, 47], [112, 57], [193, 51], [108, 63], [68, 79], [83, 58]]];
  ctx.save();ctx.translate(x-width/2,y-width*.195);ctx.scale(width/200,width/200);
  for(const [i,points] of letters.entries()){
    for(const [dx,dy,ink] of [[2,3,'#ed1034'],[0,0,i===5?'#ef123e':'#1236ed']]){
      ctx.fillStyle=ink;ctx.beginPath();
      for(const [u,v] of points)ctx.lineTo(u+dx,v+dy);
      ctx.closePath();ctx.fill();
    }
  }
  ctx.restore();
}
function bucketFabric(brim){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle=brim?'#101cf2':'#fff';ctx.fillRect(0,0,1024,128);
  if(brim){
    ctx.strokeStyle='#6985ff';ctx.lineWidth=1.4;
    for(let row=0;row<6;row++)for(let x=-32;x<1056;x+=64){
      for(let r=5;r<=30;r+=5){ctx.beginPath();ctx.arc(x+(row%2)*32,row*26,r,Math.PI,Math.PI*2);ctx.stroke();}
    }
  }else{
    ctx.fillStyle='#ef123e';ctx.fillRect(0,0,1024,9);
    lightMark(ctx,512,70,215);lightMark(ctx,0,70,215);lightMark(ctx,1024,70,215);
  }
  return new THREE.CanvasTexture(canvas);
}
