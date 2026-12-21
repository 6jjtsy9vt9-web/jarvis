import re, sys
D = '/tmp/claude-0/s/006594252337/scratchpad/g3/'
src = open('/home/user/Jarvis.html', encoding='utf-8').read()
def rep(old, new, count=1):
    global src
    n = src.count(old)
    if n != count:
        sys.exit('ANCORA: trovato %d volte (attese %d): %r' % (n, count, old[:90]))
    src = src.replace(old, new)

# --- CSS ---
rep('</style>', open(D + 'g3.css', encoding='utf-8').read() + '''.gmBox{perspective:600px}
#bgFx{transition:opacity 1.2s}
body:not([data-boot="on"]) #bgFx{opacity:0}
.hud.tr{pointer-events:auto;cursor:pointer}
</style>''')

# --- sfondo animato dietro al cerchio, effetti sopra a tutto ---
rep('''    <section id="stage">
      <div class="hudRow">''', '''    <section id="stage">
      <canvas id="bgFx" hidden aria-hidden="true"></canvas>
      <div class="hudRow">''')
rep('<div id="nightBox" class="ovl" hidden', '''<canvas id="fxTop" aria-hidden="true"></canvas>
<div id="brBox" class="ovl" hidden role="dialog" aria-label="Respirazione guidata"><div class="brK" id="brK">Respirazione</div><div class="brC" id="brC"><b id="brN"></b></div><div class="brT" id="brT" aria-live="polite">Pronti…</div><button class="btn ghost x" type="button" id="brX">Basta così</button></div>
<div id="eyBox" class="ovl" hidden role="dialog" aria-label="Pausa per gli occhi"><div class="eyT" id="eyT">Pausa per gli occhi</div><div class="eyN" id="eyN">20</div><p class="eyH">Guarda qualcosa di lontano, per esempio fuori dalla finestra, finché il numero arriva a zero.</p><button class="btn ghost x" type="button" id="eyX">Salta</button></div>
<div id="nightBox" class="ovl" hidden''')

# --- chip dei suoni accanto a timer e cronometro ---
rep('''      <div id="cronoChip" class="lc"''', '''      <div id="sndChip" class="lc"><span class="ic" aria-hidden="true">🎵</span><b id="scT"></b><button type="button" id="scX" aria-label="Ferma i suoni">✕</button></div>
      <div id="cronoChip" class="lc"''')

# --- aspetto: sfondo animato e scintille ---
rep('''      <div class="opts" data-set="anim"><button type="button" data-val="leggere">Leggere</button><button type="button" data-val="normali">Normali</button><button type="button" data-val="vivaci">Vivaci</button></div>
      <p class="note">Jarvis cambia subito: lo vedi qui sopra.</p>''', '''      <div class="opts" data-set="anim"><button type="button" data-val="leggere">Leggere</button><button type="button" data-val="normali">Normali</button><button type="button" data-val="vivaci">Vivaci</button></div>
      <h3>Sfondo animato</h3>
      <div class="opts c4 seg" data-set="bgFx"><button type="button" data-val="nessuno">Nessuno</button><button type="button" data-val="stelle">Stelle</button><button type="button" data-val="particelle">Particelle</button><button type="button" data-val="pioggia">Codice</button><button type="button" data-val="onde">Onde</button><button type="button" data-val="neve">Neve</button><button type="button" data-val="bolle">Bolle</button></div>
      <h3>Al tocco</h3>
      <label class="chk" for="sSparks"><input id="sSparks" type="checkbox"> Scintille dove tocchi lo schermo</label>
      <p class="note">Jarvis cambia subito: lo vedi qui sopra.</p>''')

