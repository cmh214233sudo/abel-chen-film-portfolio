(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const take = window.portfolioTake, films = window.portfolioFilms;
  const hero = byId('acquainted'), screen = hero.querySelector('.screen'), title = hero.querySelector('.lockup');
  const story = byId('story-panel'), video = byId('take-video'), advance = byId('advance');
  const dialog = byId('viewer'), body = byId('dialog-body');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = x => { x = clamp(x); return x*x*(3-2*x); };
  let desired = 0, videoReady = false, progress = 0, playbackSource = take.source;
  let returnFocus;
  function seek() {
    if (!videoReady || video.seeking || !Number.isFinite(video.duration)) return;
    const time = Math.min(Math.max(0,video.duration-0.04),desired);
    if (Math.abs(video.currentTime-time) >= 0.035) video.currentTime = time;
  }
  function render() {
    const rect = hero.getBoundingClientRect(), travel = Math.max(1,hero.offsetHeight-screen.offsetHeight);
    progress = clamp(-rect.top/travel);
    const fixed = reduce.matches, hideTitle = fixed ? +(progress>.35) : smooth((progress-.08)/.36);
    const showStory = fixed ? +(progress>.35) : smooth((progress-.35)/.24);
    screen.style.setProperty('--t',progress);
    screen.style.setProperty('--title-scale',fixed?1:1+hideTitle*.38);
    screen.style.setProperty('--title-opacity',1-hideTitle);
    screen.style.setProperty('--info-opacity',1-hideTitle);
    screen.style.setProperty('--info-y',(fixed?0:hideTitle*26)+'px');
    screen.style.setProperty('--story-opacity',showStory);
    screen.style.setProperty('--story-y',(fixed?0:(1-showStory)*35)+'px');
    story.classList.toggle('revealed',showStory>.005);
    story.setAttribute('aria-hidden',String(showStory<.15));
    title.inert = hideTitle>.9;
    const label=progress<.52?'滚动推进镜头':'进入人物';
    if (advance.lastElementChild.textContent!==label) advance.lastElementChild.textContent=label;
    desired=(fixed?(progress>.35?1:0):progress)*take.duration;
    seek();
    const section = byId('works').getBoundingClientRect().top<innerHeight*.48?'works':
      byId('characters').getBoundingClientRect().top<innerHeight*.48?'characters':'acquainted';
    document.querySelectorAll('.topnav a').forEach(link=>{
      if (link.hash==='#'+section) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  document.addEventListener('scroll',render,{passive:true,capture:true});
  document.addEventListener('scrollend',render,{passive:true});
  addEventListener('resize',render);reduce.addEventListener('change',render);
  video.addEventListener('loadeddata',()=>{videoReady=true;render();});
  video.addEventListener('seeked',seek);video.addEventListener('error',()=>{videoReady=false;video.hidden=true;});
  async function loadShot(){
    if(location.protocol==='https:' || location.protocol==='http:'){
      try {
        const response=await fetch(take.source);
        if(response.ok)playbackSource=URL.createObjectURL(await response.blob());
      } catch { /* Direct media loading also works where fetch is restricted. */ }
    }
    video.src=playbackSource;
  }
  loadShot();
  advance.addEventListener('click',()=>{
    if(progress>=.52){byId('characters').scrollIntoView({behavior:reduce.matches?'instant':'smooth'});return;}
    const top=scrollY+hero.getBoundingClientRect().top+(hero.offsetHeight-screen.offsetHeight)*.82;
    scrollTo({top,behavior:reduce.matches?'instant':'smooth'});
    render();
  });
  const people=['lin','peng'];
  function select(name){
    people.forEach(id=>{const on=id===name,tab=byId('tab-'+id);
      tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;
      byId('bio-'+id).hidden=!on;byId('face-'+id).classList.toggle('visible',on);
    });
  }
  people.forEach(name=>{
    const tab=byId('tab-'+name);tab.addEventListener('click',()=>select(name));
    tab.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();const next=event.key==='Home'?'lin':event.key==='End'?'peng':people.find(id=>id!==name);
      select(next);byId('tab-'+next).focus();
    });
  });
  function el(tag,text){const n=document.createElement(tag);if(text)n.textContent=text;return n;}
  function open(name,...children){
    returnFocus=document.activeElement;byId('dialog-title').textContent=name;
    body.replaceChildren(...children);dialog.showModal();byId('close').focus({preventScroll:true});
  }
  function play(){
    const player=el('video');player.controls=true;player.playsInline=true;player.src=playbackSource;player.poster='media/take-opening.webp';
    open('《半生》原片节选　20:49.60 至 21:05.60',player);
    player.play().catch(()=>{ /* Native controls remain available. */ });
  }
  document.querySelectorAll('[data-play]').forEach(button=>button.addEventListener('click',play));
  byId('close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{body.querySelector('video')?.pause();body.replaceChildren();returnFocus?.focus({preventScroll:true});});
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const b=dialog.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)dialog.close();});
  byId('about').addEventListener('click',()=>open('陈泽熙 · Abel Chen',el('p','编剧、导演，在加州大学尔湾分校学习电影与媒体。十三岁起，他开始构建虚构城市银谷。《半生》和《交接》都发生在这里。'),el('p','《半生》是他的二十五分钟科幻剧情短片，入围 Flickers’ Rhode Island International Film Festival 科幻类半决选。')));
  function detail(f){
    const still=el('img');still.src=f.detailImage;still.alt='《'+f.native+'》剧照';
    const pieces=[still,el('p',[f.year,f.format,f.runtime].join('　/　')),el('p',f.synopsis)];
    if(f.note)pieces.push(el('p',f.note));
    open(f.native+'　/　'+f.title,...pieces);
  }
  films.forEach(f=>{
    const row=el('button');row.className='film-row';row.type='button';row.id='work-'+f.id;row.setAttribute('aria-haspopup','dialog');
    const still=el('img');still.src=f.image;still.alt='';still.loading='lazy';
    const name=el('div');name.append(el('strong',f.title),el('small',f.native+'　/　'+f.runtime));
    const icon=el('span','↗');icon.className='open';icon.setAttribute('aria-hidden','true');
    row.append(still,name,el('p',f.synopsis),icon);byId('film-list').append(row);
    row.addEventListener('click',()=>detail(f));
  });
  function previousFilmLink(){
    const f=films.slice(1).find(item=>'#'+item.id===location.hash);
    if(f){byId('work-'+f.id).scrollIntoView({block:'center'});if(!dialog.open)detail(f);}
  }
  addEventListener('hashchange',previousFilmLink);previousFilmLink();render();
})();
