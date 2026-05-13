
  /* ══ গেম মডাল সিস্টেম ══ */
  var gmState = {
    gameId: '', gameName: '', gameType: '',
    bet: 10, autoPlay: false, autoTimer: null,
    spinning: false, roundCount: 0
  };

  function openGameModal(id, name, badge, type) {
    if (!window.currentUser) { showToast('প্রথমে লগইন করুন!','error'); return; }
    gmState.gameId = id; gmState.gameName = name; gmState.gameType = type;
    gmState.spinning = false; gmState.roundCount = 0;
    document.getElementById('gmTitle').textContent = name;
    updateGmBalance();
    renderGameScreen(id, type);
    // spin বাটন টেক্সট পরিবর্তন
    var btn = document.getElementById('gmSpinBtn');
    if (type === 'fish') { btn.textContent = '🐟 মাছ ধরুন'; }
    else if (id === 'aviator' || id === 'flyx') { btn.textContent = '✈️ উড়ুন!'; }
    else if (type === 'card' || type === 'dice') { btn.textContent = '🎴 বেট করুন'; }
    else if (type === 'slot') { btn.textContent = '🎰 স্পিন!'; }
    else { btn.textContent = '🎮 খেলুন'; }
    document.getElementById('gameModal').classList.add('open');
  }

  function closeGameModal() {
    stopAuto();
    document.getElementById('gameModal').classList.remove('open');
  }

  function updateGmBalance() {
    var bal = window.currentUser ? Number(window.currentUser.balance||0) : 0;
    document.getElementById('gmBalDisplay').textContent = bal.toFixed(2);
  }

  function changeBet(v) {
    if (v === 'x2') { gmState.bet = Math.min(gmState.bet * 2, 10000); }
    else { gmState.bet = Math.max(10, Math.min(gmState.bet + v, 10000)); }
    document.getElementById('gmBetAmt').textContent = gmState.bet;
  }

  function toggleAuto() {
    gmState.autoPlay = !gmState.autoPlay;
    var btn = document.getElementById('autoBtn');
    if (gmState.autoPlay) {
      btn.classList.add('active');
      btn.textContent = 'STOP';
      gmState.autoTimer = setInterval(function(){ if(!gmState.spinning) doSpin(); }, 2200);
    } else { stopAuto(); }
  }

  function stopAuto() {
    gmState.autoPlay = false;
    clearInterval(gmState.autoTimer);
    var btn = document.getElementById('autoBtn');
    btn.classList.remove('active');
    btn.textContent = 'AUTO';
  }

  /* ══ গেম খেলা ও ব্যালেন্স আপডেট ══ */
  function doSpin() {
    if (gmState.spinning) return;
    if (!window.currentUser) { showToast('লগইন প্রয়োজন!','error'); return; }
    var bal = Number(window.currentUser.balance||0);
    if (bal < gmState.bet) { showToast('ব্যালেন্স কম!','error'); stopAuto(); return; }

    // মাছ ধরা গেমে "খেলুন" বাটন কাজ করে না (ট্যাপ করে খেলতে হয়)
    if (gmState.gameType === 'fish') {
      showToast('🐟 মাছে ট্যাপ করুন!', 'info'); return;
    }
    // অন্দর বাহার, বাকারা, ব্ল্যাকজ্যাক, সিক বো — বাটন থেকে খেলে
    if (['andar-bahar','teen-patti','baccarat','blackjack','sic-bo','7up7down','jhandi-munda','boxing-king','boxing-king2','virtual-cricket','virtual-football','greyhound','horse-racing'].indexOf(gmState.gameId) !== -1) {
      showToast('উপরের বাটন থেকে বেট করুন!', 'info'); return;
    }

    gmState.spinning = true;
    window.currentUser.balance = bal - gmState.bet;
    updateGmBalance();
    updateHeaderBalance();

    var btn = document.getElementById('gmSpinBtn');
    btn.textContent = '⏳ চলছে…';
    btn.disabled = true;

    // অ্যাভিয়েটর স্পেশাল
    if (gmState.gameId === 'aviator' || gmState.gameId === 'flyx') {
      var mult = 1.0;
      var crashed = false;
      var crashAt = 1.1 + Math.random() * 8;
      var multEl = document.getElementById('aviatorMult');
      var iv = setInterval(function(){
        mult += 0.08 + Math.random()*0.05;
        if (multEl) { multEl.textContent = mult.toFixed(2)+'x'; multEl.style.color = mult>3?'#ff4444':mult>2?'#ffaa00':'#00ff88'; }
        if (mult >= crashAt || Math.random() < 0.015) {
          clearInterval(iv);
          crashed = true;
          if (multEl) { multEl.textContent = '💥 CRASHED!'; multEl.style.color = '#ff4444'; }
          var result = calcResult(gmState.gameType, gmState.bet);
          applyResult(result);
          gmState.spinning = false;
          btn.textContent = '✈️ উড়ুন!';
          btn.disabled = false;
          gmState.roundCount++;
        }
      }, 100);
      return;
    }

    // স্লট রিল স্পিন
    if (document.getElementById('sr0_0')) {
      var result2 = calcResult(gmState.gameType, gmState.bet);
      var spinTime = 800 + Math.random() * 600;
      var winSymbols = ['🍒','7️⃣','💎','🌟','🔔','🍋','🍊','🎰','👑','💰'];
      var winSym = result2.win ? winSymbols[Math.floor(Math.random()*winSymbols.length)] : null;
      if (window.spinSlotReels) spinSlotReels(result2.win, winSym);
      setTimeout(function(){
        applyResult(result2);
        gmState.spinning = false;
        btn.textContent = '🎰 খেলুন';
        btn.disabled = false;
        gmState.roundCount++;
      }, spinTime);
      return;
    }

    var spinTime = 800 + Math.random() * 600;
    setTimeout(function(){
      var result = calcResult(gmState.gameType, gmState.bet);
      applyResult(result);
      gmState.spinning = false;
      btn.textContent = '🎰 খেলুন';
      btn.disabled = false;
      gmState.roundCount++;
    }, spinTime);
  }

  function calcResult(type, bet) {
    var rand = Math.random();
    // ব্যালেন্স কমার সম্ভাবনা ৫৮%, বাড়ার ৪২%
    if (rand < 0.58) {
      // হার — ০ থেকে বেটের ৮০%
      return { win: false, amount: 0, msg: '😔 হেরেছেন! আবার চেষ্টা করুন' };
    } else {
      var mult = type === 'crash' ? (1.2 + Math.random() * 4.8) :
                 type === 'fish'  ? (1.1 + Math.random() * 5.5) :
                 type === 'sport' ? (1.5 + Math.random() * 3.5) :
                 type === 'card'  ? (1.8 + Math.random() * 2.2) :
                 type === 'dice'  ? (1.5 + Math.random() * 4.5) :
                                    (1.1 + Math.random() * 6.8);
      var winAmt = Math.floor(bet * mult * 100) / 100;
      return { win: true, amount: winAmt, mult: mult.toFixed(2),
               msg: '🎉 জিতেছেন! ৳' + winAmt.toFixed(2) + ' (' + mult.toFixed(2) + 'x)' };
    }
  }

  function applyResult(result) {
    if (!window.currentUser.txHistory) window.currentUser.txHistory = [];
    var now = new Date();
    var timeStr = now.getFullYear()+'/'+(now.getMonth()+1).toString().padStart(2,'0')+'/'+now.getDate().toString().padStart(2,'0')+' '+now.getHours().toString().padStart(2,'0')+':'+now.getMinutes().toString().padStart(2,'0');
    if (result.win) {
      window.currentUser.balance = Number(window.currentUser.balance||0) + result.amount;
      window.currentUser.txHistory.push({ name: gmState.gameName, amt: result.amount, time: timeStr });
      showToast(result.msg, 'success');
      spawnCoins();
      flashWin();
    } else {
      window.currentUser.txHistory.push({ name: gmState.gameName, amt: -gmState.bet, time: timeStr });
      showToast(result.msg, 'error');
    }
    // সর্বোচ্চ ৫০টি রেকর্ড রাখো
    if (window.currentUser.txHistory.length > 50) window.currentUser.txHistory = window.currentUser.txHistory.slice(-50);
    updateGmBalance();
    updateHeaderBalance();
    animateBalance(result.win);
  }

  function updateHeaderBalance() {
    var els = document.querySelectorAll('.hdr-balance, #member-balance, #rw-balance, #claim-balance');
    var bal = Number(window.currentUser ? window.currentUser.balance : 0);
    els.forEach(function(el){ el.textContent = '৳' + bal.toLocaleString('bn-BD'); });
  }

  function animateBalance(win) {
    var el = document.getElementById('gmBalDisplay');
    if (!el) return;
    el.style.animation = 'none';
    el.offsetHeight; // reflow
    el.style.animation = win ? 'balanceUp 0.5s ease' : 'balanceDown 0.5s ease';
  }

  function spawnCoins() {
    for (var i = 0; i < 6; i++) {
      (function(idx){
        setTimeout(function(){
          var coin = document.createElement('div');
          coin.className = 'coin-effect';
          coin.textContent = '🪙';
          coin.style.left = (30 + Math.random() * 40) + '%';
          coin.style.top = (20 + Math.random() * 30) + '%';
          document.body.appendChild(coin);
          setTimeout(function(){ coin.remove(); }, 1100);
        }, idx * 100);
      })(i);
    }
  }

  function flashWin() {
    var body = document.getElementById('gmBody');
    if (body) {
      body.classList.remove('win-flash');
      body.offsetHeight;
      body.classList.add('win-flash');
      setTimeout(function(){ body.classList.remove('win-flash'); }, 1600);
    }
  }

  /* ══ গেম স্ক্রিন রেন্ডার ══ */
  function renderGameScreen(id, type) {
    var body = document.getElementById('gmBody');
    var screens = {
      'mines': renderMines,
      'plinko': renderPlinko,
      'tower': renderTower,
      'twister': renderTwister,
      'money-jump': renderMoneyJump,
      'roulette': renderRoulette,
      'dragon-tiger': renderDragonTiger,
      'andar-bahar': renderAndarBahar,
      'teen-patti': renderTeenPatti,
      'baccarat': renderBaccarat,
      'blackjack': renderBlackjack,
      'sic-bo': renderSicBo,
      '7up7down': renderSicBo,
      'jhandi-munda': renderJhandiMunda,
      'mega-fishing': renderFishGame,
      'bombing-fishing': renderFishGame,
      'royal-fishing': renderFishGame,
      'fishing-war': renderFishGame,
      'jackpot-fishing': renderFishGame,
      'happy-fishing': renderFishGame,
      'dino-tycoon': renderFishGame,
      'alien-invasion': renderFishGame,
      'aviator': renderAviator,
      'flyx': renderAviator,
      'boxing-king': renderBoxingKing,
      'boxing-king2': renderBoxingKing,
      'virtual-cricket': renderCricket,
      'virtual-football': renderCricket,
      'greyhound': renderRace,
      'horse-racing': renderRace,
    };
    // slot গেমের জন্য slot screen
    if (type === 'slot' || type === 'crash') {
      if (screens[id]) { body.innerHTML = screens[id](); }
      else { body.innerHTML = renderSlotGame(id); }
    } else {
      if (screens[id]) { body.innerHTML = screens[id](); }
      else { body.innerHTML = renderDefaultGame(id, type); }
    }
  }

  /* স্লট গেম - রিল সহ */
  function renderSlotGame(id) {
    var symbols = ['🍒','7️⃣','💎','🌟','🔔','🍋','🍊','🎰','👑','💰'];
    var reels = '';
    for (var r = 0; r < 3; r++) {
      var col = '';
      for (var s = 0; s < 3; s++) {
        col += '<div id="sr'+r+'_'+s+'" style="width:60px;height:60px;background:rgba(0,0,0,0.5);border:1px solid rgba(255,215,0,0.3);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:1.8rem;transition:all 0.1s">'
          + symbols[Math.floor(Math.random()*symbols.length)] + '</div>';
      }
      reels += '<div style="display:flex;flex-direction:column;gap:4px;background:rgba(0,0,0,0.4);border:2px solid rgba(255,215,0,0.3);border-radius:10px;padding:6px">' + col + '</div>';
    }
    return '<div id="slotScreen" style="height:100%;background:linear-gradient(180deg,#0d0020,#1a0040);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:1rem 1rem 130px">'
      + '<div style="font-size:1rem;font-weight:900;color:#ffd700;text-shadow:0 0 15px rgba(255,215,0,0.6);letter-spacing:0.05em">🎰 ' + (document.getElementById('gmTitle').textContent) + '</div>'
      + '<div style="display:flex;gap:8px;background:linear-gradient(135deg,#1a0040,#2d0060);border:2px solid rgba(255,215,0,0.5);border-radius:14px;padding:10px;box-shadow:0 0 30px rgba(255,215,0,0.2)">' + reels + '</div>'
      + '<div id="gmResultDisplay" style="min-height:2.5rem;text-align:center;font-size:0.85rem;font-weight:700;color:#ffd700"></div>'
      + '<div style="display:flex;gap:0.5rem;flex-wrap:wrap;justify-content:center">'
      + '<div style="background:rgba(0,0,0,0.4);border:1px solid rgba(255,215,0,0.2);border-radius:8px;padding:0.3rem 0.6rem;font-size:0.6rem;color:#9B8E74">🍒🍒🍒 = 2x</div>'
      + '<div style="background:rgba(0,0,0,0.4);border:1px solid rgba(255,215,0,0.2);border-radius:8px;padding:0.3rem 0.6rem;font-size:0.6rem;color:#9B8E74">💎💎💎 = 10x</div>'
      + '<div style="background:rgba(0,0,0,0.4);border:1px solid rgba(255,215,0,0.2);border-radius:8px;padding:0.3rem 0.6rem;font-size:0.6rem;color:#ffd700">7️⃣7️⃣7️⃣ = 50x!</div>'
      + '</div>'
      + '</div>';
  }

  /* স্লট রিল স্পিন ইফেক্ট */
  window.spinSlotReels = function(win, winSymbol) {
    var symbols = ['🍒','7️⃣','💎','🌟','🔔','🍋','🍊','🎰','👑','💰'];
    var rounds = 0; var maxRounds = 8;
    var timer = setInterval(function() {
      for (var r = 0; r < 3; r++) {
        for (var s = 0; s < 3; s++) {
          var cell = document.getElementById('sr'+r+'_'+s);
          if (cell) cell.textContent = symbols[Math.floor(Math.random()*symbols.length)];
        }
      }
      rounds++;
      if (rounds >= maxRounds) {
        clearInterval(timer);
        if (win && winSymbol) {
          for (var r2 = 0; r2 < 3; r2++) {
            var cell2 = document.getElementById('sr'+r2+'_1');
            if (cell2) cell2.textContent = winSymbol;
          }
        }
      }
    }, 80);
  };

  function renderDefaultGame(id, type) {
    var icons = {
      slot:'🎰', card:'🃏', fish:'🐟', dice:'🎲', sport:'🏆', crash:'🚀', boxing:'🥊', jump:'💰', roulette:'🎡'
    };
    var icon = icons[type] || '🎮';
    var bgColors = {
      slot:'#0d0520', card:'#050a1a', fish:'#001a2a', dice:'#1a1000', sport:'#001a00',
      crash:'#000011', boxing:'#1a0000', jump:'#001a00', roulette:'#1a0000'
    };
    var bg = bgColors[type] || '#0d0d20';
    return '<div style="height:100%;background:' + bg + ';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.5rem;padding:1.5rem 1rem 120px">'
      + '<div style="font-size:5rem;animation:gamePulse 1.5s ease-in-out infinite;filter:drop-shadow(0 0 20px rgba(255,215,0,0.5))">' + icon + '</div>'
      + '<div style="text-align:center">'
      + '<div style="font-size:1.3rem;font-weight:900;color:#ffd700;text-shadow:0 0 20px rgba(255,215,0,0.6)">' + (document.getElementById('gmTitle').textContent) + '</div>'
      + '<div style="font-size:0.75rem;color:#9B8E74;margin-top:0.3rem">নিচের বাটন চাপুন এবং খেলুন!</div>'
      + '</div>'
      + '<div id="gmResultDisplay" style="min-height:3rem;text-align:center"></div>'
      + '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:0.3rem;opacity:0.3">'
      + Array(10).fill(0).map(function(){ return '<div style="width:28px;height:28px;border-radius:50%;background:rgba(201,168,76,0.3);border:1px solid rgba(201,168,76,0.2)"></div>'; }).join('')
      + '</div>'
      + '</div>';
  }

  /* মাছ ধরা গেম */
  function renderFishGame() {
    var fishes = ['🐟','🐠','🦈','🐡','🦑','🐙','🦞','🦀','🐬','🐳'];
    var fish_html = '';
    for (var i = 0; i < 8; i++) {
      var f = fishes[Math.floor(Math.random()*fishes.length)];
      var top = 10 + Math.random() * 70;
      var left = 5 + Math.random() * 85;
      var dir = Math.random() > 0.5 ? '' : 'scaleX(-1)';
      var pts = [10,20,50,100,200,500][Math.floor(Math.random()*6)];
      fish_html += '<div onclick="catchFish(this,'+pts+')" id="fish'+i+'" style="position:absolute;top:'+top+'%;left:'+left+'%;font-size:2rem;cursor:pointer;transform:'+dir+';animation:fishSwim '+(1.5+Math.random()*2)+'s ease-in-out infinite;transition:all 0.2s;user-select:none" data-pts="'+pts+'">'+f+'<div style="position:absolute;top:-14px;left:50%;transform:translateX(-50%);font-size:0.5rem;color:#ffd700;font-weight:900;background:rgba(0,0,0,0.7);border-radius:4px;padding:1px 4px;white-space:nowrap">৳'+pts+'</div></div>';
    }
    return '<div style="height:100%;background:linear-gradient(180deg,#001a2a,#003355,#004466);position:relative;overflow:hidden;padding-bottom:130px">'
      + '<div style="position:absolute;top:0.5rem;left:50%;transform:translateX(-50%);font-size:0.8rem;font-weight:700;color:#00ccff;text-shadow:0 0 10px #00ccff;white-space:nowrap">🎣 মাছ ট্যাপ করে ধরুন!</div>'
      + '<div style="position:absolute;bottom:130px;left:0;right:0;height:40px;background:rgba(0,150,200,0.15);border-top:1px solid rgba(0,200,255,0.2)"></div>'
      + fish_html
      + '<div id="gmResultDisplay" style="position:absolute;top:2rem;left:50%;transform:translateX(-50%);text-align:center;font-size:0.85rem;font-weight:700;color:#ffd700;white-space:nowrap"></div>'
      + '</div>';
  }

  window.catchFish = function(el, pts) {
    if (!window.currentUser) return;
    el.style.display = 'none';
    var winAmt = Math.floor(gmState.bet * (pts/100) * (0.5 + Math.random()) * 100)/100;
    window.currentUser.balance = Number(window.currentUser.balance||0) + winAmt;
    updateGmBalance(); updateHeaderBalance();
    spawnCoins();
    var disp = document.getElementById('gmResultDisplay');
    if (disp) { disp.textContent = '🎣 ধরা পড়েছে! +৳' + winAmt.toFixed(2); }
    // মাছ রিসেট
    setTimeout(function(){
      el.style.display = '';
      el.style.top = (10 + Math.random()*70) + '%';
      el.style.left = (5 + Math.random()*85) + '%';
    }, 2000);
  };

  /* অ্যাভিয়েটর / ক্র্যাশ গেম */
  function renderAviator() {
    return '<div id="aviatorScreen" style="height:100%;background:linear-gradient(180deg,#000011,#001133);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:1rem 1rem 130px;position:relative">'
      + '<div style="font-size:0.85rem;color:#aaaaff;font-weight:700">✈️ ' + (document.getElementById('gmTitle').textContent) + '</div>'
      + '<div style="background:rgba(0,0,50,0.8);border:1px solid rgba(100,100,255,0.4);border-radius:14px;padding:1.5rem 2rem;text-align:center">'
      + '<div style="font-size:0.7rem;color:#aaaaff;margin-bottom:0.3rem">মাল্টিপ্লায়ার</div>'
      + '<div id="aviatorMult" style="font-size:3rem;font-weight:900;color:#00ff88;text-shadow:0 0 20px rgba(0,255,136,0.7);font-family:monospace">1.00x</div>'
      + '<div style="font-size:2rem;margin-top:0.5rem;animation:towerRise 0.5s ease-in-out infinite">✈️</div>'
      + '</div>'
      + '<div id="gmResultDisplay" style="min-height:2rem;text-align:center;font-size:0.85rem;font-weight:700;color:#ffd700"></div>'
      + '<div style="font-size:0.7rem;color:#6666aa;text-align:center">খেলুন বাটন চাপুন, মাল্টিপ্লায়ার বাড়বে।<br>সময়মতো ক্যাশআউট করুন!</div>'
      + '</div>';
  }

  /* অন্দর বাহার */
  function renderAndarBahar() {
    var suits = ['♠','♥','♦','♣'];
    var vals = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
    function randCard(color) {
      var s = suits[Math.floor(Math.random()*4)];
      var v = vals[Math.floor(Math.random()*13)];
      var c = (s=='♥'||s=='♦') ? '#ff4444' : '#fff';
      return '<div style="width:44px;height:60px;background:#fff;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:0.9rem;font-weight:900;color:'+c+';box-shadow:0 2px 8px rgba(0,0,0,0.5);border:1px solid #ddd">'+v+s+'</div>';
    }
    return '<div style="height:100%;background:linear-gradient(180deg,#1a0000,#440000);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:1rem 1rem 130px">'
      + '<div style="font-size:0.9rem;font-weight:900;color:#ffd700">🃏 অন্দর বাহার</div>'
      + '<div style="background:rgba(0,0,0,0.4);border:2px solid rgba(255,215,0,0.4);border-radius:14px;padding:1rem;text-align:center">'
      + '<div style="font-size:0.65rem;color:#aaa;margin-bottom:0.5rem">মধ্যবর্তী কার্ড</div>'
      + '<div style="display:flex;justify-content:center">' + randCard() + '</div>'
      + '</div>'
      + '<div style="display:flex;gap:2rem">'
      + '<div id="ab-andar" onclick="betAndarBahar(\'andar\')" style="background:rgba(0,100,0,0.5);border:2px solid #00cc44;border-radius:12px;padding:0.75rem 1.5rem;text-align:center;cursor:pointer"><div style="font-size:0.75rem;font-weight:900;color:#00ff88">ANDAR</div><div style="font-size:0.6rem;color:#aaffaa">ভিতরে</div></div>'
      + '<div id="ab-bahar" onclick="betAndarBahar(\'bahar\')" style="background:rgba(100,0,0,0.5);border:2px solid #ff4444;border-radius:12px;padding:0.75rem 1.5rem;text-align:center;cursor:pointer"><div style="font-size:0.75rem;font-weight:900;color:#ff6666">BAHAR</div><div style="font-size:0.6rem;color:#ffaaaa">বাইরে</div></div>'
      + '</div>'
      + '<div id="gmResultDisplay" style="min-height:2rem;text-align:center;font-size:0.85rem;font-weight:700;color:#ffd700"></div>'
      + '</div>';
  }

  window.betAndarBahar = function(side) {
    if (!window.currentUser) return;
    var bal = Number(window.currentUser.balance||0);
    if (bal < gmState.bet) { showToast('ব্যালেন্স কম!','error'); return; }
    window.currentUser.balance = bal - gmState.bet;
    updateGmBalance(); updateHeaderBalance();
    var win = Math.random() > 0.48;
    var disp = document.getElementById('gmResultDisplay');
    if (win) {
      var winAmt = Math.floor(gmState.bet * 1.9 * 100)/100;
      window.currentUser.balance = Number(window.currentUser.balance||0) + winAmt;
      updateGmBalance(); updateHeaderBalance();
      spawnCoins();
      if(disp) disp.innerHTML = '<span style="color:#00ff88">🎉 '+side.toUpperCase()+' জিতেছে! +৳'+winAmt.toFixed(2)+'</span>';
    } else {
      if(disp) disp.innerHTML = '<span style="color:#ff4444">😔 হেরেছেন! আবার চেষ্টা করুন</span>';
    }
  };

  /* তিন পাত্তি */
  function renderTeenPatti() {
    function card() {
      var s=['♠','♥','♦','♣'],v=['A','K','Q','J','10','9','8','7'];
      var si=s[Math.floor(Math.random()*4)],vi=v[Math.floor(Math.random()*8)];
      var c=(si=='♥'||si=='♦')?'#ff4444':'#111';
      return '<div style="width:36px;height:52px;background:#fff;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:900;color:'+c+';box-shadow:0 2px 6px rgba(0,0,0,0.5)">'+vi+si+'</div>';
    }
    var playerCards='',dealerCards='';
    for(var i=0;i<3;i++){playerCards+=card();dealerCards+=card();}
    return '<div style="height:100%;background:linear-gradient(180deg,#001a00,#004400);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:1rem 1rem 130px">'
      + '<div style="font-size:0.9rem;font-weight:900;color:#ffd700">🂡 তিন পাত্তি</div>'
      + '<div style="text-align:center"><div style="font-size:0.6rem;color:#aaaaaa;margin-bottom:0.4rem">ডিলার</div><div style="display:flex;gap:4px;justify-content:center">'+dealerCards+'</div></div>'
      + '<div style="background:rgba(0,0,0,0.4);border:1px solid rgba(255,215,0,0.3);border-radius:50%;width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:1rem;color:#ffd700">VS</div>'
      + '<div style="text-align:center"><div style="font-size:0.6rem;color:#aaffaa;margin-bottom:0.4rem">আপনার হাত</div><div style="display:flex;gap:4px;justify-content:center">'+playerCards+'</div></div>'
      + '<div id="gmResultDisplay" style="min-height:2rem;text-align:center;font-size:0.85rem;font-weight:700;color:#ffd700"></div>'
      + '</div>';
  }

  /* বাকারা */
  function renderBaccarat() {
    function card() {
      var s=['♠','♥','♦','♣'],v=['A','2','3','4','5','6','7','8','9','10'];
      var si=s[Math.floor(Math.random()*4)],vi=v[Math.floor(Math.random()*10)];
      var c=(si=='♥'||si=='♦')?'#ff4444':'#111';
      return '<div style="width:36px;height:52px;background:#fff;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:900;color:'+c+';box-shadow:0 2px 6px rgba(0,0,0,0.5)">'+vi+si+'</div>';
    }
    return '<div style="height:100%;background:linear-gradient(180deg,#001a1a,#004455);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.8rem;padding:0.8rem 1rem 130px">'
      + '<div style="font-size:0.9rem;font-weight:900;color:#ffd700">🎴 বাকারা VIP TABLE</div>'
      + '<div style="background:rgba(0,0,0,0.5);border:2px solid rgba(255,215,0,0.4);border-radius:14px;padding:0.8rem 1rem;width:100%;max-width:300px">'
      + '<div style="display:flex;justify-content:space-between;margin-bottom:0.6rem">'
      + '<div style="text-align:center"><div style="font-size:0.6rem;color:#aaa;margin-bottom:0.3rem">ব্যাংকার</div><div style="display:flex;gap:3px">'+card()+card()+'</div></div>'
      + '<div style="text-align:center"><div style="font-size:0.6rem;color:#aaa;margin-bottom:0.3rem">প্লেয়ার</div><div style="display:flex;gap:3px">'+card()+card()+'</div></div>'
      + '</div>'
      + '</div>'
      + '<div style="display:flex;gap:0.5rem">'
      + '<div onclick="betBaccarat(\'player\')" style="background:rgba(0,0,150,0.5);border:2px solid #4488ff;border-radius:10px;padding:0.6rem 1rem;cursor:pointer;text-align:center"><div style="font-size:0.7rem;font-weight:900;color:#88aaff">PLAYER</div><div style="font-size:0.55rem;color:#6688ff">1:1</div></div>'
      + '<div onclick="betBaccarat(\'tie\')" style="background:rgba(0,100,0,0.5);border:2px solid #00ff88;border-radius:10px;padding:0.6rem 1rem;cursor:pointer;text-align:center"><div style="font-size:0.7rem;font-weight:900;color:#00ff88">TIE</div><div style="font-size:0.55rem;color:#aaffaa">8:1</div></div>'
      + '<div onclick="betBaccarat(\'banker\')" style="background:rgba(150,0,0,0.5);border:2px solid #ff4444;border-radius:10px;padding:0.6rem 1rem;cursor:pointer;text-align:center"><div style="font-size:0.7rem;font-weight:900;color:#ff6666">BANKER</div><div style="font-size:0.55rem;color:#ffaaaa">0.95:1</div></div>'
      + '</div>'
      + '<div id="gmResultDisplay" style="min-height:2rem;text-align:center;font-size:0.85rem;font-weight:700;color:#ffd700"></div>'
      + '</div>';
  }
  window.betBaccarat = function(side) {
    if (!window.currentUser) return;
    var bal = Number(window.currentUser.balance||0);
    if (bal < gmState.bet) { showToast('ব্যালেন্স কম!','error'); return; }
    window.currentUser.balance = bal - gmState.bet;
    updateGmBalance(); updateHeaderBalance();
    var results = ['player','tie','banker'];
    var result = results[Math.floor(Math.random()*3)];
    var mult = {player:2, tie:9, banker:1.95};
    var disp = document.getElementById('gmResultDisplay');
    if (result === side) {
      var w = Math.floor(gmState.bet * mult[side] * 100)/100;
      window.currentUser.balance = Number(window.currentUser.balance||0) + w;
      updateGmBalance(); updateHeaderBalance(); spawnCoins();
      if(disp) disp.innerHTML = '<span style="color:#00ff88">🎉 '+side.toUpperCase()+' জিতেছে! +৳'+w.toFixed(2)+'</span>';
    } else {
      if(disp) disp.innerHTML = '<span style="color:#ff4444">😔 '+result.toUpperCase()+' জিতেছে! হেরেছেন</span>';
    }
  };

  /* ব্ল্যাকজ্যাক */
  function renderBlackjack() {
    function card() {
      var s=['♠','♥','♦','♣'],v=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
      var si=s[Math.floor(Math.random()*4)],vi=v[Math.floor(Math.random()*13)];
      var c=(si=='♥'||si=='♦')?'#ff4444':'#111';
      return '<div style="width:38px;height:54px;background:#fff;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:900;color:'+c+';box-shadow:0 2px 6px rgba(0,0,0,0.5)">'+vi+si+'</div>';
    }
    return '<div style="height:100%;background:linear-gradient(180deg,#000,#222);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.8rem;padding:0.8rem 1rem 130px">'
      + '<div style="font-size:0.9rem;font-weight:900;color:#fff">♠️ ব্ল্যাকজ্যাক</div>'
      + '<div style="text-align:center"><div style="font-size:0.6rem;color:#aaa;margin-bottom:0.3rem">ডিলার</div><div style="display:flex;gap:4px;justify-content:center">'+card()+'<div style="width:38px;height:54px;background:linear-gradient(135deg,#8B0000,#c0392b);border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:1rem;color:#fff">🂠</div></div></div>'
      + '<div style="text-align:center"><div style="font-size:0.6rem;color:#aaffaa;margin-bottom:0.3rem">আপনি</div><div style="display:flex;gap:4px;justify-content:center" id="bjPlayerCards">'+card()+card()+'</div></div>'
      + '<div style="display:flex;gap:0.5rem">'
      + '<div onclick="bjHit()" style="background:rgba(0,150,0,0.5);border:2px solid #00cc44;border-radius:10px;padding:0.55rem 1.2rem;cursor:pointer;font-size:0.75rem;font-weight:900;color:#00ff88">HIT</div>'
      + '<div onclick="bjStand()" style="background:rgba(150,0,0,0.5);border:2px solid #ff4444;border-radius:10px;padding:0.55rem 1.2rem;cursor:pointer;font-size:0.75rem;font-weight:900;color:#ff6666">STAND</div>'
      + '</div>'
      + '<div id="gmResultDisplay" style="min-height:2rem;text-align:center;font-size:0.85rem;font-weight:700;color:#ffd700"></div>'
      + '</div>';
  }
  window.bjHit = function() {
    var vals=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],suits=['♠','♥','♦','♣'];
    var v=vals[Math.floor(Math.random()*13)],s=suits[Math.floor(Math.random()*4)];
    var c=(s=='♥'||s=='♦')?'#ff4444':'#111';
    var el=document.getElementById('bjPlayerCards');
    if(el){var d=document.createElement('div');d.style.cssText='width:38px;height:54px;background:#fff;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:900;color:'+c+';box-shadow:0 2px 6px rgba(0,0,0,0.5)';d.textContent=v+s;el.appendChild(d);}
    if(Math.random()<0.3){var disp=document.getElementById('gmResultDisplay');if(disp)disp.innerHTML='<span style="color:#ff4444">💥 Bust! হেরেছেন</span>';}
  };
  window.bjStand = function() {
    var win = Math.random() > 0.48;
    var disp = document.getElementById('gmResultDisplay');
    if (!window.currentUser) return;
    var bal = Number(window.currentUser.balance||0);
    if (bal < gmState.bet) { if(disp) disp.innerHTML='<span style="color:#ff4444">ব্যালেন্স কম!</span>'; return; }
    window.currentUser.balance = bal - gmState.bet;
    if (win) {
      var w = Math.floor(gmState.bet*2*100)/100;
      window.currentUser.balance = Number(window.currentUser.balance||0) + w;
      spawnCoins();
      if(disp) disp.innerHTML='<span style="color:#00ff88">🎉 আপনি জিতেছেন! +৳'+w.toFixed(2)+'</span>';
    } else {
      if(disp) disp.innerHTML='<span style="color:#ff4444">😔 ডিলার জিতেছে!</span>';
    }
    updateGmBalance(); updateHeaderBalance();
  };

  /* সিক বো */
  function renderSicBo() {
    return '<div style="height:100%;background:linear-gradient(180deg,#1a1a00,#333300);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:1rem 1rem 130px">'
      + '<div style="font-size:0.9rem;font-weight:900;color:#ffd700">🎲 সিক বো / ৭ আপ ৭ ডাউন</div>'
      + '<div style="display:flex;gap:0.8rem" id="sicDice">'
      + '<div style="font-size:3rem;animation:diceRoll 2s ease-in-out infinite">🎲</div>'
      + '<div style="font-size:3rem;animation:diceRoll 2.3s ease-in-out infinite">🎲</div>'
      + '<div style="font-size:3rem;animation:diceRoll 1.8s ease-in-out infinite">🎲</div>'
      + '</div>'
      + '<div style="display:flex;gap:0.4rem;flex-wrap:wrap;justify-content:center">'
      + '<div onclick="betSicBo(\'small\')" style="background:rgba(0,0,150,0.5);border:2px solid #4488ff;border-radius:10px;padding:0.5rem 0.8rem;cursor:pointer;text-align:center;min-width:70px"><div style="font-size:0.7rem;font-weight:900;color:#88aaff">SMALL</div><div style="font-size:0.55rem;color:#6688ff">3-10</div></div>'
      + '<div onclick="betSicBo(\'big\')" style="background:rgba(150,0,0,0.5);border:2px solid #ff4444;border-radius:10px;padding:0.5rem 0.8rem;cursor:pointer;text-align:center;min-width:70px"><div style="font-size:0.7rem;font-weight:900;color:#ff6666">BIG</div><div style="font-size:0.55rem;color:#ffaaaa">11-18</div></div>'
      + '<div onclick="betSicBo(\'triple\')" style="background:rgba(150,100,0,0.5);border:2px solid #ffd700;border-radius:10px;padding:0.5rem 0.8rem;cursor:pointer;text-align:center;min-width:70px"><div style="font-size:0.7rem;font-weight:900;color:#ffd700">TRIPLE</div><div style="font-size:0.55rem;color:#ffcc44">24x!</div></div>'
      + '</div>'
      + '<div id="gmResultDisplay" style="min-height:2rem;text-align:center;font-size:0.85rem;font-weight:700;color:#ffd700"></div>'
      + '</div>';
  }
  window.betSicBo = function(bet) {
    if (!window.currentUser) return;
    var bal = Number(window.currentUser.balance||0);
    if (bal < gmState.bet) { showToast('ব্যালেন্স কম!','error'); return; }
    window.currentUser.balance = bal - gmState.bet;
    updateGmBalance(); updateHeaderBalance();
    var total = Math.floor(Math.random()*16)+3;
    var result = total<=10?'small':'big';
    var isTriple = (Math.random() < 0.04);
    var disp = document.getElementById('gmResultDisplay');
    if (isTriple && bet==='triple') {
      var w = Math.floor(gmState.bet*24*100)/100;
      window.currentUser.balance = Number(window.currentUser.balance||0) + w;
      updateGmBalance(); updateHeaderBalance(); spawnCoins();
      if(disp) disp.innerHTML='<span style="color:#ffd700">🎲 TRIPLE! +৳'+w.toFixed(2)+'</span>';
    } else if (!isTriple && bet===result) {
      var w2 = Math.floor(gmState.bet*2*100)/100;
      window.currentUser.balance = Number(window.currentUser.balance||0) + w2;
      updateGmBalance(); updateHeaderBalance(); spawnCoins();
      if(disp) disp.innerHTML='<span style="color:#00ff88">🎉 '+result.toUpperCase()+' ('+total+')! +৳'+w2.toFixed(2)+'</span>';
    } else {
      if(disp) disp.innerHTML='<span style="color:#ff4444">😔 '+result.toUpperCase()+' ('+total+') এলো! হেরেছেন</span>';
    }
  };

  /* ঝান্ডি মুন্ডা */
  function renderJhandiMunda() {
    var symbols_jm = ['♠','♥','♦','♣','🌙','🌟'];
    var grid_html = '';
    for (var i=0; i<6; i++) {
      grid_html += '<div onclick="betJM(\''+symbols_jm[i]+'\')" style="width:55px;height:55px;background:rgba(0,0,0,0.5);border:2px solid rgba(255,215,0,0.3);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:1.8rem;cursor:pointer;transition:all 0.2s">'+symbols_jm[i]+'</div>';
    }
    return '<div style="height:100%;background:linear-gradient(180deg,#1a1000,#443300);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:1rem 1rem 130px">'
      + '<div style="font-size:0.9rem;font-weight:900;color:#ffd700">🎯 ঝান্ডি মুন্ডা</div>'
      + '<div style="display:flex;gap:4px" id="jmDice"><div style="font-size:2.5rem;animation:diceRoll 1.5s infinite">🎲</div><div style="font-size:2.5rem;animation:diceRoll 1.8s infinite">🎲</div><div style="font-size:2.5rem;animation:diceRoll 2s infinite">🎲</div></div>'
      + '<div style="font-size:0.65rem;color:#aaa">প্রতীক বেছে নিন</div>'
      + '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' + grid_html + '</div>'
      + '<div id="gmResultDisplay" style="min-height:2rem;text-align:center;font-size:0.85rem;font-weight:700;color:#ffd700"></div>'
      + '</div>';
  }
  window.betJM = function(sym) {
    if (!window.currentUser) return;
    var bal = Number(window.currentUser.balance||0);
    if (bal < gmState.bet) { showToast('ব্যালেন্স কম!','error'); return; }
    window.currentUser.balance = bal - gmState.bet;
    updateGmBalance(); updateHeaderBalance();
    var syms=['♠','♥','♦','♣','🌙','🌟'];
    var rolls=[syms[Math.floor(Math.random()*6)],syms[Math.floor(Math.random()*6)],syms[Math.floor(Math.random()*6)]];
    var matches=rolls.filter(function(s){return s===sym;}).length;
    var disp=document.getElementById('gmResultDisplay');
    if(matches>0){
      var w=Math.floor(gmState.bet*(matches+1)*100)/100;
      window.currentUser.balance=Number(window.currentUser.balance||0)+w;
      updateGmBalance();updateHeaderBalance();spawnCoins();
      if(disp)disp.innerHTML='<span style="color:#00ff88">🎉 '+matches+'টি মিলেছে! +৳'+w.toFixed(2)+'</span>';
    }else{
      if(disp)disp.innerHTML='<span style="color:#ff4444">😔 মিলেনি ['+rolls.join('')+']</span>';
    }
  };

  /* বক্সিং কিং */
  function renderBoxingKing() {
    return '<div style="height:100%;background:linear-gradient(180deg,#1a0000,#440000);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:1rem 1rem 130px">'
      + '<div style="font-size:0.9rem;font-weight:900;color:#ffd700">🥊 বক্সিং কিং</div>'
      + '<div style="display:flex;gap:2rem;align-items:center">'
      + '<div style="text-align:center"><div style="font-size:3.5rem;animation:gamePulse 1.5s infinite">🥊</div><div style="font-size:0.65rem;color:#ff6666;font-weight:700">PLAYER</div></div>'
      + '<div style="font-size:1.5rem;color:#ffd700;font-weight:900">VS</div>'
      + '<div style="text-align:center"><div style="font-size:3.5rem;animation:gamePulse 1.8s infinite">🥊</div><div style="font-size:0.65rem;color:#ff6666;font-weight:700">CPU</div></div>'
      + '</div>'
      + '<div style="display:flex;gap:0.5rem">'
      + '<div onclick="boxingFight(\'jab\')" style="background:rgba(150,0,0,0.5);border:2px solid #ff4444;border-radius:10px;padding:0.55rem 0.9rem;cursor:pointer;font-size:0.75rem;font-weight:900;color:#ff6666">JAB</div>'
      + '<div onclick="boxingFight(\'hook\')" style="background:rgba(0,0,150,0.5);border:2px solid #4488ff;border-radius:10px;padding:0.55rem 0.9rem;cursor:pointer;font-size:0.75rem;font-weight:900;color:#88aaff">HOOK</div>'
      + '<div onclick="boxingFight(\'upper\')" style="background:rgba(0,100,0,0.5);border:2px solid #00cc44;border-radius:10px;padding:0.55rem 0.9rem;cursor:pointer;font-size:0.75rem;font-weight:900;color:#00ff88">UPPER</div>'
      + '</div>'
      + '<div id="gmResultDisplay" style="min-height:2rem;text-align:center;font-size:0.85rem;font-weight:700;color:#ffd700"></div>'
      + '</div>';
  }
  window.boxingFight = function(move) {
    if (!window.currentUser) return;
    var bal = Number(window.currentUser.balance||0);
    if (bal < gmState.bet) { showToast('ব্যালেন্স কম!','error'); return; }
    window.currentUser.balance = bal - gmState.bet;
    updateGmBalance(); updateHeaderBalance();
    var win = Math.random() > 0.45;
    var disp = document.getElementById('gmResultDisplay');
    if (win) {
      var w = Math.floor(gmState.bet*2*100)/100;
      window.currentUser.balance = Number(window.currentUser.balance||0)+w;
      updateGmBalance();updateHeaderBalance();spawnCoins();
      if(disp)disp.innerHTML='<span style="color:#00ff88">🥊 KO! জিতেছেন! +৳'+w.toFixed(2)+'</span>';
    } else {
      if(disp)disp.innerHTML='<span style="color:#ff4444">😔 হেরেছেন! আবার চেষ্টা করুন</span>';
    }
  };

  /* ক্রিকেট */
  function renderCricket() {
    var teams = [['BAN','🏏'],['IND','🏏'],['PAK','🏏'],['AUS','🏏'],['ENG','🏏']];
    var t1=teams[Math.floor(Math.random()*5)],t2=teams[Math.floor(Math.random()*5)];
    return '<div style="height:100%;background:linear-gradient(180deg,#003300,#005500);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:1rem 1rem 130px">'
      + '<div style="font-size:0.9rem;font-weight:900;color:#ffd700">🏏 ভার্চুয়াল ক্রিকেট</div>'
      + '<div style="display:flex;gap:2rem;align-items:center">'
      + '<div style="text-align:center;background:rgba(0,0,0,0.4);border:2px solid rgba(255,215,0,0.3);border-radius:12px;padding:0.8rem 1.2rem"><div style="font-size:2rem">'+t1[1]+'</div><div style="font-size:0.8rem;font-weight:900;color:#ffd700">'+t1[0]+'</div></div>'
      + '<div style="font-size:1.2rem;color:#ffd700">VS</div>'
      + '<div style="text-align:center;background:rgba(0,0,0,0.4);border:2px solid rgba(255,215,0,0.3);border-radius:12px;padding:0.8rem 1.2rem"><div style="font-size:2rem">'+t2[1]+'</div><div style="font-size:0.8rem;font-weight:900;color:#ffd700">'+t2[0]+'</div></div>'
      + '</div>'
      + '<div style="display:flex;gap:0.5rem">'
      + '<div onclick="betSport(\'team1\')" style="background:rgba(0,100,0,0.5);border:2px solid #00cc44;border-radius:10px;padding:0.55rem 1rem;cursor:pointer;font-size:0.75rem;font-weight:900;color:#00ff88">'+t1[0]+' জিতবে</div>'
      + '<div onclick="betSport(\'draw\')" style="background:rgba(0,0,0,0.5);border:2px solid #aaa;border-radius:10px;padding:0.55rem 1rem;cursor:pointer;font-size:0.75rem;font-weight:900;color:#aaa">ড্র</div>'
      + '<div onclick="betSport(\'team2\')" style="background:rgba(150,0,0,0.5);border:2px solid #ff4444;border-radius:10px;padding:0.55rem 1rem;cursor:pointer;font-size:0.75rem;font-weight:900;color:#ff6666">'+t2[0]+' জিতবে</div>'
      + '</div>'
      + '<div id="gmResultDisplay" style="min-height:2rem;text-align:center;font-size:0.85rem;font-weight:700;color:#ffd700"></div>'
      + '</div>';
  }

  /* রেস গেম */
  function renderRace() {
    var animals = gmState.gameId === 'horse-racing' ? ['🐎','🐎','🐎','🐎'] : ['🐕','🐕','🐕','🐕'];
    var rows_html = animals.map(function(a,i){
      return '<div style="display:flex;align-items:center;gap:0.5rem">'
        +'<div onclick="betRace('+(i+1)+')" style="background:rgba(0,0,0,0.4);border:1px solid rgba(255,215,0,0.3);border-radius:6px;padding:0.2rem 0.5rem;font-size:0.65rem;font-weight:700;color:#ffd700;cursor:pointer;min-width:28px;text-align:center">'+(i+1)+'</div>'
        +'<div style="flex:1;background:rgba(0,0,0,0.3);border-radius:4px;height:32px;position:relative;overflow:hidden;border:1px solid rgba(255,255,255,0.1)">'
        +'<div id="racer'+i+'" style="position:absolute;left:5%;top:50%;transform:translateY(-50%);font-size:1.3rem;transition:left 0.5s ease">'+a+'</div>'
        +'</div>'
        +'</div>';
    }).join('');
    return '<div style="height:100%;background:linear-gradient(180deg,#1a1a00,#336600);display:flex;flex-direction:column;justify-content:center;gap:0.6rem;padding:0.8rem 0.8rem 130px">'
      + '<div style="font-size:0.9rem;font-weight:900;color:#ffd700;text-align:center">'+(gmState.gameId==='horse-racing'?'🐎 ঘোড় দৌড়':'🐕 কুকুর দৌড়')+'</div>'
      + '<div style="font-size:0.6rem;color:#aaa;text-align:center">নম্বর বেছে বেট করুন</div>'
      + rows_html
      + '<div id="gmResultDisplay" style="min-height:2rem;text-align:center;font-size:0.85rem;font-weight:700;color:#ffd700"></div>'
      + '</div>';
  }
  window.betRace = function(num) {
    if (!window.currentUser) return;
    var bal = Number(window.currentUser.balance||0);
    if (bal < gmState.bet) { showToast('ব্যালেন্স কম!','error'); return; }
    window.currentUser.balance = bal - gmState.bet;
    updateGmBalance(); updateHeaderBalance();
    // সব রেসার চলবে
    var winner = Math.floor(Math.random()*4)+1;
    var intervals = [];
    for (var r=0;r<4;r++) {
      (function(ri){
        var spd = 0.3 + Math.random()*0.7;
        if (ri+1===winner) spd = 0.8+Math.random()*0.2;
        var pos = 5;
        var iv = setInterval(function(){
          pos += spd*3;
          var el = document.getElementById('racer'+ri);
          if(el) el.style.left = Math.min(pos,85)+'%';
          if(pos>=85) clearInterval(iv);
        }, 80);
      })(r);
    }
    var disp = document.getElementById('gmResultDisplay');
    setTimeout(function(){
      if(winner===num){
        var w=Math.floor(gmState.bet*3.5*100)/100;
        window.currentUser.balance=Number(window.currentUser.balance||0)+w;
        updateGmBalance();updateHeaderBalance();spawnCoins();
        if(disp)disp.innerHTML='<span style="color:#00ff88">🏆 #'+winner+' জিতেছে! +৳'+w.toFixed(2)+'</span>';
      }else{
        if(disp)disp.innerHTML='<span style="color:#ff4444">😔 #'+winner+' জিতেছে! হেরেছেন</span>';
      }
    }, 3000);
  };
  window.betSport = function(side) {
    if (!window.currentUser) return;
    var bal = Number(window.currentUser.balance||0);
    if (bal < gmState.bet) { showToast('ব্যালেন্স কম!','error'); return; }
    window.currentUser.balance = bal - gmState.bet;
    updateGmBalance(); updateHeaderBalance();
    var r = Math.random();
    var result = r<0.45?'team1':r<0.55?'draw':'team2';
    var mult = {team1:2.1, draw:3.5, team2:2.1};
    var disp = document.getElementById('gmResultDisplay');
    if(result===side){
      var w=Math.floor(gmState.bet*mult[side]*100)/100;
      window.currentUser.balance=Number(window.currentUser.balance||0)+w;
      updateGmBalance();updateHeaderBalance();spawnCoins();
      if(disp)disp.innerHTML='<span style="color:#00ff88">🏆 জিতেছেন! +৳'+w.toFixed(2)+'</span>';
    }else{
      if(disp)disp.innerHTML='<span style="color:#ff4444">😔 হেরেছেন!</span>';
    }
  };

  /* মাইনস গেম */
  function renderMines() {
    var cells = '';
    for (var i = 0; i < 25; i++) {
      cells += '<div class="mine-cell" id="mc'+i+'" onclick="revealMine('+i+')" style="background:rgba(255,255,255,0.08);border:1px solid rgba(0,255,100,0.25);border-radius:8px;height:44px;display:flex;align-items:center;justify-content:center;font-size:1.3rem;cursor:pointer;transition:all 0.2s;user-select:none">?</div>';
    }
    return '<div style="height:100%;background:#001a00;padding:0.7rem 0.7rem 130px;display:flex;flex-direction:column;gap:0.6rem">'
      + '<div style="color:#00ff88;text-align:center;font-size:0.8rem;font-weight:700">💣 মাইনস — বোমা এড়িয়ে 💎 খুঁজুন!</div>'
      + '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:0.3rem;flex:1">' + cells + '</div>'
      + '</div>';
  }
  window.revealMine = function(i) {
    var cell = document.getElementById('mc'+i);
    if (!cell || cell.dataset.revealed) return;
    cell.dataset.revealed = '1';
    var isMine = Math.random() < 0.18;
    if (isMine) {
      cell.textContent = '💣';
      cell.style.background = 'rgba(255,50,0,0.4)';
      cell.style.border = '1px solid #ff4444';
      showToast('💥 বোমা! হেরেছেন!','error');
      // সব সেল রিসেট
      setTimeout(function(){
        document.querySelectorAll('.mine-cell').forEach(function(c){ c.dataset.revealed=''; c.textContent='?'; c.style.background='rgba(255,255,255,0.08)'; c.style.border='1px solid rgba(0,255,100,0.25)'; });
      }, 1200);
    } else {
      cell.textContent = '💎';
      cell.style.background = 'rgba(0,200,100,0.2)';
      cell.style.border = '1px solid #00ff88';
      var winAmt = Math.floor(gmState.bet * (0.15 + Math.random()*0.3) * 100)/100;
      window.currentUser.balance = Number(window.currentUser.balance||0) + winAmt;
      updateGmBalance(); updateHeaderBalance();
      spawnCoins();
    }
  };

  /* প্লিনকো গেম */
  function renderPlinko() {
    var multipliers = ['0.5x','1x','2x','5x','10x','5x','2x','1x','0.5x'];
    var pins = '';
    for (var r = 1; r <= 5; r++) {
      for (var c = 0; c <= r; c++) {
        pins += '<div style="width:10px;height:10px;border-radius:50%;background:#ffd700;box-shadow:0 0 6px rgba(255,215,0,0.6);display:inline-block;margin:2px"></div>';
      }
      pins += '<br>';
    }
    var mults = multipliers.map(function(m){
      var color = m==='10x'?'#ff4444':m==='5x'?'#ff8800':m==='2x'?'#ffd700':'#aaaaaa';
      return '<div style="background:rgba(0,0,0,0.5);border:1px solid rgba(255,215,0,0.3);border-radius:5px;padding:0.2rem 0.1rem;font-size:0.55rem;font-weight:800;color:'+color+';text-align:center">'+m+'</div>';
    }).join('');
    return '<div style="height:100%;background:#1a0050;padding:0.7rem 0.7rem 130px;display:flex;flex-direction:column;align-items:center;gap:0.5rem">'
      + '<div style="color:#ff88ff;font-size:0.8rem;font-weight:700">🔴 প্লিনকো — বল ফেলুন!</div>'
      + '<div id="plinkoArea" style="flex:1;width:100%;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center">'
      + '<div style="text-align:center;line-height:1.8">' + pins + '</div>'
      + '</div>'
      + '<div style="display:grid;grid-template-columns:repeat(9,1fr);gap:0.2rem;width:100%">' + mults + '</div>'
      + '</div>';
  }

  /* টাওয়ার গেম */
  function renderTower() {
    var rows = '';
    for (var r = 4; r >= 0; r--) {
      rows += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.3rem;margin-bottom:0.3rem" id="trow'+r+'">';
      for (var c = 0; c < 3; c++) {
        rows += '<div class="tower-cell" id="tc'+r+'_'+c+'" onclick="climbTower('+r+','+c+')" style="background:rgba(100,150,255,0.1);border:1px solid rgba(100,150,255,0.3);border-radius:8px;padding:0.6rem;text-align:center;cursor:pointer;font-size:1.1rem;transition:all 0.2s">🔷</div>';
      }
      rows += '</div>';
    }
    return '<div style="height:100%;background:#001133;padding:0.7rem 0.7rem 130px;overflow-y:auto">'
      + '<div style="color:#66aaff;text-align:center;font-size:0.8rem;font-weight:700;margin-bottom:0.5rem">🗼 টাওয়ার — উপরে উঠুন!</div>'
      + rows + '</div>';
  }
  window.climbTower = function(r, c) {
    var cell = document.getElementById('tc'+r+'_'+c);
    if (!cell) return;
    var isTrap = Math.random() < 0.25;
    var siblings = document.querySelectorAll('#trow'+r+' .tower-cell');
    siblings.forEach(function(s){ s.style.pointerEvents='none'; });
    if (isTrap) {
      cell.textContent = '💥'; cell.style.background='rgba(255,50,0,0.4)';
      showToast('💥 ফাঁদ! হেরেছেন!','error');
    } else {
      cell.textContent = '✅'; cell.style.background='rgba(0,200,100,0.3)';
      var winAmt = Math.floor(gmState.bet * (0.2 + Math.random()*0.4) * 100)/100;
      window.currentUser.balance = Number(window.currentUser.balance||0) + winAmt;
      updateGmBalance(); updateHeaderBalance(); spawnCoins();
      showToast('✅ সঠিক! +৳'+winAmt.toFixed(2),'success');
    }
  };

  /* ড্রাগন টাইগার গেম */
  function renderDragonTiger() {
    return '<div style="height:100%;background:#1a0000;padding:0.7rem 0.7rem 130px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem">'
      + '<div style="font-size:0.85rem;color:#ffd700;font-weight:800;text-align:center">🐉 ড্রাগন vs টাইগার 🐯</div>'
      + '<div style="display:flex;gap:1.5rem;justify-content:center">'
      + '<div onclick="dtBet(\'dragon\')" style="background:rgba(255,50,0,0.2);border:2px solid #ff4444;border-radius:14px;padding:1.2rem 1.5rem;text-align:center;cursor:pointer;transition:all 0.2s" id="dtDragon"><div style="font-size:2.5rem">🐉</div><div style="color:#ff6666;font-weight:800;font-size:0.85rem">ড্রাগন</div><div style="color:#aaa;font-size:0.65rem">1:1</div></div>'
      + '<div onclick="dtBet(\'tie\')" style="background:rgba(255,215,0,0.1);border:2px solid #ffd700;border-radius:14px;padding:1.2rem 1rem;text-align:center;cursor:pointer;transition:all 0.2s"><div style="font-size:2.2rem">🤝</div><div style="color:#ffd700;font-weight:800;font-size:0.85rem">টাই</div><div style="color:#aaa;font-size:0.65rem">1:8</div></div>'
      + '<div onclick="dtBet(\'tiger\')" style="background:rgba(255,150,0,0.2);border:2px solid #ff8800;border-radius:14px;padding:1.2rem 1.5rem;text-align:center;cursor:pointer;transition:all 0.2s" id="dtTiger"><div style="font-size:2.5rem">🐯</div><div style="color:#ffaa44;font-weight:800;font-size:0.85rem">টাইগার</div><div style="color:#aaa;font-size:0.65rem">1:1</div></div>'
      + '</div>'
      + '<div id="dtResult" style="min-height:2.5rem;text-align:center;font-size:0.85rem;color:#fff"></div>'
      + '</div>';
  }
  window.dtBet = function(side) {
    var bal = Number(window.currentUser ? window.currentUser.balance : 0);
    if (bal < gmState.bet) { showToast('ব্যালেন্স কম!','error'); return; }
    window.currentUser.balance = bal - gmState.bet;
    updateGmBalance(); updateHeaderBalance();
    setTimeout(function(){
      var outcomes = ['dragon','tiger','dragon','tiger','dragon','tiger','tie'];
      var result = outcomes[Math.floor(Math.random()*outcomes.length)];
      var won = (side === result);
      var mult = (side==='tie' && won) ? 8 : (won ? 2 : 0);
      if (won && mult > 0) {
        var winAmt = Math.floor(gmState.bet * mult * 100)/100;
        window.currentUser.balance = Number(window.currentUser.balance||0) + winAmt;
        updateGmBalance(); updateHeaderBalance();
        spawnCoins();
        showToast('🎉 জিতেছেন! ৳'+winAmt.toFixed(2),'success');
      } else {
        showToast('😔 হেরেছেন! '+result+' জিতেছে','error');
      }
    }, 900);
  };

  /* রুলেট গেম */
  function renderRoulette() {
    return '<div style="height:100%;background:#1a0000;padding:0.7rem 0.7rem 130px;display:flex;flex-direction:column;align-items:center;gap:0.8rem">'
      + '<div style="font-size:3.5rem;animation:rouletteSpin 3s linear infinite">🎡</div>'
      + '<div style="color:#ffd700;font-size:0.8rem;font-weight:700">রঙ বেছে নিন:</div>'
      + '<div style="display:flex;gap:0.6rem">'
      + '<div onclick="rouletteBet(\'red\')" style="background:#cc0000;border-radius:10px;padding:0.6rem 1.2rem;cursor:pointer;font-weight:800;color:#fff;font-size:0.85rem">🔴 লাল (1:1)</div>'
      + '<div onclick="rouletteBet(\'green\')" style="background:#006600;border-radius:10px;padding:0.6rem 1rem;cursor:pointer;font-weight:800;color:#fff;font-size:0.85rem">🟢 সবুজ (1:14)</div>'
      + '<div onclick="rouletteBet(\'black\')" style="background:#333;border-radius:10px;padding:0.6rem 1.2rem;cursor:pointer;font-weight:800;color:#fff;font-size:0.85rem">⚫ কালো (1:1)</div>'
      + '</div>'
      + '<div id="roulResult" style="min-height:2rem;color:#fff;font-size:0.85rem;text-align:center"></div>'
      + '</div>';
  }
  window.rouletteBet = function(color) {
    var bal = Number(window.currentUser ? window.currentUser.balance : 0);
    if (bal < gmState.bet) { showToast('ব্যালেন্স কম!','error'); return; }
    window.currentUser.balance = bal - gmState.bet;
    updateGmBalance(); updateHeaderBalance();
    setTimeout(function(){
      var r = Math.random();
      var result = r < 0.486 ? 'red' : r < 0.972 ? 'black' : 'green';
      var mult = result==='green' ? 14 : 2;
      if (result === color) {
        var winAmt = Math.floor(gmState.bet * mult * 100)/100;
        window.currentUser.balance = Number(window.currentUser.balance||0) + winAmt;
        updateGmBalance(); updateHeaderBalance();
        spawnCoins();
        showToast('🎉 '+result+' জিতেছে! ৳'+winAmt.toFixed(2),'success');
      } else {
        showToast('😔 '+result+' এলো! হেরেছেন','error');
      }
    }, 1000);
  };

  /* টুইস্টার / মানি জাম্প — ডিফল্ট দিয়ে চালাবে */

  


  /* ক্যাটাগরি ফিল্টার */
  function filterGames(cat) {
    // সকল ক্যাটাগরি আইটেম রিসেট
    document.querySelectorAll('#categoryNav .category-item').forEach(function(item) {
      item.style.background = 'rgba(139,0,0,0.5)';
      item.style.border = '2px solid transparent';
      item.style.boxShadow = 'none';
    });
    // সিলেক্টেড ক্যাটাগরি হাইলাইট
    var activeItem = document.querySelector('#categoryNav .category-item[data-cat="' + cat + '"]');
    if (activeItem) {
      activeItem.style.background = 'rgba(139,0,0,0.85)';
      activeItem.style.border = '2px solid #FFD700';
      activeItem.style.boxShadow = '0 0 12px rgba(255,215,0,0.4)';
    }

    // গেম কার্ড ফিল্টার
    var allCards = document.querySelectorAll('#gameGrid .game-card');
    var visibleCount = 0;
    allCards.forEach(function(card) {
      var cardCat = card.getAttribute('data-cat') || '';
      var show = false;
      if (cat === 'hot') {
        show = cardCat.indexOf('hot') !== -1;
      } else if (cat === 'slot') {
        show = cardCat.indexOf('slot') !== -1;
      } else if (cat === 'live') {
        show = cardCat.indexOf('live') !== -1;
      } else if (cat === 'fish') {
        show = cardCat.indexOf('fish') !== -1;
      }
      if (show) {
        card.style.display = '';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    // যদি কোনো গেম না থাকে
    var noGame = document.getElementById('noGameMsg');
    if (visibleCount === 0) {
      if (!noGame) {
        noGame = document.createElement('div');
        noGame.id = 'noGameMsg';
        noGame.style.cssText = 'grid-column:1/-1;text-align:center;padding:2rem;color:#9B8E74;font-size:0.85rem';
        noGame.textContent = 'এই ক্যাটাগরিতে কোনো গেম নেই';
        document.getElementById('gameGrid').appendChild(noGame);
      }
      noGame.style.display = '';
    } else {
      if (noGame) noGame.style.display = 'none';
    }
  }

  // পেজ লোডে 'গরম' ক্যাটাগরি দেখাও
  document.addEventListener('DOMContentLoaded', function() {
    filterGames('hot');
  });
  // loader হাইড হওয়ার পরেও চালাও
  setTimeout(function(){ filterGames('hot'); }, 2000);
  


'use strict';

/* ╔══════════════════════════════════════════════════════════════╗
   ║  VELUX — COMPLETE JAVASCRIPT MODULE                         ║
   ║  HTML/CSS-এ কোনো পরিবর্তন নেই।                            ║
   ║  সব ফিচার এই একটি <script> ব্লকে।                         ║
   ╚══════════════════════════════════════════════════════════════╝ */


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ১ ▸ LOADER
   loader-bar animation (1.8s) শেষ হওয়ার পর
   #loader-এ 'hidden' ক্লাস যুক্ত হবে।
   transition (0.8s) শেষে display:none সেট।
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
(function initLoader() {
  var loader = document.getElementById('loader');
  if (!loader) return;

  // loader-bar CSS animation = 1.8s  +  safety buffer = 0.4s  →  2200ms
  var HIDE_AFTER = 2200;

  function hideLoader() {
    loader.classList.add('hidden');          // CSS: opacity→0, visibility→hidden (0.8s)
    loader.addEventListener('transitionend', function onEnd() {
      loader.style.display = 'none';         // layout থেকে সরিয়ে দেওয়া
      loader.removeEventListener('transitionend', onEnd);
    });
  }

  if (document.readyState === 'complete') {
    // পেজ আগেই লোড হয়ে গেলে সরাসরি timer
    setTimeout(hideLoader, HIDE_AFTER);
  } else {
    window.addEventListener('load', function () {
      setTimeout(hideLoader, HIDE_AFTER);
    });
  }
}());


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ২ ▸ TOP DOWNLOAD BANNER — CLOSE বাটন
   #topBanner-এর ✕ ক্লিক → ব্যানার hide।
   header-এর top পজিশনও adjust করা হয়।
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
(function initTopBanner() {
  var banner    = document.getElementById('topBanner');
  var mainHdr   = document.querySelector('header');
  if (!banner) return;

  // inline onclick এর পরিবর্তে JS দিয়ে handle করা (cleaner)
  var closeBtn = banner.querySelector('.top-banner-close');
  if (!closeBtn) return;

  // পুরনো inline onclick সরিয়ে event listener দেওয়া
  closeBtn.removeAttribute('onclick');
  closeBtn.addEventListener('click', function () {
    // smooth hide
    banner.style.transition  = 'opacity 0.3s ease, max-height 0.4s ease';
    banner.style.overflow    = 'hidden';
    banner.style.opacity     = '0';
    banner.style.maxHeight   = banner.offsetHeight + 'px'; // current height lock

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        banner.style.maxHeight = '0';
        banner.style.padding   = '0';
        banner.style.border    = 'none';
      });
    });

    // DOM থেকে সরানো
    setTimeout(function () {
      banner.style.display = 'none';
      // header-এর sticky top ঠিক করা (top-banner নেই, তাই top:0)
      if (mainHdr) mainHdr.style.top = '0';
    }, 450);
  });
}());


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ৩ ▸ BANNER SLIDER
   • Auto-slide: প্রতি 4s পরপর পরবর্তী স্লাইড
   • Dot sync: active dot আপডেট
   • Touch/Swipe: মোবাইলে বাম/ডান সোয়াইপ
   • Hover pause: mouse থাকলে থামবে
   • goSlide(n) global — dot onclick কাজ করে
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
(function initBannerSlider() {
  var track  = document.getElementById('bannerSlides');
  var dots   = document.querySelectorAll('.banner-dot');
  if (!track || !dots.length) return;

  var TOTAL      = dots.length;        // স্লাইড সংখ্যা (dots থেকে নেওয়া)
  var INTERVAL   = 4000;               // ms
  var EASING     = '0.55s cubic-bezier(0.4, 0, 0.2, 1)';

  var current    = 0;
  var timer      = null;
  var paused     = false;
  var touchX     = 0;

  /* ── স্লাইড পরিবর্তন ── */
  function goSlide(n) {
    current = ((n % TOTAL) + TOTAL) % TOTAL;   // wrap-around
    track.style.transition = EASING;
    track.style.transform  = 'translateX(-' + (current * 100) + '%)';
    dots.forEach(function (d, i) {
      d.classList.toggle('active', i === current);
    });
  }

  // HTML dot-এর onclick="goSlide(n)" কাজ করার জন্য global
  window.goSlide = goSlide;

  /* ── Auto-play ── */
  function startAuto() {
    clearInterval(timer);
    timer = setInterval(function () {
      if (!paused) goSlide(current + 1);
    }, INTERVAL);
  }

  /* ── Hover pause (desktop) ── */
  var bannerEl = track.closest('.main-banner');
  if (bannerEl) {
    bannerEl.addEventListener('mouseenter', function () { paused = true; });
    bannerEl.addEventListener('mouseleave', function () { paused = false; });

    /* ── Touch swipe (mobile) ── */
    bannerEl.addEventListener('touchstart', function (e) {
      touchX  = e.changedTouches[0].clientX;
      paused  = true;
    }, { passive: true });

    bannerEl.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) {
        goSlide(current + (dx < 0 ? 1 : -1));
      }
      paused = false;
    }, { passive: true });
  }

  /* ── Tab visibility — ট্যাব সক্রিয় হলে restart ── */
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) startAuto();
  });

  startAuto();   // শুরু
}());


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ৪ ▸ TICKER — smooth animation নিশ্চিত
   ট্যাব থেকে ফিরে এলে animation restart।
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
(function initTicker() {
  var ticker = document.querySelector('.ticker-text');
  if (!ticker) return;

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      ticker.style.animation = 'none';
      void ticker.offsetWidth;   // reflow — animation reset করার জন্য জরুরি
      ticker.style.animation = '';
    }
  });
}());


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ৫ ▸ AUTH MODAL
   showAuth(tab)  → .auth-overlay-এ 'show' যোগ
   closeAuth()    → 'show' রিমুভ
   switchTab(tab) → login/signup form toggle
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function showAuth(tab) {
  var overlay = document.getElementById('authOverlay');
  if (!overlay) return;
  overlay.classList.add('show');
  switchTab(tab || 'login');
}