# --- menu: nuovi riquadri ---
IC = {
 'giochi':'<circle cx="8" cy="8" r="4.6"/><path d="M8 5.8v4.4M5.8 8h4.4"/><rect x="11.5" y="11.5" width="9" height="9" rx="2.2"/><path d="M14.6 14.6h.01M17.4 17.4h.01" stroke-width="2.5"/>',
 'suoni':'<path d="M4 15.5v-3.5a8 8 0 0 1 16 0v3.5"/><rect x="3" y="14.5" width="4.6" height="6.5" rx="1.8"/><rect x="16.4" y="14.5" width="4.6" height="6.5" rx="1.8"/>',
 'lavagna':'<rect x="3" y="3.5" width="18" height="13.5" rx="2.2"/><path d="M6.5 13c1.4-2.8 2.9-3.8 3.9-1.9s2.5.9 4-2c.6-1.1 1.4-1.6 3-1.1M9 21l3-4 3 4"/>',
 'idee':'<path d="M9.2 18h5.6M10.2 21h3.6M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
 'benessere':'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/><path d="M7.5 12.2h2.4l1.2-2 1.8 4 1.2-2h2.4"/>',
 'routine':'<path d="M3.5 18h17M7 18a5 5 0 0 1 10 0M12 8V4.8M5.8 11.1 4.3 9.6M18.2 11.1l1.5-1.5M8.5 21h7"/>',
 'meteo':'<path d="M7 19h10a3.6 3.6 0 0 0 .5-7.2 5 5 0 0 0-9.7-1.2A4.1 4.1 0 0 0 7 19z"/><path d="M16 3.5V5M20.2 5.4l-1 1M21.8 9.6h-1.5"/>',
 'avvio':'<path d="M12 3.5v7.5"/><path d="M6.6 6.8a7.6 7.6 0 1 0 10.8 0"/>',
 'festa':'<path d="M4 20.5 8.6 8.4l7.1 7.1z"/><path d="M13.5 3.8c-.4 1.6 1.2 2.1.8 3.9M18.2 9.8c1.6-.4 2.6.6 2.4 2.1M15.6 3h.01M20.6 6.2h.01M21 15.5h.01M11 7.5h.01" />',
}
NAME = {'giochi':'Giochi', 'suoni':'Suoni', 'lavagna':'Lavagna', 'idee':'Idee', 'benessere':'Benessere', 'routine':'Routine', 'meteo':'Meteo', 'avvio':'Accensione', 'festa':'Festa'}
def tile(k):
    attr = 'data-act' if k == 'festa' else 'data-go'
    return '        <button class="tile" type="button" %s="%s"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">%s</svg><span>%s</span><small data-sub="%s"></small></button>\n' % (attr, k, IC[k], NAME[k], k)
TR = r'        <button class="tile" type="button" data-(?:go|act)="(\w+)">[^\n]*\n'
tiles = {m.group(1): m.group(0) for m in re.finditer(TR, src)}
for k in IC: tiles[k] = tile(k)
SECS = [('Scuola', ['scuola', 'compiti', 'studio', 'flash', 'inglese', 'trad']),
        ('Tempo e organizzazione', ['timer', 'sveglia', 'crono', 'conto', 'prom', 'cal']),
        ('Io', ['diario', 'abitudini', 'compleanni', 'benessere', 'routine', 'memoria']),
        ('Strumenti', ['calc', 'conv', 'scopri', 'note', 'comandi', 'meteo']),
        ('Divertimento', ['giochi', 'lavagna', 'idee', 'suoni', 'sorteggio', 'festa']),
        ('Jarvis', ['aspetto', 'jarvis', 'voce', 'avvio', 'chiavi', 'guida']),
        ('Sistema', ['stats', 'backup', 'privacy'])]
assert sorted(k for _, L in SECS for k in L) == sorted(tiles), sorted(set(tiles) ^ set(k for _, L in SECS for k in L))
assert len(tiles) == 39, len(tiles)
m = re.search(r'      <h3 class="tSec">Scuola</h3>\n[\s\S]*?(?=      <p class="note mFoot">)', src)
rep(m.group(0), ''.join('      <h3 class="tSec">%s</h3>\n      <div class="tiles">\n%s      </div>\n' % (t, ''.join(tiles[k] for k in L)) for t, L in SECS))
rep('Le modifiche si salvano da sole. · Versione 3.4', 'Le modifiche si salvano da sole. · Versione 3.5')

# --- pagine nuove ---
rep('    <section class="pg" data-pg="profilo">', open(D + 'pages.html', encoding='utf-8').read() + '\n    <section class="pg" data-pg="profilo">')

