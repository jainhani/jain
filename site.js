{
  const $ = s => document.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // 건강 이야기: posts.js에 적힌 글을 최신순 카드로 보여줍니다
  const list = $('.posts');
  if (list) {
    const pics = [['산후', 'care-birth.jpg'], ['공진단', 'gj-wonbang.jpg'], ['경옥고', 'gj-gyeongok.jpg'], ['교통', 'car.jpg'], ['추나', 'chuna.jpg'], ['척추', 'pain-back.jpg'], ['허리', 'pain-back.jpg'], ['관절', 'pain-knee.jpg'], ['무릎', 'pain-knee.jpg'], ['다이어트', 'lean.jpg'], ['성장', 'growth.jpg'], ['소화', 'care-digest.jpg'], ['안면', 'care-face.jpg'], ['비염', 'care-nose.jpg'], ['한약', 'herb.jpg'], ['보약', 'herb.jpg']];
    const posts = String(window.POSTS || '').split(/(?=^[ \t]*제목[ \t]*:)/m).map(b => {
      const p = {};
      b.split('\n').forEach(l => { const m = l.match(/^\s*(제목|주소|날짜|분류|소개|사진)\s*:\s*(.*?)\s*$/); if (m) p[m[1]] = m[2]; });
      p.d = (String(p.날짜 || '').match(/\d+/g) || []).slice(0, 3).map((n, i) => n.padStart(i ? 2 : 4, '0')).join('.');
      return p;
    }).filter(p => p.제목 && /^(https?:\/\/|story-[\w-]+\.html$)/.test(p.주소 || '')).sort((a, b) => b.d.localeCompare(a.d) || b.주소.localeCompare(a.주소));
    posts.slice(0, +list.dataset.max || 999).forEach(p => {
      const add = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
      const li = add('li'), a = add('a'), img = add('img');
      a.href = p.주소;
      if (/^http/.test(p.주소)) { a.target = '_blank'; a.rel = 'noopener'; }
      const hit = pics.find(x => (p.분류 || '').includes(x[0])) || pics.find(x => p.제목.includes(x[0]));
      const base = hit ? hit[1] : 'room-lobby.jpg';
      img.alt = ''; img.loading = 'lazy'; img.src = p.사진 || base;
      img.onerror = () => { img.onerror = null; img.src = base; };
      a.append(img);
      if (p.분류) a.append(add('p', 'cat', p.분류));
      a.append(add('h3', '', p.제목));
      if (p.소개) a.append(add('p', 'sum', p.소개));
      if (p.d) a.append(add('time', '', p.d));
      li.append(a); list.append(li);
    });
    const sec = $('#story');
    if (sec && posts.length) sec.hidden = false;
  }

  // 휴대폰 메뉴
  const top = $('.top'), btn = $('.tog'), menu = $('#menu');
  const paint = () => top.classList.toggle('solid', scrollY > 40 || menu.classList.contains('on'));
  const set = on => { menu.classList.toggle('on', on); btn.setAttribute('aria-expanded', on); btn.textContent = on ? '닫기' : '메뉴'; paint(); };
  btn.addEventListener('click', () => set(!menu.classList.contains('on')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('on')) { set(false); btn.focus(); } });
  addEventListener('scroll', paint, { passive: true });
  paint();

  // 첫 화면 슬라이드: 7초마다 넘어가고, 멈춤 버튼을 누르거나 직접 넘기면 멈춥니다.
  const slides = $('#slides');
  if (slides) {
    const pause = $('#pause'), dots = [...document.querySelectorAll('.dot')];
    let auto = !calm;
    const cur = () => Math.round(slides.scrollLeft / slides.clientWidth);
    const go = i => slides.scrollTo({ left: i * slides.clientWidth, behavior: calm ? 'auto' : 'smooth' });
    const mark = () => dots.forEach((d, i) => i === cur() ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
    const play = on => { auto = on; pause.classList.toggle('off', !on); pause.setAttribute('aria-label', on ? '자동 넘김 멈추기' : '자동 넘김 시작'); };
    pause.addEventListener('click', () => play(!auto));
    dots.forEach((d, i) => d.addEventListener('click', () => { play(false); go(i); }));
    slides.addEventListener('pointerdown', () => play(false));
    slides.addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) play(false); });
    slides.addEventListener('scroll', mark, { passive: true });
    setInterval(() => { if (auto && !document.hidden && scrollY < 400) go((cur() + 1) % dots.length); }, 7000);
    $('#ctl').hidden = false; play(auto); mark();
  }

  // 오늘의 진료시간(한국 시각)과 휴진 안내
  // 휴진: 1월 1일, 설 연휴 3일(음력 섣달그믐~1월 2일), 추석 연휴 3일(음력 8월 14~16일)
  // 음력은 브라우저의 한국 음력 달력으로 계산하므로 해마다 고칠 필요가 없습니다.
  const now = $('#now');
  if (now) {
    const DAY = 864e5, today = Date.now() + 9 * 36e5, week = '일월화수목금토';
    const at = n => new Date(today + n * DAY);
    let lunar = () => '';
    try {
      const f = new Intl.DateTimeFormat('en-u-ca-dangi', { month: 'numeric', day: 'numeric', timeZone: 'UTC' });
      if (f.resolvedOptions().calendar === 'dangi') lunar = d => {
        const p = f.formatToParts(d), v = t => p.find(x => x.type === t).value;
        return v('month') + '/' + v('day');
      };
    } catch (e) {}
    const closed = d => {
      if (d.getUTCMonth() === 0 && d.getUTCDate() === 1) return '신정';
      if (['1/1', '1/2'].includes(lunar(d)) || lunar(new Date(+d + DAY)) === '1/1') return '설 연휴';
      if (['8/14', '8/15', '8/16'].includes(lunar(d))) return '추석 연휴';
      return '';
    };
    const label = d => `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${week[d.getUTCDay()]})`;
    const day = at(0).getUTCDay(), off = closed(at(0));
    const row = off ? $('.week .off') : [...document.querySelectorAll('.week [data-d]')].find(r => r.dataset.d.split(' ').includes(String(day)));
    row.classList.add('today');
    const b = now.querySelector('b'), note = now.querySelector('span');
    if (off) {
      let n = 1;
      while (closed(at(n))) n++;
      b.textContent = `오늘은 ${off} 휴진입니다`;
      note.textContent = `${label(at(n))}부터 진료합니다.`;
    } else {
      b.textContent = `오늘 ${week[day]}요일 ${row.cells[1].firstChild.textContent}`;
      note.textContent = day % 6 ? '공휴일이면 09:30~15:00에 진료합니다.' : '점심시간 없이 진료합니다.';
      // 휴진 2주 전부터 미리 알립니다.
      let s = 1;
      while (s <= 14 && !closed(at(s))) s++;
      if (s <= 14) {
        let e = s;
        while (closed(at(e + 1))) e++;
        const p = document.createElement('em');
        p.textContent = e > s ? `${label(at(s))}부터 ${label(at(e))}까지 ${closed(at(s))} 휴진입니다.` : `${label(at(s))}은 ${closed(at(s))} 휴진입니다.`;
        now.append(p);
      }
    }

    // 휴진 안내 창: 휴진 2주 전부터 휴진이 끝날 때까지 띄웁니다.
    let from = 0;
    while (from <= 14 && !closed(at(from))) from++;
    if (from <= 14) {
      let to = from;
      while (closed(at(to + 1))) to++;
      const name = closed(at(from)), key = 'jain-pop-' + at(from).getUTCFullYear() + name, pop = $('#pop');
      let hideUntil = 0;
      try { hideUntil = Number(localStorage.getItem(key)) || 0; } catch (e) {}
      pop.querySelector('h2').textContent = `${name} 진료 안내`;
      const line = (t, d, c) => {
        const box = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.textContent = t; dd.textContent = d; if (c) box.className = c;
        box.append(dt, dd); pop.querySelector('dl').append(box);
      };
      for (let n = from; n <= to; n++) line(label(at(n)), '휴진', 'rest');
      line(label(at(to + 1)), '진료 시작');
      pop.hidden = Date.now() < hideUntil;
      pop.addEventListener('click', e => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn.dataset.days) try { localStorage.setItem(key, Date.now() + btn.dataset.days * DAY); } catch (e) {}
        pop.hidden = true;
      });
    }
  }
}
