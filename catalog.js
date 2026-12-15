'use strict';
const Catalog=(()=>{
  const normalize=s=>(s||'').normalize('NFKC').toLowerCase()
    .replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
    .replace(/[’‘]/g,"'").replace(/[\s・]/gu,'');
  const key=s=>JSON.stringify([normalize(s.title),normalize(s.artist)]);
  // Short local index for instant suggestions while the catalogue loads.
  const index=[
    ['ゆず','夏色','栄光の架橋','サヨナラバス','いつか','虹','友達の唄','春風','表裏一体','桜木町','センチメンタル','からっぽ','雨のち晴レルヤ','逢いたい','地下街','贈る詩'],
    ['スピッツ','チェリー','空も飛べるはず','ロビンソン','楓','春の歌','渚','美しい鰭','スターゲイザー','青い車','君が思い出になる前に','優しいあの子'],
    ['あいみょん','マリーゴールド','裸の心','君はロックを聴かない','愛を伝えたいだとか','ハルノヒ','愛の花','今夜このまま','桜が降る夜は'],
    ['秦 基博','ひまわりの約束','鱗','アイ','Rain','僕らをつなぐもの'],
    ['中島みゆき','糸','時代','地上の星','ファイト！','銀の龍の背に乗って'],
    ['Bank Band','糸','歌うたいのバラッド'],
    ['斉藤和義','歌うたいのバラッド','歩いて帰ろう','ずっと好きだった'],
    ['福山雅治','桜坂','家族になろうよ','虹','道標','HELLO'],
    ['菅田将暉','虹','さよならエレジー','まちがいさがし'],
    ['コブクロ','桜','蕾','ここにしか咲かない花','永遠にともに','赤い糸','流星','風'],
    ['河口恭吾','桜'],['森山直太朗','さくら（独唱）'],['ケツメイシ','さくら','夏の思い出'],
    ['スキマスイッチ','奏（かなで）','全力少年','ボクノート','藍'],
    ['Mr.Children','終わりなき旅','HANABI','Tomorrow never knows','名もなき詩','しるし','抱きしめたい','Sign','innocent world','365日','くるみ','HERO'],
    ['back number','水平線','クリスマスソング','高嶺の花子さん','ヒロイン','ハッピーエンド','花束','怪盗','瞬き','アイラブユー'],
    ['優里','ドライフラワー','ベテルギウス','かくれんぼ','レオ','ビリミリオン'],
    ['米津玄師','Lemon','アイネクライネ','さよーならまたいつか！','馬と鹿','パプリカ','KICK BACK','ピースサイン','感電'],
    ['Official髭男dism','Pretender','I LOVE...','宿命','Subtitle','115万キロのフィルム'],
    ['一青窈','ハナミズキ'],['徳永英明','壊れかけのRadio','ハナミズキ','糸'],
    ['サザンオールスターズ','真夏の果実','涙のキッス','TSUNAMI','いとしのエリー','希望の轍'],
    ['桑田佳祐','白い恋人達','明日晴れるかな','波乗りジョニー'],
    ['レミオロメン','3月9日','粉雪','南風'],['藤巻亮太','3月9日'],
    ['スガ シカオ','夜空ノムコウ'],['SMAP','夜空ノムコウ','世界に一つだけの花','らいおんハート'],
    ['森山良子','涙そうそう'],['夏川りみ','涙そうそう'],['BEGIN','島人ぬ宝','涙そうそう'],
    ['松任谷由実','春よ、来い','真夏の夜の夢','卒業写真'],['荒井由実','やさしさに包まれたなら','卒業写真','ひこうき雲'],
    ['松山千春','大空と大地の中で','長い夜','恋'],['星野源','恋','SUN','アイデア'],
    ['長渕剛','乾杯','とんぼ','巡恋歌','しあわせになろうよ'],
    ['尾崎豊','I LOVE YOU','卒業','僕が僕であるために','15の夜','OH MY LITTLE GIRL'],
    ['イルカ','なごり雪'],['かぐや姫','なごり雪','神田川'],['井上陽水','少年時代','夢の中へ','傘がない'],
    ['DREAMS COME TRUE','未来予想図II','大阪LOVER','やさしいキスをして'],
    ['小田和正','たしかなこと','言葉にできない','ラブ・ストーリーは突然に'],
    ['山崎まさよし','One more time, One more chance','セロリ'],['奥田民生','さすらい','イージュー★ライダー'],
    ['BUMP OF CHICKEN','天体観測','花の名','車輪の唄','ray'],['RADWIMPS','なんでもないや','前前前世','スパークル'],
    ['Mrs. GREEN APPLE','青と夏','点描の唄','僕のこと','ライラック','ケセラセラ','ダンスホール','Soranji'],
    ['YOASOBI','夜に駆ける','アイドル','群青','ハルカ'],['ヨルシカ','ただ君に晴れ','花に亡霊','春泥棒'],
    ['Vaundy','怪獣の花唄','踊り子','napori'],['藤井 風','きらり','花','満ちてゆく','帰ろう'],
    ['あたらよ','10月無口な君を忘れる'],['HY','366日','AM11:00','あなた'],
    ['清水翔太','花束のかわりにメロディーを','HOME'],['MONGOL800','小さな恋のうた','あなたに'],
    ['大塚 愛','さくらんぼ','プラネタリウム','金魚花火'],['宇多田ヒカル','First Love','花束を君に','Automatic'],
    ['絢香','三日月','にじいろ'],['YUI','CHE.R.RY','Good-bye days'],['川崎鷹也','魔法の絨毯'],
    ['Oasis','Wonderwall',"Don't Look Back in Anger"],['The Beatles','Let It Be','Yesterday','Hey Jude','Blackbird'],
    ['Ed Sheeran','Perfect','Shape of You','Photograph'],['Eric Clapton','Tears in Heaven','Wonderful Tonight']
  ].flatMap(([artist,...songs])=>songs.map(title=>({title,artist})));
  // Local search also works while a kana-to-kanji conversion is in progress.
  // Keep the original spelling for display, selection and duplicate detection.
  const aliases=new Map();
  for(const row of [
    'ドライフラワー dryflower どらいふらわあ どらいふらわぁ',
    'ゆず yuzu','スピッツ spitz','あいみょん aimyon','秦基博 はたもとひろ',
    '中島みゆき なかじまみゆき','斉藤和義 さいとうかずよし','福山雅治 ふくやままさはる',
    '菅田将暉 すだまさき','コブクロ kobukuro','河口恭吾 かわぐちきょうご','森山直太朗 もりやまなおたろう',
    'Mr.Children みすちる みすたーちるどれん mrchildren','backnumber ばっくなんばー',
    '優里 ゆうり yuuri','米津玄師 よねづけんし よねずけんし','Official髭男dism ひげだん おふぃしゃるひげだんでぃずむ 髭男',
    '一青窈 ひととよう','徳永英明 とくながひであき','桑田佳祐 くわたけいすけ','藤巻亮太 ふじまきりょうた',
    'スガシカオ すがしかお','SMAP すまっぷ','森山良子 もりやまりょうこ','夏川りみ なつかわりみ',
    '松任谷由実 まつとうやゆみ ゆーみん','荒井由実 あらいゆみ ゆーみん','松山千春 まつやまちはる',
    '星野源 ほしのげん','長渕剛 ながぶちつよし','尾崎豊 おざきゆたか','井上陽水 いのうえようすい',
    'DREAMSCOMETRUE どりかむ','小田和正 おだかずまさ','山崎まさよし やまざきまさよし',
    '奥田民生 おくだたみお','BUMPOFCHICKEN ばんぷ','RADWIMPS らっど',
    'Mrs.GREENAPPLE みせす みせすぐりーんあっぷる mrsgreenapple','YOASOBI よあそび',
    'Vaundy ばうんでぃ','藤井風 ふじいかぜ','HY えいちわい','清水翔太 しみずしょうた',
    'MONGOL800 もんぱち もんごる800','大塚愛 おおつかあい','宇多田ヒカル うただひかる',
    '絢香 あやか','川崎鷹也 かわさきたかや','TheBeatles びーとるず','Oasis おあしす',
    'EdSheeran えどしーらん','EricClapton えりっくくらぷとん',
    '夏色 なついろ natsuiro','栄光の架橋 えいこうのかけはし','虹 にじ','友達の唄 ともだちのうた',
    '春風 はるかぜ','表裏一体 ひょうりいったい','桜木町 さくらぎちょう','雨のち晴レルヤ あめのちはれるや',
    '逢いたい あいたい','地下街 ちかがい','贈る詩 おくるうた','チェリー cherry','空も飛べるはず そらもとべるはず',
    '楓 かえで','春の歌 はるのうた','渚 なぎさ','美しい鰭 うつくしいひれ','青い車 あおいくるま',
    '君が思い出になる前に きみがおもいでになるまえに','優しいあの子 やさしいあのこ',
    'マリーゴールド まりーごーるど marigold','裸の心 はだかのこころ','君はロックを聴かない きみはろっくをきかない',
    '愛を伝えたいだとか あいをつたえたいだとか','愛の花 あいのはな','今夜このまま こんやこのまま',
    '桜が降る夜は さくらがふるよるは','ひまわりの約束 ひまわりのやくそく','鱗 うろこ','僕らをつなぐもの ぼくらをつなぐもの',
    '糸 いと','時代 じだい','地上の星 ちじょうのほし','銀の龍の背に乗って ぎんのりゅうのせにのって',
    '歌うたいのバラッド うたうたいのばらっど','歩いて帰ろう あるいてかえろう','桜坂 さくらざか',
    '家族になろうよ かぞくになろうよ','道標 みちしるべ','桜 さくら','蕾 つぼみ','さくら（独唱） さくらどくしょう',
    'ここにしか咲かない花 ここにしかさかないはな','永遠にともに とわにともに','赤い糸 あかいいと','流星 りゅうせい',
    '夏の思い出 なつのおもいで','全力少年 ぜんりょくしょうねん','奏（かなで） かなで','藍 あい','風 かぜ',
    '終わりなき旅 おわりなきたび','HANABI はなび','名もなき詩 なもなきうた','抱きしめたい だきしめたい',
    '水平線 すいへいせん','高嶺の花子さん たかねのはなこさん','花束 はなたば','怪盗 かいとう','瞬き まばたき',
    'Lemon れもん','馬と鹿 うまとしか','感電 かんでん','Pretender ぷりてんだー','宿命 しゅくめい','Subtitle さぶたいとる',
    '真夏の果実 まなつのかじつ','涙のキッス なみだのきっす','TSUNAMI つなみ','希望の轍 きぼうのわだち',
    '白い恋人達 しろいこいびとたち','明日晴れるかな あしたはれるかな','波乗りジョニー なみのりじょにー',
    '3月9日 さんがつここのか 3がつ9か','粉雪 こなゆき','南風 みなみかぜ','夜空ノムコウ よぞらのむこう',
    '世界に一つだけの花 せかいにひとつだけのはな','涙そうそう なだそうそう なみだそうそう','島人ぬ宝 しまんちゅぬたから',
    '春よ、来い はるよこい','真夏の夜の夢 まなつのよのゆめ','卒業写真 そつぎょうしゃしん',
    'やさしさに包まれたなら やさしさにつつまれたなら','大空と大地の中で おおぞらとだいちのなかで','長い夜 ながいよる',
    '恋 こい','乾杯 かんぱい','巡恋歌 じゅんれんか','卒業 そつぎょう','僕が僕であるために ぼくがぼくであるために',
    '15の夜 じゅうごのよる','なごり雪 なごりゆき','神田川 かんだがわ','少年時代 しょうねんじだい',
    '夢の中へ ゆめのなかへ','傘がない かさがない','未来予想図II みらいよそうず','言葉にできない ことばにできない',
    '天体観測 てんたいかんそく','花の名 はなのな','車輪の唄 しゃりんのうた','前前前世 ぜんぜんぜんせ',
    '青と夏 あおとなつ','点描の唄 てんびょうのうた','僕のこと ぼくのこと','夜に駆ける よるにかける',
    '群青 ぐんじょう','ただ君に晴れ ただきみにはれ','花に亡霊 はなにぼうれい','春泥棒 はるどろぼう',
    '怪獣の花唄 かいじゅうのはなうた','踊り子 おどりこ','花 はな','満ちてゆく みちてゆく','帰ろう かえろう',
    '花束のかわりにメロディーを はなたばのかわりにめろでぃーを','小さな恋のうた ちいさなこいのうた',
    '金魚花火 きんぎょはなび','三日月 みかづき','魔法の絨毯 まほうのじゅうたん'
  ]){
    const [name,...variants]=row.split(' ');
    aliases.set(normalize(name),variants);
  }
  function spellings(name){
    // The last form helps match partially converted personal song titles.
    const kana=name.replaceAll('飛べ','とべ').replaceAll('鳥','とり').replaceAll('夏','なつ').replaceAll('色','いろ');
    return [name,...(aliases.get(name)||[]),...(kana!==name?[kana]:[])];
  }
  const firstArtist=new Map(),known=new Set();
  for(const s of index){
    const title=normalize(s.title);
    known.add(key(s));
    if(!firstArtist.has(title))firstArtist.set(title,key(s));
  }
  // Short chord-change drills. A drill is distinct from the full arrangement,
  // and is never assigned to a different artist just because the title matches.
  const practice=new Map([
    ['優里','ドライフラワー','Cadd9 G Dsus4 Em7',0],
    ['ゆず','夏色','C F Am G',3],
    ['ゆず','栄光の架橋','C G Am Em F G C C',4],
    ['スピッツ','チェリー','C G Am Em F C F G',0],
    ['スピッツ','空も飛べるはず','C G Am Am C G Am Am',0],
    ['あいみょん','マリーゴールド','C G Am G F C F G',2],
    ['The Beatles','Let It Be','C G Am F C G F C',0],
    ['Oasis','Wonderwall','Em7 G Dsus4 A7sus4',2],
    ['Ed Sheeran','Perfect','G Em C D',1],
    ['Ed Sheeran','Shape of You','Am Dm F G',4]
  ].map(([artist,title,chords,capo])=>[key({artist,title}),{names:chords.split(' '),capo}]));
  const exercise=s=>practice.get(key(s));
  // Prefer artist-qualified results when a plain title is likely to point
  // to another performance, especially for covers and shared titles.
  function needsArtist(s,rows=[]){
    const title=normalize(s.title);
    const primary=firstArtist.get(title);
    if(primary)return primary!==key(s);
    const first=rows.find(v=>normalize(v.title)===title);
    return !!first&&key(first)!==key(s);
  }
  function clean(value){
    return typeof value==='string'?value.replace(/[\u0000-\u001f]/g,' ').trim().slice(0,120):'';
  }
  function tracks(raw){
    return (Array.isArray(raw)?raw:[]).slice(0,50).map(r=>({
      title:clean(r?.trackName),artist:clean(r?.artistName)
    })).filter(s=>s.title&&s.artist);
  }
  function rank(value,saved,remote=[]){
    const q=normalize(value),terms=value.trim().split(/[\s　]+/u).map(normalize);
    const candidates=new Map();
    function add(s,source){
      const k=key(s);
      if(candidates.has(k))return;
      const titles=spellings(normalize(s.title)),artists=spellings(normalize(s.artist));
      const pair=titles.some(t=>artists.some(a=>q===t+a||q===a+t));
      const matches=pair||terms.every(t=>titles.some(x=>x.includes(t))||artists.some(x=>x.includes(t)));
      if(!matches&&source!=='net')return;
      const priority=titles.includes(q)||pair?0:titles.some(t=>t.startsWith(q))?10:
        artists.includes(q)?15:titles.some(t=>t.includes(q))?20:matches?25:40;
      const noise=/カラオケ|オルゴール|うたっちゃ王|karaoke|カバー|歌っちゃ王|instrumental|トリビュート|カヴァー/i.test(s.title+s.artist);
      const score=priority+(source==='saved'?-4:known.has(k)?-1:0)+(noise?45:0);
      candidates.set(k,{song:s,source,score});
    }
    saved.forEach(s=>add(s,'saved'));
    if(q){
      remote.forEach(s=>add(s,'net'));
      index.forEach(s=>add(s,'index'));
    }
    return [...candidates.values()].sort((a,b)=>a.score-b.score).map(entry=>{
      if(entry.source!=='saved')entry.byArtist=needsArtist(entry.song,remote);
      return entry;
    });
  }
  // Show local matches on every change, including uncommitted IME text.
  // Only the arrow/Enter shortcuts need to wait for conversion to finish.
  function watchInput(input,refresh){
    let composing=false,previous=input.value;
    const check=()=>{
      if(previous===input.value)return;
      previous=input.value;
      refresh(composing);
    };
    input.addEventListener('compositionstart',()=>{composing=true});
    input.addEventListener('compositionupdate',()=>queueMicrotask(check));
    input.addEventListener('compositionend',()=>{composing=false;check()});
    input.addEventListener('input',e=>{
      if(!e.isComposing)composing=false;
      check();
    });
    input.addEventListener('blur',()=>{composing=false});
    input.addEventListener('search',check);
    input.addEventListener('keyup',check);
    return {
      busy:e=>composing||e.isComposing||e.keyCode===229,
      sync:()=>{previous=input.value;composing=false}
    };
  }
  return {key,normalize,tracks,rank,exercise,watchInput};
})();
if(typeof module!=='undefined')module.exports=Catalog;
