/* Ravzakurt.dev — tema, dil (TR/EN), mobil menü ve site içi arama */
(function () {
  'use strict';

  var root = document.documentElement;
  var has = Object.prototype.hasOwnProperty;
  var EN = window.I18N_EN || {};

  /* Sitenin kök adresi: bu betiğin bulunduğu js/ klasörünün bir üstü (404 gibi iç içe adreslerde de doğru çalışır) */
  var ROOT = '';
  try {
    if (document.currentScript && document.currentScript.src) {
      ROOT = new URL('../', document.currentScript.src).href;
    }
  } catch (e) { ROOT = ''; }

  /* Sözlükte olmayan arayüz metinleri */
  var UI = {
    'Koyu temaya geç': 'Switch to dark theme',
    'Açık temaya geç': 'Switch to light theme',
    'Sonuç bulunamadı. Başka bir kelime dene.': 'No results found. Try another word.'
  };

  function clean(s) { return String(s).replace(/\s+/g, ' ').trim(); }

  var lang = root.getAttribute('lang') === 'en' ? 'en' : 'tr';

  /* Türkçe metni, seçili dile göre döndürür. Çeviri yoksa Türkçe metin aynen kalır. */
  function t(tr) {
    if (lang !== 'en') return tr;
    var k = clean(tr);
    if (has.call(EN, k)) return EN[k];
    if (has.call(UI, k)) return UI[k];
    return tr;
  }

  /* ---------- Tema (koyu / açık) ---------- */
  var themeBtn = document.getElementById('theme-toggle');

  function currentTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function updateThemeLabel() {
    if (!themeBtn) return;
    themeBtn.setAttribute('aria-label', t(currentTheme() === 'light' ? 'Koyu temaya geç' : 'Açık temaya geç'));
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) { /* kayıt yapılamazsa sorun değil */ }
      updateThemeLabel();
    });
  }

  /* ---------- Dil (TR / EN) ---------- */
  var langBtn = document.getElementById('lang-toggle');
  var origText = new Map();
  var origAttr = new Map();
  var origTitle = document.title;
  var descMeta = document.querySelector('meta[name="description"]');
  var origDesc = descMeta ? descMeta.getAttribute('content') : '';

  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    origText.set(el, el.textContent);
  });
  document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
    var o = {};
    el.getAttribute('data-i18n-attr').split(/[\s,]+/).filter(Boolean).forEach(function (n) {
      if (el.hasAttribute(n)) o[n] = el.getAttribute(n);
    });
    origAttr.set(el, o);
  });

  function updateLangBtn() {
    if (!langBtn) return;
    var en = lang === 'en';
    langBtn.setAttribute('aria-label', en ? 'Türkçeye geç' : 'Switch to English');
    langBtn.setAttribute('lang', en ? 'tr' : 'en');
  }

  function applyLang(next) {
    lang = next === 'en' ? 'en' : 'tr';
    root.setAttribute('lang', lang);
    origText.forEach(function (tr, el) { el.textContent = t(tr); });
    origAttr.forEach(function (o, el) {
      Object.keys(o).forEach(function (n) { el.setAttribute(n, t(o[n])); });
    });
    document.title = t(origTitle);
    if (descMeta) descMeta.setAttribute('content', t(origDesc));
    updateThemeLabel();
    updateLangBtn();
    if (overlay && !overlay.hidden) render(input.value);
  }

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      var next = lang === 'en' ? 'tr' : 'en';
      applyLang(next);
      try { localStorage.setItem('lang', next); } catch (e) { /* kayıt yapılamazsa sorun değil */ }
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
  /* t/d: Türkçe başlık/açıklama, te/de: İngilizce karşılıkları, kw: ek anahtar kelimeler */
  var ENTRIES = [
    { t: 'Ana Sayfa', d: 'Tanıtım, hizmetler, projeler ve sık sorulan sorular.', te: 'Home', de: 'Intro, services, projects and frequently asked questions.', url: 'index.html', kw: 'baslangic giris ana home' },
    { t: 'Hakkımda', d: 'Eğitim, beceriler ve hedeflerim.', te: 'About', de: 'Education, skills and goals.', url: 'about.html', kw: 'ben kimim egitim beceri hedef profil about me' },
    { t: 'Öğrenme yolculuğum', d: 'Eğitimden bugüne zaman çizgisi.', te: 'My learning journey', de: 'Timeline from education to today.', url: 'about.html#yolculuk', kw: 'zaman cizgisi mezuniyet laboratuvar timeline graduation' },
    { t: 'Hizmetler', d: 'Kişisel site, tanıtım sitesi, güvenlik ve pentest.', te: 'Services', de: 'Personal site, business site, security and pentest.', url: 'services.html', kw: 'site yaptirmak web tasarim teklif quote' },
    { t: 'Neler dahil?', d: 'Her hizmetin kapsamı.', te: "What's included?", de: 'The scope of each service.', url: 'services.html#paketler', kw: 'kapsam paket kisisel tanitim packages' },
    { t: 'Güvenlik kontrol listesi', d: 'HTTPS, girdi doğrulama, XSS ve diğer kontroller.', te: 'Security checklist', de: 'HTTPS, input validation, XSS and other checks.', url: 'services.html#guvenlik', kw: 'https xss form csp spam bagimlilik pentest siber guvenlik cybersecurity' },
    { t: 'Nasıl çalışıyorum?', d: 'Görüşme, geliştirme ve teslim adımları.', te: 'How do I work?', de: 'Consultation, development and delivery steps.', url: 'services.html#surec', kw: 'surec adim gorusme teslim process steps' },
    { t: 'Neden benimle çalışmalısın?', d: 'Güvenlik odaklı, hızlı ve her ekrana uyumlu siteler.', te: 'Why work with me?', de: 'Security-focused, fast sites that work on every screen.', url: 'index.html#neden-ben', kw: 'avantaj hizli mobil' },
    { t: 'Sık sorulan sorular', d: 'Yayına alma, pentest, ücret ve dönüş süresi.', te: 'Frequently asked questions', de: 'Launching, pentest, pricing and reply time.', url: 'index.html#sss', kw: 'sss soru cevap ucret donus yayin faq' },
    { t: 'Projeler', d: 'Web projeleri ve güvenlik laboratuvarı çalışmaları.', te: 'Projects', de: 'Web projects and security lab work.', url: 'projects.html', kw: 'portfolyo calismalar portfolio' },
    { t: 'Güvenlik laboratuvarı çalışmaları', d: 'İzole sanal ortamlarda yaptığım pratikler.', te: 'Security lab work', de: 'Practice I do in isolated virtual environments.', url: 'projects.html#laboratuvar', kw: 'pentest ag taramasi zafiyet analizi network scanning vulnerability' },
    { t: 'Blog', d: 'Web geliştirme ve siber güvenlik notları.', te: 'Blog', de: 'Web development and cybersecurity notes.', url: 'blog.html', kw: 'not yazi makale notes posts' },
    { t: 'Blog konu başlıkları', d: 'Siber güvenlik, web geliştirme ve öğrenme notları.', te: 'Blog topics', de: 'Cybersecurity, web development and learning notes.', url: 'blog.html#konular', kw: 'kategori categories' },
    { t: 'İletişim', d: 'E-posta, LinkedIn ve GitHub üzerinden ulaş.', te: 'Contact', de: 'Reach me via email, LinkedIn and GitHub.', url: 'contact.html', kw: 'mail eposta email linkedin github yaz ulas' },
    { t: 'CV (PDF)', d: 'Özgeçmişimi indir.', te: 'CV (PDF)', de: 'Download my CV.', url: 'img/files/cv.pdf', kw: 'ozgecmis cv resume indir download' }
  ];

  function norm(str) {
    return String(str)
      .toLocaleLowerCase('tr')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ı/g, 'i');
  }

  ENTRIES.forEach(function (e) {
    e.nTitle = norm(e.t + ' ' + e.te);
    e.nAll = norm(e.t + ' ' + e.d + ' ' + e.te + ' ' + e.de + ' ' + e.kw);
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
      empty.textContent = t('Sonuç bulunamadı. Başka bir kelime dene.');
      list.appendChild(empty);
      active = -1;
      return;
    }

    res.forEach(function (e) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      var title = document.createElement('strong');
      var desc = document.createElement('span');
      a.href = ROOT + e.url;
      title.textContent = lang === 'en' ? e.te : e.t;
      desc.textContent = lang === 'en' ? e.de : e.d;
      a.appendChild(title);
      a.appendChild(desc);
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
        var url = ROOT + shown[active].url;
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

  /* ---------- Başlangıç ---------- */
  if (lang === 'en') applyLang('en');
  else { updateThemeLabel(); updateLangBtn(); }
})();
