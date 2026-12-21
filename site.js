// Copy-prompt buttons and the home page search filter. No tracking, no network calls.
(function () {
  document.querySelectorAll('button[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = document.getElementById(b.getAttribute('data-copy')).textContent;
      var done = function () { b.textContent = '已複製'; b.classList.add('done'); setTimeout(function () { b.textContent = '複製提示詞'; b.classList.remove('done'); }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
      function fallback() {
        var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); done(); } catch (e) { b.textContent = '請手動選取複製'; }
        document.body.removeChild(t);
      }
    });
  });
  var q = document.getElementById('q'), list = document.getElementById('list'), count = document.getElementById('count');
  if (!q || !list) return;
  var items = Array.prototype.slice.call(list.children);
  function run() {
    var terms = q.value.toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
    items.forEach(function (li) {
      var ok = terms.every(function (t) { return li.getAttribute('data-text').indexOf(t) !== -1; });
      li.hidden = !ok; if (ok) shown++;
    });
    count.textContent = terms.length ? '找到 ' + shown + ' 個用法' : '';
  }
  q.addEventListener('input', run);
})();