function closeAuth() {
  var overlay = document.getElementById('authOverlay');
  if (!overlay) return;
  overlay.classList.remove('show');
}

function switchTab(tab) {
  var isLogin = (tab === 'login');
  document.getElementById('loginTab').classList.toggle('active',  isLogin);
  document.getElementById('signupTab').classList.toggle('active', !isLogin);
  document.getElementById('loginForm').style.display  = isLogin ? 'block' : 'none';
  document.getElementById('signupForm').style.display = isLogin ? 'none'  : 'block';
}

/* Backdrop click → close */
document.getElementById('authOverlay').addEventListener('click', function (e) {
  if (e.target === this) closeAuth();
});

/* ESC key → close */
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeAuth();
});


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ৬ ▸ TOAST NOTIFICATION
   alert()-এর পরিবর্তে সুন্দর floating toast।
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function showToast(msg, type) {
  var old = document.getElementById('vx-toast');
  if (old) old.remove();

  var colors = { success: '#00C896', error: '#FF4444', warn: '#FFB800', info: '#C9A84C' };
  var c = colors[type] || colors.info;

  var toast = document.createElement('div');
  toast.id  = 'vx-toast';
  Object.assign(toast.style, {
    position: 'fixed', top: '76px', left: '50%',
    transform: 'translateX(-50%) translateY(-12px)',
    background: 'rgba(8,8,14,0.97)',
    border: '1px solid ' + c, color: c,
    padding: '0.6rem 1.2rem', borderRadius: '50px',
    fontSize: '0.8rem', fontWeight: '700',
    fontFamily: "'Rajdhani', sans-serif",
    zIndex: '999999', opacity: '0',
    boxShadow: '0 6px 28px rgba(0,0,0,0.6)',
    transition: 'opacity 0.28s ease, transform 0.28s ease',
    whiteSpace: 'nowrap', maxWidth: '88vw', textAlign: 'center',
    pointerEvents: 'none',
  });
  toast.textContent = msg;
  document.body.appendChild(toast);

  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      toast.style.opacity   = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });
  });

  setTimeout(function () {
    toast.style.opacity   = '0';
    toast.style.transform = 'translateX(-50%) translateY(-12px)';
    setTimeout(function () { toast.remove(); }, 300);
  }, 2800);
}


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ৭ ▸ USER STATE — LocalStorage
   রিফ্রেশ করলেও লগইন টিকে থাকে।
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
var users       = JSON.parse(localStorage.getItem('vx_users')   || '[]');
var currentUser = JSON.parse(localStorage.getItem('vx_current') || 'null');

