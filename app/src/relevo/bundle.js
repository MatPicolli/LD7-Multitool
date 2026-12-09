/* @ds-bundle: {"format":4,"namespace":"Relevo","components":[{"name":"Button"},{"name":"IconButton"},{"name":"KeyTile"},{"name":"RoundAction"},{"name":"TextField"},{"name":"SearchField"},{"name":"Select"},{"name":"Checkbox"},{"name":"RadioGroup"},{"name":"Toggle"},{"name":"Stepper"},{"name":"Slider"},{"name":"Dial"},{"name":"Tabs"},{"name":"BottomNav"},{"name":"Card"},{"name":"ListCard"},{"name":"StatCard"},{"name":"ProgressBar"},{"name":"Badge"},{"name":"Alert"},{"name":"Avatar"},{"name":"Icon"}]} */
(function () {
  var R = window.React;
  var h = R.createElement;
  var useState = R.useState, useRef = R.useRef;

  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }
  function omit(p, keys) { var o = {}; for (var k in p) { if (keys.indexOf(k) < 0) o[k] = p[k]; } return o; }
  function def(v, d) { return v === undefined || v === null ? d : v; }
  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
  function useControlled(value, initial) {
    var s = useState(initial), inner = s[0], set = s[1];
    return [value !== undefined ? value : inner, set, value !== undefined];
  }

  var ICONS = {"play":[{"f":1,"d":"M8 5.5v13l10.5-6.5z"}],"pause":[{"d":"M8.5 5v14M15.5 5v14"}],"stop":[{"f":1,"d":"M8 6h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"}],"back":[{"f":1,"d":"M16.5 5.5v13L6 12z"}],"rewind":[{"f":1,"d":"M11.5 6v12L3.5 12zM20.5 6v12l-8-6z"}],"forward":[{"f":1,"d":"M3.5 6v12l8-6zM12.5 6v12l8-6z"}],"download":[{"d":"M12 4v11M7 10l5 5 5-5M4 20h16"}],"upload":[{"d":"M12 15V4M7 9l5-5 5 5M4 20h16"}],"chevron-right":[{"d":"M9 6l6 6-6 6"}],"chevron-down":[{"d":"M6 9l6 6 6-6"}],"chevron-up":[{"d":"M6 15l6-6 6 6"}],"chevrons-right":[{"d":"M5.5 7l5 5-5 5M12.5 7l5 5-5 5"}],"pin":[{"f":1,"d":"M12 2.5a7 7 0 0 0-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 0 0-7-7zm0 9.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"}],"star":[{"f":1,"d":"M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"}],"lock":[{"d":"M7.5 11V8a4.5 4.5 0 0 1 9 0v3"},{"f":1,"d":"M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z"}],"power":[{"d":"M12 3v8M7.5 6.3a7 7 0 1 0 9 0"}],"music":[{"f":1,"d":"M9 17.5a3 3 0 1 1-2-2.83V5l11-2v12.5a3 3 0 1 1-2-2.83V6.4L9 7.8z"}],"moon":[{"f":1,"d":"M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"}],"dot":[{"f":1,"d":"M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"}],"search":[{"d":"M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM20 20l-4-4"}],"plus":[{"d":"M12 5v14M5 12h14"}],"minus":[{"d":"M5 12h14"}],"check":[{"d":"M5 12.5l4.5 4.5L19 7.5"}],"x":[{"d":"M6 6l12 12M18 6L6 18"}],"info":[{"d":"M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 11v5M12 7.5v.5"}],"alert":[{"d":"M12 4L2.8 19.5h18.4zM12 10v4M12 16.8v.2"}],"home":[{"d":"M4 10.5L12 4l8 6.5V20h-5v-6h-6v6H4z"}],"user":[{"d":"M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4.5 20a7.5 7.5 0 0 1 15 0"}],"bell":[{"d":"M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"}],"heart":[{"f":1,"d":"M12 20.5s-8-4.8-8-10.6A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 8 2.6c0 5.8-8 10.6-8 10.6z"}],"settings":[{"d":"M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4"}]};

  function Icon(p) {
    var parts = ICONS[p.name];
    if (!parts) return null;
    var size = def(p.size, '1em');
    return h('svg', {
      className: cx('rv-icon', p.className), width: size, height: size, viewBox: '0 0 24 24', focusable: 'false',
      role: p.label ? 'img' : undefined, 'aria-label': p.label, 'aria-hidden': p.label ? undefined : true
    }, parts.map(function (pt, i) {
      return pt.f
        ? h('path', { key: i, d: pt.d, fill: 'currentColor', fillRule: 'evenodd' })
        : h('path', { key: i, d: pt.d, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' });
    }));
  }

  function Button(p) {
    var variant = def(p.variant, 'primary'), size = def(p.size, 'md');
    var rest = omit(p, ['variant', 'size', 'icon', 'iconPosition', 'className', 'children', 'type']);
    var icon = p.icon ? h(Icon, { name: p.icon, className: 'rv-btn-icon' }) : null;
    var start = p.iconPosition === 'start';
    return h('button', Object.assign({ type: def(p.type, 'button') }, rest, {
      className: cx('rv-btn', 'rv-btn-' + variant, 'rv-btn-' + size, icon && 'rv-btn-has-icon', p.className)
    }), start ? icon : null, h('span', { className: 'rv-btn-label' }, p.children), start ? null : icon);
  }

  function IconButton(p) {
    var rest = omit(p, ['icon', 'label', 'active', 'size', 'className']);
    return h('button', Object.assign({ type: 'button' }, rest, {
      className: cx('rv-iconbtn', p.size === 'sm' && 'rv-iconbtn-sm', p.active && 'is-active', p.className),
      'aria-label': p.label,
      'aria-pressed': p.active === undefined ? undefined : !!p.active
    }), h(Icon, { name: p.icon }));
  }

  function KeyTile(p) {
    var variant = def(p.variant, 'filled');
    var rest = omit(p, ['label', 'sub', 'variant', 'className']);
    return h('button', Object.assign({ type: 'button' }, rest, { className: cx('rv-key', 'rv-key-' + variant, p.className) }),
      h('span', { className: 'rv-key-face' },
        h('span', { className: 'rv-key-label' }, p.label),
        p.sub ? h('span', { className: 'rv-key-sub', 'aria-hidden': true }, p.sub) : null));
  }

  function RoundAction(p) {
    var tone = def(p.tone, 'accent');
    var rest = omit(p, ['icon', 'label', 'ring', 'tone', 'className']);
    return h('button', Object.assign({ type: 'button' }, rest, {
      className: cx('rv-round', p.ring && 'rv-round-ring', 'rv-round-' + tone, p.className)
    }), h('span', { className: 'rv-round-face' },
      h(Icon, { name: p.icon, className: 'rv-round-icon' }),
      p.label ? h('span', { className: 'rv-round-label' }, p.label) : null));
  }

  function TextField(p) {
    var variant = def(p.variant, 'outline');
    var rest = omit(p, ['prefix', 'variant', 'className', 'style']);
    return h('label', { className: cx('rv-field', 'rv-field-' + variant, p.className), style: p.style },
      p.prefix ? h('span', { className: 'rv-field-prefix' }, p.prefix) : null,
      h('input', Object.assign({ type: 'text' }, rest)));
  }

  function SearchField(p) {
    var ph = def(p.placeholder, 'Search');
    var rest = omit(p, ['className', 'style', 'placeholder']);
    return h('label', { className: cx('rv-search', p.className), style: p.style },
      h(Icon, { name: 'search', className: 'rv-search-icon' }),
      h('input', Object.assign({ type: 'search', placeholder: ph, 'aria-label': ph }, rest)));
  }

  function Select(p) {
    var options = p.options || [];
    var o = useState(!!p.defaultOpen), open = o[0], setOpen = o[1];
    var c = useControlled(p.value, def(p.defaultValue, null)), value = c[0], setInner = c[1], controlled = c[2];
    var listRef = useRef(null);
    var placeholder = def(p.placeholder, 'Select');
    var current = options.filter(function (x) { return x.value === value; })[0];
    var label = current ? current.label : placeholder;
    function choose(v) { if (!controlled) setInner(v); if (p.onChange) p.onChange(v); setOpen(false); }
    function onKey(e) {
      var items = listRef.current ? listRef.current.querySelectorAll('[role=option]') : [];
      var i = Array.prototype.indexOf.call(items, document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) items[Math.min(i + 1, items.length - 1)].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) items[Math.max(i - 1, 0)].focus(); }
      else if (e.key === 'Escape') { setOpen(false); }
    }
    var head = function (cls, ic) {
      return h('button', { type: 'button', className: cls, 'aria-haspopup': 'listbox', 'aria-expanded': open, onClick: function () { setOpen(!open); } },
        h('span', null, label), h(Icon, { name: ic }));
    };
    return h('div', { className: cx('rv-select', open && 'is-open', p.className), style: p.style, onKeyDown: open ? onKey : undefined },
      open
        ? h('div', { className: 'rv-select-panel' },
          head('rv-select-head', 'chevron-up'),
          h('div', { role: 'listbox', ref: listRef, className: 'rv-select-list', 'aria-label': def(p['aria-label'], placeholder) },
            options.map(function (x) {
              return h('button', { type: 'button', role: 'option', key: x.value, 'aria-selected': x.value === value, className: 'rv-select-option', onClick: function () { choose(x.value); } }, x.label);
            })))
        : head('rv-select-trigger', 'chevron-down'));
  }

  function Toggle(p) {
    var c = useControlled(p.checked, !!p.defaultChecked), on = c[0], setInner = c[1], controlled = c[2];
    var rest = omit(p, ['checked', 'defaultChecked', 'onChange', 'label', 'className']);
    return h('button', Object.assign({ type: 'button' }, rest, {
      role: 'switch', 'aria-checked': !!on, 'aria-label': p.label,
      className: cx('rv-toggle', p.className),
      onClick: function () { var n = !on; if (!controlled) setInner(n); if (p.onChange) p.onChange(n); }
    }), h('span', { className: 'rv-toggle-track' }, h('span', { className: 'rv-toggle-knob' })));
  }

  function Slider(p) {
    var min = def(p.min, 0), max = def(p.max, 100), step = def(p.step, 1);
    var c = useControlled(p.value, def(p.defaultValue, (min + max) / 2)), v = c[0], setInner = c[1], controlled = c[2];
    var track = useRef(null), drag = useRef(false);
    function set(n) {
      n = clamp(Math.round((n - min) / step) * step + min, min, max);
      if (!controlled) setInner(n);
      if (p.onChange) p.onChange(n);
    }
    function fromEvent(e) { var r = track.current.getBoundingClientRect(); set(min + (r.bottom - e.clientY) / r.height * (max - min)); }
    function onKey(e) {
      var k = e.key, big = step * 10;
      if (k === 'ArrowUp' || k === 'ArrowRight') set(v + step);
      else if (k === 'ArrowDown' || k === 'ArrowLeft') set(v - step);
      else if (k === 'PageUp') set(v + big);
      else if (k === 'PageDown') set(v - big);
      else if (k === 'Home') set(min);
      else if (k === 'End') set(max);
      else return;
      e.preventDefault();
    }
    var pct = (v - min) / (max - min) * 100;
    return h('div', { className: cx('rv-vslider', p.className), style: p.style },
      h('div', {
        className: 'rv-vslider-track', ref: track,
        onPointerDown: function (e) { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); fromEvent(e); },
        onPointerMove: function (e) { if (drag.current) fromEvent(e); },
        onPointerUp: function () { drag.current = false; }
      },
        h('div', { className: 'rv-vslider-fill', style: { height: pct + '%' } }),
        h('div', {
          className: 'rv-vslider-thumb', role: 'slider', tabIndex: 0, style: { bottom: pct + '%' },
          'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': v, 'aria-orientation': 'vertical', 'aria-label': p.label,
          onKeyDown: onKey
        })),
      p.icon ? h(Icon, { name: p.icon, className: 'rv-vslider-icon' }) : null);
  }

  function polar(r, deg) { var a = (deg - 90) * Math.PI / 180; return [120 + r * Math.cos(a), 120 + r * Math.sin(a)]; }

  function Dial(p) {
    var c = useControlled(p.value, def(p.defaultValue, 50)), v = c[0], setInner = c[1], controlled = c[2];
    var drag = useRef(false), box = useRef(null);
    function set(n) { n = clamp(Math.round(n), 0, 100); if (!controlled) setInner(n); if (p.onChange) p.onChange(n); }
    function fromEvent(e) {
      var r = box.current.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var deg = Math.atan2(dx, -dy) * 180 / Math.PI;
      set((clamp(deg, -135, 135) + 135) / 270 * 100);
    }
    function onKey(e) {
      var k = e.key;
      if (k === 'ArrowUp' || k === 'ArrowRight') set(v + 5);
      else if (k === 'ArrowDown' || k === 'ArrowLeft') set(v - 5);
      else if (k === 'Home') set(0);
      else if (k === 'End') set(100);
      else return;
      e.preventDefault();
    }
    var ticks = [];
    for (var i = 0; i < 60; i++) {
      var major = i % 5 === 0, a = polar(major ? 82 : 86, i * 6), b = polar(94, i * 6);
      ticks.push(h('line', { key: i, x1: a[0], y1: a[1], x2: b[0], y2: b[1], className: major ? 'rv-dial-tick is-major' : 'rv-dial-tick' }));
    }
    var marks = [0, 90, 180, 270].map(function (d) {
      var q = polar(110, d);
      return h('circle', { key: d, cx: q[0], cy: q[1], r: 3, className: 'rv-dial-mark' });
    });
    var dot = polar(56, -135 + v / 100 * 270);
    return h('div', {
      className: cx('rv-dial', p.className), ref: box, role: 'slider', tabIndex: 0,
      'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': v, 'aria-label': def(p.label, 'Dial'),
      onKeyDown: onKey,
      onPointerDown: function (e) { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); fromEvent(e); },
      onPointerMove: function (e) { if (drag.current) fromEvent(e); },
      onPointerUp: function () { drag.current = false; }
    },
      h('div', { className: 'rv-dial-inner' }),
      h('svg', { className: 'rv-dial-svg', viewBox: '0 0 240 240', 'aria-hidden': true },
        ticks, marks,
        h('circle', { cx: 120, cy: 120, r: 56, className: 'rv-dial-ring' }),
        h('circle', { cx: dot[0], cy: dot[1], r: 5, className: 'rv-dial-dot' }),
        h('g', { transform: 'translate(104 104) scale(1.333)', className: 'rv-dial-power' },
          ICONS.power.map(function (pt, k) { return h('path', { key: k, d: pt.d }); }))));
  }

  function ListCard(p) {
    var items = p.items || [];
    return h('div', { className: cx('rv-list', p.className), style: p.style },
      h('ul', { className: 'rv-list-items' }, items.map(function (it, i) {
        return h('li', { key: def(it.id, i), className: 'rv-list-item' },
          h('span', { className: 'rv-list-marker', 'aria-hidden': true }, it.marker),
          h('span', { className: 'rv-list-main' },
            h('span', { className: 'rv-list-title' }, it.title),
            it.meta ? h('span', { className: 'rv-list-meta' }, it.meta) : null),
          h('span', { className: 'rv-list-side' },
            h('span', { className: 'rv-list-value' }, it.value),
            it.detail ? h('span', { className: 'rv-list-meta' }, it.detail) : null));
      })));
  }

  var gid = 0;
  function StatCard(p) {
    var pct = clamp(def(p.percent, 0), 0, 100);
    var idRef = useRef(null); if (idRef.current === null) idRef.current = 'rv-grad-' + (++gid);
    var r = 34, len = 2 * Math.PI * r;
    return h('div', { className: cx('rv-stat', p.className), style: p.style },
      h('div', { className: 'rv-stat-donut' },
        h('svg', { viewBox: '0 0 96 96', 'aria-hidden': true },
          h('defs', null, h('linearGradient', { id: idRef.current, x1: 0, y1: 0, x2: 1, y2: 1 },
            h('stop', { offset: '0%', className: 'rv-stop-a' }), h('stop', { offset: '100%', className: 'rv-stop-b' }))),
          h('circle', { cx: 48, cy: 48, r: r, className: 'rv-stat-track' }),
          h('circle', { cx: 48, cy: 48, r: r, className: 'rv-stat-arc', stroke: 'url(#' + idRef.current + ')', strokeDasharray: (len * pct / 100) + ' ' + len, transform: 'rotate(-90 48 48)' })),
        h('span', { className: 'rv-stat-pct' }, pct + '%')),
      h('div', { className: 'rv-stat-text' },
        h('div', { className: 'rv-stat-value' }, p.value),
        p.label ? h('div', { className: 'rv-stat-label' }, p.label) : null));
  }

  function Card(p) {
    var rest = omit(p, ['title', 'subtitle', 'aside', 'actions', 'children', 'className']);
    var head = (p.title || p.subtitle || p.aside) ? h('div', { className: 'rv-card-head' },
      h('div', null,
        p.title ? h('h3', { className: 'rv-card-title' }, p.title) : null,
        p.subtitle ? h('p', { className: 'rv-card-sub' }, p.subtitle) : null),
      p.aside || null) : null;
    return h('section', Object.assign({}, rest, { className: cx('rv-card', p.className) }),
      head, p.children, p.actions ? h('div', { className: 'rv-card-actions' }, p.actions) : null);
  }

  function Tabs(p) {
    var items = p.items || [];
    var first = items.length ? items[0].value : null;
    var c = useControlled(p.value, def(p.defaultValue, first)), v = c[0], setInner = c[1], controlled = c[2];
    var ref = useRef(null);
    function pick(x) { if (!controlled) setInner(x); if (p.onChange) p.onChange(x); }
    function onKey(e) {
      var i = items.map(function (x) { return x.value; }).indexOf(v), n = items.length, j;
      if (e.key === 'ArrowRight') j = (i + 1) % n; else if (e.key === 'ArrowLeft') j = (i - 1 + n) % n;
      else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = n - 1; else return;
      e.preventDefault(); pick(items[j].value);
      var btns = ref.current.querySelectorAll('[role=tab]'); if (btns[j]) btns[j].focus();
    }
    return h('div', { className: cx('rv-tabs', p.className), role: 'tablist', ref: ref, 'aria-label': p['aria-label'], onKeyDown: onKey, style: p.style },
      items.map(function (x) {
        var sel = x.value === v;
        return h('button', { key: x.value, type: 'button', role: 'tab', 'aria-selected': sel, tabIndex: sel ? 0 : -1, className: 'rv-tab', onClick: function () { pick(x.value); } }, x.label);
      }));
  }

  function Checkbox(p) {
    var rest = omit(p, ['label', 'className', 'style']);
    return h('label', { className: cx('rv-check', p.className), style: p.style },
      h('input', Object.assign({ type: 'checkbox', className: 'rv-sr' }, rest)),
      h('span', { className: 'rv-check-box', 'aria-hidden': true }, h(Icon, { name: 'check' })),
      p.label ? h('span', null, p.label) : null);
  }

  var rgid = 0;
  function RadioGroup(p) {
    var nameRef = useRef(null); if (nameRef.current === null) nameRef.current = p.name || 'rv-radio-' + (++rgid);
    var opts = p.options || [];
    var c = useControlled(p.value, def(p.defaultValue, null)), v = c[0], setInner = c[1], controlled = c[2];
    return h('fieldset', { className: cx('rv-radios', p.className), style: p.style },
      p.label ? h('legend', { className: 'rv-radios-legend' }, p.label) : null,
      opts.map(function (o) {
        return h('label', { key: o.value, className: 'rv-radio' },
          h('input', { type: 'radio', className: 'rv-sr', name: nameRef.current, value: o.value, checked: v === o.value, disabled: o.disabled,
            onChange: function () { if (!controlled) setInner(o.value); if (p.onChange) p.onChange(o.value); } }),
          h('span', { className: 'rv-radio-dot', 'aria-hidden': true }),
          h('span', null, o.label));
      }));
  }

  function Stepper(p) {
    var min = def(p.min, 0), max = def(p.max, 99), step = def(p.step, 1);
    var c = useControlled(p.value, def(p.defaultValue, min)), v = c[0], setInner = c[1], controlled = c[2];
    var label = def(p.label, 'Quantidade');
    function set(n) { n = clamp(n, min, max); if (!controlled) setInner(n); if (p.onChange) p.onChange(n); }
    return h('div', { className: cx('rv-stepper', p.className), role: 'group', 'aria-label': label, style: p.style },
      h('button', { type: 'button', className: 'rv-stepper-btn', 'aria-label': 'Diminuir ' + label.toLowerCase(), disabled: v <= min, onClick: function () { set(v - step); } }, h(Icon, { name: 'minus' })),
      h('output', { className: 'rv-stepper-value', 'aria-live': 'polite' }, p.format ? p.format(v) : v),
      h('button', { type: 'button', className: 'rv-stepper-btn', 'aria-label': 'Aumentar ' + label.toLowerCase(), disabled: v >= max, onClick: function () { set(v + step); } }, h(Icon, { name: 'plus' })));
  }

  var TONE_ICON = { info: 'info', success: 'check', warning: 'alert', danger: 'alert' };

  function Badge(p) {
    var tone = def(p.tone, 'neutral');
    return h('span', { className: cx('rv-badge', 'rv-badge-' + tone, p.className), style: p.style },
      p.icon ? h(Icon, { name: p.icon }) : null, p.children);
  }

  function ProgressBar(p) {
    var max = def(p.max, 100), v = clamp(def(p.value, 0), 0, max), pct = Math.round(v / max * 100);
    return h('div', { className: cx('rv-progress', p.className), style: p.style },
      (p.label || p.showValue) ? h('div', { className: 'rv-progress-head' },
        h('span', null, p.label), p.showValue ? h('span', { className: 'rv-progress-val' }, pct + '%') : null) : null,
      h('div', { className: 'rv-progress-track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': v, 'aria-label': p.label },
        h('div', { className: 'rv-progress-fill', style: { width: pct + '%' } })));
  }

  function Alert(p) {
    var tone = def(p.tone, 'info');
    return h('div', { className: cx('rv-alert', 'rv-alert-' + tone, p.className), role: tone === 'danger' || tone === 'warning' ? 'alert' : 'status', style: p.style },
      h(Icon, { name: def(p.icon, TONE_ICON[tone]), className: 'rv-alert-icon' }),
      h('div', null,
        p.title ? h('p', { className: 'rv-alert-title' }, p.title) : null,
        p.children ? h('p', { className: 'rv-alert-body' }, p.children) : null),
      p.onClose ? h('button', { type: 'button', className: 'rv-alert-close', 'aria-label': 'Fechar', onClick: p.onClose }, h(Icon, { name: 'x' })) : h('span'));
  }

  function BottomNav(p) {
    var items = p.items || [];
    var c = useControlled(p.value, def(p.defaultValue, items.length ? items[0].value : null)), v = c[0], setInner = c[1], controlled = c[2];
    return h('nav', { className: cx('rv-nav', p.className), 'aria-label': def(p['aria-label'], 'Navegação principal'), style: p.style },
      items.map(function (x) {
        return h('button', { key: x.value, type: 'button', className: 'rv-nav-item', 'aria-current': x.value === v ? 'page' : undefined,
          onClick: function () { if (!controlled) setInner(x.value); if (p.onChange) p.onChange(x.value); } },
          h(Icon, { name: x.icon }), h('span', null, x.label));
      }));
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    return ((parts[0] || '')[0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '');
  }
  function Avatar(p) {
    var size = def(p.size, 48);
    return h('span', { className: cx('rv-avatar', p.className), style: Object.assign({ width: size, height: size }, p.style), role: 'img', 'aria-label': p.name + (p.status ? ' (online)' : '') },
      h('span', { className: 'rv-avatar-face', style: { fontSize: Math.round(size * 0.34) } },
        p.src ? h('img', { src: p.src, alt: '' }) : initials(p.name).toUpperCase()),
      p.status ? h('span', { className: 'rv-avatar-status', 'aria-hidden': true }) : null);
  }

  var api = { Button: Button, IconButton: IconButton, KeyTile: KeyTile, RoundAction: RoundAction, TextField: TextField, SearchField: SearchField, Select: Select, Toggle: Toggle, Slider: Slider, Dial: Dial, ListCard: ListCard, StatCard: StatCard,
    Card: Card, Tabs: Tabs, Checkbox: Checkbox, RadioGroup: RadioGroup, Stepper: Stepper, Badge: Badge, ProgressBar: ProgressBar, Alert: Alert, BottomNav: BottomNav, Avatar: Avatar,
    Icon: Icon, icons: Object.keys(ICONS) };
  window.Relevo = Object.assign(window.Relevo || {}, api);
})();
