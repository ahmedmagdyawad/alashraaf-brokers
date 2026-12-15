(function () {
  var C = window.EDIT_CFG || {};
  if (!C.endpoint) return;
  var on = false, busy = false;
  var ED = /brokers/.test(location.pathname) ? 'brokers' : 'sales';
  var key = ''; try { key = localStorage.getItem('ashraaf_pw_' + ED) || localStorage.getItem('ashraaf_edit_key') || ''; } catch (e) {}
  var st = document.createElement('style');
  st.textContent = '#ed-bar{position:fixed;bottom:12px;left:12px;z-index:2147483647;background:#0b1433;color:#fff;border-radius:12px;padding:8px 10px;font:14px Tahoma,sans-serif;display:flex;gap:8px;align-items:center;box-shadow:0 4px 20px #0006;direction:rtl}#ed-bar button{border:0;border-radius:8px;padding:6px 12px;cursor:pointer;font:inherit}#ed-bar .on{background:#4fc1c6;color:#0b1433}.ed-hl{outline:2px dashed #4fc1c6!important;outline-offset:2px;cursor:pointer!important}#ed-box{position:fixed;left:0;right:0;top:0;bottom:0;background:#0008;z-index:2147483647;display:flex;align-items:center;justify-content:center;direction:rtl}#ed-box>div{background:#fff;color:#111;border-radius:12px;padding:16px;width:min(560px,92vw);font:14px Tahoma,sans-serif}#ed-box textarea{width:100%;min-height:120px;box-sizing:border-box;font:inherit;padding:8px;border:1px solid #ccc;border-radius:8px}#ed-box button{border:0;border-radius:8px;padding:7px 14px;cursor:pointer;font:inherit;margin-inline-end:8px}';
  document.head.appendChild(st);
  var bar = document.createElement('div'); bar.id = 'ed-bar';
  var bTog = document.createElement('button'); bTog.textContent = 'التعديل: واقف';
  var bKey = document.createElement('button'); bKey.textContent = 'المفتاح';
  var msg = document.createElement('span'); msg.style.fontSize = '12px'; msg.textContent = 'شغّل التعديل وبعدها دوس على أي نص أو صورة';
  var bHero = document.createElement('button'); bHero.textContent = 'صور الهيرو';
  bar.appendChild(bTog); bar.appendChild(bHero); bar.appendChild(bKey); bar.appendChild(msg); document.body.appendChild(bar);
  function say(t) { msg.textContent = t; }
  function askKey(force) {
    if (key && !force) return true;
    var k = prompt('اكتب مفتاح التعديل (من Apps Script)', key || '');
    if (k) { key = k.trim(); try { localStorage.setItem('ashraaf_edit_key', key); } catch (e) {} return true; }
    return false;
  }
  bKey.onclick = function () { askKey(true); };
  bTog.onclick = function () {
    if (!on && !askKey(false)) return;
    on = !on; bTog.textContent = on ? 'التعديل: شغال' : 'التعديل: واقف'; bTog.className = on ? 'on' : '';
    say(on ? 'دوس على أي نص أو صورة' : 'الموقع شغال عادي');
  };
  function post(o) {
    o.key = key; o.edition = ED;
    return fetch(C.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) { if (j.error === 'key') { key = ''; try { localStorage.removeItem('ashraaf_edit_key'); } catch (e) {} } throw new Error(j.error || 'فشل'); } return j; });
  }
  function inUi(t) { return t && t.closest && t.closest('#ed-bar,#ed-box'); }
  var hl = null;
  document.addEventListener('mouseover', function (e) {
    if (!on || inUi(e.target)) return;
    if (hl) hl.classList.remove('ed-hl');
    hl = e.target; if (hl.classList) hl.classList.add('ed-hl');
  }, true);
  function textAt(x, y) {
    var node = null;
    if (document.caretRangeFromPoint) { var r = document.caretRangeFromPoint(x, y); if (r) node = r.startContainer; }
    else if (document.caretPositionFromPoint) { var p = document.caretPositionFromPoint(x, y); if (p) node = p.offsetNode; }
    if (!node || node.nodeType !== 3 || !node.nodeValue.trim()) return null;
    var rg = document.createRange(); rg.selectNodeContents(node);
    var rs = rg.getClientRects();
    for (var i = 0; i < rs.length; i++) { var q = rs[i]; if (x >= q.left - 4 && x <= q.right + 4 && y >= q.top - 4 && y <= q.bottom + 4) return node; }
    return null;
  }
  function imgName(url) {
    try { var u = new URL(url, location.href); var m = u.pathname.match(/\/img\/([^\/]+)$/); return m ? decodeURIComponent(m[1]) : ''; } catch (e) { return ''; }
  }
  function bgUrl(el) {
    for (var i = 0; el && i < 5; i++, el = el.parentElement) {
      var b = getComputedStyle(el).backgroundImage, m = b && b.match(/url\(["']?([^"')]+)["']?\)/);
      if (m && imgName(m[1])) return { el: el, url: m[1] };
    }
    return null;
  }
  function close() { var b = document.getElementById('ed-box'); if (b) b.remove(); }
  function editText(node) {
    var orig = node.nodeValue.trim();
    var count = (document.body.innerText.split(orig).length - 1);
    var box = document.createElement('div'); box.id = 'ed-box';
    var card = document.createElement('div');
    var h = document.createElement('div'); h.style.marginBottom = '8px';
    h.textContent = 'تعديل النص' + (count > 1 ? ' (النص ده ظاهر ' + count + ' مرات في الصفحة وهيتغير في كل مكان)' : '');
    var ta = document.createElement('textarea'); ta.value = orig;
    var ok = document.createElement('button'); ok.textContent = 'احفظ'; ok.style.background = '#3b4fd8'; ok.style.color = '#fff';
    var no = document.createElement('button'); no.textContent = 'إلغاء';
    var row = document.createElement('div'); row.style.marginTop = '10px'; row.appendChild(ok); row.appendChild(no);
    card.appendChild(h); card.appendChild(ta); card.appendChild(row); box.appendChild(card); document.body.appendChild(box); ta.focus();
    no.onclick = close;
    ok.onclick = function () {
      var nv = ta.value; if (nv === orig) { close(); return; }
      ok.disabled = true; say('بيحفظ...');
      post({ action: 'text', find: orig, replace: nv }).then(function () {
        node.nodeValue = node.nodeValue.replace(orig, nv); close(); say('اتحفظ. هيظهر للكل مع أقرب تحديث');
      }).catch(function (err) { ok.disabled = false; say('ما اتحفظش: ' + err.message); });
    };
  }
  function toB64(file, name) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onerror = rej;
      fr.onload = function () {
        var im = new Image();
        im.onerror = rej;
        im.onload = function () {
          var s = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight));
          var c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
          var g = c.getContext('2d'); var ext = name.split('.').pop().toLowerCase();
          if (ext !== 'png' && ext !== 'webp') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
          g.drawImage(im, 0, 0, c.width, c.height);
          var type = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
          var d = c.toDataURL(type, 0.9); res({ data: d, b64: d.split(',')[1] });
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  function editImage(name, apply) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      say('بيرفع ' + name + '...');
      toB64(f, name).then(function (o) {
        if (o.b64.length > 7000000) throw new Error('الصورة كبيرة');
        return post({ action: 'image', name: name, b64: o.b64 }).then(function () { apply(o.data); say('اتحفظت. هتظهر للكل مع أقرب تحديث'); });
      }).catch(function (err) { say('ما اتحفظتش: ' + err.message); });
    };
    inp.click();
  }
  document.addEventListener('click', function (e) {
    if (!on || inUi(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    var node = textAt(e.clientX, e.clientY);
    if (node) { editText(node); return; }
    var t = e.target;
    if (t.tagName !== 'IMG') { var els = document.elementsFromPoint(e.clientX, e.clientY), pick = null; for (var q = 0; q < els.length; q++) { if (els[q].tagName === 'IMG' && imgName(els[q].currentSrc || els[q].src)) { if (!pick || els[q].classList.contains('on')) pick = els[q]; } } if (pick) t = pick; }
    if (t.tagName === 'IMG') {
      var n = imgName(t.currentSrc || t.src);
      if (!n) { say('الصورة دي مش من فولدر الصور'); return; }
      editImage(n, function (d) { t.src = d; t.removeAttribute('srcset'); }); return;
    }
    var b = bgUrl(t);
    if (b) { editImage(imgName(b.url), function (d) { b.el.style.backgroundImage = 'url(' + d + ')'; }); return; }
    say('مفيش نص أو صورة هنا');
  }, true);
  bHero.onclick = function () {
    if (!askKey(false)) return;
    var imgs = Array.prototype.filter.call(document.querySelectorAll('.hero .slides img'), function (i) { return imgName(i.currentSrc || i.src); });
    if (!imgs.length) imgs = Array.prototype.filter.call(document.querySelectorAll('.hero img:not(.wm)'), function (i) { return imgName(i.currentSrc || i.src); });
    if (!imgs.length) { say('مفيش صور هيرو في الصفحة دي'); return; }
    close();
    var box = document.createElement('div'); box.id = 'ed-box';
    var card = document.createElement('div');
    var h = document.createElement('div'); h.textContent = 'دوس على الصورة اللي عايز تبدلها (صور الواجهة الرئيسية)'; h.style.marginBottom = '10px'; card.appendChild(h);
    var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center';
    imgs.forEach(function (im) {
      var th = document.createElement('img'); th.src = im.currentSrc || im.src; th.style.cssText = 'width:150px;height:90px;object-fit:cover;border-radius:8px;cursor:pointer;border:2px solid #4fc1c6';
      th.onclick = function () { var n = imgName(im.currentSrc || im.src); close(); editImage(n, function (dd) { im.src = dd; im.removeAttribute('srcset'); }); };
      row.appendChild(th);
    });
    card.appendChild(row);
    var c = document.createElement('button'); c.textContent = 'إغلاق'; c.style.marginTop = '10px'; c.onclick = close; card.appendChild(c);
    box.appendChild(card); document.body.appendChild(box);
  };
})();
