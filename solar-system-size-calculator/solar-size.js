/* EngineerAlerts Tools — Solar System Size Calculator (Pakistan)
   Built 2026-11-28 with Claude (design + first code pass), reviewed and
   corrected by Muse: controller amps from the installed array, lithium
   bank wording, motor-surge note. Vanilla JS, no libraries. */
(function () {
  'use strict';
  var root = document.getElementById('ea-solar');
  if (!root) return;

  var PRESETS = [
    ['Ceiling Fan', 75], ['DC Ceiling Fan', 50], ['LED Bulb', 12], ['LED Tube Light', 18],
    ['Refrigerator', 150], ['Inverter Refrigerator', 120], ['1 Ton Inverter AC', 1100],
    ['1.5 Ton Inverter AC', 1600], ['2 Ton Inverter AC', 2200], ['Water Pump 0.5 HP', 375],
    ['Water Pump 1 HP', 750], ['LED TV', 80], ['Washing Machine', 500], ['Iron', 1000],
    ['Microwave', 1200], ['Air Cooler', 200], ['Laptop', 65], ['WiFi Router', 10],
    ['CCTV System', 40], ['Custom (type watts)', 0]
  ];
  var CUSTOM = PRESETS.length - 1;
  var INV = [1200, 1600, 2200, 2500, 3200, 3500, 4000, 5000, 5500, 6000, 8000, 10000, 12000];
  var HOMES = {
    small: [['Ceiling Fan', 2, 10], ['LED Bulb', 4, 6], ['Refrigerator', 1, 8], ['WiFi Router', 1, 24]],
    medium: [['Ceiling Fan', 3, 10], ['LED Bulb', 6, 6], ['Refrigerator', 1, 8], ['1.5 Ton Inverter AC', 1, 6],
             ['Water Pump 0.5 HP', 1, 1], ['LED TV', 1, 4], ['WiFi Router', 1, 24]],
    large: [['Ceiling Fan', 5, 10], ['LED Bulb', 10, 6], ['LED Tube Light', 4, 5], ['Refrigerator', 1, 8],
            ['1.5 Ton Inverter AC', 2, 8], ['Water Pump 1 HP', 1, 1], ['LED TV', 2, 5],
            ['Washing Machine', 1, 1], ['Iron', 1, 0.5], ['Microwave', 1, 0.5], ['WiFi Router', 1, 24],
            ['CCTV System', 1, 24], ['Laptop', 2, 6]]
  };
  var DERATE = 0.75, state = { fwd: null, rev: null }, uid = 0, timers = {};

  function $(s) { return root.querySelector(s); }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function n(x, d) {
    d = d == null ? 2 : d;
    var s = (+x).toFixed(d);
    if (s.indexOf('.') > -1) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s;
  }
  function cl(x) { return Math.ceil(+x.toFixed(6)); }
  function val(sel, def, min, max) {
    var v = parseFloat($(sel).value);
    if (isNaN(v)) v = def;
    if (min != null && v < min) v = min;
    if (max != null && v > max) v = max;
    return v;
  }
  function presetIndex(name) {
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i][0] === name) return i;
    return CUSTOM;
  }

  /* ---------- appliance rows ---------- */
  function field(cls, text, input) {
    var d = el('div', 'ea-f ' + cls), l = el('label', null, text);
    l.htmlFor = input.id;
    d.appendChild(l); d.appendChild(input);
    return d;
  }
  function numInput(id, cls, v, min, step, mode) {
    var i = el('input', cls);
    i.id = id; i.type = 'number'; i.min = min; i.step = step; i.value = v;
    i.setAttribute('inputmode', mode);
    return i;
  }
  function addRow(pi, qty, hrs) {
    var id = 'ea-r' + (++uid), row = el('div', 'ea-row');
    row.setAttribute('role', 'group');
    var sel = el('select', 'ea-psel');
    sel.id = id + 'p';
    PRESETS.forEach(function (p, i) { var o = el('option', null, p[0]); o.value = i; sel.appendChild(o); });
    sel.value = pi;
    var q = numInput(id + 'q', 'ea-q', qty, 0, 1, 'numeric');
    var w = numInput(id + 'w', 'ea-w', PRESETS[pi][1], 0, 'any', 'decimal');
    var h = numInput(id + 'h', 'ea-h', hrs, 0, 'any', 'decimal');
    h.max = 24;
    row.appendChild(field('', 'Appliance', sel));
    row.appendChild(field('', 'Quantity', q));
    row.appendChild(field('', 'Watts each', w));
    row.appendChild(field('', 'Hours/day', h));
    var foot = el('div', 'ea-rowfoot'), out = el('output', null, '0 Wh/day');
    var rm = el('button', 'ea-rm', 'Remove');
    rm.type = 'button'; rm.setAttribute('data-act', 'rm');
    foot.appendChild(out); foot.appendChild(rm);
    row.appendChild(foot);
    $('#ea-rows').appendChild(row);
    renumber();
  }
  function renumber() {
    var rows = root.querySelectorAll('.ea-row');
    for (var i = 0; i < rows.length; i++) {
      rows[i].setAttribute('aria-label', 'Appliance ' + (i + 1));
      rows[i].querySelector('.ea-rm').setAttribute('aria-label', 'Remove appliance ' + (i + 1));
    }
  }
  function loadHome(key) {
    $('#ea-rows').textContent = '';
    HOMES[key].forEach(function (r) { addRow(presetIndex(r[0]), r[1], r[2]); });
  }

  /* ---------- forward calculation ---------- */
  function forward() {
    var rows = root.querySelectorAll('.ea-row'), items = [], E = 0, peak = 0, i;
    for (i = 0; i < rows.length; i++) {
      var r = rows[i];
      var q = Math.max(0, parseFloat(r.querySelector('.ea-q').value) || 0);
      var w = Math.max(0, parseFloat(r.querySelector('.ea-w').value) || 0);
      var h = Math.min(24, Math.max(0, parseFloat(r.querySelector('.ea-h').value) || 0));
      var pi = +r.querySelector('select').value;
      r.querySelector('output').textContent = n(q * w * h, 0) + ' Wh/day';
      if (q > 0 && w > 0) {
        items.push({ nm: pi === CUSTOM ? 'Custom appliance' : PRESETS[pi][0], q: q, w: w, h: h, wh: q * w * h });
        E += q * w * h; peak += q * w;
      }
    }
    $('#ea-tot-w').textContent = n(peak, 0) + ' W';
    $('#ea-tot-wh').textContent = n(E, 0) + ' Wh/day';
    if (!(E > 0)) return { empty: 'Add at least one appliance with quantity, watts and hours per day to see results.' };

    var psh = val('#ea-psh', 5, 3, 7.5), pw = +$('#ea-panel').value, V = +$('#ea-volt').value,
        dod = +$('#ea-batt').value, bah = +$('#ea-batah').value,
        hrs = val('#ea-hours', 4, 0, 48), bp = val('#ea-bpct', 60, 0, 100);
    var pv = E / (psh * DERATE), panels = cl(pv / pw), arr = panels * pw;
    var want = peak * 1.25, inv = null;
    for (i = 0; i < INV.length; i++) if (INV[i] >= want) { inv = INV[i]; break; }
    var invUse = inv || want, kva = invUse / 0.8 / 1000;
    var bLoad = peak * bp / 100, bwh = bLoad * hrs, den = V * dod * 0.9, ah = bwh / den;
    var ser = V / 12, par = ah > 0 ? cl(ah / bah) : 0, tot = ser * par, bank = par * bah;
    var amps = arr / V * 1.25, gen = arr * psh * DERATE / 1000, mon = gen * 30;
    var battName = dod === 0.5 ? 'Lead-Acid Tubular' : 'Lithium';

    var cfg;
    if (par <= 0) {
      cfg = 'No battery needed (backup hours or backup load is 0)';
    } else if (dod === 0.8) {
      cfg = 'Lithium bank of about ' + bank + ' Ah at ' + V + ' V (equal to ' + tot + ' x 12 V ' + bah +
            ' Ah units in ' + ser + ' series x ' + par + ' parallel, or one equivalent ' + V + ' V lithium pack)';
    } else {
      cfg = tot + ' x 12 V ' + bah + ' Ah (' + ser + ' in series x ' + par + ' parallel string' + (par > 1 ? 's' : '') +
            ' = ' + V + ' V, ' + bank + ' Ah bank)';
    }

    var figs = [
      ['Daily energy use', n(E / 1000, 2) + ' kWh/day'],
      ['PV array recommended', n(pv / 1000, 2) + ' kW (' + n(pv, 0) + ' W)'],
      ['Solar panels', panels + ' x ' + pw + ' W (array ' + n(arr, 0) + ' W)'],
      ['Inverter', inv ? n(inv / 1000, 1) + ' kW / ' + n(kva, 2) + ' kVA'
                       : 'Above 12000 W: use a larger or multiple inverters (about ' + n(kva, 2) + ' kVA)'],
      ['Battery bank required', par > 0 ? n(ah, 1) + ' Ah at ' + V + ' V (' + battName + ')' : 'None'],
      ['Battery configuration', cfg],
      ['MPPT charge controller', n(amps, 1) + ' A minimum (choose next standard size up)'],
      ['Estimated generation', n(gen, 2) + ' kWh/day, ' + n(mon, 1) + ' kWh/month']
    ];
    var warns = [];
    if (!inv) warns.push('Recommended inverter exceeds 12000 W. Consider splitting loads or using multiple inverters.');
    if (V === 12 && invUse > 1600) warns.push('Rule of thumb: a 12 V system is best kept to about 1600 W of inverter. Consider 24 V or 48 V.');
    if (V === 24 && invUse > 3500) warns.push('Rule of thumb: above about 3500 W of inverter, 48 V is usually the better choice.');
    var hasMotor = items.some(function (it) {
      return /AC|Pump|Refrigerator|Washing/.test(it.nm);
    });
    if (hasMotor) warns.push('Motors (AC, pump, fridge, washing machine) draw 3-6x their rated watts for a moment at startup. Hybrid inverters normally cover this with their short surge rating (about 2x), but if a pump and an AC can start at the same moment, choose the next inverter size up.');

    var work = [], l = [];
    items.forEach(function (it) {
      l.push(it.nm + ': ' + n(it.q) + ' x ' + n(it.w) + ' W x ' + n(it.h) + ' h = ' + n(it.wh) + ' Wh');
    });
    l.push('E = sum(qty x W x hrs) = ' + items.map(function (it) { return n(it.wh); }).join(' + ') +
           ' = ' + n(E) + ' Wh/day = ' + n(E / 1000, 3) + ' kWh/day');
    work.push({ t: '1. Daily energy (E)', l: l });
    work.push({ t: '2. Sun hours and derate', l: [
      'Peak sun hours (PSH) = ' + n(psh, 1) + ' h/day',
      'Derate factor = 0.75 (covers heat, dust, wiring and conversion losses)'] });
    work.push({ t: '3. PV size', l: [
      'PV size = E / (PSH x 0.75)',
      '= ' + n(E) + ' / (' + n(psh, 1) + ' x 0.75)',
      '= ' + n(E) + ' / ' + n(psh * DERATE, 3) + ' = ' + n(pv) + ' W'] });
    work.push({ t: '4. Number of panels', l: [
      'Panels = ceil(PV size / panel W)',
      '= ceil(' + n(pv) + ' / ' + pw + ') = ceil(' + n(pv / pw, 3) + ') = ' + panels,
      'Installed array = ' + panels + ' x ' + pw + ' = ' + n(arr, 0) + ' W'] });
    work.push({ t: '5. Inverter', l: [
      'Peak load = sum(qty x W) = ' + items.map(function (it) { return n(it.q * it.w); }).join(' + ') + ' = ' + n(peak) + ' W',
      'Recommended = peak x 1.25 = ' + n(peak) + ' x 1.25 = ' + n(want) + ' W',
      inv ? 'Next common size at or above ' + n(want) + ' W = ' + inv + ' W'
          : 'No common size up to 12000 W is large enough (needs ' + n(want, 0) + ' W)',
      'kVA = W / 0.8 / 1000 = ' + n(invUse, 0) + ' / 0.8 / 1000 = ' + n(kva) + ' kVA'] });
    work.push({ t: '6. Battery bank', l: [
      'Load during backup = peak x ' + n(bp, 0) + '% = ' + n(peak) + ' x ' + n(bp / 100, 2) + ' = ' + n(bLoad) + ' W',
      'Backup energy = ' + n(bLoad) + ' W x ' + n(hrs) + ' h = ' + n(bwh) + ' Wh',
      'Required Ah = backup Wh / (V x DoD x 0.9)',
      '= ' + n(bwh) + ' / (' + V + ' x ' + n(dod, 2) + ' x 0.9) = ' + n(bwh) + ' / ' + n(den, 3) + ' = ' + n(ah) + ' Ah at ' + V + ' V',
      'Series per string = V / 12 = ' + V + ' / 12 = ' + ser,
      'Parallel strings = ceil(Ah / battery Ah) = ceil(' + n(ah) + ' / ' + bah + ') = ' + par,
      'Total batteries = ' + ser + ' x ' + par + ' = ' + tot] });
    work.push({ t: '7. MPPT charge controller', l: [
      'Amps = installed array W / V x 1.25 = ' + n(arr, 0) + ' / ' + V + ' x 1.25 = ' + n(amps) + ' A'] });
    work.push({ t: '8. Estimated generation from the chosen panels', l: [
      'Daily = array W x PSH x 0.75 / 1000 = ' + n(arr, 0) + ' x ' + n(psh, 1) + ' x 0.75 / 1000 = ' + n(gen, 3) + ' kWh/day',
      'Monthly = daily x 30 = ' + n(gen, 3) + ' x 30 = ' + n(mon, 2) + ' kWh/month'] });

    return { title: 'Solar System Size Estimate (Pakistan)', figs: figs, warns: warns, work: work };
  }

  /* ---------- reverse calculation ---------- */
  function reverse() {
    var psh = val('#ea-rpsh', 5, 3, 7.5), pw = +$('#ea-rpanel').value, cnt = val('#ea-rcount', 0, 0, 100000),
        kw = val('#ea-rkw', 0, 0, 100000), ah = val('#ea-rah', 0, 0, 1000000), V = +$('#ea-rvolt').value,
        dod = +$('#ea-rbatt').value, load = val('#ea-rload', 0, 0, 1000000);
    var arr = kw > 0 ? kw * 1000 : cnt * pw;
    if (!(arr > 0)) return { empty: 'Enter a panel count (or a system size in kW) to see results.' };

    var genWh = arr * psh * DERATE, usable = ah * V * dod * 0.9, AC = 1600;
    var pvOut = arr * DERATE, acOk = pvOut >= AC, short = AC - pvOut;
    var battAc = usable / AC, solAc = genWh / AC;
    var figs = [
      ['Solar array', n(arr, 0) + ' W (' + n(arr / 1000, 2) + ' kW)'],
      ['Daily generation', n(genWh / 1000, 2) + ' kWh/day (with 0.75 derate)'],
      ['Usable battery energy', n(usable, 0) + ' Wh (' + n(usable / 1000, 2) + ' kWh)']
    ];
    var work = [], l;
    work.push({ t: '1. Array size', l: [kw > 0
      ? 'Array = system kW x 1000 = ' + n(kw, 2) + ' x 1000 = ' + n(arr, 0) + ' W'
      : 'Array = panels x panel W = ' + n(cnt, 0) + ' x ' + pw + ' = ' + n(arr, 0) + ' W'] });
    work.push({ t: '2. Daily generation', l: [
      'Daily energy = array W x PSH x 0.75 = ' + n(arr, 0) + ' x ' + n(psh, 1) + ' x 0.75 = ' + n(genWh) + ' Wh',
      '= ' + n(genWh / 1000, 3) + ' kWh/day'] });
    work.push({ t: '3. Usable battery energy', l: [
      'Usable = Ah x V x DoD x 0.9 = ' + n(ah, 0) + ' x ' + V + ' x ' + n(dod, 2) + ' x 0.9 = ' + n(usable) + ' Wh'] });
    if (load > 0) {
      var bh = usable / load, sh = genWh / load;
      figs.push(['Battery-only run time for ' + n(load, 0) + ' W', n(bh, 2) + ' hours']);
      figs.push(['Solar energy covers that load for', n(sh, 2) + ' hours/day' + (sh > 24 ? ' (enough to run it 24 h/day)' : '')]);
      work.push({ t: '4. Run time for your load (' + n(load, 0) + ' W)', l: [
        'Battery-only hours = usable Wh / load W = ' + n(usable) + ' / ' + n(load, 0) + ' = ' + n(bh, 2) + ' h',
        'Solar hours/day = daily Wh / load W = ' + n(genWh) + ' / ' + n(load, 0) + ' = ' + n(sh, 2) + ' h' +
        (sh > 24 ? ' (more than 24 h, so solar energy can cover this load all day)' : '')] });
    }
    figs.push(['Can it run a 1.5-ton inverter AC (1600 W)?', acOk
      ? 'YES: array gives ' + n(pvOut) + ' W after derate, AC needs ' + AC + ' W'
      : 'NO: array gives only ' + n(pvOut) + ' W after derate, AC needs ' + AC + ' W']);
    l = ['AC load = ' + AC + ' W (1.5-ton inverter AC)',
         'Array output after derate = ' + n(arr, 0) + ' x 0.75 = ' + n(pvOut) + ' W',
         acOk ? n(pvOut) + ' W >= ' + AC + ' W, so YES: the array alone can power the AC in full sun'
              : n(pvOut) + ' W < ' + AC + ' W, so NO: shortfall = ' + AC + ' - ' + n(pvOut) + ' = ' + n(short) + ' W, taken from the battery',
         'Battery-only AC hours = ' + n(usable) + ' / ' + AC + ' = ' + n(battAc, 2) + ' h',
         'Daily solar energy for AC = ' + n(genWh) + ' / ' + AC + ' = ' + n(solAc, 2) + ' h/day'];
    if (!acOk && usable > 0) l.push('Battery covering the shortfall in full sun = ' + n(usable) + ' / ' + n(short) + ' = ' + n(usable / short, 2) + ' h');
    l.push('Assumes the inverter is rated 1600 W or more.');
    work.push({ t: (load > 0 ? '5' : '4') + '. 1.5-ton AC check', l: l });
    return { title: 'What My Solar System Can Run (Pakistan)', figs: figs, warns: [], work: work };
  }

  /* ---------- rendering ---------- */
  function render(mode, res) {
    var out = $('#ea-out-' + mode), act = $('#ea-act-' + mode);
    out.textContent = '';
    state[mode] = res.empty ? null : res;
    act.hidden = !!res.empty;
    if (res.empty) { out.appendChild(el('p', 'ea-msg', res.empty)); return; }
    var dl = el('dl', 'ea-figs');
    res.figs.forEach(function (f) {
      var d = el('div', 'ea-fig');
      d.appendChild(el('dt', null, f[0])); d.appendChild(el('dd', null, f[1]));
      dl.appendChild(d);
    });
    out.appendChild(dl);
    res.warns.forEach(function (w) { out.appendChild(el('p', 'ea-warn', w)); });
    out.appendChild(el('h4', null, 'Step-by-step working'));
    res.work.forEach(function (s) {
      var b = el('div', 'ea-step');
      b.appendChild(el('h5', null, s.t));
      s.l.forEach(function (t) { b.appendChild(el('p', null, t)); });
      out.appendChild(b);
    });
  }
  function update() { render('fwd', forward()); render('rev', reverse()); }

  function toText(r, withWork) {
    var t = [r.title, ''];
    r.figs.forEach(function (f) { t.push(f[0] + ': ' + f[1]); });
    r.warns.forEach(function (w) { t.push('Note: ' + w); });
    if (withWork) {
      t.push('', 'STEP-BY-STEP WORKING');
      r.work.forEach(function (s) { t.push('', s.t); s.l.forEach(function (x) { t.push('  ' + x); }); });
    }
    t.push('', 'Estimate only. Confirm sizing with a qualified solar installer.');
    return t.join('\n');
  }
  function status(mode, msg) {
    var s = $('#ea-st-' + mode);
    s.textContent = msg;
    clearTimeout(timers[mode]);
    timers[mode] = setTimeout(function () { s.textContent = ''; }, 4000);
  }
  function fallbackCopy(t, done) {
    var ta = el('textarea'), ok = false;
    ta.value = t; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    done(ok);
  }
  function copyText(t, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { done(true); }, function () { fallbackCopy(t, done); });
    } else fallbackCopy(t, done);
  }

  /* ---------- events ---------- */
  var PSH = [['#ea-city', '#ea-psh', '#ea-psh-r'], ['#ea-rcity', '#ea-rpsh', '#ea-rpsh-r']];
  function onField(e) {
    var t = e.target, i, g;
    if (t.name === 'ea-mode') {
      $('#ea-p-fwd').hidden = t.value !== 'fwd';
      $('#ea-p-rev').hidden = t.value !== 'rev';
      return;
    }
    if (t.id === 'ea-quick') {
      if (t.value && HOMES[t.value]) loadHome(t.value);
      t.value = '';
    } else if (t.classList.contains('ea-psel')) {
      var p = PRESETS[+t.value];
      if (+t.value !== CUSTOM) t.closest('.ea-row').querySelector('.ea-w').value = p[1];
    } else if (t.classList.contains('ea-w')) {
      var sel = t.closest('.ea-row').querySelector('select');
      if (+sel.value !== CUSTOM && parseFloat(t.value) !== PRESETS[+sel.value][1]) sel.value = CUSTOM;
    }
    for (i = 0; i < PSH.length; i++) {
      g = PSH[i];
      if ('#' + t.id === g[0]) {
        if (t.value) { $(g[1]).value = t.value; $(g[2]).value = t.value; }
      } else if ('#' + t.id === g[1]) {
        $(g[2]).value = t.value; $(g[0]).value = '';
      } else if ('#' + t.id === g[2]) {
        $(g[1]).value = t.value; $(g[0]).value = '';
      }
    }
    update();
  }
  root.addEventListener('input', onField);
  root.addEventListener('change', onField);
  root.addEventListener('submit', function (e) { e.preventDefault(); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!b) return;
    var act = b.getAttribute('data-act'), panel = b.closest('[data-mode]');
    var mode = panel ? panel.getAttribute('data-mode') : 'fwd';
    if (act === 'add') { addRow(presetIndex('Ceiling Fan'), 1, 8); update(); }
    else if (act === 'rm') { b.closest('.ea-row').remove(); renumber(); update(); }
    else if (act === 'calc') {
      update();
      var h = $('#ea-res-' + mode + ' h3');
      h.focus();
      if (h.scrollIntoView) h.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (act === 'copy') {
      if (!state[mode]) return;
      copyText(toText(state[mode], true), function (ok) { status(mode, ok ? 'Result copied to clipboard.' : 'Copy failed. Please select the text manually.'); });
    } else if (act === 'wa') {
      if (!state[mode]) return;
      window.open('https://wa.me/?text=' + encodeURIComponent(toText(state[mode], false)), '_blank', 'noopener');
    } else if (act === 'print') {
      window.print();
    }
  });

  loadHome('small');
  update();
})();
