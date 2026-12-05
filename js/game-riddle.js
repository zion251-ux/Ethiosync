/* Enqoqlish — Authentic Ethiopian Amharic & English Riddles Challenge */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function am() { return document.documentElement.lang === 'am'; }
  function t(en, amText) { return am() ? amText : en; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var RIDDLES = [
    {
      cat: ['Household & Daily Life', 'ቤተሰብ እና ዕለት ተዕለት'],
      am: 'ሲሄድ አይታይም፣ ሲመጣ አይሰማም፤ ግን ሁሉንም ይዳስሳል። ምንድን ነው?',
      en: 'You cannot see it leaving and cannot hear it coming, yet it touches everyone. What is it?',
      display: ['Wind / Breeze', 'ንፋስ'],
      accepts: ['ንፋስ', 'ነፋስ', 'wind', 'breeze', 'air', 'nefas', 'nifas'],
      choices: [['Shadow', 'ጥላ'], ['Wind', 'ንፋስ'], ['Smoke', 'ጭስ'], ['Dream', 'ሕልም']],
      correctIdx: 1,
      why: ['Nifas (wind) sweeps through fields and homes unseen.', 'ንፋስ ሳይታይ በሁሉም ቦታ ይነፍሳል።']
    },
    {
      cat: ['Nature & Sky', 'ተፈጥሮ እና ሰማይ'],
      am: 'ያለ እግር የሚሮጥ፣ ያለ ዓይን የሚያለቅስ። ምንድን ነው?',
      en: 'It runs without feet and weeps without eyes. What is it?',
      display: ['Cloud / Rain', 'ደመና / ዝናብ'],
      accepts: ['ደመና', 'ዝናብ', 'cloud', 'rain', 'demena', 'zinab'],
      choices: [['River', 'ወንዝ'], ['Cloud', 'ደመና'], ['Candle', 'ሻማ'], ['Clock', 'ሰዓት']],
      correctIdx: 1,
      why: ['Clouds race across the Ethiopian sky before pouring seasonal kiremt rain.', 'ደመና ያለ እግር በሰማይ እየሮጠ ዝናብን ያዘንባል።']
    },
    {
      cat: ['Food & Kitchen', 'ምግብ እና ኩሽና'],
      am: 'ቀን ባዶ ሆኖ ይውላል፣ ማታ ግን እንግዶችን ሰብስቦ ያጠግባል። ምንድን ነው?',
      en: 'Empty through part of the day, yet gathers the whole family together to feast at dinner. What is it?',
      display: ['Mesob', 'መሶብ'],
      accepts: ['መሶብ', 'mesob', 'gebeta', 'ገበታ'],
      choices: [['Jebena', 'ጀበና'], ['Mitad', 'ምጣድ'], ['Mesob', 'መሶብ'], ['Sini', 'ሲኒ']],
      correctIdx: 2,
      why: ['The woven mesob opens at mealtime as everyone gathers around one injera.', 'መሶብ በምግብ ሰዓት ቤተሰብን በአንድ ማዕድ ያሰባስባል።']
    },
    {
      cat: ['Light & Time', 'ብርሃን እና ጊዜ'],
      am: 'ቁመቴ ረዥም ሲሆን ወጣት ነኝ፣ ሳጥር ደግሞ አረጃለሁ። ምንድን ነኝ?',
      en: 'I am young when I stand tall, and old when I grow short. What am I?',
      display: ['Candle', 'ሻማ'],
      accepts: ['ሻማ', 'ጧፍ', 'candle', 'shama', 'tuaf'],
      choices: [['Candle', 'ሻማ'], ['Tree', 'ዛፍ'], ['Mountain', 'ተራራ'], ['Shadow', 'ጥላ']],
      correctIdx: 0,
      why: ['A wax candle or tuaf burns downward hour by hour.', 'ሻማ እየነደደ ሲሄድ ቁመቱ ያጥራል።']
    },
    {
      cat: ['Ethiopian Coffee', 'የኢትዮጵያ ቡና'],
      am: 'አንገቷ ረዥም ነው፣ ነገር ግን ጠዋትና ማታ ሰውን ታሰባስባለች። ምንድን ናት?',
      en: 'She has a long slender neck, yet morning and evening she gathers neighbors in conversation. Who is she?',
      display: ['Jebena', 'ጀበና'],
      accepts: ['ጀበና', 'jebena', 'coffee pot'],
      choices: [['Fidel', 'ፊደል'], ['Jebena', 'ጀበና'], ['Kirar', 'ክራር'], ['Masinko', 'ማሲንቆ']],
      correctIdx: 1,
      why: ['The black clay jebena sits at the center of Ethiopia’s three-round coffee ceremony.', 'ጀበና የኢትዮጵያ የቡና ሥነ ሥርዓት እምብርት ናት።']
    },
    {
      cat: ['Nature & Body', 'ተፈጥሮ እና ሰውነት'],
      am: 'አንድ አባት አለው፣ ሠላሳ ልጆች አሉት፤ አምስት ወይም ስድስት ተጨማሪም ከኋላ ይከተላሉ። ምንድን ነው?',
      en: 'Twelve siblings carry thirty days each, followed at the year’s end by a tiny child of five or six. What is it?',
      display: ['Ethiopian Calendar', 'የኢትዮጵያ ቀን መቁጠሪያ'],
      accepts: ['ቀን መቁጠሪያ', 'የኢትዮጵያ ቀን መቁጠሪያ', 'calendar', 'ethiopian calendar', 'pagume', 'ጳጉሜ'],
      choices: [['Ethiopian Calendar', 'የኢትዮጵያ ቀን መቁጠሪያ'], ['Week', 'ሳምንት'], ['Clock', 'ሰዓት'], ['Season', 'ወቅት']],
      correctIdx: 0,
      why: ['12 months of 30 days plus Pagume’s 5 (or leap 6) days form the 13-month year.', '12 የ30 ቀን ወራት እና የ5/6 ቀን ጳጉሜ የ13 ወራት ዓመትን ይፈጥራሉ።']
    },
    {
      cat: ['Classic Enqoqlish', 'ጥንታዊ እንቆቅልሽ'],
      am: 'በገበያ አይገዛም፣ በብርም አይሸጥም፤ ግን ያለ እሱ ሰው አይኖርም። ምንድን ነው?',
      en: 'Not sold at Merkato and never bought with coins, yet no one can live without it. What is it?',
      display: ['Sleep / Breath / Air', 'እንቅልፍ / ትንፋሽ'],
      accepts: ['እንቅልፍ', 'ትንፋሽ', 'አየር', 'sleep', 'breath', 'air', 'life', 'ጤና', 'health'],
      choices: [['Salt', 'ጨው'], ['Breath / Sleep', 'ትንፋሽ / እንቅልፍ'], ['Gold', 'ወርቅ'], ['Honey', 'ማር']],
      correctIdx: 1,
      why: ['Rest and breath sustain every living person regardless of wealth.', 'እንቅልፍ እና ትንፋሽ በገንዘብ የማይገዙ የሕይወት መሠረቶች ናቸው።']
    },
    {
      cat: ['Everyday Tools', 'የዕለት ተዕለት ዕቃዎች'],
      am: 'አንድ ዓይን አለው፣ ነገር ግን ምንም ማየት አይችልም። ምንድን ነው?',
      en: 'It has one sharp eye, yet cannot see a single step ahead. What is it?',
      display: ['Needle', 'መርፌ'],
      accepts: ['መርፌ', 'needle', 'merfe'],
      choices: [['Key', 'ቁልፍ'], ['Mirror', 'መስታወት'], ['Needle', 'መርፌ'], ['Ring', 'ቀለበት']],
      correctIdx: 2,
      why: ['A sewing needle pulls thread through its eye while weaving fabric.', 'መርፌ ክር የሚያልፍበት አንድ ቀዳዳ (ዓይን) አለው።']
    },
    {
      cat: ['Nature & Sky', 'ተፈጥሮ እና ሰማይ'],
      am: 'ያለ እሳት ይሞቃል፣ ያለ መብራት ያበራል፣ ያለ ዕረፍት ይዞራል። ምንድን ነው?',
      en: 'Warms without woodfire, shines without a lamp, and crosses the sky without resting. What is it?',
      display: ['The Sun', 'ፀሐይ'],
      accepts: ['ፀሐይ', 'sun', 'tsehay', 'the sun'],
      choices: [['Lightning', 'መብረቅ'], ['The Sun', 'ፀሐይ'], ['Lantern', 'ፋኖስ'], ['Star', 'ኮከብ']],
      correctIdx: 1,
      why: ['In Ethiopia’s traditional clock, sunrise around 6 AM marks hour zero of the day.', 'ፀሐይ በባሕላዊው የኢትዮጵያ ሰዓት የቀኑን መጀመሪያ ትወስናለች።']
    },
    {
      cat: ['Language & Writing', 'ቋንቋ እና ጽሑፍ'],
      am: 'ምላስ የለውም ግን ይናገራል፤ ጆሮ የለውም ግን ያስተላልፋል። ምንድን ነው?',
      en: 'It has no tongue yet speaks across centuries; it has no breath yet preserves wisdom. What is it?',
      display: ['Book / Manuscript', 'መጽሐፍ / ብራና'],
      accepts: ['መጽሐፍ', 'ብራና', 'ፊደል', 'book', 'manuscript', 'letter', 'metshaf'],
      choices: [['Book', 'መጽሐፍ'], ['Drum', 'ከበሮ'], ['Bell', 'ደወል'], ['Flute', 'ዋሽንት']],
      correctIdx: 0,
      why: ['Parchment Ge’ez manuscripts (brana) carried centuries of Ethiopian history.', 'የብራና መጻሕፍት የኢትዮጵያን ታሪክ እና ጥበብ ለትውልድ አሻግረዋል።']
    },
    {
      cat: ['Ethiopian Culture', 'የኢትዮጵያ ባሕል'],
      am: 'በመስከረም ሜዳውን ሁሉ በቢጫ ወርቅ የሚያለብስ የአዲስ ዓመት ምልክት ምንድን ነው?',
      en: 'Which golden flower carpets Ethiopia’s highlands every September to announce Enkutatash?',
      display: ['Adey Abeba', 'አደይ አበባ'],
      accepts: ['አደይ አበባ', 'አደይ', 'adey abeba', 'adey', 'bidens'],
      choices: [['Koso', 'ኮሶ'], ['Adey Abeba', 'አደይ አበባ'], ['Wanza', 'ዋንዛ'], ['Tid', 'ጥድ']],
      correctIdx: 1,
      why: ['Bright yellow Adey Abeba blossoms mark the end of kiremt rains in Meskerem.', 'አደይ አበባ በመስከረም የክረምቱን ማብቃት እና የአዲስ ዓመትን መምጣት ያበስራል።']
    },
    {
      cat: ['Classic Enqoqlish', 'ጥንታዊ እንቆቅልሽ'],
      am: 'ቤቱ ሞልቶ ሲኖር መንቀሳቀስ አይችልም፤ ሲወጣ ግን ጣፋጭ ውጤት ይተዋል። ምንድን ነው?',
      en: 'Small golden chambers packed with sweet treasure, guarded by singing workers. What are they?',
      display: ['Beehive / Honey', 'ቀፎ / ማር'],
      accepts: ['ቀፎ', 'ማር', 'ንብ', 'honey', 'beehive', 'hive', 'mar', 'bee'],
      choices: [['Ant hill', 'ኩይሳ'], ['Beehive', 'ቀፎ'], ['Anthill', 'ጉድጓድ'], ['Basket', 'ቅርጫት']],
      correctIdx: 1,
      why: ['Ethiopian honey fuels tej (honey wine) and classic festive recipes.', 'የኢትዮጵያ ማር ለጠጅ እና ለበዓል ምግቦች ዋና ግብዓት ነው።']
    },
    {
      cat: ['Household & Logic', 'አመክንዮ'],
      am: 'ሁልጊዜ ከፊትህ ይቀድማል ወይም ከኋላህ ይከተላል፤ ነገር ግን ልትይዘው አትችልም። ምንድን ነው?',
      en: 'Walks beside you under noon sun, grows tall by evening, and vanishes in pitch dark. What is it?',
      display: ['Shadow', 'ጥላ'],
      accepts: ['ጥላ', 'shadow', 'tila'],
      choices: [['Echo', 'አስተጋባ'], ['Dust', 'አቧራ'], ['Shadow', 'ጥላ'], ['Mirror', 'መስታወት']],
      correctIdx: 2,
      why: ['A person’s shadow shrinks near midday and stretches out as dusk arrives.', 'ጥላ በቀትር ያጥራል፣ በምሽት ይረዝማል፣ በጨለማም ይሰወራል።']
    },
    {
      cat: ['Ethiopian History', 'የኢትዮጵያ ታሪክ'],
      am: 'ከድንጋይ ተፈልፍለው ወደ ታች የተሠሩ የዓለም ድንቅ ቅርሶች የት ይገኛሉ?',
      en: 'Carved top-down from single blocks of living red volcanic rock in the 12th–13th centuries. Where are they?',
      display: ['Lalibela', 'ላሊበላ'],
      accepts: ['ላሊበላ', 'lalibela', 'roha', 'ሮሃ'],
      choices: [['Lalibela', 'ላሊበላ'], ['Gondar', 'ጎንደር'], ['Jimma', 'ጅማ'], ['Bahir Dar', 'ባሕር ዳር']],
      correctIdx: 0,
      why: ['King Lalibela’s eleven monolithic rock-hewn churches stand in Lasta (Roha).', 'የንጉሥ ላሊበላ 11 ውቅር አብያተ ክርስቲያናት ከአንድ ወጥ ድንጋይ የተፈለፈሉ ናቸው።']
    },
    {
      cat: ['Nature & Logic', 'ተፈጥሮ እና አመክንዮ'],
      am: 'ያለ ምግብ ይሞታል፣ ውኃ ሲሰጡት ግን ይጠፋል። ምንድን ነው?',
      en: 'Feed it dry wood and it dances upward; offer it water and it immediately disappears. What is it?',
      display: ['Fire', 'እሳት'],
      accepts: ['እሳት', 'fire', 'esat', 'flame'],
      choices: [['Plant', 'ተክል'], ['Fire', 'እሳት'], ['Stone', 'ድንጋይ'], ['Salt', 'ጨው']],
      correctIdx: 1,
      why: ['From cooking fires to Meskel Demera bonfires, fire needs fuel and air.', 'እሳት እንጨት ይበላል፣ በውኃ ግን ይጠፋል።']
    },
    {
      cat: ['Everyday Life', 'የዕለት ተዕለት ሕይወት'],
      am: 'ጥርስ አለው ግን አይበላም፣ ራስ ያስጌጣል ግን አይናገርም። ምንድን ነው?',
      en: 'Has dozens of neat teeth yet never eats a bite of food. What is it?',
      display: ['Comb', 'ማበጠሪያ'],
      accepts: ['ማበጠሪያ', 'comb', 'mabeteria', 'saw', 'መጋዝ'],
      choices: [['Fork', 'ሹካ'], ['Comb', 'ማበጠሪያ'], ['Key', 'ቁልፍ'], ['Knife', 'ቢላዋ']],
      correctIdx: 1,
      why: ['Traditional carved wooden combs (mido) are prized Ethiopian hair artistry.', 'ባሕላዊ የእንጨት ማበጠሪያ (ሚዶ) ጥርስ ያለው ነገር ግን የማይበላ መሣሪያ ነው።']
    }
  ];

  var STATS_KEY = 'ethiosync-riddle-stats';
  var state = {
    order: [],
    idx: 0,
    score: 0,
    streak: 0,
    solved: 0,
    hintLevel: 0,
    mcOpen: false,
    answered: false
  };

  function getBestScore() {
    try {
      var s = JSON.parse(localStorage.getItem(STATS_KEY) || '{}');
      return { bestScore: Number(s.bestScore) || 0, bestSolved: Number(s.bestSolved) || 0 };
    } catch (e) { return { bestScore: 0, bestSolved: 0 }; }
  }
  function saveBest() {
    var cur = getBestScore();
    var next = {
      bestScore: Math.max(cur.bestScore, state.score),
      bestSolved: Math.max(cur.bestSolved, state.solved)
    };
    try { localStorage.setItem(STATS_KEY, JSON.stringify(next)); } catch (e) {}
  }

  function shuffleIndices(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    for (var j = a.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var tmp = a[j]; a[j] = a[k]; a[k] = tmp;
    }
    return a;
  }

  function currentRiddle() {
    return RIDDLES[state.order[state.idx]];
  }

  function normalize(str) {
    return String(str || '').trim().toLocaleLowerCase().replace(/[.,!?'"()]/g, '').replace(/\s+/g, ' ');
  }

  function render() {
    var r = currentRiddle();
    var best = getBestScore();
    $('r-score').textContent = state.score;
    $('r-streak').textContent = state.streak;
    $('r-progress').textContent = (state.idx + 1) + '/' + state.order.length;
    $('r-best').textContent = best.bestScore || '—';

    $('r-call').textContent = t(
      'Enqoqlish! ("M\'n awqilih?") · ' + r.cat[0],
      'እንቆቅልሽ! ("ምን አውቅልህ!") · ' + r.cat[1]
    );
    $('r-text-am').textContent = r.am;
    $('r-text-en').textContent = r.en;

    $('r-input').disabled = state.answered;
    $('r-submit').disabled = state.answered;
    $('r-hint-btn').disabled = state.answered || state.hintLevel >= 2;
    $('r-mc-btn').disabled = state.answered || state.mcOpen;
    $('r-reveal-btn').disabled = state.answered;
    $('r-next-btn').hidden = !state.answered;
    $('r-next-btn').textContent = state.idx + 1 >= state.order.length
      ? t('Play new set', 'አዲስ ዙር ጀምር')
      : t('Next riddle', 'ቀጣይ እንቆቅልሽ');

    var hintBox = $('r-hint-box');
    if (state.hintLevel === 0 && !state.answered) {
      hintBox.hidden = true;
    } else {
      hintBox.hidden = false;
      var lines = [];
      if (state.hintLevel >= 1) {
        lines.push('<strong>' + t('Category clue:', 'የምድብ ፍንጭ፡') + '</strong> ' + esc(r.cat[am() ? 1 : 0]));
      }
      if (state.hintLevel >= 2) {
        var ans = r.display[am() ? 1 : 0];
        lines.push('<strong>' + t('Starts with:', 'መጀመሪያው ፊደል፡') + '</strong> “' + esc(ans.charAt(0)) + '…” (' + ans.length + ' ' + t('characters', 'ፊደላት') + ')');
      }
      if (state.answered) {
        lines.push('<strong>' + t('Answer:', 'መልስ፡') + '</strong> ' + esc(r.display[1]) + ' / ' + esc(r.display[0]) + '<br>' + esc(r.why[am() ? 1 : 0]));
      }
      hintBox.innerHTML = lines.join('<br>');
    }

    var mcGrid = $('r-mc-grid');
    if (state.mcOpen && !state.answered) {
      mcGrid.hidden = false;
      mcGrid.innerHTML = '';
      r.choices.forEach(function (ch, idx) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'quiz-option';
        b.textContent = ch[am() ? 1 : 0];
        b.addEventListener('click', function () { solveViaMc(idx); });
        mcGrid.appendChild(b);
      });
    } else {
      mcGrid.hidden = true;
    }
  }

  function finishRound(won, pts) {
    state.answered = true;
    if (won) {
      state.score += pts;
      state.streak++;
      state.solved++;
      saveBest();
      $('r-status').textContent = t(
        'Correct! +' + pts + ' points.',
        'ትክክል! +' + pts + ' ነጥብ።'
      );
    } else {
      state.streak = 0;
      $('r-status').textContent = t(
        'Answer revealed — read the explanation above.',
        'መልሱ ታይቷል — ከላይ ያለውን ማብራሪያ ይመልከቱ።'
      );
    }
    render();
  }

  function solveViaMc(idx) {
    if (state.answered) return;
    var r = currentRiddle();
    if (idx === r.correctIdx) {
      finishRound(true, Math.max(4, 6 - state.hintLevel));
    } else {
      state.streak = 0;
      state.answered = true;
      $('r-status').textContent = t(
        'Not quite! The correct answer is highlighted below.',
        'ትክክል አይደለም! ትክክለኛው መልስ ከታች ቀርቧል።'
      );
      render();
    }
  }

  $('r-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (state.answered) return;
    var val = normalize($('r-input').value);
    if (!val) return;
    var r = currentRiddle();
    var ok = r.accepts.some(function (a) {
      var na = normalize(a);
      return val === na || (val.length >= 3 && na.indexOf(val) !== -1);
    });
    if (ok) {
      var pts = Math.max(4, 10 - state.hintLevel * 2);
      finishRound(true, pts);
    } else {
      $('r-status').textContent = t(
        'Not yet — try another answer, use a clue, or open 4 choices.',
        'ገና ነው — ሌላ መልስ ይሞክሩ፣ ፍንጭ ይጠቀሙ ወይም 4 ምርጫዎችን ይክፈቱ።'
      );
    }
  });

  $('r-hint-btn').addEventListener('click', function () {
    if (state.hintLevel < 2) { state.hintLevel++; render(); }
  });
  $('r-mc-btn').addEventListener('click', function () {
    state.mcOpen = true; render();
  });
  $('r-reveal-btn').addEventListener('click', function () {
    finishRound(false, 0);
  });
  $('r-next-btn').addEventListener('click', function () {
    if (state.idx + 1 >= state.order.length) {
      startSession();
    } else {
      state.idx++;
      state.hintLevel = 0;
      state.mcOpen = false;
      state.answered = false;
      $('r-input').value = '';
      $('r-status').textContent = '';
      render();
    }
  });

  function startSession() {
    state.order = shuffleIndices(RIDDLES.length);
    state.idx = 0;
    state.score = 0;
    state.streak = 0;
    state.solved = 0;
    state.hintLevel = 0;
    state.mcOpen = false;
    state.answered = false;
    $('r-input').value = '';
    $('r-status').textContent = t('Type an answer in Amharic or English, or reveal a clue.', 'መልስዎን በአማርኛ ወይም በእንግሊዝኛ ይጻፉ።');
    render();
  }

  document.addEventListener('ethiosync:languagechange', render);
  startSession();
})();
