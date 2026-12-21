/* ======================= 3.5 · divertimento, effetti e benessere ======================= */
var studyNodes = null, studyDuckK = 1;            /* var: li legge anche setState, che parte prima di questo modulo */
let moods = store.get('jarvis.moods', {}), water = store.get('jarvis.water', null), secrets = store.get('jarvis.secrets', []), board = store.get('jarvis.board', null);
let partyOn = 0, partyT = 0, metro = null, eyeMs = store.get('jarvis.eyeMs', 0), eyeOn = false, brOn = null, coinBusy = false;
Object.assign(PSTORE, {moods:() => moods, water:() => water, secrets:() => secrets});
const dayIdx = n => { const d = new Date(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5) * 7 + d.getFullYear() + (n || 0); };

/* ---- curiosità e frase del giorno ---- */
const FACTS = [
  ['Il miele non scade mai: nelle tombe egizie se n\'è trovato di ancora commestibile.', 'Honey never spoils: edible honey has been found in ancient Egyptian tombs.'],
  ['Il polpo ha tre cuori e il sangue blu.', 'An octopus has three hearts and blue blood.'],
  ['Su Venere un giorno dura più di un anno.', 'On Venus, a day lasts longer than a year.'],
  ['Le banane sono bacche, le fragole invece no.', 'Bananas are berries, but strawberries are not.'],
  ['D\'estate la Torre Eiffel può crescere di circa 15 centimetri, perché il ferro si dilata con il caldo.', 'In summer the Eiffel Tower can grow about fifteen centimetres, because the iron expands in the heat.'],
  ['La balenottera azzurra è l\'animale più grande mai esistito, più grande di qualsiasi dinosauro.', 'The blue whale is the largest animal that has ever lived, bigger than any dinosaur.'],
  ['Le lontre marine si tengono per mano quando dormono, per non allontanarsi.', 'Sea otters hold hands while they sleep, so they don\'t drift apart.'],
  ['Un fulmine è circa cinque volte più caldo della superficie del Sole.', 'A bolt of lightning is about five times hotter than the surface of the Sun.'],
  ['Gli squali esistono da prima degli alberi.', 'Sharks have been around for longer than trees.'],
  ['La galleria di base del San Gottardo, 57 chilometri, è la galleria ferroviaria più lunga del mondo.', 'The Gotthard Base Tunnel, 57 kilometres long, is the longest railway tunnel in the world.'],
  ['Le formiche non hanno polmoni: respirano attraverso piccoli fori sul corpo.', 'Ants have no lungs: they breathe through tiny holes in their bodies.'],
  ['Il cervello usa circa un quinto di tutta l\'energia del corpo.', 'Your brain uses about a fifth of all your body\'s energy.'],
  ['Su Marte i tramonti sono azzurri.', 'On Mars, sunsets are blue.'],
  ['Le stelle marine non hanno un cervello.', 'Starfish don\'t have a brain.'],
  ['Gli Aztechi usavano i semi di cacao come moneta.', 'The Aztecs used cocoa beans as money.'],
  ['Le impronte digitali dei koala sono quasi uguali alle nostre.', 'Koala fingerprints are almost identical to ours.'],
  ['La Grande Muraglia cinese non si vede a occhio nudo dallo spazio: è troppo stretta.', 'The Great Wall of China can\'t be seen from space with the naked eye: it\'s far too narrow.'],
  ['Un anno su Mercurio dura solo 88 giorni.', 'A year on Mercury lasts only 88 days.'],
  ['Le farfalle sentono i sapori con le zampe.', 'Butterflies taste with their feet.'],
  ['Un neonato ha circa 300 ossa, un adulto 206: crescendo alcune si uniscono.', 'A newborn baby has about 300 bones and an adult has 206: some of them fuse as we grow.'],
  ['La luce del Sole impiega circa 8 minuti ad arrivare sulla Terra.', 'Sunlight takes about eight minutes to reach the Earth.'],
  ['I gatti non sentono il sapore dolce.', 'Cats can\'t taste sweetness.'],
  ['L\'Everest cresce ancora di qualche millimetro ogni anno.', 'Mount Everest is still growing by a few millimetres every year.'],
  ['La giraffa ha nel collo lo stesso numero di vertebre di una persona: sette.', 'A giraffe has the same number of neck bones as a person: seven.'],
  ['Un cucchiaino di stella di neutroni peserebbe miliardi di tonnellate.', 'A teaspoon of a neutron star would weigh billions of tonnes.'],
  ['I delfini si chiamano a vicenda con un fischio tutto loro, come un nome.', 'Dolphins call each other with their own special whistle, like a name.'],
  ['Le api si spiegano dove sono i fiori ballando.', 'Bees tell each other where the flowers are by dancing.'],
  ['Il ghiaccio galleggia perché è più leggero dell\'acqua liquida.', 'Ice floats because it is lighter than liquid water.'],
  ['La Svizzera ha quattro lingue nazionali: tedesco, francese, italiano e romancio.', 'Switzerland has four national languages: German, French, Italian and Romansh.'],
  ['Gli elefanti sono tra i pochi animali che si riconoscono allo specchio.', 'Elephants are among the few animals that recognise themselves in a mirror.']
];
const QUOTES = [
  ['Fatti non foste a viver come bruti, ma per seguir virtute e canoscenza.', 'You were not made to live like brutes, but to follow virtue and knowledge.', 'Dante Alighieri'],
  ['La fantasia è più importante della conoscenza.', 'Imagination is more important than knowledge.', 'Albert Einstein'],
  ['La vita è come andare in bicicletta: per restare in equilibrio devi muoverti.', 'Life is like riding a bicycle: to keep your balance, you must keep moving.', 'Albert Einstein'],
  ['Fai o non fare. Non c\'è provare.', 'Do or do not. There is no try.', 'Yoda'],
  ['Le grandi cose non si fanno d\'impulso, ma con una serie di piccole cose messe insieme.', 'Great things are not done by impulse, but by a series of small things brought together.', 'Vincent van Gogh'],
  ['Il genio è uno per cento ispirazione e novantanove per cento sudore.', 'Genius is one per cent inspiration and ninety-nine per cent perspiration.', 'Thomas Edison'],
  ['Il cammino di mille miglia comincia con un passo.', 'A journey of a thousand miles begins with a single step.', 'Lao Tzu'],
  ['Non si vede bene che col cuore. L\'essenziale è invisibile agli occhi.', 'One sees clearly only with the heart. What is essential is invisible to the eye.', 'Antoine de Saint-Exupéry'],
  ['Non tutti quelli che vagano si sono persi.', 'Not all those who wander are lost.', 'J.R.R. Tolkien'],
  ['Nessun uomo è un\'isola.', 'No man is an island.', 'John Donne'],
  ['Carpe diem: cogli l\'attimo.', 'Carpe diem: seize the day.', 'Orazio'],
  ['Ad astra per aspera: alle stelle, attraverso le difficoltà.', 'Ad astra per aspera: to the stars, through difficulties.', 'motto latino'],
  ['Conosci te stesso.', 'Know thyself.', 'tempio di Delfi'],
  ['Verso l\'infinito e oltre!', 'To infinity and beyond!', 'Buzz Lightyear'],
  ['Io sono Iron Man.', 'I am Iron Man.', 'Tony Stark'],
  ['Che la Forza sia con te.', 'May the Force be with you.', 'Star Wars'],
  ['Hakuna matata: vivi e lascia vivere, senza pensieri.', 'Hakuna matata: no worries.', 'Il re leone'],
  ['Sbagliando s\'impara.', 'We learn from our mistakes.', 'proverbio'],
  ['Chi va piano va sano e va lontano.', 'Slow and steady goes a long way.', 'proverbio'],
  ['Roma non è stata costruita in un giorno.', 'Rome wasn\'t built in a day.', 'proverbio'],
  ['Chi trova un amico trova un tesoro.', 'Whoever finds a friend finds a treasure.', 'proverbio'],
  ['Dopo la pioggia viene il sereno.', 'After the rain comes the sunshine.', 'proverbio'],
  ['Volere è potere.', 'Where there\'s a will, there\'s a way.', 'proverbio'],
  ['Meglio tardi che mai.', 'Better late than never.', 'proverbio']
];
const factToday = () => FACTS[dayIdx() % FACTS.length], quoteToday = () => QUOTES[dayIdx(3) % QUOTES.length];

