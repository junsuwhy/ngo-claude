// NGO × Claude 實務入門：選單、複製提示、閱讀進度、目前段落標示。無外部相依。
(function () {
  var body = document.body;

  // 手機選單
  var btn = document.querySelector('.menu-btn');
  if (btn) {
    btn.addEventListener('click', function () {
      var open = body.classList.toggle('nav-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (!body.classList.contains('nav-open')) return;
      if (e.target.closest('.sidebar') && !e.target.closest('a')) return;
      if (e.target.closest('.menu-btn')) return;
      body.classList.remove('nav-open');
      btn.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { body.classList.remove('nav-open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // 提示框的複製按鈕
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (err) { reject(err); }
      document.body.removeChild(ta);
    });
  }
  document.querySelectorAll('figure.prompt').forEach(function (fig) {
    var cap = fig.querySelector('figcaption');
    var pre = fig.querySelector('pre');
    if (!cap || !pre) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'copy-btn'; b.textContent = '複製';
    b.addEventListener('click', function () {
      copyText(pre.innerText.trim()).then(function () {
        b.textContent = '已複製'; setTimeout(function () { b.textContent = '複製'; }, 1600);
      }, function () { b.textContent = '請手動選取'; });
    });
    cap.appendChild(b);
  });

  // 閱讀進度
  var bar = document.querySelector('.progress');
  if (bar) {
    var onScroll = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 側欄：標示目前讀到的段落
  var subLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-sub a'));
  if (subLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    subLinks.forEach(function (a) { map[decodeURIComponent(a.hash.slice(1))] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        subLinks.forEach(function (a) { a.classList.remove('on'); });
        var a = map[en.target.id]; if (a) a.classList.add('on');
      });
    }, { rootMargin: '-70px 0px -70% 0px' });
    document.querySelectorAll('.article h2[id]').forEach(function (h) { io.observe(h); });
  }
})();
