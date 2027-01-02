/* SEE YOU — Google Analytics 4 і Microsoft Clarity з попередньою згодою.
   До згоди GA не завантажується і жодних аналітичних cookies не ставить
   (Consent Mode v2: усе denied за замовчуванням). Це вимога GDPR та ePrivacy
   для відвідувачів з ЄС і водночас безпечний варіант для України.
   Вибір зберігається в localStorage і його можна змінити будь-коли:
   посилання «Налаштування cookies» у підвалі. */
(function () {
  var GA = 'G-LQN6RP1NYR';
  var KEY = 'sy_consent';           // "granted" | "denied"
  var APP = 'app.see-you.app';

  // Свої заходи не рахуємо. Коли у вебверсію входить адміністратор, вона ставить
  // службову позначку sy_staff (cookie на .see-you.app). На такому пристрої аналітика
  // тут не вмикається і банер сам не зʼявляється. Людям ззовні позначку не ставимо.
  function isStaff() {
    try { return document.cookie.split(';').some(function (c) { return c.trim() === 'sy_staff=1'; }); }
    catch (e) { return false; }
  }

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) window.gtag = function () { window.dataLayer.push(arguments); };

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500
  });

  var loaded = false;
  function load() {
    if (loaded || isStaff()) return;
    loaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA, { anonymize_ip: true });
    loadClarity();
  }

  // Microsoft Clarity — записи сесій і теплові карти.
  // Викликається тільки з load(), тобто лише після згоди на аналітику:
  // запис сесії без згоди був би гіршим порушенням, ніж лічильник GA.
  // Проєкт той самий, що й у застосунку (app.see-you.app), щоб шлях
  // людини з лендінгу в застосунок було видно в одному місці;
  // у Clarity сторінки лендінгу відфільтровуються за адресою.
  var CLARITY = 'y9lfhlxwpo';
  function loadClarity() {
    try {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', CLARITY);
      // Clarity кажемо те саме, що й GA: аналітика дозволена, реклама ні.
      // Відвідувачам з ЄС без такого сигналу Clarity cookies не ставить
      // і сеанси записує в урізаному вигляді.
      window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    } catch (e) {}
  }

  // ── події (працюють лише після згоди) ───────────────────────────────
  function track(name, params) {
    try {
      if (read() !== 'granted') return;
      gtag('event', name, params || {});
    } catch (e) {}
  }
  window.syTrack = track;

  // ── джерело залучення ─────────────────────────────────────────────
  // Лендінг і застосунок для браузера — різні сайти. Коли людина тисне «Створити
  // запит», застосунок бачить лише «прийшов із see-you.app», а справжнє джерело
  // (пошук, реклама, посилання в месенджері) губиться саме тут. Тому дописуємо
  // його до посилань на застосунок, а той зберігає разом із реєстрацією.
  //
  // Без згоди нічого не зберігаємо: передаємо лише те, що видно на поточній
  // сторінці. Зі згодою — памʼятаємо перший дотик у межах вкладки, щоб він
  // пережив переходи між сторінками лендінгу.
  var TOUCH_KEY = 'sy_touch';
  var pageTouch = (function () {
    var src = '', med = '', cmp = '', ref = '';
    try {
      var q = new URLSearchParams(location.search);
      src = q.get('utm_source') || '';
      med = q.get('utm_medium') || '';
      cmp = q.get('utm_campaign') || '';
    } catch (e) {}
    try {
      if (document.referrer) {
        var host = new URL(document.referrer).hostname;
        if (host !== location.hostname) ref = host;
      }
    } catch (e) {}
    return { src: src, med: med, cmp: cmp, ref: ref, lp: location.pathname };
  })();

  function currentTouch() {
    if (read() !== 'granted') return pageTouch;
    try {
      var saved = sessionStorage.getItem(TOUCH_KEY);
      if (saved) return JSON.parse(saved);
      sessionStorage.setItem(TOUCH_KEY, JSON.stringify(pageTouch));
    } catch (e) {}
    return pageTouch;
  }
  currentTouch();

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    if ((a.getAttribute('href') || '').indexOf(APP) === -1) return;
    try {
      var t = currentTouch();
      var u = new URL(a.href);
      if (t.src) u.searchParams.set('sy_src', String(t.src).slice(0, 120));
      if (t.med) u.searchParams.set('sy_med', String(t.med).slice(0, 60));
      if (t.cmp) u.searchParams.set('sy_cmp', String(t.cmp).slice(0, 120));
      if (t.ref) u.searchParams.set('sy_ref', String(t.ref).slice(0, 300));
      if (t.lp) u.searchParams.set('sy_lp', String(t.lp).slice(0, 300));
      a.href = u.toString();
    } catch (e) {}
  }, true);

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a,button') : null;
    if (!a) return;
    var href = (a.getAttribute('href') || '');
    var label = (a.textContent || '').trim().slice(0, 60);
    var where = location.pathname;

    if (href.indexOf('role=customer') > -1) track('click_order', { label: label, page: where });
    else if (href.indexOf('performer-application') > -1 || href.indexOf('/vykonavtsyam') > -1 || href.indexOf('role=performer') > -1) track('click_earn', { label: label, page: where });
    else if (href.indexOf(APP) > -1) track('click_app', { label: label, page: where });
    else if (href.indexOf('mailto:') === 0) track('click_email', { page: where });
  }, true);

  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (d && d.tagName === 'DETAILS' && d.open) {
      var q = d.querySelector('summary');
      track('faq_open', { question: q ? q.textContent.trim().slice(0, 90) : '' });
    }
  }, true);

  // ── банер згоди ─────────────────────────────────────────────────────
  var box = null;

  function decide(ok) {
    save(ok ? 'granted' : 'denied');
    if (ok) {
      gtag('consent', 'update', { analytics_storage: 'granted' });
      load();
    }
    else {
      // Відмова після згоди: GA вже міг завантажитись, тож відкликаємо явно,
      // вимикаємо збір і прибираємо його cookies — не лише ховаємо банер.
      gtag('consent', 'update', { analytics_storage: 'denied' });
      window['ga-disable-' + GA] = true;
      // Clarity теж: відкликаємо згоду, а нижче прибираємо і його cookies.
      try { if (window.clarity) window.clarity('consent', false); } catch (e) {}
      try {
        document.cookie.split(';').forEach(function (c) {
          var n = c.split('=')[0].trim();
          if (n.indexOf('_ga') === 0 || n === '_clck' || n === '_clsk') {
            document.cookie = n + '=; Max-Age=0; path=/';
            document.cookie = n + '=; Max-Age=0; path=/; domain=.' + location.hostname.replace(/^www\./, '');
          }
        });
      } catch (e) {}
    }
    if (box) { box.remove(); box = null; }
    // Якщо скрипти аналітики в цій вкладці вже працюють, перезавантажуємо сторінку:
    // після цього вони просто не підключаться, бо вибір «ні» уже збережено.
    if (!ok && loaded) setTimeout(function () { location.reload(); }, 300);
  }

  function banner() {
    if (box) return;
    box = document.createElement('div');
    box.className = 'sy-consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Згода на аналітику');
    box.innerHTML =
      '<p>Ми хочемо розуміти, які сторінки корисні, а де людям незручно. Для цього вмикаємо ' +
      'Google Analytics і запис сеансів Microsoft Clarity. ' +
      'Без вашої згоди вони не працюють і cookies не ставлять. ' +
      '<a href="/privacy">Політика конфіденційності</a></p>' +
      '<div><button type="button" class="ok">Прийняти</button>' +
      '<button type="button" class="no">Лише необхідні</button></div>';
    box.querySelector('.ok').addEventListener('click', function () { decide(true); });
    box.querySelector('.no').addEventListener('click', function () { decide(false); });
    document.body.appendChild(box);
  }

  // дозволяємо змінити вибір: <a href="#cookies"> або [data-cookies]
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-cookies], a[href="#cookies"]') : null;
    if (!t) return;
    e.preventDefault();
    banner();
  });

  function start() {
    if (isStaff()) return;
    var saved = read();
    if (saved === 'granted') {
      gtag('consent', 'update', { analytics_storage: 'granted' });
      load();
      return;
    }
    if (saved === 'denied') return;
    setTimeout(banner, 1200);   // не перекриваємо перший екран
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
