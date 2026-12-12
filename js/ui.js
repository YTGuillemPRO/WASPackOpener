function cardHTML(p,big){
  const t=tier(p);
  const isHuge = p.rating >= 1000;
  // Formatear OVR (ej: 17500 -> 17.5K)
  const displayOvr = isHuge ? (p.rating/1000).toFixed(1).replace('.0','') + 'K' : p.rating;
  
  // Si tiene imagen la usa, si no, deja un espacio transparente
  const imgHTML = p.image ? `<img src="${p.image}" class="wc-img" alt="${p.name}" onerror="this.style.display='none'">` : '';

  return `
  <div class="was-card ${t} ${isHuge?'huge':''}">
    <div class="wc-top">
      <div class="wc-ovr">${displayOvr}</div>
      <div class="wc-gem">💎</div>
    </div>
    
    <div class="wc-image-container">
      ${imgHTML}
      <div class="wc-icon">◈</div>
    </div>
    
    <div class="wc-name">${esc(p.name)}</div>
    
    <div class="wc-stats">
      <div class="wc-stat"><span>${p.pac}</span> FIN</div>
      <div class="wc-stat"><span>${p.pas}</span> PAS</div>
      <div class="wc-stat"><span>${p.sho}</span> SHO</div>
      <div class="wc-stat"><span>${p.def}</span> DEF</div>
    </div>
  </div>`;
}
