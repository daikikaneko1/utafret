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
  // Short chord-change drills. A drill is distinct from the full arrangement,
  // and is never assigned to a different artist just because the title matches.
  const practice=new Map([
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
    const first=index.find(v=>normalize(v.title)===title)||rows.find(v=>normalize(v.title)===title);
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
      const title=normalize(s.title),artist=normalize(s.artist);
      const matches=terms.every(t=>title.includes(t)||artist.includes(t))||q===title+artist||q===artist+title;
      if(!matches&&source!=='net')return;
      const priority=title===q||q===title+artist||q===artist+title?0:
        title.startsWith(q)?10:artist===q?15:title.includes(q)?20:matches?25:40;
      const noise=/カラオケ|オルゴール|うたっちゃ王|karaoke|カバー|歌っちゃ王|instrumental|トリビュート|カヴァー/i.test(s.title+s.artist);
      const score=priority+(source==='saved'?-4:source==='index'?-1:0)+(noise?45:0);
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
  return {key,normalize,tracks,rank,exercise};
})();
if(typeof module!=='undefined')module.exports=Catalog;
