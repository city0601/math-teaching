// 獺獺老師的數學教室 — 共用工具（v2）
(function(){
  const LS = 'otterMath.v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch(e){ return {}; } };

  // 字體（粉圓體 + 思源黑體）
  if (!document.querySelector('link[data-fonts]')){
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.fonts = 1;
    l.href = 'https://fonts.googleapis.com/css2?family=Huninn&family=Noto+Sans+TC:wght@400;700;900&display=swap';
    document.head.appendChild(l);
  }

  let actx = null;
  const tone = (freq, dur=.12, type='sine', vol=.15, delay=0) => {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime + delay, o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t+.01); g.gain.exponentialRampToValueAtTime(.001, t+dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t+dur+.02);
    } catch(e){}
  };

  const App = window.App = {
    data: load(),
    save(){ localStorage.setItem(LS, JSON.stringify(this.data)); },
    get stars(){ return this.data.stars || 0; },
    addStars(n, from){
      this.data.stars = this.stars + n; this.save();
      const target = document.querySelector('[data-stars]');
      if (target && n > 0){
        const tr = target.getBoundingClientRect();
        const sx = from ? from.x : innerWidth/2, sy = from ? from.y : innerHeight/2;
        for (let i=0;i<Math.min(n,6);i++){
          const s = document.createElement('div'); s.className = 'star-fly'; s.textContent = '⭐';
          s.style.left = sx+'px'; s.style.top = sy+'px'; document.body.appendChild(s);
          setTimeout(() => { s.style.left = tr.left+'px'; s.style.top = tr.top+'px'; s.style.transform = 'scale(.5)'; s.style.opacity = '.3'; }, 30 + i*90);
          setTimeout(() => { s.remove(); this.refreshStars(); target.parentElement.classList.remove('wiggle'); void target.offsetWidth; target.parentElement.classList.add('wiggle'); }, 900 + i*90);
        }
        this.sfx('star');
      } else this.refreshStars();
    },
    refreshStars(){ document.querySelectorAll('[data-stars]').forEach(e => e.textContent = this.stars); },
    record(kind, key, value){
      this.data[kind] = this.data[kind] || {};
      const old = this.data[kind][key];
      if (typeof value === 'number') { if (old === undefined || value > old) this.data[kind][key] = value; }
      else this.data[kind][key] = value;
      this.save();
    },

    initTheme(){ if (this.data.dark) document.documentElement.classList.add('dark'); },
    toggleTheme(){ this.data.dark = !this.data.dark; this.save(); document.documentElement.classList.toggle('dark', this.data.dark); },

    // 音效（Web Audio 合成，不需要音檔）
    get soundOn(){ return this.data.sound !== false; },
    sfx(kind){
      if (!this.soundOn) return;
      const P = {
        click:[[660,.06,'triangle',.08]],
        ok:[[660,.1,'triangle'],[880,.14,'triangle',.15,.08]],
        no:[[220,.18,'sawtooth',.07],[180,.2,'sawtooth',.06,.1]],
        star:[[988,.08,'sine',.1],[1319,.12,'sine',.1,.07]],
        step:[[520,.05,'sine',.06]],
        win:[[523,.12,'triangle'],[659,.12,'triangle',.15,.1],[784,.12,'triangle',.15,.2],[1047,.3,'triangle',.15,.3]]
      }[kind] || [];
      P.forEach(([f,d,t,v,dl]) => tone(f,d,t,v,dl));
    },
    toggleSound(){ this.data.sound = !this.soundOn; this.save(); document.querySelectorAll('[data-sound]').forEach(b => b.textContent = this.soundOn ? '🔊' : '🔇'); },

    // 彩帶
    confetti(n=140){
      const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
      const x = c.getContext('2d'), cols = ['#ffb238','#2fa58a','#ff7a59','#5b8def','#ffd76b','#c07cf0'];
      const P = Array.from({length:n}, () => ({ x:innerWidth/2 + (Math.random()-.5)*200, y:innerHeight*.35, vx:(Math.random()-.5)*14, vy:-Math.random()*14-4,
        r:Math.random()*Math.PI, vr:(Math.random()-.5)*.3, w:6+Math.random()*7, h:8+Math.random()*8, c:App.pick(cols) }));
      let f = 0;
      (function tick(){
        x.clearRect(0,0,c.width,c.height);
        P.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
          x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w/2,-p.h/2,p.w,p.h); x.restore(); });
        if (++f < 150) requestAnimationFrame(tick); else c.remove();
      })();
    },

    voiceOn: true,
    speak(text){
      if (!this.voiceOn || !('speechSynthesis' in window) || !text) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g,'').replace(/×/g,'乘').replace(/÷/g,'除以').replace(/−/g,'減').replace(/＝|=/g,'等於'));
      u.lang = 'zh-TW'; u.rate = 1.0;
      const v = speechSynthesis.getVoices().find(v => /zh[-_]TW/i.test(v.lang));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    },
    stopSpeak(){ if ('speechSynthesis' in window) speechSynthesis.cancel(); },

    toast(msg){ const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 1900); },

    topbar(title, sub, backHref, backText){
      const h = document.createElement('header'); h.className = 'topbar';
      h.innerHTML = `
        <a class="brand" href="index.html" title="回教室">${App.otter(40)}</a>
        <h1>${title}</h1><span class="sub">${sub||''}</span>
        <span class="spacer"></span>
        <span class="btn small stars" title="看完概念、答對題目都會拿到星星">⭐ <b data-stars>${App.stars}</b></span>
        <button class="btn small icon" data-sound title="音效開關">${App.soundOn?'🔊':'🔇'}</button>
        <button class="btn small icon" id="themeBtn" title="深色／淺色">🌙</button>
        ${backHref ? `<a class="btn small" href="${backHref}">← ${backText||'回教室'}</a>` : ''}`;
      document.body.prepend(h);
      h.querySelector('#themeBtn').onclick = () => App.toggleTheme();
      h.querySelector('[data-sound]').onclick = () => App.toggleSound();
    },
    heroBand(title, text, mood='happy'){
      return `<div class="hero-band"><div class="mascot">${App.otter(86, mood)}</div><div class="t"><h2>${title}</h2><p>${text}</p></div></div>`;
    },

    otter(size=80, mood='happy'){
      const mouth = mood === 'wow' ? '<ellipse cx="50" cy="65" rx="5.5" ry="6.5" fill="#5a3825"/><ellipse cx="50" cy="67" rx="3" ry="2.5" fill="#ff8f8f"/>'
                                   : '<path d="M42 62 Q50 71 58 62" stroke="#5a3825" stroke-width="3.2" fill="#ff9d9d" stroke-linecap="round" stroke-linejoin="round"/>';
      return `<svg class="logo" width="${size}" height="${size}" viewBox="0 0 100 100" aria-label="獺獺老師">
        <circle cx="21" cy="27" r="11" fill="#9b6b45" stroke="#3a2a20" stroke-width="3.5"/><circle cx="21" cy="27" r="5" fill="#e8b98f"/>
        <circle cx="79" cy="27" r="11" fill="#9b6b45" stroke="#3a2a20" stroke-width="3.5"/><circle cx="79" cy="27" r="5" fill="#e8b98f"/>
        <ellipse cx="50" cy="55" rx="38" ry="36" fill="#b98457" stroke="#3a2a20" stroke-width="3.8"/>
        <ellipse cx="50" cy="64" rx="23" ry="18" fill="#f6e2c8"/>
        <circle cx="37" cy="46" r="5.2" fill="#23170f"/><circle cx="63" cy="46" r="5.2" fill="#23170f"/>
        <circle cx="38.6" cy="44.4" r="1.8" fill="#fff"/><circle cx="64.6" cy="44.4" r="1.8" fill="#fff"/>
        <ellipse cx="50" cy="55" rx="6.5" ry="4.8" fill="#3a2a20"/><ellipse cx="48" cy="53.5" rx="2" ry="1.2" fill="#fff" opacity=".6"/>
        ${mouth}
        <circle cx="27" cy="59" r="5" fill="#f2a1a1" opacity=".75"/><circle cx="73" cy="59" r="5" fill="#f2a1a1" opacity=".75"/>
        <rect x="29" y="38" width="17" height="15" rx="6" fill="none" stroke="#3a2a20" stroke-width="2.6"/>
        <rect x="54" y="38" width="17" height="15" rx="6" fill="none" stroke="#3a2a20" stroke-width="2.6"/>
        <line x1="46" y1="44" x2="54" y2="44" stroke="#3a2a20" stroke-width="2.6"/>
        <path d="M38 22 Q50 14 62 22" stroke="#7c5129" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>`;
    },

    rnd(a,b){ return a + Math.floor(Math.random()*(b-a+1)); },
    pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; },
    shuffle(arr){ const a = arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; },
    gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){[a,b]=[b,a%b];} return a; },
    lcm(a,b){ return a/App.gcd(a,b)*b; },
    qs(k){ return new URLSearchParams(location.search).get(k); }
  };
  App.initTheme();
  window.addEventListener('DOMContentLoaded', () => App.refreshStars());
  // 所有按鈕點擊音
  document.addEventListener('click', e => { if (e.target.closest('.btn, .tabs button, .cbtn')) App.sfx('click'); }, true);
})();
