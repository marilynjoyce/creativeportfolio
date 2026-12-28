for(const id of ['article-list','network-lines','network-nodes'])document.getElementById(id).replaceChildren();
const {territories, topics, works, filmIds} = window.portfolioData;
const $ = selector => document.querySelector(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const smallScreen = matchMedia('(max-width: 600px)');
const territoryById = new Map(territories.map(t => [t.id, t]));
works.push({id:'second-wonder',title:'Second Naïveté and the Beauty of Post-Critical Wonder',date:'Dec 14, 2026',url:'https://mareomni.substack.com/p/second-naivete-and-the-beauty-of',description:'What it means to believe in magic a second time.',medium:'writing',source:'substack',primary:'life',territories:['life','art'],tags:['wonder','magic','noticing'].map(id=>({id,name:id}))});
const archive=$('#archive');
let previous;
document.querySelectorAll('[href="#transmissions"]').forEach(link=>{
 link.setAttribute('aria-haspopup','dialog');
 link.onclick=e=>{e.preventDefault();previous={...state};clearAll();archive.showModal();archive.scrollTop=0;};
});
function dismiss(){archive.close();Object.assign(state,previous);refresh();}
archive.addEventListener('submit',e=>{e.preventDefault();dismiss()});
archive.oncancel=e=>{e.preventDefault();dismiss()};
const workById = new Map(works.map(w => [w.id, w]));
const films = filmIds.map(id => workById.get(id));
const featuredFilm = workById.get('Dc8Dyfmxz2D');
const tagName = id => topics.find(t => t.id === id)?.name || works.flatMap(w => w.tags).find(t => t.id === id)?.name || id;
const image = work => work.img ? `assets/${work.img}.jpg` : null;
const mediumIcons = {films:'▸',commentary:'↗',music:'♪',gaming:'✳',projects:'⌘',writing:'≡'};
function arrowIcon(direction='out') {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.classList.add('icon-arrow');
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',direction==='down'?'M12 4v16m-7-7 7 7 7-7':'M5 19 19 5M5 5h14v14');svg.append(path);return svg;
}
const sourceNames = {local:'MP4',instagram:'Instagram',tiktok:'TikTok',substack:'Substack'};
const state = {territory:null, topic:null, medium:'all', search:'', limit:12};
let resumeRoomAfterDialog = false;
const dialog = $('#film-dialog');
dialog.setAttribute('aria-labelledby', 'dialog-title');

function makeThumbnail(work, className='work-thumbnail') {
  let el;
  if (image(work)) {el=document.createElement('img');el.src=image(work);el.alt='';el.loading='lazy';}
  else {el=document.createElement('span');el.className='type-thumbnail';el.textContent=mediumIcons[work.medium]||'↗';el.setAttribute('aria-hidden','true');}
  el.classList.add(className);
  el.style.setProperty('--piece-color',territoryById.get(work.primary).color);
  return el;
}
function openWork(work) {
  if(work.source==='substack'){window.open(work.url,'_blank','noopener');return;}
  $('#dialog-title').textContent=work.title;
  $('#dialog-description').textContent=work.description||work.format||'';
  $('#dialog-tags').replaceChildren(...work.tags.map(tag=>{
    const button=document.createElement('button');button.textContent=tag.name;
    button.onclick=()=>{dialog.close();if(archive.open)dismiss();selectTopic(tag.id);$('#atlas').scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth'});};
    return button;
  }));
  const player=document.createElement(work.video?'video':'iframe');
  $('#embed-slot').classList.toggle('tiktok-player',work.source==='tiktok');
  if(work.video){player.src=work.video;player.controls=true;player.autoplay=true;player.playsInline=true;player.preload='metadata';if(image(work))player.poster=image(work);player.setAttribute('aria-label',work.title);}
  else {player.src=work.source==='tiktok'?`https://www.tiktok.com/player/v1/${work.tiktokId}?autoplay=1`:`https://www.instagram.com/p/${work.id}/embed/`;player.title=work.title;player.allow='autoplay; encrypted-media; fullscreen';player.setAttribute('allowfullscreen','');}
  $('#embed-slot').replaceChildren(player);
  $('#original-link').href=work.url;
  $('#original-link').replaceChildren(work.source==='local'?'open film in a new tab ':`open original on ${sourceNames[work.source]} `,arrowIcon());
  $('.embed-note').hidden=!!work.video;
  if(!dialog.open){const room=$('#room-video');resumeRoomAfterDialog=!room.paused;room.pause();dialog.showModal();document.body.style.overflow='hidden';}
}
$('#close-dialog').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{
  $('#embed-slot').replaceChildren();document.body.style.overflow='';
  if(resumeRoomAfterDialog&&!reducedMotion.matches)$('#room-video').play().catch(()=>{});
});
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
});

