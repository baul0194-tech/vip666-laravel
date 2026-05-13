<div id="gameModal" style="display:none;position:fixed;inset:0;z-index:15000;
     background:#0d0d1a;flex-direction:column;max-width:480px;margin:0 auto">

  {{-- গেম হেডার --}}
  <div style="background:linear-gradient(135deg,#8B0000,#c0392b);padding:0.7rem 1rem;
              display:flex;align-items:center;gap:0.75rem;flex-shrink:0;
              box-shadow:0 2px 10px rgba(0,0,0,0.5)">
    <button onclick="closeGameModal()"
            style="width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,0.15);
                   border:none;color:#fff;font-size:1.1rem;cursor:pointer">←</button>
    <div style="flex:1">
      <div id="gmTitle" style="font-size:0.95rem;font-weight:800;color:#FFD700"></div>
      <div id="gmBadge" style="font-size:0.62rem;color:rgba(255,255,255,0.7)"></div>
    </div>
    <div style="text-align:right">
      <div style="font-size:0.6rem;color:rgba(255,255,255,0.6)">ব্যালেন্স</div>
      <div id="gmBalance" style="font-size:0.85rem;font-weight:700;color:#FFD700">৳0.00</div>
    </div>
  </div>

  {{-- গেম বডি --}}
  <div id="gmBody" style="flex:1;overflow:hidden;position:relative"></div>

  {{-- গেম কন্ট্রোল বার --}}
  <div style="background:linear-gradient(0deg,#0d0000,#1a0000);border-top:1px solid rgba(255,215,0,0.15);
              padding:0.7rem 0.8rem;flex-shrink:0">

    {{-- বেট কন্ট্রোল --}}
    <div style="display:flex;align-items:center;gap:0.4rem;margin-bottom:0.55rem">
      <span style="font-size:0.65rem;color:rgba(255,255,255,0.6);white-space:nowrap">বেট ৳</span>
      <button onclick="changeBet(-1)"
              style="width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,0.1);
                     border:1px solid rgba(255,255,255,0.2);color:#fff;font-size:1rem;cursor:pointer">−</button>
      <div id="gmBetDisplay"
           style="flex:1;text-align:center;background:rgba(0,0,0,0.4);border-radius:8px;
                  padding:0.3rem;font-size:0.85rem;font-weight:700;color:#FFD700;
                  border:1px solid rgba(255,215,0,0.2)">10</div>
      <button onclick="changeBet(1)"
              style="width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,0.1);
                     border:1px solid rgba(255,255,255,0.2);color:#fff;font-size:1rem;cursor:pointer">+</button>
      <div style="display:flex;gap:0.25rem">
        @foreach([10,50,100,500] as $amt)
        <button onclick="setBet({{ $amt }})"
                style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);
                       color:rgba(255,255,255,0.8);padding:0.25rem 0.4rem;border-radius:6px;
                       font-size:0.6rem;cursor:pointer">{{ $amt }}</button>
        @endforeach
      </div>
    </div>

    {{-- বাটন রো --}}
    <div style="display:flex;gap:0.5rem">
      <button id="gmAutoBtn" onclick="toggleAuto()"
              style="flex:1;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);
                     color:#fff;padding:0.6rem;border-radius:10px;font-size:0.72rem;font-weight:700;cursor:pointer">
        ⏯ অটো
      </button>
      <button id="gmSpinBtn" onclick="doSpin()"
              style="flex:2;background:linear-gradient(135deg,#C9A84C,#FFD700);border:none;
                     color:#8B0000;padding:0.6rem;border-radius:10px;font-size:0.85rem;
                     font-weight:800;cursor:pointer;box-shadow:0 4px 15px rgba(255,215,0,0.4)">
        🎰 খেলুন
      </button>
      <button id="gmDoubleBtn" onclick="doDouble()"
              style="flex:1;background:rgba(139,0,0,0.6);border:1px solid rgba(255,0,0,0.3);
                     color:#ff6666;padding:0.6rem;border-radius:10px;font-size:0.72rem;
                     font-weight:700;cursor:pointer">
        ×2 ডাবল
      </button>
    </div>
  </div>
</div>

@push('scripts')
<script>
// গেম মডাল কন্ট্রোল
var gmState = { gameId:'', gameName:'', gameType:'', bet:10, spinning:false, autoOn:false, autoTimer:null, roundCount:0 };

function openGameModal(id, name, badge, type) {
  if (!window.IS_AUTH) { openAuthModal('login'); return; }
  gmState.gameId=id; gmState.gameName=name; gmState.gameType=type;
  gmState.spinning=false; gmState.roundCount=0;
  document.getElementById('gmTitle').textContent = name;
  document.getElementById('gmBadge').textContent = badge;
  updateGmBalance();
  renderGameScreen(id, type);
  var btn = document.getElementById('gmSpinBtn');
  if (type==='fish')    btn.textContent='🐟 মাছ ধরুন';
  else if (id==='aviator'||id==='flyx') btn.textContent='✈️ উড়ুন!';
  else if (type==='slot') btn.textContent='🎰 স্পিন!';
  else btn.textContent='🎮 খেলুন';
  document.getElementById('gameModal').style.display='flex';
}

function closeGameModal() {
  stopAuto();
  document.getElementById('gameModal').style.display='none';
}

function updateGmBalance() {
  var el = document.getElementById('gmBalance');
  if (el && window.currentUser) el.textContent = '৳' + Number(window.currentUser.balance).toFixed(2);
}