# --- impostazioni nuove ---
rep("veilBtn:true, pin:''};", "veilBtn:true, pin:'', bgFx:'nessuno', sparks:false, sfxStyle:'classico', bootStyle:'classico', bootSpeed:'normale', offStyle:'classico', studyVol:60, studyMin:0, bpm:100, bpb:4, water:false, waterH:2, eyes:false};")
rep("pColor:'sPColor', pSubj:'sPSubj'};", "pColor:'sPColor', pSubj:'sPSubj', sparks:'sSparks'};")

# --- suoni di Jarvis: stile scelto (la sveglia e il microfono restano come sono) ---
rep('''    const tone = (f0, f1, at, dur, vol, type) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';''', '''    const fixed = /^(?:mic-|alarm)/.test(kind), K = fixed ? 1 : sfxK(), V = fixed ? 1 : sfxV(), T = fixed ? '' : sfxType();
    const tone = (f0, f1, at, dur, vol, type) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); f0 *= K; f1 *= K; vol *= V;
      o.type = T === 'square' ? 'square' : type || 'sine';''')
rep("    else if(kind === 'alarm'){", '''    else if(kind === 'coin'){ for(let i = 0; i < 6; i++) tone(2400 + i * 120, 2600 + i * 120, i * .09, .05, .03, 'triangle'); tone(1568, 2093, .62, .25, .05); }
    else if(kind === 'dice'){ for(let i = 0; i < 7; i++) air(i * .07, .06, 1200 + Math.random() * 1500, 600, .08); }
    else if(kind === 'breathIn'){ air(0, 3.6, 300, 1400, .035); }
    else if(kind === 'breathOut'){ air(0, 4, 1400, 250, .03); }
    else if(kind === 'water'){ tone(500, 1400, 0, .12, .06); tone(900, 1900, .1, .1, .03); }
    else if(kind === 'whoosh'){ air(0, 1.2, 300, 3800, .08); }
    else if(kind === 'redalert'){ tone(660, 990, 0, .35, .08, 'sawtooth'); tone(990, 660, .38, .35, .08, 'sawtooth'); }
    else if(kind === 'magic'){ [1046, 1318, 1568, 2093, 2637].forEach((f, i) => tone(f, f, i * .07, .35, .04)); }
    else if(kind === 'off-tv'){ tone(1600, 60, 0, .5, .06, 'square'); air(0, .4, 4000, 300, .07); }
    else if(kind === 'off-imp'){ air(0, 1.5, 3000, 120, .09); tone(900, 40, .1, 1.4, .08); tone(55, 40, 1.45, .4, .14); }
    else if(kind === 'off-fade'){ tone(660, 330, 0, 2.4, .05); tone(990, 495, .1, 2.4, .03); air(0, 2.4, 2000, 200, .04); }
    else if(kind === 'alarm'){''')

# --- i suoni per studiare si abbassano quando Jarvis ascolta o parla ---
rep("  state = s; document.body.dataset.state = s;\n", "  state = s; document.body.dataset.state = s; studyDuck(s);\n")

# --- accensione: stile e velocità ---
i0 = src.index('async function boot(){'); i1 = src.index('/* Saluto all\'accensione', i0)
b = src[i0:i1]
b0 = b
def brep(old, new, count=1):
    global b
    n = b.count(old)
    if n != count: sys.exit('BOOT: trovato %d volte (attese %d): %r' % (n, count, old[:80]))
    b = b.replace(old, new)
brep("    'Tutti i sistemi sono operativi'\n  ];\n", "    'Tutti i sistemi sono operativi'\n  ];\n  if(S.bootStyle === 'cinema') steps.splice(steps.length - 1, 0, 'Sensori: calibrati', 'Protocolli di sicurezza: attivi', 'Interfaccia olografica: pronta');\n")
brep("  for(let i = 0; i < steps.length; i++){", "  if(S.bootStyle !== 'diretto') for(let i = 0; i < steps.length; i++){")
brep("  $('bootSub').textContent = 'Online';\n  await delay(700);", "  $('bootSub').textContent = 'Online';\n  await delay(S.bootStyle === 'diretto' ? 250 : 700);")
brep("spark('on'); sfx('on');", "if(S.bootStyle !== 'silenzioso'){ spark('on'); sfx('on'); }")
brep("await animate(2100,", "await animate(2100 * bootK(),")
nd = b.count('await delay(')
b = b.replace('await delay(', 'await bdl(')
assert nd == 5, nd
rep(b0, b)