// Selected films and documentaries share the existing player and topic collection.
function renderFilms(type='all'){
  const starters=[0,1,8,2].map(i=>films[i]);
  const visible=[...starters,...films.filter(f=>!starters.includes(f))].filter(film=>type==='all'||film.filmType===type);
  $('#film-grid').replaceChildren();
  visible.forEach((film,i)=>{
  if(i===0||starters.includes(visible[i-1])!==starters.includes(film)){
    const heading=document.createElement('h3');heading.className='group mono';heading.textContent=starters.includes(film)?'✧  start with these':type==='documentary'?'documentaries':'more films';$('#film-grid').append(heading);
  }
  const button=document.createElement('button');button.className='film-card';button.setAttribute('aria-label',`Watch ${film.title}`);
  const cover=document.createElement('div');cover.className='film-cover';cover.append(makeThumbnail(film,'film-poster'));
  const play=document.createElement('span');play.className='play';play.innerHTML='<span aria-hidden="true"><svg class="icon-play" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m8 5 11 7-11 7Z"/></svg></span>';
  const number=document.createElement('span');number.className='film-number mono';number.textContent=`${String(i+1).padStart(2,'0')} / ${(film.filmType||'short film').toUpperCase()}`;const duration=document.createElement('span');duration.className='runtime mono';duration.textContent='2026  ·  '+['1:05','0:55','0:51','2:59','2:36','1:44','2:53','0:51','1:09','1:12'][films.indexOf(film)];cover.append(play,number,duration);
  const caption=document.createElement('div');caption.className='film-caption';
  const details=document.createElement('div'),title=document.createElement('h3'),tags=document.createElement('p'),arrow=document.createElement('span');
  title.textContent=film.title;tags.className='mono';tags.textContent=film.tags.slice(0,3).map(t=>t.name).join(' / ');arrow.append(arrowIcon());
  const description=document.createElement('p');description.className='film-description';description.textContent=film.description||'';
  details.append(title,description,tags);caption.append(details,arrow);button.append(cover,caption);button.onclick=()=>openWork(film);$('#film-grid').append(button);
  });
  $('#film-count').textContent=`${visible.length} ${type==='documentary'?'documentaries':type==='short film'?'short films':'films'}`;
}
$('#film-filters').addEventListener('click',event=>{
  const button=event.target.closest('button[data-film-type]');
  if(!button)return;
  $('#film-filters').querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  renderFilms(button.dataset.filmType);
});
renderFilms();

// Loop the featured short independently of the catalogue order.
const roomVideo = $('#room-video');
const motionButton = $('#tv-motion');
const tvPoster = $('#tv-poster');
let tvStarted = false;
let tvPlaying = false;
function updateTVControl() {
  motionButton.textContent = '';
  motionButton.setAttribute('aria-label', tvPlaying ? 'Pause TV' : 'Play TV');
}
function showFrame() {
  if (roomVideo.error || roomVideo.paused || roomVideo.readyState < 2) return;
  tvStarted = tvPlaying = true;
  tvPoster.hidden = true;
  updateTVControl();
}
function playTV() {
  if (roomVideo.error) roomVideo.load();
  roomVideo.play().catch(updateTVControl);
}
$('#tv-open').onclick = $('#tv-watch').onclick = () => openWork(featuredFilm);
motionButton.onclick = () => {
  if (!tvPlaying) playTV();
  else roomVideo.pause();
};
roomVideo.addEventListener('playing', () => {
  if (roomVideo.requestVideoFrameCallback) roomVideo.requestVideoFrameCallback(showFrame);
  else showFrame();
});
// WebKit may advance playback without firing a frame callback behind an overlay.
roomVideo.addEventListener('timeupdate', () => {
  if (!tvPlaying && roomVideo.currentTime > 0 && roomVideo.videoWidth) showFrame();
});
roomVideo.addEventListener('pause', () => { tvPlaying = false; updateTVControl(); });
let retryingTV = false;
roomVideo.addEventListener('error', async () => {
  tvPoster.hidden = false;
  tvPlaying = false;
  updateTVControl();
  // Some hosts answer byte ranges with 200. Retry from the complete file so WebKit can seek locally.
  if (retryingTV || roomVideo.src.startsWith('data:') || reducedMotion.matches) return;
  retryingTV = true;
  try {
    const response = await fetch(featuredFilm.video);
    if (!response.ok) return;
    const video = await response.blob();
    if (!roomVideo.error) return;
    roomVideo.src = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(video);
    });
    if (!dialog.open && !reducedMotion.matches) playTV();
  } catch {
    // Keep the still visible and allow a manual retry.
  } finally {
    retryingTV = false;
  }
});
reducedMotion.addEventListener('change', () => { if(reducedMotion.matches) roomVideo.pause(); });
roomVideo.muted = roomVideo.playsInline = true;
roomVideo.autoplay = !reducedMotion.matches;
roomVideo.poster = image(featuredFilm);
roomVideo.style.objectFit = 'contain';
tvPoster.style.cssText = 'position:absolute;inset:0;z-index:1;pointer-events:none';
roomVideo.hidden = motionButton.hidden = false;
$('.tv-play').hidden = true;
roomVideo.src = featuredFilm.video;
updateTVControl();
if (roomVideo.autoplay) playTV();
function retryTV(event) {
  if (tvStarted || reducedMotion.matches || dialog.open || !roomVideo.paused ||
      event.target.closest('#tv-motion,#tv-open,#tv-watch,.film-card,#film-dialog')) return;
  playTV();
}
document.addEventListener('pointerup', retryTV, {passive:true});
document.addEventListener('click', retryTV);