/* ---- moneta e dadi ---- */
const DIE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
function coinFlip(){
  if(coinBusy) return null; coinBusy = true;
  const r = Math.random() < .5 ? 'testa' : 'croce', c = $('coin');
  sfx('coin');
  if(c){ c.classList.remove('flip-t', 'flip-c'); void c.offsetWidth; c.classList.add(r === 'testa' ? 'flip-t' : 'flip-c'); }
  setTimeout(() => { coinBusy = false; if($('coinOut')) $('coinOut').textContent = r === 'testa' ? 'Testa!' : 'Croce!'; }, 1300);
  if($('coinOut')) $('coinOut').textContent = '';
  bump('coins'); return r;
}
let diceN = 1;
function rollDice(n){
  n = Math.max(1, Math.min(6, n || diceN));
  const v = Array.from({length:n}, () => 1 + Math.floor(Math.random() * 6));
  sfx('dice'); bump('dice');
  const box = $('diceBox');
  if(box){
    box.textContent = ''; const ds = v.map(() => { const d = el('span', 'die roll', DIE[Math.floor(Math.random() * 6)]); box.appendChild(d); return d; });
    let k = 0; const t = setInterval(() => { ds.forEach(d => d.textContent = DIE[Math.floor(Math.random() * 6)]); if(++k > 8){ clearInterval(t); ds.forEach((d, i) => { d.textContent = DIE[v[i] - 1]; d.classList.remove('roll'); }); $('diceSum').textContent = n > 1 ? 'Totale: ' + v.reduce((a, b) => a + b, 0) : ''; } }, 80);
    $('diceSum').textContent = '';
  }
  return v;
}
function renderGames(){
  const f = factToday(), q = quoteToday();
  $('gmFact').textContent = f[0]; $('gmQuote').textContent = '«' + q[0] + '»'; $('gmQuoteBy').textContent = q[2];
  document.querySelectorAll('#diceN button').forEach(b => { const on = +b.dataset.v === diceN; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}
$('coinBtn').onclick = () => { unlock(); coinFlip(); };
$('coin').onclick = () => { unlock(); coinFlip(); };
$('diceBtn').onclick = () => { unlock(); rollDice(); };
document.querySelectorAll('#diceN button').forEach(b => b.onclick = () => { diceN = +b.dataset.v; renderGames(); sfx('tap'); });
$('gmMore').onclick = () => askJ('(Curiosità) Raccontami una curiosità vera e sorprendente, diversa da quelle che mi hai già detto: scienza, animali, spazio, storia o il corpo umano. In [VOCE] raccontala in due o tre frasi.', 'Un\'altra curiosità');
$('gmFactSay').onclick = () => { const f = factToday(); unlock(); speakLine(f[1], 'Lo sapevi? ' + f[0]); };
$('gmQuoteSay').onclick = () => { const q = quoteToday(); unlock(); speakLine(`"${q[1]}" ${q[2]}.`, `«${q[0]}» ${q[2]}.`); };
/* fa dire a Jarvis una frase pronta, anche dal menu */
function speakLine(v, it){
  try{ if($('settings').open) $('settings').close(); }catch(e){}
  const en = S.lang === 'en';
  addJarvis(en ? v : it, '', en && S.trad ? it : '');
  if(S.mute) return;
  interrupted = false; stopSpeaking();
  const sp = makeSpeaker(); curSp = sp; sp.add(en ? v : it); sp.end();
  sp.done.then(() => { if(curSp === sp) curSp = null; if(!busy && !curSp && state === 'speaking') setState('idle'); });
}

/* ---- suoni per studiare ---- */
const SOUNDS = {pioggia:['🌧', 'Pioggia'], onde:['🌊', 'Onde del mare'], camino:['🔥', 'Camino'], vento:['🍃', 'Vento'], bianco:['⚪', 'Rumore bianco'], rosa:['🌸', 'Rumore rosa'], marrone:['🟤', 'Rumore marrone']};
let studyKind = null, studyEnd = 0;
function noiseBuf(kind, sec){
  const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for(let ch = 0; ch < 2; ch++){
    const d = b.getChannelData(ch); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, last = 0;
    for(let i = 0; i < n; i++){
      const w = Math.random() * 2 - 1;
      if(kind === 'bianco') d[i] = w * .35;
      else if(kind === 'rosa' || kind === 'pioggia' || kind === 'vento'){
        b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + w * .5362) * .11;
      } else { last = (last + .02 * w) / 1.02; d[i] = last * 3.2; }
    }
    /* raccordo morbido fra fine e inizio, per non sentire il giro */
    const fade = Math.floor(ctx.sampleRate * .05);
    for(let i = 0; i < fade; i++){ const k = i / fade; d[i] = d[i] * k + d[n - fade + i] * (1 - k); }
  }
  return b;
}
async function studyPlay(kind){
  await unlock(); studyStop(true);
  if(!SOUNDS[kind]) return;
  setAudioSession('playback'); if(ctx.state !== 'running') try{ await ctx.resume(); }catch(e){}
  const out = ctx.createGain(); out.gain.value = .0001; out.connect(ctx.destination);
  const src = ctx.createBufferSource(); src.buffer = noiseBuf(kind, 6); src.loop = true;
  const nodes = {out, srcs:[src], ivs:[]};
  let head = src;
  if(kind === 'pioggia'){ const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000; head.connect(hp); hp.connect(lp); head = lp;
    nodes.ivs.push(setInterval(() => { if(Math.random() < .55) drop(out); }, 90)); }
  else if(kind === 'onde'){ const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; const g = ctx.createGain(); g.gain.value = .5; const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .11; lg.gain.value = .45; lfo.connect(lg); lg.connect(g.gain); lfo.start(); nodes.srcs.push(lfo); head.connect(lp); lp.connect(g); head = g; }
  else if(kind === 'vento'){ const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .9; bp.frequency.value = 600; const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .07; lg.gain.value = 380; lfo.connect(lg); lg.connect(bp.frequency); lfo.start(); nodes.srcs.push(lfo); head.connect(bp); head = bp; }
  else if(kind === 'camino'){ const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; head.connect(lp); head = lp;
    nodes.ivs.push(setInterval(() => { if(Math.random() < .35) crackle(out); }, 120)); }
  head.connect(out); src.start();
  studyNodes = nodes; studyKind = kind;
  studyVol();
  const m = +(S.studyMin || 0); studyEnd = m ? Date.now() + m * 60e3 : 0;
  paintSoundChip(); if(page === 'suoni') renderSounds();
}
function drop(out){
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = 1800 + Math.random() * 2600;
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + .05);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.025 + Math.random() * .03, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + .06);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + .08);
}
function crackle(out){
  const t = ctx.currentTime, n = Math.floor(ctx.sampleRate * .02), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for(let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1500 + Math.random() * 3000; g.gain.value = .15 + Math.random() * .25;
  s.connect(f); f.connect(g); g.connect(out); s.start(t);
}
function studyVol(){
  if(!studyNodes) return;
  const v = (+(S.studyVol == null ? 60 : S.studyVol) / 100) * .9 * studyDuckK;
  studyNodes.out.gain.setTargetAtTime(Math.max(.0001, v), ctx.currentTime, .4);
}
function studyStop(quiet){
  if(!studyNodes) return;
  const n = studyNodes; studyNodes = null; studyKind = null; studyEnd = 0;
  n.ivs.forEach(clearInterval);
  try{ n.out.gain.setTargetAtTime(.0001, ctx.currentTime, .25); }catch(e){}
  setTimeout(() => { n.srcs.forEach(s => { try{ s.stop(); }catch(e){} }); try{ n.out.disconnect(); }catch(e){} }, 1200);
  paintSoundChip(); if(page === 'suoni' && !quiet) renderSounds();
}
/* quando Jarvis ascolta o parla, i suoni si abbassano */
function studyDuck(s){
  const k = s === 'listening' || s === 'speaking' || s === 'thinking' ? .25 : 1;
  if(k !== studyDuckK){ studyDuckK = k; if(studyNodes) studyVol(); }
}

/* ---- metronomo ---- */
async function metroStart(bpm){
  await unlock(); metroStop(true);
  if(bpm) S.bpm = Math.max(40, Math.min(208, Math.round(bpm)));
  store.set('jarvis.settings', S);
  metro = {next:ctx.currentTime + .1, beat:0, iv:0};
  const tick = () => {
    while(metro && metro.next < ctx.currentTime + .12){
      const acc = metro.beat % (+S.bpb || 4) === 0, t = metro.next, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square'; o.frequency.value = acc ? 1760 : 1175;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(acc ? .12 : .07, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + .05);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + .06);
      const b = metro.beat; setTimeout(() => metroFlash(b), Math.max(0, (t - ctx.currentTime) * 1000));
      metro.beat++; metro.next += 60 / (+S.bpm || 100);
    }
  };
  metro.iv = setInterval(tick, 25); tick();
  paintSoundChip(); if(page === 'suoni') renderSounds();
}
function metroStop(quiet){ if(!metro) return; clearInterval(metro.iv); metro = null; paintSoundChip(); if(page === 'suoni' && !quiet) renderSounds(); }
function metroFlash(b){
  const box = $('mtDots'); if(!box || !metro) return;
  const n = +S.bpb || 4, i = b % n;
  if(box.children.length !== n){ box.textContent = ''; for(let k = 0; k < n; k++) box.appendChild(el('i')); }
  [...box.children].forEach((d, k) => d.classList.toggle('on', k === i));
}
let taps = [];
function tapTempo(){
  const now = performance.now(); taps = taps.filter(t => now - t < 2500); taps.push(now); sfx('tap');
  if(taps.length >= 3){ const iv = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); S.bpm = Math.max(40, Math.min(208, Math.round(60000 / iv))); store.set('jarvis.settings', S); if(metro) metroStart(); else renderSounds(); }
}
function paintSoundChip(){
  const c = $('sndChip'); if(!c) return;
  const on = !!(studyNodes || metro); c.classList.toggle('on', on);
  if(on) $('scT').textContent = [studyKind ? SOUNDS[studyKind][0] + ' ' + SOUNDS[studyKind][1] : '', metro ? '♩ ' + S.bpm : ''].filter(Boolean).join(' · ');
}
$('scX').onclick = () => { studyStop(); metroStop(); };

