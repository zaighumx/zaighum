/* Shared save system for zaighum.co/tools.
   Every tool page loads this file. It auto-saves the page's text/number/date/
   select/checkbox inputs to the visitor's own browser (localStorage, key
   zaighum-tools:<slug>), restores them on load, and wires the Copy, Download
   and Clear-saved-data buttons. Nothing is uploaded anywhere. */
(function () {
  'use strict';
  var parts = window.location.pathname.split('/').filter(Boolean);
  var slug = (parts[0] === 'tools' && parts[1]) ? parts[1] : 'tools';
  var KEY = 'zaighum-tools:' + slug;

  function isSavable(el) {
    if (!el.id) return false;
    var t = (el.type || '').toLowerCase();
    return el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' ||
      (el.tagName === 'INPUT' && ['file', 'password', 'button', 'submit', 'reset', 'hidden'].indexOf(t) === -1);
  }
  function collect() {
    var data = {};
    document.querySelectorAll('input,textarea,select').forEach(function (el) {
      if (!isSavable(el)) return;
      var t = (el.type || '').toLowerCase();
      data[el.id] = (t === 'checkbox' || t === 'radio') ? !!el.checked : el.value;
    });
    return data;
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(collect()));
      note('Saved in your browser');
    } catch (e) { /* storage unavailable (private mode) — the tool still works */ }
  }
  function restore() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      Object.keys(data).forEach(function (id) {
        var el = document.getElementById(id);
        if (!el || !isSavable(el)) return;
        var t = (el.type || '').toLowerCase();
        if (t === 'checkbox' || t === 'radio') el.checked = !!data[id];
        else el.value = data[id];
      });
    } catch (e) { /* bad saved data — ignore it */ }
  }
  function note(msg) {
    var n = document.querySelector('.save-note');
    if (n) n.textContent = msg + ' · nothing is uploaded anywhere';
  }
  function clearSaved() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    document.querySelectorAll('input,textarea,select').forEach(function (el) {
      if (!isSavable(el)) return;
      var t = (el.type || '').toLowerCase();
      if (t === 'checkbox' || t === 'radio') el.checked = false;
      else el.value = '';
    });
    var out = document.querySelectorAll('.result');
    out.forEach(function (el) { if (el.dataset.clearable !== 'false') el.innerHTML = ''; });
    if (window.ZaighumTool && typeof window.ZaighumTool.run === 'function') {
      try { window.ZaighumTool.run(); } catch (e) {}
    }
    note('Saved data cleared');
  }
  function downloadBlob(blob, filename) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename || 'result';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function downloadText(text, filename, mime) {
    downloadBlob(new Blob([text], { type: mime || 'text/plain;charset=utf-8' }), filename);
  }
  function copyText(text, btn) {
    function done() {
      if (!btn) return;
      var old = btn.textContent;
      btn.textContent = 'Copied ✓';
      setTimeout(function () { btn.textContent = old; }, 1500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }

  document.addEventListener('DOMContentLoaded', function () {
    restore();
    document.querySelectorAll('input,textarea,select').forEach(function (el) {
      el.addEventListener('input', save);
      el.addEventListener('change', save);
    });
    // Re-run the tool once restored inputs are in place.
    if (window.ZaighumTool && typeof window.ZaighumTool.run === 'function') {
      try { window.ZaighumTool.run(); } catch (e) {}
    }
    document.querySelectorAll('[data-clear-saved]').forEach(function (btn) {
      btn.addEventListener('click', clearSaved);
    });
    // data-copy="elementId" — copies the element's value or text.
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var el = document.getElementById(btn.getAttribute('data-copy'));
        if (!el) return;
        copyText(el.value !== undefined ? el.value : el.textContent, btn);
      });
    });
    // data-download="elementId" data-filename="name.txt"
    document.querySelectorAll('[data-download]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var el = document.getElementById(btn.getAttribute('data-download'));
        if (!el) return;
        downloadText(el.value !== undefined ? el.value : el.textContent,
          btn.getAttribute('data-filename') || 'result.txt');
      });
    });
  });

  window.ZaighumTools = { save: save, restore: restore, clearSaved: clearSaved, downloadBlob: downloadBlob, downloadText: downloadText, copyText: copyText, key: KEY, slug: slug };
})();
