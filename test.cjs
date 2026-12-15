const assert=require('node:assert/strict');
const u=require('./music.js');
const basic=['','m','7','maj7','m7','sus4','sus2','add9','dim','dim7','m7b5','7sus4','6','m6','aug','5'];
function check(c){
  const p=u.parse(c), f=u.shape(c);
  assert(f && f.length===6,c);
  const sounds=f.flatMap((n,i)=>n<0?[]:[u.tuning[i]+n]);
  assert.equal(Math.min(...sounds)%12,p.bass??p.root,c+' bass');
  const tones=sounds.map(n=>u.mod(n-p.root));
  assert(tones.slice(1).every(n=>u.types[p.type].includes(n)),c+' extra note');
  for(const n of u.types[p.type])assert(tones.includes(n)||(n===7&&u.types[p.type].length>=4),c+' missing '+n);
  const fingers=f.filter(n=>n>0);
  assert(Math.max(...fingers)-Math.min(...fingers)<=3,c+' stretch');
}
for(const c in u.open)check(c);
for(const note of u.sharp)for(const ext of basic) check(note+ext);
assert.deepEqual(u.shape('G/B'),[-1,2,0,0,0,3]);
assert.equal(u.barre(u.shape('D')),null);
assert.deepEqual(u.barre(u.shape('F')),{left:0,right:5,fret:1});
assert.deepEqual(u.shape('D♭m7'),u.shape('C#m7'));
assert.equal(u.transpose('D/F#',-2),'C/E');
assert.equal(u.transpose('G/B',2),'A/C#');
assert.equal(u.normalize('Aメロ\nC   G\n空の色'),'# Aメロ\n[C]空の[G]色');
assert.equal(u.normalize('C   G    Am\nF    C'),'[C][G][Am]\n[F][C]');
assert.equal(u.normalize('【サビ】\n[Em]町の[G]灯り'),'# サビ\n[Em]町の[G]灯り');
assert.equal(u.suggest('[Em]風の中\n朝の空に'),'[Em]風の中\n[C]朝の空に');
assert.equal(u.suggest('朝が 来る 道の 上'),'[C]朝が [G]来る [Am]道の [Em]上');
assert.equal(u.shape('invalid'),null);
console.log('Chord shapes, bass notes, barre, transposition and parsing passed');
const flow=u.flow(u.rows('[C]空　 [G]に[Am7]浮かぶ [Dm]雲')[0].chunks);
assert.equal(flow.letters.join(''),'空に浮かぶ雲');
assert.deepEqual(flow.marks.map(m=>m.at),[0,1,2,5]);
const lyric=u.flow(u.rows('[C]Hello [G]world  [Am]青い　海')[0].chunks);
assert.equal(lyric.letters.join(''),'Hello world青い海');
assert.deepEqual(lyric.marks.map(m=>m.at),[0,6,11]);
for(const source of ['[C]空[G]に[Am7]浮かぶ[Dm]雲','[F][G][Am][C]','[D]朝[A]の[Bm]風[G][C]','夏[G]の[D]雲[Am]と[C]空','[C]A song [D]in the [F]rain']){
 const f=u.flow(u.rows(source)[0].chunks);
 for(let size=1;size<=28;size++){
   const lines=u.wrapFlow(f,()=>1,size,3);
   assert.deepEqual(lines.flatMap(l=>l.marks),f.marks);
   assert.equal(lines.map(l=>f.letters.slice(l.start,l.end).join('')).join(''),f.letters.join(''));
   for(const l of lines)assert(l.end-l.start<=size);
 }
}
for(let w=200;w<1440;w+=11){
 for(let n=1;n<=10;n++){
   const pitch=Math.min(68,w/n),xs=u.distribute(Array.from({length:n},(_,i)=>Math.min(w,i*32+10)),pitch,w);
   assert(xs[0]>=pitch/2-1e-6&&xs.at(-1)<=w-pitch/2+1e-6);
   for(let i=1;i<n;i++)assert(xs[i]-xs[i-1]>=pitch-1e-6);
 }
}
console.log('Continuous lyrics, language spacing, wrapping and collision checks passed');

