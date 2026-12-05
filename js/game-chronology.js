/* Ethiopian History Timeline — Place historical milestones in exact chronological order */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function am() { return document.documentElement.lang === 'am'; }
  function t(en, amText) { return am() ? amText : en; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var EVENTS = [
    { year: -700, label: ['c. 700 BCE', 'ከክ.ል.በ 700 ገደማ'], title: ['Great Temple of Yeha built', 'የየሐ ታላቅ ቤተ መቅደስ ተገነባ'], desc: ['Early monumental ashlar stone sanctuary in northern Tigray.', 'በሰሜን ትግራይ የሚገኘው ጥንታዊ የድንጋይ መቅደስ።'] },
    { year: 330, label: ['c. 330 CE (322 EC)', '322 ዓ.ም. ገደማ'], title: ['King Ezana adopts Ge’ez vocalized script & Christianity', 'ንጉሥ ኢዛና የግዕዝ ፊደል አናባቢዎችን እና ክርስትናን ተቀበሉ'], desc: ['Aksumite inscriptions and gold coinage record the historic transition.', 'የአክሱም ጽሑፎች እና የወርቅ ሳንቲሞች ይህን ለውጥ ይመዘግባሉ።'] },
    { year: 525, label: ['c. 525 CE (517 EC)', '517 ዓ.ም. ገደማ'], title: ['Saint Yared composes Ethiopian liturgical chant', 'ቅዱስ ያሬድ የኢትዮጵያን ዜማ ደረሱ'], desc: ['Created the three liturgical modes: Ge’ez, Ezel, and Araray.', 'ግዕዝ፣ ዕዝል እና አራራይ የተባሉ ሦስት የዜማ ዓይነቶችን አዘጋጁ።'] },
    { year: 615, label: ['615 CE (607 EC)', '607 ዓ.ም.'], title: ['First Hijrah welcomed by Aksumite King Armah', 'የመጀመሪያዎቹ ሂጅራ ስደተኞች በአክሱም ተቀባይነት አገኙ'], desc: ['Early followers of Islam were granted sanctuary in Aksum.', 'ቀደምት የእስልምና ተከታዮች በአክሱም ጥበቃ ተደረገላቸው።'] },
    { year: 1181, label: ['c. 1181 CE (1173 EC)', '1173 ዓ.ም. ገደማ'], title: ['King Lalibela begins rock-hewn churches at Roha', 'ንጉሥ ላሊበላ ውቅር አብያተ ክርስቲያናትን መፈልፈል ጀመሩ'], desc: ['Eleven monolithic churches carved downward from living volcanic tuff.', 'አሥራ አንድ ውቅር አብያተ ክርስቲያናት ከአንድ ወጥ ድንጋይ ተፈለፈሉ።'] },
    { year: 1270, label: ['1270 CE (1262 EC)', '1262 ዓ.ም.'], title: ['Yekuno Amlak restores the Solomonic dynasty', 'ይኩኖ አምላክ የሰሎሞናዊ ሥርወ መንግሥትን አደሱ'], desc: ['Ended the Zagwe period and inaugurated centuries of Solomonic rule.', 'የዛግዌ ዘመን አብቅቶ የሰሎሞናዊ ሥርወ መንግሥት ተጀመረ።'] },
    { year: 1434, label: ['1434 CE (1426 EC)', '1426 ዓ.ም.'], title: ['Reign of Emperor Zara Yaqob begins', 'የአጼ ዘርዓ ያዕቆብ ዘመነ መንግሥት ተጀመረ'], desc: ['Major era of literary flowering, monastery schools, and church reform.', 'የጽሑፍ እና የትምህርት እድገት ዘመን ነበር።'] },
    { year: 1636, label: ['1636 CE (1628 EC)', '1628 ዓ.ም.'], title: ['Emperor Fasilides establishes Gondar as capital', 'አጼ ፋሲለደስ ጎንደርን ዋና ከተማ አደረጉ'], desc: ['Stone castles of Fasil Ghebbi turned Gondar into an imperial seat.', 'የፋሲል ግቢ ቤተ መንግሥቶች ጎንደርን ማዕከላዊ መዲና አደረጓት።'] },
    { year: 1855, label: ['1855 CE (1847 EC)', '1847 ዓ.ም.'], title: ['Tewodros II reunifies highland Ethiopia', 'አጼ ቴዎድሮስ ዳግማዊ ዘመነ መሳፍንትን ጨረሱ'], desc: ['Closed the decentralized Era of the Princes (Zemene Mesafint).', 'የዘመነ መሳፍንትን መከፋፈል አበቁ።'] },
    { year: 1886, label: ['1886 CE (1879 EC)', '1879 ዓ.ም.'], title: ['Empress Taytu names and founds Addis Ababa', 'እቴጌ ጣይቱ አዲስ አበባን ሰየሙ እና መሠረቱ'], desc: ['Settled near the Filwoha hot springs south of Entoto ridge.', 'ከእንጦጦ በስተደቡብ በፍልውኃ አቅራቢያ ከተማዋን መሠረቱ።'] },
    { year: 1896, label: ['1896 CE (Yekatit 23, 1888 EC)', 'የካቲት 23 ቀን 1888 ዓ.ም.'], title: ['Ethiopian victory at the Battle of Adwa', 'የኢትዮጵያ ድል በዓድዋ ጦርነት'], desc: ['Forces led by Menelik II and Taytu preserved Ethiopian sovereignty.', 'በአጼ ምኒልክ እና እቴጌ ጣይቱ መሪነት የኢትዮጵያ ሉዓላዊነት ተጠበቀ።'] },
    { year: 1905, label: ['1905 CE (1897 EC)', '1897 ዓ.ም.'], title: ['Bank of Abyssinia opens in Addis Ababa', 'የአቢሲኒያ ባንክ በአዲስ አበባ ተከፈተ'], desc: ['Introduced Ethiopia’s first modern chartered commercial banking office.', 'በኢትዮጵያ የመጀመሪያውን ዘመናዊ ባንክ አስተዋወቀ።'] },
    { year: 1923, label: ['1923 CE (1916 EC)', '1916 ዓ.ም.'], title: ['Ethiopia joins the League of Nations', 'ኢትዮጵያ የዓለም መንግሥታት ማኅበር አባል ሆነች'], desc: ['Became an internationally recognized founding member state of global diplomacy.', 'ዓለም አቀፍ ዲፕሎማሲያዊ እውቅና ያለው አባል ሀገር ሆነች።'] },
    { year: 1945, label: ['1945 CE (1938 EC)', '1938 ዓ.ም.'], title: ['Ethiopian Airlines founded', 'የኢትዮጵያ አየር መንገድ ተመሠረተ'], desc: ['Launched scheduled international flights starting in 1946.', 'በአፍሪካ ቀዳሚ የሆነው አየር መንገድ በረራ ጀመረ።'] },
    { year: 1963, label: ['1963 CE (1955 EC)', '1955 ዓ.ም.'], title: ['Organization of African Unity (OAU) founded in Addis Ababa', 'የአፍሪካ አንድነት ድርጅት (OAU) በአዲስ አበባ ተመሠረተ'], desc: ['Thirty-two independent African states signed the OAU Charter at Africa Hall.', '32 ነጻ የአፍሪካ ሀገራት የድርጅቱን ቻርተር በአፍሪካ አዳራሽ ፈረሙ።'] },
    { year: 1974, label: ['1974 CE (1967 EC)', '1967 ዓ.ም.'], title: ['Discovery of “Lucy” (Dinkinesh) in Afar', 'ድንቅነሽ (ሉሲ) በአፋር ተገኘች'], desc: ['3.2-million-year-old Australopithecus afarensis fossil uncovered at Hadar.', 'የ3.2 ሚሊዮን ዓመት ቅሪተ አካል በሐዳር ተገኘ።'] },
    { year: 2013, label: ['2013 CE (2006 EC)', '2006 ዓ.ም.'], title: ['Meskel Festival inscribed by UNESCO', 'የመስቀል በዓል በዩኔስኮ ተመዘገበ'], desc: ['Recognized as Intangible Cultural Heritage of Humanity.', 'የማይዳሰስ የሰው ልጅ ባሕላዊ ቅርስ ሆኖ ተመዘገበ።'] }
  ];

  var BEST_KEY = 'ethiosync-chrono-best';
  var state = {
    deck: [],
    placed: [],
    current: null,
    lives: 3,
    score: 0,
    streak: 0,
    over: false
  };

  function getBest() {
    try { var n = Number(localStorage.getItem(BEST_KEY)); return Number.isFinite(n) && n > 0 ? n : null; }
    catch (e) { return null; }
  }
  function saveBest(val) {
    var prev = getBest();
    if (prev === null || val > prev) {
      try { localStorage.setItem(BEST_KEY, String(val)); } catch (e) {}
    }
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function startGame() {
    var shuffled = shuffle(EVENTS);
    state.placed = [shuffled[0]];
    state.deck = shuffled.slice(1);
    state.current = state.deck.shift();
    state.lives = 3;
    state.score = 0;
    state.streak = 0;
    state.over = false;
    $('c-status').textContent = t(
      'Place the active event card in its right chronological position.',
      'የቀረበውን ታሪካዊ ክስተት በትክክለኛው የጊዜ ቦታ ላይ ያስቀምጡ።'
    );
    render();
  }

  function placeAt(slotIdx) {
    if (state.over || !state.current) return;
    var card = state.current;
    var prev = slotIdx > 0 ? state.placed[slotIdx - 1] : null;
    var next = slotIdx < state.placed.length ? state.placed[slotIdx] : null;
    var valid = (!prev || card.year >= prev.year) && (!next || card.year <= next.year);

    // Always insert into true sorted position so player learns exact history
    state.placed.push(card);
    state.placed.sort(function (a, b) { return a.year - b.year; });

    if (valid) {
      state.streak++;
      state.score += 10 + (state.streak - 1) * 2;
      saveBest(state.score);
      $('c-status').textContent = t(
        'Exact! ' + card.title[0] + ' (' + card.label[0] + ').',
        'ትክክል! ' + card.title[1] + ' (' + card.label[1] + ')።'
      );
    } else {
      state.lives--;
      state.streak = 0;
      $('c-status').textContent = t(
        'Placed in ' + card.label[0] + ' instead (' + card.title[0] + ').',
        'ትክክለኛው ጊዜ ' + card.label[1] + ' ነበር (' + card.title[1] + ')።'
      );
    }

    if (state.lives <= 0 || state.deck.length === 0) {
      state.over = true;
      state.current = null;
      saveBest(state.score);
      $('c-status').textContent = state.lives > 0
        ? t('Timeline complete! Final score: ' + state.score, 'ሁሉም ክስተቶች ተደራጅተዋል! ጠቅላላ ነጥብ፡ ' + state.score)
        : t('Out of lives! Final score: ' + state.score, 'ዕድሎች አልቀዋል! ጠቅላላ ነጥብ፡ ' + state.score);
    } else {
      state.current = state.deck.shift();
    }
    render();
  }

  function render() {
    $('c-score').textContent = state.score;
    $('c-placed').textContent = state.placed.length + '/' + EVENTS.length;
    $('c-lives').textContent = state.lives + '/3';
    var best = getBest();
    $('c-best').textContent = best === null ? '—' : best;

    var cardEl = $('c-active-card');
    if (state.current && !state.over) {
      cardEl.hidden = false;
      cardEl.innerHTML =
        '<div class="article-kicker">' + t('Place this milestone', 'ይህን ክስተት ያስቀምጡ') + '</div>' +
        '<h3>' + esc(state.current.title[am() ? 1 : 0]) + '</h3>' +
        '<p>' + esc(state.current.desc[am() ? 1 : 0]) + '</p>';
    } else {
      cardEl.hidden = true;
    }

    $('c-restart').hidden = !state.over;

    var track = $('c-track');
    track.innerHTML = '';

    for (var i = 0; i <= state.placed.length; i++) {
      if (!state.over) {
        (function (slot) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'chrono-slot-btn';
          if (slot === 0) {
            btn.textContent = t('↑ Place BEFORE ' + state.placed[0].label[0], '↑ ከ ' + state.placed[0].label[1] + ' በፊት አስቀምጥ');
          } else if (slot === state.placed.length) {
            btn.textContent = t('↓ Place AFTER ' + state.placed[slot - 1].label[0], '↓ ከ ' + state.placed[slot - 1].label[1] + ' በኋላ አስቀምጥ');
          } else {
            btn.textContent = t('↔ Place BETWEEN ' + state.placed[slot - 1].label[0] + ' and ' + state.placed[slot].label[0], '↔ በ ' + state.placed[slot - 1].label[1] + ' እና ' + state.placed[slot].label[1] + ' መካከል አስቀምጥ');
          }
          btn.addEventListener('click', function () { placeAt(slot); });
          track.appendChild(btn);
        })(i);
      }

      if (i < state.placed.length) {
        var ev = state.placed[i];
        var row = document.createElement('div');
        row.className = 'chrono-placed-item';
        row.innerHTML =
          '<div><strong>' + esc(ev.title[am() ? 1 : 0]) + '</strong><div style="font-size:.82rem;color:var(--text-dim);">' + esc(ev.desc[am() ? 1 : 0]) + '</div></div>' +
          '<span class="chrono-year">' + esc(ev.label[am() ? 1 : 0]) + '</span>';
        track.appendChild(row);
      }
    }
  }

  $('c-restart').addEventListener('click', startGame);
  document.addEventListener('ethiosync:languagechange', render);
  startGame();
})();
