'use strict';
const $=id=>document.getElementById(id);
const el=(tag,cls,txt)=>{
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(txt!==undefined)node.textContent=txt;
  return node;
};
const paths={
 note:'M9 18V6l12-3v12M9 18a3 3 0 1 1-3-3h3M21 15a3 3 0 1 1-3-3h3M9 10l12-3',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 external:'M13 4h7v7M20 4 10 14m9 0v6H4V5h6',
 library:'M4 4v16m5-16v16m5-15 5 15M4 8h5m-5 9h5',
 chevron:'m6 9 6 6 6-6',plus:'M12 5v14M5 12h14',minus:'M5 12h14',check:'m5 12 4 4L19 6',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
 edit:'M14 5 4 15l-1 6 6-1L20 9q3-3 0-5t-4-1L14 5l5 5M13 21h8',
 play:'M6 4v16l14-8z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
 grid:'M4 3v18M9 3v18M15 3v18M20 3v18M4 5h16M4 12h16M4 19h16',
 tab:'M3 5h18M3 10h6m6 0h6M3 15h6m6 0h6M3 20h18M11 10l2-1v7',
 letter:'M4 6V4h16v2M12 4v16m-4 0h8',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',shrink:'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
 settings:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zm6 6h4v4h-4zm-6 6h4v4H7z',
 guitar:'M11 8q-4-2-5 2l-1 2q-5 1-2 7 5 5 9 0l1-2q5-1 3-6l5-5V3h-3zM10 14a1.7 1.7 0 1 1-3.4 0 1.7 1.7 0 0 1 3.4 0M10 13l9-9',
 speaker:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
 quiet:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m-5 0 5-5',
 close:'M6 6l12 12M6 18 18 6',back:'M5 5v14M19 5 8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',
 upload:'M3 15v5h18v-5M12 15V3m-6 6 6-6 6 6',download:'M3 15v5h18v-5M12 3v12m-6-6 6 6 6-6',
 trash:'M3 6h18m-13 0V3h8v3m-11 0 1 15h12l1-15M10 10v7m4-7v7',
 wand:'M3 18 15 6l3 3L6 21zM12 9l3 3M6 3v5M3.5 5.5h5M20 2v3m-1.5-1.5h3M19 14v5m-2.5-2.5h5'
};
function icon(name){
  return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','pause'].includes(name)?'currentColor':'none')+'"><path d="'+paths[name]+'"/></svg>';
}
function label(btn,name,text='',alt=''){
  btn.innerHTML=icon(name);
  if(text)btn.append(text);
  if(alt){btn.setAttribute('aria-label',alt);btn.title=alt}
}
document.querySelectorAll('[data-i]').forEach(n=>n.insertAdjacentHTML('afterbegin',icon(n.dataset.i)));
const storageKey='utafret.songs.v1';
const sample={id:'coast',title:'夕凪の帰り道',artist:'UtaFret オリジナル',tempo:92,shift:0,capo:0,
  text:`# Aメロ
[C]坂道を[G/B]下れば[Am7]潮風が[Em7]吹いた
[F]夕暮れの[C/E]バス停[Dm7]君を待つ[G]あいだ
# Bメロ
[Am7]遠くで[Em7]鳴ってる[F]五時の[C]チャイム
[Dm7]あの日の[Em7]ように[F]口ずさ[G]んだ
# サビ
[C]帰ろう[G/B]ふたりで[Am7]海沿いの[Em7]道を
[F]伸びてく[C]影を[Dm7]重ねな[G]がら
[C]明日も[G/B]きっと[Am7]この場所[Em7]で
[F]同じ[C/E]夕日を[Dm7]見てい[G]たい[C]な`};
const initial=()=>({songs:[{...sample}],active:'coast',mode:'grid',scale:100,follow:true});
let db=initial();
try{
 const stored=JSON.parse(localStorage.getItem(storageKey));
 if(stored?.songs?.length && stored.songs.every(s=>typeof s.text==='string'))db=stored;
}catch{}
let song=db.songs.find(s=>s.id===db.active)||db.songs[0];
let timer;
function toast(text){
  $('toast').hidden=false;$('toast').textContent=text;
  clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3600);
}
function save(){
  db.active=song.id;
  try{localStorage.setItem(storageKey,JSON.stringify(db));$('saved').innerHTML=icon('check')+'端末に保存済み'}
  catch{$('saved').textContent='未保存';toast('このブラウザには保存できません。マイ譜面から書き出してください。')}
}
const signed=n=>n===0?'±0':n<0?'−'+Math.abs(n):'+'+n;
function settings(){
  $('key').textContent=signed(song.shift);
  $('capo').textContent=song.capo?song.capo+'F':'なし';
  $('tempo').value=song.tempo;
  $('follow').checked=db.follow;
  $('scale').textContent=db.scale+'%';
  $('smaller').disabled=db.scale<=70;$('larger').disabled=db.scale>=160;
  document.querySelectorAll('[data-step]').forEach(b=>{
    const [k,n]=b.dataset.step.split(':');
    b.disabled=(+n<0 && song[k]<=limits[k][0])||(+n>0 && song[k]>=limits[k][1]);
  });
  document.querySelector('.printinfo').textContent='キー '+signed(song.shift)+'　 カポ '+$('capo').textContent+'　 '+song.tempo+' BPM';
}
const limits={shift:[-11,11],capo:[0,11],tempo:[30,240]};
function setValue(k,n){
  const [min,max]=limits[k];
  if(!Number.isFinite(n)){settings();return}
  song[k]=Math.min(max,Math.max(min,Math.round(n)));
  if(k==='tempo')settings();
  else {stop();render();if(k==='capo')toast('元の音の高さを保ち、カポに合わせて押さえ方を変更しました')}
  save();
}
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
  const [k,n]=b.dataset.step.split(':');setValue(k,song[k]+Number(n));
});
$('tempo').onchange=e=>setValue('tempo',e.target.valueAsNumber);
$('follow').onchange=e=>{db.follow=e.target.checked;save()};
const svgText=(x,y,n,size=9,color='currentColor')=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" stroke="none" font-family="Arial,sans-serif" font-size="'+size+'" text-anchor="middle" font-weight="600">'+n+'</text>';
function diagram(f,large=false){
  const b=Uta.barre(f);
  const start=Math.max(...f)<=4?1:Math.min(...f.filter(n=>n>0));
  const y=n=>15+(n-start+.5)*16, x=i=>10+i*12;
  let s='<svg class="fret" aria-hidden="true" viewBox="0 0 80 87" fill="currentColor" stroke="currentColor" stroke-width="1.22">';
  for(let i=0;i<6;i++)s+='<path d="M'+x(i)+' 15v64"/>';
  for(let i=0;i<5;i++)s+='<path d="M9.4 '+(15+i*16)+'h61.2" stroke-width="'+(!i&&start===1?3.2:1.22)+'"/>';
  if(start>1)s+=svgText(-1,26,start,10);
  if(b)s+='<path d="M'+x(b.left)+' '+y(b.fret)+'H'+x(b.right)+'" stroke-width="9.6" stroke-linecap="round"/>';
  f.forEach((n,i)=>{
    if(n===0)s+='<circle cx="'+x(i)+'" cy="7" r="3.15" fill="none" stroke-width="1.5"/>';
    else if(n<0)s+='<path d="M'+(x(i)-2.8)+' 4.2l5.6 5.6m0-5.6-5.6 5.6" stroke-width="1.9"/>';
    else if(!b||n!==b.fret)s+='<circle cx="'+x(i)+'" cy="'+y(n)+'" r="4.55" stroke="none"/>';
    if(large)s+=svgText(x(i),90,n<0?'×':n,7.6,'#57645e');
  });
  return s+'</svg>';
}
function tab(f){
  let s='<svg class="staff" aria-hidden="true" viewBox="0 0 90 94" stroke="currentColor" stroke-width="1.1">';
  [...f].reverse().forEach((n,i)=>{
    const y=10+i*15;
    s+='<path d="M15 '+y+'H90"/><rect x="41" y="'+(y-6.5)+'" width="21" height="13" fill="white" stroke="none"/>';
    s+=svgText(5,y+4,'eBGDAE'[i],11,'#586860')+svgText(51.5,y+5,n<0?'×':n,15);
  });
  return s+'</svg>';
}
let list=[],index=0,entries=[];
function describe(m){
  return m.shape?m.name+'　6弦から '+m.shape.map(n=>n<0?'ミュート':n).join('、'):m.name==='N.C.'?'休み':'未対応のコード '+m.name;
}
function showDetail(box){
  const m=list[index];
  box.replaceChildren();
  if(!m){box.append(el('p','guide','「譜面を編集」で歌詞にコードを追加できます。'));return}
  const name=el('div','detailTitle',m.name);
  box.append(name);
  if(!m.shape){box.append(el('p','guide',m.name==='N.C.'?'伴奏なし':'このコードの押さえ方は未登録です。'));return}
  const listen=el('button','icon');
  label(listen,'speaker','','音を聴く');
  listen.onclick=()=>{if(playing)pause();strum(m.shape)};
  name.append(listen);
  box.insertAdjacentHTML('beforeend',diagram(m.shape,true));
  const legend=el('div','legend');
  legend.innerHTML='<span><b>○</b> 開放弦</span><span><b>×</b> 弾かない</span>';
  box.append(legend);
}
function select(i,scroll=false){
  list[index]?.syllable?.classList.remove('current');
  list[index]?.button.classList.remove('selected');
  list[index]?.button.removeAttribute('aria-current');
  index=Math.max(0,Math.min(i,list.length-1));
  const m=list[index];
  if(m){
    m.syllable?.classList.add('current');
    m.button.classList.add('selected');m.button.setAttribute('aria-current','true');
    if(scroll && db.follow){
      const r=m.button.getBoundingClientRect();
      if(r.top<85||r.bottom>innerHeight-155)m.button.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
    $('seek').value=index;$('now').textContent=m.name;
    $('count').textContent=(index+1)+' / '+list.length;
  }
  showDetail($('detail'));
}
function chordButton(name){
  const f=Uta.shape(name),button=el('button','diagram'),i=list.length;
  button.append(el('b','',name));
  if(db.mode!=='name'){
    if(f)button.insertAdjacentHTML('beforeend',db.mode==='grid'?diagram(f):tab(f));
    else button.append(el('span','unknown',name==='N.C.'?'休み':'図なし'));
  }
  const m={name,shape:f,button};
  button.setAttribute('aria-label',describe(m));button.title=describe(m);
  button.onclick=()=>{
    if(playing){jump(i);return}
    beat=0;select(i);
    if(f)strum(f);
    if((matchMedia('(max-width:860px)').matches||document.body.classList.contains('wide'))&&$('player').hidden){
      showDetail($('big'));$('lightbox').showModal();
    }
  };
  list.push(m);
  return button;
}
const measure=el('canvas');
let prevLayout='';
function fit(force=false){
  if(!entries.length)return;
  const score=$('score'),style=getComputedStyle(score),em=parseFloat(style.fontSize);
  const width=Math.floor(score.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight));
  if(width<60)return;
  const signature=[width,em,db.mode].join(':');
  if(force!==true&&prevLayout===signature)return;
  prevLayout=signature;
  const ctx=measure.getContext('2d'),sizes=new Map();
  ctx.font='500 '+em+'px '+style.fontFamily;
  const glyph=c=>{
    if(!sizes.has(c))sizes.set(c,ctx.measureText(c).width);
    return sizes.get(c);
  };
  const names=db.mode==='name', tabMode=db.mode==='tab';
  const minPitch=names?Math.max(33,1.5*em):Math.max(45,(tabMode?2.55:2.15)*em);
  const cap=Math.min(width,em*(names?2.35:tabMode?3.65:3.35));
  const maxCount=Math.max(1,Math.floor(width/minPitch));
  const inset=Math.min(.78*em,Math.max(0,(width-14*em)*.25));
  const all=[];
  for(const {row,flow} of entries){
    const part=document.createDocumentFragment();
    for(const {start,end,marks} of Uta.wrapFlow(flow,glyph,width-inset-2,maxCount)){
      const block=el('div','phrase');
      const body=el('div','lyric');
      body.style.paddingLeft=inset+'px';
      const points=[];
      let pos=start;
      for(let i=0;i<marks.length;i++){
        const m=marks[i];
        if(m.at>pos)body.append(flow.letters.slice(pos,m.at).join(''));
        const to=marks[i+1]?.at??end;
        const span=el('span','syllable',flow.letters.slice(m.at,to).join(''));
        span.classList.toggle('current',m.chord===list[index]);
        m.chord.syllable=span;
        body.append(span);pos=to;
        points.push({span,m});
      }
      if(pos<end)body.append(flow.letters.slice(pos,end).join(''));
      if(points.length){
        const rack=el('div','rack');
        block.append(rack);
        all.push({points,rack,body,hasText:end>start});
      }
      if(end>start)block.append(body);
      part.append(block);
    }
    row.replaceChildren(part);
  }
  // Measure only after the full text is in the DOM. The chord buttons never
  // push characters apart, even when the chord changes on every syllable.
  for(const item of all){
    const {points,hasText,body}=item;
    const base=body.getBoundingClientRect().left;
    for(const {span,m} of points){
      const rect=span.getBoundingClientRect();
      const x=rect.left-base+Math.min(glyph(m.first||'あ'),rect.width)/2;
      m.x=hasText?Math.max(2,Math.min(width-2,x)):0;
    }
  }
  for(const {points,rack,hasText} of all){
    for(let offset=0;offset<points.length;offset+=maxCount){
      const slice=points.slice(offset,offset+maxCount);
      const n=slice.length;
      const targets=slice.map(({m},i)=>hasText?m.x:(i+.5)*Math.min(cap,width/n));
      const average=n<2?cap:(targets.at(-1)-targets[0]+em*1.2)/(n-1);
      const pitch=Math.min(width/n,cap,Math.max(minPitch,average));
      const xs=Uta.distribute(targets,pitch,width);
      const rail=el('div','rail');
      const height=names?Math.max(24,em*1.08):Math.round(pitch*1.27+5);
      const gap=hasText?(names?9:Math.round(em*.72)):0;
      rail.style.height=height+gap+'px';
      slice.forEach(({m},i)=>{
        const b=m.chord.button;
        const w=pitch-2;
        b.style.cssText='left:'+(xs[i]-w/2)+'px;width:'+w+'px;height:'+height+'px';
        ctx.font='700 100px Arial,sans-serif';
        const factor=Math.max(2.25,ctx.measureText(m.name).width/100+.10);
        b.style.fontSize=Math.max(8,Math.min(em*.83,(w-7)/factor))+'px';
        rail.append(b);
        if(!hasText)return;
        const x=xs[i],to=targets[i];
        const ns='http://www.w3.org/2000/svg';
        const connector=document.createElementNS(ns,'svg');
        connector.classList.add('guideLine');
        connector.setAttribute('aria-hidden','true');
        const left=Math.min(x,to)-3,sw=Math.abs(x-to)+6;
        connector.style.cssText='top:'+height+'px;left:'+left+'px;width:'+sw+'px;height:'+gap+'px';
        connector.innerHTML='<path d="M'+(x-left)+' 0 L'+(to-left)+' '+(gap-3)+'" stroke="currentColor" stroke-width="1.15"/><circle cx="'+(to-left)+'" cy="'+(gap-3)+'" r="2.05" fill="currentColor"/>';
        rail.append(connector);
      });
      rack.append(rail);
    }
  }
}
new ResizeObserver(()=>fit()).observe($('score'));
document.fonts?.ready.then(()=>fit(true));
function render(){
  settings();list=[];entries=[];prevLayout='';
  const score=$('score');
  score.replaceChildren();score.dataset.mode=db.mode;
  score.style.setProperty('--unit',db.scale/100);
  document.querySelectorAll('.tabs [data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===db.mode)));
  const fragment=document.createDocumentFragment();
  for(const line of Uta.rows(song.text)){
    if(line.head){fragment.append(el('h3','section',line.head));continue}
    if(line.space){fragment.append(el('div','gap'));continue}
    const row=el('div','line');
    const chunks=line.chunks.map(c=>({words:c.words,name:Uta.transpose(c.name,song.shift-song.capo)}));
    const flow=Uta.flow(chunks);
    for(const m of flow.marks){
      chordButton(m.name);m.chord=list.at(-1);m.first=flow.letters[m.at];
    }
    entries.push({row,flow});
    fragment.append(row);
  }
  score.append(fragment);
  $('seek').max=Math.max(0,list.length-1);$('seek').disabled=list.length<2;
  $('play').disabled=!list.length;
  fit();select(index);
}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{db.mode=b.dataset.mode;render();save()});
function zoom(n){db.scale=Math.max(70,Math.min(160,db.scale+n));settings();$('score').style.setProperty('--unit',db.scale/100);fit();save()}
$('smaller').onclick=()=>zoom(-10);$('larger').onclick=()=>zoom(10);
$('focus').onclick=()=>{
 const wide=document.body.classList.toggle('wide');
 label($('focus'),wide?'shrink':'expand','',wide?'通常表示に戻る':'譜面を広く表示');
 fit();
};
$('print').onclick=()=>{stop();window.print()};
window.addEventListener('beforeprint',fit);window.addEventListener('afterprint',fit);
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.target.matches('button, input, textarea, select'))return;
  if(e.key==='Escape'){if(!$('player').hidden)stop();else if(document.body.classList.contains('wide'))$('focus').click()}
  if(e.code==='Space'&&list.length){e.preventDefault();toggle()}
});

