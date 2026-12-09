/* =========================================================
   EthioSync — Global site behavior (header, theme, mobile nav,
   homepage search/filter, footer year, PWA registration)
   ========================================================= */
(function(){
  "use strict";

  window.NT = window.NT || {};

  function getAssetBase(){
    var meta = document.querySelector('meta[name="ethiosync-base"]');
    if(meta && meta.content) return meta.content;
    return /\/(?:games|blog)\/[^/]*$/.test(location.pathname) ? '../' : '';
  }
  window.NT.assetBase = getAssetBase;

  /* ---------- Local SVG sprite icon helper ---------- */
  window.NT.icon = function(name, extraClass){
    var cls = 'es-ico' + (extraClass ? ' ' + extraClass : '');
    return '<i class="' + cls + '" aria-hidden="true"><svg class="es-svg"><use href="' + getAssetBase() + 'images/icons.svg#' + name + '"></use></svg></i>';
  };

  /* ---------- Theme toggle (persisted) ---------- */
  function initTheme(){
    var saved = null;
    try { saved = localStorage.getItem('nt-theme'); } catch(e){}
    var root = document.documentElement;
    if(saved === 'dark'){ root.setAttribute('data-theme','dark'); }
    var toggles = document.querySelectorAll('.theme-toggle');
    function sync(){
      var isDark = root.getAttribute('data-theme') === 'dark';
      toggles.forEach(function(btn){
        btn.innerHTML = isDark ? window.NT.icon('fa-sun') : window.NT.icon('fa-moon');
        var isAm = document.documentElement.lang === 'am';
        btn.setAttribute('aria-label', isAm ? (isDark ? 'ወደ ብሩህ ገጽታ ይቀይሩ' : 'ወደ ጨለማ ገጽታ ይቀይሩ') : (isDark ? 'Switch to light mode' : 'Switch to dark mode'));
      });
    }
    toggles.forEach(function(btn){
      btn.addEventListener('click', function(){
        var isDark = root.getAttribute('data-theme') === 'dark';
        if(isDark){
          root.removeAttribute('data-theme');
          try { localStorage.setItem('nt-theme','light'); } catch(e){}
        } else {
          root.setAttribute('data-theme','dark');
          try { localStorage.setItem('nt-theme','dark'); } catch(e){}
        }
        sync();
      });
    });
    sync();
  }

  /* ---------- Mobile nav ---------- */
  function initMobileNav(){
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.querySelector('.mobile-nav');
    if(!toggle || !nav) return;
    toggle.setAttribute('aria-expanded','false');
    function setClosed(){
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded','false');
      toggle.setAttribute('aria-label', document.documentElement.lang === 'am' ? 'ማውጫ ክፈት' : 'Open menu');
      toggle.innerHTML = window.NT.icon('fa-bars');
    }
    toggle.addEventListener('click', function(){
      nav.classList.toggle('open');
      var open = nav.classList.contains('open');
      toggle.setAttribute('aria-expanded', String(open));
      var isAm = document.documentElement.lang === 'am';
      toggle.setAttribute('aria-label', open ? (isAm ? 'ማውጫ ዝጋ' : 'Close menu') : (isAm ? 'ማውጫ ክፈት' : 'Open menu'));
      toggle.innerHTML = open ? window.NT.icon('fa-xmark') : window.NT.icon('fa-bars');
    });
    nav.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(e){
        if(a.classList.contains('nav-drop-btn')){ e.preventDefault(); return; }
        setClosed();
      });
    });
  }

  document.addEventListener('ethiosync:languagechange', function(){
    if(document.querySelectorAll('.theme-toggle').length) initThemeLabelsOnly();
  });
  function initThemeLabelsOnly(){
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    var isAm = document.documentElement.lang === 'am';
    document.querySelectorAll('.theme-toggle').forEach(function(btn){
      btn.setAttribute('aria-label', isAm ? (isDark ? 'ወደ ብሩህ ገጽታ ይቀይሩ' : 'ወደ ጨለማ ገጽታ ይቀይሩ') : (isDark ? 'Switch to light mode' : 'Switch to dark mode'));
    });
  }

  /* ---------- Footer year ---------- */
  function initFooterYear(){
    var el = document.getElementById('footer-year');
    if(el) el.textContent = new Date().getFullYear();
  }

  /* ---------- Toast helper (global) ---------- */
  window.NT.toast = function(msg, icon){
    var el = document.querySelector('.toast');
    if(!el){
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = (icon || window.NT.icon('fa-circle-check')) + ' <span></span>';
    el.querySelector('span').textContent = msg;
    el.classList.add('show');
    clearTimeout(window.__ntToastTimer);
    window.__ntToastTimer = setTimeout(function(){ el.classList.remove('show'); }, 2200);
  };

  window.NT.copyText = function(text, successMsg){
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){
        window.NT.toast(successMsg || 'Copied to clipboard');
      }).catch(function(){ fallbackCopy(text, successMsg); });
    } else {
      fallbackCopy(text, successMsg);
    }
  };
  function fallbackCopy(text, successMsg){
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy'); window.NT.toast(successMsg || 'Copied to clipboard'); }catch(e){}
    document.body.removeChild(ta);
  }

  window.NT.downloadText = function(filename, content, mime){
    var blob = new Blob([content], {type: mime || 'text/plain'});
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
  };

  /* ---------- Clear local preferences ---------- */
  window.NT.clearPreferences = function(){
    var keys = [
      'nt-theme',
      'ethiosync-language',
      'ethiosync-game-memory',
      'ethiosync-game-quiz',
      'ethiosync-game-months',
      'ethiosync-game-sound',
      'ethiosync-wordle-stats',
      'ethiosync-wordle-daily',
      'ethiosync-riddle-stats',
      'ethiosync-chrono-best',
      'ethiosync-fidel-best',
      'ethiosync-duel-best',
      'ethiosync-fx-cache'
    ];
    var removed = 0;
    try {
      keys.forEach(function(k){
        if(localStorage.getItem(k) !== null){
          localStorage.removeItem(k);
          removed++;
        }
      });
    } catch(e){}
    document.documentElement.removeAttribute('data-theme');
    document.querySelectorAll('.theme-toggle').forEach(function(btn){
      btn.innerHTML = window.NT.icon('fa-moon');
      btn.setAttribute('aria-label', 'Switch to dark mode');
    });
    return removed;
  };

  /* ---------- Homepage: search + category filter ---------- */
  function initHomeSearch(){
    var searchInputs = document.querySelectorAll('[data-tool-search]');
    var cards = document.querySelectorAll('.tool-card');
    var chips = document.querySelectorAll('.chip[data-cat]');
    var noResults = document.querySelector('.no-results');
    if(!cards.length) return;

    var activeCat = 'all';

    function syncChipState(activeButton){
      chips.forEach(function(c){
        var isSelected = c === activeButton;
        c.classList.toggle('active', isSelected);
        c.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      });
    }

    function cardMatchesQuery(card, q){
      if(!q) return true;
      var haystack = [
        card.getAttribute('data-name') || '',
        card.getAttribute('data-desc') || '',
        card.getAttribute('data-name-am') || '',
        card.getAttribute('data-desc-am') || '',
        card.getAttribute('data-keywords') || '',
        (card.querySelector('h3') ? card.querySelector('h3').textContent : ''),
        (card.querySelector('p') ? card.querySelector('p').textContent : '')
      ].join(' ').toLocaleLowerCase();
      return haystack.indexOf(q) !== -1;
    }

    function applyFilter(){
      var q = (searchInputs[0] ? searchInputs[0].value : '').trim().toLocaleLowerCase();
      var visibleCount = 0;
      cards.forEach(function(card){
        var cat = card.getAttribute('data-cat') || '';
        var matchCat = (activeCat === 'all') || (cat === activeCat);
        var matchQuery = cardMatchesQuery(card, q);
        var show = matchCat && matchQuery;
        card.style.display = show ? '' : 'none';
        if(show) visibleCount++;
      });
      if(noResults) noResults.style.display = visibleCount === 0 ? 'block' : 'none';
    }

    searchInputs.forEach(function(inp){
      inp.addEventListener('input', function(){
        searchInputs.forEach(function(other){ if(other !== inp) other.value = inp.value; });
        applyFilter();
      });
      var form = inp.closest('form');
      if(form) form.addEventListener('submit', function(e){ e.preventDefault(); applyFilter(); });
    });

    chips.forEach(function(chip){
      chip.setAttribute('aria-pressed', chip.classList.contains('active') ? 'true' : 'false');
      chip.addEventListener('click', function(){
        syncChipState(chip);
        activeCat = chip.getAttribute('data-cat') || 'all';
        applyFilter();
      });
    });

    document.addEventListener('ethiosync:languagechange', applyFilter);

    var hash = window.location.hash.replace('#','');
    if(hash.indexOf('cat-') === 0){
      var wantedCat = hash.replace('cat-','');
      var target = document.querySelector('.chip[data-cat="' + wantedCat + '"]');
      if(target){
        syncChipState(target);
        activeCat = wantedCat;
        setTimeout(function(){
          var grid = document.getElementById('all-tools');
          if(grid) grid.scrollIntoView({behavior:'smooth'});
        }, 100);
      }
    }

    applyFilter();
  }

  /* ---------- PWA install prompt + Service Worker ---------- */
  window.NT.installEvent = null;
  window.addEventListener('beforeinstallprompt', function(e){
    e.preventDefault();
    window.NT.installEvent = e;
    document.dispatchEvent(new CustomEvent('ethiosync:pwa-ready'));
  });
  window.NT.promptInstall = function(){
    if(!window.NT.installEvent) return Promise.resolve({ outcome: 'unavailable' });
    var promptEv = window.NT.installEvent;
    window.NT.installEvent = null;
    promptEv.prompt();
    return promptEv.userChoice || Promise.resolve({ outcome: 'accepted' });
  };

  function registerServiceWorker(){
    if(!('serviceWorker' in navigator)) return;
    if(location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    window.addEventListener('load', function(){
      var base = getAssetBase();
      navigator.serviceWorker.register(base + 'sw.js', { scope: base || './' }).catch(function(){});
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    initTheme();
    initMobileNav();
    initFooterYear();
    initHomeSearch();
    registerServiceWorker();
  });
})();

/* ---------- All Tools dropdown (desktop + mobile) ---------- */
(function(){
  function closeAll(){ document.querySelectorAll('.nav-item.open,.m-nav-item.open').forEach(function(el){ el.classList.remove('open'); }); }
  document.querySelectorAll('.nav-drop-btn').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      var item = btn.closest('.nav-item,.m-nav-item');
      var wasOpen = item.classList.contains('open');
      closeAll();
      if(!wasOpen) item.classList.add('open');
    });
  });
  document.addEventListener('click', function(e){
    if(!e.target.closest('.nav-item,.m-nav-item')) closeAll();
  });
})();

/* Re-apply category filter when hash changes (dropdown links) */
window.addEventListener('hashchange', function(){
  var hash = window.location.hash.replace('#','');
  if(hash.indexOf('cat-') === 0){
    var wantedCat = hash.replace('cat-','');
    var target = document.querySelector('.chip[data-cat="' + wantedCat + '"]');
    if(target) target.click();
  }
});
