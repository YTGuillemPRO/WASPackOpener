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
  const text=number || 'WAS', y=number?192:164;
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
