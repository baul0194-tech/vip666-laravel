<div id="authModal" style="display:none;position:fixed;inset:0;z-index:20000;
     background:rgba(0,0,0,0.8);align-items:flex-end;max-width:480px;margin:0 auto">
  <div style="background:linear-gradient(180deg,#1a0000,#2d0000);border-radius:20px 20px 0 0;
              padding:1.5rem;width:100%;max-height:90vh;overflow-y:auto">

    {{-- হেডার --}}
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.2rem">
      <div style="font-size:1.1rem;font-weight:900;color:#FFD700" id="authModalTitle">লগইন</div>
      <div onclick="closeAuthModal()"
           style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.1);
                  display:flex;align-items:center;justify-content:center;cursor:pointer;
                  color:#fff;font-size:1.1rem">✕</div>
    </div>

    {{-- ট্যাব --}}
    <div style="display:flex;background:rgba(0,0,0,0.3);border-radius:10px;
                padding:3px;margin-bottom:1.2rem">
      <div id="tabLogin" onclick="switchAuthTab('login')"
           style="flex:1;text-align:center;padding:0.5rem;border-radius:8px;cursor:pointer;
                  font-size:0.8rem;font-weight:700;background:rgba(139,0,0,0.8);color:#FFD700">
        লগইন
      </div>
      <div id="tabRegister" onclick="switchAuthTab('register')"
           style="flex:1;text-align:center;padding:0.5rem;border-radius:8px;cursor:pointer;
                  font-size:0.8rem;font-weight:600;color:rgba(255,255,255,0.6)">
        রেজিস্টার
      </div>
    </div>

    {{-- লগইন ফর্ম --}}
    <div id="formLogin">
      <div style="margin-bottom:0.85rem">
        <label style="font-size:0.72rem;color:rgba(255,255,255,0.7);display:block;margin-bottom:0.3rem">📱 ফোন নম্বর</label>
        <input id="loginPhone" type="tel" placeholder="01XXXXXXXXX"
               style="width:100%;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);
                      border-radius:10px;padding:0.7rem 1rem;color:#fff;font-size:0.85rem;outline:none">
      </div>
      <div style="margin-bottom:1.2rem">
        <label style="font-size:0.72rem;color:rgba(255,255,255,0.7);display:block;margin-bottom:0.3rem">🔒 পাসওয়ার্ড</label>
        <input id="loginPass" type="password" placeholder="পাসওয়ার্ড দিন"
               style="width:100%;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);
                      border-radius:10px;padding:0.7rem 1rem;color:#fff;font-size:0.85rem;outline:none">
      </div>
      <button onclick="doLogin()"
              style="width:100%;background:linear-gradient(135deg,#C9A84C,#FFD700);border:none;
                     color:#8B0000;padding:0.85rem;border-radius:12px;font-size:0.9rem;
                     font-weight:800;cursor:pointer">
        লগইন করুন
      </button>
    </div>

    {{-- রেজিস্টার ফর্ম --}}
    <div id="formRegister" style="display:none">
      <div style="margin-bottom:0.85rem">
        <label style="font-size:0.72rem;color:rgba(255,255,255,0.7);display:block;margin-bottom:0.3rem">📱 ফোন নম্বর</label>
        <input id="regPhone" type="tel" placeholder="01XXXXXXXXX"
               style="width:100%;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);
                      border-radius:10px;padding:0.7rem 1rem;color:#fff;font-size:0.85rem;outline:none">
      </div>
      <div style="margin-bottom:0.85rem">
        <label style="font-size:0.72rem;color:rgba(255,255,255,0.7);display:block;margin-bottom:0.3rem">🔒 পাসওয়ার্ড</label>
        <input id="regPass" type="password" placeholder="কমপক্ষে ৬ অক্ষর"
               style="width:100%;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);
                      border-radius:10px;padding:0.7rem 1rem;color:#fff;font-size:0.85rem;outline:none">
      </div>
      <div style="margin-bottom:0.85rem">
        <label style="font-size:0.72rem;color:rgba(255,255,255,0.7);display:block;margin-bottom:0.3rem">🔒 পাসওয়ার্ড নিশ্চিত করুন</label>
        <input id="regPassConfirm" type="password" placeholder="আবার পাসওয়ার্ড দিন"
               style="width:100%;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);
                      border-radius:10px;padding:0.7rem 1rem;color:#fff;font-size:0.85rem;outline:none">
      </div>
      <div style="margin-bottom:1.2rem">
        <label style="font-size:0.72rem;color:rgba(255,255,255,0.7);display:block;margin-bottom:0.3rem">🔗 রেফারেল কোড (ঐচ্ছিক)</label>
        <input id="regRef" type="text" placeholder="রেফারেল কোড"
               style="width:100%;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);
                      border-radius:10px;padding:0.7rem 1rem;color:#fff;font-size:0.85rem;outline:none">
      </div>
      <button onclick="doRegister()"
              style="width:100%;background:linear-gradient(135deg,#C9A84C,#FFD700);border:none;
                     color:#8B0000;padding:0.85rem;border-radius:12px;font-size:0.9rem;
                     font-weight:800;cursor:pointer">
        রেজিস্টার করুন
      </button>
    </div>

  </div>
