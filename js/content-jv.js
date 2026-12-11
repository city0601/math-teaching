// ===== 國中：補上圖示（原本只有文字的概念） =====
// addVis(單元名, 概念序號, fn)：fn(p, 原本的步驟) 回傳每一步要換上的圖（undefined = 沿用上一張）
function addVis(name, ci, fn){ const c = UNITS.find(u => u.name === name).cs[ci], run0 = c.run;
  c.run = p => { const st = run0(p).map(s => Array.isArray(s) ? { v:s[0], l:s[1], s:s[2] } : s), vs = fn(p, st) || [];
    vs.forEach((v,i) => { if (v !== undefined && st[i]) st[i].v = v; }); return st; }; }
const PK = '#ff6fa5';
// 標示重點的算式：CH([['3'],['×'],['4 × 5', 顏色, '先算']])
const CH = arr => `<div style="display:flex;gap:10px;align-items:center;font-size:30px;font-weight:800;flex-wrap:wrap;justify-content:center;padding-top:24px">${arr.map(([t,c,lab]) => c
  ? `<span style="border:3px solid ${c};border-radius:12px;padding:2px 12px;background:${c}2e;position:relative">${t}${lab ? `<small style="position:absolute;left:50%;top:-24px;transform:translateX(-50%);font-size:14px;color:${c};white-space:nowrap">${lab}</small>` : ''}</span>` : `<span>${t}</span>`).join('')}</div>`;
const col = (...xs) => `<div style="display:flex;flex-direction:column;gap:14px;align-items:center">${xs.join('')}</div>`;
const row = (...xs) => `<div style="display:flex;gap:26px;align-items:end;flex-wrap:wrap;justify-content:center">${xs.join('')}</div>`;
// 代數磚：{x2, x, c} 帶正負號的個數
function TILES(t){ const one = (k, neg) => { const cl = neg ? V.R : k === 'x2' ? V.B : k === 'x' ? V.G : V.Y, [w,h] = k === 'x2' ? [42,42] : k === 'x' ? [14,42] : [14,14];
    return `<span style="display:inline-block;width:${w}px;height:${h}px;background:${cl};border:2px solid #f5f7f2;border-radius:3px;font-size:12px;color:#23312b;text-align:center;line-height:${h}px;font-weight:800">${k === 'x2' ? 'x²' : k === 'x' ? 'x' : ''}</span>`; };
  const g = ['x2','x','c'].filter(k => t[k]).map(k => { const n = Math.abs(t[k]), neg = t[k] < 0;
    return `<span style="display:inline-flex;gap:3px;align-items:end;flex-wrap:wrap;max-width:${k === 'x2' ? 150 : 120}px">${n > 10 ? one(k,neg) + `<b style="font-size:18px;color:${neg ? V.R : V.W}">×${n}</b>` : Array.from({length:n}, () => one(k,neg)).join('')}</span>`; });
  return `<div style="display:flex;gap:14px;align-items:end;flex-wrap:wrap;justify-content:center;min-height:46px">${g.join('') || '<b style="font-size:22px">0</b>'}</div>`; }
// 天平：tilt 正數 = 右邊比較重
const BAL = (L, R, tilt=0, lb='', rb='') => `<div style="display:flex;flex-direction:column;align-items:center">
  <div style="display:flex;gap:40px;align-items:end;transform:rotate(${tilt}deg);transition:transform .4s">${[[L,lb],[R,rb]].map(([x,b]) => `<div style="min-width:190px;padding:6px 8px;border-bottom:5px solid #c98b4f;display:flex;flex-direction:column;align-items:center;gap:4px">${x}${b ? `<small style="font-size:15px;color:#ffd76b">${b}</small>` : ''}</div>`).join('')}</div>
  ${V.svg(440,60,`${V.L(30,6,410,6,'#c98b4f',6)}<polygon points="220,10 195,56 245,56" fill="#c98b4f"/>`)}</div>`;
