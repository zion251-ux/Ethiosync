/* Fidel Word Builder — Construct real Amharic words from Ethiopic syllable tiles */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function am() { return document.documentElement.lang === 'am'; }
  function t(en, amText) { return am() ? amText : en; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var WORDS = [
    { tiles: ['ሰ', 'ላ', 'ም'], phonetic: 'selam', en: 'Peace / Hello', amHint: 'የሰላምታ ቃል' },
    { tiles: ['ቡ', 'ና'], phonetic: 'bunna', en: 'Coffee', amHint: 'ባሕላዊ መጠጥ' },
    { tiles: ['እ', 'ን', 'ጀ', 'ራ'], phonetic: 'injera', en: 'Teff flatbread', amHint: 'የተፍ ምግብ' },
    { tiles: ['አ', 'ዲ', 'ስ'], phonetic: 'addis', en: 'New', amHint: 'አዲስ' },
    { tiles: ['ኢ', 'ት', 'ዮ', 'ጵ', 'ያ'], phonetic: 'ityopya', en: 'Ethiopia', amHint: 'ሀገራችን' },
    { tiles: ['ፀ', 'ሐ', 'ይ'], phonetic: 'tsehay', en: 'Sun', amHint: 'የቀን ብርሃን' },
    { tiles: ['ጨ', 'ረ', 'ቃ'], phonetic: 'chereka', en: 'Moon', amHint: 'የሌሊት ብርሃን' },
    { tiles: ['መ', 'ስ', 'ከ', 'ረ', 'ም'], phonetic: 'meskerem', en: 'First Ethiopian month', amHint: 'የአዲስ ዓመት ወር' },
    { tiles: ['ጥ', 'ም', 'ቀ', 'ት'], phonetic: 'timket', en: 'Epiphany celebration', amHint: 'በጥር 11 የሚከበር በዓል' },
    { tiles: ['መ', 'ሶ', 'ብ'], phonetic: 'mesob', en: 'Woven dining table', amHint: 'የምግብ ዕቃ' },
    { tiles: ['ጀ', 'በ', 'ና'], phonetic: 'jebena', en: 'Clay coffee pot', amHint: 'ቡና ማፍያ' },
    { tiles: ['ፍ', 'ቅ', 'ር'], phonetic: 'fikir', en: 'Love / Affection', amHint: 'መልካም ስሜት' },
    { tiles: ['ው', 'ኃ'], phonetic: 'wuha', en: 'Water', amHint: 'መጠጥ' },
    { tiles: ['ቤ', 'ተ', 'ሰ', 'ብ'], phonetic: 'beteseb', en: 'Family', amHint: 'ዘመድ እና ቤት' },
    { tiles: ['ት', 'ም', 'ህ', 'ር', 'ት'], phonetic: 'timihirt', en: 'Education / Learning', amHint: 'ዕውቀት መማር' },
    { tiles: ['ወ', 'ን', 'ዝ'], phonetic: 'wenz', en: 'River', amHint: 'የሚፈስ ውኃ' },
    { tiles: ['ተ', 'ራ', 'ራ'], phonetic: 'terara', en: 'Mountain', amHint: 'ከፍታ ቦታ' },
    { tiles: ['አ', 'በ', 'ባ'], phonetic: 'abeba', en: 'Flower', amHint: 'እንቁጣጣሽ አበባ' }
  ];

  var DISTRACTORS = ['ሀ', 'ሁ', 'ለ', 'ማ', 'ሲ', 'ረ', 'በ', 'ታ', 'ነ', 'ከ', 'ደ', 'ገ', 'ጠ', 'ፈ'];
  var BEST_KEY = 'ethiosync-fidel-best';

  var state = {
    deck: [],
    idx: 0,
    score: 0,
    streak: 0,
    rack: [],
    pickedIndices: [],
    usedHint: false,
    solved: false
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

  function shuffle(a) {
    var b = a.slice();
    for (var i = b.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = b[i]; b[i] = b[j]; b[j] = tmp;
    }
    return b;
  }

  function setupRound() {
    var word = state.deck[state.idx];
    var extras = shuffle(DISTRACTORS.filter(function (d) {
      return word.tiles.indexOf(d) === -1;
    })).slice(0, 4);
    state.rack = shuffle(word.tiles.concat(extras));
    state.pickedIndices = [];
    state.usedHint = false;
    state.solved = false;
    $('f-status').textContent = t('Tap the Ethiopic syllables in order.', 'የግዕዝ ፊደላቱን በቅደም ተከተል ይንኩ።');
    render();
  }

  function startSession() {
    state.deck = shuffle(WORDS).slice(0, 10);
    state.idx = 0;
    state.score = 0;
    state.streak = 0;
    setupRound();
  }

  function currentWord() { return state.deck[state.idx]; }

  function checkCompletion() {
    var word = currentWord();
    if (state.pickedIndices.length !== word.tiles.length) return;
    var built = state.pickedIndices.map(function (ri) { return state.rack[ri]; }).join('');
    var target = word.tiles.join('');
    if (built === target) {
      state.solved = true;
      state.streak++;
      var pts = state.usedHint ? 6 : 10 + Math.min(state.streak - 1, 5);
      state.score += pts;
      saveBest(state.score);
      $('f-status').textContent = t(
        'Correct! ' + target + ' (' + word.phonetic + ') · +' + pts + ' pts.',
        'ትክክል! ' + target + ' (' + word.en + ') · +' + pts + ' ነጥብ።'
      );
      render();
    } else {
      state.streak = 0;
      $('f-status').textContent = t(
        'Order does not match yet — tap slots above to rearrange.',
        'ቅደም ተከተሉ ገና ትክክል አይደለም — ከላይ ያሉትን ፊደላት ነክተው ያስተካክሉ።'
      );
    }
  }

  function render() {
    var word = currentWord();
    var best = getBest();
    $('f-score').textContent = state.score;
    $('f-streak').textContent = state.streak;
    $('f-round').textContent = (state.idx + 1) + '/' + state.deck.length;
    $('f-best').textContent = best === null ? '—' : best;

    $('f-meaning').textContent = word.en;
    $('f-clue').textContent = am()
      ? word.amHint + ' (' + word.tiles.length + ' ፊደላት)'
      : 'Pronunciation: “' + word.phonetic + '” · ' + word.tiles.length + ' Fidel tiles';

    var slots = $('f-slots');
    slots.innerHTML = '';
    for (var s = 0; s < word.tiles.length; s++) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fidel-slot';
      if (s < state.pickedIndices.length) {
        var ri = state.pickedIndices[s];
        btn.textContent = state.rack[ri];
        btn.disabled = state.solved;
        (function (pos) {
          btn.addEventListener('click', function () {
            if (state.solved) return;
            state.pickedIndices.splice(pos, 1);
            render();
          });
        })(s);
      } else {
        btn.textContent = '·';
        btn.disabled = true;
      }
      slots.appendChild(btn);
    }

    var rackEl = $('f-rack');
    rackEl.innerHTML = '';
    state.rack.forEach(function (ch, ri) {
      var used = state.pickedIndices.indexOf(ri) !== -1;
      var tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'fidel-tile';
      tile.textContent = ch;
      tile.disabled = used || state.solved;
      tile.addEventListener('click', function () {
        if (state.solved || state.pickedIndices.length >= word.tiles.length) return;
        state.pickedIndices.push(ri);
        render();
        checkCompletion();
      });
      rackEl.appendChild(tile);
    });

    $('f-clear-btn').disabled = state.solved || state.pickedIndices.length === 0;
    $('f-hint-btn').disabled = state.solved;
    $('f-next-btn').hidden = !state.solved;
    $('f-next-btn').textContent = state.idx + 1 >= state.deck.length
      ? t('Play new round', 'አዲስ ዙር ጀምር')
      : t('Next word', 'ቀጣይ ቃል');
  }

  $('f-clear-btn').addEventListener('click', function () {
    if (state.solved) return;
    state.pickedIndices = [];
    render();
  });

  $('f-hint-btn').addEventListener('click', function () {
    if (state.solved) return;
    var word = currentWord();
    state.usedHint = true;
    // Fix mismatch prefix if any, then place next expected character
    var nextPos = 0;
    while (
      nextPos < state.pickedIndices.length &&
      state.rack[state.pickedIndices[nextPos]] === word.tiles[nextPos]
    ) {
      nextPos++;
    }
    state.pickedIndices = state.pickedIndices.slice(0, nextPos);
    var needed = word.tiles[nextPos];
    for (var i = 0; i < state.rack.length; i++) {
      if (state.rack[i] === needed && state.pickedIndices.indexOf(i) === -1) {
        state.pickedIndices.push(i);
        break;
      }
    }
    render();
    checkCompletion();
  });

  $('f-next-btn').addEventListener('click', function () {
    if (state.idx + 1 >= state.deck.length) {
      startSession();
    } else {
      state.idx++;
      setupRound();
    }
  });

  document.addEventListener('ethiosync:languagechange', render);
  startSession();
})();
