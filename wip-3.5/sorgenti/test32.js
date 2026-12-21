// 3.5: divertimento, effetti e benessere
const { chromium } = require('playwright');
const fs = require('fs');
const SP = '/tmp/claude-0/s/006594252337/scratchpad/';
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ['microphone'] });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/frankfurter|ERR_|Failed to load/.test(m.text())) errs.push('console: ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => {
    window.__sys = ''; window.__last = '';
    const of = window.fetch, enc = new TextEncoder();
    const reply = t => {
      if (/oggi sono felice/i.test(t)) return "[VOCE] I'm glad to hear it, Sir.\n[ITALIANO] Mi fa piacere, Sir.\n[UMORE] felice";
      if (/bottiglietta/i.test(t)) return "[VOCE] Well done, Sir.\n[ITALIANO] Bravo, Sir.\n[ACQUA] 1";
      if (/\(Routine del mattino\)/.test(t)) return "[VOCE] Good morning, Sir. Here is your day.\n[ITALIANO] Buongiorno, Sir. Ecco la tua giornata.\n[TESTO] Meteo: sereno\nScuola: matematica";
      if (/\(Routine della sera\)/.test(t)) return "[VOCE] Good night, Sir. Tomorrow you have maths.\n[ITALIANO] Buonanotte, Sir. Domani hai matematica.";
      return '[VOCE] Certainly, Sir.\n[ITALIANO] Certo, Sir.';
    };
    const days = [...Array(6)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
    window.fetch = async (u, o) => { u = String(u);
      if (u.includes('geocoding-api')) return new Response(JSON.stringify({ results: [{ name: 'Lugano', latitude: 46.0, longitude: 8.95 }] }), { status: 200 });
      if (u.includes('open-meteo')) { window.__wxUrl = u; return new Response(JSON.stringify({ current: { temperature_2m: 6.4, weather_code: 1 }, daily: { time: days, temperature_2m_max: [9, 8, 7, 10, 11, 5], temperature_2m_min: [1, 0, -1, 2, 3, -2], weather_code: [1, 3, 61, 0, 2, 71], precipitation_probability_max: [5, 10, 80, 0, 15, 60] } }), { status: 200 }); }
      if (u.includes('frankfurter')) return new Response(JSON.stringify({ amount: 1, base: 'CHF', date: '2026-12-18', rates: { EUR: 1.07 } }), { status: 200 });
      if (u.includes('api.groq.com')) {
        if (u.endsWith('/models')) return new Response(JSON.stringify({ data: [{ id: 'llama-3.3-70b-versatile' }] }), { status: 200 });
        const b = JSON.parse(o.body); window.__sys = b.messages[0].content; const t = b.messages[b.messages.length - 1].content; window.__last = t;
        await new Promise(r => setTimeout(r, 200));
        return new Response(new ReadableStream({ start(c) { c.enqueue(enc.encode('data: ' + JSON.stringify({ choices: [{ delta: { content: reply(t) } }] }) + '\n\ndata: [DONE]\n\n')); c.close(); } }), { status: 200 }); }
      if (u.includes('fish.audio')) return new Response(new Uint8Array(4410), { status: 200 });
      return of(u, o); };
  });
  await page.goto('file:///home/user/Jarvis.html');
  const week = fs.readFileSync(SP + 'week.txt', 'utf8');
  await page.evaluate(week => {
    localStorage.clear(); localStorage.setItem('jarvis.v', '4');
    localStorage.setItem('jarvis.settings', JSON.stringify({ groq: 'gsk_x', fish: 'f', greet: false, sounds: true, title: 'Sir', lang: 'en', city: 'Lugano', week }));
  }, week);
  await page.reload(); await page.waitForTimeout(1200);
  await page.click('#bootBtn'); await page.waitForFunction(() => document.body.dataset.boot === 'on', null, { timeout: 20000 }); await page.waitForTimeout(3000);
  const last = () => page.evaluate(() => { const m = [...document.querySelectorAll('#log .m.j')].pop(); return m ? m.innerText.replace(/\s+/g, ' ').replace(/Condividi|Copia/g, '').trim() : ''; });
  const send = async (t, wait) => {
    await page.fill('#q', t); await page.press('#q', 'Enter');
    await page.waitForFunction(() => document.body.dataset.state !== 'thinking' && !document.querySelector('.u.wait') && !document.querySelector('#log .m.j.live'), null, { timeout: 15000 });
    await page.waitForTimeout(wait || 400);
    return last();
  };
  const openPg = async pg => { if (!(await page.evaluate(() => document.getElementById('settings').open))) { await page.click('#menuBtn'); await page.waitForTimeout(250); } else { await page.click('#mBack').catch(() => {}); await page.waitForTimeout(120); } await page.click(`#settings [data-go=${pg}]`); await page.waitForTimeout(300); return page.textContent('#mTitle'); };
  const setOpt = async (pg, k, v) => { await openPg(pg); await page.click(`#settings .opts[data-set=${k}] [data-val=${v}]`); await page.waitForTimeout(120); await closeSet(); };
  const SS = () => page.evaluate(() => JSON.parse(localStorage.getItem('jarvis.settings')));
  const closeSet = () => page.evaluate(() => { const s = document.getElementById('settings'); if (s.open) s.close(); });

  // menu
  await page.click('#menuBtn'); await page.waitForTimeout(300);
  const home = await page.evaluate(() => ({ secs: [...document.querySelectorAll('#settings .tSec')].map(e => e.textContent + ' ' + e.nextElementSibling.children.length), tiles: document.querySelectorAll('#settings .tile').length, foot: document.querySelector('.mFoot').textContent, subs: Object.fromEntries([...document.querySelectorAll('#settings [data-sub]')].map(e => [e.dataset.sub, e.textContent])) }));
  console.log('menu:', JSON.stringify(home.secs), home.tiles, 'riquadri |', home.foot);
  console.log('sottotitoli nuovi:', JSON.stringify(Object.fromEntries(['giochi', 'lavagna', 'idee', 'suoni', 'festa', 'benessere', 'routine', 'meteo', 'avvio'].map(k => [k, home.subs[k]]))));
  console.log('meteo chiesto per 6 giorni:', /forecast_days=6/.test(await page.evaluate(() => window.__wxUrl)) && /precipitation_probability_max/.test(await page.evaluate(() => window.__wxUrl)));

  // giochi
  console.log('pagina', await openPg('giochi'), '| curiosità:', (await page.textContent('#gmFact')).slice(0, 50), '| frase:', (await page.textContent('#gmQuote')).slice(0, 40), '—', await page.textContent('#gmQuoteBy'));
  await page.click('#coinBtn'); await page.waitForTimeout(1500); console.log('  moneta:', await page.textContent('#coinOut'));
  await page.click('#diceN [data-v="3"]'); await page.click('#diceBtn'); await page.waitForTimeout(1100);
  console.log('  dadi:', await page.textContent('#diceBox'), await page.textContent('#diceSum'));
  await page.screenshot({ path: SP + 'g3_giochi.png' });

  // suoni
  console.log('pagina', await openPg('suoni'), '| suoni:', await page.evaluate(() => document.querySelectorAll('#sdGrid button').length));
  await page.click('#sdGrid button:nth-child(1)'); await page.waitForTimeout(500);
  console.log('  pioggia accesa:', await page.evaluate(() => !!studyNodes), '| chip', await page.evaluate(() => document.getElementById('sndChip').classList.contains('on') && document.getElementById('scT').textContent), '| tasto acceso', await page.evaluate(() => document.querySelector('#sdGrid button.on')?.innerText));
  await page.fill('#sdVol', '30'); await page.dispatchEvent('#sdVol', 'input'); await page.selectOption('#sdMin', '25');
  console.log('  volume e durata salvati:', await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('jarvis.settings')); return s.studyVol + ' / ' + s.studyMin; }));
  await page.click('#sdGrid button:nth-child(1)'); await page.waitForTimeout(300);
  console.log('  pioggia spenta:', await page.evaluate(() => !studyNodes), '| chip spento', !(await page.evaluate(() => document.getElementById('sndChip').classList.contains('on'))));
  await page.click('#mtPlus'); await page.click('#mtBpb [data-v="3"]'); await page.click('#mtGo'); await page.waitForTimeout(900);
  console.log('  metronomo:', await page.textContent('#mtVal'), '| tasto', await page.textContent('#mtGo'), '| punti', await page.evaluate(() => document.querySelectorAll('#mtDots i').length), 'acceso', await page.evaluate(() => document.querySelectorAll('#mtDots i.on').length), '| chip', await page.textContent('#scT'));
  await page.screenshot({ path: SP + 'g3_suoni.png' });
  await page.click('#mtGo'); await page.waitForTimeout(200); console.log('  metronomo fermo:', await page.textContent('#mtGo'));
  await page.click('#settings .opts[data-set=sfxStyle] [data-val=retro]'); await page.waitForTimeout(300);
  await page.click('#sfxTry [data-k=coin]'); await page.click('#sfxTry [data-k=magic]'); await page.waitForTimeout(200);
  console.log('  stile suoni:', await page.evaluate(() => JSON.parse(localStorage.getItem('jarvis.settings')).sfxStyle));
  await page.click('#settings .opts[data-set=sfxStyle] [data-val=classico]');

  // lavagna
  console.log('pagina', await openPg('lavagna'));
  await page.waitForTimeout(300);
  const bb = await page.locator('#bdCanvas').boundingBox();
  console.log('  lavagna:', Math.round(bb.width) + '×' + Math.round(bb.height));
  await page.click('#bdColors [data-c="#ff4d6d"]'); await page.click('#bdSizes [data-s="14"]');
  await page.mouse.move(bb.x + 40, bb.y + 60); await page.mouse.down(); for (let i = 1; i <= 12; i++) await page.mouse.move(bb.x + 40 + i * 20, bb.y + 60 + Math.sin(i / 2) * 40); await page.mouse.up();
  await page.waitForTimeout(700);
  const red = () => page.evaluate(() => { const c = document.getElementById('bdCanvas'), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i] > 200 && d[i + 1] < 120) n++; return n; });
  console.log('  disegnato (punti rossi):', await red(), '| salvato', await page.evaluate(() => !!(JSON.parse(localStorage.getItem('jarvis.board') || 'null') || {}).img));
  await page.screenshot({ path: SP + 'g3_lavagna.png' });
  await page.click('#bdUndo'); await page.waitForTimeout(500); console.log('  dopo «indietro»:', await red());

  // idee
  console.log('pagina', await openPg('idee'), '| tasti', await page.evaluate(() => document.querySelectorAll('#idGrid button').length));
  await page.fill('#idIn', 'per mia sorella di 10 anni'); await page.click('#idGrid button:nth-child(2)');
  await page.waitForFunction(() => document.body.dataset.state !== 'thinking' && !document.querySelector('#log .m.j.live'), null, { timeout: 15000 }); await page.waitForTimeout(400);
  console.log('  idee chieste:', /\(Idee\) Dammi 3 idee regalo/.test(await page.evaluate(() => window.__last)), /per mia sorella di 10 anni/.test(await page.evaluate(() => window.__last)), '| bolla:', await page.evaluate(() => [...document.querySelectorAll('#log .m.u')].pop().textContent));

  // benessere
  console.log('pagina', await openPg('benessere'), '| emoji', await page.evaluate(() => document.querySelectorAll('#mdPick button').length), '| storico', await page.evaluate(() => document.querySelectorAll('#mdHist span').length));
  await page.click('#mdPick button:nth-child(3)'); await page.click('#wtPlus'); await page.click('#wtPlus'); await page.click('#wtPlus'); await page.click('#wtMinus');
  await page.check('#wtOn'); await page.selectOption('#wtEvery', '1.5'); await page.check('#eyOn'); await page.waitForTimeout(300);
  console.log('  umore:', await page.evaluate(() => localStorage.getItem('jarvis.moods')), '| acqua', await page.textContent('#wtN'), await page.evaluate(() => JSON.parse(localStorage.getItem('jarvis.water')).n), '| bicchieri pieni', await page.evaluate(() => document.querySelectorAll('#wtGlasses i.on').length));
  console.log('  promemoria:', await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('jarvis.settings')); return [s.water, s.waterH, s.eyes].join(' / '); }));
  await page.screenshot({ path: SP + 'g3_benessere.png' });
  await page.click('#brKinds [data-v="478"]'); await page.click('#brGo'); await page.waitForTimeout(1700);
  console.log('  respirazione:', await page.isVisible('#brBox'), await page.textContent('#brK'), '|', await page.textContent('#brT'), await page.textContent('#brN'), '| menu chiuso', !(await page.evaluate(() => document.getElementById('settings').open)));
  await page.waitForTimeout(2200); await page.screenshot({ path: SP + 'g3_respiro.png' });
  await page.click('#brX'); console.log('  chiusa:', !(await page.isVisible('#brBox')));

  // routine
  console.log('pagina', await openPg('routine'), '| voci', await page.evaluate(() => ['rtM', 'rtS', 'rtN'].map(k => document.querySelectorAll('#' + k + ' input').length + '(' + document.querySelectorAll('#' + k + ' input:checked').length + ')').join(' ')));
  await page.click('#rtM label:nth-child(6) input'); await page.waitForTimeout(150);
  console.log('  mattino scelto:', await page.evaluate(() => JSON.parse(localStorage.getItem('jarvis.settings')).rtm.join(',')));

  // meteo
  console.log('pagina', await openPg('meteo'), '|', await page.evaluate(() => document.getElementById('mtoOut').innerText.replace(/\s+/g, ' ').slice(0, 220)));
  await page.screenshot({ path: SP + 'g3_meteo.png' });

  // accensione
  console.log('pagina', await openPg('avvio'), '| segreti', await page.textContent('#scN'), await page.evaluate(() => [...document.querySelectorAll('#scList span')].map(s => s.textContent).join(' ')));
  await page.click('#settings .opts[data-set=bootStyle] [data-val=cinema]'); await page.click('#settings .opts[data-set=bootSpeed] [data-val=veloce]'); await page.click('#settings .opts[data-set=offStyle] [data-val=tv]');
  console.log('  scelte:', await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('jarvis.settings')); return [s.bootStyle, s.bootSpeed, s.offStyle].join(' / '); }));
  await page.screenshot({ path: SP + 'g3_avvio.png' });

  // aspetto: sfondo animato e scintille
  await openPg('aspetto');
  await page.click('#settings .opts[data-set=bgFx] [data-val=stelle]'); await page.check('#sSparks'); await page.waitForTimeout(900);
  const bgPix = () => page.evaluate(() => { const c = document.getElementById('bgFx'); if (c.hidden) return 'nascosto'; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 30) n++; return n; });
  console.log('  stelle disegnate:', await bgPix(), '| scintille', await page.evaluate(() => JSON.parse(localStorage.getItem('jarvis.settings')).sparks));
  await page.screenshot({ path: SP + 'g3_aspetto.png' });
  for (const k of ['particelle', 'pioggia', 'onde', 'neve', 'bolle']) { await page.click(`#settings .opts[data-set=bgFx] [data-val=${k}]`); await page.waitForTimeout(500); console.log('  sfondo', k, '→', await bgPix()); }
  await closeSet(); await page.waitForTimeout(400);
  await page.screenshot({ path: SP + 'g3_sfondo.png' });
  await page.mouse.click(195, 300); await page.waitForTimeout(80);
  console.log('  scintille al tocco:', await page.evaluate(() => { const c = document.getElementById('fxTop'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 30) n++; return n; }));
  await openPg('aspetto'); await page.click('#settings .opts[data-set=bgFx] [data-val=nessuno]'); await page.uncheck('#sSparks'); await page.waitForTimeout(300); await closeSet();
  console.log('  sfondo tolto:', await bgPix());

  // comandi a voce
  console.log('voce «testa o croce»:', await send('testa o croce'));
  console.log('voce «tira due dadi»:', await send('tira due dadi'));
  console.log('voce «lancia un dado»:', await send('lancia un dado'));
  console.log('voce «curiosità del giorno»:', (await send('curiosità del giorno')).slice(0, 90));
  console.log('voce «frase del giorno»:', (await send('frase del giorno')).slice(0, 90));
  console.log('voce «protocollo festa»:', await send('protocollo festa'));
  await page.waitForTimeout(1800); console.log('  festa:', await page.evaluate(() => document.body.classList.contains('party')));
  await page.screenshot({ path: SP + 'g3_festa.png' });
  await page.evaluate(() => partyEnd()); await page.waitForTimeout(200);
  console.log('  festa finita, colore tornato:', !(await page.evaluate(() => document.body.classList.contains('party'))), await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--k1').trim()));
  console.log('voce «fai una capriola»:', await send('fai una capriola', 200), '| gira', await page.evaluate(() => document.querySelector('#stage .wrap').classList.contains('spin')));
  console.log('voce «codice rosso»:', await send('codice rosso', 200), '| rosso', await page.evaluate(() => document.body.classList.contains('redalert')));
  await page.waitForTimeout(4300); console.log('  allerta finita:', !(await page.evaluate(() => document.body.classList.contains('redalert'))));
  const c0 = (await SS()).color;
  console.log('voce «abracadabra»:', await send('abracadabra'), '| colore', c0, '→', (await SS()).color);
  console.log('voce «autodistruzione»:', await send('autodistruzione'));
  await page.waitForTimeout(5200);
  console.log('  segreti trovati:', await page.evaluate(() => localStorage.getItem('jarvis.secrets')));
  await setOpt('aspetto', 'color', 'blu');
  console.log('voce «metti la pioggia»:', await send('metti la pioggia'), '| suono', await page.evaluate(() => !!studyNodes), '| chip', await page.textContent('#scT'));
  console.log('  si abbassa mentre parla:', await page.evaluate(() => { setState('speaking'); const a = studyDuckK; setState('idle'); return a + ' → ' + studyDuckK; }));
  console.log('voce «ferma la pioggia»:', await send('ferma la pioggia'), '| suono', await page.evaluate(() => !!studyNodes));
  console.log('voce «metronomo a 90»:', await send('metronomo a 90'), '| chip', await page.textContent('#scT'));
  console.log('voce «ferma il metronomo»:', await send('ferma il metronomo'), '| chip spento', !(await page.evaluate(() => document.getElementById('sndChip').classList.contains('on'))));
  console.log('voce «ho bevuto due bicchieri»:', await send('ho bevuto due bicchieri'));
  console.log('voce «oggi sono felice» (tag):', await send('oggi sono felice'), '|', await page.evaluate(() => [...document.querySelectorAll('#log .n.k')].pop().textContent));
  console.log('voce «ho bevuto una bottiglietta» (tag):', await send("ho bevuto una bottiglietta d'acqua"), '|', await page.evaluate(() => [...document.querySelectorAll('#log .n.k')].pop().textContent));
  const sys = await page.evaluate(() => window.__sys);
  console.log('prompt: umore', /UMORE DI OGGI .*🙂 felice/.test(sys), '| acqua', /Acqua bevuta oggi: 5 bicchieri/.test(sys), '| formato', /\[UMORE\] Quando/.test(sys) && /\[ACQUA\] Quando/.test(sys), '| previsioni', (sys.match(/; poi [^\n]*/) || [''])[0].slice(0, 120));
  console.log('voce «routine del mattino»:', await send('routine del mattino'), '| al cervello', await page.evaluate(() => window.__last.split('\n').slice(0, 9).join(' ¦ ').slice(0, 400)));
  console.log('voce «routine della sera»:', await send('routine della sera'), '| al cervello', await page.evaluate(() => window.__last.split('\n').slice(1, 6).join(' ¦ ').slice(0, 300)));
  console.log('voce «buonanotte»:', await send('buonanotte'));
  await page.waitForTimeout(2500);
  console.log('  orologio da comodino:', await page.isVisible('#nightBox'));
  await page.evaluate(() => nightOff());
  console.log('voce «respiriamo»:', await send('respiriamo')); await page.waitForTimeout(2200); console.log('  cerchio:', await page.isVisible('#brBox')); await page.click('#brX');
  console.log('voce «apri la lavagna»:', await send('apri la lavagna')); await page.waitForTimeout(800); console.log('  aperta:', await page.evaluate(() => document.getElementById('settings').open && document.getElementById('mTitle').textContent));
  await closeSet();
  console.log('«buongiorno» di pomeriggio non fa la routine:', await page.evaluate(() => { const H = Date.prototype.getHours; Date.prototype.getHours = () => 15; const r = plusCmd3([{ text: 'buongiorno' }]); Date.prototype.getHours = H; return r === null; }));

  // spegnimento «vecchia TV» e accensione «cinema» veloce
  await page.click('#pwrBtn'); await page.waitForTimeout(300);
  console.log('spegnimento tv:', await page.evaluate(() => document.body.classList.contains('off-tv')), await page.evaluate(() => getComputedStyle(document.querySelector('#stage .wrap')).animationName));
  await page.waitForFunction(() => document.body.dataset.boot === 'standby', null, { timeout: 10000 }); await page.waitForTimeout(300);
  console.log('  in standby, classe tolta:', !(await page.evaluate(() => document.body.className.includes('off-'))));
  console.log('  frase del giorno sulla schermata di avvio:', await page.evaluate(() => document.querySelector('#bCard .bq')?.textContent.slice(0, 60)));
  const t0 = Date.now(); await page.click('#bootBtn');
  await page.waitForFunction(() => /Sensori: calibrati/.test(document.getElementById('bootLog').textContent), null, { timeout: 10000 });
  console.log('  accensione cinema:', await page.evaluate(() => document.getElementById('bootLog').innerText.replace(/\n/g, ' · ')));
  await page.waitForFunction(() => document.body.dataset.boot === 'on', null, { timeout: 20000 });
  console.log('  accesa in', ((Date.now() - t0) / 1000).toFixed(1), 's (veloce)');
  await page.waitForTimeout(2500);
  for (const os of ['imp', 'fade']) {
    await setOpt('avvio', 'offStyle', os); await setOpt('avvio', 'bootStyle', 'diretto');
    await page.click('#pwrBtn'); await page.waitForTimeout(500);
    const an = await page.evaluate(() => getComputedStyle(document.querySelector('#stage .wrap')).animationName);
    await page.waitForFunction(() => document.body.dataset.boot === 'standby', null, { timeout: 10000 });
    const t1 = Date.now(); await page.click('#bootBtn'); await page.waitForFunction(() => document.body.dataset.boot === 'on', null, { timeout: 20000 });
    console.log('spegnimento', os, '→', an, '| accensione diretta in', ((Date.now() - t1) / 1000).toFixed(1), 's, elenco', await page.evaluate(() => document.getElementById('bootLog').children.length), 'righe');
    await page.waitForTimeout(2500);
  }

  // promemoria acqua e pausa occhi
  await page.evaluate(() => { localStorage.setItem('jarvis.eyeMs', String(20 * 60e3 - 3000)); const w = JSON.parse(localStorage.getItem('jarvis.water')); w.rem = w.last = Date.now() - 2 * 3600e3; localStorage.setItem('jarvis.water', JSON.stringify(w)); const s = JSON.parse(localStorage.getItem('jarvis.settings')); s.waterH = 1; s.offStyle = 'classico'; s.bootStyle = 'classico'; s.bootSpeed = 'veloce'; localStorage.setItem('jarvis.settings', JSON.stringify(s)); });
  await page.reload(); await page.waitForTimeout(1000);
  await page.click('#bootBtn'); await page.waitForFunction(() => document.body.dataset.boot === 'on', null, { timeout: 20000 }); await page.waitForTimeout(5000);
  const h = new Date().getHours();
  console.log('promemoria acqua (ora', h + '):', await page.evaluate(() => [...document.querySelectorAll('#log .m.j')].map(m => m.innerText).filter(t => /acqua|water/i.test(t)).length), h >= 8 && h < 21 ? '(atteso 1)' : '(fuori orario: atteso 0)');
  console.log('pausa occhi:', await page.isVisible('#eyBox'), await page.textContent('#eyN'));
  await page.screenshot({ path: SP + 'g3_occhi.png' });
  await page.click('#eyX'); console.log('  chiusa:', !(await page.isVisible('#eyBox')));
  console.log('errori:', errs.length ? errs : 'nessuno');
  await browser.close();
})();
