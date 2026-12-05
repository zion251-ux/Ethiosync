/* Time & Bahire Hasab Duel — Fast conversion & calendar logic quiz powered by EthioSync core */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function am() { return document.documentElement.lang === 'am'; }
  function t(en, amText) { return am() ? amText : en; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var BEST_KEY = 'ethiosync-duel-best';
  var state = {
    mode: 'practice', // practice (12q) | blitz (60s)
    running: false,
    score: 0,
    streak: 0,
    answered: 0,
    correct: 0,
    timeLeft: 60,
    timerId: null,
    question: null,
    locked: false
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

  function format12(h24) {
    var h = ((h24 % 24) + 24) % 24;
    var suffix = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':00 ' + suffix;
  }

  function makeClockQuestion() {
    var h24 = Math.floor(Math.random() * 24);
    var ethHour = ((h24 - 6 + 24) % 12) || 12;
    var periodEn = h24 >= 6 && h24 < 12 ? 'morning (ጠዋት)'
      : h24 >= 12 && h24 < 18 ? 'afternoon (ከሰዓት)'
      : h24 >= 18 ? 'evening (ምሽት)' : 'night (ሌሊት)';
    var toEth = Math.random() < 0.5;
    if (toEth) {
      var ans = ethHour + ':00 ' + periodEn;
      var wrongSet = [
        ((ethHour + 5) % 12 || 12) + ':00 ' + periodEn,
        ((ethHour + 1) % 12 || 12) + ':00 ' + periodEn,
        ((h24 % 12) || 12) + ':00 ' + periodEn
      ];
      var opts = shuffle([ans].concat(wrongSet.filter(function (w, i, a) { return w !== ans && a.indexOf(w) === i; })).slice(0, 4));
      while (opts.length < 4) opts.push(((opts.length * 3) % 12 || 12) + ':00 ' + periodEn);
      return {
        q: ['What is ' + format12(h24) + ' EAT in traditional Ethiopian time?', format12(h24) + ' EAT በኢትዮጵያ ሰዓት ስንት ነው?'],
        options: opts,
        answer: ans,
        why: ['Ethiopian clock starts at sunrise (6:00 AM = 12:00).', 'የኢትዮጵያ ሰዓት በንጋት (6:00 AM = 12:00) ይጀምራል።']
      };
    } else {
      var ansStd = format12(h24);
      var alt1 = format12(h24 + 6);
      var alt2 = format12(h24 + 12);
      var alt3 = format12(h24 + 1);
      var optsStd = shuffle([ansStd, alt1, alt2, alt3]);
      return {
        q: ['What standard EAT time matches ' + ethHour + ':00 ' + periodEn + '?', ethHour + ':00 ' + periodEn + ' ከመደበኛ ሰዓት ስንት ጋር ይመሳሰላል?'],
        options: optsStd,
        answer: ansStd,
        why: ['Add 6 hours in the morning/evening cycle and keep the right AM/PM half.', 'በባሕላዊ ንባብ ላይ 6 ሰዓት በመጨመር መደበኛ ሰዓትን ያገኛሉ።']
      };
    }
  }

  function makeCalendarQuestion() {
    var kind = Math.floor(Math.random() * 3);
    if (kind === 0 && window.etIsEthLeap) {
      var yr = 2010 + Math.floor(Math.random() * 20);
      var isLeap = window.etIsEthLeap(yr);
      return {
        q: ['How many days does Pagume have in Ethiopian year ' + yr + ' EC?', 'በ' + yr + ' ዓ.ም. ጳጉሜ ስንት ቀን አለው?'],
        options: ['5 days / ፭ ቀን', '6 days / ፮ ቀን', '4 days / ፬ ቀን', '7 days / ፯ ቀን'],
        answer: isLeap ? '6 days / ፮ ቀን' : '5 days / ፭ ቀን',
        why: [
          yr + ' mod 4 = ' + (yr % 4) + (isLeap ? ' (leap year -> 6 days).' : ' (common year -> 5 days).'),
          yr + ' በ4 ሲካፈል ቀሪው ' + (yr % 4) + (isLeap ? ' ስለሆነ 6 ቀን ነው።' : ' ስለሆነ 5 ቀን ነው።')
        ]
      };
    }
    if (kind === 1 && window.etFasikaGregorian) {
      var ey = 2016 + Math.floor(Math.random() * 6);
      var g = window.etFasikaGregorian(ey);
      var mNames = ['', 'January', 'February', 'March', 'April', 'May'];
      var ans = mNames[g.month] + ' ' + g.day + ', ' + g.year;
      var w1 = mNames[g.month] + ' ' + (g.day > 7 ? g.day - 7 : g.day + 7) + ', ' + g.year;
      var w2 = 'March ' + Math.min(28, g.day) + ', ' + g.year;
      if (w2 === ans) w2 = 'May 3, ' + g.year;
      var w3 = mNames[g.month] + ' ' + (g.day + 2) + ', ' + g.year;
      return {
        q: ['On which Gregorian Sunday does Fasika fall in ' + ey + ' EC?', 'በ' + ey + ' ዓ.ም. ፋሲካ የሚውለው የግሪጎሪያን ቀን የቱ ነው?'],
        options: shuffle([ans, w1, w2, w3]),
        answer: ans,
        why: ['Bahire Hasab places Fasika 69 days after Nineveh Monday, always on Sunday.', 'በባሕረ ሃሳብ ፋሲካ ከነነዌ በ69 ቀን ሁልጊዜ እሑድ ይውላል።']
      };
    }
    var months = ['Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'];
    var idx = Math.floor(Math.random() * 12);
    var next = months[idx + 1];
    var distractors = shuffle(months.filter(function (m) { return m !== next && m !== months[idx]; })).slice(0, 3);
    return {
      q: ['Which Ethiopian month comes immediately after ' + months[idx] + '?', 'ከ' + months[idx] + ' በኋላ ወዲያው የሚመጣው ወር የቱ ነው?'],
      options: shuffle([next].concat(distractors)),
      answer: next,
      why: [months[idx] + ' is month #' + (idx + 1) + ', followed by ' + next + ' (#' + (idx + 2) + ').', months[idx] + ' ወር #' + (idx + 1) + ' ሲሆን ቀጣዩ ' + next + ' ነው።']
    };
  }

  function nextQuestion() {
    state.locked = false;
    state.question = Math.random() < 0.5 ? makeClockQuestion() : makeCalendarQuestion();
    render();
  }

  function stopTimer() {
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
  }

  function finishGame() {
    stopTimer();
    state.running = false;
    saveBest(state.score);
    $('d-status').textContent = t(
      'Finished! Score: ' + state.score + ' (' + state.correct + '/' + state.answered + ' accurate).',
      'ተጠናቋል! ነጥብ፡ ' + state.score + ' (' + state.correct + '/' + state.answered + ' ትክክል)።'
    );
    render();
  }

  function startGame(mode) {
    stopTimer();
    state.mode = mode || state.mode;
    state.running = true;
    state.score = 0;
    state.streak = 0;
    state.answered = 0;
    state.correct = 0;
    state.timeLeft = 60;
    $('d-status').textContent = '';
    if (state.mode === 'blitz') {
      state.timerId = setInterval(function () {
        state.timeLeft--;
        if ($('d-timer')) $('d-timer').textContent = state.timeLeft + 's';
        if (state.timeLeft <= 0) finishGame();
      }, 1000);
    }
    nextQuestion();
  }

  function render() {
    $('d-mode-practice').setAttribute('aria-pressed', String(state.mode === 'practice'));
    $('d-mode-blitz').setAttribute('aria-pressed', String(state.mode === 'blitz'));
    $('d-score').textContent = state.score;
    $('d-streak').textContent = state.streak;
    $('d-timer').textContent = state.mode === 'blitz' ? state.timeLeft + 's' : state.answered + '/12';
    var best = getBest();
    $('d-best').textContent = best === null ? '—' : best;

    var prompt = $('d-prompt');
    var opts = $('d-options');
    $('d-start').hidden = state.running;
    $('d-start').textContent = state.answered > 0 ? t('Play again', 'እንደገና ይጫወቱ') : t('Start duel', 'ጨዋታ ጀምር');

    if (!state.running || !state.question) {
      prompt.hidden = true;
      opts.innerHTML = '';
      return;
    }

    prompt.hidden = false;
    prompt.innerHTML =
      '<div class="article-kicker">' + (state.mode === 'blitz' ? t('60s Blitz', 'የ60 ሰከንድ ፍጥነት') : t('Practice Round', 'የልምምድ ዙር')) + '</div>' +
      '<h3>' + esc(state.question.q[am() ? 1 : 0]) + '</h3>';

    opts.innerHTML = '';
    state.question.options.forEach(function (opt) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'duel-option';
      b.textContent = opt;
      b.disabled = state.locked;
      b.addEventListener('click', function () {
        if (state.locked || !state.running) return;
        state.locked = true;
        state.answered++;
        var isRight = opt === state.question.answer;
        opts.querySelectorAll('.duel-option').forEach(function (btn) {
          btn.disabled = true;
          if (btn.textContent === state.question.answer) btn.classList.add('correct');
        });
        if (isRight) {
          state.correct++;
          state.streak++;
          state.score += 10 + Math.min(state.streak - 1, 5) * 2;
          $('d-status').textContent = t('Correct! ', 'ትክክል! ') + state.question.why[am() ? 1 : 0];
        } else {
          b.classList.add('wrong');
          state.streak = 0;
          $('d-status').textContent = t('Not quite — ', 'አይደለም — ') + state.question.why[am() ? 1 : 0];
        }
        saveBest(state.score);
        setTimeout(function () {
          if (!state.running) return;
          if (state.mode === 'practice' && state.answered >= 12) finishGame();
          else nextQuestion();
        }, 1100);
      });
      opts.appendChild(b);
    });
  }

  $('d-mode-practice').addEventListener('click', function () { startGame('practice'); });
  $('d-mode-blitz').addEventListener('click', function () { startGame('blitz'); });
  $('d-start').addEventListener('click', function () { startGame(state.mode); });
  document.addEventListener('ethiosync:languagechange', render);
  render();
})();
