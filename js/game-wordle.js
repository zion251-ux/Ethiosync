/* EthioWordle — 5-letter Ethiopia heritage & culture Wordle (Daily + Practice modes) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function am() { return document.documentElement.lang === 'am'; }
  function t(en, amText) { return am() ? amText : en; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var WORDS = [
    { w: 'ADDIS', clue: ['Ethiopia’s capital city founded in 1886.', 'በ1879 ዓ.ም. የተመሠረተችው የኢትዮጵያ ዋና ከተማ።'], note: ['Addis Ababa means “New Flower” in Amharic.', 'አዲስ አበባ ማለት በአማርኛ “አዲስ አበባ” ማለት ነው።'] },
    { w: 'AKSUM', clue: ['Ancient northern kingdom famed for tall granite stelae.', 'በትላልቅ ሐውልቶች የሚታወቀው ጥንታዊ የሰሜን ኢትዮጵያ መንግሥት።'], note: ['The Aksumite Empire minted gold coins from the 3rd century CE.', 'የአክሱም ንጉሠ ነገሥት መንግሥት ከ3ኛው ክፍለ ዘመን ጀምሮ የወርቅ ሳንቲም ያትም ነበር።'] },
    { w: 'AWASH', clue: ['Major river flowing northeast through the Rift Valley.', 'በስምጥ ሸለቆ በኩል የሚፈስ ታዋቂ የኢትዮጵያ ወንዝ።'], note: ['The Lower Awash valley preserves famous paleoanthropological discoveries.', 'የታችኛው አዋሽ ሸለቆ ታዋቂ የሰው ዘር ቅሪተ አካላት መገኛ ነው።'] },
    { w: 'BUNNA', clue: ['The Amharic word for roasted Arabica coffee.', 'የኢትዮጵያ ባሕላዊ ቡና ስም በአማርኛ።'], note: ['Ethiopian coffee ceremonies traditionally serve three rounds: Abol, Tona, and Bereka.', 'የኢትዮጵያ ቡና ሥነ ሥርዓት አቦል፣ ቶና እና በረካ የተባሉ ሦስት ዙሮች አሉት።'] },
    { w: 'DORZE', clue: ['Southern highland community renowned for woven bamboo huts and cotton cloth.', 'በሸማ ሥራ እና በቀርከሃ ጎጆዎች የሚታወቅ የደቡብ ኢትዮጵያ ማኅበረሰብ።'], note: ['Dorze weavers create intricate patterned shammas near Arba Minch.', 'የዶርዜ ሸማኔዎች በአርባ ምንጭ አቅራቢያ ውብ ጥበባዊ ልብሶችን ይሠራሉ።'] },
    { w: 'ETHIO', clue: ['Common prefix meaning Ethiopian heritage or origin.', 'የኢትዮጵያን ቅርስ እና ማንነት የሚገልጽ አጭር ቃል።'], note: ['Derived from the classical Greek Aethiopia.', 'ከጥንታዊ ግሪክ ቃል የመጣ መጠሪያ ነው።'] },
    { w: 'GENNA', clue: ['Ethiopian Christmas celebrated on Tahsas 29.', 'በታኅሣሥ 29 የሚከበረው የኢትዮጵያ የልደት በዓል።'], note: ['Also the name of a traditional wooden hockey-like stick game.', 'ከበዓሉ በተጨማሪ የባሕላዊ የገና ጨዋታ ስም ነው።'] },
    { w: 'GIBBI', clue: ['Historic walled imperial palace compound.', 'ታሪካዊ የቤተ መንግሥት ግቢ መጠሪያ።'], note: ['Used for royal compounds in both Gondar and Addis Ababa.', 'በጎንደር እና በአዲስ አበባ ላሉ የቤተ መንግሥት ግቢዎች ያገለግላል።'] },
    { w: 'GOMEN', clue: ['Traditional sauteed Ethiopian collard greens dish.', 'በኢትዮጵያ ምግብ ላይ የሚቀርብ የተሰራ ጎመን።'], note: ['Often paired with shiro or kitfo on an injera platter.', 'ብዙ ጊዜ ከሽሮ ወይም ከክትፎ ጋር በእንጀራ ላይ ይቀርባል።'] },
    { w: 'HARAR', clue: ['Eastern walled city famous for Jugol’s 82 historic mosques.', 'በጁጎል ግንብ እና በታሪካዊ መስጊዶቿ የምትታወቅ የምሥራቅ ኢትዮጵያ ከተማ።'], note: ['Harar Jugol is a UNESCO World Heritage site in eastern Ethiopia.', 'የሐረር ጁጎል በዩኔስኮ የተመዘገበ የዓለም ቅርስ ነው።'] },
    { w: 'HIDAR', clue: ['The third month of the Ethiopian calendar.', 'የኢትዮጵያ ቀን መቁጠሪያ ሦስተኛው ወር።'], note: ['Hidar spans roughly mid-November to early December.', 'ኅዳር ከኖቬምበር አጋማሽ እስከ ዲሴምበር መጀመሪያ ይውላል።'] },
    { w: 'HYENA', clue: ['Nocturnal wildlife famously hand-fed outside Harar’s walls.', 'ከሐረር ግንብ ውጭ በእጅ የሚመገብ ታዋቂ እንስሳ።'], note: ['Harar’s hyena feeding tradition dates back generations.', 'በሐረር ጅብን የመመገብ ልማድ ለትውልዶች የቆየ ባሕል ነው።'] },
    { w: 'KAFFA', clue: ['Southwestern highland region celebrated as coffee’s birthplace.', 'የቡና መገኛ የሆነው የደቡብ ምዕራብ ኢትዮጵያ ክልል።'], note: ['Montane cloud forests in Kaffa still shelter wild Coffea arabica.', 'በከፋ ደኖች ውስጥ የተፈጥሮ ቡና ዛፎች እስከ ዛሬ ይገኛሉ።'] },
    { w: 'KIRAR', clue: ['Traditional five- or six-stringed Ethiopian plucked lyre.', 'ባለ አምስት ወይም ስድስት ክር ባሕላዊ የኢትዮጵያ የሙዚቃ መሣሪያ።'], note: ['Often tuned to Ethiopian qenet modes such as Tizita and Bati.', 'ብዙ ጊዜ በትዝታ እና ባቲ የኢትዮጵያ ቅኝቶች ይቃኛል።'] },
    { w: 'KITFO', clue: ['Finely minced beef dish seasoned with mitmita and niter kibbeh.', 'በሚጥሚጣ እና በንጹሕ ቅቤ የሚዘጋጅ ታዋቂ የኢትዮጵያ ምግብ።'], note: ['Commonly served with ayib cheese and gomen.', 'ብዙ ጊዜ ከአይብ እና ከጎመን ጋር ይቀርባል።'] },
    { w: 'MESOB', clue: ['Woven colorful basket table used for shared injera meals.', 'ለጋራ የእንጀራ ማዕድ የሚያገለግል በቀለማት የተሠራ ባሕላዊ መሶብ።'], note: ['Eating together from one mesob symbolizes community and hospitality.', 'ከአንድ መሶብ አብሮ መብላት አንድነትን እና እንግዳ ተቀባይነትን ያሳያል።'] },
    { w: 'MISIR', clue: ['Amharic name for spiced red lentil stew ingredients.', 'በምሥር ወጥ ውስጥ የሚገቡ ቀይ ምሥሮች።'], note: ['Misir wot is a staple fasting dish during Ethiopian Orthodox fasts.', 'ምሥር ወጥ በጾም ወቅቶች ዋነኛ የማዕድ ምግብ ነው።'] },
    { w: 'MITAD', clue: ['Flat circular clay griddle used to bake injera.', 'እንጀራ ለመጋገር የሚያገለግል ክብ የሸክላ ምጣድ።'], note: ['Modern kitchens now also use electric mitads alongside clay ones.', 'ዘመናዊ ኩሽናዎች ከሸክላው በተጨማሪ የኤሌክትሪክ ምጣድ ይጠቀማሉ።'] },
    { w: 'NEGUS', clue: ['Ge’ez and Amharic royal title meaning king or sovereign.', 'ንጉሥ ወይም ገዥ ማለት የሆነ የግዕዝ እና አማርኛ ማዕረግ።'], note: ['The imperial title Negusa Nagast translates to “King of Kings.”', 'ንጉሠ ነገሥት ማለት የነገሥታት ንጉሥ ማለት ነው።'] },
    { w: 'SELAM', clue: ['Everyday greeting in Amharic meaning peace or hello.', 'በአማርኛ ሰላም ወይም ሰላምታ ማለት ነው።'], note: ['Shared root with peace greetings across Semitic languages.', 'በሴማዊ ቋንቋዎች ውስጥ ተመሳሳይ የሰላም ሥር ያለው ቃል ነው።'] },
    { w: 'SHAMA', clue: ['Hand-woven cotton garment traditionally draped over the shoulders.', 'በእጅ የሚሠራ ባሕላዊ የጥጥ ሸማ ልብስ።'], note: ['Often edged with colorful tibeb woven borders.', 'ብዙ ጊዜ በቀለማት ባሸበረቀ የጥበብ ጠርዝ ይጌጣል።'] },
    { w: 'SHEWA', clue: ['Historic central Ethiopian plateau province.', 'ታሪካዊው የመካከለኛው ኢትዮጵያ ክፍለ ሀገር።'], note: ['Addis Ababa sits in the southern highlands of historic Shewa.', 'አዲስ አበባ በታሪካዊው ሸዋ ደጋማ ክፍል ላይ ትገኛለች።'] },
    { w: 'SHIRO', clue: ['Roasted spiced chickpea flour stew, beloved across Ethiopia.', 'ከሽምብራ ዱቄት የሚዘጋጅ ተወዳጅ የኢትዮጵያ ወጥ።'], note: ['Tagamino shiro bubbles to the table in a hot clay pot.', 'ተጋቢኖ ሽሮ በጋለ የሸክላ ድስት ውስጥ ሲፈላ ይቀርባል።'] },
    { w: 'SIMEN', clue: ['High northern mountain range home to Ras Dashen.', 'ራስ ዳሽን የሚገኝበት የሰሜን ኢትዮጵያ ተራራማ ሰንሰለት።'], note: ['Simien Mountains National Park shelters the Walia ibex and Gelada.', 'የሰሜን ተራሮች ብሔራዊ ፓርክ የዋልያ አይቤክስ እና ጭላዳ መኖሪያ ነው።'] },
    { w: 'WALIA', clue: ['Endemic mountain ibex found only in Ethiopia’s Simien peaks.', 'በኢትዮጵያ ሰሜን ተራሮች ብቻ የሚገኘው ብርቅዬ ዋልያ።'], note: ['Symbol of Ethiopian wildlife conservation and national pride.', 'የኢትዮጵያ የዱር እንስሳት ጥበቃ ምልክት ነው።'] },
    { w: 'ZEMEN', clue: ['Amharic word meaning era, age, season, or epoch.', 'በአማርኛ ዘመን፣ ወቅት ወይም ዓመት ማለት ነው።'], note: ['Also used in Enkutatash New Year greetings like Melkam Addis Zemen.', 'እንደ መልካም አዲስ ዘመን ባሉ የአዲስ ዓመት ሰላምታዎች ውስጥ ይገኛል።'] },
    { w: 'ZIWAY', clue: ['Freshwater Rift Valley lake south of Addis Ababa.', 'ከአዲስ አበባ በስተደቡብ የሚገኘው የስምጥ ሸለቆ ዝዋይ ሐይቅ።'], note: ['Its islands preserve ancient monastic manuscripts.', 'በሐይቁ ደሴቶች ውስጥ ጥንታዊ የብራና መጻሕፍት ይገኛሉ።'] },
    { w: 'ZURIA', clue: ['Traditional woven border pattern along a Habesha kemis dress.', 'በሐበሻ ቀሚስ ዙሪያ የሚሠራው ባሕላዊ የጥበብ ጠርዝ።'], note: ['Patterns vary across Gondar, Gojjam, Tigray, and southern regions.', 'የጥበብ ቅርጾቹ እንደየክልሉ ባሕል ይለያያሉ።'] },
    { w: 'DEBRE', clue: ['Ge’ez word for mountain or hilltop monastery.', 'ተራራ ወይም ገዳም ማለት የሆነ የግዕዝ ቃል።'], note: ['Appears in historic names like Debre Damo, Debre Libanos, and Debre Birhan.', 'እንደ ደብረ ዳሞ፣ ደብረ ሊባኖስ እና ደብረ ብርሃን ባሉ ታሪካዊ ስሞች ውስጥ ይገኛል።'] },
    { w: 'TIGRE', clue: ['Northern Ethiopian & Eritrean language/heritage root.', 'የሰሜን ኢትዮጵያ ታሪካዊ ቋንቋ እና ባሕል ስም።'], note: ['Closely connected to classical Ge’ez heritage.', 'ከጥንታዊው የግዕዝ ቅርስ ጋር የቅርብ ትስስር አለው።'] }
  ];

  var KB_ROWS = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK']
  ];

  var STATS_KEY = 'ethiosync-wordle-stats';
  var DAILY_KEY = 'ethiosync-wordle-daily';
  var audioCtx = null;

  function loadStats() {
    try {
      var raw = JSON.parse(localStorage.getItem(STATS_KEY) || '{}');
      return {
        played: Number(raw.played) || 0,
        won: Number(raw.won) || 0,
        streak: Number(raw.streak) || 0,
        maxStreak: Number(raw.maxStreak) || 0
      };
    } catch (e) {
      return { played: 0, won: 0, streak: 0, maxStreak: 0 };
    }
  }
  function saveStats(s) {
    try { localStorage.setItem(STATS_KEY, JSON.stringify(s)); } catch (e) {}
  }

  function addisDateKey() {
    try {
      var parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Addis_Ababa',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(new Date());
      return parts;
    } catch (e) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function dailyIndex(dateStr) {
    var hash = 0;
    for (var i = 0; i < dateStr.length; i++) {
      hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
    }
    return hash % WORDS.length;
  }

  function soundOn() {
    try { return localStorage.getItem('ethiosync-game-sound') !== 'off'; } catch (e) { return true; }
  }
  function tone(kind) {
    if (!soundOn()) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var notes = kind === 'win' ? [523, 659, 784] : kind === 'bad' ? [190] : [440];
      notes.forEach(function (f, i) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain(), at = audioCtx.currentTime + i * 0.08;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.06, at + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(at); o.stop(at + 0.13);
      });
    } catch (e) {}
  }

  var state = {
    mode: 'daily',
    dateKey: addisDateKey(),
    targetObj: WORDS[0],
    guesses: [],
    current: '',
    status: 'playing', // playing | won | lost
    clueShown: false,
    practiceHistory: []
  };

  function scoreGuess(guess, target) {
    var res = ['absent', 'absent', 'absent', 'absent', 'absent'];
    var rem = {};
    for (var i = 0; i < 5; i++) {
      if (guess[i] === target[i]) {
        res[i] = 'correct';
      } else {
        rem[target[i]] = (rem[target[i]] || 0) + 1;
      }
    }
    for (var j = 0; j < 5; j++) {
      if (res[j] === 'correct') continue;
      if (rem[guess[j]] > 0) {
        res[j] = 'present';
        rem[guess[j]]--;
      }
    }
    return res;
  }

  function keyRank(s) { return s === 'correct' ? 3 : s === 'present' ? 2 : s === 'absent' ? 1 : 0; }

  function saveDailyProgress() {
    if (state.mode !== 'daily') return;
    try {
      localStorage.setItem(DAILY_KEY, JSON.stringify({
        dateKey: state.dateKey,
        guesses: state.guesses,
        status: state.status,
        clueShown: state.clueShown
      }));
    } catch (e) {}
  }

  function initDaily() {
    state.mode = 'daily';
    state.dateKey = addisDateKey();
    state.targetObj = WORDS[dailyIndex(state.dateKey)];
    state.guesses = [];
    state.current = '';
    state.status = 'playing';
    state.clueShown = false;
    try {
      var saved = JSON.parse(localStorage.getItem(DAILY_KEY) || 'null');
      if (saved && saved.dateKey === state.dateKey && Array.isArray(saved.guesses)) {
        state.guesses = saved.guesses.slice(0, 6);
        state.status = saved.status || 'playing';
        state.clueShown = Boolean(saved.clueShown);
      }
    } catch (e) {}
    render();
  }

  function initPractice() {
    state.mode = 'practice';
    var pool = WORDS.filter(function (item) {
      return state.practiceHistory.indexOf(item.w) === -1;
    });
    if (!pool.length) {
      state.practiceHistory = [];
      pool = WORDS.slice();
    }
    var pick = pool[Math.floor(Math.random() * pool.length)];
    state.practiceHistory.push(pick.w);
    state.targetObj = pick;
    state.guesses = [];
    state.current = '';
    state.status = 'playing';
    state.clueShown = false;
    render();
  }

  function setStatus(en, amText) {
    $('wordle-status').textContent = t(en, amText);
  }

  function renderStats() {
    var st = loadStats();
    $('w-played').textContent = st.played;
    $('w-winpct').textContent = st.played ? Math.round((st.won / st.played) * 100) + '%' : '—';
    $('w-streak').textContent = st.streak;
    $('w-maxstreak').textContent = st.maxStreak;
  }

  function render() {
    $('mode-daily').setAttribute('aria-pressed', String(state.mode === 'daily'));
    $('mode-practice').setAttribute('aria-pressed', String(state.mode === 'practice'));
    $('wordle-next').hidden = state.mode !== 'practice' || state.status === 'playing';
    $('wordle-share').hidden = state.status === 'playing';

    var clueBox = $('wordle-clue-box');
    if (state.clueShown || state.status !== 'playing') {
      clueBox.hidden = false;
      var html = '<strong>' + t('Clue:', 'ፍንጭ፡') + '</strong> ' + esc(state.targetObj.clue[am() ? 1 : 0]);
      if (state.status !== 'playing') {
        html += '<br><strong>' + esc(state.targetObj.w) + ':</strong> ' + esc(state.targetObj.note[am() ? 1 : 0]);
      }
      clueBox.innerHTML = html;
    } else {
      clueBox.hidden = true;
    }

    var board = $('wordle-board');
    board.innerHTML = '';
    var keyStates = {};

    for (var r = 0; r < 6; r++) {
      var row = document.createElement('div');
      row.className = 'wordle-row';
      var isSubmitted = r < state.guesses.length;
      var isCurrent = r === state.guesses.length && state.status === 'playing';
      var letters = isSubmitted ? state.guesses[r] : (isCurrent ? state.current : '');
      var grades = isSubmitted ? scoreGuess(letters, state.targetObj.w) : null;

      for (var c = 0; c < 5; c++) {
        var ch = letters[c] || '';
        var tile = document.createElement('div');
        tile.className = 'wordle-tile' + (ch && !isSubmitted ? ' filled' : '');
        if (grades) {
          tile.classList.add(grades[c]);
          if (!keyStates[ch] || keyRank(grades[c]) > keyRank(keyStates[ch])) {
            keyStates[ch] = grades[c];
          }
          var stateText = grades[c] === 'correct'
            ? t('exact spot', 'ትክክለኛ ቦታ')
            : grades[c] === 'present'
              ? t('wrong spot', 'ሌላ ቦታ')
              : t('not in word', 'በቃሉ ውስጥ የለም');
          tile.setAttribute('aria-label', ch + ', ' + stateText);
          var cue = grades[c] === 'correct' ? '✓' : grades[c] === 'present' ? '~' : '·';
          tile.innerHTML = esc(ch) + '<span class="wordle-tile-cue" aria-hidden="true">' + cue + '</span>';
        } else {
          tile.textContent = ch;
        }
        row.appendChild(tile);
      }
      board.appendChild(row);
    }

    var kb = $('wordle-keyboard');
    kb.innerHTML = '';
    KB_ROWS.forEach(function (keys) {
      var rowEl = document.createElement('div');
      rowEl.className = 'wordle-kb-row';
      keys.forEach(function (k) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'wkey' + (k.length > 1 ? ' wkey-wide' : '');
        if (keyStates[k]) btn.classList.add(keyStates[k]);
        if (k === 'ENTER') {
          btn.textContent = t('Enter', 'አስገባ');
        } else if (k === 'BACK') {
          btn.innerHTML = window.NT && window.NT.icon ? window.NT.icon('fa-delete-left') : '←';
          btn.setAttribute('aria-label', t('Backspace', 'ኋላ ሰረዝ'));
        } else {
          btn.textContent = k;
        }
        btn.addEventListener('click', function () { handleKey(k); });
        rowEl.appendChild(btn);
      });
      kb.appendChild(rowEl);
    });

    if (state.status === 'won') {
      setStatus(
        'Solved in ' + state.guesses.length + '/6 guesses!',
        'በ' + state.guesses.length + '/6 ሙከራዎች ተፈቷል!'
      );
    } else if (state.status === 'lost') {
      setStatus(
        'Word was ' + state.targetObj.w + '. Try Practice mode or come back tomorrow!',
        'ቃሉ ' + state.targetObj.w + ' ነበር። የልምምድ ሁነታን ይሞክሩ!'
      );
    } else {
      setStatus(
        state.mode === 'daily'
          ? 'Daily word (' + state.dateKey + ') — guess a 5-letter Ethiopian word.'
          : 'Practice mode — guess a 5-letter Ethiopian heritage word.',
        state.mode === 'daily'
          ? 'የዕለቱ ቃል (' + state.dateKey + ') — ባለ 5 ፊደል የኢትዮጵያ ቃል ይገምቱ።'
          : 'የልምምድ ሁነታ — ባለ 5 ፊደል የኢትዮጵያ ቃል ይገምቱ።'
      );
    }

    renderStats();
  }

  function shakeCurrentRow() {
    var rows = $('wordle-board').children;
    var row = rows[state.guesses.length];
    if (!row) return;
    row.classList.remove('shake');
    void row.offsetWidth;
    row.classList.add('shake');
  }

  function handleKey(key) {
    if (state.status !== 'playing') return;
    if (key === 'BACK' || key === 'BACKSPACE') {
      if (state.current.length > 0) {
        state.current = state.current.slice(0, -1);
        render();
      }
      return;
    }
    if (key === 'ENTER') {
      if (state.current.length < 5) {
        shakeCurrentRow();
        tone('bad');
        setStatus('Enter all 5 letters first.', 'መጀመሪያ አምስቱንም ፊደላት ያስገቡ።');
        return;
      }
      var guess = state.current.toUpperCase();
      state.guesses.push(guess);
      state.current = '';
      if (guess === state.targetObj.w) {
        state.status = 'won';
        tone('win');
        var st = loadStats();
        st.played++; st.won++; st.streak++;
        if (st.streak > st.maxStreak) st.maxStreak = st.streak;
        saveStats(st);
      } else if (state.guesses.length >= 6) {
        state.status = 'lost';
        tone('bad');
        var st2 = loadStats();
        st2.played++; st2.streak = 0;
        saveStats(st2);
      } else {
        tone('ok');
      }
      saveDailyProgress();
      render();
      return;
    }
    if (/^[A-Z]$/.test(key) && state.current.length < 5) {
      state.current += key;
      render();
    }
  }

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'Backspace') { e.preventDefault(); handleKey('BACK'); }
    else if (e.key === 'Enter') { e.preventDefault(); handleKey('ENTER'); }
    else if (/^[a-zA-Z]$/.test(e.key)) { handleKey(e.key.toUpperCase()); }
  });

  $('mode-daily').addEventListener('click', initDaily);
  $('mode-practice').addEventListener('click', initPractice);
  $('wordle-hint-btn').addEventListener('click', function () {
    state.clueShown = true;
    saveDailyProgress();
    render();
  });
  $('wordle-next').addEventListener('click', initPractice);
  $('wordle-share').addEventListener('click', function () {
    var header = 'EthioWordle ' + (state.mode === 'daily' ? state.dateKey : 'Practice') + ' ' +
      (state.status === 'won' ? state.guesses.length : 'X') + '/6';
    var rows = state.guesses.map(function (g) {
      return scoreGuess(g, state.targetObj.w).map(function (c) {
        return c === 'correct' ? '🟩' : c === 'present' ? '🟨' : '⬛';
      }).join('');
    }).join('\n');
    var shareStr = header + '\n' + rows + '\nhttps://ethiosync.cyou/games/ethiopia-wordle.html';
    if (window.NT && window.NT.copyText) {
      window.NT.copyText(shareStr, t('Result grid copied!', 'ውጤቱ ተቀድቷል!'));
    }
  });

  document.addEventListener('ethiosync:languagechange', render);
  initDaily();
})();