// A short plucked-string voice with a separate envelope for each string.
let audio,master,playing=false,muted=false,tick,beat=0;
function sound(){
  try{
    if(!audio){
      audio=new AudioContext();
      master=audio.createGain();master.gain.value=.7;master.connect(audio.destination);
    }
    if(audio.state==='suspended')audio.resume();
    return true;
  }catch{toast('この環境では音を再生できません。');return false}
}
function strum(f,soft=false,capo=song.capo){
  if(!f||muted||!sound())return;
  f.forEach((n,i)=>{
    if(n<0)return;
    const hz=440*2**((Uta.tuning[i]+n+capo-69)/12);
    const start=audio.currentTime+.012+i*.016;
    const osc=audio.createOscillator(),amp=audio.createGain();
    osc.setPeriodicWave(audio.createPeriodicWave(new Float32Array(8),Float32Array.from([0,1,.48,.25,.09,.16,.06,.03])));
    osc.frequency.setValueAtTime(hz*1.004,start);osc.frequency.exponentialRampToValueAtTime(hz,start+.05);
    amp.gain.setValueAtTime(.0001,start);amp.gain.exponentialRampToValueAtTime(soft ? .039 : .091,start+.009);
    amp.gain.exponentialRampToValueAtTime(soft ? .012 : .04,start+.12);
    amp.gain.exponentialRampToValueAtTime(.0001,start+(soft ? .82 : 1.85));
    osc.connect(amp).connect(master);osc.start(start);osc.stop(start+1.86);
  });
}
function showPlayer(){
  document.body.classList.toggle('playing',playing);
  label($('play'),playing?'pause':'play',playing?'一時停止':$('player').hidden?'演奏する':'再開する');
  label($('pause'),playing?'pause':'play','',playing?'一時停止':'演奏を再開');
}
function pulse(){
  if(!playing)return;
  if(beat===4){
    beat=0;
    if(index>=list.length-1){stop();select(0);toast('最後まで演奏しました');return}
    select(index+1,true);
  }
  if(beat===0||beat===2)strum(list[index]?.shape,beat===2);
  [...$('beats').children].forEach((b,i)=>b.classList.toggle('on',i===beat));
  beat++;
  tick=setTimeout(pulse,60000/song.tempo);
}
function jump(i){
  clearTimeout(tick);select(i,true);beat=0;
  if(playing)pulse();
}
function pause(){
  playing=false;clearTimeout(tick);showPlayer();
}
function stop(){
  $('player').hidden=true;pause();beat=0;
}
function toggle(){
  if(onlineMode||!list.length)return;
  if(playing){pause();return}
  sound();playing=true;$('player').hidden=false;
  showPlayer();select(index,true);pulse();
}
$('play').onclick=$('pause').onclick=toggle;
$('stop').onclick=stop;
$('back').onclick=()=>jump(0);
$('next').onclick=()=>jump((index+1)%list.length);
$('seek').oninput=e=>jump(Number(e.target.value));
$('mute').onclick=()=>{
  muted=!muted;
  if(master)master.gain.value=muted?0:.7;
  label($('mute'),muted?'quiet':'speaker','',muted?'音を出す':'消音');
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});

