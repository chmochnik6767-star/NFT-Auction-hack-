/* Оригинальная векторная обложка */
const Cover = { logo(){
  return `<svg viewBox="0 0 400 250" role="img" aria-label="VANCOUVER BID GAME">
  <defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff2b0"/><stop offset="1" stop-color="#f0a21f"/></linearGradient></defs>
  <g stroke="#06101f" stroke-width="3" stroke-linejoin="round"><path d="M150 30H250L282 66L200 148L118 66Z" fill="#2ea6ff"/><path d="M118 66H282L200 148Z" fill="#1479d6"/><path d="M168 66H232L200 148Z" fill="#7bd4ff"/><path d="M150 30L168 66L200 30L232 66L250 30Z" fill="#c4efff"/></g>
  <g text-anchor="middle" font-family="'Arial Black',Impact,Roboto,sans-serif" font-weight="900" paint-order="stroke" stroke="#06101f" stroke-width="7">
  <text x="200" y="195" font-size="50" fill="url(#lg)" textLength="370" lengthAdjust="spacingAndGlyphs">VANCOUVER</text>
  <text x="200" y="238" font-size="36" fill="#fff" textLength="240" lengthAdjust="spacingAndGlyphs">BID GAME</text></g></svg>`;
}, svg(){
  const peaks='M0 250 L90 150 L150 200 L250 105 L340 195 L420 140 L520 215 L610 120 L720 210 L800 160 L800 330 L0 330Z';
  let city=''; const hs=[70,120,90,160,100,135,80,175,110,95,140,75,120,60];
  hs.forEach((h,i)=>{const x=i*58; city+=`<rect x="${x}" y="${330-h}" width="46" height="${h}" fill="#0c1730"/>`;
    for(let y=330-h+10;y<318;y+=18) for(let k=0;k<3;k++) if((i*7+y+k*5)%4) city+=`<rect x="${x+7+k*13}" y="${y}" width="6" height="8" fill="#ffd36b" opacity="${0.35+((i+k+y)%3)*0.2}"/>`;});
  return `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid meet" role="img" aria-label="VANCOUVER BID GAME">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#07112b"/><stop offset="1" stop-color="#2b5f8f"/></linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff2b0"/><stop offset="1" stop-color="#f0a21f"/></linearGradient>
  <radialGradient id="beam"><stop stop-color="#fff6c8" stop-opacity=".95"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient></defs>
  <rect width="800" height="600" fill="url(#sky)"/><circle cx="765" cy="38" r="20" fill="#eaf4ff"/>
  <path d="${peaks}" fill="#183a60"/>${city}<rect y="330" width="800" height="270" fill="#0a0f1c"/>
  <rect x="205" y="335" width="390" height="215" rx="8" fill="#2a3144"/><rect x="230" y="355" width="340" height="180" fill="#05070c"/>
  <rect x="230" y="355" width="340" height="52" fill="#454f6b"/><path d="M230 372H570M230 390H570" stroke="#0008" stroke-width="2"/>
  <path d="M40 600 L330 420 L470 530 Z" fill="#fff3b0" opacity=".18"/><ellipse cx="400" cy="475" rx="130" ry="80" fill="url(#beam)" opacity=".55"/>
  <g font-size="52" text-anchor="middle"><text x="320" y="515">🎁</text><text x="400" y="495" font-size="66">💎</text><text x="480" y="515">🧸</text><text x="70" y="580">🔦</text></g>
  <g text-anchor="middle" font-family="'Arial Black',Impact,Roboto,sans-serif" font-weight="900">
  <text x="400" y="105" font-size="78" fill="url(#gold)" stroke="#2a1600" stroke-width="8" paint-order="stroke" textLength="640" lengthAdjust="spacingAndGlyphs">VANCOUVER</text>
  <text x="400" y="185" font-size="68" fill="#fff" stroke="#07112b" stroke-width="8" paint-order="stroke" textLength="470" lengthAdjust="spacingAndGlyphs">BID GAME</text></g></svg>`;
}};
