@extends('layouts.app')
@section('title','উত্তোলন')

@section('content')
<div style="min-height:80vh;background:#f5f5f5">

  {{-- হেডার --}}
  <div style="background:linear-gradient(135deg,#c0392b,#8B0000);padding:0.85rem 1rem;
       display:flex;align-items:center;gap:0.75rem">
    <a href="{{ route('member.index') }}"
       style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.2);
              display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.1rem;text-decoration:none">←</a>
    <div style="font-size:1rem;font-weight:800;color:#fff">📤 উত্তোলন</div>
    <div style="margin-left:auto;font-size:0.78rem;color:rgba(255,255,255,0.9)">
      ব্যালেন্স: <strong>৳{{ number_format(auth()->user()->balance, 2) }}</strong>
    </div>
  </div>

  {{-- ৩-ধাপ progress bar --}}
  <div style="background:#fff;padding:0.85rem 1rem;border-bottom:1px solid #eee">
    <div style="display:flex;align-items:center;gap:0;justify-content:center">
      @foreach([['1','OTP যাচাই'],['2','PIN যাচাই'],['3','নিশ্চিত করুন']] as $i => [$num,$label])
      <div style="display:flex;flex-direction:column;align-items:center;gap:0.2rem">
        <div id="step-circle-{{ $num }}"
             style="width:32px;height:32px;border-radius:50%;border:2px solid #ddd;
                    display:flex;align-items:center;justify-content:center;
                    font-size:0.75rem;font-weight:800;color:#aaa;background:#f5f5f5;
                    transition:all 0.3s">{{ $num }}</div>
        <div style="font-size:0.55rem;color:#aaa;white-space:nowrap">{{ $label }}</div>
      </div>
      @if($i < 2)
      <div id="step-line-{{ $num }}"
           style="flex:1;height:2px;background:#eee;margin:0 4px;margin-bottom:1rem;transition:all 0.3s;max-width:60px"></div>
      @endif
      @endforeach
    </div>
  </div>

  <div style="padding:1rem">

    {{-- ══ ধাপ ০: PIN সেটআপ (প্রথমবার) ══ --}}
    <div id="panel-pin-setup" style="display:none;background:#fff;border-radius:14px;
         padding:1.2rem;margin-bottom:1rem;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
      <div style="font-size:0.9rem;font-weight:800;color:#333;margin-bottom:0.3rem">🔐 লেনদেন PIN সেটআপ</div>
      <div style="font-size:0.72rem;color:#888;margin-bottom:1rem">প্রথমবার উত্তোলনের আগে ৪-সংখ্যার PIN সেট করুন।</div>
      <input id="pin-setup-input" type="password" maxlength="4" placeholder="৪ সংখ্যার PIN"
             style="width:100%;border:1px solid #ddd;border-radius:8px;padding:0.75rem;font-size:1.2rem;
                    letter-spacing:0.4em;text-align:center;outline:none;margin-bottom:0.5rem">
      <input id="pin-setup-confirm" type="password" maxlength="4" placeholder="PIN আবার দিন"
             style="width:100%;border:1px solid #ddd;border-radius:8px;padding:0.75rem;font-size:1.2rem;
                    letter-spacing:0.4em;text-align:center;outline:none;margin-bottom:0.85rem">
      <button onclick="submitPinSetup()"
              style="width:100%;background:#8B0000;color:#fff;border:none;border-radius:10px;
                     padding:0.8rem;font-size:0.85rem;font-weight:700;cursor:pointer">
        PIN সেট করুন
      </button>
    </div>

    {{-- ══ ধাপ ১: OTP ══ --}}
    <div id="panel-step-1" style="background:#fff;border-radius:14px;padding:1.2rem;
         margin-bottom:1rem;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
      <div style="font-size:0.9rem;font-weight:800;color:#333;margin-bottom:0.3rem">📱 ধাপ ১ — OTP যাচাই</div>
      <div style="font-size:0.72rem;color:#888;margin-bottom:1rem">
        আপনার ফোনে <strong>{{ auth()->user()->display_phone }}</strong> পাঠানো ৬-সংখ্যার কোড দিন।
      </div>
      <div style="display:flex;gap:0.5rem;justify-content:center;margin-bottom:1rem" id="otp-boxes">
        @for($i=0;$i<6;$i++)
        <input type="text" maxlength="1" inputmode="numeric"
               style="width:40px;height:48px;border:2px solid #ddd;border-radius:8px;text-align:center;
                      font-size:1.2rem;font-weight:800;outline:none;transition:border 0.2s"
               oninput="otpInput(this,{{ $i }})" onkeydown="otpKeydown(event,this,{{ $i }})">
        @endfor
      </div>
      <button id="btn-send-otp" onclick="sendOtp()"
              style="width:100%;background:linear-gradient(135deg,#8B0000,#c0392b);color:#fff;
                     border:none;border-radius:10px;padding:0.8rem;font-size:0.85rem;
                     font-weight:700;cursor:pointer;margin-bottom:0.5rem">
        📲 OTP পাঠান
      </button>
      <button id="btn-verify-otp" onclick="verifyOtp()" style="display:none;
              width:100%;background:#27ae60;color:#fff;border:none;border-radius:10px;
              padding:0.8rem;font-size:0.85rem;font-weight:700;cursor:pointer">
        ✅ OTP যাচাই করুন
      </button>
      <div style="text-align:center;margin-top:0.6rem">
        <span id="otp-timer" style="font-size:0.7rem;color:#aaa"></span>
        <span id="otp-resend" onclick="sendOtp()" style="display:none;font-size:0.7rem;color:#c0392b;cursor:pointer;font-weight:600">
          আবার পাঠান
        </span>
      </div>
    </div>

    {{-- ══ ধাপ ২: PIN ══ --}}
    <div id="panel-step-2" style="display:none;background:#fff;border-radius:14px;
         padding:1.2rem;margin-bottom:1rem;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
      <div style="font-size:0.9rem;font-weight:800;color:#333;margin-bottom:0.3rem">🔐 ধাপ ২ — লেনদেন PIN</div>
      <div style="font-size:0.72rem;color:#888;margin-bottom:1rem">আপনার ৪-সংখ্যার লেনদেন PIN দিন।</div>
      <div style="display:flex;gap:0.5rem;justify-content:center;margin-bottom:1rem" id="pin-boxes">
        @for($i=0;$i<4;$i++)
        <input type="password" maxlength="1" inputmode="numeric"
               style="width:52px;height:60px;border:2px solid #ddd;border-radius:10px;text-align:center;
                      font-size:1.5rem;font-weight:800;outline:none"
               oninput="pinInput(this,{{ $i }})" onkeydown="pinKeydown(event,this,{{ $i }})">
        @endfor
      </div>
      <button onclick="verifyPin()"
              style="width:100%;background:linear-gradient(135deg,#8B0000,#c0392b);color:#fff;
                     border:none;border-radius:10px;padding:0.8rem;font-size:0.85rem;
                     font-weight:700;cursor:pointer">
        ✅ PIN যাচাই করুন
      </button>
    </div>

    {{-- ══ ধাপ ৩: উত্তোলন ফর্ম ══ --}}
    <div id="panel-step-3" style="display:none">

      {{-- পেমেন্ট পদ্ধতি --}}
      <div style="background:#fff;border-radius:14px;padding:1rem;margin-bottom:0.8rem;
           box-shadow:0 2px 8px rgba(0,0,0,0.08)">
        <div style="font-size:0.78rem;font-weight:700;color:#333;margin-bottom:0.6rem">পেমেন্ট পদ্ধতি</div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.5rem">
          @foreach(['bkash'=>['#E2136E','বিকাশ'],'nagad'=>['#F7941D','নগদ'],'rocket'=>['#8B2FC9','রকেট'],'upay'=>['#00AEEF','উপায়']] as $key=>[$color,$name])
          <div onclick="selectWMethod('{{ $key }}')" id="wmethod-{{ $key }}"
               style="background:#f9f9f9;border:2px solid #eee;border-radius:10px;
                      padding:0.75rem;text-align:center;cursor:pointer;transition:all 0.2s">
            <div style="font-size:0.85rem;font-weight:700;color:{{ $color }}">{{ $name }}</div>
          </div>
          @endforeach
        </div>
      </div>

      {{-- পরিমাণ --}}
      <div style="background:#fff;border-radius:14px;padding:1rem;margin-bottom:0.8rem;
           box-shadow:0 2px 8px rgba(0,0,0,0.08)">
        <label style="font-size:0.72rem;color:#666;display:block;margin-bottom:0.4rem">💰 পরিমাণ (ন্যূনতম ৳২০০)</label>
        <input id="wAmount" type="number" min="200" placeholder="পরিমাণ"
               style="width:100%;border:1px solid #ddd;border-radius:8px;padding:0.75rem;font-size:0.95rem;outline:none">
        <div style="display:flex;gap:0.4rem;margin-top:0.5rem">
          @foreach([500,1000,2000,5000] as $a)
          <button onclick="document.getElementById('wAmount').value={{ $a }}"
                  style="flex:1;background:#f5f5f5;border:none;border-radius:6px;
                         padding:0.4rem;font-size:0.65rem;font-weight:600;cursor:pointer">৳{{ $a }}</button>
          @endforeach
        </div>
      </div>

      {{-- অ্যাকাউন্ট নম্বর --}}
      <div style="background:#fff;border-radius:14px;padding:1rem;margin-bottom:1rem;
           box-shadow:0 2px 8px rgba(0,0,0,0.08)">
        <label style="font-size:0.72rem;color:#666;display:block;margin-bottom:0.4rem">📱 প্রাপক নম্বর</label>
        <input id="wAccount" type="tel" placeholder="01XXXXXXXXX"
               style="width:100%;border:1px solid #ddd;border-radius:8px;padding:0.75rem;font-size:0.95rem;outline:none">
      </div>

      <button onclick="submitWithdraw()"
              style="width:100%;background:linear-gradient(135deg,#c0392b,#8B0000);border:none;
                     color:#fff;padding:0.9rem;border-radius:12px;font-size:0.9rem;
                     font-weight:800;cursor:pointer;box-shadow:0 4px 15px rgba(139,0,0,0.4)">
        💸 উত্তোলন নিশ্চিত করুন
      </button>
    </div>

  </div>