// Songs are kept on this browser only. Import and export plain UTF-8 ChordPro text.
let editing=false,restore=null,imported=null;
const words=$('words');
function resetSuggestion(){
  restore=null;label($('suggest'),'wand','コード提案');$('msg').textContent='';
}
function editor(edit){
  stop();$('shelf').close();editing=edit;imported=null;resetSuggestion();
  titleList.close();
  $('formTitle').textContent=edit?'譜面を編集':'手入力で作る';
  $('songName').value=edit?song.title:'';
  $('songArtist').value=edit?song.artist:'';
  words.value=edit?song.text:'';words.setCustomValidity('');
  label($('submit'),'check',edit?'変更を保存':'譜面を生成');
  $('editor').showModal();$('editor').scrollTop=0;
  if(edit){words.focus();words.setSelectionRange(0,0);words.scrollTop=0}
}
$('edit').onclick=()=>editor(true);
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
words.oninput=()=>{words.setCustomValidity('');resetSuggestion()};
for(const name of ['C','G','Am','F','Em','Dm','D','A','E','Bm','G7','その他']){
  const b=el('button','',name);b.type='button';
  b.onclick=()=>{
    let code=name;
    if(name==='その他'){
      code=prompt('コード名を入力してください（例 G/B、C#m7、Fmaj7）')?.trim();
      if(!code)return;
      if(!Uta.shape(code)&&code!=='N.C.'){$('msg').textContent='このコードの押さえ方は未登録です。';return}
    }
    words.focus();words.setRangeText('['+code+']',words.selectionStart,words.selectionStart,'end');
    words.oninput();
  };
  $('insert').append(b);
}
$('suggest').onclick=()=>{
  if(restore!==null){words.value=restore;resetSuggestion();return}
  const result=Uta.suggest(words.value,Number($('style').value));
  if(result===Uta.normalize(words.value)){
    $('msg').textContent='コードのない歌詞を1行以上入力してください。';return
  }
  restore=words.value;words.value=result;words.setCustomValidity('');
  $('suggest').textContent='提案を戻す';$('msg').textContent='伴奏案を追加しました。位置やコードは自由に変更できます。';
};
function importText(raw){
  const meta={};
  const body=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n').filter(line=>{
    const m=/^\{(title|t|artist|a|tempo|capo|transpose):\s*(.*?)\}$/i.exec(line.trim());
    if(!m)return true;
    meta[m[1].toLowerCase()]=m[2];return false;
  }).join('\n');
  const bounded=(key,val,d)=>val!==undefined&&Number.isFinite(+val)?Math.max(limits[key][0],Math.min(limits[key][1],Math.round(+val))):d;
  return {title:meta.title||meta.t,artist:meta.artist||meta.a,text:body.trim(),
    tempo:bounded('tempo',meta.tempo,92),shift:bounded('shift',meta.transpose,0),capo:bounded('capo',meta.capo,0)};
}
$('import').onclick=()=>$('file').click();
$('load').onclick=()=>{editor(false);$('file').click()};
$('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  try{
    if(file.size>180000)throw Error();
    const s=importText(await file.text());
    if(!s.text||s.text.length>30000||s.text.includes('\u0000'))throw Error();
    if(words.value.trim()&&!confirm('編集中の入力をファイルの内容に置き換えますか？'))return;
    imported=s;
    $('songName').value=(s.title||file.name.replace(/\.[^.]+$/,'')).slice(0,120);
    $('songArtist').value=(s.artist||'').slice(0,120);
    words.value=s.text;words.oninput();
    $('msg').textContent='読み込みました。内容を確認して下のボタンで保存してください。';
  }catch{$('msg').textContent='UTF-8のテキスト形式で、3万文字以内の譜面を選んでください。'}
};
function openSong(s){
  stop();song=s;index=0;present();save();
  window.scrollTo({top:0,behavior:'instant'});
}
$('songForm').onsubmit=e=>{
  e.preventDefault();
  const input=importText(words.value),original=input.text;
  if(!original){words.setCustomValidity('歌詞またはコードを入力してください');words.reportValidity();return}
  let text=Uta.normalize(original);
  const parsed=Uta.rows(text),chunks=parsed.flatMap(row=>row.chunks||[]);
  if(chunks.length>1000||parsed.length>700||original.length>30000){$('msg').textContent='譜面が長すぎます。曲を分けてください。';return}
  if(!chunks.length){$('msg').textContent='見出しの下に歌詞またはコードを入力してください。';return}
  const auto=chunks.every(c=>!c.name);
  if(auto)text=Uta.suggest(text,Number($('style').value));
  const title=($('songName').value.trim()||input.title||'無題の曲').slice(0,120);
  const artist=($('songArtist').value.trim()||input.artist||'').slice(0,120);
  const {tempo,shift,capo}=imported||(editing?song:input);
  const s={id:editing?song.id:crypto.randomUUID(),title,artist,text,tempo,capo,shift};
  if(editing&&song.web){s.web=true;s.byArtist=!!song.byArtist&&Catalog.key(s)===Catalog.key(song)}
  if(editing)db.songs[db.songs.indexOf(song)]=s;else db.songs.unshift(s);
  $('editor').close();openSong(s);
  const bad=[...new Set(list.filter(c=>!c.shape&&c.name!=='N.C.').map(c=>c.name))];
  if(bad.length)toast('押さえ方が未登録のコード　'+bad.slice(0,4).join('、'));
  else if(auto)toast('歌詞に練習用のコード進行をつけました。「譜面を編集」で調整できます。');
};
function download(s){
  const meta=['{title: '+s.title+'}','{artist: '+s.artist+'}','{tempo: '+s.tempo+'}','{capo: '+s.capo+'}','{transpose: '+s.shift+'}'];
  const url=URL.createObjectURL(new Blob([[...meta,s.text].join('\n')+'\n'],{type:'text/plain;charset=utf-8'}));
  const link=el('a');link.href=url;link.download=s.title.replace(/[/\\:*?"<>|]/g,'_')+'_UtaFret.txt';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),12000);
}
function shelf(){
  stop();$('songs').replaceChildren();
  db.songs.forEach(s=>{
    const item=el('div','item'),open=el('button','plain',s.title);
    item.setAttribute('aria-current',String(s===song));
    open.append(el('small','',s.artist||'弾き語り譜'));
    open.onclick=()=>{$('shelf').close();openSong(s)};
    const exp=el('button','icon');label(exp,'download','','譜面を書き出す');
    exp.onclick=()=>download(s);
    const del=el('button','icon');label(del,'trash','','譜面を削除');
    del.onclick=()=>{
      if(!confirm('「'+s.title+'」をこの端末から削除しますか？'))return;
      db.songs=db.songs.filter(r=>r!==s);if(!db.songs.length)db.songs=[{...sample}];
      if(song===s)openSong(db.songs[0]);else save();
      shelf();
    };
    exp.hidden=!s.text;item.append(open,exp,del);$('songs').append(item);
  });
  if(!$('shelf').open)$('shelf').showModal();
}
$('library').onclick=shelf;

// Search only navigates a provider page on an explicit action. A cross-origin
// viewer cannot read, persist or print the provider's lyrics.
const query=$('query'),results=$('results'),viewer=$('viewer');
const fold=Catalog.normalize;
const providerURL=(title,source)=>{
  const term=encodeURIComponent(title.trim());
  switch(source){
    case 'chords':return 'https://www.ufret.jp/search.php?key='+term;
    case 'tabs':return 'https://www.songsterr.com/?inst=guitar&pattern='+term;
    case 'results':return 'https://ja.chordwiki.org/search.html?q='+term;
    default:return 'https://ja.chordwiki.org/wiki/'+term;
  }
};
function openWeb(value,mode='title'){
  const title=value.trim();
  if(!title||title==='.'||title==='..'){query.focus();return}
  stop();hideResults();
  if(!viewer.open)buildGuide(title);
  $('onlineTitle').textContent=title;
  $('ufret').href=providerURL(title,'chords');
  $('songsterr').href=providerURL(title,'tabs');
  $('byTitle').setAttribute('aria-pressed',mode==='title');
  $('matches').setAttribute('aria-pressed',mode==='results');
  const url=providerURL(title,mode);
  $('providerLink').href=url;
  $('busy').hidden=false;
  $('online').onload=()=>{$('busy').hidden=true};
  $('online').src=url;
  if(!viewer.open)viewer.showModal();
}
$('byTitle').onclick=()=>openWeb($('onlineTitle').textContent);
$('matches').onclick=()=>openWeb($('onlineTitle').textContent,'results');
let searchAgain=false;
viewer.addEventListener('close',()=>{
  $('online').removeAttribute('src');
  if(searchAgain){searchAgain=false;query.focus();query.select();headerList.update()}
  else{query.blur();hideResults()}
});
$('again').onclick=()=>{searchAgain=true;viewer.close()};
// The guide is independent of the external page. It reads this browser's
// matching sheet, or a chord spelling entered by the player.
let guideNames=[],guideMode='',guideSong=null;
function buildGuide(title){
  const matches=db.songs.filter(s=>fold(s.title)===fold(title));
  guideSong=matches.length===1?matches[0]:null;
  const names=guideSong?Uta.rows(guideSong.text).flatMap(line=>(line.chunks||[]).map(c=>c.name)):[];
  guideNames=[...new Set(names.filter(n=>n&&Uta.shape(n)))];
  $('guideQuery').value='';
  $('openSaved').hidden=!guideSong;
  guideMode=guideNames.length?'grid':'';
  displayGuide();
}
function displayGuide(){
  $('guideBody').hidden=!guideMode;
  for(const button of document.querySelectorAll('[data-guide]')){
    button.setAttribute('aria-pressed',String(button.dataset.guide===guideMode));
  }
  if(!guideMode)return;
  const v=$('guideQuery').value.trim().normalize('NFKC').replace(/^[a-g]/,c=>c.toUpperCase()).replace(/\/[a-g]/,c=>c.toUpperCase());
  let shown=guideNames;
  if(v){
    shown=v.split(/[\s,、]+/).filter(n=>Uta.shape(n));
    $('guideNote').textContent=shown.length?'入力したコード':'例　C　Am7　G/B';
  }else{
    $('guideNote').textContent=shown.length?'マイ譜面のコード（移調前）':'基本コードの早見表';
    if(!shown.length)shown=['C','D','E','F','G','A','B','Am','Bm','Cm','Dm','Em','Fm','Gm','C7','D7','E7','F7','G7','A7','B7'];
  }
  const strip=$('strip');
  strip.replaceChildren();
  for(const n of shown){
    const f=Uta.shape(n);
    const button=el('button','shapeKey');
    button.title=describe({shape:f,name:n});
    button.setAttribute('aria-label',button.title);
    button.append(el('b','',n));button.insertAdjacentHTML('beforeend',guideMode==='grid'?diagram(f):tab(f));
    button.onclick=()=>{strum(f,false,0);strip.querySelector('.active')?.classList.remove('active');button.classList.add('active')};
    strip.append(button);
  }
  strip.scrollLeft=0;
}
$('guideQuery').oninput=displayGuide;
$('openSaved').onclick=()=>{if(guideSong){viewer.close();openSong(guideSong)}};
document.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>{
  guideMode=guideMode===b.dataset.guide?'':b.dataset.guide;
  displayGuide();
});

// Search the Japanese music catalogue from an isolated, short-lived frame.
// Only explicit searches use it. Editor text and local files are never sent.
const cache=new Map(),recentRequests=[];
function lookupTracks(term,signal){
  const key=Catalog.normalize(term);
  if(cache.has(key))return Promise.resolve(cache.get(key));
  const now=Date.now();
  while(recentRequests[0]<now-60000)recentRequests.shift();
  if(recentRequests.length>=18)return Promise.reject(Error('limit'));
  recentRequests.push(now);
  return new Promise((resolve,reject)=>{
    const frame=el('iframe');
    frame.hidden=true;
    frame.title='楽曲候補を検索';
    frame.sandbox='allow-scripts';frame.referrerPolicy='no-referrer';
    let timeout;
    const cancel=()=>finish(null);
    function finish(rows){
      clearTimeout(timeout);
      window.removeEventListener('message',message);
      signal.removeEventListener('abort',cancel);
      frame.remove();
      if(!rows){reject(Error('unavailable'));return}
      if(cache.size>=60)cache.delete(cache.keys().next().value);
      if(rows.length)cache.set(key,rows);
      resolve(rows);
    }
    function message(e){
      if(e.source!==frame.contentWindow||e.origin!=='null')return;
      if(e.data?.type==='tracks')finish(Catalog.tracks(e.data.items));
      else if(e.data?.type==='error')cancel();
    }
    timeout=setTimeout(cancel,8500);
    signal.addEventListener('abort',cancel,{once:true});
    window.addEventListener('message',message);
    frame.src='./search-frame.html#'+new URLSearchParams({q:term});
    document.body.append(frame);
  });
}
function chooseTrack(item){
  const s=item.song;
  const existing=db.songs.find(track=>track===s)||db.songs.find(track=>Catalog.key(track)===Catalog.key(s));
  $('picker').close();
  headerList.close();pickerList.close();
  query.value='';query.blur();
  if(existing){openSong(existing);return}
  const fresh={id:crypto.randomUUID(),title:s.title,artist:s.artist,text:'',tempo:92,capo:0,shift:0,web:true,byArtist:!!item.byArtist};
  db.songs.unshift(fresh);
  openSong(fresh);
  if($('saved').textContent!=='未保存')toast('「'+fresh.title+'」をマイ譜面に追加しました');
}
function songMenu(input,box,mode){
  const header=mode==='header',manual=mode==='manual';
  let timer,controller,selection=-1,items=[];
  function pick(item){
    if(!manual){chooseTrack(item);return}
    // The manual form may already contain lyrics, so only fill metadata.
    $('songName').value=item.song.title;
    $('songArtist').value=item.song.artist;
    close();words.focus();
  }
  input.setAttribute('role','combobox');
  input.setAttribute('aria-expanded','false');
  input.setAttribute('aria-autocomplete','list');
  input.setAttribute('aria-controls',box.id);
  box.setAttribute('role','listbox');
  box.setAttribute('aria-label','曲名と歌手の候補');
  function cancelSearch(){
    clearTimeout(timer);controller?.abort();controller=null;
  }
  function close(){
    cancelSearch();watcher.sync();
    box.hidden=true;input.setAttribute('aria-expanded','false');
    input.removeAttribute('aria-activedescendant');
    selection=-1;items=[];
  }
  function highlight(i,scroll){
    if(!items.length)return;
    selection=(i+items.length)%items.length;
    const nodes=box.querySelectorAll('[role=option]');
    nodes.forEach((n,j)=>n.setAttribute('aria-selected',j===selection));
    const current=nodes[selection];
    input.setAttribute('aria-activedescendant',current.id);
    if(scroll)current.scrollIntoView({block:'nearest'});
  }
  function paint(term,remote,state){
    const before=items[selection],offset=box.scrollTop;
    items=Catalog.rank(term,db.songs,remote).slice(0,term?20:5);
    selection=-1;input.removeAttribute('aria-activedescendant');
    const fragment=document.createDocumentFragment();
    if(items.length)fragment.append(el('div','resultHeader',term?'曲名 / 歌手名':'マイ譜面'));
    items.forEach((item,i)=>{
      const s=item.song,stored=item.source==='saved';
      const entry=el('button','result songResult');
      entry.type='button';entry.tabIndex=-1;entry.id=box.id+'-'+i;
      entry.setAttribute('role','option');entry.setAttribute('aria-selected','false');
      const info=el('span','resultText',s.title);
      const singer=el('small','',s.artist||'アーティスト未設定');
      if(!manual&&!stored&&Catalog.exercise(s))singer.append(el('span','drillTag','練習譜あり'));
      info.append(singer);
      const note=el('span','trackIcon');
      note.innerHTML=icon(stored?'library':'note');
      entry.append(note,info,el('span','rowAction',manual?'入力':stored?'開く':'＋ 作成'));
      entry.onmousedown=e=>e.preventDefault();
      entry.onclick=()=>pick(item);
      fragment.append(entry);
    });
    if(manual&&!items.length){close();return}
    let hint='';
    if(state==='loading')hint='曲を検索中…';
    else if(state==='error')hint='ネット検索に接続できません。保存曲と内蔵の候補から選べます。';
    else if(state==='limit')hint='検索が混み合っています。少し待ってからお試しください。';
    else if(term&&!items.length)hint='該当する曲がありません。歌手名や別の表記もお試しください。';
    if(hint){
      const msg=el('p','resultHeader',hint);msg.setAttribute('role','status');fragment.append(msg);
    }
    if(!header&&!manual&&term&&!items.length&&state!=='loading'){
      const use=el('button','result manualTitle','「'+term+'」を曲名にして手入力');
      use.type='button';use.onclick=()=>$('manual').click();
      fragment.append(use);
    }
    if(header&&term){
      const row=el('button','result directSearch','「'+term+'」をChordWikiで検索');
      row.type='button';row.onclick=()=>{close();openWeb(term,'results')};
      row.onmousedown=e=>e.preventDefault();fragment.append(row);
    }
    box.replaceChildren(fragment);
    box.hidden=false;input.setAttribute('aria-expanded','true');
    box.scrollTop=state==='loading'||!state?0:offset;
    if(before){
      const i=items.findIndex(x=>Catalog.key(x.song)===Catalog.key(before.song));
      if(i>=0)highlight(i,false);
    }
  }
  // A delayed remote response must never hide the matches for a later word.
  function update(ime=false,immediate=false){
    const term=input.value.trim();
    cancelSearch();
    selection=-1;box.scrollTop=0;
    if(manual&&(!term||editing)){close();return}
    if(!term){paint('',[],'');return}
    const key=Catalog.normalize(term);
    const memo=cache.get(key);
    if(manual||memo?.length){paint(term,memo||[],'done');return}
    paint(term,[],'loading');
    controller=new AbortController();
    const signal=controller.signal;
    const active=()=>!signal.aborted&&term===input.value.trim()&&!box.hidden;
    timer=setTimeout(async()=>{
      try{
        const rows=await lookupTracks(term,signal);
        if(active())paint(term,rows,'done');
      }catch(err){
        if(active())paint(term,[],err.message==='limit'?'limit':'error');
      }
    },immediate?0:ime?700:390);
  }
  const watcher=Catalog.watchInput(input,ime=>{
    if(manual&&!$('editor').open||!manual&&!header&&!$('picker').open)return;
    update(ime);
  });
  function open(){
    watcher.sync();update();
  }
  function search(){
    watcher.sync();
    if(!input.value.trim())input.focus();
    update(false,true);
    box.scrollTop=0;
  }
  input.onfocus=()=>{if(box.hidden&&!manual)open()};
  input.onclick=()=>{if(box.hidden)open()};
  input.onkeydown=e=>{
    if(watcher.busy(e))return;
    if(e.key==='Escape'&&!box.hidden){e.preventDefault();e.stopPropagation();close();return}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      if(box.hidden)open();
      highlight(e.key==='ArrowDown'?selection+1:selection<0?items.length-1:selection-1,true);
    }else if(e.key==='Enter'){
      if(manual&&box.hidden)return;
      e.preventDefault();
      if(items[selection])pick(items[selection]);
      else if(header&&input.value.trim()){close();openWeb(input.value)}
      else if(manual)close();
      else search();
    }
  };
  return {close,update:open,search};
}
const headerList=songMenu(query,results,'header');
const pickerList=songMenu($('pickInput'),$('pickResults'),'picker');
const titleList=songMenu($('songName'),$('titleResults'),'manual');
$('findTracks').onclick=pickerList.search;
$('editor').onclose=titleList.close;
for(const event of ['focusin','pointerdown']){
  $('editor').addEventListener(event,e=>{
    if(e.target!==$('songName')&&!$('titleResults').contains(e.target))titleList.close();
  });
}
function hideResults(){headerList.close()}
$('lookup').onsubmit=e=>{e.preventDefault();openWeb(query.value)};
document.addEventListener('pointerdown',e=>{if(!$('searchWrap').contains(e.target))headerList.close()});
document.addEventListener('focusin',e=>{if(!$('searchWrap').contains(e.target))headerList.close()});
$('picker').onclose=()=>{if(!$('picker').open)pickerList.close()};
function sizePicker(){
  if(!$('picker').open||!window.visualViewport)return;
  const view=window.visualViewport;
  const small=view.height<window.innerHeight-100;
  $('picker').classList.toggle('keyboard',small);
  $('picker').style.setProperty('--available',Math.max(240,view.height-16)+'px');
  $('picker').style.setProperty('--visibleTop',(view.offsetTop+8)+'px');
}
window.visualViewport?.addEventListener('resize',sizePicker);
window.visualViewport?.addEventListener('scroll',sizePicker);
function startTrack(value=query.value.trim()){
  stop();$('shelf').close();headerList.close();
  $('pickInput').value=value;
  $('picker').showModal();sizePicker();$('pickInput').focus();$('pickInput').select();
  pickerList.update();
}
$('create').onclick=$('newSong').onclick=()=>startTrack();
$('manual').onclick=()=>{
  const title=$('pickInput').value.trim();
  $('picker').close();editor(false);$('songName').value=title;
  if(title)words.focus();else $('songName').focus();
};
$('fromFile').onclick=()=>{$('picker').close();$('load').click()};