const catalog=require('./catalog.js');
const stored={title:'虹',artist:'ゆず',id:'mine',text:'[C]test'};
const duplicates=catalog.tracks([{trackName:'虹',artistName:'ゆず'}, {trackName:'虹',artistName:'菅田将暉'}, {trackName:' 虹 ',artistName:'ゆず'}]);
const picks=catalog.rank('虹',[stored],duplicates);
assert.equal(picks[0].song,stored);
assert.equal(picks[0].source,'saved');
assert.equal(picks.filter(d=>d.song.artist==='ゆず'&&d.song.title==='虹').length,1);
assert.ok(picks.some(d=>d.song.artist==='菅田将暉'&&d.song.title==='虹'&&d.source==='net'));
assert.ok(catalog.rank('糸',[]).filter(d=>d.song.title==='糸').length>=2);
assert.equal(catalog.rank('ユズ　虹',[stored])[0].song,stored);
assert.equal(catalog.rank('虹 福山',[])[0].song.artist,'福山雅治');
assert.equal(catalog.rank('ちぇりー',[])[0].song.title,'チェリー');
assert.equal(catalog.rank('ＬＥＴ　ＩＴ　ＢＥ',[])[0].song.artist,'The Beatles');
assert.deepEqual(catalog.tracks([{trackName:'',artistName:'X'},null,{}, {trackName:'Y',artistName:0}]),[]);
assert.deepEqual(catalog.rank('',[]),[]);
assert.equal(catalog.rank('',[stored])[0].song,stored);
assert.equal(catalog.rank('トリオ',[],[{title:'新曲',artist:'トリオ'}])[0].song.title,'新曲');
console.log('Song suggestions, artist disambiguation, kana, saved sheets and metadata checks passed');

assert.equal(catalog.exercise({title:'夏色',artist:'ユズ'}).capo,3);
assert.equal(catalog.exercise({title:'夏色',artist:'別の歌手'}),undefined);
let exercises=0;
for(const a of ['ゆず','あいみょん','スピッツ','優里','Ed Sheeran','Oasis','The Beatles']){
  for(const entry of catalog.rank(a,[])){
    const drill=catalog.exercise(entry.song);
    if(!drill)continue;
    exercises++;
    for(const name of drill.names){
      const sounding=u.transpose(name,drill.capo);
      assert.ok(u.shape(name),name);
      assert.deepEqual(u.shape(u.transpose(sounding,-drill.capo)),u.shape(name));
    }
  }
}
assert.equal(exercises,10);
console.log('Artist-specific exercises and capo positions passed');

const choices=catalog.rank('夏色',[],[{title:'夏色',artist:'別の歌手'}]);
assert.equal(choices.find(x=>x.song.artist==='ゆず').byArtist,false);
assert.equal(choices.find(x=>x.song.artist==='別の歌手').byArtist,true);

const dry={title:'ドライフラワー',artist:'優里'};
const covers=[{title:dry.title,artist:'A Cover'},dry,{title:dry.title,artist:'オルゴール'}];
for(const word of ['ど','どらい','ドライ','ﾄﾞﾗｲﾌﾗﾜｰ','ドライフラワー','dry flower','どらいふらわー ゆうり','優里　ドライ']){
  for(const net of [[],covers]){
    const top=catalog.rank(word,[],net)[0];
    assert.deepEqual(top.song,dry,word);
    assert.equal(top.byArtist,false);
    assert.equal(catalog.rank(word,[dry],net)[0].source,'saved');
  }
}
assert.equal(catalog.rank('なついろ',[])[0].song.title,'夏色');
assert.equal(catalog.rank('えいこう',[])[0].song.title,'栄光の架橋');
assert.equal(catalog.rank('よねづ れもん',[])[0].song.title,'Lemon');
const field=new EventTarget(),seen=[];
field.value='';
const watcher=catalog.watchInput(field,ime=>{
  seen.push([field.value,ime,catalog.rank(field.value,[])[0]?.song.title]);
});
function typeEvent(type,value,ime){
  field.value=value;
  field.dispatchEvent(Object.assign(new Event(type),{isComposing:ime}));
}
typeEvent('compositionstart','',true);
typeEvent('input','どらい',true);
assert.deepEqual(seen.at(-1),['どらい',true,dry.title]);
assert.ok(watcher.busy({key:'Enter'}));
typeEvent('input',dry.title,true);
typeEvent('compositionend',dry.title,false);
assert.equal(seen.length,2);
assert.deepEqual(seen.at(-1),[dry.title,true,dry.title]);
assert.ok(!watcher.busy({key:'Enter'}));
typeEvent('search','',false);
typeEvent('input','ドライ',false);
typeEvent('keyup','ドライ',false);
assert.equal(seen.length,4);
assert.deepEqual(seen.at(-1),['ドライ',false,dry.title]);
typeEvent('compositionstart','ドライ',true);
typeEvent('blur','ドライ',false);
typeEvent('input','夏色',false);
assert.deepEqual(seen.at(-1),['夏色',false,'夏色']);
console.log('IME pre-edit, converted text, partial and half-width titles, saved and live results passed');