</div>
@endsection

@push('scripts')
<script>
var currentStep   = 0;
var selWMethod    = '';
var otpTimerInv   = null;

// ── OTP পাঠাও ──
async function sendOtp() {
  document.getElementById('btn-send-otp').disabled = true;
  try {
    var r = await fetch('{{ route("withdrawal.verify.start") }}', {
      headers:{'X-CSRF-TOKEN':window.CSRF,'Accept':'application/json'}
    });
    var d = await r.json();
    if (d.success) {
      document.getElementById('btn-send-otp').style.display    = 'none';
      document.getElementById('btn-verify-otp').style.display  = '';
      if (d.dev_otp) showToast('DEV OTP: ' + d.dev_otp, 'info');
      startOtpTimer(300);
    } else {
      showToast(d.message, 'error');
      document.getElementById('btn-send-otp').disabled = false;
    }
  } catch(e) {
    showToast('সংযোগ সমস্যা!', 'error');
    document.getElementById('btn-send-otp').disabled = false;
  }
}

// ── OTP timer ──
function startOtpTimer(seconds) {
  clearInterval(otpTimerInv);
  var timerEl  = document.getElementById('otp-timer');
  var resendEl = document.getElementById('otp-resend');
  resendEl.style.display = 'none';
  otpTimerInv = setInterval(function(){
    if(seconds <= 0) {
      clearInterval(otpTimerInv);
      timerEl.textContent  = '';
      resendEl.style.display = '';
      return;
    }
    var m = Math.floor(seconds/60), s = seconds%60;
    timerEl.textContent = m+':'+(s<10?'0':'')+s+' পরে resend';
    seconds--;
  }, 1000);
}