// A saved web sheet displays the source in place. The player can add their
// own chord sequence, which is kept distinct from the online reference.
let onlineMode=false;
// Keep fingerings available without reading the third-party frame. Only a
// title + artist match gets a drill. Other songs show an explicit chord chart.
const commonChords=['C','G','Am','F','D','Em','A','E','Bm','Dm','G7','Am7'];
let stripMode='grid';
function makeStrip(){
  const drill=Catalog.exercise(song),strip=$('chartStrip');
  const notes=drill?.names||commonChords;
  $('chartTitle').textContent=drill?'コード練習'+(drill.capo?'・カポ'+drill.capo:''):'コード早見表';
  $('useDrill').hidden=!drill||!!song.text;
  $('stripGrid').setAttribute('aria-pressed',stripMode==='grid');
  $('stripTab').setAttribute('aria-pressed',stripMode==='tab');
  strip.replaceChildren();
  for(const name of notes){
    const f=Uta.shape(name),b=el('button','shapeKey');
    b.append(el('b','',name));
    b.setAttribute('aria-label',name+'　6弦から '+f.map(n=>n<0?'ミュート':n).join('、')+'　試聴');
    b.insertAdjacentHTML('beforeend',stripMode==='tab'?tab(f):diagram(f));
    b.onclick=()=>strum(f,false,drill?.capo||0);
    strip.append(b);
  }
  strip.scrollLeft=0;
}
$('stripGrid').onclick=()=>{stripMode='grid';makeStrip()};
$('stripTab').onclick=()=>{stripMode='tab';makeStrip()};
$('useDrill').onclick=()=>{
  const drill=Catalog.exercise(song);
  if(!drill||song.text)return;
  // Store sounding pitch like other native sheets. The renderer and player
  // then apply the capo exactly once.
  song.capo=drill.capo;song.shift=0;
  song.text='# コード練習（簡易版）\n'+drill.names.map((n,i)=>
    (i&&i%4===0?'\n':'')+'['+Uta.transpose(n,drill.capo)+']').join('');
  db.mode=stripMode;
  chooseView(false);save();window.scrollTo(0,0);
};
function loadLinked(artistMode){
  const full=song.title+' '+song.artist;
  const href=artistMode?providerURL(full,'results'):providerURL(song.title,'title');
  $('exactTitle').setAttribute('aria-pressed',!artistMode);
  $('withArtist').setAttribute('aria-pressed',artistMode);
  $('openProvider').href=href;
  $('moreChords').href=providerURL(full,'chords');
  $('moreTabs').href=providerURL(full,'tabs');
  if($('songSource').src!==href)$('songSource').src=href;
}
$('exactTitle').onclick=()=>loadLinked(false);
$('withArtist').onclick=()=>loadLinked(true);
function chooseView(linked){
  stop();onlineMode=!!linked;
  $('native').hidden=onlineMode;$('linked').hidden=!onlineMode;
  $('play').hidden=onlineMode;$('print').hidden=onlineMode;
  $('sourceSwitch').hidden=!song.web||!song.text;
  label($('sourceSwitch'),onlineMode?'tab':'library',onlineMode?'自分のTAB譜':'ネット譜');
  if(onlineMode){
    list=[];entries=[];index=0;
    document.body.classList.remove('wide');
    label($('focus'),'expand','','譜面を広く表示');
    $('chords').value='';$('chordMsg').textContent='';
    stripMode=db.mode==='tab'?'tab':'grid';
    makeStrip();loadLinked(!!song.byArtist);drawArrangement();
  }else{
    $('songSource').removeAttribute('src');
    render();
  }
}
$('sourceSwitch').onclick=()=>chooseView(!onlineMode);
function drawArrangement(){
  const box=$('arranged');
  box.replaceChildren();
  $('useDrill').hidden=!Catalog.exercise(song)||!!song.text;
  const notes=Uta.rows(song.text).flatMap(l=>l.chunks||[]).filter(m=>m.name);
  for(const note of notes.slice(-24)){
    const name=Uta.transpose(note.name,song.shift-song.capo);
    const f=Uta.shape(name),b=el('button','shapeKey');
    b.append(el('b','',name));
    if(f){b.insertAdjacentHTML('beforeend',tab(f));b.onclick=()=>strum(f)}
    else b.disabled=true;
    box.append(b);
  }
  box.hidden=!notes.length;box.scrollLeft=box.scrollWidth;
  $('undoLast').disabled=!song.added?.length;
  $('seeOwn').disabled=!song.text;
  $('sourceSwitch').hidden=!song.text;
}
function addChords(raw){
  const codes=raw.trim().normalize('NFKC').split(/[、,\s|]+/).filter(Boolean)
    .map(n=>n.replace(/^[a-g]/,c=>c.toUpperCase()).replace(/\/[a-g]/,c=>c.toUpperCase()));
  if(!codes.length||!codes.every(n=>Uta.shape(n))){
    $('chordMsg').textContent='コード名を確認してください。例　F G Am7';return
  }
  if(song.text.length>29500||Uta.rows(song.text).flatMap(l=>l.chunks||[]).length+codes.length>1000){
    $('chordMsg').textContent='これ以上追加できません。新しい譜面を作ってください。';return
  }
  song.added??=[];
  for(const n of codes){
    const token=(song.text&&song.added.length%4===0?'\n':'')+'['+Uta.transpose(n,song.capo-song.shift)+']';
    song.text+=token;song.added.push(token);
  }
  $('chordMsg').textContent='';$('chords').value='';
  strum(Uta.shape(codes.at(-1)));drawArrangement();save();
}
$('addForm').onsubmit=e=>{e.preventDefault();addChords($('chords').value)};
for(const name of commonChords){
  const b=el('button','',name);b.onclick=()=>addChords(name);$('quickKeys').append(b);
}
$('undoLast').onclick=()=>{
  const token=song.added?.at(-1);
  if(!token||!song.text.endsWith(token))return;
  song.text=song.text.slice(0,-token.length);song.added.pop();drawArrangement();save();
};
$('seeOwn').onclick=()=>{
  db.mode='tab';chooseView(false);save();window.scrollTo(0,0);
};
function present(){
  $('title').textContent=song.title;$('artist').textContent=song.artist||'弾き語り譜';
  document.title=song.title+' | UtaFret';
  chooseView(song.web&&!song.text);
}
present();save();
// Open the same picker from a fresh mobile link without creating any song.
const launch=new URLSearchParams(location.search);
if(launch.get('new')==='1'){
  const term=(launch.get('q')||'').slice(0,120);
  history.replaceState(null,'',location.pathname);
  startTrack(term);
}
