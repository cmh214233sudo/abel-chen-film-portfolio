(() => {
  "use strict";
  const films = window.portfolioFilms;
  const takeConfig = window.portfolioTake;
  const $ = id => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 650px)");
  const rail = $("rail"), dialog = $("panel"), video = $("take");
  const cards = [], planes = [];
  let active = -1, queued = false, progress = 0, usingVideo = false, returnFocus;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  films.forEach((film, index) => {
    const still = element("img","plane");
    still.alt = ""; still.src = film.image;
    still.fetchPriority = index === 0 ? "high" : "auto";
    $("planes").append(still); planes.push(still);
    const card = element("button");
    card.type = "button";
    card.setAttribute("aria-label","浏览《" + film.native + "》");
    const thumbnail = element("img","thumb");
    thumbnail.src = film.image; thumbnail.alt = "";
    const label = element("span","rail-copy");
    label.append(element("b","",film.title),element("small","",film.native));
    card.append(thumbnail,label);
    card.addEventListener("click",() => goTo(index));
    card.addEventListener("keydown", event => {
      const keys = {ArrowLeft:Math.max(0,index-1), ArrowRight:Math.min(films.length-1,index+1), Home:0, End:films.length-1};
      if (!(event.key in keys)) return;
      event.preventDefault(); const next = keys[event.key];
      cards[next].focus({preventScroll:true}); goTo(next);
    });
    rail.append(card); cards.push(card);
  });
  const clamp = value => Math.max(0,Math.min(1,value));
  function maxScroll() {return Math.max(1,document.documentElement.scrollHeight-window.innerHeight);}
  function goTo(index, instant=false) {
    const position = maxScroll()*index/(films.length-1);
    const jump = instant || reduce.matches;
    window.scrollTo({top:position,behavior:jump?"instant":"smooth"});
    if (jump) paint();
    history.replaceState(null,"","#"+films[index].id);
  }
  function seek() {
    if (!usingVideo || video.seeking || !Number.isFinite(video.duration)) return;
    const end = Math.max(0,video.duration-.06);
    const cues = takeConfig.cues;
    const frame = (reduce.matches?active:progress*(films.length-1));
    const left = Math.floor(frame);
    let time = end*frame/(films.length-1);
    if (cues.length === films.length && cues.every((n,i)=>Number.isFinite(n)&&n>=0&&n<=video.duration&&(!i||n>=cues[i-1]))) {
      const right = Math.min(left+1,films.length-1);
      time = Math.min(end,cues[left]+(cues[right]-cues[left])*(frame-left));
    }
    if (Math.abs(video.currentTime-time)>.045) video.currentTime=time;
  }
  function paint() {
    queued = false;
    progress = clamp(window.scrollY/maxScroll());
    const frame = progress*(films.length-1), next = Math.round(frame);
    // Let the outgoing title leave the frame before the incoming title appears.
    const distance = Math.abs(frame-next);
    const visibility = reduce.matches ? 1 : clamp((.5-distance)/.11);
    document.querySelector(".intro").style.setProperty("--caption-alpha",String(visibility));
    if (next !== active) {
      active = next; const film=films[next];
      $("film-title").textContent = film.title;
      $("native-title").textContent = film.native;
      $("category").textContent = film.category; $("format").textContent = film.format;
      $("counter").textContent = String(next+1).padStart(2,"0")+" / "+String(films.length).padStart(2,"0");
      cards.forEach((card,i)=>card.setAttribute("aria-current",String(i===next)));
    }
    planes.forEach((still,i) => {
      const offset = frame-i;
      const opacity = reduce.matches ? Number(i===active) : (i===0?1:clamp((offset+.75)/.5));
      // Upper layers fade in over the fully opaque preceding shot.
      still.style.opacity = opacity;
      still.style.setProperty("--focus",mobile.matches?films[i].mobileFocus:films[i].focus);
      const travel = Math.max(-1,Math.min(1,offset));
      still.style.transform = reduce.matches?"none":"scale("+(1.035+(travel+1)*.024)+") translateX("+(-travel*1.45)+"%)";
    });
    document.body.classList.toggle("at-end",progress>.985);
    seek();
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(paint);}}
  ["scroll","resize"].forEach(type=>window.addEventListener(type,schedule,{passive:true}));
  reduce.addEventListener("change",schedule); mobile.addEventListener("change",schedule);
  function fromHash(){const i=films.findIndex(f=>"#"+f.id===location.hash);if(i>=0)goTo(i,true);}
  window.addEventListener("hashchange",fromHash);
  document.querySelector(".identity").addEventListener("click",e=>{e.preventDefault();goTo(0);});
  $("works").addEventListener("click",()=>{cards[active].focus({preventScroll:true});});

  function openPanel(label, children) {
    returnFocus=document.activeElement;
    $("panel-label").textContent=label;
    $("panel-body").replaceChildren(...children);
    dialog.showModal();
    $("close").focus({preventScroll:true});
  }
  $("details").addEventListener("click",()=>{
    const film=films[active], picture=element("img","panel-image");
    picture.src=film.detailImage || film.image; picture.alt="《"+film.native+"》剧照";picture.style.objectPosition=film.focus;
    const box=element("div","panel-text"),title=element("h2","panel-title",film.title);
    title.id="panel-title";
    box.append(title,element("h3","",film.native),element("p","meta",[film.year,film.format,film.runtime].filter(Boolean).join("　/　")),element("p","",film.synopsis));
    if (film.note) box.append(element("p","",film.note));
    if (film.watch) {
      const link=element("a","panel-link","观看影片");link.href=film.watch;link.target="_blank";link.rel="noopener noreferrer";box.append(link);
    }
    openPanel("FILM NOTES",[picture,box]);
  });
  $("about").addEventListener("click",()=>{
    const box=element("div","panel-text"),title=element("h2","panel-title","ABEL CHEN");
    title.id="panel-title";
    box.append(title,element("h3","","陈泽熙"),element("p","meta","导演　/　Filmmaker"),element("p","","我在加州大学尔湾分校学习电影与媒体。十三岁开始，我慢慢给一座虚构的城市画出了轮廓，后来给它起名叫银谷。《半生》和《交接》都发生在那里。"),element("p","","小时候和父亲一起看《变形金刚》，我一直记得那些看起来很熟悉的街道。我也想在自己的电影里造出这样的地方，让人觉得转过街角还有别人的生活。"));
    openPanel("ABOUT THE FILMMAKER",[box]);
  });
  $("close").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
  dialog.addEventListener("close",()=>returnFocus?.focus({preventScroll:true}));
  if (takeConfig.source) {
    video.addEventListener("loadeddata",()=>{usingVideo=true;video.hidden=false;schedule();});
    video.addEventListener("seeked",seek);
    video.addEventListener("error",()=>{usingVideo=false;video.hidden=true;});
    video.src=takeConfig.source;video.preload="auto";video.load();
  }
  fromHash();paint();
})();