// Reuse the published titles, dates, subtitles, and excerpts without rewriting them.
['article-2','article-0','second-wonder'].map(id=>workById.get(id)).forEach((work,index)=>{
  const link=document.createElement('a');link.className='article paper-sheet';link.href=work.url;link.target='_blank';link.rel='noopener';
  const masthead=document.createElement('div');masthead.className='paper-masthead';
  const date=document.createElement('time');date.className='mono';date.textContent=work.date;
  const parsedDate=new Date(work.date);if(!Number.isNaN(parsedDate.valueOf()))date.dateTime=parsedDate.toISOString().slice(0,10);
  const note=document.createElement('span');note.className='paper-note';note.textContent=String(index+1).padStart(2,'0');note.setAttribute('aria-hidden','true');
  masthead.append(date,note);
  const title=document.createElement('h3');title.textContent=work.title;
  const excerpt=document.createElement('p');excerpt.className='article-subtitle';excerpt.textContent=work.description;
  const read=document.createElement('span');read.className='paper-read';read.append('read ',arrowIcon());
  link.append(masthead,title,excerpt,read);$('#article-list').append(link);
});

function filteredWorks(){
  const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const query=plain(state.search.trim());
  return works.filter(work=>(!state.territory||work.territories.includes(state.territory))&&(!state.topic||work.tags.some(t=>t.id===state.topic))&&(state.medium==='all'||work.medium===state.medium)&&(!query||plain([work.title,work.description,work.medium,...work.tags.map(t=>t.name)].join(' ')).includes(query)));
}
function chooseTerritory(id){state.territory=id;state.topic=null;state.limit=12;refresh();}
function selectTopic(id){state.topic=id;state.territory=null;state.limit=12;refresh();}
function clearAll(){state.territory=null;state.topic=null;state.medium='all';state.search='';state.limit=12;$('#work-search').value='';refresh();}
function renderCollection(items){
  const list=$('#work-list');list.replaceChildren();
  for(const work of items.slice(0,state.limit)){
    const row=document.createElement('article');row.className='work-row';row.style.setProperty('--piece-color',territoryById.get(work.primary).color);
    const main=document.createElement('button');main.className='work-main';main.setAttribute('aria-label',(work.source==='substack'?'Read ':'Watch ')+work.title);main.onclick=()=>openWork(work);main.append(makeThumbnail(work));
    const details=document.createElement('span');details.className='work-body';const title=document.createElement('span');title.className='work-title';title.textContent=work.title;
    const tags=document.createElement('span');tags.className='work-tags';tags.textContent=work.tags.map(t=>t.name).join(' · ');details.append(title,tags);main.append(details);
    const meta=document.createElement('span');meta.className='work-medium mono';meta.textContent=work.medium==='films'?(work.filmType==='documentary'?'documentary':'film'):work.medium;
    const source=document.createElement('a');source.className='work-source';source.href=work.url;source.target='_blank';source.rel='noopener';source.append(sourceNames[work.source]+' ',arrowIcon());source.setAttribute('aria-label',work.source==='local'?'Open '+work.title+' as MP4':work.title+' on '+sourceNames[work.source]);
    row.append(main,meta,source);list.append(row);
  }
  if(!items.length){const empty=document.createElement('div');empty.className='empty-work';empty.textContent='nothing here with those filters. try another combination.';list.append(empty);}
  $('#show-more').hidden=items.length<=state.limit;$('#show-more').replaceChildren(`show more (${items.length-state.limit} left) `,arrowIcon('down'));
  const selection=state.topic?tagName(state.topic):state.territory?territoryById.get(state.territory).name:'all topics';
  $('#result-count').textContent=`${items.length} ${items.length===1?'piece':'pieces'} / ${selection}`;
  $('#clear-filters').hidden=!state.topic&&!state.territory&&state.medium==='all'&&!state.search;
}
$('#show-more').onclick=()=>{state.limit+=12;renderCollection(filteredWorks());};
$('#work-search').addEventListener('input',event=>{state.search=event.target.value;state.limit=12;refresh();});
$('#clear-filters').onclick=clearAll;
for(const territory of territories){const option=document.createElement('option');option.value=territory.id;option.textContent=territory.name;$('#territory-filter').append(option);}
$('#territory-filter').onchange=event=>chooseTerritory(event.target.value==='all'?null:event.target.value);
for(const medium of ['all','films','commentary','music','gaming','projects','writing']){
  const button=document.createElement('button');button.dataset.medium=medium;button.textContent=medium==='all'?'all formats':medium;button.onclick=()=>{state.medium=medium;state.limit=12;refresh();};$('#medium-filters').append(button);
}