/* ---- stile dei suoni di Jarvis ---- */
function sfxType(){ return {retro:'square', cristallo:'sine', morbido:'sine'}[S && S.sfxStyle] || 'sine'; }
function sfxK(){ return {retro:.75, cristallo:1.5, morbido:.6}[S && S.sfxStyle] || 1; }
function sfxV(){ return {retro:.45, morbido:.8}[S && S.sfxStyle] || 1; }
function renderSounds(){
  const box = $('sdGrid'); box.textContent = '';
  for(const [k, [ic, lb]] of Object.entries(SOUNDS)){
    const b = el('button', studyKind === k ? 'on' : null); b.type = 'button'; b.setAttribute('aria-pressed', studyKind === k);
    b.appendChild(el('span', 'ic', ic)); b.appendChild(el('span', null, lb));
    b.onclick = () => { if(studyKind === k) studyStop(); else studyPlay(k); sfx('tap'); };
    box.appendChild(b);
  }
  $('sdVol').value = S.studyVol == null ? 60 : S.studyVol;
  $('sdMin').value = String(S.studyMin || 0);
  $('mtBpm').value = S.bpm || 100; $('mtVal').textContent = (S.bpm || 100) + ' battiti al minuto';
  $('mtGo').textContent = metro ? '■ Ferma' : '▶ Avvia';
  document.querySelectorAll('#mtBpb button').forEach(b => { const on = +b.dataset.v === (+S.bpb || 4); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  if(!metro){ const d = $('mtDots'); d.textContent = ''; for(let k = 0; k < (+S.bpb || 4); k++) d.appendChild(el('i')); }
}
$('sdVol').addEventListener('input', () => { S.studyVol = +$('sdVol').value; store.set('jarvis.settings', S); studyVol(); });
$('sdMin').addEventListener('change', () => { S.studyMin = +$('sdMin').value; store.set('jarvis.settings', S); if(studyNodes) studyEnd = S.studyMin ? Date.now() + S.studyMin * 60e3 : 0; });
$('mtBpm').addEventListener('input', () => { S.bpm = +$('mtBpm').value; $('mtVal').textContent = S.bpm + ' battiti al minuto'; store.set('jarvis.settings', S); paintSoundChip(); });
$('mtGo').onclick = () => { if(metro) metroStop(); else metroStart(); };
$('mtTap').onclick = tapTempo;
$('mtMinus').onclick = () => { S.bpm = Math.max(40, (+S.bpm || 100) - 5); store.set('jarvis.settings', S); renderSounds(); paintSoundChip(); };
$('mtPlus').onclick = () => { S.bpm = Math.min(208, (+S.bpm || 100) + 5); store.set('jarvis.settings', S); renderSounds(); paintSoundChip(); };
document.querySelectorAll('#mtBpb button').forEach(b => b.onclick = () => { S.bpb = +b.dataset.v; store.set('jarvis.settings', S); renderSounds(); sfx('tap'); });
document.querySelectorAll('#sfxTry button').forEach(b => b.onclick = () => { unlock().then(() => sfx(b.dataset.k)); });

/* ---- lavagna ---- */
let bd = null;
function boardInit(){
  const cv = $('bdCanvas'); if(bd && bd.cv === cv) return bd;
  bd = {cv, g:cv.getContext('2d'), color:'#19c3ff', size:6, erase:false, undo:[], drawing:false, last:null};
  const fit = () => {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    if(!r.width) return;
    const keep = cv.width ? cv.toDataURL() : (board && board.img);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    bd.g.setTransform(dpr, 0, 0, dpr, 0, 0); bd.g.lineCap = bd.g.lineJoin = 'round';
    bd.g.fillStyle = '#05101a'; bd.g.fillRect(0, 0, r.width, r.height);
    if(keep){ const im = new Image(); im.onload = () => bd.g.drawImage(im, 0, 0, r.width, r.height); im.src = keep; }
  };
  bd.fit = fit;
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    bd.undo.push(cv.toDataURL()); if(bd.undo.length > 15) bd.undo.shift();
    bd.drawing = true; bd.last = pos(e);
    const [x, y] = bd.last; bd.g.beginPath(); bd.g.fillStyle = bd.erase ? '#05101a' : bd.color; bd.g.arc(x, y, (bd.erase ? bd.size * 3 : bd.size) / 2, 0, 7); bd.g.fill();
  });
  cv.addEventListener('pointermove', e => {
    if(!bd.drawing) return;
    const p = pos(e), g = bd.g;
    g.strokeStyle = bd.erase ? '#05101a' : bd.color; g.lineWidth = bd.erase ? bd.size * 3 : bd.size * (e.pressure && e.pointerType === 'pen' ? .5 + e.pressure : 1);
    g.beginPath(); g.moveTo(bd.last[0], bd.last[1]); g.lineTo(p[0], p[1]); g.stroke(); bd.last = p;
  });
  const end = () => { if(!bd.drawing) return; bd.drawing = false; boardSave(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  return bd;
}
function boardSave(){ clearTimeout(boardSave.t); boardSave.t = setTimeout(() => { try{ board = {img:bd.cv.toDataURL('image/jpeg', .7), at:Date.now()}; store.set('jarvis.board', board); }catch(e){} }, 400); }
function renderBoard(){
  boardInit(); requestAnimationFrame(() => bd.fit());
  document.querySelectorAll('#bdColors button').forEach(b => { const on = !bd.erase && b.dataset.c === bd.color; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  document.querySelectorAll('#bdSizes button').forEach(b => { const on = +b.dataset.s === bd.size; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('bdErase').classList.toggle('on', bd.erase); $('bdErase').setAttribute('aria-pressed', bd.erase);
}
document.querySelectorAll('#bdColors button').forEach(b => { b.style.setProperty('--sw', b.dataset.c); b.onclick = () => { boardInit(); bd.color = b.dataset.c; bd.erase = false; renderBoard(); }; });
document.querySelectorAll('#bdSizes button').forEach(b => b.onclick = () => { boardInit(); bd.size = +b.dataset.s; renderBoard(); });
$('bdErase').onclick = () => { boardInit(); bd.erase = !bd.erase; renderBoard(); };
$('bdUndo').onclick = () => { boardInit(); const u = bd.undo.pop(); if(!u) return; const r = bd.cv.getBoundingClientRect(), im = new Image(); im.onload = () => { bd.g.fillStyle = '#05101a'; bd.g.fillRect(0, 0, r.width, r.height); bd.g.drawImage(im, 0, 0, r.width, r.height); boardSave(); }; im.src = u; };
$('bdClear').onclick = () => { boardInit(); if(!confirm('Cancello tutta la lavagna?')) return; bd.undo.push(bd.cv.toDataURL()); const r = bd.cv.getBoundingClientRect(); bd.g.fillStyle = '#05101a'; bd.g.fillRect(0, 0, r.width, r.height); boardSave(); };
$('bdSave').onclick = () => {
  boardInit();
  bd.cv.toBlob(async b => {
    const f = new File([b], 'lavagna-jarvis.png', {type:'image/png'});
    try{ if(navigator.canShare && navigator.canShare({files:[f]})){ await navigator.share({files:[f]}); return; } }catch(e){ if(e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'lavagna-jarvis.png'; document.body.appendChild(a); a.click(); a.remove();
  }, 'image/png');
};

/* ---- generatore di idee ---- */
const IDEAS = {
  oggi:['Cosa faccio oggi?', 'Dammi 3 idee diverse di cose belle da fare oggi'], regalo:['Un regalo', 'Dammi 3 idee regalo originali e non troppo care'], disegno:['Cosa disegno?', 'Dammi 3 idee divertenti di cose da disegnare'],
  storia:['Una storia', 'Inventa l\'inizio di una storia breve e avvincente, di poche righe, e chiedimi come continua'], nome:['Un nome', 'Dammi 5 idee di nomi originali'], amici:['Gioco con amici', 'Dammi 3 giochi da fare con gli amici, con le regole in breve'],
  ricetta:['Una ricetta', 'Dammi un\'idea di ricetta facile e veloce, con ingredienti e passaggi'], progetto:['Un progetto', 'Dammi 3 idee di progetti creativi da fare in un fine settimana'], video:['Un video', 'Dammi 3 idee per un video divertente da fare con il telefono'],
  sorpresa:['Sorprendimi', 'Sorprendimi con un\'idea originale e divertente, di qualsiasi tipo']
};
function renderIdeas(){
  const box = $('idGrid'); if(box.children.length) return;
  for(const [k, [lb]] of Object.entries(IDEAS)){ const b = el('button', k === 'sorpresa' ? 'go' : null, lb); b.type = 'button'; b.onclick = () => idea(k); box.appendChild(b); }
}
function idea(k){
  const [lb, ask] = IDEAS[k], x = $('idIn').value.trim();
  askJ(`(Idee) ${ask}${x ? ' (dettagli: ' + x + ')' : ''}. Tieni conto delle mie preferenze, se le conosci. In [VOCE] di' in breve la tua idea preferita. In [TESTO] scrivi le idee in italiano, una per riga, ognuna con una frase che la spiega.`, 'Idee: ' + lb.toLowerCase() + (x ? ' · ' + clip(x, 30) : ''));
  bump('ideas');
}

/* ---- benessere: respirazione, acqua, occhi, umore ---- */
const BREATH = {'478':['4-7-8', [['Inspira', 4], ['Trattieni', 7], ['Espira', 8]]], quadrata:['Quadrata', [['Inspira', 4], ['Trattieni', 4], ['Espira', 4], ['Trattieni', 4]]], calma:['Calma', [['Inspira', 4], ['Espira', 6]]]};
let brKind = 'calma', brMin = 1;
function breathe(kind, min){
  kind = BREATH[kind] ? kind : brKind; min = min || brMin;
  unlock(); stopSpeaking();
  try{ if($('settings').open) $('settings').close(); }catch(e){}
  const steps = BREATH[kind][1], end = Date.now() + min * 60e3, box = $('brBox'), c = $('brC');
  box.hidden = false; $('brK').textContent = 'Respirazione ' + BREATH[kind][0];
  let i = 0, alive = true;
  brOn = {stop:() => { alive = false; box.hidden = true; brOn = null; c.style.transition = 'none'; c.style.transform = 'scale(.55)'; }};
  const step = () => {
    if(!alive) return;
    if(Date.now() >= end && i % steps.length === 0){ $('brT').textContent = 'Ben fatto'; $('brN').textContent = ''; sfx('good'); bump('breaths'); setTimeout(() => { if(alive) brOn.stop(); }, 2200); return; }
    const [lb, s] = steps[i % steps.length]; i++;
    $('brT').textContent = lb;
    c.style.transition = 'transform ' + s + 's ease-in-out';
    if(lb === 'Inspira') c.style.transform = 'scale(1)'; else if(lb === 'Espira') c.style.transform = 'scale(.55)';
    if(lb !== 'Trattieni') sfx(lb === 'Inspira' ? 'breathIn' : 'breathOut');
    let n = s; $('brN').textContent = n;
    const iv = setInterval(() => { if(!alive){ clearInterval(iv); return; } n--; if(n > 0) $('brN').textContent = n; else clearInterval(iv); }, 1000);
    setTimeout(step, s * 1000);
  };
  c.style.transition = 'none'; c.style.transform = 'scale(.55)'; $('brT').textContent = 'Pronti…'; $('brN').textContent = '';
  setTimeout(step, 1200);
}
$('brX').onclick = () => { if(brOn) brOn.stop(); };
const waterToday = () => { if(!water || water.date !== dkey()) water = {date:dkey(), n:0, last:0, rem:0}; return water; };
function waterAdd(d){ const w = waterToday(); w.n = Math.max(0, w.n + d); if(d > 0) w.last = Date.now(); saveP('water'); if(d > 0){ sfx('water'); bump('water'); } if(page === 'benessere' && $('settings').open) renderWell(); }
const MOODS3 = [['🤩', 'emozionato'], ['😄', 'felicissimo'], ['🙂', 'felice'], ['😐', 'normale'], ['😕', 'giù'], ['😢', 'triste'], ['😠', 'arrabbiato'], ['😴', 'stanco']];
function setMood(e){ moods[dkey()] = e; const ks = Object.keys(moods).sort(); while(ks.length > 60) delete moods[ks.shift()]; saveP('moods'); if(page === 'benessere' && $('settings').open) renderWell(); }
function renderWell(){
  document.querySelectorAll('#brKinds button').forEach(b => { const on = b.dataset.v === brKind; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  document.querySelectorAll('#brMins button').forEach(b => { const on = +b.dataset.v === brMin; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const w = waterToday(), goal = 8, gl = $('wtGlasses'); gl.textContent = '';
  for(let i = 0; i < Math.max(goal, w.n); i++) gl.appendChild(el('i', i < w.n ? 'on' : null));
  $('wtN').textContent = w.n + (w.n === 1 ? ' bicchiere' : ' bicchieri') + ' oggi' + (w.n >= goal ? ' · obiettivo raggiunto! 🎉' : '');
  $('wtOn').checked = !!S.water; $('wtEvery').value = String(S.waterH || 2); $('eyOn').checked = !!S.eyes;
  const mb = $('mdPick'); if(!mb.children.length) MOODS3.forEach(([e, l]) => { const b = el('button', null, e); b.type = 'button'; b.title = l; b.setAttribute('aria-label', l); b.onclick = () => { setMood(e); sfx('good'); }; mb.appendChild(b); });
  [...mb.children].forEach(b => { const on = moods[dkey()] === b.textContent; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const hs = $('mdHist'); hs.textContent = '';
  for(let i = 13; i >= 0; i--){ const d = new Date(); d.setDate(d.getDate() - i); const c = el('span'); c.appendChild(el('b', null, moods[dkey(d)] || '·')); c.appendChild(el('small', null, i === 0 ? 'oggi' : String(d.getDate()))); hs.appendChild(c); }
}
document.querySelectorAll('#brKinds button').forEach(b => b.onclick = () => { brKind = b.dataset.v; renderWell(); sfx('tap'); });
document.querySelectorAll('#brMins button').forEach(b => b.onclick = () => { brMin = +b.dataset.v; renderWell(); sfx('tap'); });
$('brGo').onclick = () => breathe(brKind, brMin);
$('wtPlus').onclick = () => waterAdd(1); $('wtMinus').onclick = () => waterAdd(-1);
$('wtOn').onchange = () => { S.water = $('wtOn').checked; store.set('jarvis.settings', S); waterToday().rem = Date.now(); saveP('water'); };
$('wtEvery').onchange = () => { S.waterH = +$('wtEvery').value; store.set('jarvis.settings', S); };
$('eyOn').onchange = () => { S.eyes = $('eyOn').checked; store.set('jarvis.settings', S); eyeMs = 0; };
function eyeBreak(){
  if(eyeOn) return; eyeOn = true; eyeMs = 0; store.set('jarvis.eyeMs', 0);
  const box = $('eyBox'); box.hidden = false; sfx('notify');
  let n = 20; $('eyN').textContent = n; $('eyT').textContent = 'Pausa per gli occhi';
  const iv = setInterval(() => { n--; $('eyN').textContent = Math.max(0, n); if(n <= 0){ clearInterval(iv); $('eyT').textContent = 'Ben fatto!'; sfx('good'); setTimeout(() => { box.hidden = true; eyeOn = false; }, 1400); } }, 1000);
  $('eyX').onclick = () => { clearInterval(iv); box.hidden = true; eyeOn = false; };
  bump('eyes');
}

/* ---- routine ---- */
const RT = {
  m:[['meteo', 'Che tempo fa'], ['scuola', 'Cosa ho a scuola oggi'], ['compiti', 'Compiti e verifiche in arrivo'], ['obiettivo', "L'obiettivo di oggi"], ['frase', 'La frase del giorno'], ['curiosita', 'La curiosità del giorno']],
  s:[['domani', 'Cosa ho a scuola domani'], ['compiti', 'Compiti per domani'], ['verifiche', 'Verifiche dei prossimi giorni'], ['sveglia', 'A che ora suona la sveglia'], ['abitudini', 'Le abitudini non ancora fatte'], ['diario', 'Mi chiede di scrivere il diario']],
  n:[['sera', 'Fa la routine della sera'], ['comodino', "Accende l'orologio da comodino"], ['spegni', 'Si spegne']]
};
const RT_DEF = {m:['meteo', 'scuola', 'compiti', 'obiettivo', 'frase'], s:['domani', 'compiti', 'verifiche', 'sveglia', 'abitudini'], n:['sera', 'comodino']};
const rtOn = (k, x) => (Array.isArray(S['rt' + k]) ? S['rt' + k] : RT_DEF[k]).includes(x);
function renderRoutine(){
  for(const k of ['m', 's', 'n']){
    const box = $('rt' + k.toUpperCase()); box.textContent = '';
    RT[k].forEach(([x, lb]) => {
      const l = el('label', 'chk'), c = el('input'); c.type = 'checkbox'; c.checked = rtOn(k, x); c.setAttribute('data-nosave', '');
      c.onchange = () => { const L = RT[k].map(([y]) => y).filter(y => y === x ? c.checked : rtOn(k, y)); S['rt' + k] = L; store.set('jarvis.settings', S); };
      l.appendChild(c); l.appendChild(document.createTextNode(' ' + lb)); box.appendChild(l);
    });
  }
}
function routineData(k){
  const L = [], wk = weekDays(), now = new Date(), tom = new Date(); tom.setDate(tom.getDate() + 1);
  if(k === 'm'){
    if(rtOn('m', 'meteo') && wxText()) L.push('Meteo: ' + wxText() + '.');
    if(rtOn('m', 'scuola')) L.push((wk[now.getDay()] || []).length ? 'Scuola oggi:\n' + wk[now.getDay()].join('\n') : 'Oggi non ha scuola.');
    if(rtOn('m', 'compiti')){
      const h = hw.filter(x => !x.done && ddiff(x.due) <= 1 && ddiff(x.due) >= 0), t = tests.filter(x => ddiff(x.date) >= 0 && ddiff(x.date) <= 3);
      L.push(h.length ? 'Compiti per oggi o domani: ' + h.map(x => x.subj + ' (' + x.text + ', ' + whenIt(x.due) + ')').join('; ') + '.' : 'Nessun compito urgente.');
      if(t.length) L.push('Verifiche: ' + t.map(x => x.subj + ' ' + whenIt(x.date)).join('; ') + '.');
    }
    if(rtOn('m', 'obiettivo')){ const g = goalToday(); L.push(g ? 'Obiettivo di oggi: ' + g.text + '.' : 'Non ha ancora scelto l\'obiettivo di oggi: chiediglielo alla fine.'); }
    if(rtOn('m', 'frase')){ const q = quoteToday(); L.push(`Frase del giorno: «${q[0]}» (${q[2]}); in inglese: "${q[1]}".`); }
    if(rtOn('m', 'curiosita')){ const f = factToday(); L.push('Curiosità del giorno: ' + f[0]); }
  } else {
    if(rtOn('s', 'domani')) L.push((wk[tom.getDay()] || []).length ? 'Scuola domani (' + GIORNI[tom.getDay()] + '):\n' + wk[tom.getDay()].join('\n') : 'Domani non ha scuola.');
    if(rtOn('s', 'compiti')){ const h = hw.filter(x => !x.done && ddiff(x.due) <= 1); L.push(h.length ? 'Compiti ancora da fare per domani: ' + h.map(x => x.subj + ' (' + x.text + ')').join('; ') + '.' : 'Tutti i compiti per domani sono fatti.'); }
    if(rtOn('s', 'verifiche')){ const t = tests.filter(x => ddiff(x.date) >= 1 && ddiff(x.date) <= 4); if(t.length) L.push('Verifiche in arrivo: ' + t.map(x => x.subj + ' ' + whenIt(x.date)).join('; ') + '.'); }
    if(rtOn('s', 'sveglia')){ const a = nextAlarm(); L.push(a ? 'Sveglia: ' + a.t + ' ' + a.when + '.' : 'Nessuna sveglia impostata in Jarvis.'); }
    if(rtOn('s', 'abitudini')){ const h = habits.filter(x => !x.log[dkey()]); if(h.length) L.push('Abitudini non ancora fatte oggi: ' + h.map(x => x.name).join(', ') + '.'); }
    if(rtOn('s', 'diario')) L.push(diary[dkey()] ? 'Il diario di oggi è già scritto.' : 'Alla fine chiedigli com\'è andata la giornata, per scriverla nel diario.');
  }
  return L.join('\n');
}
function routine(k, night){
  const data = routineData(k), what = k === 'm' ? 'del mattino' : 'della sera';
  bump('routines');
  return {
    ask:`(Routine ${what}) ${k === 'm' ? 'È mattina: dammi il buongiorno' : night ? 'Sto andando a dormire: dammi la buonanotte' : 'È sera: aiutami a prepararmi per domani'} e raccontami in modo caldo e naturale queste informazioni, in ordine, senza inventare nulla:\n${data || '(nessuna informazione)'}\nIn [VOCE] al massimo cinque o sei frasi brevi. In [TESTO] scrivi in italiano un riepilogo ordinato, una cosa per riga.`,
    raw:sayR(k === 'm' ? 'Good morning. Here is your morning briefing.' : night ? 'Good night. Here is tomorrow at a glance.' : 'Here is your evening briefing.', k === 'm' ? 'Buongiorno. Ecco il punto del mattino.' : night ? 'Buonanotte. Ecco cosa ti aspetta domani.' : 'Ecco il punto della sera.')
  };
}
function whenQuiet(fn, max){
  const t0 = Date.now();
  const w = () => { if(Date.now() - t0 > (max || 40e3) || (!busy && !curSp && state !== 'speaking' && state !== 'thinking')) fn(); else setTimeout(w, 400); };
  setTimeout(w, 600);
}

/* ---- effetti: sfondo animato, scintille, festa ---- */
const fxBg = {cv:null, g:null, kind:'', parts:[], raf:0, t:0, w:0, h:0};
const rgbOf = k => (getComputedStyle(document.documentElement).getPropertyValue('--' + k) || '25,195,255').trim();
function bgFxApply(){
  const kind = S.bgFx || 'nessuno', cv = $('bgFx');
  cancelAnimationFrame(fxBg.raf); fxBg.raf = 0;
  if(kind === 'nessuno' || matchMedia('(prefers-reduced-motion: reduce)').matches){ cv.hidden = true; fxBg.kind = ''; return; }
  cv.hidden = false; fxBg.cv = cv; fxBg.g = cv.getContext('2d'); fxBg.kind = kind; fxBg.parts = [];
  const fit = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); fxBg.w = r.width; fxBg.h = r.height; cv.width = r.width * dpr; cv.height = r.height * dpr; fxBg.g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  fit(); fxBg.fit = fit;
  const lo = S.anim === 'leggere', N = {stelle:lo ? 60 : 110, particelle:lo ? 22 : 38, pioggia:lo ? 16 : 26, onde:4, neve:lo ? 40 : 70, bolle:lo ? 12 : 22}[kind];
  for(let i = 0; i < N; i++) fxBg.parts.push(newPart(kind, true));
  let last = performance.now();
  const loop = now => {
    fxBg.raf = requestAnimationFrame(loop);
    if(now - last < 33) return;
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if(document.hidden || document.body.dataset.boot !== 'on') return;
    drawBg(dt);
  };
  fxBg.raf = requestAnimationFrame(loop);
}
function newPart(kind, init){
  const w = fxBg.w || 400, h = fxBg.h || 400, R = Math.random;
  if(kind === 'stelle'){ const a = R() * 6.283, d = init ? R() * Math.max(w, h) * .6 : 2; return {a, d, v:20 + R() * 60, s:R() * 1.4 + .3}; }
  if(kind === 'particelle') return {x:R() * w, y:R() * h, vx:(R() - .5) * 18, vy:(R() - .5) * 18, s:1 + R() * 1.8};
  if(kind === 'pioggia') return {x:Math.floor(R() * (w / 16)) * 16 + 4, y:init ? R() * h : -R() * 200, v:40 + R() * 80, ch:[], n:6 + Math.floor(R() * 12)};
  if(kind === 'onde') return {ph:R() * 6.283, amp:10 + R() * 22, k:.006 + R() * .01, v:.4 + R() * .6, y:.25 + R() * .5};
  if(kind === 'neve') return {x:R() * w, y:init ? R() * h : -10, v:14 + R() * 30, s:1 + R() * 2.4, ph:R() * 6.283};
  if(kind === 'bolle') return {x:R() * w, y:init ? R() * h : h + 20, v:12 + R() * 26, r:4 + R() * 14, ph:R() * 6.283};
  return {};
}
const GLYPH = 'アイウエオカキクケコサシスセソ0123456789JARVIS';
function drawBg(dt){
  const {g, w, h, kind} = fxBg, c = rgbOf('k1'), P = fxBg.parts; fxBg.t += dt;
  g.clearRect(0, 0, w, h);
  if(kind === 'stelle'){
    const cx = w / 2, cy = h * .44;
    for(let i = 0; i < P.length; i++){ const p = P[i]; p.d += p.v * dt * (1 + p.d / 160); const x = cx + Math.cos(p.a) * p.d, y = cy + Math.sin(p.a) * p.d; if(x < -10 || x > w + 10 || y < -10 || y > h + 10){ P[i] = newPart(kind); continue; } const a = Math.min(1, p.d / 120); g.fillStyle = `rgba(${c},${(.25 + .6 * a).toFixed(2)})`; g.fillRect(x, y, p.s * (1 + a), p.s * (1 + a)); }
  } else if(kind === 'particelle'){
    for(const p of P){ p.x += p.vx * dt; p.y += p.vy * dt; if(p.x < 0 || p.x > w) p.vx *= -1; if(p.y < 0 || p.y > h) p.vy *= -1; }
    for(let i = 0; i < P.length; i++) for(let j = i + 1; j < P.length; j++){ const dx = P[i].x - P[j].x, dy = P[i].y - P[j].y, d = dx * dx + dy * dy; if(d < 9000){ g.strokeStyle = `rgba(${c},${(.28 * (1 - d / 9000)).toFixed(3)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(P[i].x, P[i].y); g.lineTo(P[j].x, P[j].y); g.stroke(); } }
    g.fillStyle = `rgba(${c},.75)`; for(const p of P){ g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); }
  } else if(kind === 'pioggia'){
    g.font = '13px monospace';
    for(let i = 0; i < P.length; i++){ const p = P[i]; p.y += p.v * dt; while(p.ch.length < p.n) p.ch.push(GLYPH[Math.floor(Math.random() * GLYPH.length)]); if(Math.random() < .05) p.ch[Math.floor(Math.random() * p.n)] = GLYPH[Math.floor(Math.random() * GLYPH.length)];
      for(let k = 0; k < p.n; k++){ const y = p.y - k * 15; if(y < -15 || y > h + 15) continue; g.fillStyle = k === 0 ? `rgba(${rgbOf('k2')},.85)` : `rgba(${c},${(.5 * (1 - k / p.n)).toFixed(2)})`; g.fillText(p.ch[k], p.x, y); }
      if(p.y - p.n * 15 > h) P[i] = newPart(kind); }
  } else if(kind === 'onde'){
    for(const p of P){ p.ph += p.v * dt; g.strokeStyle = `rgba(${c},.22)`; g.lineWidth = 1.4; g.beginPath(); for(let x = 0; x <= w; x += 8){ const y = h * p.y + Math.sin(x * p.k + p.ph) * p.amp + Math.sin(x * p.k * 2.3 - p.ph * 1.3) * p.amp * .35; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  } else if(kind === 'neve'){
    g.fillStyle = 'rgba(235,248,255,.8)';
    for(let i = 0; i < P.length; i++){ const p = P[i]; p.y += p.v * dt; p.ph += dt; const x = p.x + Math.sin(p.ph) * 12; if(p.y > h + 10){ P[i] = newPart(kind); continue; } g.beginPath(); g.arc(x, p.y, p.s, 0, 7); g.fill(); }
  } else if(kind === 'bolle'){
    for(let i = 0; i < P.length; i++){ const p = P[i]; p.y -= p.v * dt; p.ph += dt * 1.3; if(p.y < -30){ P[i] = newPart(kind); continue; } g.strokeStyle = `rgba(${c},.35)`; g.lineWidth = 1.2; g.beginPath(); g.arc(p.x + Math.sin(p.ph) * 8, p.y, p.r, 0, 7); g.stroke(); }
  }
}
/* scintille e coriandoli sopra a tutto */
const fxTop = {cv:null, g:null, parts:[], raf:0};
function fxTopRun(){
  if(fxTop.raf) return;
  const cv = $('fxTop'), dpr = Math.min(2, devicePixelRatio || 1);
  if(cv.width !== innerWidth * dpr || cv.height !== innerHeight * dpr){ cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
  fxTop.cv = cv; fxTop.g = cv.getContext('2d'); fxTop.g.setTransform(dpr, 0, 0, dpr, 0, 0);
  let last = performance.now();
  const loop = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const g = fxTop.g; g.clearRect(0, 0, innerWidth, innerHeight);
    fxTop.parts = fxTop.parts.filter(p => (p.life -= dt) > 0);
    for(const p of fxTop.parts){
      p.vy += (p.grav || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + (p.vr || 0) * dt;
      const a = Math.min(1, p.life / p.max * 1.6);
      g.globalAlpha = a; g.fillStyle = p.col;
      if(p.conf){ g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.s, -p.s / 2.5, p.s * 2, p.s / 1.25); g.restore(); }
      else { g.beginPath(); g.arc(p.x, p.y, p.s * a, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1;
    if(fxTop.parts.length) fxTop.raf = requestAnimationFrame(loop); else { fxTop.raf = 0; g.clearRect(0, 0, innerWidth, innerHeight); }
  };
  fxTop.raf = requestAnimationFrame(loop);
}
function sparksAt(x, y, n, cols){
  const c = cols || ['rgb(' + rgbOf('k1') + ')', 'rgb(' + rgbOf('k2') + ')', '#ffffff'];
  for(let i = 0; i < (n || 14); i++){ const a = Math.random() * 6.283, v = 60 + Math.random() * 220, life = .45 + Math.random() * .5; fxTop.parts.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, grav:260, s:1.4 + Math.random() * 2.2, col:c[i % c.length], life, max:life}); }
  fxTopRun();
}
function confetti(n){
  const cols = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff', '#ffffff', '#ff9f1c'];
  for(let i = 0; i < (n || 120); i++){ const life = 2.4 + Math.random() * 1.6; fxTop.parts.push({x:Math.random() * innerWidth, y:-20 - Math.random() * innerHeight * .4, vx:(Math.random() - .5) * 90, vy:80 + Math.random() * 160, grav:60, s:3 + Math.random() * 4, col:cols[i % cols.length], conf:true, rot:Math.random() * 6, vr:(Math.random() - .5) * 12, life, max:life}); }
  fxTopRun();
}
document.addEventListener('pointerdown', e => {
  if(!S.sparks || e.target.closest('dialog,.ovl,#veilBox,#pinBox,input,textarea,select')) return;
  sparksAt(e.clientX, e.clientY);
}, {passive:true});
function party(sec){
  sec = sec || 20;
  unlock(); clearTimeout(partyT); clearInterval(partyOn);
  const cols = Object.keys(THEMES).filter(k => k !== 'bianco'); let i = 0;
  document.body.classList.add('party');
  partyOn = setInterval(() => { jarvisLook(Object.assign({}, S, {color:cols[i++ % cols.length]})); if(i % 4 === 0) confetti(26); }, 520);
  confetti(160); partyBeat(sec); bump('parties');
  partyT = setTimeout(partyEnd, sec * 1000);
}
function partyEnd(){ clearInterval(partyOn); partyOn = 0; clearTimeout(partyT); document.body.classList.remove('party'); jarvisLook(S); requestAnimationFrame(centerGlow); if(partyBeat.stop) partyBeat.stop(); }
function partyBeat(sec){
  if(!ctx) return;
  setAudioSession('playback');
  const out = ctx.createGain(); out.gain.value = .5; out.connect(ctx.destination);
  const t0 = ctx.currentTime + .05, spb = 60 / 124, notes = [440, 554.37, 659.25, 880, 659.25, 554.37, 493.88, 587.33];
  for(let b = 0; b < Math.floor(sec / spb); b++){
    const t = t0 + b * spb;
    const k = ctx.createOscillator(), kg = ctx.createGain(); k.frequency.setValueAtTime(150, t); k.frequency.exponentialRampToValueAtTime(45, t + .12); kg.gain.setValueAtTime(.5, t); kg.gain.exponentialRampToValueAtTime(.0001, t + .18); k.connect(kg); kg.connect(out); k.start(t); k.stop(t + .2);
    const h = ctx.createOscillator(), hg = ctx.createGain(); h.type = 'square'; h.frequency.value = 7000 + Math.random() * 1500; hg.gain.setValueAtTime(.012, t + spb / 2); hg.gain.exponentialRampToValueAtTime(.0001, t + spb / 2 + .04); h.connect(hg); hg.connect(out); h.start(t + spb / 2); h.stop(t + spb / 2 + .05);
    for(let s = 0; s < 2; s++){ const tt = t + s * spb / 2, o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'triangle'; o.frequency.value = notes[(b * 2 + s) % notes.length] * (b % 16 >= 8 ? 1.335 : 1); og.gain.setValueAtTime(.0001, tt); og.gain.exponentialRampToValueAtTime(.06, tt + .01); og.gain.exponentialRampToValueAtTime(.0001, tt + spb / 2 - .02); o.connect(og); og.connect(out); o.start(tt); o.stop(tt + spb / 2); }
  }
  partyBeat.stop = () => { try{ out.gain.setTargetAtTime(.0001, ctx.currentTime, .15); setTimeout(() => out.disconnect(), 800); }catch(e){} partyBeat.stop = null; };
}

/* ---- accensione e spegnimento, comandi segreti ---- */
const bootK = () => ({lenta:1.5, normale:1, veloce:.45}[S.bootSpeed] || 1);
const bdl = ms => delay(ms * bootK());
const SECRETS = [['festa', 'Protocollo festa'], ['autodistruzione', 'Autodistruzione'], ['capriola', 'Fai una capriola'], ['rosso', 'Codice rosso'], ['magia', 'Abracadabra']];
function foundSecret(k){
  if(!secrets.includes(k)){ secrets.push(k); saveP('secrets'); setTimeout(() => addMem('Comando segreto scoperto: ' + SECRETS.find(s => s[0] === k)[1] + ' (' + secrets.length + ' di ' + SECRETS.length + ')'), 1200); }
}
function renderBootPage(){
  const box = $('scList'); box.textContent = '';
  $('scN').textContent = 'Scoperti: ' + secrets.length + ' di ' + SECRETS.length + (secrets.length === SECRETS.length ? ' · li hai trovati tutti! 🏆' : '');
  SECRETS.forEach(([k, n]) => box.appendChild(el('span', secrets.includes(k) ? 'on' : null, secrets.includes(k) ? '«' + n + '»' : '???')));
}
$('bpTryOff').onclick = () => { try{ $('settings').close(); }catch(e){} if(document.body.dataset.boot === 'on') setTimeout(shutdown, 400); else boot(); };
function spin(){ const w = document.querySelector('#stage .wrap'); if(!w) return; w.classList.remove('spin'); void w.offsetWidth; w.classList.add('spin'); sfx('whoosh'); setTimeout(() => w.classList.remove('spin'), 1700); }
function redAlert(){
  document.body.classList.add('redalert'); let n = 0;
  const iv = setInterval(() => { sfx('redalert'); if(++n >= 3) clearInterval(iv); }, 900); sfx('redalert');
  jarvisLook(Object.assign({}, S, {color:'rosso'}));
  setTimeout(() => { document.body.classList.remove('redalert'); jarvisLook(S); requestAnimationFrame(centerGlow); }, 4200);
}
function selfDestruct(){
  document.body.classList.add('redalert'); jarvisLook(Object.assign({}, S, {color:'rosso'}));
  [0, 1000, 2000].forEach(t => setTimeout(() => sfx('redalert'), 1800 + t));
  setTimeout(() => { document.body.classList.remove('redalert'); jarvisLook(S); confetti(90); requestAnimationFrame(centerGlow); }, 5000);
}
function magic(){
  const cols = Object.keys(THEMES).filter(k => k !== S.color && k !== 'bianco'), c = cols[Math.floor(Math.random() * cols.length)];
  S.color = c; store.set('jarvis.settings', S); jarvisLook(S); requestAnimationFrame(centerGlow);
  sparksAt(innerWidth / 2, innerHeight * .38, 60); sfx('magic');
  return c;
}

/* ---- meteo dei prossimi giorni ---- */
const WICON = c => c === 0 ? '☀️' : c <= 2 ? '🌤' : c === 3 ? '☁️' : c <= 48 ? '🌫' : c <= 57 ? '🌦' : c <= 67 ? '🌧' : c <= 77 ? '🌨' : c <= 82 ? '🌦' : c <= 86 ? '🌨' : '⛈';
function renderMeteo(){
  const box = $('mtoOut'), w = wx; box.textContent = '';
  if(!w || !w.days){ box.appendChild(el('p', 'pEmpty', S.city || store.get('jarvis.place', null) ? 'Carico le previsioni…' : 'Scrivi la tua città nel Profilo, oppure lascia che Jarvis usi la posizione del telefono.')); loadWeather(true).then(() => { if(page === 'meteo' && wx && wx.days) renderMeteo(); }); return; }
  const now = el('div', 'mtoNow');
  now.appendChild(el('span', 'ic', WICON(w.code))); const tx = el('div'); tx.appendChild(el('b', null, w.t + '°')); tx.appendChild(el('small', null, cap(WMO(w.code)) + (w.place ? ' · ' + w.place : ''))); now.appendChild(tx); box.appendChild(now);
  const card = el('div', 'pl');
  w.days.slice(0, 6).forEach((d, i) => {
    const r = el('div', 'pr'), dt = pymd(d.d);
    r.appendChild(el('span', 'tx', i === 0 ? 'Oggi' : i === 1 ? 'Domani' : cap(dt.toLocaleDateString('it-CH', {weekday:'long'}))));
    r.appendChild(el('span', 'wi', WICON(d.code)));
    r.appendChild(el('span', 'wr', d.rain != null && d.rain >= 20 ? '💧' + d.rain + '%' : ''));
    r.appendChild(el('span', 'num', d.min + '° / ' + d.max + '°'));
    card.appendChild(r);
  });
  box.appendChild(card);
  box.appendChild(el('p', 'note', 'Aggiornato alle ' + hhmm(w.at) + ' · Open-Meteo'));
}

/* ---- cosa sa Jarvis, tag ---- */
function plus3Ctx(){
  const L = [], m = moods[dkey()];
  if(m){ const x = MOODS3.find(z => z[0] === m); L.push('UMORE DI OGGI (scelto da chi ti parla): ' + m + ' ' + (x ? x[1] : '') + '. Tienine conto con delicatezza.'); }
  const w = water && water.date === dkey() ? water.n : 0; if(S.water || w) L.push('Acqua bevuta oggi: ' + w + ' bicchieri su 8.');
  if(studyKind || metro) L.push('In sottofondo: ' + [studyKind ? 'suono ' + SOUNDS[studyKind][1].toLowerCase() : '', metro ? 'metronomo a ' + S.bpm : ''].filter(Boolean).join(', ') + '.');
  return L.join('\n');
}
const PLUS3_FMT = `[UMORE] Quando ti dice come si sente oggi: una di queste parole: emozionato, felicissimo, felice, normale, giù, triste, arrabbiato, stanco.
[ACQUA] Quando dice di aver bevuto dell'acqua: il numero di bicchieri (di solito 1).`;
function applyPlus3(p){
  const x = p.x || {};
  for(const v of x.UMORE || []){ const m = MOODS3.find(z => deacc(v).includes(deacc(z[1]))); if(m){ setMood(m[0]); addMem('Umore di oggi: ' + m[0] + ' ' + m[1]); } }
  for(const v of x.ACQUA || []){ const n = Math.max(1, Math.min(5, parseInt(v, 10) || 1)); waterAdd(n); addMem('Acqua: ' + waterToday().n + ' bicchieri oggi'); }
}

/* ---- comandi a voce di questo gruppo ---- */
function plusCmd3(parts){
  if(parts.length !== 1 || typeof parts[0].text !== 'string') return null;
  const orig = parts[0].text.trim();
  const q = deacc(orig).replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(?:(?:ehi|hey|ok|okay) )?jarvis /, '').replace(/^(?:per favore|please) /, '').replace(/ (?:jarvis|sir|per favore|please|grazie)$/, '');
  const n = who(), sir = n ? ', ' + n : '';
  const R = (v, it, x) => Object.assign({raw:sayR(v, it), local:true}, x || {});
  let m;
  if(/^(?:lancia|tira|lanciami)(?: una| la)? moneta|^testa o croce$|^(?:flip a coin|heads or tails)$/.test(q)){
    const r = coinFlip() || (Math.random() < .5 ? 'testa' : 'croce');
    return R(`It's ${r === 'testa' ? 'heads' : 'tails'}${sir}!`, `È uscito ${r}${sir}!`, {text:r === 'testa' ? '🪙 Testa' : '🪙 Croce'});
  }
  m = q.match(/^(?:tira|lancia|tirami|lanciami|roll)(?: (?:un|uno|il|i|the|a))? (?:(\d|due|tre|quattro|cinque|sei|two|three) )?(?:dado|dadi|die|dice)$/);
  if(m){
    const nn = {due:2, tre:3, quattro:4, cinque:5, sei:6, two:2, three:3}[m[1]] || +m[1] || (/dadi|dice/.test(q) && !m[1] ? 2 : 1), v = rollDice(nn), sum = v.reduce((a, b) => a + b, 0);
    return R(v.length > 1 ? `You rolled ${v.join(', ')}: ${sum} in total${sir}.` : `You rolled a ${v[0]}${sir}.`, v.length > 1 ? `È uscito ${v.join(', ')}: in tutto ${sum}${sir}.` : `È uscito ${v[0]}${sir}.`, {text:v.map(x => DIE[x - 1]).join(' ') + (v.length > 1 ? '  = ' + sum : '')});
  }
  if(/^(?:la )?curiosita del giorno$|^(?:dimmi )?(?:la )?curiosita di oggi$|^fact of the day$/.test(q)){ const f = factToday(); return R('Did you know? ' + f[1], 'Lo sapevi? ' + f[0]); }
  if(/^(?:la )?frase del giorno$|^(?:dimmi )?(?:la )?frase di oggi$|^quote of the day$|^(?:dimmi )?una frase motivazionale$/.test(q)){ const k = /motivazional/.test(q) ? QUOTES[Math.floor(Math.random() * QUOTES.length)] : quoteToday(); return R(`"${k[1]}" ${k[2]}.`, `«${k[0]}» ${k[2]}.`); }
  /* segreti */
  if(/^(?:attiva (?:il )?)?protocollo festa$|^(?:facciamo )?festa$|^party (?:protocol|time)$/.test(q)){ foundSecret('festa'); setTimeout(() => party(20), 1400); return R(`Party protocol engaged${sir}!`, `Protocollo festa attivato${sir}!`); }
  if(/^(?:attiva (?:la |l )?)?autodistruzione$|^self destruct$/.test(q)){ foundSecret('autodistruzione'); selfDestruct(); return R(`Self-destruct sequence initiated. Three. Two. One. … Just kidding${sir}.`, `Sequenza di autodistruzione avviata. Tre. Due. Uno. … Scherzavo${sir}.`); }
  if(/^(?:fai|fammi) (?:una capriola|un giro(?: su te stesso)?|una piroetta)$|^(?:do a )?barrel roll$/.test(q)){ foundSecret('capriola'); setTimeout(spin, 300); return R(`Wheee${sir}!`, `Wiii${sir}!`); }
  if(/^codice rosso$|^allerta rossa$|^red alert$/.test(q)){ foundSecret('rosso'); setTimeout(redAlert, 300); return R(`Red alert${sir}! All systems on maximum readiness… false alarm.`, `Allerta rossa${sir}! Tutti i sistemi pronti… falso allarme.`); }
  if(/^abracadabra$|^bibidi bobidi bu$|^magia$/.test(q)){ foundSecret('magia'); const c = magic(); return R(`Ta-da! I'm ${({rosso:'red', verde:'green', viola:'purple', oro:'gold', blu:'blue'})[c] || c} now${sir}.`, `Tadà! Adesso sono ${c}${sir}.`); }
  /* routine */
  if(/^(?:routine del mattino|buongiorno|buon giorno|good morning|(?:fammi )?il punto del mattino)$/.test(q) && (/routine|punto/.test(q) || new Date().getHours() < 12)) return routine('m');
  if(/^(?:routine della sera|(?:fammi )?il punto della sera|evening routine)$/.test(q)) return routine('s');
  if(/^(?:buonanotte|buona notte|notte|good night|vado a dormire|vado a letto)$/.test(q)){
    const sc = rtOn('n', 'sera') ? routine('s', true) : R(`Good night${sir}. Sleep well.`, `Buonanotte${sir}. Dormi bene.`);
    sc.after = () => whenQuiet(() => { if(rtOn('n', 'comodino')) nightStart(); if(rtOn('n', 'spegni') && document.body.dataset.boot === 'on') shutdown(); });
    return sc;
  }
  /* suoni */
  m = q.match(/^(?:metti|accendi|fai partire|avvia|play)(?: (?:il|la|i|le|un|una|lo|del|della|dei|delle|suono (?:della|del|delle|di)|rumore))* (pioggia|onde|mare|camino|fuoco|vento|rumore bianco|bianco|rumore rosa|rosa|rumore marrone|marrone|suoni per studiare|musica per studiare|white noise|rain)$/);
  if(m){
    const k = {mare:'onde', fuoco:'camino', 'rumore bianco':'bianco', 'white noise':'bianco', 'rumore rosa':'rosa', 'rumore marrone':'marrone', rain:'pioggia', 'suoni per studiare':'pioggia', 'musica per studiare':'pioggia'}[m[1]] || m[1];
    studyPlay(k); return R(`${SOUNDS[k][1]} on${sir}.`, `${SOUNDS[k][1]} in sottofondo${sir}.`);
  }
  if(/^(?:ferma|togli|basta|spegni|stop)(?: (?:la|il|i|le|lo))? (?:pioggia|onde|mare|camino|vento|rumore(?: bianco| rosa| marrone)?|suoni|suono|musica|sottofondo)$/.test(q) && studyNodes){ studyStop(); return R(`Silence restored${sir}.`, `Fatto, silenzio${sir}.`); }
  m = q.match(/^(?:metti|avvia|accendi|fai partire)? ?(?:il )?metronomo(?: a (\d{2,3}))?$/);
  if(m){ metroStart(m[1] ? +m[1] : 0); return R(`Metronome at ${S.bpm} beats per minute${sir}.`, `Metronomo a ${S.bpm} battiti al minuto${sir}.`); }
  if(/^(?:ferma|togli|basta|spegni|stop)(?: (?:il|al))? metronomo$/.test(q)){ metroStop(); return R(`Metronome stopped${sir}.`, `Metronomo fermato${sir}.`); }
  /* benessere */
  if(/^(?:respiriamo|facciamo (?:un esercizio di )?respirazione|esercizio di respirazione|respirazione(?: guidata)?|aiutami a rilassarmi|let s breathe)$/.test(q)){ setTimeout(() => breathe(brKind, brMin), 1800); return R(`Let's breathe together${sir}. Follow the circle.`, `Respiriamo insieme${sir}. Segui il cerchio.`); }
  m = q.match(/^ho bevuto (?:un|1|due|2|tre|3)? ?(?:bicchier[ei]|bicchiere d acqua|acqua)(?: d acqua)?$/);
  if(m){ const k = /due|2/.test(q) ? 2 : /tre|3/.test(q) ? 3 : 1; waterAdd(k); const w = waterToday().n; return R(`Well done${sir}: ${w} glass${w === 1 ? '' : 'es'} today.`, `Bravo${sir}: ${w} ${w === 1 ? 'bicchiere' : 'bicchieri'} oggi.`); }
  m = q.match(/^(?:apri|mostrami|fammi vedere|vai (?:a|al|alla|ai|alle|nel|nella)|open|show me)(?: (?:il|la|lo|i|gli|le|l|mio|mia|miei|mie|the|my))* (lavagna|giochi|idee|suoni|benessere|routine|meteo|previsioni|accensione)$/);
  if(m){ const pg = {lavagna:'lavagna', giochi:'giochi', idee:'idee', suoni:'suoni', benessere:'benessere', routine:'routine', meteo:'meteo', previsioni:'meteo', accensione:'avvio'}[m[1]]; setTimeout(() => openSettings(false, pg), 600); return R(`Here you are${sir}.`, `Ecco${sir}.`); }
  return null;
}

/* ---- menu e schermata di avvio ---- */
function plus3Subs(){
  const w = water && water.date === dkey() ? water.n : 0, md = moods[dkey()];
  return {
    giochi:'moneta e dadi', lavagna:board ? 'il tuo disegno' : 'disegna', idee:'sorprendimi',
    suoni:studyKind ? SOUNDS[studyKind][1].toLowerCase() : metro ? 'metronomo ' + S.bpm : 'per studiare',
    festa:'protocollo', benessere:(md ? md + ' ' : '') + (w ? '💧' + w : 'respira'), routine:'mattino e sera',
    meteo:wx && wx.days ? WICON(wx.code) + ' ' + wx.t + '°' : 'previsioni', avvio:cap(S.bootStyle || 'classico')
  };
}
function plus3BootCard(card){ const q = quoteToday(); card.appendChild(el('small', null, 'Frase del giorno')); card.appendChild(el('div', 'bq', '«' + q[0] + '» — ' + q[2])); }
const PLUSR3 = {giochi:renderGames, suoni:renderSounds, lavagna:renderBoard, idee:renderIdeas, benessere:renderWell, routine:renderRoutine, meteo:renderMeteo, avvio:renderBootPage};
