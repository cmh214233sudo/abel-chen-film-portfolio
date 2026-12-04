(() => {
  'use strict';
  const id = name => document.getElementById(name);
  const one = selector => document.querySelector(selector);
  const root = document.documentElement;
  const hero = id('acquainted'), screen = one('.screen'), story = id('story-panel');
  const opening = one('.opening'), dock = one('.dock'), advance = id('advance');
  const take = window.portfolioTake, films = window.portfolioFilms, video = id('take-video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const short = matchMedia('(max-height: 36rem)');
  const nav = Array.from(document.querySelectorAll('.topnav a'));
  const sections = nav.map(link => document.getElementById(link.hash.slice(1)));
  const viewer = id('viewer'), body = id('dialog-body');
  let desired = 0, progress = 0, scheduled = false, currentSection = '';
  let inShot = true, motion = false, lastProgress = -1, ready = false;
  let mediaTask, playbackSource = take.source, opener, returnY;
  const clamp = value => Math.max(0, Math.min(1, value));
  function blend(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }
  function seek() {
    if (!ready || video.seeking || !motion || document.hidden || !inShot) return;
    const time = Math.min(desired, video.duration - .04);
    if (Math.abs(video.currentTime - time) >= .035) video.currentTime = time;
  }
  function loadMedia() {
    if (mediaTask) return mediaTask;
    mediaTask = (async () => {
      if (location.protocol.startsWith('http')) {
        try {
          const response = await fetch(take.source);
          if (response.ok) playbackSource = URL.createObjectURL(await response.blob());
        } catch { /* The direct media URL remains usable. */ }
      }
      video.src = playbackSource;
      video.load();
      return playbackSource;
    })();
    return mediaTask;
  }
  function render() {
    scheduled = false;
    if (document.hidden) return;
    const header = one('.mast').offsetHeight;
    const section = [...sections].reverse().find(s => s.getBoundingClientRect().top <= header + innerHeight * .28) || hero;
    if (currentSection !== section.id) {
      currentSection = section.id;
      nav.forEach(link => {
        if (link.hash === '#' + currentSection) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    if (!inShot || !motion) return;
    const travel = Math.max(1, hero.offsetHeight - screen.offsetHeight);
    progress = clamp((header - hero.getBoundingClientRect().top) / travel);
    if (Math.abs(progress - lastProgress) < .0001) return;
    lastProgress = progress;
    const incoming = blend((progress - .42) / .20);
    const outgoing = 1 - blend((progress - .08) / .23);
    screen.style.setProperty('--opening', outgoing);
    screen.style.setProperty('--story', incoming);
    screen.style.setProperty('--video', ready ? blend(progress / .10) : 0);
    screen.style.setProperty('--progress', progress);
    story.toggleAttribute('data-visible', incoming > 0);
    story.inert = incoming < .45;
    story.setAttribute('aria-hidden', String(story.inert));
    opening.inert = dock.inert = outgoing < .45;
    advance.lastElementChild.textContent = progress < .55 ? '滚动推进镜头' : '进入人物';
    id('shot-time').textContent = '00:' + String(Math.round(progress * take.duration)).padStart(2, '0');
    desired = progress * take.duration;
    seek();
  }
  function requestRender() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(render);
    }
  }
  function applyMotion() {
    const header = one('.mast').offsetHeight;
    root.style.setProperty('--mast', header + 'px');
    const textHeight = dock.offsetHeight + one('.credits').offsetHeight + id('film-title').offsetHeight;
    motion = !reduced.matches && !short.matches && innerHeight - header > textHeight + 96
      && innerHeight - header > story.scrollHeight + 72;
    root.classList.toggle('motion', motion);
    if (!motion) {
      opening.inert = dock.inert = story.inert = false;
      story.setAttribute('aria-hidden', 'false');
      ['--opening','--story','--video','--progress'].forEach(key => screen.style.removeProperty(key));
    } else if (inShot) loadMedia();
    lastProgress = -1;
    requestRender();
  }
  new IntersectionObserver(([entry]) => {
    inShot = entry.isIntersecting;
    if (inShot && motion) loadMedia();
    lastProgress = -1;
    requestRender();
  }).observe(hero);
  video.addEventListener('loadeddata', () => { ready = true; lastProgress = -1; requestRender(); });
  video.addEventListener('seeked', seek);
  video.addEventListener('error', () => { ready = false; screen.style.setProperty('--video', 0); });
  addEventListener('scroll', requestRender, {passive:true});
  addEventListener('resize', applyMotion);
  reduced.addEventListener('change', applyMotion);
  document.addEventListener('visibilitychange', () => { lastProgress = -1; requestRender(); });
  advance.addEventListener('click', () => {
    if (progress >= .55) { location.hash = 'characters'; return; }
    const destination = scrollY + hero.getBoundingClientRect().top - one('.mast').offsetHeight
      + (hero.offsetHeight - screen.offsetHeight) * .82;
    scrollTo({top:destination, behavior:'smooth'});
  });
  const profiles = {lin:'LIN YOUNING', peng:'PENG WEIDUO'};
  function selectProfile(name) {
    for (const key of Object.keys(profiles)) {
      const selected = name === key, tab = id('tab-' + key);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      id('bio-' + key).hidden = id('face-' + key).hidden = !selected;
    }
    id('roman-name').textContent = profiles[name];
  }
  function setProfile(name) {
    selectProfile(name);
    history.replaceState(history.state, '', '#character-' + name);
  }
  for (const key of Object.keys(profiles)) {
    const tab = id('tab-' + key);
    tab.addEventListener('click', () => setProfile(key));
    tab.addEventListener('keydown', e => {
      const next = {ArrowLeft:key === 'lin' ? 'peng' : 'lin', ArrowRight:key === 'lin' ? 'peng' : 'lin', Home:'lin', End:'peng'}[e.key];
      if (!next) return;
      e.preventDefault();
      setProfile(next);
      id('tab-' + next).focus();
    });
  }
  function make(tag, value, className) {
    const result = document.createElement(tag);
    if (value) result.textContent = value;
    if (className) result.className = className;
    return result;
  }
  function show(title, items) {
    if (!viewer.open) opener = document.activeElement;
    id('dialog-title').textContent = title;
    body.replaceChildren(...items);
    if (!viewer.open) viewer.showModal();
    id('close').focus({preventScroll:true});
  }
  function showExcerpt() {
    const player = make('video');
    player.controls = player.playsInline = true;
    player.poster = 'media/take-opening.webp';
    player.src = playbackSource;
    player.setAttribute('aria-label', '半生，带原声与画内字幕的十六秒节选');
    const status = make('p', '正在载入原片节选…', 'viewer-copy');
    status.setAttribute('role', 'status');
    player.addEventListener('loadeddata', () => { status.hidden = true; });
    player.addEventListener('error', () => { status.hidden = false; status.textContent = '节选载入失败，请关闭后重试。'; });
    const caption = make('p', '原片 20:49.60 至 21:05.60。林佑宁把手机举到彭维铎面前，镜头从手机移向两个人。', 'viewer-copy');
    show('半生 / 原片节选', [player, status, caption]);
    player.play().catch(() => {});
  }
  one('[data-play]').addEventListener('click', showExcerpt);
  function detail(film) {
    const still = make('img');
    still.src = film.detailImage;
    still.alt = '《' + film.native + '》剧照';
    const items = [still, make('p', [film.year, film.format, film.runtime].join(' / '), 'film-spec'), make('p', film.synopsis, 'viewer-copy')];
    if (film.note) items.push(make('p', film.note, 'viewer-copy'));
    show(film.native + ' / ' + film.title, items);
  }
  for (const film of films) {
    const card = make('article', '', 'project');
    const link = make('a', '', 'project-link');
    link.href = '#film-' + film.id;
    link.id = 'work-' + film.id;
    link.setAttribute('aria-haspopup', 'dialog');
    const still = make('img');
    still.src = film.image;
    still.alt = '';
    still.loading = 'lazy';
    still.width = 900;
    still.height = 450;
    const line = make('div', '', 'project-line');
    const mark = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    mark.setAttribute('class', 'icon');
    mark.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(mark.namespaceURI, 'use');
    use.setAttribute('href', '#i-up');
    mark.append(use);
    line.append(make('h3', film.native, 'project-name'), mark);
    const en = make('span', film.title, 'project-en');
    en.lang = 'en';
    link.append(still, line, en);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      returnY = scrollY;
      history.pushState({filmDialog:true}, '', link.hash);
      detail(film);
    });
    card.append(link, make('span', [film.year, film.format, film.runtime].join(' / '), 'project-meta'), make('p', film.synopsis, 'project-desc'));
    id('film-list').append(card);
  }
  function route() {
    const hash = location.hash.slice(1);
    const film = films.find(f => hash === 'film-' + f.id || (hash === f.id && f.id !== 'acquainted'));
    if (film) {
      id('work-' + film.id).scrollIntoView({block:'center'});
      detail(film);
    } else {
      const restored = viewer.open && Number.isFinite(returnY);
      if (viewer.open) viewer.close();
      if (restored) { scrollTo(0, returnY); returnY = undefined; }
      const name = hash.replace(/^character-/, '');
      if (!restored && hash.startsWith('character-') && Object.hasOwn(profiles, name)) {
        selectProfile(name);
        id('characters').scrollIntoView();
      }
    }
    requestRender();
  }
  function closeViewer() {
    if (history.state?.filmDialog) { history.back(); return; }
    if (films.some(f => location.hash === '#film-' + f.id || (f.id !== 'acquainted' && location.hash === '#' + f.id))) {
      history.replaceState(null, '', '#works');
    }
    viewer.close();
  }
  id('close').addEventListener('click', closeViewer);
  viewer.addEventListener('cancel', e => { e.preventDefault(); closeViewer(); });
  viewer.addEventListener('click', e => {
    if (e.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) closeViewer();
  });
  viewer.addEventListener('close', () => { body.querySelector('video')?.pause(); body.replaceChildren(); opener?.focus({preventScroll:true}); });
  addEventListener('hashchange', route);
  applyMotion();
  document.fonts.ready.then(applyMotion);
  route();
})();