function saveUsers()   { localStorage.setItem('vx_users',   JSON.stringify(users)); }
function saveSession() { localStorage.setItem('vx_current', JSON.stringify(currentUser)); }

function updateHeaderUI() {
  var authEl   = document.getElementById('headerAuth');
  var userEl   = document.getElementById('headerUser');
  var balEl    = document.getElementById('balanceDisplay');
  var nameEl   = document.getElementById('headerUsername');

  if (currentUser) {
    if (authEl)   authEl.style.display  = 'none';
    if (userEl)   userEl.style.display  = 'flex';
    if (balEl)    balEl.textContent     = Number(currentUser.balance || 0).toLocaleString('bn-BD');
    if (nameEl)   nameEl.textContent    = currentUser.phone.slice(0,3) + '***' + currentUser.phone.slice(-3);
  } else {
    if (authEl)   authEl.style.display  = 'flex';
    if (userEl)   userEl.style.display  = 'none';
  }
}

/* ── Login ── */
function doLogin() {
  var phone = document.getElementById('loginPhone').value.trim();
  var pass  = document.getElementById('loginPass').value.trim();
  if (!phone || !pass) { showToast('সকল তথ্য পূরণ করুন', 'warn'); return; }

  var user = users.find(function (u) { return u.phone === phone && u.pass === pass; });
  if (!user) { showToast('মোবাইল নম্বর বা পাসওয়ার্ড ভুল', 'error'); return; }

  currentUser = user;
  saveSession();
  updateHeaderUI();
  closeAuth();
  showDashboard();
  showToast('সফলভাবে লগইন হয়েছে ✓', 'success');
}

