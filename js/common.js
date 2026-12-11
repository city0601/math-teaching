// 獺獺老師的數學教室 — 共用工具
(function(){
  const LS = 'otterMath.v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch(e){ return {}; } };
  const save = d => localStorage.setItem(LS, JSON.stringify(d));

  const App = window.App = {
    data: load(),
    save(){ save(this.data); },
    get stars(){ return this.data.stars || 0; },
    addStars(n){ this.data.stars = this.stars + n; this.save(); this.refreshStars(); },
    refreshStars(){ document.querySelectorAll('[data-stars]').forEach(e => e.textContent = this.stars); },
    record(kind, key, value){ // 記錄測驗分數 / 遊戲成績 / 看過的概念
      this.data[kind] = this.data[kind] || {};
      const old = this.data[kind][key];
      if (typeof value === 'number') { if (old === undefined || value > old) this.data[kind][key] = value; }
      else this.data[kind][key] = value;
      this.save();
    },

    // 主題
    initTheme(){
      if (this.data.dark) document.documentElement.classList.add('dark');
    },
    toggleTheme(){
      this.data.dark = !this.data.dark; this.save();
      document.documentElement.classList.toggle('dark', this.data.dark);
    },

    // 語音（瀏覽器內建 TTS）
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

    toast(msg){
      const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
      document.body.appendChild(t); setTimeout(() => t.remove(), 1800);
    },

    // 頂部列
    topbar(title, sub, backHref, backText){
      const h = document.createElement('header'); h.className = 'topbar';
      h.innerHTML = `
        <a class="brand" href="index.html" title="回教室">${App.otter(34)}</a>
        <h1>${title}</h1><span class="sub">${sub||''}</span>
        <span class="spacer"></span>
        <span class="btn small stars" title="答對、完成就會拿到星星">⭐ <b data-stars>${App.stars}</b></span>
        <button class="btn small" id="themeBtn" title="深色／淺色">◐</button>
        ${backHref ? `<a class="btn small" href="${backHref}">← ${backText||'回教室'}</a>` : ''}`;
      document.body.prepend(h);
      h.querySelector('#themeBtn').onclick = () => App.toggleTheme();
    },

    // 吉祥物：水獺老師（原創 SVG）
    otter(size=80, mood='happy'){
      const mouth = mood === 'wow' ? '<ellipse cx="50" cy="64" rx="5" ry="6" fill="#5a3825"/>'
                                   : '<path d="M43 62 Q50 69 57 62" stroke="#5a3825" stroke-width="3" fill="none" stroke-linecap="round"/>';
      return `<svg class="logo" width="${size}" height="${size}" viewBox="0 0 100 100" aria-label="獺獺老師">
        <circle cx="22" cy="26" r="11" fill="#9b6b45" stroke="#3b2a1e" stroke-width="3"/>
        <circle cx="78" cy="26" r="11" fill="#9b6b45" stroke="#3b2a1e" stroke-width="3"/>
        <ellipse cx="50" cy="54" rx="38" ry="36" fill="#b98457" stroke="#3b2a1e" stroke-width="3.5"/>
        <ellipse cx="50" cy="64" rx="22" ry="17" fill="#f3dcc0"/>
        <circle cx="36" cy="47" r="5" fill="#23170f"/><circle cx="64" cy="47" r="5" fill="#23170f"/>
        <circle cx="37.5" cy="45.5" r="1.6" fill="#fff"/><circle cx="65.5" cy="45.5" r="1.6" fill="#fff"/>
        <ellipse cx="50" cy="55" rx="6" ry="4.5" fill="#3b2a1e"/>
        ${mouth}
        <line x1="30" y1="58" x2="16" y2="55" stroke="#3b2a1e" stroke-width="1.6"/><line x1="30" y1="62" x2="16" y2="64" stroke="#3b2a1e" stroke-width="1.6"/>
        <line x1="70" y1="58" x2="84" y2="55" stroke="#3b2a1e" stroke-width="1.6"/><line x1="70" y1="62" x2="84" y2="64" stroke="#3b2a1e" stroke-width="1.6"/>
        <circle cx="27" cy="58" r="4.5" fill="#f2a1a1" opacity=".7"/><circle cx="73" cy="58" r="4.5" fill="#f2a1a1" opacity=".7"/>
        <rect x="30" y="30" width="16" height="11" rx="4" fill="none" stroke="#3b2a1e" stroke-width="2.4"/>
        <rect x="54" y="30" width="16" height="11" rx="4" fill="none" stroke="#3b2a1e" stroke-width="2.4"/>
        <line x1="46" y1="35" x2="54" y2="35" stroke="#3b2a1e" stroke-width="2.4"/>
      </svg>`;
    },

    // 小工具
    rnd(a,b){ return a + Math.floor(Math.random()*(b-a+1)); },
    pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; },
    shuffle(arr){ const a = arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; },
    gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){[a,b]=[b,a%b];} return a; },
    lcm(a,b){ return a/App.gcd(a,b)*b; },
    qs(k){ return new URLSearchParams(location.search).get(k); }
  };
  App.initTheme();
  window.addEventListener('DOMContentLoaded', () => App.refreshStars());
})();
