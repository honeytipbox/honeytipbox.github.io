/*!
 * 꿀팁저장소(@honey.tipbox) 공통 글자 크기 조절 — 작게 · 보통 · 크게
 * 허브(index.html)와 모든 웹 가이드 페이지에서 이 1줄로 불러옵니다.
 *   <script src="/font-ctrl.js"></script>
 * 선택한 크기는 localStorage 'htb_font_size' 에 저장되어 페이지를 옮겨도 유지됩니다.
 *  - 작게 : 본문 약 16px   (.wrap zoom 0.75)
 *  - 보통 : 본문 약 18.5px (.wrap zoom 0.86, 기본값)
 *  - 크게 : 기존 v2 크기 그대로 (본문 21.5px/.wrap zoom 1)
 * 페이지 안의 px 고정값(표·카드·여백)은 .wrap 의 zoom 으로 함께 비례 조정하고,
 * 컨트롤 바 자체는 .wrap 바깥에 두어 크기가 변하지 않게 합니다.
 */
(function () {
  'use strict';

  var KEY = 'htb_font_size';
  var ATTR = 'data-htb-font';
  var BAR_ID = 'htb-fs-wrap';
  var STYLE_ID = 'htb-fs-style';
  var DEFAULT_ID = 'md';
  var WRAP_MAX = 560; /* .wrap 의 max-width(px) — 컨트롤 바 오른쪽 끝을 본문과 맞춘다 */

  var LEVELS = [
    { id: 'sm', label: '작게', zoom: 0.75 },
    { id: 'md', label: '보통', zoom: 0.86 },
    { id: 'lg', label: '크게', zoom: 1 }
  ];

  var CSS = [
    'html[data-htb-font="sm"] .wrap { zoom: 0.75; }',
    'html[data-htb-font="md"] .wrap { zoom: 0.86; }',
    'html[data-htb-font="lg"] .wrap { zoom: 1; }',
    '',
    '.' + BAR_ID + ' {',
    '  display: flex;',
    '  justify-content: flex-end;',
    '  align-items: center;',
    '  max-width: 560px;',
    '  margin: 0 auto 12px;',
    '  font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", "Noto Sans KR", sans-serif;',
    '  font-size: 16px;',
    '  line-height: 1.2;',
    '  word-break: keep-all;',
    '}',
    '.htb-fs-ctl {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 2px;',
    '  padding: 3px;',
    '  border-radius: 999px;',
    '  background: var(--card-soft, var(--soft, #26334a));',
    '  border: 1px solid var(--border, var(--line, #3b4a63));',
    '}',
    '.htb-fs-label {',
    '  padding: 0 6px 0 11px;',
    '  color: var(--muted, #cbd5e1);',
    '  font-size: 15px;',
    '  font-weight: 700;',
    '  white-space: nowrap;',
    '}',
    '.htb-fs-btn {',
    '  -webkit-appearance: none;',
    '  appearance: none;',
    '  border: 0;',
    '  margin: 0;',
    '  background: transparent;',
    '  border-radius: 999px;',
    '  padding: 9px 13px;',
    '  min-height: 38px;',
    '  font-family: inherit;',
    '  font-size: 16px;',
    '  font-weight: 700;',
    '  line-height: 1;',
    '  color: var(--text, #f8fafc);',
    '  white-space: nowrap;',
    '  cursor: pointer;',
    '  -webkit-tap-highlight-color: transparent;',
    '}',
    '.htb-fs-btn[aria-pressed="true"] {',
    '  background: var(--accent, var(--blue, #2254bc));',
    '  color: #0f172a;',
    '  font-weight: 800;',
    '}',
    'html.htb-fs-light .htb-fs-btn[aria-pressed="true"] { color: #fff; }',
    '.htb-fs-btn:focus-visible { outline: 2px solid var(--accent, var(--blue, #2254bc)); outline-offset: 2px; }'
  ].join('\n');

  function findLevel(id) {
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].id === id) return LEVELS[i];
    }
    return LEVELS[1];
  }

  function loadSaved() {
    try {
      var v = window.localStorage.getItem(KEY);
      for (var i = 0; i < LEVELS.length; i++) {
        if (LEVELS[i].id === v) return v;
      }
    } catch (e) {}
    return DEFAULT_ID;
  }

  function save(id) {
    try { window.localStorage.setItem(KEY, id); } catch (e) {}
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function apply(id) {
    var lv = findLevel(id);
    var root = document.documentElement;
    root.setAttribute(ATTR, lv.id);

    var bar = document.getElementById(BAR_ID);
    if (bar) {
      /* 데스크톱에서 zoom 이 줄어든 .wrap 폭(560 * zoom)에 오른쪽 끝을 맞춘다 */
      bar.style.maxWidth = Math.round(WRAP_MAX * lv.zoom) + 'px';
      var btns = bar.querySelectorAll('.htb-fs-btn');
      for (var i = 0; i < btns.length; i++) {
        btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-htb-size') === lv.id ? 'true' : 'false');
      }
    }
    if (!document.querySelector('.wrap')) {
      /* 예외: .wrap 이 없는 페이지에서는 body 전체를 같은 비율로 */
      document.body.style.zoom = lv.zoom;
    }
  }

  function buildBar(current, onPick) {
    var bar = document.createElement('div');
    bar.id = BAR_ID;
    bar.className = BAR_ID;

    var ctl = document.createElement('div');
    ctl.className = 'htb-fs-ctl';
    ctl.setAttribute('role', 'group');
    ctl.setAttribute('aria-label', '글자 크기 조절');

    var lab = document.createElement('span');
    lab.className = 'htb-fs-label';
    lab.textContent = '글자 크기';
    ctl.appendChild(lab);

    for (var i = 0; i < LEVELS.length; i++) {
      (function (lv) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'htb-fs-btn';
        b.setAttribute('data-htb-size', lv.id);
        b.setAttribute('aria-pressed', lv.id === current ? 'true' : 'false');
        b.textContent = lv.label;
        b.addEventListener('click', function () { onPick(lv.id); });
        ctl.appendChild(b);
      })(LEVELS[i]);
    }

    bar.appendChild(ctl);
    return bar;
  }

  function init() {
    if (document.getElementById(BAR_ID)) return;
    injectStyle();

    var root = document.documentElement;
    /* 밝은 테마(bizsites)는 강조색 위 글자를 흰색으로 */
    try {
      var accent = window.getComputedStyle(root).getPropertyValue('--accent');
      if (!accent || !accent.replace(/\s/g, '')) root.classList.add('htb-fs-light');
    } catch (e) {}

    var current = loadSaved();
    var bar = buildBar(current, function (id) {
      current = id;
      save(id);
      apply(id);
    });

    var wrap = document.querySelector('.wrap');
    var host = wrap && wrap.parentNode ? wrap.parentNode : document.body;
    if (wrap && wrap.parentNode) host.insertBefore(bar, wrap);
    else host.insertBefore(bar, host.firstChild);

    apply(current);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