</div>

@push('scripts')
<script>
function openAuthModal(tab) {
  document.getElementById('authModal').style.display = 'flex';
  switchAuthTab(tab || 'login');
}
function closeAuthModal() {
  document.getElementById('authModal').style.display = 'none';
}
function switchAuthTab(tab) {
  var isLogin = tab === 'login';
  document.getElementById('formLogin').style.display    = isLogin ? '' : 'none';
  document.getElementById('formRegister').style.display = isLogin ? 'none' : '';
  document.getElementById('tabLogin').style.background     = isLogin ? 'rgba(139,0,0,0.8)' : 'transparent';
  document.getElementById('tabLogin').style.color          = isLogin ? '#FFD700' : 'rgba(255,255,255,0.6)';
  document.getElementById('tabRegister').style.background  = isLogin ? 'transparent' : 'rgba(139,0,0,0.8)';
  document.getElementById('tabRegister').style.color       = isLogin ? 'rgba(255,255,255,0.6)' : '#FFD700';
}

async function doLogin() {
  var phone = document.getElementById('loginPhone').value.trim();
  var pass  = document.getElementById('loginPass').value;
  if (!phone || !pass) { showToast('ফোন ও পাসওয়ার্ড দিন!','error'); return; }
  try {
    var r = await fetch('/login', {
      method:'POST', headers:{'Content-Type':'application/json','X-CSRF-TOKEN':window.CSRF},
      body: JSON.stringify({phone, password: pass})
    });
    var d = await r.json();
    if (d.success) { showToast('✅ লগইন সফল!','success'); setTimeout(()=>location.reload(),800); }
    else           { showToast(d.message,'error'); }
  } catch(e) { showToast('সংযোগ সমস্যা!','error'); }
}

async function doRegister() {
  var phone = document.getElementById('regPhone').value.trim();
  var pass  = document.getElementById('regPass').value;
  var pass2 = document.getElementById('regPassConfirm').value;
  var ref   = document.getElementById('regRef').value.trim();
  if (!phone || !pass) { showToast('ফোন ও পাসওয়ার্ড দিন!','error'); return; }
  if (pass !== pass2)  { showToast('পাসওয়ার্ড মিলছে না!','error'); return; }
  try {
    var r = await fetch('/register', {
      method:'POST', headers:{'Content-Type':'application/json','X-CSRF-TOKEN':window.CSRF},
      body: JSON.stringify({phone, password: pass, password_confirmation: pass2, referral_code: ref})
    });
    var d = await r.json();
    if (d.success) { showToast('✅ রেজিস্ট্রেশন সফল!','success'); setTimeout(()=>location.reload(),800); }
    else           { showToast(d.message,'error'); }
  } catch(e) { showToast('সংযোগ সমস্যা!','error'); }
}
</script>
@endpush