# --- spegnimento: stile scelto ---
rep("  document.body.dataset.boot = 'down'; updPwr(); sfx('off');\n  setState('idle', 'Spegnimento…'); target = .5;\n  document.body.classList.add('pd1');                  /* sparisce la scritta J.A.R.V.I.S. */\n  await delay(650);",
    "  const os = S.offStyle || 'classico';\n  if(partyOn) partyEnd(); if(brOn) brOn.stop(); if(!nightOn){ studyStop(); metroStop(); }\n  document.body.dataset.boot = 'down'; updPwr(); sfx(os === 'classico' ? 'off' : 'off-' + os);\n  if(os !== 'classico') document.body.classList.add('off-' + os);\n  setState('idle', 'Spegnimento…'); target = .5;\n  document.body.classList.add('pd1');                  /* sparisce la scritta J.A.R.V.I.S. */\n  await delay(os === 'fade' ? 1500 : 650);")
rep("  showStandby();\n  powering = false;\n}", "  showStandby();\n  document.body.classList.remove('off-tv', 'off-imp', 'off-fade');\n  powering = false;\n}")

# --- meteo: sei giorni di previsioni ---
rep("daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=2&timezone=auto", "daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max&forecast_days=6&timezone=auto")
rep("              code2:d.weather_code[1], max2:Math.round(d.temperature_2m_max[1]), place:pl.name || '', at:Date.now()};",
    "              code2:d.weather_code[1], max2:Math.round(d.temperature_2m_max[1]), place:pl.name || '', at:Date.now(),\n              days:(d.time || []).map((x, i) => ({d:x, code:d.weather_code[i], min:Math.round(d.temperature_2m_min[i]), max:Math.round(d.temperature_2m_max[i]), rain:d.precipitation_probability_max ? d.precipitation_probability_max[i] : null}))};")
rep("  return `${w.place ? 'a ' + w.place + ', ' : ''}adesso ${w.t}°C e ${WMO(w.code)}; oggi minima ${w.min}° e massima ${w.max}°; domani ${WMO(w.code2)}, massima ${w.max2}°`;",
    "  const later = (w.days || []).slice(2, 6).map(d => { const dt = pymd(d.d); return (dt ? dt.toLocaleDateString('it-CH', {weekday:'long'}) : d.d) + ' ' + WMO(d.code) + ' ' + d.min + '°/' + d.max + '°' + (d.rain >= 40 ? ' (pioggia ' + d.rain + '%)' : ''); });\n  return `${w.place ? 'a ' + w.place + ', ' : ''}adesso ${w.t}°C e ${WMO(w.code)}; oggi minima ${w.min}° e massima ${w.max}°; domani ${WMO(w.code2)}, massima ${w.max2}°` + (later.length ? '; poi ' + later.join(', ') : '');")

# --- cosa sa Jarvis e nuovi tag ---
rep('${plus2Ctx()}\n', '${plus2Ctx()}\n${plus3Ctx()}\n')
rep('${PLUS2_FMT}\n', '${PLUS2_FMT}\n${PLUS3_FMT}\n')
rep("|OBIETTIVO|PUNTEGGIO';", "|OBIETTIVO|PUNTEGGIO|UMORE|ACQUA';")

# --- comandi a voce ---
rep("const sc = schoolCmd(parts) || plusCmd2(parts) || plusCmd(parts) || localCmd(parts); offer = null;", "const sc = schoolCmd(parts) || plusCmd2(parts) || plusCmd3(parts) || plusCmd(parts) || localCmd(parts); offer = null;")
rep("applyMemory(p); applyLists(p); applyTimer(p); applyPlus2(p); applyPlus(p);", "applyMemory(p); applyLists(p); applyTimer(p); applyPlus2(p); applyPlus3(p); applyPlus(p);\n    if(sc && sc.after) sc.after();")

