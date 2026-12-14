'use strict';
const Uta = (() => {
  const sharp = 'C C# D D# E F F# G G# A A# B'.split(' ');
  const flat = 'C Db D Eb E F Gb G Ab A Bb B'.split(' ');
  const tuning = [40,45,50,55,59,64];
  const mod = n => ((n % 12) + 12) % 12;
  const pc = s => mod(sharp.indexOf(s[0]) + (s[1]==='#' ? 1 : s[1]==='b' ? -1 : 0));
  const types = {
    '':[0,4,7], m:[0,3,7], '7':[0,4,7,10], m7:[0,3,7,10], maj7:[0,4,7,11],
    sus2:[0,2,7], sus4:[0,5,7], '7sus4':[0,5,7,10], add9:[0,4,7,2], madd9:[0,3,7,2],
    '6':[0,4,7,9], m6:[0,3,7,9], dim:[0,3,6],dim7:[0,3,6,9],aug:[0,4,8],
    '5':[0,7],m7b5:[0,3,6,10], mMaj7:[0,3,7,11], '9':[0,4,7,10,2], m9:[0,3,7,10,2],
    maj9:[0,4,7,11,2], '7b9':[0,4,7,10,1], '7#9':[0,4,7,10,3], '7#5':[0,4,8,10],
    '7b5':[0,4,6,10], '11':[0,7,10,2,5],m11:[0,3,7,10,2,5], '13':[0,4,7,10,9]
  };
  const aliases = {M:'',maj:'',min:'m',min7:'m7',M7:'maj7',M9:'maj9',sus:'sus4',
    '△7':'maj7','Δ7':'maj7','m7-5':'m7b5','-5':'b5','mM7':'mMaj7','+':'aug','°':'dim','ø':'m7b5'};
  const norm = s => s.normalize('NFKC').trim().replaceAll('♭','b').replaceAll('♯','#');
  function parse(s) {
    const t = norm(s).replace(/[()]/g,'').replace(/on(?=[A-G])/,'/');
    const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(t);
    if(!m) return null;
    const type = Object.hasOwn(aliases,m[2]) ? aliases[m[2]] : m[2];
    if(!Object.hasOwn(types,type)) return null;
    return {root:pc(m[1]),type,bass:m[3]?pc(m[3]):null, suffix:m[2],flats:m[1].includes('b')||!!m[3]?.includes('b')};
  }
  function transpose(s,steps) {
    const p=parse(s);
    if(!p || mod(steps)===0) return norm(s);
    const notes = p.flats || steps<0 ? flat:sharp;
    return notes[mod(p.root+steps)] + p.suffix + (p.bass===null?'':'/'+notes[mod(p.bass+steps)]);
  }

  // 6弦から1弦の順。x はミュート、0 は開放弦。よく使うローコードを優先。
  const open = {
    C:'x32010',Cm:'x35543',C7:'x32310',Cm7:'x35343',Cmaj7:'x32000',Cadd9:'x32033',Csus4:'x33011',Csus2:'x30013',C6:'x32210',
    D:'xx0232',Dm:'xx0231',D7:'xx0212',Dm7:'xx0211',Dmaj7:'xx0222',Dsus4:'xx0233',Dsus2:'xx0230',Dadd9:'x54230',
    E:'022100',Em:'022000',E7:'020100',Em7:'020000',Emaj7:'021100',Esus4:'022200',Eadd9:'024100',
    F:'133211',Fm:'133111',F7:'131211',Fm7:'131111',Fmaj7:'xx3210',Fadd9:'xx3213',Fsus2:'xx3011',
    G:'320003',Gm:'355333',G7:'320001',Gm7:'353333',Gmaj7:'320002',Gsus4:'330013',Gadd9:'320203',G6:'320000',
    A:'x02220',Am:'x02210',A7:'x02020',Am7:'x02010',Amaj7:'x02120',Asus4:'x02230',Asus2:'x02200',Aadd9:'x02420',
    B:'x24442',Bm:'x24432',B7:'x21202',Bm7:'x24232',Bmaj7:'x24342',Bm7b5:'x2323x',
    'G/B':'x20003','G/D':'xx0003','G/F#':'220003','G/F':'120003','G/A':'x00003','D/F#':'200232','D/A':'x00232','D/C':'x30232',
    'Dm/F':'1x0231','C/E':'032010','C/G':'332010','C/B':'x22010','C/D':'xx0010','F/C':'x33211','F/G':'3x3211','F/A':'x03211',
    'Am/G':'302210','Am7/G':'302010','Am/E':'002210','Em/G':'322000','Em/B':'x22000','E/G#':'4x2400','A/C#':'x42220','A/E':'002220'
  };
  const movable = {
    '':['133211','x13331'],m:['133111','x13321'],'7':['131211','x13131'],
    m7:['131111','x13121'],maj7:['1x221x','x13231'],sus4:['133311','x13341'],
    sus2:[null,'x13311'],'7sus4':['131311','x13141'],'5':['133xxx','x133xx'],
    m7b5:['1x110x','x1212x'],dim7:['1x010x','x1202x']
  };
  const read = (s,offset=0)=>[...s].map(n=>n==='x'?-1:Number(n)+offset);
  function barre(f) {
    const low=Math.min(...f.filter(x=>x>0));
    const left=f.indexOf(low),right=f.lastIndexOf(low);
    // Open D, D7 and similar shapes normally use separate fingers.
    if(right-left>1 && f.filter(x=>x>0).length<=3) return null;
    return left>=0 && right>left && f.slice(left,right+1).every(x=>x>=low) ?
      {left,right,fret:low}:null;
  }
  // Search one four-fret window at a time. Require the bass and defining intervals.
  function find(p) {
    const tones=types[p.type].map(n=>mod(p.root+n));
    const needed=tones.filter((v,i)=>tones.length<5||types[p.type][i]!==7);
    let best=Infinity, result=null;
    for(let low=1;low<=10;low++){
      const frets=Array.from({length:4},(_,i)=>low+i);
      if(low===1) frets.unshift(0);
      const f=Array(6).fill(-1);
      function walk(i,notes,high,pressed,skips){
        if(pressed>5||skips>1||needed.filter(v=>!notes.includes(v)).length>6-i) return;
        if(i===6){
          if(notes.length<3) return;
          const b=barre(f);
          const fingers=pressed-(b?f.filter(n=>n===b.fret).length-1:0);
          if(fingers>4) return;
          const score=high*2+fingers*2+skips*6-notes.length*2+(f[5]<0?2:0);
          if(score<best){best=score;result=f.slice()}
          return;
        }
        f[i]=-1;
        walk(i+1,notes,high,pressed,skips+(notes.length?1:0));
        for(const fret of frets){
          const note=mod(tuning[i]+fret);
          if(notes.length?!tones.includes(note):note!==(p.bass??p.root)) continue;
          if(notes.length && tuning[i]+fret<=tuning[f.findIndex(n=>n>=0)]+f[f.findIndex(n=>n>=0)]) continue;
          f[i]=fret;
          walk(i+1,[...notes,note],Math.max(high,fret),pressed+(fret>0?1:0),skips);
        }
        f[i]=-1;
      }
      walk(0,[],0,0,0);
    }
    return result;
  }
  const cache=new Map();
  function shape(name){
    const p=parse(name); if(!p) return null;
    const base=sharp[p.root]+p.type;
    const key=base+(p.bass==null||p.bass===p.root?'':'/'+sharp[p.bass]);
    if(!cache.has(key)){
      let f=null;
      if(open[key]) f=read(open[key]);
      else if(key===base&&movable[p.type]){
        const choices=movable[p.type].map((s,i)=>s ? read(s,mod(p.root-(i?10:5))):null).filter(Boolean);
        f=choices.sort((a,b)=>Math.max(...a)-Math.max(...b))[0];
      } else f=find(p);
      cache.set(key,f);
    }
    return cache.get(key);
  }

  const sectionRE=/^(?:[A-DＡ-Ｄ]メロ|大?サビ|ラスサビ|イントロ|間奏|アウトロ|エンディング|Verse|Intro|Chorus|Pre-Chorus|Bridge|Outro|Solo)\s*\d*$/i;
  function heading(l) {
    const t=l.trim();
    if(sectionRE.test(t))return t;
    const m=/^(?:#{1,3}\s+(.+)|【([^】]+)】|\[([^\]]+)\]|\{(?:c|comment|section):\s*([^}]+)\})$/i.exec(t);
    return m&&!parse(m[3]||'')&&m[3]!=='N.C.' ? m.slice(1).find(Boolean):null;
  }
  const width=c=>c==='\t'?4:c.codePointAt(0)>255?2:1;
  const cols=s=>[...s].reduce((n,c)=>n+width(c),0);
  // A chord row above a lyric row is aligned by display columns, including wide Japanese glyphs.
  function chordLine(line){
    const matches=[...line.matchAll(/[^\s|｜]+/gu)];
    if(!matches.length||!matches.every(m=>parse(m[0])||m[0]==='N.C.'))return null;
    let pos=0,column=0;
    return matches.map(m=>{
      column+=cols(line.slice(pos,m.index));pos=m.index;
      return {name:norm(m[0]),at:column};
    });
  }
  function combine(chords,text){
    const chars=[...text];let i=0,col=0,result='';
    for(const {name,at} of chords){
      while(i<chars.length && col+width(chars[i])/2<=at){col+=width(chars[i]);result+=chars[i++]}
      result+='['+name+']';
    }
    return result+chars.slice(i).join('');
  }
  function normalize(text){
    const lines=text.replace(/\r\n?/g,'\n').split('\n'),out=[];
    for(let i=0;i<lines.length;i++){
      const line=lines[i],h=heading(line);
      if(h){out.push('# '+h);continue}
      const cs=chordLine(line);
      if(!cs){out.push(line.replaceAll('［','[').replaceAll('］',']'));continue}
      const next=lines[i+1];
      const hasWords=next?.trim()&&!heading(next)&&!chordLine(next)&&!next.includes('[');
      out.push(combine(cs,hasWords?lines[++i]:''));
    }
    return out.join('\n').trim();
  }
  function rows(source){
    return normalize(source).split('\n').map(l=>{
      if(!l.trim())return {space:true};
      const head=heading(l); if(head)return {head};
      const parts=l.split(/\[([^\]\n]+)\]/);
      const chunks=[];
      if(parts[0])chunks.push({name:'',words:parts[0]});
      for(let i=1;i<parts.length;i+=2)chunks.push({name:norm(parts[i]),words:parts[i+1]||''});
      return {chunks};
    });
  }
  const progressions = [
    [['C','G','Am','Em'],['F','C','Dm7','G'],['F','G','Em','Am'],['Dm7','G','C','C']],
    [['G','D','Em','C'],['G','D','C','G']],
    [['Am','F','C','G'],['Am','Em','F','G']]
  ];
  function suggest(text,style=0){
    let lineNo=0;
    return normalize(text).split('\n').map(l=>{
      if(!l.trim()||heading(l)||l.includes('['))return l;
      const pattern=progressions[style], seq=pattern[lineNo++%pattern.length];
      const words=l.trim().split(/\s+/);
      let groups=words;
      if(words.length===1){
        const a=[...words[0]],n=a.length<=4?1:a.length<=10?2:4;
        groups=Array.from({length:n},(_,i)=>a.slice(Math.round(i*a.length/n),Math.round((i+1)*a.length/n)).join(''));
      }else if(words.length>4){
        groups=seq.map((_,i)=>words.slice(Math.round(i*words.length/4),Math.round((i+1)*words.length/4)).join(' '));
      }
      return groups.map((g,i)=>'['+seq[i]+']'+g).join(words.length>1?' ':'');
    }).join('\n');
  }
  // Resolve chord anchors before wrapping. Only lyric widths take part in
  // typesetting. For Japanese remove layout spaces; retain Latin word breaks.
  const wide=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々ー、。！？「」]/u;
  const segmenter=globalThis.Intl?.Segmenter?new Intl.Segmenter('ja',{granularity:'grapheme'}):null;
  function flow(chunks){
    const letters=[], marks=[];
    let pending=false,afterSpace=[];
    for(const {name,words} of chunks){
      if(name){
        const m={at:letters.length,name};
        marks.push(m);
        afterSpace.push(m);
      }
      const units=segmenter?segmenter.segment(words):[...words];
      for(const unit of units){
        const ch=unit.segment??unit;
        if(/\s/u.test(ch)){pending=true;continue}
        if(pending&&letters.length&&!wide.test(letters.at(-1))&&!wide.test(ch)){
          letters.push(' ');
          for(const marker of afterSpace)marker.at=letters.length;
        }
        pending=false;afterSpace=[];
        letters.push(ch);
      }
    }
    return {letters,marks};
  }
  function wrapFlow({letters,marks},measure,width,limit){
    const lines=[];
    let start=0,mi=0;
    while(start<letters.length){
      let end=start,w=0,wordBreak=-1;
      while(end<letters.length){
        const size=measure(letters[end]);
        if(w+size>width && end>start)break;
        w+=size;
        if(letters[end]===' ')wordBreak=end;
        end++;
      }
      if(end<letters.length&&wordBreak>start&&/[\p{Script=Latin}\d]/u.test(letters[end-1])&&/[\p{Script=Latin}\d]/u.test(letters[end]))end=wordBreak+1;
      if(marks[mi+limit]?.at<end && marks[mi+limit].at>start)end=marks[mi+limit].at;
      // Prefer a chord change to leaving just the end of a phrase on its own.
      if(end<letters.length){
        const floor=start+Math.max(1,Math.floor((end-start)*.47));
        let best=-1;
        for(let j=mi;j<marks.length&&marks[j].at<=end;j++){
          const at=marks[j].at;
          if(at>=floor&&letters.length-at>=3)best=at;
        }
        if(best>start)end=best;
        else if(letters.length-end<3&&end-start>=6&&wide.test(letters[end]))end=letters.length-3;
      }
      const from=mi;
      while(mi<marks.length&&(marks[mi].at<end||end===letters.length))mi++;
      lines.push({start,end,marks:marks.slice(from,mi)});
      start=end;
    }
    if(!letters.length)lines.push({start:0,end:0,marks});
    return lines;
  }
  // Least-squares placement with minimum distance. Pool adjacent violations
  // in a coordinate system with the diagram widths subtracted.
  function distribute(points,pitch,width){
    const clusters=[];
    points.forEach((x,i)=>{
      clusters.push({sum:x-i*pitch,n:1});
      while(clusters.length>1){
        const a=clusters.at(-2),b=clusters.at(-1);
        if(a.sum/a.n<=b.sum/b.n)break;
        a.n+=b.n;a.sum+=b.sum;clusters.pop();
      }
    });
    const hi=width-(points.length-.5)*pitch;
    return clusters.flatMap(g=>Array(g.n).fill(Math.max(pitch/2,Math.min(hi,g.sum/g.n)))).map((v,i)=>v+i*pitch);
  }
  return {flow,wrapFlow,distribute,parse,shape,barre,transpose,tuning,types,rows,normalize,suggest,open,mod,sharp};
})();
if(typeof module!=='undefined')module.exports=Uta;
