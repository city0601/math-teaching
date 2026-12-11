// 黑板上的圖解小工具：每個函式回傳 SVG / HTML 字串
const V = (() => {
  const Y='#ffd76b', B='#8fd3ff', R='#ff9d8a', G='#a6f0b8', W='#f5f7f2', P='#d4b8ff';
  const svg = (w,h,inner,extra='') => `<svg viewBox="0 0 ${w} ${h}" width="${w}" style="max-width:100%;height:auto" ${extra}>${inner}</svg>`;
  const T = (x,y,t,o={}) => `<text x="${x}" y="${y}" fill="${o.c||W}" font-size="${o.fs||22}" font-weight="${o.fw||700}" text-anchor="${o.a||'middle'}" font-family="'Courier New',monospace,'Noto Sans TC'" ${o.cls?`class="${o.cls}"`:''}>${t}</text>`;
  const L = (x1,y1,x2,y2,c=W,w=3,dash='') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${dash?`stroke-dasharray="${dash}"`:''}/>`;

  // 一排排的東西（emoji），可分組、可劃掉
  function objs(n, e='🍎', o={}){
    const per = o.per || 10, cross = o.cross || 0, hl = o.hl || 0, groups = o.groups || 0;
    let h = '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:520px">';
    if (groups){ // groups 組，每組 n 個
      for (let g=0; g<groups; g++){
        h += `<div style="border:2px dashed ${g < (o.hlg||0) ? Y : 'rgba(255,255,255,.5)'};border-radius:14px;padding:6px;display:flex;flex-wrap:wrap;gap:4px;max-width:${Math.min(n,5)*36+16}px">`;
        for (let i=0;i<n;i++) h += `<span style="font-size:26px">${e}</span>`;
        h += '</div>';
      }
      return h + '</div>';
    }
    for (let i=0;i<n;i++){
      const crossed = i >= n - cross;
      const lit = i < hl;
      h += `<span style="font-size:28px;position:relative;${crossed?'opacity:.35':''};${lit?'filter:drop-shadow(0 0 6px #ffd76b)':''}">${e}${crossed?'<b style="position:absolute;left:4px;top:-4px;color:#ff9d8a;font-size:30px">╳</b>':''}${o.num&&i<hl?`<sub style="position:absolute;left:10px;top:30px;font-size:14px;color:${Y}">${i+1}</sub>`:''}</span>`;
      if ((i+1)%per===0 && i<n-1) h += '<div style="flex-basis:100%;height:0"></div>';
    }
    return h + '</div>';
  }

  // 十格板：a 個黃色 + b 個藍色，劃掉 cross 個（從尾巴）
  function tenframe(a, b=0, cross=0, frames){
    frames = frames || Math.max(1, Math.ceil((a+b)/10));
    let s = '';
    for (let f=0; f<frames; f++){
      for (let i=0;i<10;i++){
        const k = f*10+i, x = 10+f*250+(i%5)*46, y = 10+Math.floor(i/5)*46;
        s += `<rect x="${x}" y="${y}" width="44" height="44" fill="none" stroke="${W}" stroke-width="2"/>`;
        if (k < a+b){
          const c = k < a ? Y : B, crossed = k >= a+b-cross;
          s += `<circle cx="${x+22}" cy="${y+22}" r="15" fill="${c}" opacity="${crossed?.3:1}"/>`;
          if (crossed) s += L(x+8,y+8,x+36,y+36,R,4)+L(x+36,y+8,x+8,y+36,R,4);
        }
      }
    }
    return svg(frames*250, 112, s);
  }

  // 百十個 積木
  function blocks(h, t, o, lab=true){
    let s = '', x = 10;
    for (let i=0;i<h;i++){ s += `<rect x="${x}" y="10" width="80" height="80" fill="${R}" stroke="#333" stroke-width="1"/>`;
      for (let k=1;k<10;k++) s += L(x+k*8,10,x+k*8,90,'#00000040',1)+L(x,10+k*8,x+80,10+k*8,'#00000040',1); x += 88; }
    if (h) x += 10;
    for (let i=0;i<t;i++){ s += `<rect x="${x}" y="10" width="9" height="80" fill="${B}" stroke="#333" stroke-width="1"/>`; for(let k=1;k<10;k++) s+=L(x,10+k*8,x+9,10+k*8,'#00000040',1); x += 13; }
    if (t) x += 10;
    for (let i=0;i<o;i++){ s += `<rect x="${x+(i%2)*12}" y="${82-Math.floor(i/2)*12}" width="9" height="9" fill="${Y}" stroke="#333" stroke-width="1"/>`; }
    x += 30;
    if (lab) s += T(50,112,h?`${h} 個百`:'',{fs:15}) ;
    return svg(Math.max(x,200), 120, s);
  }

  // 位值表
  function placeTable(n, names=['百位','十位','個位'], hl=-1){
    const d = String(n).padStart(names.length,' ').split('');
    let s = '';
    names.forEach((nm,i) => {
      const x = 10+i*90;
      s += `<rect x="${x}" y="10" width="86" height="36" fill="none" stroke="${W}" stroke-width="2"/>`+T(x+43,35,nm,{fs:16});
      s += `<rect x="${x}" y="46" width="86" height="56" fill="${i===hl?'#ffd76b33':'none'}" stroke="${W}" stroke-width="2"/>`+T(x+43,86,d[i].trim()||'',{fs:34,c:i===hl?Y:W});
    });
    return svg(20+names.length*90, 112, s);
  }

  // 數線
  function numline(min, max, o={}){
    const w = 560, step = (w-60)/(max-min), X = v => 30+(v-min)*step;
    let s = L(20,60,w-10,60,W,3);
    const every = o.every || (max-min > 20 ? 5 : 1);
    for (let v=min; v<=max; v++){
      const big = v % every === 0;
      s += L(X(v),52,X(v),big?72:66,W,2);
      if (big || (o.label||[]).includes(v)) s += T(X(v),95,v,{fs:16});
    }
    (o.jumps||[]).forEach(([a,b],i) => {
      const mid = (X(a)+X(b))/2, hgt = 18 + Math.min(Math.abs(X(b)-X(a))/4, 30);
      s += `<path d="M${X(a)} 52 Q${mid} ${52-hgt*2} ${X(b)} 52" fill="none" stroke="${o.jc||Y}" stroke-width="3" marker-end="url(#ah)"/>`;
      if (o.jl) s += T(mid, 44-hgt, o.jl[i]||'',{fs:15,c:o.jc||Y});
    });
    (o.dots||[]).forEach(([v,c,lab]) => { s += `<circle cx="${X(v)}" cy="60" r="8" fill="${c||R}"/>` + (lab?T(X(v),30,lab,{fs:15,c:c||R}):''); });
    const defs = `<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="${o.jc||Y}"/></marker></defs>`;
    return svg(w, 110, defs+s);
  }

  // 排列（乘法）
  function array(r, c, o={}){
    const sz = Math.min(36, 420/Math.max(c,1), 220/Math.max(r,1));
    let s = '';
    for (let i=0;i<r;i++) for (let j=0;j<c;j++){
      const lit = i < (o.rows ?? r);
      s += `<circle cx="${20+j*sz+sz/2}" cy="${10+i*sz+sz/2}" r="${sz*0.38}" fill="${lit ? (o.colors ? o.colors[i%o.colors.length] : Y) : '#ffffff33'}"/>`;
    }
    if (o.brace){ s += T(20+c*sz+30, 10+r*sz/2+6, `${r} 排`,{fs:16,c:B}) + T(20+c*sz/2, 10+r*sz+24, `每排 ${c} 個`,{fs:16,c:B}); }
    return svg(c*sz+90, r*sz+(o.brace?40:20), s);
  }

  // 直式：加、減（支援小數，用字串對齊）
  function colArith(op, a, b){
    // 回傳 frames：[{v, s}]
    const dec = Math.max(decLen(a), decLen(b));
    const A = toDig(a, dec), Bv = toDig(b, dec);
    const n = Math.max(A.length, Bv.length) + 1;
    const pa = A.padStart(n,' '), pb = Bv.padStart(n,' ');
    const cw = 34, x0 = 60, colX = i => x0 + i*cw;
    const pt = dec ? (n - dec) : -1; // 小數點在第 pt 欄之前
    const items = [];
    const base = () => {
      let s = '';
      for (let i=0;i<n;i++){ if (pa[i].trim()) s += T(colX(i), 70, pa[i], {fs:30}); if (pb[i].trim()) s += T(colX(i), 112, pb[i], {fs:30}); }
      s += T(colX(0)-26, 112, op==='+'?'+':'−', {fs:30});
      s += L(colX(0)-40, 126, colX(n-1)+20, 126, W, 3);
      if (pt>0){ [70,112,162].forEach(y => s += T(colX(pt)-cw/2, y, '.', {fs:30})); }
      return s;
    };
    const frames = [];
    const snap = (say) => frames.push({ v: svg(colX(n-1)+60, 180, base() + items.join('')), s: say });
    snap(`把數字${dec?'的小數點':''}對齊，從最右邊的位數開始算。`);
    const placeName = i => { const k = n-1-i - dec; return k>=0 ? ['個','十','百','千','萬'][k]+'位' : ['十分位','百分位','千分位'][-k-1]; };
    if (op === '+'){
      let carry = 0;
      for (let i=n-1;i>=0;i--){
        const da = +(pa[i].trim()||0), db = +(pb[i].trim()||0);
        if (i===0 && !carry) break;
        const sum = da + db + carry;
        items.forEach((x,k)=> items[k]=x.replace(Y,W));
        items.push(T(colX(i), 162, sum%10, {fs:30, c:Y}));
        let say = `${placeName(i)}：${da} + ${db}${carry?' + 進位的 1':''} = ${sum}`;
        if (sum >= 10 && i>0){ items.push(T(colX(i-1)+12, 40, '1', {fs:18, c:R})); say += `，寫 ${sum%10}，向前一位進 1。`; }
        else say += `，寫 ${sum%10}。`;
        carry = sum >= 10 ? 1 : 0;
        snap(say);
      }
    } else {
      const top = pa.split('').map(c => +(c.trim()||0));
      for (let i=n-1;i>=1;i--){
        let da = top[i], db = +(pb[i].trim()||0);
        if (!pa[i].trim() && !pb[i].trim()) continue;
        let say = '';
        if (da < db){
          let j = i-1; while (top[j] === 0) j--;
          for (let k=j;k<i;k++){
            top[k] = k===j ? top[k]-1 : 9;
            items.push(L(colX(k)-10, 72, colX(k)+10, 52, R, 2));
            items.push(T(colX(k)+14, 42, top[k], {fs:18, c:R}));
          }
          top[i] += 10; da = top[i];
          items.push(T(colX(i)+16, 42, da, {fs:18, c:R}));
          say = `${placeName(i)} ${da-10} 不夠減 ${db}，向前一位借 1 當 10，變成 ${da}。`;
        }
        items.push(T(colX(i), 162, da-db, {fs:30, c:Y}));
        say += `${placeName(i)}：${da} − ${db} = ${da-db}。`;
        snap(say);
      }
    }
    return frames;
    function decLen(x){ const s = String(x); return s.includes('.') ? s.split('.')[1].length : 0; }
    function toDig(x, d){ return d ? Number(x).toFixed(d).replace('.','') : String(x); }
  }

  // 除法直式（整數）
  function longDiv(a, b){
    const D = String(a).split('').map(Number), n = D.length;
    const cw = 34, x0 = 90 + String(b).length*14, colX = i => x0 + i*cw, rowY = r => 40 + r*42;
    const items = [];
    let rows = 2;
    const base = () => {
      let s = T(x0-40 - (String(b).length-1)*10, rowY(1), b, {fs:30});
      s += `<path d="M${x0-24} ${rowY(1)+12} Q${x0-12} ${rowY(1)-12} ${x0-22} ${rowY(1)-34} L${colX(n-1)+22} ${rowY(1)-34}" fill="none" stroke="${W}" stroke-width="3"/>`;
      D.forEach((d,i) => s += T(colX(i), rowY(1), d, {fs:30}));
      return s;
    };
    const frames = [], snap = say => { items.forEach((x,k)=>items[k]=x.replace(/fill="#ffd76b"|fill="#8fd3ff"/,`fill="${W}"`)); return say; };
    const push = (say) => frames.push({ v: svg(colX(n-1)+70, rowY(rows)+20, base() + items.join('')), s: say });
    // 先清掉上一張的顏色要在加新東西之前
    const fresh = () => items.forEach((x,k)=> items[k] = x.replace(/fill="(#ffd76b|#8fd3ff|#ff9d8a)"/,`fill="${W}"`));
    push(`算算看：${a} ÷ ${b}。先看被除數最前面的位數夠不夠除。`);
    let cur = 0, started = false, q = '';
    for (let i=0;i<n;i++){
      cur = cur*10 + D[i];
      if (!started && cur < b && i < n-1){ continue; }
      const qd = Math.floor(cur / b), prod = qd*b, rem = cur - prod;
      fresh();
      items.push(T(colX(i), rowY(0), qd, {fs:30, c:R}));
      q += qd;
      if (!started){ push(`估商：${cur} 裡面有幾個 ${b}？${b} × ${qd} = ${prod}${qd*b+b<=cur?'':`，${b} × ${qd+1} = ${b*(qd+1)} 太大`}，所以商寫 ${qd}，寫在 ${['個','十','百','千','萬'][n-1-i]}位上面。`); }
      else if (qd === 0){ push(`${cur} 比 ${b} 小，不夠除，商寫 0。`); }
      else push(`估商：${cur} 裡面有幾個 ${b}？商寫 ${qd}。`);
      started = true;
      if (qd > 0){
        fresh(); rows++;
        String(prod).split('').reverse().forEach((d,k) => items.push(T(colX(i-k), rowY(rows-1), d, {fs:30, c:B})));
        push(`乘：${b} × ${qd} = ${prod}，寫在下面對齊。`);
        fresh(); rows++;
        const w0 = String(prod).length;
        items.push(L(colX(i-w0+1)-18, rowY(rows-2)+12, colX(i)+18, rowY(rows-2)+12, W, 3));
        String(rem).split('').reverse().forEach((d,k) => items.push(T(colX(i-k), rowY(rows-1), d, {fs:30, c:Y})));
        push(`減：${cur} − ${prod} = ${rem}。${rem < b ? `${rem} 比 ${b} 小，對了。` : ''}`);
      }
      if (i < n-1){
        fresh();
        if (qd === 0 && rows === 2){ rows++; }
        const nxt = rem*10 + D[i+1];
        if (qd > 0 || rows===2){
          items.push(T(colX(i+1), rowY(rows-1), D[i+1], {fs:30, c:Y}));
        } else {
          items.push(T(colX(i+1), rowY(rows-1), D[i+1], {fs:30, c:Y}));
        }
        push(`把下一位的 ${D[i+1]} 拿下來，變成 ${nxt}。`);
      }
      cur = rem;
    }
    const Q = Math.floor(a/b), Rm = a % b;
    frames.push({ v: frames[frames.length-1].v, s: `答案：${a} ÷ ${b} = ${Q}${Rm?` … ${Rm}`:''}。${Rm?`商是 ${Q}，餘數是 ${Rm}。`:'剛好整除。'}` });
    return frames;
  }

  // 分數條：n/d，可指定顏色
  function fracBar(n, d, o={}){
    const w = o.w || 420, h = 46, cw = w/d;
    let s = '';
    for (let i=0;i<d;i++) s += `<rect x="${10+i*cw}" y="10" width="${cw}" height="${h}" fill="${i<n?(o.c||Y):'none'}" fill-opacity="${i<n?.9:0}" stroke="${W}" stroke-width="2"/>`;
    if (o.label !== false) s += T(w+40, 42, o.label || `${n}/${d}`, {fs:22, c:o.c||Y});
    return svg(w+80, h+20, s);
  }
  // 圓形分數
  function fracPie(n, d, o={}){
    const r = o.r || 70, cx = r+10, cy = r+10;
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${W}" stroke-width="3"/>`;
    for (let i=0;i<d;i++){
      const a0 = -Math.PI/2 + i*2*Math.PI/d, a1 = a0 + 2*Math.PI/d;
      const p = (a) => `${cx + r*Math.cos(a)} ${cy + r*Math.sin(a)}`;
      if (i < n) s += `<path d="M${cx} ${cy} L${p(a0)} A${r} ${r} 0 ${d===1?1:0} 1 ${p(a1)} Z" fill="${o.c||Y}" opacity=".85"/>`;
      s += L(cx, cy, cx + r*Math.cos(a0), cy + r*Math.sin(a0), W, 2);
    }
    if (d===1 && n===1) s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.c||Y}" opacity=".85"/>`;
    return svg(2*r+20, 2*r+20, s);
  }

  // 時鐘
  function clock(h, m, o={}){
    const cx = 110, cy = 110, r = 95;
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff10" stroke="${W}" stroke-width="5"/>`;
    for (let i=0;i<60;i++){ const a = i*Math.PI/30, big = i%5===0;
      s += L(cx+(r-(big?14:7))*Math.sin(a), cy-(r-(big?14:7))*Math.cos(a), cx+(r-3)*Math.sin(a), cy-(r-3)*Math.cos(a), W, big?3:1); }
    for (let i=1;i<=12;i++){ const a = i*Math.PI/6; s += T(cx+(r-30)*Math.sin(a), cy-(r-30)*Math.cos(a)+7, i, {fs:20}); }
    if (o.arc){ const [m0,m1] = o.arc; const a0 = m0*Math.PI/30, a1 = m1*Math.PI/30, rr = r-48;
      s += `<path d="M${cx} ${cy} L${cx+rr*Math.sin(a0)} ${cy-rr*Math.cos(a0)} A${rr} ${rr} 0 ${(m1-m0)>30?1:0} 1 ${cx+rr*Math.sin(a1)} ${cy-rr*Math.cos(a1)} Z" fill="${B}" opacity=".35"/>`; }
    const ha = ((h%12) + m/60) * Math.PI/6, ma = m*Math.PI/30;
    s += L(cx, cy, cx+52*Math.sin(ha), cy-52*Math.cos(ha), o.hc||R, 7);
    s += L(cx, cy, cx+78*Math.sin(ma), cy-78*Math.cos(ma), o.mc||Y, 4);
    s += `<circle cx="${cx}" cy="${cy}" r="6" fill="${W}"/>`;
    return svg(220, 220, s);
  }

  // 尺
  function ruler(from, to, o={}){
    const max = o.max || Math.max(12, Math.ceil(to)+1), u = Math.min(40, 520/max);
    let s = `<rect x="10" y="70" width="${max*u+20}" height="46" fill="#f3d58b" rx="4"/>`;
    for (let i=0;i<=max*10;i++){ const x = 20 + i*u/10, big = i%10===0, mid = i%5===0;
      s += L(x, 70, x, 70+(big?20:mid?14:8), '#3b2a1e', big?2:1); if (big) s += T(x, 110, i/10, {fs:13, c:'#3b2a1e'}); }
    s += `<rect x="${20+from*u}" y="40" width="${(to-from)*u}" height="20" rx="5" fill="${o.c||B}"/>`;
    s += L(20+from*u, 36, 20+from*u, 70, R, 2, '4 3') + L(20+to*u, 36, 20+to*u, 70, R, 2, '4 3');
    if (o.label) s += T(20+(from+to)/2*u, 30, o.label, {fs:16, c:Y});
    return svg(max*u+40, 120, s);
  }

  // 秤（圓盤）
  function scale(value, max, o={}){
    const cx = 120, cy = 120, r = 100, step = o.step || max/10;
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff10" stroke="${W}" stroke-width="4"/>`;
    const minor = o.minor || step/5;
    for (let v=0; v<max; v+=minor){ const a = v/max*2*Math.PI, big = Math.abs(v/step - Math.round(v/step))<1e-6;
      s += L(cx+(r-(big?16:8))*Math.sin(a), cy-(r-(big?16:8))*Math.cos(a), cx+(r-2)*Math.sin(a), cy-(r-2)*Math.cos(a), W, big?3:1);
      if (big) s += T(cx+(r-32)*Math.sin(a), cy-(r-32)*Math.cos(a)+6, o.fmt ? o.fmt(v) : v, {fs:13}); }
    const a = value/max*2*Math.PI;
    s += L(cx, cy, cx+(r-20)*Math.sin(a), cy-(r-20)*Math.cos(a), R, 4) + `<circle cx="${cx}" cy="${cy}" r="7" fill="${R}"/>`;
    return svg(240, 240, s);
  }

  // 角
  function angle(deg, o={}){
    const cx = 60, cy = 170, len = 150, a = deg*Math.PI/180;
    let s = L(cx, cy, cx+len, cy, W, 4) + L(cx, cy, cx+len*Math.cos(a), cy-len*Math.sin(a), W, 4);
    if (Math.abs(deg-90) < .5) s += `<path d="M${cx+22} ${cy} L${cx+22} ${cy-22} L${cx} ${cy-22}" fill="none" stroke="${Y}" stroke-width="3"/>`;
    else s += `<path d="M${cx+36} ${cy} A36 36 0 ${deg>180?1:0} 0 ${cx+36*Math.cos(a)} ${cy-36*Math.sin(a)}" fill="none" stroke="${Y}" stroke-width="3"/>`;
    if (o.label !== false) s += T(cx+70*Math.cos(a/2), cy-70*Math.sin(a/2)+8, o.label || `${deg}°`, {fs:18, c:Y});
    return svg(240, 190, s);
  }

  // 多邊形（點座標），標註邊長
  function poly(pts, o={}){
    const sc = o.sc || 1;
    const P = pts.map(([x,y]) => [20+x*sc, 20+y*sc]);
    let s = `<polygon points="${P.map(p=>p.join(',')).join(' ')}" fill="${o.fill||'#8fd3ff33'}" stroke="${o.c||W}" stroke-width="3"/>`;
    (o.labels||[]).forEach(([i,t,c]) => { const a = P[i], b = P[(i+1)%P.length]; s += T((a[0]+b[0])/2 + (o.off||0), (a[1]+b[1])/2 - 8, t, {fs:16, c:c||Y}); });
    (o.extra||[]).forEach(e => s += e(P));
    const W2 = Math.max(...P.map(p=>p[0]))+40, H2 = Math.max(...P.map(p=>p[1]))+30;
    return svg(W2, H2, s);
  }

  // 方格（面積）
  function grid(cols, rows, cells, o={}){
    const u = o.u || 30;
    let s = '';
    for (let i=0;i<rows;i++) for (let j=0;j<cols;j++){
      const on = cells(j,i);
      s += `<rect x="${10+j*u}" y="${10+i*u}" width="${u}" height="${u}" fill="${on===true?Y:on||'none'}" fill-opacity="${on?.85:0}" stroke="#ffffff66" stroke-width="1"/>`;
    }
    return svg(cols*u+20, rows*u+20, s);
  }

  // 長條圖 / 折線圖
  function chart(labels, vals, o={}){
    const w = 460, h = 220, max = o.max || Math.ceil(Math.max(...vals)*1.15/ (o.tick||1))*(o.tick||1), bw = (w-60)/labels.length;
    let s = L(50, 10, 50, h-30, W, 2) + L(50, h-30, w, h-30, W, 2);
    const tick = o.tick || Math.ceil(max/5);
    for (let v=0; v<=max; v+=tick){ const y = h-30 - v/max*(h-50); s += L(46, y, w, y, '#ffffff22', 1) + T(36, y+5, v, {fs:12, a:'end'}); }
    const pts = [];
    labels.forEach((lb,i) => {
      const x = 50 + i*bw + bw/2, y = h-30 - vals[i]/max*(h-50), lit = o.hl === i;
      if (o.line) pts.push([x,y]);
      else s += `<rect x="${x-bw*0.3}" y="${y}" width="${bw*0.6}" height="${h-30-y}" fill="${lit?R:B}"/>`;
      s += T(x, h-10, lb, {fs:13});
      if (o.showVal || lit) s += T(x, y-8, vals[i], {fs:14, c:lit?R:Y});
    });
    if (o.line){ s += `<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${Y}" stroke-width="3"/>`;
      pts.forEach((p,i)=> s += `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${o.hl===i?R:Y}"/>`); }
    if (o.unit) s += T(56, 14, o.unit, {fs:12, a:'start'});
    return svg(w+10, h, s);
  }

  // 長度條（比長短 / 容量）
  function bars(list, o={}){ // list: [[len, label, color, offset]]
    const u = o.u || 30; let s = '';
    list.forEach(([len, lab, c, off=0], i) => {
      if (o.vertical){ const x = 30+i*90, base = 230; s += `<rect x="${x}" y="${base-len*u}" width="50" height="${len*u}" fill="${c||B}" rx="4"/>` + T(x+25, base+22, lab, {fs:15}); }
      else { const y = 16+i*54; s += T(36, y+26, lab, {fs:15}) + `<rect x="${70+off*u}" y="${y}" width="${len*u}" height="34" fill="${c||B}" rx="6"/>`; }
    });
    if (o.vertical) return svg(list.length*90+40, 260, L(20,230,list.length*90+30,230,W,2)+s);
    if (o.align) s += L(70, 6, 70, list.length*54+10, R, 2, '6 4');
    return svg(80 + Math.max(...list.map(x=>(x[0]+(x[3]||0))))*u + 20, list.length*54+16, s);
  }

  // 表格
  function table(rows, hl=[]){
    let h = '<table style="border-collapse:collapse;font-size:18px;margin:auto">';
    rows.forEach((r,i) => { h += '<tr>' + r.map((c,j) => `<td style="border:2px solid #f5f7f2aa;padding:6px 12px;text-align:center;${i===0?'color:#ffd76b;font-weight:700':''};${hl.some(([a,b])=>a===i&&b===j)?'background:#ff9d8a55':''}">${c}</td>`).join('') + '</tr>'; });
    return h + '</table>';
  }

  // 錢幣
  function coins(h, t, o){
    let s = '';
    const pile = (n, lab, c, r) => { let x = ''; for(let i=0;i<n;i++) x += `<span style="display:inline-flex;align-items:center;justify-content:center;width:${r}px;height:${r}px;border-radius:50%;background:${c};color:#23312b;font-weight:800;font-size:${r/2.6}px;margin:2px;border:2px solid #23312b">${lab}</span>`; return x; };
    s += pile(h, '100', '#e8e2c9', 54) + pile(t, '10', '#f2c46d', 44) + pile(o, '1', '#d9a46a', 34);
    return `<div style="max-width:520px;text-align:center">${s}</div>`;
  }

  // 大小圈（文氏圖）
  function venn(lab1, lab2, o={}){
    let s = `<circle cx="170" cy="120" r="${o.r1||90}" fill="${R}" fill-opacity=".2" stroke="${R}" stroke-width="3"/>`;
    s += `<circle cx="${o.inside?170:270}" cy="${o.inside?140:120}" r="${o.r2||(o.inside?50:90)}" fill="${B}" fill-opacity=".2" stroke="${B}" stroke-width="3"/>`;
    s += T(o.inside?170:120, o.inside?60:60, lab1, {fs:16, c:R}) + T(o.inside?170:320, o.inside?150:60, lab2, {fs:16, c:B});
    (o.texts||[]).forEach(([x,y,t,c]) => s += T(x,y,t,{fs:16,c:c||Y}));
    return svg(440, 240, s);
  }


  // 坐標平面（國中用）：函數圖形、線段、多邊形、圓、可拖曳的點
  // o: {min,max,ymin,ymax,u,axes,grid,lab,snap,fns:[{f,c,w,dash,from,to}],segs:[[x1,y1,x2,y2,c,w,dash]],polys:[{pts,c,fill}],circles:[{x,y,r,c,fill}],texts:[[x,y,t,c,fs]],pts:[{x,y,c,t,drag,r,tx,ty}],rays}
  function plane(o={}){
    const mn = o.min ?? -6, mx = o.max ?? 6, ymn = o.ymin ?? mn, ymx = o.ymax ?? mx;
    const u = o.u || Math.min(40, 440/(mx-mn), 400/(ymx-ymn)), pad = 26;
    const w = (mx-mn)*u + pad*2, h = (ymx-ymn)*u + pad*2;
    const X = x => +(pad + (x-mn)*u).toFixed(1), Yp = y => +(pad + (ymx-y)*u).toFixed(1);
    let s = '';
    if (o.grid !== false){ const st = (mx-mn) > 30 ? 5 : 1;
      for (let x=Math.ceil(mn/st)*st; x<=mx; x+=st) s += L(X(x),Yp(ymn),X(x),Yp(ymx),'rgba(255,255,255,.12)',1);
      for (let y=Math.ceil(ymn/st)*st; y<=ymx; y+=st) s += L(X(mn),Yp(y),X(mx),Yp(y),'rgba(255,255,255,.12)',1); }
    if (o.axes !== false){
      if (ymn<=0 && ymx>=0) s += L(X(mn)-8,Yp(0),X(mx)+10,Yp(0),W,2.5) + `<path d="M${X(mx)+14} ${Yp(0)} l-10 -5 v10z" fill="${W}"/>` + T(X(mx)+8,Yp(0)+22,'x',{fs:16,c:W});
      if (mn<=0 && mx>=0) s += L(X(0),Yp(ymn)+8,X(0),Yp(ymx)-10,W,2.5) + `<path d="M${X(0)} ${Yp(ymx)-14} l-5 10 h10z" fill="${W}"/>` + T(X(0)+14,Yp(ymx)-2,'y',{fs:16,c:W});
      const lab = o.lab || ((mx-mn) > 16 ? 5 : 2);
      for (let x=Math.ceil(mn/lab)*lab; x<=mx; x+=lab) if (x) s += T(X(x),Yp(Math.max(ymn,Math.min(ymx,0)))+18,String(x).replace('-','−'),{fs:13,fw:400});
      for (let y=Math.ceil(ymn/lab)*lab; y<=ymx; y+=lab) if (y) s += T(X(Math.max(mn,Math.min(mx,0)))-12,Yp(y)+5,String(y).replace('-','−'),{fs:13,fw:400,a:'end'});
      if (mn<=0 && mx>=0 && ymn<=0 && ymx>=0) s += T(X(0)-10,Yp(0)+18,'O',{fs:13,fw:400});
    }
    (o.polys||[]).forEach(p => s += `<polygon points="${p.pts.map(([x,y])=>X(x)+','+Yp(y)).join(' ')}" fill="${p.fill||'none'}" fill-opacity="${p.op??.25}" stroke="${p.c||Y}" stroke-width="${p.w||3}" stroke-linejoin="round" ${p.dash?`stroke-dasharray="${p.dash}"`:''}/>`);
    (o.circles||[]).forEach(c => s += `<circle cx="${X(c.x)}" cy="${Yp(c.y)}" r="${c.r*u}" fill="${c.fill||'none'}" fill-opacity="${c.op??.2}" stroke="${c.c||B}" stroke-width="${c.w||3}" ${c.dash?`stroke-dasharray="${c.dash}"`:''}/>`);
    (o.fns||[]).forEach(fn => { let d = '', pen = false; const a = fn.from ?? mn, b = fn.to ?? mx, N = 240;
      for (let i=0;i<=N;i++){ const x = a + (b-a)*i/N, y = fn.f(x); if (!Number.isFinite(y) || y < ymn-1 || y > ymx+1){ pen = false; continue; }
        d += (pen ? 'L' : 'M') + X(x) + ' ' + Yp(Math.max(ymn-1,Math.min(ymx+1,y))) + ' '; pen = true; }
      s += `<path d="${d}" fill="none" stroke="${fn.c||B}" stroke-width="${fn.w||4}" stroke-linecap="round" ${fn.dash?`stroke-dasharray="${fn.dash}"`:''} clip-path="url(#pc)"/>`; });
    (o.segs||[]).forEach(([x1,y1,x2,y2,c,ww,dash]) => s += L(X(x1),Yp(y1),X(x2),Yp(y2),c||W,ww||3,dash||''));
    (o.texts||[]).forEach(([x,y,t,c,fs]) => s += T(X(x),Yp(y),t,{fs:fs||16,c:c||W}));
    (o.pts||[]).forEach(p => { const cx = X(p.x), cy = Yp(p.y ?? 0), c = p.c || R;
      s += p.drag ? `<g data-drag="${p.drag}" style="cursor:grab;touch-action:none"><circle cx="${cx}" cy="${cy}" r="17" fill="${c}" opacity=".28"/><circle cx="${cx}" cy="${cy}" r="${p.r||8}" fill="${c}" stroke="#fff" stroke-width="2"/></g>`
                  : `<circle cx="${cx}" cy="${cy}" r="${p.r||6}" fill="${p.hollow?'#1d3d32':c}" stroke="${c}" stroke-width="3"/>`;
      if (p.t) s += T(cx+(p.tx??12),cy+(p.ty??-12),p.t,{fs:15,c,a:p.tx<0?'end':'start'}); });
    const clip = `<defs><clipPath id="pc"><rect x="${X(mn)}" y="${Yp(ymx)}" width="${(mx-mn)*u}" height="${(ymx-ymn)*u}"/></clipPath></defs>`;
    return svg(Math.round(w), Math.round(h), clip + s, `data-plane="${mn},${mx},${ymn},${ymx},${u},${pad},${o.snap??1}"`);
  }

  return { svg, T, L, plane, objs, tenframe, blocks, placeTable, numline, array, colArith, longDiv, fracBar, fracPie, clock, ruler, scale, angle, poly, grid, chart, bars, table, coins, venn, Y, B, R, G, W, P };
})();

// 小工具：組文字
const F = (n,d) => `<span class="frac" data-say="${d} 分之 ${n}" style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 3px"><span>${n}</span><span style="border-top:2px solid currentColor;padding:0 3px">${d}</span></span>`;
const Y_ = t => `<span class="chalk-y">${t}</span>`, B_ = t => `<span class="chalk-b">${t}</span>`, R_ = t => `<span class="chalk-r">${t}</span>`, G_ = t => `<span class="chalk-g">${t}</span>`;

// 把 HTML 變成可以念的文字（分數念成「幾分之幾」）
const plainSay = h => String(h).replace(/<span class="frac" data-say="([^"]*)"[^>]*><span>[^<]*<\/span><span[^>]*>[^<]*<\/span><\/span>/g,'$1').replace(/<sup>2<\/sup>/g,' 平方').replace(/<sup>3<\/sup>/g,' 立方').replace(/<[^>]+>/g,'').replace(/√/g,'根號').replace(/−(?=[\dx-z(√a-c])/g,'負').replace(/−/g,'減');