# --- pagine del menu ---
rep("const PG = {diario:'Diario', ", "const PG = {giochi:'Giochi', suoni:'Suoni', lavagna:'Lavagna', idee:'Idee', benessere:'Benessere', routine:'Routine', meteo:'Meteo', avvio:'Accensione', diario:'Diario', ")
rep("  if(PLUSR2[page]) PLUSR2[page]();\n", "  if(PLUSR2[page]) PLUSR2[page]();\n  if(PLUSR3[page]) PLUSR3[page]();\n")
rep("  Object.assign(sub, plusSubs(), plus2Subs());", "  Object.assign(sub, plusSubs(), plus2Subs(), plus3Subs());")
rep("  plusBootCard(card); plus2BootCard(card);\n", "  plusBootCard(card); plus2BootCard(card); plus3BootCard(card);\n")

# --- guida ---
rep("  ['Tempo', [['metti la sveglia", "  ['Divertimento e benessere', [['testa o croce'], ['tira due dadi'], ['curiosità del giorno'], ['frase del giorno'], ['metti la pioggia', 'suoni per studiare'], ['metronomo a 90'], ['respiriamo', 'respirazione guidata'], ['ho bevuto un bicchiere d\\'acqua'], ['oggi sono felice', 'l\\'umore del giorno'], ['buongiorno', 'la routine del mattino'], ['routine della sera'], ['buonanotte'], ['protocollo festa', 'il primo comando segreto: ce ne sono altri quattro']]],\n  ['Tempo', [['metti la sveglia")

# --- modulo 3.5 ---
rep('/* ---------- Pannello impostazioni ---------- */', open(D + 'g3.js', encoding='utf-8').read() + '\n/* ---------- Pannello impostazioni ---------- */')

INIT = '''
/* ---------- 3.5: effetti, suoni, benessere ---------- */
bgFxApply(); paintSoundChip();
addEventListener('resize', () => { if(fxBg.kind && fxBg.fit) fxBg.fit(); });
document.querySelector('#settings [data-act=festa]').onclick = () => { closeSet(); foundSecret('festa'); setTimeout(() => party(20), 300); };
document.querySelectorAll('#settings .opts[data-set=bgFx] button').forEach(b => b.addEventListener('click', () => setTimeout(bgFxApply, 0)));
document.querySelectorAll('#settings .opts[data-set=sfxStyle] button').forEach(b => b.addEventListener('click', () => setTimeout(() => sfx('good'), 160)));
document.querySelector('.hud.tr').addEventListener('click', () => openSettings(false, 'meteo'));
setInterval(() => {
  if(studyNodes && studyEnd && Date.now() >= studyEnd){ studyStop(); addNote('Suoni per studiare spenti: il tempo è finito.'); }
  const on = document.body.dataset.boot === 'on', calm = on && !busy && state === 'idle' && !curSp && !$('settings').open && !nightOn && !alarmOn;
  if(S.water && on){
    const w = waterToday(), h = new Date().getHours(), ref = Math.max(w.last || 0, w.rem || 0);
    if(!ref){ w.rem = Date.now(); saveP('water'); }
    else if(h >= 8 && h < 21 && calm && Date.now() - ref > (+S.waterH || 2) * 3600e3){ w.rem = Date.now(); saveP('water'); const n = who(); announce('Time for a glass of water' + (n ? ', ' + n : '') + '.', 'È ora di un bicchiere d\\'acqua' + (n ? ', ' + n : '') + '. 💧'); }
  }
  if(S.eyes && on && !document.hidden && !eyeOn){
    eyeMs += 1000; if(eyeMs % 30000 < 1000) store.set('jarvis.eyeMs', eyeMs);
    if(eyeMs >= 20 * 60e3 && calm) eyeBreak();
  }
}, 1000);
'''
k = src.rindex('}\n</script>')
assert 'paintMood' in src[k-3000:k]
src = src[:k] + INIT + src[k:]

open('/home/user/Jarvis.html', 'w', encoding='utf-8').write(src)
print('ok', len(src))