/* ── Signup ── */
function doSignup() {
  var phone = document.getElementById('regPhone').value.trim();
  var pass  = document.getElementById('regPass').value.trim();
  if (!phone || !pass)                       { showToast('সকল তথ্য পূরণ করুন', 'warn');                    return; }
  if (!/^01[3-9]\d{8}$/.test(phone))        { showToast('সঠিক বাংলাদেশি নম্বর দিন (01X-XXXXXXXX)', 'warn'); return; }
  if (users.find(function(u){return u.phone===phone;})) { showToast('এই নম্বরে অ্যাকাউন্ট আছে', 'error'); return; }
  if (pass.length < 6)                       { showToast('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর', 'warn');             return; }

  var newUser = { phone: phone, pass: pass, balance: 200, joinDate: new Date().toISOString() };
  users.push(newUser);
  saveUsers();
  currentUser = newUser;
  saveSession();
  updateHeaderUI();
  closeAuth();
  showDashboard();
  showToast('স্বাগতম! ৳২০০ বোনাস যোগ হয়েছে 🎉', 'success');
}

/* ── Dashboard ── */
function showDashboard() {
  var panel = document.getElementById('dashboardPanel');
  if (!panel || !currentUser) return;
  var nameEl = document.getElementById('dashWelcomeName');
  var balEl  = document.getElementById('dashBalance');
  if (nameEl) nameEl.textContent = '📱 ' + currentUser.phone.slice(0,3) + '***' + currentUser.phone.slice(-3);
  if (balEl)  balEl.textContent  = '৳' + Number(currentUser.balance || 0).toLocaleString('bn-BD');
  panel.style.display = 'flex';
}

function closeDashboard() {
  var panel = document.getElementById('dashboardPanel');
  if (panel) panel.style.display = 'none';
}

function doLogout() {
  currentUser = null;
  localStorage.removeItem('vx_current');
  updateHeaderUI();
  closeDashboard();
  showToast('লগআউট হয়েছে', 'info');
}


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ৮ ▸ CATEGORY NAV — active highlight
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
document.querySelectorAll('.category-item').forEach(function (item) {
  item.addEventListener('click', function () {
    document.querySelectorAll('.category-item').forEach(function (i) {
      i.style.background = '';
    });
    item.style.background = 'rgba(201,168,76,0.12)';
  });
});


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ৯ ▸ BOTTOM NAV — active + auth gate
   প্রোফাইল/প্রচার ট্যাবে লগইন না থাকলে modal
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
document.querySelectorAll('.nav-item').forEach(function (item, idx) {
  item.addEventListener('click', function () {
    var needsAuth = (idx === 2 || idx === 4);   // 2=প্রচার, 4=প্রোফাইল
    if (needsAuth && !currentUser) {
      showAuth('login');
      return;
    }
    document.querySelectorAll('.nav-item').forEach(function (n) {
      n.classList.remove('active');
    });
    item.classList.add('active');
  });
});



/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ১১ ▸ SUPPORT MENU
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
var supportMenuOpen = false;

function toggleSupportMenu() {
  var menu = document.getElementById('supportMenu');
  if (!menu) return;
  supportMenuOpen = !supportMenuOpen;
  if (supportMenuOpen) {
    menu.style.opacity    = '1';
    menu.style.visibility = 'visible';
    menu.style.transform  = 'translateY(0) scale(1)';
  } else {
    menu.style.opacity    = '0';
    menu.style.visibility = 'hidden';
    menu.style.transform  = 'translateY(12px) scale(0.94)';
  }
}

function openSupport(channel) {
  var urls = {
    whatsapp: 'https://wa.me/8801800000000',
    telegram:  'https://t.me/velux_support',
    facebook:  'https://m.me/veluxbd',
    live:      '#'
  };
  toggleSupportMenu();
  if (channel === 'live') {
    showToast('লাইভ সাপোর্ট শীঘ্রই আসছে…', 'info');
    return;
  }
  window.open(urls[channel] || '#', '_blank');
}

/* বাইরে ক্লিক করলে support menu বন্ধ */
document.addEventListener('click', function (e) {
  var menu = document.getElementById('supportMenu');
  var btn  = document.getElementById('supportBtn');
  if (!menu || !btn) return;
  if (supportMenuOpen && !menu.contains(e.target) && !btn.contains(e.target)) {
    supportMenuOpen = false;
    menu.style.opacity    = '0';
    menu.style.visibility = 'hidden';
    menu.style.transform  = 'translateY(12px) scale(0.94)';
  }
});


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ১২ ▸ PAYMENT MODAL — open / close
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function openPayment(tab) {
  if (!currentUser) { showAuth('login'); return; }
  var overlay = document.getElementById('paymentOverlay');
  var box     = document.getElementById('paymentBox');
  overlay.style.visibility    = 'visible';
  overlay.style.pointerEvents = 'auto';
  setTimeout(function() {
    overlay.style.opacity  = '1';
    box.style.transform    = 'translateY(0)';
  }, 10);
  /* body overflow বন্ধ করব না — mobile এ fixed element ভেঙে যায় */
  switchPayTab(tab || 'deposit');
  var wdInfo = document.getElementById('wdBalanceInfo');
  if (wdInfo && currentUser) {
    wdInfo.textContent = 'ব্যালেন্স: ৳' + Number(currentUser.balance || 0).toLocaleString('bn-BD') + ' • সর্বনিম্ন ৳১০০ • সর্বোচ্চ ৳৫০,০০০';
  }
  var mainEl = document.getElementById('wdMainBal');
  var availEl = document.getElementById('wdAvailBal');
  var bal = currentUser ? (currentUser.balance || 0) : 0;
  if (mainEl) mainEl.textContent = bal.toFixed(2);
  if (availEl) availEl.textContent = bal.toFixed(2);
  renderSavedWallets();
}

