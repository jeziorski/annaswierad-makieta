(function(){
  var html = document.documentElement;
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('menu');
  var trigger = document.querySelector('.nav__trigger');
  var mega = trigger ? document.getElementById(trigger.getAttribute('aria-controls')) : null;
  var megaLi = trigger ? trigger.closest('.nav__mega') : null;
  var waski = window.matchMedia('(max-width: 899px)');

  // ----- mega menu „Oferta” (ten sam przycisk rozwija grupę w szufladzie mobilnej) -----
  function megaOtwarte(){ return !!trigger && trigger.getAttribute('aria-expanded') === 'true'; }
  function ustawMega(otworz){ if (trigger) trigger.setAttribute('aria-expanded', otworz ? 'true' : 'false'); }
  if (trigger && mega) {
    trigger.addEventListener('click', function(){ ustawMega(!megaOtwarte()); });
    // kliknięcie poza panelem zamyka (tylko układ szeroki)
    document.addEventListener('click', function(e){
      if (!waski.matches && megaOtwarte() && !megaLi.contains(e.target)) ustawMega(false);
    });
    // wyjście fokusem z panelu zamyka (tylko układ szeroki)
    megaLi.addEventListener('focusout', function(e){
      if (waski.matches || !megaOtwarte()) return;
      if (e.relatedTarget && !megaLi.contains(e.relatedTarget)) ustawMega(false);
    });
  }

  // ----- szuflada na telefonie i tablecie -----
  var tlo = [document.querySelector('.skip'), document.querySelector('.brand'), document.querySelector('main'), document.querySelector('footer')];
  function szufladaOtwarta(){ return !!btn && btn.getAttribute('aria-expanded') === 'true'; }
  var pozycjaStrony = 0;
  function ustawSzuflade(otworz){
    if (!btn || !nav) return;
    var byla = szufladaOtwarta();
    if (otworz && !byla) pozycjaStrony = window.scrollY;
    btn.setAttribute('aria-expanded', otworz ? 'true' : 'false');
    nav.classList.toggle('is-open', otworz);
    html.classList.toggle('menu-otwarte', otworz);
    tlo.forEach(function(el){
      if (!el) return;
      if (otworz) el.setAttribute('inert', ''); else el.removeAttribute('inert');
    });
    // fokus w szufladzie nie może przesunąć strony pod spodem
    if (!otworz && byla) window.scrollTo({ top: pozycjaStrony, behavior: 'instant' });
    // na podstronach oferty grupa „Oferta” jest od razu rozwinięta
    ustawMega(otworz && !!trigger && trigger.hasAttribute('aria-current'));
  }
  function wSzufladzie(){
    var lista = [btn];
    nav.querySelectorAll('a[href], button').forEach(function(el){
      if (el.offsetParent !== null) lista.push(el);
    });
    return lista;
  }
  if (btn && nav) {
    btn.addEventListener('click', function(){ ustawSzuflade(!szufladaOtwarta()); });
    nav.addEventListener('click', function(e){
      if (!e.target.closest('a')) return;
      if (szufladaOtwarta()) ustawSzuflade(false); else ustawMega(false);
    });
    // fokus nie wychodzi poza przycisk „Menu” i szufladę
    document.addEventListener('keydown', function(e){
      var klawisz = e.key;
      if (klawisz !== 'Tab' || !szufladaOtwarta()) return;
      var lista = wSzufladzie();
      var pierwszy = lista[0], ostatni = lista[lista.length - 1];
      if (lista.indexOf(document.activeElement) === -1) { e.preventDefault(); pierwszy.focus(); }
      else if (e.shiftKey && document.activeElement === pierwszy) { e.preventDefault(); ostatni.focus(); }
      else if (!e.shiftKey && document.activeElement === ostatni) { e.preventDefault(); pierwszy.focus(); }
    });
    // zmiana szerokości okna: zaczynamy od stanu zamkniętego
    var przyZmianie = function(){ ustawSzuflade(false); ustawMega(false); };
    if (waski.addEventListener) waski.addEventListener('change', przyZmianie); else waski.addListener(przyZmianie);
  }

  document.addEventListener('keydown', function(e){
    var klawisz = e.key;
    if (klawisz !== 'Escape') return;
    if (szufladaOtwarta()) { ustawSzuflade(false); btn.focus({ preventScroll: true }); return; }
    if (megaOtwarte()) { ustawMega(false); trigger.focus(); }
  });

  // ----- spokojne wejście sekcji przy przewijaniu -----
  // Ukrywamy tylko to, co jest poniżej ekranu w chwili startu; bez JS i przy ograniczonym ruchu nic nie jest ukrywane.
  var bezRuchu = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!bezRuchu && 'IntersectionObserver' in window) {
    var cele = [];
    var ukryj = function(el, opoznienie){
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.style.setProperty('--opoznienie', opoznienie + 's');
      el.classList.add('wejscie');
      cele.push(el);
    };
    document.querySelectorAll('main > section').forEach(function(sekcja){
      var wrap = sekcja.querySelector(':scope > .wrap') || sekcja.querySelector(':scope > div') || sekcja;
      var dzieci = wrap === sekcja ? [sekcja] : Array.prototype.slice.call(wrap.children);
      dzieci.forEach(function(el, i){
        // kontener z kaskadą: jego elementy wchodzą po kolei, sam kontener zostaje widoczny
        if (el.matches('[data-kaskada]') || el.querySelector('[data-kaskada]')) return;
        ukryj(el, Math.min(i, 2) * 0.07);
      });
    });
    // kaskada: elementy listy wchodzą jeden po drugim (co 70 ms, najwyżej 6 kroków)
    document.querySelectorAll('main [data-kaskada]').forEach(function(lista){
      Array.prototype.slice.call(lista.children).forEach(function(el, i){ ukryj(el, Math.min(i, 6) * 0.07); });
    });
    var obserwator = new IntersectionObserver(function(wpisy){
      wpisy.forEach(function(w){
        if (!w.isIntersecting) return;
        w.target.classList.add('jest');
        obserwator.unobserve(w.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    cele.forEach(function(el){ obserwator.observe(el); });
    // skok do kotwicy albo fokus klawiaturą: pokazujemy od razu
    document.addEventListener('focusin', function(e){
      var el = e.target.closest ? e.target.closest('.wejscie') : null;
      if (el) el.classList.add('jest');
    });
  }

  // formularze makiety: walidacja przy polach, nic nie jest wysyłane
  document.querySelectorAll('form[data-makieta]').forEach(function(form){
    var msg = form.querySelector('.form-msg');
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var pierwszy = null;
      var grupy = {};
      form.querySelectorAll('[required]').forEach(function(pole){
        // pola wyboru (radio): jedna kontrola na całą grupę, komunikat ma id „<name>-blad”
        if (pole.type === 'radio') {
          if (grupy[pole.name]) return;
          grupy[pole.name] = true;
          var wybrane = form.querySelector('input[name="' + pole.name + '"]:checked');
          var bladG = document.getElementById(pole.name + '-blad');
          form.querySelectorAll('input[name="' + pole.name + '"]').forEach(function(r){ r.setAttribute('aria-invalid', wybrane ? 'false' : 'true'); });
          if (bladG) bladG.textContent = wybrane ? '' : bladG.getAttribute('data-komunikat');
          if (!wybrane && !pierwszy) pierwszy = pole;
          return;
        }
        var ok = pole.type === 'checkbox' ? pole.checked : (pole.value.trim() !== '' && pole.checkValidity());
        var blad = document.getElementById(pole.id + '-blad');
        pole.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (blad) blad.textContent = ok ? '' : blad.getAttribute('data-komunikat');
        if (!ok && !pierwszy) pierwszy = pole;
      });
      if (pierwszy) { if (msg) msg.textContent = ''; pierwszy.focus(); return; }
      if (msg) msg.textContent = form.getAttribute('data-sukces') || 'Dziękuję! To makieta, więc nic nie zostało wysłane.';
      form.reset();
      form.querySelectorAll('[aria-invalid]').forEach(function(pole){ pole.removeAttribute('aria-invalid'); });
    });
  });

  // ----- usługa wybrana z adresu: kontakt.html?usluga=szkolenie -----
  var usluga = null;
  try { usluga = new URLSearchParams(window.location.search).get('usluga'); } catch (e) {}
  if (usluga) {
    var opcja = document.querySelector('input[name="usluga"][value="' + usluga.replace(/[^a-z-]/g, '') + '"]');
    if (opcja) opcja.checked = true;
  }

  // ----- liczniki: liczba dochodzi do wartości zapisanej w HTML, gdy wchodzi w widok -----
  function liczba(v, miejsca, grupuj){
    var s = v.toFixed(miejsca).replace('.', ',');
    if (grupuj) s = s.replace(/^(\d+)/, function(c){ return c.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); });
    return s;
  }
  function policz(el){
    var tekst = el.textContent.trim();
    var cel = parseFloat(tekst.replace(/\s/g, '').replace(',', '.'));
    if (isNaN(cel)) return;
    var miejsca = (tekst.split(',')[1] || '').replace(/\D/g, '').length;
    var grupuj = /\d\s\d/.test(tekst);
    var od = parseFloat(el.getAttribute('data-od') || '0');
    var czytnik = document.createElement('span');
    czytnik.className = 'sr';
    czytnik.textContent = tekst;
    el.setAttribute('aria-hidden', 'true');
    el.parentNode.insertBefore(czytnik, el.nextSibling);
    var start = null, czas = 1200;
    function krok(t){
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / czas);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = liczba(od + (cel - od) * e, miejsca, grupuj);
      if (p < 1) { requestAnimationFrame(krok); return; }
      el.textContent = tekst;
      el.removeAttribute('aria-hidden');
      czytnik.remove();
    }
    el.textContent = liczba(od, miejsca, grupuj);
    requestAnimationFrame(krok);
  }
  if (!bezRuchu && 'IntersectionObserver' in window) {
    var obsLicznikow = new IntersectionObserver(function(wpisy){
      wpisy.forEach(function(w){
        if (!w.isIntersecting) return;
        obsLicznikow.unobserve(w.target);
        policz(w.target);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('[data-licznik]').forEach(function(el){
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) return; // widoczne od razu: bez liczenia
      obsLicznikow.observe(el);
    });
  }

  // ----- karuzele: przewijanie z przyciąganiem robi CSS; tu przyciski, strzałki, licznik i pasek -----
  document.querySelectorAll('[data-karuzela]').forEach(function(k){
    var tor = k.querySelector('.karuzela__tor');
    if (!tor) return;
    var slajdy = Array.prototype.slice.call(tor.children);
    var poz = k.querySelector('[data-poz]');
    var ile = k.querySelector('[data-ile]');
    var pasek = k.querySelector('.karuzela__pasek span');
    var wstecz = k.querySelector('[data-kierunek="-1"]');
    var dalej = k.querySelector('[data-kierunek="1"]');
    if (ile) ile.textContent = slajdy.length;
    slajdy.forEach(function(s, i){
      s.setAttribute('aria-roledescription', 'slajd');
      s.setAttribute('aria-label', (i + 1) + ' z ' + slajdy.length);
    });
    function poczatek(){ return tor.getBoundingClientRect().left + parseFloat(getComputedStyle(tor).paddingLeft || 0); }
    // odstęp na końcu toru: każdy slajd, także ostatni, może stanąć na początku toru,
    // więc „dalej” przesuwa zawsze o jeden slajd, a licznik rośnie o jeden (bez przeskoku na końcu)
    function dopasujKoniec(){
      var ostatni = slajdy[slajdy.length - 1];
      if (!ostatni) return;
      tor.style.paddingRight = '';
      var bazowy = parseFloat(getComputedStyle(tor).paddingRight || 0);
      var potrzebny = tor.clientWidth - parseFloat(getComputedStyle(tor).paddingLeft || 0) - ostatni.offsetWidth;
      if (potrzebny > bazowy) tor.style.paddingRight = Math.ceil(potrzebny) + 'px';
    }
    function najblizszy(){
      // slajd, który stoi najbliżej początku toru (licznik i nawigacja liczą tak samo)
      var p = poczatek(), najb = 0, min = Infinity;
      slajdy.forEach(function(s, i){
        var d = Math.abs(s.getBoundingClientRect().left - p);
        if (d < min) { min = d; najb = i; }
      });
      return najb;
    }
    var biezacyNr = -1;
    function odswiez(){
      var max = tor.scrollWidth - tor.clientWidth;
      var i = najblizszy();
      if (poz && i !== biezacyNr) poz.textContent = i + 1;
      biezacyNr = i;
      if (pasek) pasek.style.transform = 'scaleX(' + ((i + 1) / slajdy.length) + ')';
      if (wstecz) wstecz.setAttribute('aria-disabled', (i === 0 || tor.scrollLeft <= 2) ? 'true' : 'false');
      if (dalej) dalej.setAttribute('aria-disabled', (i === slajdy.length - 1 || tor.scrollLeft >= max - 2) ? 'true' : 'false');
    }
    function idz(kierunek){
      var j = Math.max(0, Math.min(slajdy.length - 1, najblizszy() + kierunek));
      tor.scrollBy({ left: slajdy[j].getBoundingClientRect().left - poczatek(), behavior: bezRuchu ? 'auto' : 'smooth' });
    }
    [wstecz, dalej].forEach(function(b){
      if (!b) return;
      b.addEventListener('click', function(){
        if (b.getAttribute('aria-disabled') === 'true') return;
        idz(parseInt(b.getAttribute('data-kierunek'), 10));
      });
    });
    tor.addEventListener('keydown', function(e){
      var klawisz = e.key;
      if (klawisz === 'ArrowRight') { e.preventDefault(); idz(1); }
      else if (klawisz === 'ArrowLeft') { e.preventDefault(); idz(-1); }
      else if (klawisz === 'Home') { e.preventDefault(); tor.scrollTo({ left: 0, behavior: bezRuchu ? 'auto' : 'smooth' }); }
      else if (klawisz === 'End') { e.preventDefault(); tor.scrollTo({ left: tor.scrollWidth, behavior: bezRuchu ? 'auto' : 'smooth' }); }
    });
    var czeka = false;
    tor.addEventListener('scroll', function(){
      if (czeka) return;
      czeka = true;
      requestAnimationFrame(function(){ czeka = false; odswiez(); });
    }, { passive: true });
    window.addEventListener('resize', function(){ dopasujKoniec(); odswiez(); });
    dopasujKoniec();
    odswiez();
  });

  // ----- wybór oferty: przełącznik „Jeśli…” (role zakładek dodaje skrypt; bez JS zwykła lista) -----
  document.querySelectorAll('[data-wybierz]').forEach(function(w){
    var lista = w.querySelector('.wybierz__lista');
    var karty = Array.prototype.slice.call(lista.querySelectorAll('button'));
    var panele = Array.prototype.slice.call(w.querySelectorAll('.wybierz__panel'));
    lista.setAttribute('role', 'tablist');
    karty.forEach(function(b, i){
      b.setAttribute('role', 'tab');
      b.id = 'wybierz-karta-' + i;
      b.setAttribute('aria-controls', panele[i].id);
      panele[i].setAttribute('role', 'tabpanel');
      panele[i].setAttribute('aria-labelledby', b.id);
      panele[i].tabIndex = 0;
    });
    function pokaz(i, fokus){
      karty.forEach(function(b, j){
        var tak = j === i;
        b.setAttribute('aria-selected', tak ? 'true' : 'false');
        b.tabIndex = tak ? 0 : -1;
        panele[j].hidden = !tak;
      });
      if (fokus) karty[i].focus();
    }
    karty.forEach(function(b, i){
      b.addEventListener('click', function(){ pokaz(i, false); });
      b.addEventListener('keydown', function(e){
        var n = karty.length, j = null, klawisz = e.key;
        if (klawisz === 'ArrowDown' || klawisz === 'ArrowRight') j = (i + 1) % n;
        else if (klawisz === 'ArrowUp' || klawisz === 'ArrowLeft') j = (i - 1 + n) % n;
        else if (klawisz === 'Home') j = 0;
        else if (klawisz === 'End') j = n - 1;
        if (j === null) return;
        e.preventDefault();
        pokaz(j, true);
      });
    });
    pokaz(0, false);
  });

  // ----- powiększenie grafiki w oknie dialogowym (bez JS link otwiera sam obraz) -----
  // Powiększenie oferujemy tylko wtedy, gdy oryginał jest wyraźnie większy (co najmniej 1,25 raza) od miniatury.
  // Inaczej miniatura zostaje zwykłym obrazem w naturalnym rozmiarze, bez linku i bez napisu „powiększ”.
  Array.prototype.slice.call(document.querySelectorAll('a[data-powieksz]')).forEach(function(a){
    var maly = a.querySelector('img');
    if (!maly) return;
    var oryginal = parseFloat(maly.getAttribute('width')) || maly.naturalWidth;
    var miniatura = maly.getBoundingClientRect().width;
    if (!oryginal || !miniatura || oryginal >= miniatura * 1.25) return;
    var span = document.createElement('span');
    span.className = a.className + ' zrzut--stale';
    var dopisek = a.querySelector('.sr');
    if (dopisek) dopisek.remove();
    while (a.firstChild) span.appendChild(a.firstChild);
    a.parentNode.replaceChild(span, a);
  });
  var doPowiekszenia = document.querySelectorAll('a[data-powieksz]');
  if (doPowiekszenia.length && window.HTMLDialogElement) {
    var okno = document.createElement('dialog');
    okno.className = 'powiekszenie';
    okno.innerHTML = '<div class="powiekszenie__ramka"><img src="" alt=""><p class="powiekszenie__opis" aria-hidden="true"></p><button class="btn btn--wino" type="button">Zamknij</button></div>';
    document.body.appendChild(okno);
    var oknoImg = okno.querySelector('img'), oknoOpis = okno.querySelector('.powiekszenie__opis'), oknoZamknij = okno.querySelector('button');
    var wyzwalacz = null, zamyka = false;
    var czasZamykania = bezRuchu ? 0 : 150;
    doPowiekszenia.forEach(function(a){
      a.addEventListener('click', function(e){
        e.preventDefault();
        wyzwalacz = a;
        var maly = a.querySelector('img');
        var opis = a.getAttribute('data-powieksz') || (maly ? maly.alt : '');
        oknoImg.src = a.getAttribute('href');
        oknoImg.alt = opis;
        oknoOpis.textContent = opis;
        okno.setAttribute('aria-label', 'Powiększenie: ' + opis);
        okno.classList.remove('is-closing');
        okno.showModal();
        requestAnimationFrame(function(){ okno.classList.add('is-open'); });
        oknoZamknij.focus();
      });
    });
    function zamknijOkno(){
      if (zamyka || !okno.open) return;
      zamyka = true;
      okno.classList.remove('is-open');
      okno.classList.add('is-closing');
      setTimeout(function(){
        okno.close();
        okno.classList.remove('is-closing');
        zamyka = false;
        if (wyzwalacz) wyzwalacz.focus();
      }, czasZamykania);
    }
    oknoZamknij.addEventListener('click', zamknijOkno);
    okno.addEventListener('cancel', function(e){ e.preventDefault(); zamknijOkno(); });
    okno.addEventListener('click', function(e){ if (e.target === okno) zamknijOkno(); });
    // pułapka fokusu: w oknie jest jeden element do obsługi, Tab zostaje na nim
    okno.addEventListener('keydown', function(e){
      if (e.key === 'Tab') { e.preventDefault(); oknoZamknij.focus(); }
    });
  }

  // ----- kurs: przyklejony pasek zapisu na telefonie, ukryty przy okładce i przy końcowym wezwaniu -----
  var pasekZapisu = document.querySelector('.kurs-pasek');
  if (pasekZapisu && 'IntersectionObserver' in window) {
    var widoczne = [];
    var obsPaska = new IntersectionObserver(function(wpisy){
      wpisy.forEach(function(w){
        var i = widoczne.indexOf(w.target);
        if (w.isIntersecting && i === -1) widoczne.push(w.target);
        if (!w.isIntersecting && i !== -1) widoczne.splice(i, 1);
      });
      var ukryty = widoczne.length > 0;
      pasekZapisu.classList.toggle('kurs-pasek--ukryty', ukryty);
      if (ukryty) pasekZapisu.setAttribute('inert', ''); else pasekZapisu.removeAttribute('inert');
    });
    [document.querySelector('main > .page-head'), document.getElementById('lista')].forEach(function(c){ if (c) obsPaska.observe(c); });
  }
})();