function updateHeaderBalance() {
  var el = document.getElementById('headerBalance');
  if (el && window.currentUser) el.textContent = '🪙 ৳' + Number(window.currentUser.balance).toFixed(2);
}

function changeBet(dir) {
  var steps=[1,2,5,10,20,50,100,200,500,1000,2000,5000,10000];
  var i=steps.indexOf(gmState.bet);
  if(i===-1) i=2;
  i=Math.max(0,Math.min(steps.length-1,i+dir));
  gmState.bet=steps[i];
  document.getElementById('gmBetDisplay').textContent=gmState.bet;
}
function setBet(v) {
  gmState.bet=v;
  document.getElementById('gmBetDisplay').textContent=v;
}

function toggleAuto() {
  if(gmState.autoOn) stopAuto();
  else startAuto();
}
function startAuto() {
  gmState.autoOn=true;
  document.getElementById('gmAutoBtn').style.background='rgba(255,0,0,0.4)';
  document.getElementById('gmAutoBtn').textContent='⏹ বন্ধ';
  gmState.autoTimer=setInterval(function(){
    if(!gmState.spinning) doSpin();
  },1800);
}
function stopAuto() {
  gmState.autoOn=false;
  clearInterval(gmState.autoTimer);
  var b=document.getElementById('gmAutoBtn');
  if(b){b.style.background='rgba(255,255,255,0.08)';b.textContent='⏯ অটো';}
}

function doDouble() {
  gmState.bet = Math.min(gmState.bet*2, 10000);
  document.getElementById('gmBetDisplay').textContent = gmState.bet;
  if(!gmState.spinning) doSpin();
}

async function doSpin() {
  if(gmState.spinning) return;
  if(!window.IS_AUTH) { openAuthModal('login'); return; }
  if(window.currentUser && window.currentUser.balance < gmState.bet) {
    showToast('ব্যালেন্স কম!','error'); stopAuto(); return;
  }
  if(gmState.gameType==='fish') { showToast('🐟 মাছে ট্যাপ করুন!','info'); return; }
  var specialGames = ['andar-bahar','teen-patti','baccarat','blackjack','sic-bo','7up7down','jhandi-munda','boxing-king2','roulette'];
  if(specialGames.indexOf(gmState.gameId)!==-1) { showToast('উপরের বাটন থেকে বেট করুন!','info'); return; }

  gmState.spinning=true;
  var btn=document.getElementById('gmSpinBtn');
  btn.textContent='⏳ চলছে…'; btn.disabled=true;

  // স্লট রিল স্পিন এফেক্ট
  if(document.getElementById('sr0_0') && window.spinSlotReels) {
    spinSlotReels(false, null);
  }
  // অ্যাভিয়েটর
  if(gmState.gameId==='aviator'||gmState.gameId==='flyx') {
    runAviator(); return;
  }

  try {
    var r = await fetch('/game/'+gmState.gameId+'/spin', {
      method:'POST',
      headers:{'Content-Type':'application/json','X-CSRF-TOKEN':window.CSRF},
      body: JSON.stringify({bet: gmState.bet})
    });
    var d = await r.json();
    if(d.success) {
      if(window.currentUser) window.currentUser.balance = parseFloat(d.balance.replace(/,/g,''));
      updateGmBalance(); updateHeaderBalance();
      if(d.win) { spawnCoins(); if(window.spinSlotReels) spinSlotReels(true,null); }
      var disp=document.getElementById('gmResultDisplay');
      if(disp) disp.innerHTML = d.win
        ? '<span style="color:#00ff88;font-weight:800">'+d.message+'</span>'
        : '<span style="color:#ff4444">'+d.message+'</span>';
    } else {
      showToast(d.message,'error'); stopAuto();
    }
  } catch(e) { showToast('সংযোগ সমস্যা!','error'); }

  gmState.spinning=false;
  btn.textContent = gmState.gameType==='slot'?'🎰 স্পিন!':'🎮 খেলুন';
  btn.disabled=false;
  gmState.roundCount++;
}

function runAviator() {
  var mult=1.0, crashAt=1.1+Math.random()*8;
  var multEl=document.getElementById('aviatorMult');
  var btn=document.getElementById('gmSpinBtn');
  var iv=setInterval(async function(){
    mult+=0.08+Math.random()*0.05;
    if(multEl){multEl.textContent=mult.toFixed(2)+'x';multEl.style.color=mult>3?'#ff4444':mult>2?'#ffaa00':'#00ff88';}
    if(mult>=crashAt) {
      clearInterval(iv);
      if(multEl){multEl.textContent='💥 CRASHED!';multEl.style.color='#ff4444';}
      try {
        var r=await fetch('/game/'+gmState.gameId+'/spin',{
          method:'POST',headers:{'Content-Type':'application/json','X-CSRF-TOKEN':window.CSRF},
          body:JSON.stringify({bet:gmState.bet})
        });
        var d=await r.json();
        if(d.success && window.currentUser) {
          window.currentUser.balance=parseFloat(d.balance.replace(/,/g,''));
          updateGmBalance();updateHeaderBalance();
          if(d.win) spawnCoins();
        }
      } catch(e){}
      gmState.spinning=false;
      btn.textContent='✈️ উড়ুন!';btn.disabled=false;
    }
  },100);
}
</script>
@endpush