function closePayment() {
  var overlay = document.getElementById('paymentOverlay');
  var box     = document.getElementById('paymentBox');
  box.style.transform         = 'translateY(100%)';
  overlay.style.opacity       = '0';
  overlay.style.pointerEvents = 'none';
  setTimeout(function () {
    overlay.style.visibility = 'hidden';
  }, 350);
}

/* backdrop click */
document.getElementById('paymentOverlay').addEventListener('click', function (e) {
  if (e.target === this) closePayment();
});


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ১৩ ▸ PAYMENT TABS & METHOD SELECT
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function switchPayTab(tab) {
  var isDeposit = (tab === 'deposit');
  var tdep = document.getElementById('payTabDeposit');
  var twd  = document.getElementById('payTabWithdraw');
  var pdep = document.getElementById('depositPanel');
  var pwd  = document.getElementById('withdrawPanel');

  var activeStyle   = 'background:linear-gradient(135deg,#C9A84C,#8B6914);color:#000;box-shadow:0 4px 14px rgba(201,168,76,0.35)';
  var inactiveStyle = 'background:rgba(255,255,255,0.05);color:#9B8E74;border:1px solid rgba(201,168,76,0.2)';

  if (tdep) tdep.style.cssText += isDeposit ? activeStyle : inactiveStyle;
  if (twd)  twd.style.cssText  += isDeposit ? inactiveStyle : activeStyle;
  if (pdep) pdep.style.display  = isDeposit ? 'block' : 'none';
  if (pwd)  pwd.style.display   = isDeposit ? 'none'  : 'block';
}

/* পেমেন্ট নম্বর ডেটা */
var paymentData = {
  bkash:  { label: 'বিকাশ — পেমেন্ট নম্বর', color: '#E2136E', numbers: ['01712-345678 (Personal)', '01812-987654 (Agent)'] },
  nagad:  { label: 'নগদ — পেমেন্ট নম্বর',   color: '#F7941D', numbers: ['01911-112233 (Personal)', '01611-998877 (Agent)'] },
  rocket: { label: 'রকেট — পেমেন্ট নম্বর',  color: '#8B1DB7', numbers: ['01719-667788 (Personal)', '01819-445566 (Agent)'] },
  upay:   { label: 'উপায় — পেমেন্ট নম্বর',  color: '#00A859', numbers: ['01515-334455 (Personal)', '01615-221133 (Agent)'] }
};

var currentPayMethod = 'bkash';

function selectPayMethod(method) {
  currentPayMethod = method;
  /* বর্ডার হাইলাইট */
  ['bkash','nagad','rocket','upay'].forEach(function (m) {
    var el = document.getElementById('pm-' + m);
    if (!el) return;
    el.style.borderColor = (m === method) ? (paymentData[m] ? paymentData[m].color : '#C9A84C') : 'rgba(201,168,76,0.2)';
    el.style.background  = (m === method) ? 'rgba(201,168,76,0.08)' : 'rgba(15,15,24,0.8)';
  });
  renderPayNumbers(method);
}

function selectWdMethod(method) {
  ['bkash','nagad','rocket','upay'].forEach(function (m) {
    var el = document.getElementById('wd-' + m);
    if (!el) return;
    el.style.borderColor = (m === method) ? '#C9A84C' : 'rgba(201,168,76,0.2)';
    el.style.background  = (m === method) ? 'rgba(201,168,76,0.08)' : 'rgba(15,15,24,0.8)';
  });
}

function renderPayNumbers(method) {
  var data  = paymentData[method] || paymentData.bkash;
  var label = document.getElementById('selectedMethodLabel');
  var rows  = document.getElementById('payNumberRows');
  if (label) label.textContent = data.label;
  if (!rows) return;

  rows.innerHTML = data.numbers.map(function (num) {
    return '<div style="display:flex;align-items:center;gap:0.5rem;background:rgba(5,5,8,0.7);border:1px solid rgba(201,168,76,0.18);border-radius:9px;padding:0.5rem 0.65rem;margin-bottom:0.4rem">'
      + '<span style="flex:1;font-size:0.8rem;font-weight:600;color:#F5EDD6;letter-spacing:0.03em">' + num + '</span>'
      + '<button onclick="copyNumber(\'' + num.split(' ')[0] + '\')" style="background:linear-gradient(135deg,rgba(201,168,76,0.2),rgba(139,105,20,0.2));border:1px solid rgba(201,168,76,0.35);border-radius:7px;padding:0.28rem 0.6rem;color:#C9A84C;font-size:0.65rem;font-weight:700;cursor:pointer;white-space:nowrap;transition:all 0.2s ease" onmouseover="this.style.background=\'rgba(201,168,76,0.25)\'" onmouseout="this.style.background=\'linear-gradient(135deg,rgba(201,168,76,0.2),rgba(139,105,20,0.2))\'">📋 কপি</button>'
      + '</div>';
  }).join('');
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ১৪ ▸ COPY NUMBER
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function copyNumber(num) {
  var clean = num.replace(/[^0-9+]/g, '');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(clean).then(function () {
      showToast('✓ ' + clean + ' কপি হয়েছে!', 'success');
    }).catch(function () { fallbackCopy(clean); });
  } else {
    fallbackCopy(clean);
  }
}

function fallbackCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('✓ ' + text + ' কপি হয়েছে!', 'success');
  } catch (e) {
    showToast('কপি ব্যর্থ হয়েছে', 'error');
  }
  document.body.removeChild(ta);
}


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ১৫ ▸ AMOUNT HELPERS
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function setAmount(val) {
  var el = document.getElementById('depositAmount');
  if (el) el.value = val;
}
function setWdAmount(val) {
  var el = document.getElementById('wdAmount');
  if (!el) return;
  if (val === 'all') {
    el.value = currentUser ? (currentUser.balance || 0) : 0;
  } else {
    el.value = val;
  }
}


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ১৬ ▸ DEPOSIT SUBMIT
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function submitDeposit() {
  var amount = Number(document.getElementById('depositAmount').value);
  var trxId  = document.getElementById('depositTrxId').value.trim();

  if (!amount || amount < 100)   { showToast('সর্বনিম্ন ডিপোজিট ৳১০০', 'warn'); return; }
  if (amount > 50000)            { showToast('সর্বোচ্চ ডিপোজিট ৳৫০,০০০', 'warn'); return; }
  if (!trxId)                    { showToast('ট্রানজেকশন আইডি দিন', 'warn'); return; }
  if (trxId.length < 8)         { showToast('সঠিক TrxID দিন (কমপক্ষে ৮ অক্ষর)', 'warn'); return; }
  if (trxId.length > 30)        { showToast('TrxID সর্বোচ্চ ৩০ অক্ষর হতে পারে', 'warn'); return; }
  /* শুধু অক্ষর ও সংখ্যা — বিশেষ চিহ্ন বাদে */
  if (!/^[A-Za-z0-9]+$/.test(trxId)) { showToast('TrxID শুধু ইংরেজি অক্ষর ও সংখ্যা দিয়ে হবে', 'warn'); return; }
  /* ন্যূনতম ৩টি সংখ্যা থাকতে হবে */
  if ((trxId.match(/\d/g) || []).length < 3) { showToast('সঠিক TrxID নয় — পেমেন্ট রেফারেন্স দিন', 'error'); return; }
  /* পূর্বে ব্যবহৃত TrxID চেক */
  var usedTrx = JSON.parse(localStorage.getItem('vx_trx') || '[]');
  if (usedTrx.includes(trxId.toUpperCase())) { showToast('এই TrxID আগেই ব্যবহৃত হয়েছে!', 'error'); return; }
  /* সংরক্ষণ */
  usedTrx.push(trxId.toUpperCase());
  localStorage.setItem('vx_trx', JSON.stringify(usedTrx));

  /* Simulate: pending → success (demo) */
  showToast('ডিপোজিট রিকোয়েস্ট পাঠানো হয়েছে ✓', 'success');

  /* balance update (demo) */
  currentUser.balance = (currentUser.balance || 0) + amount;
  saveSession();
  /* update the users array too */
  var idx = users.findIndex(function (u) { return u.phone === currentUser.phone; });
  if (idx > -1) { users[idx] = currentUser; saveUsers(); }
  updateHeaderUI();

  /* clear fields */
  document.getElementById('depositAmount').value = '';
  document.getElementById('depositTrxId').value  = '';
  closePayment();
}


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ১৭ ▸ WITHDRAW SUBMIT
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function submitWithdraw() {
  var amount = Number(document.getElementById('wdAmount').value);
  var pin    = document.getElementById('wdPin').value.trim();

  if (!amount || amount < 100)              { showToast('সর্বনিম্ন উইথড্র ৳১০০', 'warn'); return; }
  if (amount > 50000)                       { showToast('সর্বোচ্চ উইথড্র ৳৫০,০০০', 'warn'); return; }
  if (!currentUser || amount > (currentUser.balance || 0)) { showToast('অপর্যাপ্ত ব্যালেন্স', 'error'); return; }
  if (!pin)                                 { showToast('Transaction Password দিন', 'warn'); return; }

  /* saved wallet password অথবা account password — যেকোনো একটা মিললে হবে */
  var wallets = getSavedWallets();
  var walletMatch = wallets.find(function(w){ return w.pass === pin; });
  if (!walletMatch && pin !== currentUser.pass) {
    showToast('পাসওয়ার্ড ভুল', 'error'); return;
  }

  currentUser.balance = (currentUser.balance || 0) - amount;
  saveSession();
  var idx = users.findIndex(function (u) { return u.phone === currentUser.phone; });
  if (idx > -1) { users[idx] = currentUser; saveUsers(); }
  updateHeaderUI();

  showToast('উইথড্র রিকোয়েস্ট পাঠানো হয়েছে ✓', 'success');
  document.getElementById('wdAmount').value = '';
  document.getElementById('wdPin').value    = '';
  closePayment();
}


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ১৮ ▸ BOTTOM NAV deposit/withdraw shortcut
   অফার (idx=1) ক্লিক → deposit modal
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
(function patchNavForPayment() {
  var navItems = document.querySelectorAll('.nav-item');
  if (navItems[1]) {
    navItems[1].addEventListener('click', function () {
      openPayment('deposit');
    });
  }
}());


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ১৯ ▸ INIT: render default payment numbers
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
selectPayMethod('bkash');

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ২১ ▸ BALANCE LOCK TOGGLE
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
var balanceLocked = false;
function toggleBalanceLock() {
  balanceLocked = !balanceLocked;
  var lockBtn = document.getElementById('lockBtn');
  var balDisp = document.getElementById('balanceDisplay');
  if (balanceLocked) {
    lockBtn.textContent = '🔓';
    lockBtn.style.background = 'rgba(255,50,50,0.3)';
    lockBtn.style.borderColor = 'rgba(255,80,80,0.5)';
    if (balDisp) balDisp.textContent = '***.**';
  } else {
    lockBtn.textContent = '🔒';
    lockBtn.style.background = 'rgba(0,0,0,0.3)';
    lockBtn.style.borderColor = 'rgba(255,255,255,0.2)';
    if (balDisp && currentUser) if (!balanceLocked) balDisp.textContent = (currentUser.balance || 0).toFixed(2);
  }
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ২২ ▸ CHATBOT COUNTER ANIMATION (শব্দ বন্ধ)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
(function animateChatCounter() {
  var el = document.getElementById('chatCounter');
  if (!el) return;
  var count = 6;
  var direction = 1;
  /* শব্দ বন্ধ — কোনো playBeep নেই */
  setInterval(function() {
    count += direction;
    if (count >= 9) direction = -1;
    if (count <= 1) direction = 1;
    el.textContent = count;
    el.style.transform = 'scale(1.35)';
    el.style.background = '#ff4444';
    setTimeout(function(){ el.style.transform = 'scale(1)'; el.style.background = '#c0392b'; }, 250);
  }, 3500);
}());

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ২২ব ▸ JACKPOT NUMBER ANIMATION + SOFT SOUND
   Jackpot সংখ্যা প্রতি ৪ সেকেন্ডে বাড়বে
   এবং হালকা coin-drop শব্দ হবে
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
(function animateJackpot() {
  /* শুধুমাত্র একবার ক্লিক/ট্যাপের পরে audio চালু হবে — browser policy */
  var audioUnlocked = false;
  document.addEventListener('click', function() { audioUnlocked = true; }, { once: true });
  document.addEventListener('touchstart', function() { audioUnlocked = true; }, { once: true, passive: true });

  function playCoinSound() { /* শব্দ বন্ধ */ }

  /* jackpot digit elements */
  var display = document.getElementById('jackpotDisplay');
  if (!display) return;

  /* বর্তমান jackpot মান */
  var jackpotVal = 442556720;

  function renderJackpot(val) {
    var str = val.toLocaleString('en-US');
    /* digit/comma spans তৈরি */
    var html = '';
    for (var i = 0; i < str.length; i++) {
      if (str[i] === ',') {
        html += '<span style="color:#FFD700;font-size:1.15rem;font-weight:900;align-self:center;text-shadow:0 0 8px rgba(255,215,0,0.5)">,</span>';
      } else {
        html += '<span style="background:rgba(0,0,0,0.7);border:1px solid rgba(201,168,76,0.4);border-radius:6px;padding:0.25rem 0.4rem;font-size:1.15rem;font-weight:900;color:#fff;min-width:26px;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,0.5);display:inline-block;transition:transform 0.2s ease">' + str[i] + '</span>';
      }
    }
    display.innerHTML = html;
  }

  renderJackpot(jackpotVal);

  /* প্রতি ১ সেকেন্ডে র‌্যান্ডম বৃদ্ধি */
  setInterval(function() {
    var increase = Math.floor(Math.random() * 150) + 20;
    jackpotVal += increase;
    renderJackpot(jackpotVal);
    playCoinSound();
    /* digit bounce animation */
    var spans = display.querySelectorAll('span');
    spans.forEach(function(s) {
      s.style.transform = 'translateY(-3px)';
      setTimeout(function(){ s.style.transform = 'translateY(0)'; }, 300);
    });
  }, 1000);
}());

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ২৩ ▸ NEW DEPOSIT PAGE HELPERS
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function selectDepositMethod(method) {
  var bkashEl = document.getElementById('pm-bkash');
  var nagadEl = document.getElementById('pm-nagad');
  if (!bkashEl || !nagadEl) return;
  if (method === 'bkash') {
    bkashEl.style.border = '2px solid #C9A84C';
    bkashEl.style.background = 'rgba(226,19,110,0.08)';
    nagadEl.style.border = '2px solid rgba(201,168,76,0.25)';
    nagadEl.style.background = 'rgba(80,0,0,0.4)';
  } else {
    nagadEl.style.border = '2px solid #C9A84C';
    nagadEl.style.background = 'rgba(247,148,29,0.08)';
    bkashEl.style.border = '2px solid rgba(201,168,76,0.25)';
    bkashEl.style.background = 'rgba(80,0,0,0.4)';
  }
  updateDepositBtn();
}

function selectChannel(ch) {
  ['xep','d7p','tkp'].forEach(function(c) {
    var el = document.getElementById('ch-' + c);
    if (!el) return;
    el.style.border = (c === ch) ? '2px solid #C9A84C' : '2px solid rgba(201,168,76,0.25)';
    el.style.background = (c === ch) ? 'rgba(226,19,110,0.08)' : 'rgba(80,0,0,0.4)';
  });
}

var _selectedDepAmt = null;
function selectDepositAmount(val, el) {
  /* reset all */
  document.querySelectorAll('.dep-amt-btn').forEach(function(b) {
    b.style.background = 'rgba(255,255,255,0.05)';
    b.style.border = '1px solid rgba(255,255,255,0.12)';
    b.style.color = '#F5EDD6';
  });
  el.style.background = 'rgba(192,57,43,0.3)';
  el.style.border = '2px solid #ff4444';
  el.style.color = '#ff4444';
  _selectedDepAmt = val;
  var inp = document.getElementById('depositAmount');
  if (inp) inp.value = val;
  updateDepositBtn();
}

function selectPromo(type) {
  var bonusEl = document.getElementById('promo-bonus');
  var noneEl  = document.getElementById('promo-none');
  var bonusR  = document.getElementById('promo-bonus-radio');
  var noneR   = document.getElementById('promo-none-radio');
  if (type === 'bonus') {
    bonusEl.style.border = '2px solid #ff4444';
    noneEl.style.border  = '1px solid rgba(255,255,255,0.12)';
    bonusR.style.border  = '2px solid #ff4444';
    bonusR.innerHTML     = '<div style="width:9px;height:9px;border-radius:50%;background:#ff4444"></div>';
    noneR.innerHTML      = '';
    noneEl.style.background = 'rgba(255,255,255,0.02)';
  } else {
    noneEl.style.border  = '2px solid #ff4444';
    bonusEl.style.border = '1px solid rgba(255,255,255,0.12)';
    noneR.innerHTML      = '<div style="width:9px;height:9px;border-radius:50%;background:#ff4444"></div>';
    bonusR.innerHTML     = '';
    bonusEl.style.background = 'rgba(255,255,255,0.02)';
  }
}

function updateDepositBtn() {
  var btn = document.getElementById('depositNextBtn');
  if (!btn) return;
  var amt = document.getElementById('depositAmount') ? Number(document.getElementById('depositAmount').value) : 0;
  if (amt >= 100 && amt <= 50000) {
    btn.style.background = 'linear-gradient(135deg,#c0392b,#8B0000)';
  } else {
    btn.style.background = '#888';
  }
}

/* watch amount input for button state */
(function() {
  var inp = document.getElementById('depositAmount');
  if (inp) inp.addEventListener('input', updateDepositBtn);
})();

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ২৪ ▸ WITHDRAW TAB + PIN TOGGLE + SUBMIT STATE
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function selectWdTab(tab) {
  ['nagad','bkash'].forEach(function(t) {
    var el = document.getElementById('wd-tab-' + t);
    if (!el) return;
    if (t === tab) {
      el.style.borderBottom = '2px solid #ff4444';
      el.querySelector('span').style.color = '#ff4444';
    } else {
      el.style.borderBottom = '2px solid transparent';
      el.querySelector('span').style.color = '#888';
    }
  });
}

var _wdPinVisible = false;
function toggleWdPinVisibility() {
  _wdPinVisible = !_wdPinVisible;
  var inp = document.getElementById('wdPin');
  var icon = document.getElementById('wdPinEyeIcon');
  if (!inp) return;
  inp.type = _wdPinVisible ? 'text' : 'password';
  if (icon) {
    if (_wdPinVisible) {
      icon.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="#C9A84C" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="3" stroke="#C9A84C" stroke-width="2" fill="none"/>';
    } else {
      icon.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22" stroke="#777" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" stroke="#777" stroke-width="2"/>';
    }
  }
}

function refreshWdBalance() {
  var mainEl = document.getElementById('wdMainBal');
  var availEl = document.getElementById('wdAvailBal');
  var bal = currentUser ? (currentUser.balance || 0) : 0;
  if (mainEl) mainEl.textContent = bal.toFixed(2);
  if (availEl) availEl.textContent = bal.toFixed(2);
  showToast('ব্যালেন্স রিফ্রেশ হয়েছে', 'success');
}

/* Watch withdraw fields for Submit button color */
(function watchWdFields() {
  function checkWd() {
    var btn = document.getElementById('wdSubmitBtn');
    if (!btn) return;
    var amt = Number((document.getElementById('wdAmount') || {}).value || 0);
    var pin = ((document.getElementById('wdPin') || {}).value || '').trim();
    if (amt >= 100 && amt <= 50000 && pin.length > 0) {
      btn.style.background = 'linear-gradient(135deg,#c0392b,#ff4444)';
      btn.style.boxShadow = '0 6px 20px rgba(255,68,68,0.4)';
    } else {
      btn.style.background = '#aaa';
      btn.style.boxShadow = 'none';
    }
  }
  setTimeout(function() {
    var wdAmt = document.getElementById('wdAmount');
    var wdPin = document.getElementById('wdPin');
    if (wdAmt) wdAmt.addEventListener('input', checkWd);
    if (wdPin) wdPin.addEventListener('input', checkWd);
  }, 500);
}());

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ২০ ▸ FINAL INIT
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ২৫ ▸ E-WALLET MANAGEMENT
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
var _selectedWalletType = 'nagad';

function selectWalletType(type) {
  _selectedWalletType = type;
  ['nagad','bkash'].forEach(function(t) {
    var el = document.getElementById('wtype-' + t);
    if (!el) return;
    if (t === type) {
      el.style.border = '2px solid #C9A84C';
      el.style.background = t === 'nagad' ? 'rgba(247,148,29,0.1)' : 'rgba(226,19,110,0.1)';
    } else {
      el.style.border = '2px solid rgba(201,168,76,0.25)';
      el.style.background = 'rgba(255,255,255,0.03)';
    }
  });
}

function openAddWallet() {
  var savedWallets = getSavedWallets();
  if (savedWallets.length >= 5) { showToast('সর্বোচ্চ ৫টি ওয়ালেট সেভ করা যাবে', 'warn'); return; }
  var overlay = document.getElementById('addWalletOverlay');
  overlay.style.visibility = 'visible';
  overlay.style.pointerEvents = 'auto';
  overlay.style.opacity = '1';
  document.getElementById('walletPhone').value = '';
  document.getElementById('walletPass').value = '';
  document.getElementById('walletPassConfirm').value = '';
}

function closeAddWallet() {
  var overlay = document.getElementById('addWalletOverlay');
  overlay.style.opacity = '0';
  overlay.style.pointerEvents = 'none';
  setTimeout(function(){ overlay.style.visibility = 'hidden'; }, 300);
}

function getSavedWallets() {
  if (!currentUser) return [];
  var key = 'vx_wallets_' + currentUser.phone;
  return JSON.parse(localStorage.getItem(key) || '[]');
}

function saveSavedWallets(wallets) {
  if (!currentUser) return;
  var key = 'vx_wallets_' + currentUser.phone;
  localStorage.setItem(key, JSON.stringify(wallets));
}

function saveWallet() {
  var phone   = (document.getElementById('walletPhone').value || '').trim();
  var pass    = (document.getElementById('walletPass').value || '').trim();
  var confirm = (document.getElementById('walletPassConfirm').value || '').trim();
  if (!phone) { showToast('মোবাইল নম্বর দিন', 'warn'); return; }
  if (!/^01[3-9]\d{8}$/.test(phone)) { showToast('সঠিক বাংলাদেশি নম্বর দিন', 'warn'); return; }
  if (!pass)  { showToast('পাসওয়ার্ড দিন', 'warn'); return; }
  if (pass.length < 4) { showToast('পাসওয়ার্ড কমপক্ষে ৪ অক্ষর', 'warn'); return; }
  if (pass !== confirm) { showToast('পাসওয়ার্ড মিলছে না', 'error'); return; }
  var wallets = getSavedWallets();
  if (wallets.find(function(w){ return w.phone === phone && w.type === _selectedWalletType; })) {
    showToast('এই নম্বর আগেই সেভ আছে', 'warn'); return;
  }
  wallets.push({ type: _selectedWalletType, phone: phone, pass: pass });
  saveSavedWallets(wallets);
  closeAddWallet();
  renderSavedWallets();
  showToast('✓ ওয়ালেট সেভ হয়েছে!', 'success');
}

function deleteWallet(idx) {
  var wallets = getSavedWallets();
  wallets.splice(idx, 1);
  saveSavedWallets(wallets);
  renderSavedWallets();
  showToast('ওয়ালেট মুছে ফেলা হয়েছে', 'info');
}

function renderSavedWallets() {
  var listEl  = document.getElementById('savedWalletsList');
  var noBox   = document.getElementById('noWalletBox');
  var countEl = document.getElementById('walletCount');
  if (!listEl) return;
  var wallets = getSavedWallets();
  if (countEl) countEl.textContent = wallets.length;
  if (wallets.length === 0) {
    listEl.innerHTML = '';
    if (noBox) noBox.style.display = 'flex';
    return;
  }
  if (noBox) noBox.style.display = 'none';
  listEl.innerHTML = wallets.map(function(w, i) {
    var color = w.type === 'nagad' ? '#F7941D' : '#E2136E';
    var label = w.type === 'nagad' ? 'নগদ' : 'বিকাশ';
    var icon  = w.type === 'nagad' ? '🟠' : '🩷';
    return '<div style="display:flex;align-items:center;gap:0.6rem;background:rgba(255,255,255,0.04);border:1px solid rgba(201,168,76,0.2);border-radius:10px;padding:0.65rem 0.75rem;margin-bottom:0.5rem">'
      + '<div style="width:36px;height:36px;border-radius:8px;background:rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0">' + icon + '</div>'
      + '<div style="flex:1">'
      + '<div style="font-size:0.72rem;font-weight:700;color:' + color + '">' + label + '</div>'
      + '<div style="font-size:0.82rem;font-weight:600;color:#F5EDD6">' + w.phone + '</div>'
      + '</div>'
      + '<div onclick="deleteWallet(' + i + ')" style="color:#ff4444;font-size:1.1rem;cursor:pointer;padding:0.3rem" title="মুছুন">🗑</div>'
      + '</div>';
  }).join('');
}

updateHeaderUI();
setTimeout(renderSavedWallets, 100);

/* ━━ DEPOSIT NUMBER COPY ━━ */
function copyDepositNumber(num, label) {
  navigator.clipboard ? navigator.clipboard.writeText(num).then(function(){
    showToast('✓ ' + label + ' নম্বর কপি হয়েছে: ' + num, 'success');
  }) : showToast(label + ': ' + num, 'info');
}

/* ━━ REFER PAGE ━━ */
function openReferPage() {
  var el = document.getElementById('vx-refer-overlay');
  if (!el) return;
  el.style.display = 'flex';
  setTimeout(function(){ el.style.opacity = '1'; }, 10);
  renderReferStats();
}
function closeReferPage() {
  var el = document.getElementById('vx-refer-overlay');
  if (!el) return;
  el.style.opacity = '0';
  setTimeout(function(){ el.style.display = 'none'; }, 320);
}
function switchReferTab(tab) {
  ['desc','income','records','list'].forEach(function(t){
    var btn = document.getElementById('rtab-' + t);
    var pnl = document.getElementById('rpanel-' + t);
    if (btn) { btn.style.borderBottom = t===tab ? '2px solid #1565c0' : '2px solid transparent'; btn.style.color = t===tab ? '#1565c0' : '#555'; }
    if (pnl) pnl.style.display = t===tab ? 'block' : 'none';
  });
}
function getReferCode() {
  return (currentUser && currentUser.phone) ? 'VIP' + currentUser.phone.slice(-6) : 'VIP666REF';
}
function getReferData() {
  if (!currentUser) return { count:0, earn:0, todayEarn:0, yestEarn:0, subscribers:0, qualified:0, depositors:0 };
  return JSON.parse(localStorage.getItem('vx_refer_' + currentUser.phone) || '{"count":0,"earn":0,"todayEarn":0,"yestEarn":0,"subscribers":0,"qualified":0,"depositors":0}');
}
function renderReferStats() {
  var d = getReferData();
  var code = getReferCode();
  var link = 'vip666.com/ref/' + code;
  var el = function(id){ return document.getElementById(id); };
  if (el('rqr-code')) el('rqr-code').textContent = '[ QR ]';
  if (el('refer-link-text')) el('refer-link-text').textContent = link;
  if (el('ri-today')) el('ri-today').textContent = '৳ ' + (d.todayEarn||0).toFixed(2);
  if (el('ri-yest'))  el('ri-yest').textContent  = '৳ ' + (d.yestEarn||0).toFixed(2);
  if (el('ri-subs'))  el('ri-subs').textContent  = d.subscribers||0;
  if (el('ri-qual'))  el('ri-qual').textContent  = d.qualified||0;
  if (el('ri-inv-reward'))   el('ri-inv-reward').textContent   = '৳ ' + (d.earn||0).toFixed(2);
  if (el('ri-total-earn'))   el('ri-total-earn').textContent   = '৳ ' + (d.earn||0).toFixed(2);
  if (el('rl-subs'))  el('rl-subs').textContent  = d.subscribers||0;
  if (el('rl-qual'))  el('rl-qual').textContent  = d.qualified||0;
  if (el('rl-today')) el('rl-today').textContent = '+' + 0;
  if (el('rl-yest'))  el('rl-yest').textContent  = '+' + 0;
  if (el('rl-month')) el('rl-month').textContent = '+' + 0;
}
function copyReferCode() {
  var code = getReferCode();
  navigator.clipboard ? navigator.clipboard.writeText(code).then(function(){ showToast('✓ কোড কপি হয়েছে', 'success'); }) : showToast('কোড: ' + code, 'info');
}
function copyReferLink() {
  var link = 'https://vip666.com/ref/' + getReferCode();
  navigator.clipboard ? navigator.clipboard.writeText(link).then(function(){ showToast('✓ লিংক কপি হয়েছে', 'success'); }) : showToast('লিংক: ' + link, 'info');
}
function shareReferTo(platform) {
  var link = 'https://vip666.com/ref/' + getReferCode();
  var msg = encodeURIComponent('VIP666-এ যোগ দিন: ' + link);
  var urls = {
    facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link),
    telegram: 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + msg,
    whatsapp: 'https://wa.me/?text=' + msg,
    copy: null
  };
  if (platform === 'copy') {
    navigator.clipboard && navigator.clipboard.writeText(link).then(function(){ showToast('✓ লিংক কপি হয়েছে', 'success'); });
  } else if (urls[platform]) {
    window.open(urls[platform], '_blank');
  } else if (navigator.share) {
    navigator.share({ title: 'VIP666', url: link });
  }
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   PROMO PAGE FUNCTIONS
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function openPromoPage() {
  var el = document.getElementById('vx-promo-overlay');
  if (!el) return;
  el.style.display = 'flex';
  setTimeout(function(){ el.style.opacity = '1'; }, 10);
  switchPromoTab('all');
}
function closePromoPage() {
  var el = document.getElementById('vx-promo-overlay');
  if (!el) return;
  el.style.opacity = '0';
  setTimeout(function(){ el.style.display = 'none'; }, 320);
}
function switchPromoTab(tab) {
  var tabs = ['all','amanat','electric','rebate','other','app','newbie','vip'];
  tabs.forEach(function(t) {
    var btn = document.getElementById('ptab-' + t);
    var pnl = document.getElementById('ppanel-' + t);
    if (btn) {
      if (t === tab) {
        btn.style.background = 'transparent';
        btn.style.border = '1.5px solid #fff';
        btn.style.color = '#fff';
      } else {
        btn.style.background = 'rgba(0,0,0,0.25)';
        btn.style.border = '1.5px solid rgba(255,255,255,0.4)';
        btn.style.color = 'rgba(255,255,255,0.8)';
      }
    }
    if (pnl) pnl.style.display = (t === tab) ? 'block' : 'none';
  });
}

/* ব্যানার ডিটেইল কন্টেন্ট */
var promoBannerData = {
  vip: {
    title: 'VIP666 প্ল্যাটফর্মের পরিচিতি',
    content: '<div style="padding:1rem">'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem;margin-bottom:1rem">'
      + '<div style="font-size:0.88rem;font-weight:700;color:#FFD700;margin-bottom:0.75rem">এক্সক্লুসিভ বিলাসিতা — স্বাগতম:</div>'
      + '<div style="font-size:0.8rem;font-weight:600;color:#fff;margin-bottom:0.6rem">কোম্পানির পরিচিতি</div>'
      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.9);line-height:1.8">VIP666 একটি লাইসেন্সপ্রাপ্ত অনলাইন গেমিং কোম্পানি, যা আইল অব ম্যান, কাগায়ান ইকোনমিক জোন এবং ক্রিপোর্ট কর্তৃপক্ষ দ্বারা অনুমোদিত। ১ কোটিরও বেশি খেলোয়াড়কে দীর্ঘমেয়াদি সেবা দেওয়ার অভিজ্ঞতার মাধ্যমে VIP666 অনলাইন গেমিং বাজারে একটি শক্ত অবস্থান তৈরি করেছে। আমাদের প্রধান কার্যালয় লন্ডন, যুক্তরাজ্যে অবস্থিত এবং আমাদের পেশাদার টিম উচ্চমানের সেবা প্রদান করে। উন্নত ডেটা এনক্রিপশনের মাধ্যমে গ্রাহকের তথ্য কখনই তৃতীয় পক্ষের কাছে প্রকাশ করা হয় না। Secure Socket (SSL 128-বিট এনক্রিপশন স্ট্যান্ডার্ড) ব্যবহারের মাধ্যমে সব ডেটা কঠোরভাবে সুরক্ষিত থাকে।</div>'
      + '</div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem;margin-bottom:1rem">'
      + '<div style="font-size:0.82rem;font-weight:700;color:#fff;margin-bottom:0.6rem">প্রিয় সম্মানিত সদস্যবৃন্দ:</div>'
      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.9);line-height:1.8">প্রথমেই, VIP666-এর ওপর আপনার আস্থা ও আমাদের সেবা বেছে নেওয়ার জন্য আন্তরিক ধন্যবাদ। আমরা বিশ্বজুড়ে VIP সদস্যদের স্বাগত জানাই — <strong style="color:#FFD700">স্বাগতম।</strong> VIP666 সব অংশীদারকে আমাদের অ্যাফিলিয়েট প্রোগ্রামে যোগ দেওয়ার আমন্ত্রণ জানায়, যাতে আমরা একসাথে ব্যবসা সম্প্রসারণ করতে পারি। আপনি যেই হোন না কেন, আপনার সাথে কাজ করার সুযোগ পেয়ে আমরা আনন্দিত।</div>'
      + '</div>'
      + '<div style="font-size:0.85rem;font-weight:800;color:#FFD700;text-align:center;margin:0.75rem 0">VIP666 হলো নতুন যুগের শীর্ষস্থানীয় গেমিং প্ল্যাটফর্ম।</div>'
      + '<div style="font-size:0.82rem;font-weight:700;color:#fff;text-align:center;margin-bottom:0.5rem">এক্সক্লুসিভ বিলাসিতা — <strong style="color:#FFD700">স্বাগতম।</strong></div>'
      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.8);text-align:center;line-height:1.7">আমরা আশা করি আপনি এখানে আনন্দময় ও রোমাঞ্চকর সময় কাটাবেন — এখনই লগইন করুন, অজানাকে আবিষ্কার করুন এবং অতুলনীয় উত্তেজনা ও বিনোদন উপভোগ করুন!</div>'
      + '<div style="margin-top:1rem;background:rgba(0,0,0,0.3);border-radius:10px;padding:0.75rem;text-align:center">'
      + '<div style="font-size:0.65rem;color:rgba(255,255,255,0.7);margin-bottom:0.2rem">সরকারি যোগাযোগ চ্যানেলসমূহ</div>'
      + '<div style="font-size:0.65rem;color:rgba(255,255,255,0.7);margin-bottom:0.1rem">সরকারি টেলিগ্রাম চ্যানেল</div>'
      + '<div style="font-size:0.72rem;color:#FFD700;font-weight:700;margin-bottom:0.6rem">@CS_VIP666</div>'
      + '<div onclick="openSupport(\'telegram\')" style="display:inline-block;background:rgba(255,215,0,0.15);border:1px solid rgba(255,215,0,0.5);border-radius:50px;padding:0.45rem 1.5rem;font-size:0.78rem;font-weight:800;color:#FFD700;cursor:pointer">LIVE CHAT</div>'
      + '</div></div>'
  },
  iphone: {
    title: 'লাকি স্পিন, জিতুন পুরস্কার!',
    content: '<div style="padding:1rem">'
      + '<div style="background:linear-gradient(135deg,#3d0000,#8B0000);border-radius:12px;padding:1.2rem;margin-bottom:1rem;text-align:center">'
      + '<div style="font-size:1rem;font-weight:900;color:#FFD700;margin-bottom:0.3rem">📱 দৈনিক ডিপোজিট ড্র</div>'
      + '<div style="font-size:0.85rem;color:#fff;margin-bottom:0.5rem">এর মাধ্যমে জিতুন</div>'
      + '<div style="display:inline-block;background:linear-gradient(90deg,#8B6914,#FFD700,#8B6914);border-radius:6px;padding:0.4rem 1rem;font-size:0.8rem;font-weight:800;color:#000">📱 IPHONE 17 PRO MAX 🎁</div>'
      + '</div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem;margin-bottom:1rem">'
      + '<div style="font-size:0.82rem;font-weight:700;color:#FFD700;margin-bottom:0.75rem">প্রচারাভিযানের নিয়মাবলী:</div>'
      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.9);line-height:1.9">'
      + '1. প্রতিদিন নূন্যতম ৳500 জমা করলে আপনি লাকি ড্র-তে অংশগ্রহণের যোগ্য হবেন। লাকি ড্র পুরস্কারের মধ্যে রয়েছে নগদ অর্থ এবং iPhone 17 Pro Max।<br><br>'
      + '2. এই প্রচারের সমস্ত নগদ পুরস্কার উত্তোলনের আগে 1x বৈধ বেটিং প্রয়োজন।<br><br>'
      + '3. রেক কন 【পুরস্কার কু】 - 【সাইন-ইন টা】, "সিংইন ইন" এ ক্লিক করুন, আপনার লাকি স্পিন টিকিট পেতে, এবং তারপর আপনি লটারির চাকা ঘুরাতে পারেন এবং বোনাস এবং iPhone 17 প্রো ম্যাক্ষ জেতার সুযোগ পেতে পারেন।'
      + '</div></div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;overflow:hidden;margin-bottom:1rem">'
      + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;background:rgba(255,215,0,0.15);border-bottom:1px solid rgba(255,215,0,0.2)">'
      + '<div style="padding:0.6rem;font-size:0.7rem;font-weight:700;color:#FFD700;text-align:center;border-right:1px solid rgba(255,215,0,0.2)">অংশগ্রহণকারীরা</div>'
      + '<div style="padding:0.6rem;font-size:0.7rem;font-weight:700;color:#FFD700;text-align:center;border-right:1px solid rgba(255,215,0,0.2)">জমার প্রয়োজনীয়তা</div>'
      + '<div style="padding:0.6rem;font-size:0.7rem;font-weight:700;color:#FFD700;text-align:center">পুরস্কার</div>'
      + '</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr">'
      + '<div style="padding:0.85rem 0.5rem;font-size:0.72rem;color:#fff;text-align:center;border-right:1px solid rgba(255,215,0,0.1)">সব VIP666 সদস্য</div>'
      + '<div style="padding:0.85rem 0.5rem;font-size:0.72rem;color:#fff;text-align:center;border-right:1px solid rgba(255,215,0,0.1)">প্রতিদিন জমা ≥ ৳500</div>'
      + '<div style="padding:0.85rem 0.5rem;font-size:0.68rem;color:#fff;text-align:center">1. নগদ পুরস্কার<br>2. iPhone 17 Pro Max</div>'
      + '</div></div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem;margin-bottom:1rem">'
      + '<div style="font-size:0.8rem;font-weight:700;color:#FFD700;margin-bottom:0.6rem">পুরস্কারের বিবরণ:</div>'
      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.9);line-height:1.8">যেসব সদস্য লাকি ড্র-তে iPhone 17 Pro Max জিতবেন, অনুগ্রহ করে আপনার জেতার নোটিফিকেশনের স্ক্রিনশট নিয়ে টেলিগ্রামের মাধ্যমে কাস্টমার সার্ভিসে যোগাযোগ করুন। আপনার ডেলিভারির ঠিকানা, প্রাপকের নাম এবং ফোন নম্বর দিন যাতে পুরস্কারটি আপনার নির্ধারিত ঠিকানায় বিনামূল্যে পাঠানো যায়।<br><br>এখনই লগইন করুন এবং প্রতিদিনের চমক উপভোগ করুন এবং উদার পুরস্কার জিতুন!</div>'
      + '</div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem">'
      + '<div style="font-size:0.8rem;font-weight:700;color:#FFD700;margin-bottom:0.6rem">⭐ নির্দেশাবলী:</div>'
      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.9);line-height:1.9">'
      + '1. বোনাস উত্তোলনের জন্য আপনাকে প্রয়োজনীয় টার্নওভার সম্পন্ন করতে হবে। হিসাব: বোনাস × টার্নওভার গুণক।<br><br>'
      + '2. এই প্রচারমূলক বোনাস শুধুমাত্র স্লট গেমগুলির জন্য প্রযোজ্য। (দয়া করে লক্ষ্য করুন, XGS Dice, Big-Small, Hi-Lo, Go Rush, Mines, Dragon-Tiger এবং দুই-পার্শ্বীয় কার্ড গেমগুলি নিষিদ্ধ। ভুল গেমে বাজি ধরলে, সমস্ত বোনাস এবং লাভ সিস্টেম দ্বারা স্বয়ংক্রিয়ভাবে বাতিল করা হবে।)<br><br>'
      + '3. প্রতিটি সদস্য (একই ডিভাইস, একই গেম অ্যাকাউন্ট, একই IP, একই ব্যাংক অ্যাকাউন্ট) শুধুমাত্র একবার বোনাস পেতে পারবেন। নিয়ম ভঙ্গ করলে VIP666 আপনার বোনাস এবং লাভ বাতিল করার অধিকার সংরক্ষণ করে।'
      + '</div></div>'
      + '</div>'
  },
  milestone: {
    title: 'দৈনিক বেটিং মাইলস্টোন!',
    content: '<div style="padding:1rem">'
      + '<div style="background:linear-gradient(135deg,#4a0000,#8B0000);border-radius:12px;padding:1.2rem;margin-bottom:1rem;text-align:center">'
      + '<div style="font-size:1rem;font-weight:900;color:#FFD700;margin-bottom:0.3rem">🎯 দৈনিক বেটিং মাইলস্টোন চ্যালেঞ্জ</div>'
      + '<div style="display:inline-block;background:linear-gradient(90deg,#8B6914,#FFD700,#8B6914);border-radius:6px;padding:0.4rem 1rem;font-size:0.82rem;font-weight:800;color:#000">৳২৮৮,৮৮৮ বোনাস 🎁</div>'
      + '</div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem;margin-bottom:1rem">'
      + '<div style="font-size:0.8rem;font-weight:700;color:#FFD700;margin-bottom:0.6rem">মাইলস্টোন টেবিল:</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem">'
      + '<div style="background:rgba(255,215,0,0.1);border:1px solid rgba(255,215,0,0.3);border-radius:8px;padding:0.65rem;text-align:center"><div style="font-size:0.68rem;color:rgba(255,255,255,0.7)">বেটিং টার্গেট</div><div style="font-size:0.85rem;font-weight:800;color:#FFD700">৳১০,০০০</div><div style="font-size:0.68rem;color:#aaffaa">বোনাস: ৳১৮৮</div></div>'
      + '<div style="background:rgba(255,215,0,0.1);border:1px solid rgba(255,215,0,0.3);border-radius:8px;padding:0.65rem;text-align:center"><div style="font-size:0.68rem;color:rgba(255,255,255,0.7)">বেটিং টার্গেট</div><div style="font-size:0.85rem;font-weight:800;color:#FFD700">৳৫০,০০০</div><div style="font-size:0.68rem;color:#aaffaa">বোনাস: ৳৮৮৮</div></div>'
      + '<div style="background:rgba(255,215,0,0.1);border:1px solid rgba(255,215,0,0.3);border-radius:8px;padding:0.65rem;text-align:center"><div style="font-size:0.68rem;color:rgba(255,255,255,0.7)">বেটিং টার্গেট</div><div style="font-size:0.85rem;font-weight:800;color:#FFD700">৳১,০০,০০০</div><div style="font-size:0.68rem;color:#aaffaa">বোনাস: ৳২,৮৮৮</div></div>'
      + '<div style="background:rgba(255,215,0,0.1);border:1px solid rgba(255,215,0,0.3);border-radius:8px;padding:0.65rem;text-align:center"><div style="font-size:0.68rem;color:rgba(255,255,255,0.7)">বেটিং টার্গেট</div><div style="font-size:0.85rem;font-weight:800;color:#FFD700">৳৫,০০,০০০</div><div style="font-size:0.68rem;color:#aaffaa">বোনাস: ৳২৮,৮৮৮</div></div>'
      + '</div></div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem">'
      + '<div style="font-size:0.8rem;font-weight:700;color:#FFD700;margin-bottom:0.5rem">শর্তাবলী:</div>'
      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.9);line-height:1.8">প্রতিদিন নির্ধারিত বেটিং লক্ষ্যমাত্রা অর্জন করলে স্বয়ংক্রিয়ভাবে বোনাস পুরস্কার আপনার অ্যাকাউন্টে যোগ হবে। বোনাস উত্তোলনের আগে 1x বৈধ বেটিং সম্পন্ন করতে হবে।</div>'
      + '</div></div>'
  },
  welcome: {
    title: 'নবাগত বিশেষ ডিসকাউন্ট!',
    content: '<div style="padding:1rem">'
      + '<div style="background:linear-gradient(135deg,#1a3a00,#2d7a00);border-radius:12px;padding:1.2rem;margin-bottom:1rem;text-align:center">'
      + '<div style="font-size:1rem;font-weight:900;color:#FFD700;margin-bottom:0.3rem">🎁 নবাগত স্বাগত বোনাস</div>'
      + '<div style="display:inline-block;background:linear-gradient(90deg,#1a7a00,#4dff00,#1a7a00);border-radius:6px;padding:0.4rem 1rem;font-size:0.82rem;font-weight:800;color:#000">১০০% বোনাস পর্যন্ত ৳৫,০০০ 🎉</div>'
      + '</div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem;margin-bottom:1rem">'
      + '<div style="font-size:0.8rem;font-weight:700;color:#FFD700;margin-bottom:0.6rem">অফারের বিবরণ:</div>'
      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.9);line-height:1.8">নতুন সদস্য হিসেবে আপনার প্রথম ডিপোজিটে ১০০% ম্যাচিং বোনাস পাবেন। সর্বোচ্চ ৳৫,০০০ পর্যন্ত বোনাস পাওয়া যাবে।<br><br>উদাহরণ: আপনি ৳১,০০০ ডিপোজিট করলে আপনি পাবেন ৳১,০০০ বোনাস। মোট ব্যালেন্স হবে ৳২,০০০।</div>'
      + '</div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem">'
      + '<div style="font-size:0.8rem;font-weight:700;color:#FFD700;margin-bottom:0.5rem">শর্তাবলী:</div>'
      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.9);line-height:1.8">বোনাস উত্তোলনের আগে ৫x বৈধ বেটিং প্রয়োজন। শুধুমাত্র প্রথম ডিপোজিটের জন্য প্রযোজ্য। একটি অ্যাকাউন্টে মাত্র একবার পাওয়া যাবে।</div>'
      + '</div></div>'
  },
  rebate: {
    title: 'রিয়েল-টাইম রিবেট!',
    content: '<div style="padding:1rem">'
      + '<div style="background:linear-gradient(135deg,#00264d,#003d80);border-radius:12px;padding:1.2rem;margin-bottom:1rem;text-align:center">'
      + '<div style="font-size:1rem;font-weight:900;color:#FFD700;margin-bottom:0.3rem">💰 রিয়েল-টাইম রিবেট সিস্টেম</div>'
      + '<div style="display:inline-block;background:linear-gradient(90deg,#003366,#0066ff,#003366);border-radius:6px;padding:0.4rem 1rem;font-size:0.82rem;font-weight:800;color:#fff">০.০৫% দৈনিক রিবেট 🔥</div>'
      + '</div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem;margin-bottom:1rem">'
      + '<div style="font-size:0.8rem;font-weight:700;color:#FFD700;margin-bottom:0.6rem">রিবেটের বিবরণ:</div>'
      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.9);line-height:1.8">প্রতিটি বৈধ বেটের উপর ০.০৫% রিবেট প্রতিদিন আপনার অ্যাকাউন্টে স্বয়ংক্রিয়ভাবে যোগ হয়। জয় বা হার নির্বিশেষে রিবেট পাবেন। কোনো সীমা নেই — যত বেশি বেট, তত বেশি রিবেট!</div>'
      + '</div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem">'
      + '<div style="font-size:0.8rem;font-weight:700;color:#FFD700;margin-bottom:0.5rem">রিবেট টেবিল:</div>'
      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.9);line-height:1.8">স্লট গেম: ০.০৫% | লাইভ ক্যাসিনো: ০.০৩% | ফিশিং গেম: ০.০৪%<br>রিবেট প্রতিদিন রাত ১২টার পর স্বয়ংক্রিয়ভাবে যোগ হয়।</div>'
      + '</div></div>'
  },
  vipclub: {
    title: 'VIP এক্সক্লুসিভ সুবিধা!',
    content: '<div style="padding:1rem">'
      + '<div style="background:linear-gradient(135deg,#2a0050,#6600cc);border-radius:12px;padding:1.2rem;margin-bottom:1rem;text-align:center">'
      + '<div style="font-size:1rem;font-weight:900;color:#FFD700;margin-bottom:0.3rem">👑 VIP ক্লাব বিলাসিতা</div>'
      + '<div style="font-size:0.8rem;color:rgba(255,255,255,0.9)">এক্সক্লুসিভ সদস্যদের জন্য বিশেষ সুবিধা</div>'
      + '</div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem;margin-bottom:1rem">'
      + '<div style="font-size:0.8rem;font-weight:700;color:#FFD700;margin-bottom:0.75rem">VIP লেভেল সুবিধাসমূহ:</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem">'
      + '<div style="background:rgba(255,215,0,0.1);border:1px solid rgba(255,215,0,0.3);border-radius:8px;padding:0.65rem;text-align:center"><div style="font-size:0.7rem;color:#FFD700;font-weight:700">VIP 1</div><div style="font-size:0.65rem;color:rgba(255,255,255,0.8)">জন্মদিন বোনাস ৳৫০০</div></div>'
      + '<div style="background:rgba(255,215,0,0.1);border:1px solid rgba(255,215,0,0.3);border-radius:8px;padding:0.65rem;text-align:center"><div style="font-size:0.7rem;color:#FFD700;font-weight:700">VIP 2</div><div style="font-size:0.65rem;color:rgba(255,255,255,0.8)">জন্মদিন বোনাস ৳১,০০০</div></div>'
      + '<div style="background:rgba(255,215,0,0.1);border:1px solid rgba(255,215,0,0.3);border-radius:8px;padding:0.65rem;text-align:center"><div style="font-size:0.7rem;color:#FFD700;font-weight:700">VIP 3</div><div style="font-size:0.65rem;color:rgba(255,255,255,0.8)">জন্মদিন বোনাস ৳৫,০০০</div></div>'
      + '<div style="background:rgba(255,215,0,0.1);border:1px solid rgba(255,215,0,0.3);border-radius:8px;padding:0.65rem;text-align:center"><div style="font-size:0.7rem;color:#FFD700;font-weight:700">VIP 4+</div><div style="font-size:0.65rem;color:rgba(255,255,255,0.8)">জন্মদিন বোনাস ৳২০,০০০+</div></div>'
      + '</div></div>'
      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem">'
      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.9);line-height:1.8">VIP সদস্যরা উপভোগ করেন: ব্যক্তিগত অ্যাকাউন্ট ম্যানেজার, অগ্রাধিকার উইথড্র, বিশেষ ইভেন্ট আমন্ত্রণ, লাক্সারি গিফট এবং আরো অনেক কিছু।</div>'
      + '</div></div>'
  },
  affiliate: {
    title: 'অ্যাফিলিয়েট রেফারেল!',
    content: '<div style="padding:1rem">'      + '<div style="background:linear-gradient(135deg,#004030,#007755);border-radius:12px;padding:1.2rem;margin-bottom:1rem;text-align:center">'      + '<div style="font-size:1rem;font-weight:900;color:#FFD700;margin-bottom:0.3rem">🤝 অ্যাফিলিয়েট প্রোগ্রাম</div>'      + '<div style="display:inline-block;background:linear-gradient(90deg,#005533,#00cc77,#005533);border-radius:6px;padding:0.4rem 1rem;font-size:0.82rem;font-weight:800;color:#000">আনলিমিটেড কমিশন 💵</div>'      + '</div>'      + '<div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:1.2rem;margin-bottom:1rem">'      + '<div style="font-size:0.8rem;font-weight:700;color:#FFD700;margin-bottom:0.6rem">কমিশন স্ট্রাকচার:</div>'      + '<div style="font-size:0.75rem;color:rgba(255,255,255,0.9);line-height:1.8">আপনার রেফার করা প্রতিটি সদস্যের বেটিং ভলিউমের উপর আপনি কমিশন পাবেন। রেফারের কোনো সীমা নেই — যত বেশি রেফার, তত বেশি আয়!<br><br>• প্রথম স্তর: ০.৩% কমিশন<br>• দ্বিতীয় স্তর: ০.১৫% কমিশন<br>• তৃতীয় স্তর: ০.০৫% কমিশন</div>'      + '</div>'      + '<div style="background:linear-gradient(135deg,#6B0000,#c0392b);border-radius:12px;padding:1.2rem;text-align:center;margin-bottom:1rem">'      + '<div style="font-size:1.5rem;font-weight:900;color:#FFD700;margin-bottom:0.2rem">VIP666.com</div>'      + '<div style="font-size:0.82rem;color:#FFD700;margin-bottom:0.1rem">VIP666.app - VIP666.one</div>'      + '<div style="font-size:0.82rem;color:#FFD700;margin-bottom:0.75rem">VIP666.top - VIP666.win</div>'      + '<div style="font-size:0.72rem;color:#fff;margin-bottom:0.2rem">বিশ্বের ক্যাসিনো এখন আপনার হাতের মুঠোয়</div>'      + '<div style="font-size:0.7rem;color:#FFD700;margin-bottom:1rem">অফিশিয়াল চ্যানেল ফেলো করলেই বাড়তি পুরস্কার!</div>'      + '<div style=\'display:flex;gap:0.5rem;justify-content:center;margin-bottom:0.5rem\'>'      + '<a href=\'https://t.me/CS_VIP666\' target=\'_blank\' style=\'text-decoration:none;flex:1;max-width:140px;background:linear-gradient(135deg,#0088cc,#005fa3);border-radius:10px;padding:0.65rem;display:flex;align-items:center;justify-content:center;gap:0.4rem;color:#fff;font-size:0.8rem;font-weight:700\'>✈️ Telegram</a>'      + '<a href=\'https://facebook.com\' target=\'_blank\' style=\'text-decoration:none;flex:1;max-width:140px;background:linear-gradient(135deg,#1877F2,#0d5db5);border-radius:10px;padding:0.65rem;display:flex;align-items:center;justify-content:center;gap:0.4rem;color:#fff;font-size:0.8rem;font-weight:700\'>📘 Facebook</a>'      + '</div>'      + '<a href=\'https://wa.me/8801800000000\' target=\'_blank\' style=\'text-decoration:none;display:inline-flex;align-items:center;gap:0.4rem;background:linear-gradient(135deg,#25D366,#128C4E);border-radius:10px;padding:0.65rem 2rem;color:#fff;font-size:0.82rem;font-weight:700\'>💬 WhatsApp</a>'      + '</div>'      + '<div onclick=\'openReferPage();closePromoBanner();\' style=\'background:linear-gradient(135deg,#00cc77,#005533);border-radius:10px;padding:0.85rem;text-align:center;cursor:pointer;font-size:0.88rem;font-weight:800;color:#fff\'>আমার রেফারেল লিংক দেখুন 🔗</div>'      + '</div>'  }
};