// 長方形面積圖：cols/rows 是 [標籤, 寬]；cells[r][c] 是格子文字
function AREA(cols, rows, cells, o={}){ const X0 = 70, Y0 = 40, W = cols.reduce((s,[,w]) => s+w, 0), H = rows.reduce((s,[,h]) => s+h, 0); let s = '', x = X0;
  cols.forEach(([t,w],j) => { s += V.T(x+w/2, Y0-12, t, {fs:17,c:V.Y}); let y = Y0;
    rows.forEach(([rt,h],i) => { const hl = (o.hl||[]).some(([a,b]) => a === i && b === j); s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${hl ? V.Y : [V.B,V.G,V.P,V.R][(i+j)%4]}" fill-opacity="${hl ? .55 : .3}" stroke="${V.W}" stroke-width="2"/>` + V.T(x+w/2, y+h/2+7, cells[i][j], {fs:17}); y += h; }); x += w; });
  let y = Y0; rows.forEach(([t,h]) => { s += V.T(X0-14, y+h/2+6, t, {fs:17,c:V.Y,a:'end'}); y += h; });
  return V.svg(X0+W+20, Y0+H+16, s); }
const r_ = x => Math.round(x);

// ---- 七上 整數的運算 ----
addVis('整數的運算', 2, p => { const m = p.b*p.c, q = m/p.d, e = p.a - q, lo = Math.min(p.a, e) - 1, hi = Math.max(p.a, e) + 1;
  return [CH([[p.a],['−'],[`${p.b} × ${PN(p.c)}`,V.Y,'① 先乘'],['÷'],[p.d]]), CH([[p.a],['−'],[`${PN(m)} ÷ ${p.d}`,V.B,'② 再除']]), CH([[p.a],['−'],[PN(q),V.G,'③ 最後減']]),
    NL({min:lo,max:hi,pts:[{x:p.a,c:V.Y,t:String(p.a)},{x:e,c:PK,t:N(e)}],jumps:[{from:p.a,to:e,t:`減 ${PN(q)} = 往右 ${-q}`}]})]; });
addVis('整數的運算', 5, p => { const s = p.a*p.a, sign = V.svg(260,80,`<circle cx="60" cy="40" r="24" fill="${V.R}"/>${V.T(60,49,'−',{fs:30,c:'#23312b'})}${V.T(105,50,'×',{fs:26})}<circle cx="150" cy="40" r="24" fill="${V.R}"/>${V.T(150,49,'−',{fs:30,c:'#23312b'})}${V.T(192,50,'=',{fs:26})}<circle cx="232" cy="40" r="24" fill="${V.G}"/>${V.T(232,50,'+',{fs:30,c:'#23312b'})}`);
  return [CH([[`${PN(p.a)}${SQ}`,V.Y,'① 次方'],['×'],[p.b],['−'],[p.c]]), col(CH([[PN(p.a)],['×'],[PN(p.a)],['='],[s,V.G]]), sign), CH([[`${s} × ${p.b}`,V.B,'② 乘'],['−'],[p.c]]), CH([[`${s*p.b} − ${p.c}`,V.G,'③ 減']]),
    row(col(CH([[`(${N(p.a)})${SQ}`,V.G,'括號包住負號']]), `<b style="font-size:26px">= ${s}</b>`), col(CH([[`−${-p.a}${SQ}`,V.R,'負號在外面']]), `<b style="font-size:26px">= −${s}</b>`))]; });
addVis('整數的運算', 6, p => { const cells = p.big ? (String(p.m) + '0'.repeat(p.n-1)).split('') : ('0' + '0'.repeat(p.n-1) + p.m).split(''), w = 34, X0 = 20;
  const from = p.big ? cells.length : 1, to = p.big ? 1 : p.n + 1;
  const pic = (k) => { let s = cells.map((d,i) => `<rect x="${X0+i*w}" y="40" width="${w-4}" height="40" rx="6" fill="${(p.big ? i === 0 : i === p.n) ? V.Y : V.B}" fill-opacity=".3" stroke="${V.W}" stroke-width="1.5"/>` + V.T(X0+i*w+w/2-2, 68, d, {fs:22})).join('');
    const dot = (b, c) => `<circle cx="${X0+b*w-2}" cy="80" r="5" fill="${c}"/>`; s += dot(from, k ? 'rgba(255,255,255,.35)' : V.R);
    if (k){ const st = p.big ? -1 : 1; for (let h=0; h<p.n; h++){ const a = X0+(from+h*st)*w-2, b = a+st*w; s += `<path d="M${a} 36 Q${(a+b)/2} 6 ${b} 36" fill="none" stroke="${V.Y}" stroke-width="2.5"/>` + V.T((a+b)/2, 14, h+1, {fs:12,c:V.Y}); } s += dot(to, V.R); }
    return V.svg(X0*2 + cells.length*w, 96, s); };
  return [pic(0), pic(1), undefined, col(pic(1), `<b style="font-size:24px">移了 ${p.n} 位 → 10<sup>${p.big ? '' : '−'}${p.n}</sup></b>`)]; });

// ---- 七上 因數倍數與分數 ----
addVis('因數倍數與分數的運算', 0, p => { const pairs = []; for (let a=1; a*a<=p.n; a++) if (p.n % a === 0) pairs.push([a, p.n/a]);
  const rect = ([a,b]) => { const u = Math.max(3, Math.min(14, 220/b, 90/a)); return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px">${V.svg(b*u+4, a*u+4, `<rect x="2" y="2" width="${b*u}" height="${a*u}" fill="${V.Y}" fill-opacity=".35" stroke="${V.W}" stroke-width="2"/>${u >= 6 ? Array.from({length:b-1},(_,i)=>V.L(2+(i+1)*u,2,2+(i+1)*u,2+a*u,'rgba(255,255,255,.35)',1)).join('') + Array.from({length:a-1},(_,i)=>V.L(2,2+(i+1)*u,2+b*u,2+(i+1)*u,'rgba(255,255,255,.35)',1)).join('') : ''}`)}<small style="font-size:15px">${a} × ${b}</small></div>`; };
  return [V.objs(Math.min(p.n, 40), '🟨', {per:20}), ...pairs.map((_,k) => `<div style="display:flex;gap:16px;align-items:end;flex-wrap:wrap;justify-content:center">${pairs.slice(0,k+1).map(rect).join('')}</div>`)]; });
addVis('因數倍數與分數的運算', 1, p => { const d = String(p.n).split(''), L = d.length;
  const box = f => `<div style="display:flex;gap:6px">${d.map((x,i) => { const c = f(i, L-1-i); return `<span style="width:40px;height:48px;border-radius:10px;border:3px solid ${c || 'rgba(255,255,255,.3)'};background:${c ? c + '33' : 'transparent'};display:inline-flex;align-items:center;justify-content:center;font-size:28px;font-weight:800">${x}</span>`; }).join('')}</div>`;
  return [box(() => 0), box((i,r) => r === 0 ? V.Y : 0), box((i,r) => r <= 1 ? V.B : 0), box(() => V.G), box((i,r) => r % 2 === 0 ? V.Y : V.B)]; });
addVis('因數倍數與分數的運算', 2, p => { const f = primeF(p.n); const lad = k => { let m = p.n, s = ''; for (let i=0;i<=k && i<=f.length;i++){ const y = 34 + i*42;
      if (i < k && i < f.length){ s += V.T(40, y, f[i], {fs:24,c:V.Y}) + `<path d="M58 ${y-28} V${y+10} H170" fill="none" stroke="${V.W}" stroke-width="2.5"/>`; }
      s += V.T(110, y, m, {fs:24, c: i === f.length ? V.G : V.W}); if (i < f.length) m /= f[i]; } return V.svg(200, 50 + Math.min(k,f.length)*42, s); };
  return [lad(0), ...f.map((_,i) => lad(i+1)), col(lad(f.length), CH([[pow(f),V.G]]))]; });
addVis('因數倍數與分數的運算', 3, p => { const fa = primeF(p.a), fb = primeF(p.b), com = [], rb = fb.slice(), ra = [];
  fa.forEach(x => { const i = rb.indexOf(x); if (i >= 0){ com.push(x); rb.splice(i,1); } else ra.push(x); });
  const venn = (k, hl) => V.plane({axes:false,grid:false,min:-6,max:6,ymin:-3.5,ymax:3.5,u:34,circles:[{x:-1.6,y:0,r:3,c:V.Y,fill:hl >= 1 ? V.Y : 'none',op:.15},{x:1.6,y:0,r:3,c:V.B,fill:hl >= 2 ? V.B : 'none',op:.15}],
    texts:[[-1.6,3.3,p.a,V.Y,18],[1.6,3.3,p.b,V.B,18],...(k >= 1 ? [[-2.9,-.2,ra.join(' × ') || '—',V.Y,18]] : []),...(k >= 2 ? [[2.9,-.2,rb.join(' × ') || '—',V.B,18],[0,-.2,com.join(' × ') || '—',V.G,20]] : []),...(hl === 3 ? [[0,-1.6,'公因數',V.G,14]] : [])]});
  return [venn(0,0), venn(1,0), venn(2,0), venn(2,3), venn(2,2)]; });
addVis('因數倍數與分數的運算', 4, (p, st) => { const [a,b,c,d] = [p.a,p.b,p.c,p.d], v1 = a/b, res = p.op === '+' ? v1+c/d : p.op === '−' ? v1-c/d : p.op === '×' ? v1*c/d : v1/(c/d);
  const lo = Math.floor(Math.min(0, v1, res)) - 1, hi = Math.ceil(Math.max(0, v1, res)) + 1, L = App.lcm(b, d), fine = (hi-lo)*L <= 60 ? L : 1;
  const ticks = []; for (let k=lo*fine; k<=hi*fine; k++) if (k % fine) ticks.push([k/fine,-.07,k/fine,.07,'rgba(255,255,255,.5)',1]);
  const j = (p.op === '+' || p.op === '−') ? [{from:v1,to:res,t:`${p.op} ${fr(c,d)}`}] : [];
  const base = end => NL({min:lo,max:hi,segs:ticks,pts:[{x:v1,c:V.Y,t:fr(a,b)},...(end ? [{x:res,c:PK}] : [])],jumps:end ? j : [],texts:end ? [[res,-1.25,'答案',PK,13]] : []});
  return st.map((_,i) => i === 0 ? base(0) : i === st.length-1 ? base(1) : undefined); });
addVis('因數倍數與分數的運算', 5, p => { const bar = (n, D, c) => { const W = 360, u = W/(n+D); return V.svg(W+70, 46, Array.from({length:n+D}, (_,i) => `<rect x="${10+i*u}" y="8" width="${u}" height="30" fill="${i < n ? c : V.R}" fill-opacity="${i < n ? .55 : .7}" stroke="#1d3d32" stroke-width="1.5"/>`).join('') + V.T(W+40, 30, `${n}/${n+D}`, {fs:16,c})); };
  const both = hl => col(bar(p.a,p.d,V.Y), bar(p.b,p.d,V.B), hl ? `<small style="font-size:16px;color:${V.R}">紅色是「離 1 還差的部分」，都是 ${p.d} 格，但格子大小不同</small>` : '');
  return [both(0), both(1)]; });
addVis('因數倍數與分數的運算', 6, p => { const W = 480, X = v => 20 + v*W, n = p.n; let s = V.L(X(0),50,X(1),50,V.W,3) + V.T(X(0),80,'0',{fs:15}) + V.T(X(1),80,'1',{fs:15});
  const pic = k => { let t = s; for (let i=1;i<=Math.min(k,n);i++){ const a = (i-1)/i, b = i/(i+1); t += `<rect x="${X(a)}" y="36" width="${X(b)-X(a)}" height="28" fill="${[V.Y,V.B,V.G,V.P][i%4]}" fill-opacity=".6" stroke="#1d3d32"/>`; if (i <= 3) t += V.T((X(a)+X(b))/2, 28, `1/${i*(i+1)}`, {fs:12}); }
    if (k >= n) t += `<rect x="${X(n/(n+1))}" y="36" width="${X(1)-X(n/(n+1))}" height="28" fill="none" stroke="${V.R}" stroke-width="3" stroke-dasharray="4 3"/>` + V.T(X(1)-4, 100, `還差 1/${n+1}`, {fs:14,c:V.R,a:'end'}); return V.svg(W+40, 110, t); };
  return [pic(1), pic(3), pic(n), undefined, pic(n)]; });

// ---- 七上 一元一次方程式 ----
addVis('一元一次方程式', 0, p => { const grp = `<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">${Array.from({length:Math.min(Math.abs(p.a),6)}, () => `<div style="border:2px dashed ${p.a < 0 ? V.R : V.Y};border-radius:10px;padding:4px">${TILES({x:p.b*Math.sign(p.a), c:p.c*Math.sign(p.a)})}</div>`).join('')}${Math.abs(p.a) > 6 ? '…' : ''}<div style="border-left:3px solid #fff;padding-left:10px">${TILES({x:p.d})}</div></div>`;
  return [col(grp, `<small style="font-size:15px">${Math.abs(p.a)} 組 (${ex([[p.b,'x'],[p.c,'']])})${p.a < 0 ? '，每一塊都變號' : ''}，再加 ${N(p.d)} 個 x</small>`), col(TILES({x:p.a*p.b, c:p.a*p.c}), TILES({x:p.d})), col(TILES({x:p.a*p.b+p.d, c:p.a*p.c}), '<small style="font-size:15px">一正一負的 x 會互相抵消</small>'), TILES({x:p.a*p.b+p.d, c:p.a*p.c})]; });
addVis('一元一次方程式', 1, p => { const c = p.a*p.x + p.b, L1 = p.a*p.t + p.b, tl = L1 === c ? 0 : L1 > c ? -6 : 6;
  return [BAL(TILES({x:p.a, c:p.b}), TILES({c}), 0, ex([[p.a,'x'],[p.b,'']]), N(c)), BAL(TILES({c:L1}), TILES({c}), tl, `x = ${N(p.t)} → ${N(L1)}`, N(c)), undefined, BAL(TILES({c}), TILES({c}), 0, `x = ${N(p.x)} → ${N(c)}`, N(c))]; });
addVis('一元一次方程式', 2, p => { const A = p.a-p.c, D = p.d-p.b;
  return [BAL(TILES({x:p.a, c:p.b}), TILES({x:p.c, c:p.d}), 0, ex([[p.a,'x'],[p.b,'']]), ex([[p.c,'x'],[p.d,'']])), BAL(TILES({x:A}), TILES({c:D}), 0, ex([[A,'x']]) + '（兩邊同減）', N(D)), undefined,
    BAL(TILES({x:A}), TILES({c:D}), 0, `÷ ${PN(A)}`, `÷ ${PN(A)}`), BAL(TILES({x:1}), `<b style="font-size:28px">${FR(D,A)}</b>`, 0, 'x', '')]; });
addVis('一元一次方程式', 3, p => { const bar = (segs, lab) => `<div style="display:flex;align-items:center;gap:10px"><b style="width:76px;text-align:right">${lab}</b><div style="display:flex">${segs.map(([w,t,c]) => `<span style="width:${w}px;height:34px;background:${c}66;border:2px solid ${c};display:inline-flex;align-items:center;justify-content:center;font-size:15px;font-weight:700">${t}</span>`).join('')}</div></div>`;
  if (p.k) return [undefined, col(bar([[90,'x',V.Y]],'小明'), bar([[90,'x',V.Y],[150,'25',V.B]],'爸爸')), col(bar([[90,'x',V.Y],[50,p.y,V.G]],'小明'), bar([[90,'x',V.Y],[150,'25',V.B],[50,p.y,V.G]],'爸爸'), `<small style="font-size:15px">兩條加起來 = ${2*p.x+25+2*p.y}</small>`)];
  const n = p.x + p.y; return [undefined, col(bar([[Math.min(220, p.x*16),`筆 x 支 × 15`,V.Y],[Math.min(220,(n-p.x)*16),`橡皮擦 ${n}−x 個 × 10`,V.B]],'共 '+n+' 個')), col(bar([[Math.min(220,p.x*16),`15x`,V.Y],[Math.min(220,p.y*16),`10(${n} − x)`,V.B]],'錢'), `<small style="font-size:15px">兩段加起來 = ${15*p.x+10*p.y} 元</small>`)]; });
addVis('一元一次方程式', 4, p => { const rhs = (p.x+1)/2 - (p.x-2)/3, f = x => (x+1)/2 - (x-2)/3, lo = Math.min(-9, p.x-3), hi = Math.max(13, p.x+3);
  const pl = s => V.plane({min:lo,max:hi,ymin:-2,ymax:5,lab:5,fns:[{f,c:V.B},{f:() => rhs,c:V.Y,w:3}],pts:s ? [{x:p.x,y:rhs,c:PK,t:`x = ${p.x}`}] : [],texts:[[lo+3,f(lo+3)+.8,'左邊',V.B,14],[hi-2,rhs+.6,'右邊',V.Y,14]]});
  return [pl(0), undefined, undefined, undefined, col(pl(1), '<small style="font-size:15px">把左右兩邊各畫成圖，交點的 x 就是解</small>')]; });

// ---- 七下 ----
addVis('二元一次聯立方程式', 2, p => { const n = p.x+p.y, T = p.a*p.x+p.b*p.y;
  const pl = k => V.plane({min:0,max:n+1,ymin:0,ymax:n+1,lab:n > 16 ? 5 : 2,fns:[{f:x => n-x,c:V.Y,from:0,to:n},...(k ? [{f:x => (T-p.a*x)/p.b,c:V.B,from:0}] : [])],pts:k > 1 ? [{x:p.x,y:p.y,c:PK,t:`(${p.x}, ${p.y})`}] : [],texts:[[1.2,n-.3,'人數',V.Y,13],...(k ? [[Math.min(n,T/p.a)-1.5,1.2,'錢',V.B,13]] : [])]});
  return [undefined, undefined, pl(0), pl(1), undefined, pl(2)]; });
addVis('比與比例', 0, p => { const g = App.gcd(p.a,p.b), mx = Math.max(p.a,p.b), u = Math.min(14, 420/mx);
  const bar = (n, c, grp) => V.svg(n*u+60, 40, Array.from({length:n}, (_,i) => `<rect x="${4+i*u}" y="6" width="${u}" height="26" fill="${c}" fill-opacity=".5" stroke="#1d3d32" stroke-width="1"/>`).join('') + (grp ? Array.from({length:n/g}, (_,i) => `<rect x="${4+i*g*u}" y="3" width="${g*u}" height="32" fill="none" stroke="${V.W}" stroke-width="2.5" rx="4"/>`).join('') : '') + V.T(n*u+30, 26, grp ? n/g + ' 組' : n, {fs:15,c}));
  return [col(bar(p.a,V.Y), bar(p.b,V.B)), col(bar(p.a,V.Y,1), bar(p.b,V.B,1), `<small style="font-size:15px">每 ${g} 個圈成一組</small>`)]; });
addVis('比與比例', 1, p => { const k = p.c/p.a, x = p.b*k;
  const tb = s => V.svg(330,150, `<rect x="70" y="20" width="180" height="110" fill="none" stroke="${V.W}" stroke-width="2"/>${V.L(160,20,160,130,V.W,2)}${V.L(70,75,250,75,V.W,2)}${V.T(115,57,p.a,{fs:24,c:V.Y})}${V.T(205,57,p.b,{fs:24,c:V.Y})}${V.T(115,112,p.c,{fs:24,c:V.B})}${V.T(205,112,s ? r2(x) : 'x',{fs:24,c:s ? PK : V.B})}
    <path d="M60 45 Q30 75 60 105" fill="none" stroke="${V.G}" stroke-width="3"/>${V.T(30,82,'×' + r2(k),{fs:15,c:V.G})}<path d="M260 45 Q290 75 260 105" fill="none" stroke="${V.G}" stroke-width="3"/>${V.T(298,82,'×' + r2(k),{fs:15,c:V.G})}`);
  return [tb(0), undefined, undefined, tb(1)]; });
addVis('比與比例', 3, p => { const bar = s => V.svg(480,90, Array.from({length:10}, (_,i) => `<rect x="${20+i*44}" y="20" width="44" height="36" fill="${i < p.d ? V.Y : 'rgba(255,255,255,.15)'}" fill-opacity="${i < p.d ? .6 : 1}" stroke="#f5f7f2" stroke-width="1.5"/>`).join('') + V.T(20+p.d*22, 76, s ? `付 ${p.p*p.d/10} 元` : `付 ${p.d} 成`, {fs:15,c:V.Y}) + (p.d < 10 ? V.T(20+p.d*44+(10-p.d)*22, 76, s ? `省 ${p.p-p.p*p.d/10}` : `省 ${10-p.d} 成`, {fs:15}) : '') + V.T(240,14,`原價 ${p.p} 元 = 10 格`,{fs:13}));
  return [bar(0), undefined, bar(1)]; });

// 不等式應用：整個重做成數線圖示
Object.assign(UNITS.find(u => u.name === '一元一次不等式').cs[1], {
  k:'看到「<b>最多</b>」「<b>不超過</b>」用 <b>≤</b>；「<b>至少</b>」「不少於」用 <b>≥</b>；「<b>超過</b>」用 <b>></b>。解出範圍後，題目要的是<b>整數</b>：最多 → 取範圍內<b>最大</b>的整數；至少 → 取<b>最小</b>的整數。',
  ins:[['T','總金額',10,2000,10],['u','每個',1,500,1]],
  ps:[{ m:0, T:100, u:12, _l:'最多（≤）' }, { m:1, T:100, u:12, _l:'至少（超過 >）' }],
  gen:() => { let T, u; do { u = r(6,45); T = r(3,30)*10; } while (T/u < 3 || T/u > 40); return { T, u }; },
  run:p => { const v = p.T/p.u, ans = p.m ? Math.floor(v) + 1 : Math.floor(v), lo = Math.max(0, Math.floor(v) - 3), hi = lo + 7, vs = Number.isInteger(v) ? String(v) : v.toFixed(2);
    const good = x => p.m ? x > v : x <= v, edge = p.m ? hi + .45 : lo - .45;
    const nl = k => NL({ min:lo, max:hi, ymax:2.3, u:64,
      segs: k >= 1 ? [[v,0,v,1.2,V.B,4],[v,1.2,edge,1.2,V.B,4]] : [],
      texts: [...(k >= 1 ? [[v,1.7,vs,V.B,17],[edge + (p.m ? -.05 : .05),1.05,p.m ? '▶' : '◀',V.B,20]] : []), ...(k >= 3 ? [[ans,-1.35,ans,PK,18]] : [])],
      pts: [...(k >= 2 ? Array.from({length:hi-lo+1}, (_,i) => lo+i).filter(good).map(x => ({ x, c:V.G, r:7 })) : []), ...(k >= 3 ? [{ x:ans, c:PK, r:11 }] : []), ...(k >= 1 ? [{ x:v, c:V.B, r:7, hollow:!!p.m }] : [])] });
    const story = p.m ? `園遊會義賣餅乾，每包 ${p.u} 元。想讓收入<b>超過</b> ${p.T} 元，<b>至少</b>要賣幾包？` : `帶 ${p.T} 元去買文具，每個 ${p.u} 元，<b>最多</b>可以買幾個？`;
    return [[col(Qb(story), nl(0)),0,'先讀題目，數線上的每一點代表買或賣的個數。'],
      [0,`設 n 個：${p.u}n ${p.m ? '>' : '≤'} ${p.T}`, p.m ? '「超過」不能等於，用大於。' : '「最多」表示花的錢不能超過，用小於等於。'],
      [nl(1),`n ${p.m ? '>' : '≤'} ${FR(p.T,p.u)} ${Number.isInteger(v) ? '' : '= ' + vs + '…'}`, `藍色箭頭是範圍，邊界是 ${vs}${p.m ? '，空心表示不包含' : ''}。`],
      [nl(2),'n 是整數，綠點是所有符合的個數', p.m ? '邊界右邊的整數都可以。' : '邊界左邊的整數都可以。'],
      [nl(3),`取範圍內${p.m ? '最小' : '最大'}的：${Y_(p.m ? `至少 ${ans} 包` : `最多 ${ans} 個`)}`,
        p.m ? `${p.u} × ${ans} = ${p.u*ans} 元，超過 ${p.T}；少一包是 ${p.u*(ans-1)} 元，不夠。` : `${p.u} × ${ans} = ${p.u*ans} 元；買 ${ans+1} 個要 ${p.u*(ans+1)} 元，錢不夠。`]]; }
});

addVis('統計圖表與資料分析', 2, p => { const s = [...p.a].sort((x,y)=>x-y), n = s.length, tot = s.reduce((x,y)=>x+y,0), mean = tot/n, med = n%2 ? s[(n-1)/2] : (s[n/2-1]+s[n/2])/2;
  const cnt = {}; s.forEach(x => cnt[x] = (cnt[x]||0)+1); const mc = Math.max(...Object.values(cnt));
  const dot = k => { const pts = []; Object.entries(cnt).forEach(([x,c]) => { for (let i=0;i<c;i++) pts.push({ x:+x, y:.55+i*.55, c: k === 4 && c === mc ? PK : V.Y, r:9 }); });
    return NL({ min:2, max:11, ymax:4.2, pts, segs: [...(k >= 1 ? [[mean,-.3,mean,3.6,V.B,3,'6 5']] : []), ...(k >= 3 ? [[med,-.3,med,3.6,V.G,3]] : [])],
      texts: [...(k >= 1 ? [[mean,3.9,`平均 ${r2(mean)}`,V.B,14]] : []), ...(k >= 3 ? [[med,-1.25,`中位數 ${med}`,V.G,14]] : [])] }); };
  return [dot(0), dot(1), dot(1), dot(3), dot(4)]; });

// ---- 八上 ----
addVis('乘法公式與多項式', 0, p => [col(TILES({x2:p.a, x:p.b, c:p.c}), p.d ? `<small style="font-size:15px">還有 ${N(p.d)} 個 x³（立方體）</small>` : '<small style="font-size:15px">大方塊 x²、長條 x、小方塊 1，紅色是負的</small>')]);
addVis('乘法公式與多項式', 2, p => { const k = (a) => a ? [[N(a), 36 + Math.abs(a)*8]] : [];
  const ar = hl => AREA([['x',110],...k(p.b)], [['x',110],...k(p.a)], [['x²',`${N(p.b)}x`],[`${N(p.a)}x`,N(p.a*p.b)]], {hl});
  return [ar([]), ar([[0,0],[0,1],[1,0],[1,1]]), ar([]), ar([[0,1],[1,0]])]; });
addVis('乘法公式與多項式', 3, p => { const q1 = p.b + p.k, rem = p.c + q1*p.k;
  const g = (k) => { const R = [['', '', 'x', k >= 3 ? (q1 < 0 ? '− ' : '+ ') + Math.abs(q1) : ''], [lf(p.k), 'x²', ex([[p.b,'x']]), N(p.c)], ['', '−) x²', ex([[-p.k,'x']]), ''], ['', '', ex([[q1,'x']]), N(p.c)], ['', '', '−) ' + ex([[q1,'x']]), N(-q1*p.k)], ['', '', '', N(rem)]];
    const show = [k >= 1, true, k >= 2, k >= 2, k >= 3, k >= 4], top = [false, false, false, true, false, true];
    return `<table style="border-collapse:collapse;font-size:24px;font-weight:700">${R.map((rw,i) => show[i] ? `<tr>${rw.map((c,j) => `<td style="padding:4px 12px;text-align:right;${j === 0 ? 'color:#ffd76b;' : ''}${i === 1 && j > 0 ? 'border-top:3px solid #f5f7f2;' : ''}${i === 1 && j === 1 ? 'border-left:3px solid #f5f7f2;' : ''}${top[i] && j > 0 ? 'border-top:2px solid rgba(255,255,255,.6);' : ''}${i === 0 && j > 0 ? 'color:#a6f0b8;' : ''}${i === 5 ? 'color:#ff9d8a;' : ''}${i === 2 || i === 4 ? 'color:#8fd3ff;' : ''}">${c}</td>`).join('')}</tr>` : '').join('')}</table>`; };
  return [g(0), g(1), g(2), g(3), g(4), g(4)]; });
addVis('平方根與畢氏定理', 0, p => { const lo = Math.floor(Math.sqrt(p.n)), s = Math.sqrt(p.n); let d = lo; for (let i=1;i<=9;i++) if ((lo+i/10)**2 <= p.n) d = lo+i/10;
  const sq = V.svg(200,170, `<rect x="40" y="20" width="120" height="120" fill="${V.Y}" fill-opacity=".35" stroke="${V.W}" stroke-width="2"/>${V.T(100,88,'面積 ' + p.n,{fs:18})}${V.T(100,162,'邊長 √' + p.n,{fs:16,c:V.Y})}`);
  const zoom = k => { const W = 460, X = v => 20 + (v-lo)*W; let t = V.L(X(lo),50,X(lo+1),50,V.W,3) + V.T(X(lo),84,lo,{fs:16}) + V.T(X(lo+1),84,lo+1,{fs:16});
    for (let i=1;i<10;i++) t += V.L(X(lo+i/10),42,X(lo+i/10),58,V.W,1.5) + (k ? V.T(X(lo+i/10),76,'.' + i,{fs:11,fw:400}) : '');
    if (k) t += `<rect x="${X(d)}" y="38" width="${W/10}" height="24" fill="${V.Y}" fill-opacity=".35"/>`; if (k > 1) t += `<circle cx="${X(s)}" cy="50" r="8" fill="${PK}"/>` + V.T(X(s), 26, '√' + p.n, {fs:15,c:PK});
    return V.svg(W+40, 96, t); };
  return [sq, row(sq, zoom(0)), undefined, zoom(1), zoom(2)]; });
addVis('平方根與畢氏定理', 1, p => { const [a,b] = simpR(p.n), u = Math.min(60, 200/a);
  const sq = V.svg(a*u+120, a*u+60, Array.from({length:a*a}, (_,i) => `<rect x="${40+(i%a)*u}" y="${20+Math.floor(i/a)*u}" width="${u}" height="${u}" fill="${V.B}" fill-opacity=".35" stroke="${V.W}" stroke-width="1.5"/>${u >= 30 ? V.T(40+(i%a)*u+u/2, 26+Math.floor(i/a)*u+u/2, b, {fs:14}) : ''}`).join('')
    + V.T(40+a*u/2, a*u+46, `邊長 ${a}√${b}`, {fs:16,c:V.Y}) + V.T(40+a*u+10, 26+u/2, `每格面積 ${b}`, {fs:13,a:'start'}));
  return [undefined, col(sq, `<small style="font-size:15px">面積 ${p.n} 的正方形 = ${a*a} 個面積 ${b} 的小正方形</small>`)]; });
addVis('平方根與畢氏定理', 2, p => { const A = Math.sqrt(p.a*p.a*p.b), B = Math.sqrt(p.c*p.c*p.d), lo = Math.floor(Math.min(A,B)) - 1, hi = Math.ceil(Math.max(A,B)) + 1;
  const nl = k => NL({min:lo,max:hi,pts:[...(k >= 1 ? [{x:A,c:V.Y}] : []), ...(k >= 2 ? [{x:B,c:V.B}] : [])],texts:[...(k >= 1 ? [[A,.8,`${p.a}√${p.b}`,V.Y,15]] : []), ...(k >= 2 ? [[B,1.4,`${p.c}√${p.d}`,V.B,15]] : [])]});
  return [nl(0), nl(1), nl(2), nl(2)]; });
addVis('平方根與畢氏定理', 3, p => [CH([[F(p.a,'√'+p.b)],['×'],[F('√'+p.b,'√'+p.b),V.G,'= 1，值不變']]), undefined, undefined,
  col(CH([[F(p.a,'√'+p.b),V.Y],['='],[F(p.a+'√'+p.b,p.b),V.B]]), NL({min:0,max:Math.ceil(p.a/Math.sqrt(p.b))+1,pts:[{x:p.a/Math.sqrt(p.b),c:PK,t:'≈ ' + r2(p.a/Math.sqrt(p.b))}]}))]);
addVis('因式分解', 0, p => { const ar = (hl) => AREA([[`${p.a === 1 ? '' : p.a}x`, 130], [N(p.b), 40 + Math.abs(p.b)*8]], [[`${p.g}x`, 90]], [[`${p.g*p.a}x²`, `${N(p.g*p.b)}x`]], {hl});
  return [ar([]), ar([[0,0],[0,1]]), undefined, col(ar([]), `<small style="font-size:15px">長方形的高是 ${p.g}x，寬是 ${ex([[p.a,'x'],[p.b,'']])}</small>`)]; });
addVis('因式分解', 1, p => { const a = p.a, X = 150, A = 18 + a*8;
  if (p.k){ const cut = V.svg(X+80, X+60, `<path d="M20 20 H${20+X} V${20+X-A} H${20+X-A} V${20+X} H20 Z" fill="${V.B}" fill-opacity=".35" stroke="${V.W}" stroke-width="2"/><rect x="${20+X-A}" y="${20+X-A}" width="${A}" height="${A}" fill="none" stroke="${V.R}" stroke-width="2" stroke-dasharray="5 4"/>${V.T(20+X/2,14,'x',{fs:16,c:V.Y})}${V.T(20+X-A/2,X+44,a,{fs:14,c:V.R})}${V.T(20+X/2,X/2+28,`x² − ${a*a}`,{fs:16})}`);
    const rect = V.svg(X+A+60, X+60, `<rect x="20" y="20" width="${X+A}" height="${X-A}" fill="${V.B}" fill-opacity=".35" stroke="${V.W}" stroke-width="2"/>${V.T(20+(X+A)/2,14,`x + ${a}`,{fs:16,c:V.Y})}${V.T(X+A+44,20+(X-A)/2,`x − ${a}`,{fs:15,c:V.Y})}`);
    return [cut, undefined, row(cut, rect)]; }
  const sq = AREA([['x',X],[a,A]], [['x',X],[a,A]], [['x²',`${a}x`],[`${a}x`,a*a]]);
  return [sq, undefined, sq, col(sq, `<small style="font-size:15px">拼成邊長 x + ${a} 的大正方形</small>`)]; });
addVis('一元二次方程式', 1, p => { const X = 120, h = Math.abs(p.h), H = 16*h;
  const pic = k => V.svg(X+H+90, X+H+50, `<rect x="30" y="30" width="${X}" height="${X}" fill="${V.B}" fill-opacity=".35" stroke="${V.W}" stroke-width="2"/>${V.T(30+X/2,30+X/2+6,'x²',{fs:18})}
    <rect x="${30+X}" y="30" width="${H}" height="${X}" fill="${V.G}" fill-opacity=".35" stroke="${V.W}" stroke-width="2"/><rect x="30" y="${30+X}" width="${X}" height="${H}" fill="${V.G}" fill-opacity=".35" stroke="${V.W}" stroke-width="2"/>
    ${V.T(30+X+H/2,30+X/2,`${h}x`,{fs:13})}${V.T(30+X/2,30+X+H/2+5,`${h}x`,{fs:13})}
    <rect x="${30+X}" y="${30+X}" width="${H}" height="${H}" fill="${k ? V.Y : 'none'}" fill-opacity=".6" stroke="${V.Y}" stroke-width="2" stroke-dasharray="${k ? '' : '5 4'}"/>${k ? V.T(30+X+H/2,30+X+H/2+5,h*h,{fs:13,c:'#23312b'}) : V.T(30+X+H+8,30+X+H/2+5,'缺一角',{fs:13,c:V.Y,a:'start'})}
    ${V.T(30+X/2,22,'x',{fs:15,c:V.Y})}${V.T(30+X+H/2,22,h,{fs:15,c:V.Y})}`);
  return [pic(0), pic(0), col(pic(1), `<small style="font-size:15px">x² + ${2*h}x 把兩條 ${h}x 放在旁邊，補上 ${h*h} 就變成正方形${p.h < 0 ? '（h 是負的時，長條代表減去）' : ''}</small>`)]; });
addVis('一元二次方程式', 3, p => { const L0 = p.w + p.d, u = Math.min(22, 300/L0);
  const rc = s => V.svg(L0*u+120, p.w*u+70, `<rect x="40" y="30" width="${L0*u}" height="${p.w*u}" fill="${V.G}" fill-opacity=".35" stroke="${V.W}" stroke-width="2"/>${V.T(40+L0*u/2,22,s ? L0 : `x + ${p.d}`,{fs:16,c:V.Y})}${V.T(34,30+p.w*u/2,s ? p.w : 'x',{fs:16,c:V.Y,a:'end'})}${V.T(40+L0*u/2,36+p.w*u/2,`面積 ${p.w*L0}`,{fs:16})}`);
  return [undefined, rc(0), undefined, undefined, undefined, rc(1)]; });

// ---- 八下 ----
addVis('數列與級數', 0, p => { const t = Array.from({length:5}, (_,i) => p.a + i*p.d), lo = Math.min(...t) - 1, hi = Math.max(...t) + 1;
  return [NL({min:lo,max:hi,pts:t.map((x,i) => ({x,c:i ? V.Y : PK}))}), NL({min:lo,max:hi,pts:t.map((x,i) => ({x,c:i ? V.Y : PK})),jumps:t.slice(1).map((x,i) => ({from:t[i],to:x,t:i ? '' : (p.d > 0 ? '+' : '') + N(p.d)}))})]; });
addVis('數列與級數', 1, p => { const k = Math.min(p.n, 8), u = 26;
  const st = rev => V.svg(k*u+60, (k+1)*u+40, Array.from({length:k}, (_,i) => `<rect x="${20+i*u}" y="${20+(k+1-(i+1))*u}" width="${u-2}" height="${(i+1)*u}" fill="${V.Y}" fill-opacity=".55" stroke="#1d3d32"/>` + (rev ? `<rect x="${20+i*u}" y="20" width="${u-2}" height="${(k-i)*u}" fill="${V.B}" fill-opacity=".55" stroke="#1d3d32"/>` : '')).join('') + V.T(20+k*u/2, (k+1)*u+38, rev ? '拼成長方形：寬 = 項數，高 = 首項 + 末項' : '每一項是一根柱子（示意）', {fs:13}));
  return [st(0), st(1), st(1)]; });
addVis('數列與級數', 2, p => { const t = Array.from({length:5}, (_,i) => p.a * p.q**i);
  return [BARS(t.map(N), t.map(Math.abs), {c:V.B}), col(BARS(t.map(N), t.map(Math.abs), {c:V.B}), `<small style="font-size:15px">每一根都是前一根的 ${N(p.q)} 倍${p.q < 0 ? '（負的公比讓正負號輪流出現）' : ''}</small>`)]; });
addVis('三角形的基本性質', 4, p => { const s = [p.a,p.b,p.c].sort((x,y)=>x-y), [a,b,c] = s, ok = a+b > c;
  const x = (a*a - b*b + c*c)/(2*c), y = Math.sqrt(Math.max(0, a*a - x*x));
  const pl = k => V.plane({axes:false,min:-a-1,max:c+b+1,ymin:-Math.max(a,b)-1,ymax:Math.max(a,b)+1,segs:[[0,0,c,0,V.W,5],...(k >= 2 && ok ? [[0,0,x,y,V.Y,4],[c,0,x,y,V.B,4]] : [])],circles:k >= 1 ? [{x:0,y:0,r:a,c:V.Y,dash:'6 5'},{x:c,y:0,r:b,c:V.B,dash:'6 5'}] : [],
    pts:[{x:0,y:0,c:V.W},{x:c,y:0,c:V.W},...(k >= 2 && ok ? [{x,y,c:PK}] : [])],texts:[[c/2,-.9,`最長邊 ${c}`,V.W,14]]});
  return [pl(0), pl(1), pl(2), col(pl(2), ok ? '' : `<small style="font-size:15px">半徑 ${a} 和 ${b} 的兩個圓碰不到，圍不起來</small>`)]; });

// ---- 九上、九下 ----
addVis('相似形', 3, p => { const H = p.h/p.s*p.S, k = 6/Math.max(H, p.h), sw = Math.min(1.6, 3/p.s);
  const tri = (x0, h, s, lab, c) => [{pts:[[x0,0],[x0,h],[x0+s,0]],c,fill:c}];
  const sm = p.h*k, ss = p.s*k, bh = H*k, bs = p.S*k;
  const pl = sol => V.plane({axes:false,grid:false,min:-1,max:ss+bs+3,ymin:-1.2,ymax:7.2,u:Math.min(40,420/(ss+bs+4)),polys:[...tri(0,sm,ss,'',V.Y),...tri(ss+2,bh,bs,'',V.B)],
    texts:[[-.5,sm/2,p.h,V.Y,14],[ss/2,-.8,p.s,V.Y,14],[ss+1.5,bh/2,sol ? r2(H) : '?',sol ? PK : V.B,16],[ss+2+bs/2,-.8,p.S,V.B,14],[ss+bs+1,6.6,'☀ 光線平行',V.Y,14]]});
  return [undefined, pl(0), undefined, pl(1)]; });
addVis('圓形', 9, p => { const R0 = 4, t = p.a*Math.PI/180, arc = Array.from({length:41}, (_,i) => [R0*Math.cos(t*i/40), R0*Math.sin(t*i/40)]);
  const pl = k => V.plane({axes:false,polys:[{pts:[[0,0],...arc],c:V.Y,fill:V.Y,op:k === 2 ? .45 : .2}],circles:[{x:0,y:0,r:R0,c:'rgba(255,255,255,.35)',w:2,dash:'5 5'}],segs:k === 1 ? arc.slice(1).map((q,i) => [arc[i][0],arc[i][1],q[0],q[1],PK,5]) : [],texts:[[2,-.6,`r = ${p.r}`,V.W,14],[.8,.5,`${p.a}°`,V.B,15]],pts:[{x:0,y:0,c:V.W}]});
  return [pl(0), pl(0), pl(1), pl(2)]; });
addVis('幾何與證明（三角形的三心）', 0, () => { const A = [0,5], B = [-3,0], C = [3,0], D = [0,0];
  const pl = (k) => V.plane({axes:false,grid:false,min:-5,max:5,ymin:-1.5,ymax:6,u:34,polys:[{pts:[A,B,D],c:V.Y,fill:k >= 4 ? V.Y : 'none'},{pts:[A,C,D],c:V.Y,fill:k >= 4 ? V.B : 'none'}],
    segs:[...(k >= 1 ? [[-1.6,2.7,-1.4,2.3,PK,3],[1.6,2.7,1.4,2.3,PK,3]] : []),...(k >= 2 ? [[-1.5,-.2,-1.5,.2,V.G,3],[1.5,-.2,1.5,.2,V.G,3]] : []),...(k >= 3 ? [[0,0,0,5,V.B,4]] : []),...(k >= 6 ? [[0,.5,.5,.5,V.W,2],[.5,.5,.5,0,V.W,2]] : [])],
    pts:[{x:0,y:5,c:V.W,t:'A'},{x:-3,y:0,c:V.W,t:'B',tx:-16},{x:3,y:0,c:V.W,t:'C'},{x:0,y:0,c:V.G,t:'D',ty:20}]});
  return [pl(0), pl(1), pl(2), pl(3), pl(4), pl(4), pl(6)]; });
addVis('立體圖形', 2, p => { const W = 120, H = 140, e = 22;
  const cyl = V.svg(W+80, H+70, `<ellipse cx="${40+W/2}" cy="${30+H}" rx="${W/2}" ry="${e}" fill="${V.B}" fill-opacity=".3" stroke="${V.W}" stroke-width="2"/><rect x="40" y="30" width="${W}" height="${H}" fill="${V.B}" fill-opacity=".25" stroke="none"/>${V.L(40,30,40,30+H,V.W,2)}${V.L(40+W,30,40+W,30+H,V.W,2)}<ellipse cx="${40+W/2}" cy="30" rx="${W/2}" ry="${e}" fill="${V.Y}" fill-opacity=".45" stroke="${V.W}" stroke-width="2"/>${V.L(40+W/2,30,40+W,30,V.R,2)}${V.T(40+W*.75,24,'r = '+p.r,{fs:13,c:V.R})}${V.T(40+W+24,30+H/2,'h = '+p.h,{fs:13,c:V.Y})}`);
  const cone = V.svg(W+60, H+70, `<ellipse cx="${30+W/2}" cy="${30+H}" rx="${W/2}" ry="${e}" fill="${V.G}" fill-opacity=".3" stroke="${V.W}" stroke-width="2"/><path d="M30 ${30+H} L${30+W/2} 20 L${30+W} ${30+H}" fill="${V.G}" fill-opacity=".2" stroke="${V.W}" stroke-width="2"/>${V.L(30+W/2,20,30+W/2,30+H,V.Y,2,'5 4')}`);
  return [cyl, undefined, undefined, row(cyl, cone, `<b style="font-size:22px;align-self:center">圓錐 = 圓柱 × ${F(1,3)}</b>`)]; });