// ── OTP input navigation ──
function otpInput(el, idx) {
  el.value = el.value.replace(/\D/g,'').slice(-1);
  if(el.value && idx < 5) {
    document.querySelectorAll('#otp-boxes input')[idx+1].focus();
  }
}
function otpKeydown(e, el, idx) {
  if(e.key==='Backspace' && !el.value && idx > 0) {
    document.querySelectorAll('#otp-boxes input')[idx-1].focus();
  }
}

// ── OTP যাচাই ──
async function verifyOtp() {
  var inputs = document.querySelectorAll('#otp-boxes input');
  var otp    = Array.from(inputs).map(i=>i.value).join('');
  if(otp.length !== 6) { showToast('৬ সংখ্যার OTP দিন', 'error'); return; }

  try {
    var r = await fetch('{{ route("withdrawal.verify.step1") }}', {
      method:'POST',
      headers:{'Content-Type':'application/json','X-CSRF-TOKEN':window.CSRF},
      body: JSON.stringify({otp})
    });
    var d = await r.json();
    if(d.success) {
      showToast(d.message, 'success');
      goToStep(2);
    } else {
      showToast(d.message, 'error');
    }
  } catch(e) { showToast('সংযোগ সমস্যা!', 'error'); }
}

// ── PIN input navigation ──
function pinInput(el, idx) {
  el.value = el.value.replace(/\D/g,'').slice(-1);
  if(el.value && idx < 3) document.querySelectorAll('#pin-boxes input')[idx+1].focus();
}
function pinKeydown(e, el, idx) {
  if(e.key==='Backspace' && !el.value && idx > 0) document.querySelectorAll('#pin-boxes input')[idx-1].focus();
}