// The graph connects topics through shared pieces, rather than a single category.
const nodeData=[...territories.map(t=>({...t,key:'territory:'+t.id,type:'territory'})),...topics.map(t=>({...t,key:'topic:'+t.id,type:'topic',color:territoryById.get(t.territory).color}))];
const nodeElements=new Map(),svg=$('#network-lines'),edges=[];
function svgLine(from,to,cross=false){const line=document.createElementNS('http://www.w3.org/2000/svg','line');line.classList.add(cross?'cross-edge':'cluster-edge');svg.append(line);edges.push({from,to,line});}
for(const territory of territories){svgLine('center','territory:'+territory.id);for(const id of territory.topics)svgLine('territory:'+territory.id,'topic:'+id);}
const topicPairs=new Set();
for(const work of works){const present=topics.filter(topic=>work.tags.some(tag=>tag.id===topic.id));for(let i=0;i<present.length;i++)for(let j=i+1;j<present.length;j++){if(present[i].territory===present[j].territory)continue;const pair=[present[i].id,present[j].id].sort();const key=pair.join('|');if(!topicPairs.has(key)){topicPairs.add(key);svgLine('topic:'+pair[0],'topic:'+pair[1],true);}}}
for(const node of nodeData){
  const button=document.createElement('button');button.className='graph-node '+(node.type==='territory'?'territory-node':'topic-node');if(node.main)button.classList.add('main-territory');button.style.setProperty('--node-color',node.color);button.dataset.node=node.key;button.setAttribute('aria-pressed','false');
  const orb=document.createElement('span');orb.className='orb';orb.setAttribute('aria-hidden','true');const label=document.createElement('span');label.className='node-label';label.textContent=node.name;button.append(orb,label);
  button.onclick=()=>{node.type==='territory'?chooseTerritory(node.id):selectTopic(node.id);$('#topic-panel').scrollIntoView({block:'nearest',behavior:reducedMotion.matches?'instant':'smooth'});};
  button.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')highlight(node.key);});button.addEventListener('pointerleave',()=>highlight());button.addEventListener('focus',()=>highlight(node.key));button.addEventListener('blur',()=>highlight());
  $('#network-nodes').append(button);nodeElements.set(node.key,button);
}
function positionNetwork(){
  const positions=new Map([['center',smallScreen.matches?[50,32]:[49,49]]]);
  nodeData.forEach(node=>{const position=[...(smallScreen.matches?node.mobile:node.position)];
    const pad=(nodeElements.get(node.key).offsetWidth/2+4)*100/$('#network').clientWidth;
    position[0]=Math.min(100-pad,Math.max(pad,position[0]));positions.set(node.key,position);const button=nodeElements.get(node.key);button.style.left=position[0]+'%';button.style.top=position[1]+'%';});
  const center=positions.get('center');$('#network-center').style.left=center[0]+'%';$('#network-center').style.top=center[1]+'%';
  const bounds=svg.getBoundingClientRect();
  nodeElements.forEach((el,k)=>{const o=el.querySelector('.orb').getBoundingClientRect();positions.set(k,[(o.left+o.width/2-bounds.left)*100/bounds.width,(o.top+o.height/2-bounds.top)*100/bounds.height])});
  edges.forEach(({from,to,line})=>{const a=positions.get(from),b=positions.get(to);line.setAttribute('x1',a[0]*10);line.setAttribute('y1',a[1]*6.4);line.setAttribute('x2',b[0]*10);line.setAttribute('y2',b[1]*6.4);});
}
function highlight(hoverKey){
  const key=hoverKey||(state.topic?'topic:'+state.topic:state.territory?'territory:'+state.territory:null);
  const selectedWorks=!key?[]:key.startsWith('topic:')?works.filter(w=>w.tags.some(t=>t.id===key.slice(6))):works.filter(w=>w.territories.includes(key.slice(10)));
  const related=new Set(['center']);if(key)related.add(key);
  selectedWorks.forEach(work=>{work.tags.forEach(tag=>related.add('topic:'+tag.id));work.territories.forEach(id=>related.add('territory:'+id));});
  $('#network').classList.toggle('is-highlighting',!!key);
  nodeElements.forEach((button,k)=>{button.classList.toggle('is-related',related.has(k));button.classList.toggle('is-selected',k===(state.topic?'topic:'+state.topic:state.territory?'territory:'+state.territory:null));button.setAttribute('aria-pressed',String(button.classList.contains('is-selected')));});
  edges.forEach(edge=>edge.line.classList.toggle('is-related',related.has(edge.from)&&related.has(edge.to)));
}
function renderTopicPanel(items){
  $('#map-title').textContent=state.topic?tagName(state.topic):state.territory?territoryById.get(state.territory).name:'start anywhere.';
  $('#map-description').textContent=state.topic?'a few things connected to this.':state.territory?territoryById.get(state.territory).description:'Pick a topic. A piece can belong to more than one place.';
  const curated={life:[8,1,9],technology:[3,2,11],ambition:[0,54,22],art:[4,52,7],music:[27,42,44],play:[6,17,26],identity:[8,2,40],noticing:[1,57,51],time:[8,54,9],ai:[3,7,18],'computer science':[2,46,31],'tech culture':[10,11,35],optimization:[0,54,41],success:[10,13,34],validation:[52,22,53],storytelling:[0,7,52],creativity:[4,20,2],authenticity:[14,51,47],flute:[27,42,44],soundtracks:[7,26,28],emotion:[0,14,27],gaming:[6,54,26],community:[17,6,15],humor:[35,4,26]};
  const picks=(curated[state.topic||state.territory]||[1,52,6]).map(i=>works[i]);
  $('#map-picks').replaceChildren(...picks.map(work=>{const button=document.createElement('button');button.className='map-pick';button.append(makeThumbnail(work,'pick-thumbnail'));const text=document.createElement('span');text.textContent=work.title;const small=document.createElement('small');small.textContent=work.medium==='films'?(work.filmType||'short film'):work.medium;text.append(small);button.append(text);button.onclick=()=>openWork(work);return button;}));
}
function refresh(){
  const items=filteredWorks();renderCollection(items);renderTopicPanel(items);highlight();
  $('#surprise-me').disabled=!items.length;$('#territory-filter').value=state.territory||'all';document.querySelectorAll('[data-medium]').forEach(button=>{const active=button.dataset.medium===state.medium;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
}
$('#network-center').onclick=clearAll;$('#reset-map').onclick=()=>{state.topic=null;state.territory=null;state.limit=12;refresh();};
$('#surprise-me').onclick=()=>{const pool=filteredWorks();if(pool.length)openWork(pool[Math.floor(Math.random()*pool.length)]);};
smallScreen.addEventListener('change',positionNetwork);
positionNetwork();refresh();

new ResizeObserver(positionNetwork).observe($('#network'));document.fonts.ready.then(positionNetwork);

{
  const options=document.querySelector('#contact-options');
  const copy=document.querySelector('#copy-contact');
  const manual=document.querySelector('#manual-copy');
  const help=document.querySelector('#mail-help');
  document.querySelector('#launch-mail').addEventListener('click',()=>{
    help.textContent="If your mail app didn’t open, try Gmail or copy the address below.";
  });
  for (const link of document.querySelectorAll('header .contact, .receiver .email, .footer-top .email-address')){
    if (!options.showModal) break;
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      help.textContent='';
      copy.textContent='copy email address';
      manual.hidden=true;
      options.showModal();
    });
  }
  copy.onclick=async()=>{
    const email=document.querySelector('#contact-email');
    try{
      await navigator.clipboard.writeText(email.textContent);
      help.textContent='';
      copy.textContent='email copied ✓';
      manual.hidden=true;
    }catch{
      window.getSelection().selectAllChildren(email);
      manual.hidden=false;
    }
  };
  options.onclick=e=>{
    if(e.target!==options)return;
    const r=options.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)options.close();
  };
}