function openPromoBanner(type) {
  var data = promoBannerData[type];
  if (!data) return;
  document.getElementById('promo-banner-title').textContent = data.title;
  document.getElementById('promo-banner-content').innerHTML = data.content;
  var el = document.getElementById('vx-promobanner-overlay');
  el.style.display = 'flex';
  setTimeout(function(){ el.style.opacity = '1'; }, 10);
}
function closePromoBanner() {
  var el = document.getElementById('vx-promobanner-overlay');
  el.style.opacity = '0';
  setTimeout(function(){ el.style.display = 'none'; }, 320);
}
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
(function injectDepositCopy(){
  setTimeout(function(){
    var noteDiv = document.querySelector('#depositPanel > div[style*="rgba(255,60,60"]');
    if (!noteDiv || document.getElementById('dep-copy-box')) return;
    var box = document.createElement('div');
    box.id = 'dep-copy-box';
    box.innerHTML = '<div style="margin-bottom:0.85rem"><div style="font-size:0.7rem;font-weight:700;color:#F5EDD6;margin-bottom:0.5rem;display:flex;align-items:center;gap:0.4rem"><div style="width:8px;height:8px;background:#00C896;border-radius:50%"></div>এক ক্লিকে নম্বর কপি করুন</div>'
      + '<div onclick="copyDepositNumber(\'01XXXXXXXXX\',\'বিকাশ\')" style="display:flex;align-items:center;gap:0.65rem;background:rgba(226,19,110,0.08);border:1px solid rgba(226,19,110,0.3);border-radius:10px;padding:0.65rem 0.85rem;margin-bottom:0.45rem;cursor:pointer">'
      + '<div style="width:36px;height:36px;border-radius:8px;background:#E2136E;display:flex;align-items:center;justify-content:center;flex-shrink:0"><span style="font-size:0.55rem;font-weight:900;color:#fff">bKash</span></div>'
      + '<div style="flex:1"><div style="font-size:0.62rem;color:#E2136E;font-weight:700">বিকাশ নম্বর</div><div style="font-size:0.9rem;font-weight:800;color:#F5EDD6">01XXXXXXXXX</div></div>'
      + '<div style="background:rgba(226,19,110,0.2);border:1px solid rgba(226,19,110,0.4);border-radius:7px;padding:0.35rem 0.65rem;font-size:0.65rem;font-weight:700;color:#E2136E;flex-shrink:0">📋 কপি</div></div>'
      + '<div onclick="copyDepositNumber(\'01YYYYYYYYY\',\'নগদ\')" style="display:flex;align-items:center;gap:0.65rem;background:rgba(247,148,29,0.08);border:1px solid rgba(247,148,29,0.3);border-radius:10px;padding:0.65rem 0.85rem;cursor:pointer">'
      + '<div style="width:36px;height:36px;border-radius:8px;background:linear-gradient(135deg,#F7941D,#E8471B);display:flex;align-items:center;justify-content:center;flex-shrink:0"><span style="font-size:0.65rem;font-weight:900;color:#fff">নগদ</span></div>'
      + '<div style="flex:1"><div style="font-size:0.62rem;color:#F7941D;font-weight:700">নগদ নম্বর</div><div style="font-size:0.9rem;font-weight:800;color:#F5EDD6">01YYYYYYYYY</div></div>'
      + '<div style="background:rgba(247,148,29,0.2);border:1px solid rgba(247,148,29,0.4);border-radius:7px;padding:0.35rem 0.65rem;font-size:0.65rem;font-weight:700;color:#F7941D;flex-shrink:0">📋 কপি</div></div></div>';
    noteDiv.insertAdjacentElement('afterend', box);
  }, 600);
}());

