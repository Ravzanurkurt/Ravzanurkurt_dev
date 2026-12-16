/* Ravzakurt.dev — tema, mobil menü ve site içi arama */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- Tema (koyu / açık) ---------- */
  var themeBtn = document.getElementById('theme-toggle');

  function currentTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function updateThemeLabel() {
    if (!themeBtn) return;
    themeBtn.setAttribute(
      'aria-label',
      currentTheme() === 'light' ? 'Koyu temaya geç' : 'Açık temaya geç'
    );
  }

  if (themeBtn) {
    updateThemeLabel();
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) { /* kayıt yapılamazsa sorun değil */ }
      updateThemeLabel();
    });
  }

  /* ---------- Menü paneli ---------- */
  var menuBtn = document.getElementById('menu-toggle');
  var panel = document.getElementById('menu-panel');

  function closeMenu() {
    if (!panel || !menuBtn) return;
    panel.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  if (menuBtn && panel) {
    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var willOpen = panel.hidden;
      panel.hidden = !willOpen;
      menuBtn.setAttribute('aria-expanded', String(willOpen));
    });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target)) closeMenu();
    });
  }

  /* ---------- Site içi arama ---------- */
  var ENTRIES = [
    { title: 'Ana Sayfa', desc: 'Tanıtım, hizmetler, projeler ve sık sorulan sorular.', url: 'index.html', kw: 'baslangic giris ana' },
    { title: 'Hakkımda', desc: 'Eğitim, beceriler ve hedeflerim.', url: 'about.html', kw: 'ben kimim egitim beceri hedef profil' },
    { title: 'Öğrenme yolculuğum', desc: 'Eğitimden bugüne zaman çizgisi.', url: 'about.html#yolculuk', kw: 'zaman cizgisi mezuniyet laboratuvar' },
    { title: 'Hizmetler', desc: 'Kişisel site, tanıtım sitesi, güvenlik ve pentest.', url: 'services.html', kw: 'site yaptirmak web tasarim teklif' },
    { title: 'Neler dahil?', desc: 'Her hizmetin kapsamı.', url: 'services.html#paketler', kw: 'kapsam paket kisisel tanitim' },
    { title: 'Güvenlik kontrol listesi', desc: 'HTTPS, girdi doğrulama, XSS ve diğer kontroller.', url: 'services.html#guvenlik', kw: 'https xss form csp spam bagimlilik pentest siber guvenlik' },
    { title: 'Nasıl çalışıyorum?', desc: 'Görüşme, geliştirme ve teslim adımları.', url: 'services.html#surec', kw: 'surec adim gorusme teslim' },
    { title: 'Neden benimle çalışmalısın?', desc: 'Güvenlik odaklı, hızlı ve her ekrana uyumlu siteler.', url: 'index.html#neden-ben', kw: 'avantaj hizli mobil' },
    { title: 'Sık sorulan sorular', desc: 'Yayına alma, pentest, ücret ve dönüş süresi.', url: 'index.html#sss', kw: 'sss soru cevap ucret donus yayin' },
    { title: 'Projeler', desc: 'Web projeleri ve güvenlik laboratuvarı çalışmaları.', url: 'projects.html', kw: 'portfolyo calismalar' },
    { title: 'Güvenlik laboratuvarı çalışmaları', desc: 'İzole sanal ortamlarda yaptığım pratikler.', url: 'projects.html#laboratuvar', kw: 'pentest ag taramasi zafiyet analizi' },
    { title: 'Blog', desc: 'Web geliştirme ve siber güvenlik notları.', url: 'blog.html', kw: 'not yazi makale' },
    { title: 'Blog konu başlıkları', desc: 'Siber güvenlik, web geliştirme ve öğrenme notları.', url: 'blog.html#konular', kw: 'kategori' },
    { title: 'İletişim', desc: 'E-posta, LinkedIn ve GitHub üzerinden ulaş.', url: 'contact.html', kw: 'mail eposta linkedin github yaz ulas' }
  ];

  function norm(str) {
    return String(str)
      .toLocaleLowerCase('tr')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ı/g, 'i');
  }

  ENTRIES.forEach(function (e) {
    e.nTitle = norm(e.title);
    e.nAll = norm(e.title + ' ' + e.desc + ' ' + e.kw);
  });

  var overlay = document.getElementById('search');
  var input = document.getElementById('search-input');
  var list = document.getElementById('search-results');
  var openBtn = document.getElementById('search-open');
  var closeBtn = document.getElementById('search-close');
  var lastFocus = null;
  var shown = [];
  var active = -1;

  function setActive(i) {
    var links = list.querySelectorAll('a');
    links.forEach(function (a) { a.classList.remove('active'); });
    active = i;
    if (i >= 0 && links[i]) {
      links[i].classList.add('active');
      links[i].scrollIntoView({ block: 'nearest' });
    }
  }

  function render(query) {
    var words = norm(query).split(/\s+/).filter(Boolean);
    var res;
    if (words.length === 0) {
      res = ENTRIES.slice(0, 6);
    } else {
      res = ENTRIES.filter(function (e) {
        return words.every(function (w) { return e.nAll.indexOf(w) !== -1; });
      }).sort(function (a, b) {
        function score(e) {
          return words.filter(function (w) { return e.nTitle.indexOf(w) !== -1; }).length;
        }
        return score(b) - score(a);
      }).slice(0, 8);
    }

    shown = res;
    list.textContent = '';

    if (res.length === 0) {
      var empty = document.createElement('li');
      empty.className = 'search-empty';
      empty.textContent = 'Sonuç bulunamadı. Başka bir kelime dene.';
      list.appendChild(empty);
      active = -1;
      return;
    }

    res.forEach(function (e) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      var t = document.createElement('strong');
      var d = document.createElement('span');
      a.href = e.url;
      t.textContent = e.title;
      d.textContent = e.desc;
      a.appendChild(t);
      a.appendChild(d);
      li.appendChild(a);
      list.appendChild(li);
    });
    setActive(0);
  }

  function openSearch() {
    if (!overlay) return;
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add('no-scroll');
    input.value = '';
    render('');
    input.focus();
  }

  function closeSearch() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (overlay && input && list) {
    if (openBtn) openBtn.addEventListener('click', openSearch);
    if (closeBtn) closeBtn.addEventListener('click', closeSearch);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeSearch();
    });

    list.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeSearch();
    });

    input.addEventListener('input', function () { render(input.value); });

    input.addEventListener('keydown', function (e) {
      var count = shown.length;
      if (e.key === 'ArrowDown' && count) {
        e.preventDefault();
        setActive((active + 1) % count);
      } else if (e.key === 'ArrowUp' && count) {
        e.preventDefault();
        setActive((active - 1 + count) % count);
      } else if (e.key === 'Enter' && active >= 0 && shown[active]) {
        e.preventDefault();
        var url = shown[active].url;
        closeSearch();
        window.location.href = url;
      }
    });

    overlay.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var items = overlay.querySelectorAll('input, button, a');
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------- Klavye kısayolları ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (overlay && !overlay.hidden) closeSearch();
      else closeMenu();
      return;
    }
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    var isK = e.key && e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey);
    if ((e.key === '/' && !typing) || isK) {
      if (!overlay) return;
      e.preventDefault();
      openSearch();
    }
  });
})();