// ── PIN যাচাই ──
async function verifyPin() {
  var inputs = document.querySelectorAll('#pin-boxes input');
  var pin    = Array.from(inputs).map(i=>i.value).join('');
  if(pin.length !== 4) { showToast('৪ সংখ্যার PIN দিন', 'error'); return; }

  try {
    var r = await fetch('{{ route("withdrawal.verify.step2") }}', {
      method:'POST',
      headers:{'Content-Type':'application/json','X-CSRF-TOKEN':window.CSRF},
      body: JSON.stringify({pin})
    });
    var d = await r.json();
    if(d.success) {
      showToast(d.message, 'success');
      goToStep(3);
    } else if(d.needs_setup) {
      document.getElementById('panel-step-2').style.display = 'none';
      document.getElementById('panel-pin-setup').style.display = '';
      showToast('প্রথমে PIN সেট করুন', 'info');
    } else {
      showToast(d.message, 'error');
    }
  } catch(e) { showToast('সংযোগ সমস্যা!', 'error'); }
}

// ── PIN সেটআপ ──
async function submitPinSetup() {
  var pin  = document.getElementById('pin-setup-input').value;
  var pin2 = document.getElementById('pin-setup-confirm').value;
  if(pin !== pin2) { showToast('PIN মিলছে না!', 'error'); return; }
  if(pin.length !== 4) { showToast('৪ সংখ্যার PIN দিন', 'error'); return; }

  try {
    var r = await fetch('{{ route("withdrawal.pin.setup") }}', {
      method:'POST',
      headers:{'Content-Type':'application/json','X-CSRF-TOKEN':window.CSRF},
      body: JSON.stringify({pin, pin_confirmation: pin2})
    });
    var d = await r.json();
    showToast(d.message, d.success ? 'success' : 'error');
    if(d.success) {
      document.getElementById('panel-pin-setup').style.display = 'none';
      document.getElementById('panel-step-2').style.display    = '';
    }
  } catch(e) { showToast('সংযোগ সমস্যা!', 'error'); }
}

// ── Payment method select ──
function selectWMethod(m) {
  selWMethod = m;
  document.querySelectorAll('[id^="wmethod-"]').forEach(function(el){
    el.style.border='2px solid #eee'; el.style.background='#f9f9f9';
  });
  var el = document.getElementById('wmethod-'+m);
  if(el){ el.style.border='2px solid #c0392b'; el.style.background='#fff5f5'; }
}

// ── Final উত্তোলন submit ──
async function submitWithdraw() {
  if(!selWMethod){ showToast('পেমেন্ট পদ্ধতি বেছে নিন!', 'error'); return; }
  var amount  = document.getElementById('wAmount').value;
  var account = document.getElementById('wAccount').value.trim();
  if(!amount||amount<200){ showToast('ন্যূনতম ৳২০০ উত্তোলন করুন!', 'error'); return; }
  if(!account){ showToast('অ্যাকাউন্ট নম্বর দিন!', 'error'); return; }

  try {
    var r = await fetch('{{ route("withdrawal.confirm") }}', {
      method:'POST',
      headers:{'Content-Type':'application/json','X-CSRF-TOKEN':window.CSRF},
      body: JSON.stringify({amount, method: selWMethod, account})
    });
    var d = await r.json();
    if(d.success) {
      showToast(d.message, 'success');
      if(window.currentUser) window.currentUser.balance = parseFloat((d.balance||'0').replace(/,/g,''));
      updateHeaderBalance();
      setTimeout(()=>location.href='{{ route("member.index") }}', 1500);
    } else if(d.requires_step) {
      showToast(d.message, 'error');
      goToStep(d.requires_step);
    } else {
      showToast(d.message, 'error');
    }
  } catch(e) { showToast('সংযোগ সমস্যা!', 'error'); }
}

// ── Step navigation ──
function goToStep(step) {
  currentStep = step;
  document.getElementById('panel-step-1').style.display = step === 1 ? '' : 'none';
  document.getElementById('panel-step-2').style.display = step === 2 ? '' : 'none';
  document.getElementById('panel-step-3').style.display = step === 3 ? '' : 'none';

  // Progress bar আপডেট
  for(var i=1; i<=3; i++) {
    var circle = document.getElementById('step-circle-'+i);
    if(!circle) continue;
    if(i < step) {
      circle.style.background = '#27ae60'; circle.style.borderColor = '#27ae60'; circle.style.color = '#fff';
      circle.textContent = '✓';
    } else if(i === step) {
      circle.style.background = '#c0392b'; circle.style.borderColor = '#c0392b'; circle.style.color = '#fff';
      circle.textContent = i;
    } else {
      circle.style.background = '#f5f5f5'; circle.style.borderColor = '#ddd'; circle.style.color = '#aaa';
      circle.textContent = i;
    }
    if(i < 3) {
      var line = document.getElementById('step-line-'+i);
      if(line) line.style.background = i < step ? '#27ae60' : '#eee';
    }
  }
}

// পেজ লোডে ধাপ ১ দেখাও
document.addEventListener('DOMContentLoaded', function(){ goToStep(1); });
</script>
@endpush