/* উইথড্র সতর্কবাণী inject */
(function injectWdWarning(){
  setTimeout(function(){
    var nb = document.getElementById('noWalletBox');
    if (!nb || document.getElementById('wd-warn-box')) return;
    var warn = document.createElement('div');
    warn.id = 'wd-warn-box';
    warn.style.marginTop = '0.85rem';
    warn.innerHTML = '<div style="background:rgba(255,80,0,0.07);border:1px solid rgba(255,120,0,0.3);border-radius:12px;padding:0.85rem 0.9rem;font-family:\'Noto Sans Bengali\',sans-serif">'
      + '<div style="font-size:0.78rem;font-weight:800;color:#FF8C00;margin-bottom:0.55rem">⚠️ গুরুত্বপূর্ণ সতর্কবাণী</div>'
      + '<div style="font-size:0.68rem;color:#cc9944;line-height:1.8">'
      + '🔒 <strong style="color:#F5EDD6">শুধুমাত্র আপনার নিজের নম্বর যোগ করুন।</strong><br>'
      + '❌ <span style="color:#ff6666">অন্যের নম্বর দিলে টাকা ফেরত আসবে না — এর সম্পূর্ণ দায়িত্ব ব্যবহারকারীর নিজের। VIP666 কোনো দায়িত্ব বহন করবে না।</span><br>'
      + '✅ <span style="color:#aaffcc">নিচের <strong>+</strong> আইকনে ক্লিক করে প্রথমে আপনার নিজের বিকাশ / নগদ নম্বর যোগ করুন, তারপর উইথড্র করুন।</span>'
      + '</div></div>';
    nb.insertAdjacentElement('afterend', warn);
  }, 600);
}());



/* ══ পুরস্কার পেজ ফাংশন ══ */
function openRewardPage() {
  var el = document.getElementById('vx-reward-overlay');
  if (!el) return;
  // আপডেট ইউজার তথ্য
  if (window.currentUser) {
    var u = window.currentUser;
    var n = u.phone ? (u.phone.slice(0,3)+'***'+u.phone.slice(-3)) : 'ব্যবহারকারী';
    var rwun = document.getElementById('rw-username');
    var rwnk = document.getElementById('rw-nickname');
    var rwbl = document.getElementById('rw-balance');
    if (rwun) rwun.textContent = n;
    if (rwnk) rwnk.textContent = n;
    if (rwbl) rwbl.textContent = Number(u.balance||0).toFixed(2);
  }
  el.style.display = 'flex';
  setTimeout(function(){ el.style.opacity = '1'; }, 10);
}
function closeRewardPage() {
  var el = document.getElementById('vx-reward-overlay');
  if (!el) return;
  el.style.opacity = '0';
  setTimeout(function(){ el.style.display = 'none'; }, 320);
}

function openRewardSubPage(sub) {
  closeRewardPage();
  // update claim page username/balance
  if (window.currentUser) {
    var u = window.currentUser;
    var n = u.phone ? (u.phone.slice(0,3)+'***'+u.phone.slice(-3)) : 'ব্যবহারকারী';
    var clUn = document.getElementById('claim-username');
    var clBl = document.getElementById('claim-balance');
    if (clUn) clUn.textContent = n;
    if (clBl) clBl.textContent = Number(u.balance||0).toFixed(2);
  }
  var el = document.getElementById('vx-reward-' + sub);
  if (el) { el.style.display = 'flex'; }
}
function closeRewardSubPage(sub) {
  var el = document.getElementById('vx-reward-' + sub);
  if (el) el.style.display = 'none';
  openRewardPage();
}

function redeemPromoCode() {
  var v = document.getElementById('promoCodeInput');
  if (!v || !v.value.trim()) { showToast('প্রচার কোড দিন', 'error'); return; }
  showToast('অবৈধ প্রচার কোড', 'error');
}

/* ══ সদস্য পেজ ফাংশন ══ */
function openMemberPage() {
  var el = document.getElementById('vx-member-overlay');
  if (!el) return;
  if (window.currentUser) {
    var u = window.currentUser;
    var n = u.phone ? (u.phone.slice(0,3)+'***'+u.phone.slice(-3)) : 'ব্যবহারকারী';
    var mun = document.getElementById('member-username');
    var mbl = document.getElementById('member-balance');
    if (mun) mun.textContent = n;
    if (mbl) mbl.textContent = '৳' + Number(u.balance||0).toLocaleString('bn-BD');
    var cwu = document.getElementById('changepw-user');
    if (cwu) cwu.textContent = n;
  }
  el.style.display = 'flex';
  setTimeout(function(){ el.style.opacity = '1'; }, 10);
}
function closeMemberPage() {
  var el = document.getElementById('vx-member-overlay');
  if (!el) return;
  el.style.opacity = '0';
  setTimeout(function(){ el.style.display = 'none'; }, 320);
}
function openMemberSettings() {
  var el = document.getElementById('vx-member-settings');
  if (el) el.style.display = 'flex';
}
function closeMemberSettings() {
  var el = document.getElementById('vx-member-settings');
  if (el) el.style.display = 'none';
}
function openMemberChangePassword() {
  var el = document.getElementById('vx-member-changepw');
  if (el) el.style.display = 'block';
}
function closeMemberChangePassword() {
  var el = document.getElementById('vx-member-changepw');
  if (el) el.style.display = 'none';
}

/* ══ লিডারবোর্ড নাম প্রতি সেকেন্ডে পরিবর্তন ══ */
(function initLeaderboardAnimation() {
  // নাম তালিকা — বট নামগুলো
  var names1st = ['jb*****a','ra*****k','ms*****n','ab*****r','hk*****m','fn*****z','sy*****q'];
  var names2nd = ['nv*****d','pk*****s','at*****l','bm*****i','qr*****u','lx*****e','wj*****o'];
  var names3rd = ['kn*****f','gz*****p','vc*****y','ht*****b','ij*****w','eo*****c','dp*****t'];
  // ছোট তালিকার নাম পরিবর্তন
  var rowNames = [
    ['a0*********2','sa*****2','nu******9','sa********n'],
    ['bk*****3','rn*****7','tm*****1','hp*****5'],
    ['qw*****8','la*****4','eo*****6','vx*****2'],
    ['mk*****9','fr*****3','st*****7','zp*****1'],
    ['ch*****5','dn*****8','gl*****4','yr*****6'],
    ['wb*****2','xq*****9','ij*****3','np*****7'],
    ['uf*****6','ke*****1','ms*****5','at*****8'],
  ];
  // আমাউন্ট ভ্যারিয়েশন
  var amounts1 = ['৳ 167,894,371','৳ 142,556,200','৳ 189,321,440','৳ 155,678,900','৳ 201,445,780'];
  var amounts2 = ['৳ 11,237,268','৳ 9,884,120','৳ 13,445,600','৳ 8,993,450','৳ 15,112,330'];
  var amounts3 = ['৳ 9,673,512','৳ 7,445,890','৳ 11,223,650','৳ 6,884,300','৳ 12,550,100'];
  var rowAmts = ['৳ 308.00','৳ 412.00','৳ 256.00','৳ 520.00','৳ 388.00','৳ 275.00','৳ 445.00'];

  var idx = 0;

  function updateLeaderboard() {
    idx = (idx + 1) % names1st.length;
    var ri = idx % rowNames.length;
    var ai = idx % amounts1.length;
    var rai = idx % rowAmts.length;

    // Top 3 names — সব লিডারবোর্ড ইলিমেন্ট আপডেট করো
    var all1st = document.querySelectorAll('[data-lb="1st-name"]');
    var all2nd = document.querySelectorAll('[data-lb="2nd-name"]');
    var all3rd = document.querySelectorAll('[data-lb="3rd-name"]');
    all1st.forEach(function(el){ el.textContent = names1st[idx]; });
    all2nd.forEach(function(el){ el.textContent = names2nd[idx]; });
    all3rd.forEach(function(el){ el.textContent = names3rd[idx]; });

    // amounts
    var all1stAmt = document.querySelectorAll('[data-lb="1st-amt"]');
    var all2ndAmt = document.querySelectorAll('[data-lb="2nd-amt"]');
    var all3rdAmt = document.querySelectorAll('[data-lb="3rd-amt"]');
    all1stAmt.forEach(function(el){ el.textContent = amounts1[ai]; });
    all2ndAmt.forEach(function(el){ el.textContent = amounts2[ai]; });
    all3rdAmt.forEach(function(el){ el.textContent = amounts3[ai]; });

    // ছোট রো নামগুলো
    var rowEls = document.querySelectorAll('[data-lb="row-name"]');
    rowEls.forEach(function(el, i){ el.textContent = rowNames[ri][i % 4]; });
    var rowAmtEls = document.querySelectorAll('[data-lb="row-amt"]');
    rowAmtEls.forEach(function(el){ el.textContent = rowAmts[rai]; });
  }

  setInterval(updateLeaderboard, 1000);
}());



/* ── সদস্য রেকর্ডস পেজ ── */
function openMemberRecords(type) {
  var title = type === 'bet' ? '🎲 বাজি রেকর্ড' : type === 'rebate' ? '💰 রিবেট রেকর্ড' : '📊 লাভ ও লস';
  var existing = document.getElementById('vx-records-overlay');
  if (existing) existing.remove();

  var txns = [];
  if (window.currentUser && window.currentUser.txHistory) {
    txns = window.currentUser.txHistory.slice(-20).reverse();
  }
  var rows = txns.length ? txns.map(function(t) {
    var color = t.amt >= 0 ? '#2ecc71' : '#e74c3c';
    var sign = t.amt >= 0 ? '+' : '';
    return '<div style="display:flex;justify-content:space-between;align-items:center;padding:0.75rem 1rem;border-bottom:1px solid #eee">'
      + '<div><div style="font-size:0.78rem;color:#333;font-weight:600">' + (t.name||'গেম') + '</div>'
      + '<div style="font-size:0.62rem;color:#888">' + (t.time||'') + '</div></div>'
      + '<div style="font-size:0.82rem;font-weight:800;color:'+color+'">' + sign + '৳' + Math.abs(t.amt).toFixed(2) + '</div>'
      + '</div>';
  }).join('') : '<div style="text-align:center;padding:3rem 1rem;color:#aaa;font-size:0.82rem">কোনো রেকর্ড নেই</div>';

  var el = document.createElement('div');
  el.id = 'vx-records-overlay';
  el.style.cssText = 'position:fixed;inset:0;z-index:28000;background:#f5f5f5;display:flex;flex-direction:column;max-width:480px;margin:0 auto;overflow:hidden';
  el.innerHTML = '<div style="background:linear-gradient(135deg,#c0392b,#8B0000);padding:0.85rem 1rem;display:flex;align-items:center;gap:0.75rem;flex-shrink:0">'
    + '<div onclick="this.closest(\'#vx-records-overlay\').remove()" style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:1.1rem;color:#fff">←</div>'
    + '<div style="font-size:1rem;font-weight:800;color:#fff;flex:1;text-align:center">' + title + '</div>'
    + '<div style="width:32px"></div></div>'
    + '<div style="flex:1;overflow-y:auto;background:#fff">' + rows + '</div>';
  el.querySelector('[onclick]').onclick = function(){ el.remove(); };
  document.body.appendChild(el);
}

/* ── মেইল পেজ ── */
function openMemberMail() {
  var existing = document.getElementById('vx-mail-overlay');
  if (existing) existing.remove();

  var mails = [
    { title: '🎁 স্বাগতম বোনাস পান!', body: 'VIP 666 তে স্বাগতম! আপনার প্রথম ডিপোজিটে ১০০% বোনাস পাবেন।', time: '2026/05/06', read: false },
    { title: '💰 রিবেট যোগ হয়েছে', body: 'আপনার অ্যাকাউন্টে ৳৫.৫০ রিবেট যোগ হয়েছে।', time: '2026/05/05', read: true },
    { title: '🏆 VIP আপগ্রেড সুযোগ', body: 'আপনি VIP1 লেভেলের কাছাকাছি! আরো বেট করুন।', time: '2026/05/04', read: true },
    { title: '🎰 নতুন গেম এসেছে', body: 'অন্দর বাহার, ব্ল্যাকজ্যাক সহ ১০+ নতুন গেম যোগ হয়েছে!', time: '2026/05/03', read: true },
    { title: '📱 অ্যাপ ডাউনলোড করুন', body: 'VIP 666 অ্যাপ ডাউনলোড করুন এবং ৳৫০ বোনাস পান।', time: '2026/05/01', read: true },
  ];

  var mailRows = mails.map(function(m, i) {
    return '<div onclick="openMailDetail('+i+')" style="display:flex;gap:0.75rem;padding:0.85rem 1rem;border-bottom:1px solid #eee;cursor:pointer;background:'+(m.read?'#fff':'#fff8f0')+'">'
      + '<div style="width:40px;height:40px;border-radius:50%;background:'+(m.read?'#ddd':'#c0392b')+';display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0">' + (m.read?'✉️':'📩') + '</div>'
      + '<div style="flex:1;min-width:0">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.2rem">'
      + '<div style="font-size:0.78rem;font-weight:'+(m.read?'600':'800')+';color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px">'+m.title+'</div>'
      + '<div style="font-size:0.6rem;color:#aaa;flex-shrink:0">'+m.time+'</div></div>'
      + '<div style="font-size:0.68rem;color:#888;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+m.body+'</div>'
      + '</div></div>';
  }).join('');

  var el = document.createElement('div');
  el.id = 'vx-mail-overlay';
  el.style.cssText = 'position:fixed;inset:0;z-index:28000;background:#f5f5f5;display:flex;flex-direction:column;max-width:480px;margin:0 auto;overflow:hidden';
  el.innerHTML = '<div style="background:linear-gradient(135deg,#c0392b,#8B0000);padding:0.85rem 1rem;display:flex;align-items:center;gap:0.75rem;flex-shrink:0">'
    + '<div id="mailBackBtn" style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:1.1rem;color:#fff">←</div>'
    + '<div style="font-size:1rem;font-weight:800;color:#fff;flex:1;text-align:center">✉️ মেইল</div>'
    + '<div style="font-size:0.7rem;color:rgba(255,255,255,0.8);background:rgba(255,255,255,0.2);border-radius:12px;padding:0.2rem 0.6rem;cursor:pointer">সব পড়া হয়েছে</div>'
    + '</div>'
    + '<div id="mailList" style="flex:1;overflow-y:auto;background:#fff">' + mailRows + '</div>';

  document.body.appendChild(el);
  document.getElementById('mailBackBtn').onclick = function(){ el.remove(); };

  window.openMailDetail = function(idx) {
    var m = mails[idx];
    var detail = document.createElement('div');
    detail.style.cssText = 'position:absolute;inset:0;background:#fff;display:flex;flex-direction:column;z-index:1';
    detail.innerHTML = '<div style="background:#c0392b;padding:0.75rem 1rem;display:flex;align-items:center;gap:0.75rem">'
      + '<div onclick="this.closest(\'[style*=absolute]\').remove()" style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:1.1rem;color:#fff">←</div>'
      + '<div style="font-size:0.9rem;font-weight:800;color:#fff;flex:1">মেইল বিস্তারিত</div></div>'
      + '<div style="padding:1.5rem;flex:1"><div style="font-size:0.95rem;font-weight:800;color:#333;margin-bottom:0.5rem">'+m.title+'</div>'
      + '<div style="font-size:0.65rem;color:#aaa;margin-bottom:1rem">'+m.time+'</div>'
      + '<div style="font-size:0.8rem;color:#555;line-height:1.6">'+m.body+'</div></div>';
    detail.querySelector('[onclick]').onclick = function(){ detail.remove(); };
    el.style.position = 'relative';
    el.appendChild(detail);
  };
}

/* ── সাপোর্ট পেজ ── */
function openSupport(channel) {
  var existing = document.getElementById('vx-support-overlay');
  if (existing) { existing.remove(); return; }

  var el = document.createElement('div');
  el.id = 'vx-support-overlay';
  el.style.cssText = 'position:fixed;inset:0;z-index:29000;background:rgba(0,0,0,0.6);display:flex;align-items:flex-end;max-width:480px;margin:0 auto';
  el.innerHTML = '<div style="background:#fff;border-radius:20px 20px 0 0;padding:1.5rem;width:100%;max-height:70vh;overflow-y:auto">'
    + '<div style="width:40px;height:4px;background:#ddd;border-radius:2px;margin:0 auto 1.2rem"></div>'
    + '<div style="font-size:1rem;font-weight:800;color:#333;margin-bottom:1.2rem;text-align:center">🎧 সাপোর্ট যোগাযোগ</div>'
    + '<a href="https://t.me/CS_VIP666" target="_blank" style="display:flex;align-items:center;gap:1rem;padding:1rem;background:#e8f4ff;border-radius:12px;margin-bottom:0.75rem;text-decoration:none;cursor:pointer">'
    + '<div style="width:48px;height:48px;background:#0088cc;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.4rem;flex-shrink:0">✈️</div>'
    + '<div><div style="font-size:0.85rem;font-weight:800;color:#333">টেলিগ্রাম সাপোর্ট</div><div style="font-size:0.7rem;color:#0088cc">@CS_VIP666 — ২৪/৭ অনলাইন</div></div></a>'
    + '<a href="https://wa.me/8801800000000" target="_blank" style="display:flex;align-items:center;gap:1rem;padding:1rem;background:#e8fff0;border-radius:12px;margin-bottom:0.75rem;text-decoration:none;cursor:pointer">'
    + '<div style="width:48px;height:48px;background:#25D366;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.4rem;flex-shrink:0">📱</div>'
    + '<div><div style="font-size:0.85rem;font-weight:800;color:#333">WhatsApp সাপোর্ট</div><div style="font-size:0.7rem;color:#25D366">+880 1800-000000</div></div></a>'
    + '<div style="margin-top:0.5rem;padding-top:0.75rem;border-top:1px solid #eee;display:flex;justify-content:center">'
    + '<div onclick="document.getElementById(\'vx-support-overlay\').remove()" style="background:#c0392b;color:#fff;border-radius:12px;padding:0.7rem 2.5rem;font-size:0.82rem;font-weight:800;cursor:pointer">বন্ধ করুন</div>'
    + '</div></div>';
  el.onclick = function(e){ if(e.target===el) el.remove(); };
  document.body.appendChild(el);
}

/* ── মিশন পেজ ── */
function openMissions() {
  showToast('🎯 মিশন শীঘ্রই আসছে!', 'info');
}

/* ── অ্যাকাউন্ট রেকর্ড ── */
function openAccountRecord() {
  openMemberRecords('account');
}

/* ── লাভ ও লস ── */
function openProfitLoss() {
  openMemberRecords('pnl');
}

/* ── সদস্য পেজ মেনু আইটেম অন্যান্য onclick ── */
(function patchMemberMenu() {
  // লাভ এবং লস, মিশন, অ্যাকাউন্ট রেকর্ড, বাজি রেকর্ড, ম্যানুয়াল রিবেট
  var menuMap = {
    'লাভ এবং লস': 'openProfitLoss()',
    'মিশন': 'openMissions()',
    'অ্যাকাউন্ট রেকর্ড': 'openAccountRecord()',
    'বাজি রেকর্ড': 'openMemberRecords(\'bet\')',
    'ম্যানুয়াল রিবেট': 'openMemberRecords(\'rebate\')',
  };
  // ডাইনামিক্যালি পেজ লোড হলে পরে সেট করব
  window._memberMenuMap = menuMap;
})();
