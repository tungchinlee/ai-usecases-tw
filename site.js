// Copy buttons, home search + filters, table-of-contents highlight. No tracking, no network calls.
(function () {
  var LABEL = '複製提示詞';
  function copyText(text, ok, fail) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(ok, fail);
    var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy') ? ok() : fail(); } catch (e) { fail(); }
    document.body.removeChild(t);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-copy]');
    if (!b) return;
    var src = document.getElementById(b.getAttribute('data-copy'));
    var span = b.querySelector('span');
    copyText(src.textContent, function () {
      span.textContent = '已複製'; b.classList.add('done');
      setTimeout(function () { span.textContent = LABEL; b.classList.remove('done'); }, 1800);
    }, function () { span.textContent = '請手動選取'; });
  });

  var q = document.getElementById('q'), list = document.getElementById('list');
  if (list && q) {
    var items = Array.prototype.slice.call(list.querySelectorAll('li[data-text]'));
    var sponsor = list.querySelector('li[data-sponsor]');
    var count = document.getElementById('count'), empty = document.getElementById('empty'), reset = document.getElementById('reset');
    var state = { cat: null, tool: null };
    var total = items.length;
    function run() {
      var terms = q.value.toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
      items.forEach(function (li) {
        var ok = (!state.cat || li.dataset.cat === state.cat) &&
          (!state.tool || (' ' + li.dataset.tools + ' ').indexOf(' ' + state.tool + ' ') !== -1) &&
          terms.every(function (t) { return li.dataset.text.indexOf(t) !== -1; });
        li.hidden = !ok; if (ok) shown++;
      });
      var filtered = terms.length || state.cat || state.tool;
      count.innerHTML = filtered ? '顯示 <strong>' + shown + '</strong> / ' + total + ' 個用法' : '<strong>' + total + '</strong> 個用法';
      empty.hidden = shown !== 0;
      reset.hidden = !filtered;
      if (sponsor) sponsor.hidden = !!filtered;
    }
    function bindChips(attr, key) {
      var chips = Array.prototype.slice.call(document.querySelectorAll('[' + attr + ']'));
      chips.forEach(function (a) {
        a.setAttribute('role', 'button'); a.setAttribute('aria-pressed', 'false');
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var v = a.getAttribute(attr);
          state[key] = state[key] === v ? null : v;
          chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute(attr) === state[key])); });
          run();
          if (key === 'cat') document.getElementById('all-h').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
      return chips;
    }
    var catChips = bindChips('data-filter-cat', 'cat'), toolChips = bindChips('data-filter-tool', 'tool');
    reset.addEventListener('click', function () {
      q.value = ''; state.cat = state.tool = null;
      catChips.concat(toolChips).forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      run(); q.focus();
    });
    q.addEventListener('input', run);
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== q && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
    });
  }

  var toc = document.querySelectorAll('.toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    var map = {};
    toc.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { toc.forEach(function (a) { a.classList.remove('on'); }); map[en.target.id].classList.add('on'); }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }
})();
