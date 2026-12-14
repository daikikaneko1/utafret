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
