@extends('layouts.app')
@section('title','সদস্য')

@section('content')
<div style="padding:0 0 1rem">

  {{-- প্রোফাইল কার্ড --}}
  <div style="background:linear-gradient(135deg,#8B0000,#c0392b);padding:1.2rem 1rem 2rem">
    <div style="display:flex;align-items:center;gap:0.8rem;margin-bottom:1rem">
      <div style="width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,0.2);
                  display:flex;align-items:center;justify-content:center;font-size:1.6rem;
                  border:2px solid rgba(255,215,0,0.5)">👤</div>
      <div>
        <div style="font-size:1rem;font-weight:800;color:#fff">{{ $user->display_phone }}</div>
        <div style="font-size:0.72rem;color:rgba(255,255,255,0.8)">
          {{ $user->vip_label }} &nbsp;|&nbsp; ID: {{ $user->id }}
        </div>
      </div>
      <div style="margin-left:auto">
        <form action="{{ route('auth.logout') }}" method="POST" style="display:inline">
          @csrf
          <button style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.3);
                         color:#fff;padding:0.4rem 0.8rem;border-radius:8px;font-size:0.7rem;cursor:pointer">
            লগআউট
          </button>
        </form>
      </div>
    </div>

    {{-- ব্যালেন্স + স্ট্যাটস --}}
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.5rem">
      <div style="background:rgba(0,0,0,0.3);border-radius:10px;padding:0.6rem;text-align:center">
        <div style="font-size:0.6rem;color:rgba(255,255,255,0.6)">ব্যালেন্স</div>
        <div style="font-size:1rem;font-weight:800;color:#FFD700" id="headerBalance">৳{{ number_format($user->balance,2) }}</div>
      </div>
      <div style="background:rgba(0,0,0,0.3);border-radius:10px;padding:0.6rem;text-align:center">
        <div style="font-size:0.6rem;color:rgba(255,255,255,0.6)">মোট বেট</div>
        <div style="font-size:0.85rem;font-weight:700;color:#fff">৳{{ number_format($totalBet,0) }}</div>
      </div>
      <div style="background:rgba(0,0,0,0.3);border-radius:10px;padding:0.6rem;text-align:center">
        <div style="font-size:0.6rem;color:rgba(255,255,255,0.6)">মোট জিত</div>
        <div style="font-size:0.85rem;font-weight:700;color:#2ecc71">৳{{ number_format($totalWin,0) }}</div>
      </div>
    </div>
  </div>

  {{-- কুইক অ্যাকশন --}}
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.5rem;padding:0.75rem;
              margin-top:-0.8rem">
    @foreach([
      [route('payment.deposit'),  '📥','জমা',    '#27ae60'],
      [route('payment.withdraw'), '📤','উত্তোলন','#e74c3c'],
      [route('referral.index'),   '🔗','রেফারেল','#f39c12'],
    ] as [$url,$icon,$label,$color])
    <a href="{{ $url }}" style="background:#fff;border-radius:12px;padding:0.8rem;text-align:center;
       text-decoration:none;box-shadow:0 4px 12px rgba(0,0,0,0.1)">
      <div style="font-size:1.4rem">{{ $icon }}</div>
      <div style="font-size:0.7rem;font-weight:700;color:{{ $color }};margin-top:0.2rem">{{ $label }}</div>
    </a>
    @endforeach
  </div>

  {{-- মেনু গ্রুপ ১: রেকর্ড --}}
  <div style="margin:0 0.75rem 0.5rem">
    <div style="font-size:0.72rem;color:#999;font-weight:600;padding:0.4rem 0.2rem">রেকর্ড</div>
    <div style="background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
      @foreach([
        [route('member.records','deposit'),  '📊','জমা রেকর্ড',     'arrow'],
        [route('member.records','withdraw'), '📊','উত্তোলন রেকর্ড', 'arrow'],
        [route('member.records','bet'),      '🎲','বাজি রেকর্ড',    'arrow'],
        [route('member.records','pnl'),      '📈','লাভ এবং লস',     'arrow'],
        [route('member.records','rebate'),   '💰','রিবেট রেকর্ড',   'arrow'],
      ] as [$url,$icon,$label,$type])
      <a href="{{ $url }}" style="display:flex;align-items:center;justify-content:space-between;
         padding:0.85rem 1rem;border-bottom:1px solid #f0f0f0;text-decoration:none">
        <div style="display:flex;align-items:center;gap:0.65rem">
          <span style="font-size:1rem">{{ $icon }}</span>
          <span style="font-size:0.78rem;font-weight:600;color:#333">{{ $label }}</span>
        </div>
        <span style="color:#ccc;font-size:1rem">›</span>
      </a>
      @endforeach
    </div>
  </div>

  {{-- মেনু গ্রুপ ২: অ্যাকাউন্ট --}}
  <div style="margin:0 0.75rem 0.5rem">
    <div style="font-size:0.72rem;color:#999;font-weight:600;padding:0.4rem 0.2rem">অ্যাকাউন্ট</div>
    <div style="background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
      <a href="{{ route('member.mail') }}"
         style="display:flex;align-items:center;justify-content:space-between;
                padding:0.85rem 1rem;border-bottom:1px solid #f0f0f0;text-decoration:none">
        <div style="display:flex;align-items:center;gap:0.65rem">
          <span style="font-size:1rem">✉️</span>
          <span style="font-size:0.78rem;font-weight:600;color:#333">মেইল</span>
        </div>
        <div style="display:flex;align-items:center;gap:0.4rem">
          @if($unreadMails > 0)
            <span style="background:#e74c3c;color:#fff;border-radius:10px;padding:1px 7px;
                         font-size:0.6rem;font-weight:700">{{ $unreadMails }}</span>
          @endif
          <span style="color:#ccc;font-size:1rem">›</span>
        </div>
      </a>

      <div onclick="openChangePassword()"
           style="display:flex;align-items:center;justify-content:space-between;
                  padding:0.85rem 1rem;border-bottom:1px solid #f0f0f0;cursor:pointer">
        <div style="display:flex;align-items:center;gap:0.65rem">
          <span style="font-size:1rem">🔒</span>
          <span style="font-size:0.78rem;font-weight:600;color:#333">পাসওয়ার্ড পরিবর্তন</span>
        </div>
        <span style="color:#ccc;font-size:1rem">›</span>
      </div>

      <div onclick="openSupport()"
           style="display:flex;align-items:center;justify-content:space-between;
                  padding:0.85rem 1rem;cursor:pointer">
        <div style="display:flex;align-items:center;gap:0.65rem">
          <span style="font-size:1rem">🎧</span>
          <span style="font-size:0.78rem;font-weight:600;color:#333">কাস্টমার সার্ভিস</span>
        </div>
        <div style="width:28px;height:28px;background:#0088cc;border-radius:50%;
                    display:flex;align-items:center;justify-content:center;font-size:0.8rem;color:#fff">✈️</div>
      </div>
    </div>
  </div>

</div>

{{-- পাসওয়ার্ড মডাল --}}
<div id="passModal" style="display:none;position:fixed;inset:0;z-index:20000;
     background:rgba(0,0,0,0.7);align-items:flex-end;max-width:480px;margin:0 auto">
  <div style="background:#fff;border-radius:20px 20px 0 0;padding:1.5rem;width:100%">
    <div style="font-size:1rem;font-weight:800;color:#333;margin-bottom:1.2rem">🔒 পাসওয়ার্ড পরিবর্তন</div>
    @foreach(['old_password'=>'পুরনো পাসওয়ার্ড','new_password'=>'নতুন পাসওয়ার্ড','confirm_password'=>'নিশ্চিত করুন'] as $f=>$l)
    <div style="margin-bottom:0.8rem">
      <label style="font-size:0.72rem;color:#666;display:block;margin-bottom:0.25rem">{{ $l }}</label>
      <input type="password" id="{{ $f }}"
             style="width:100%;border:1px solid #ddd;border-radius:8px;padding:0.65rem;font-size:0.85rem;outline:none">
    </div>
    @endforeach
    <div style="display:flex;gap:0.5rem;margin-top:1rem">
      <button onclick="document.getElementById('passModal').style.display='none'"
              style="flex:1;background:#f0f0f0;border:none;border-radius:10px;padding:0.75rem;
                     font-size:0.82rem;cursor:pointer">বাতিল</button>
      <button onclick="submitChangePassword()"
              style="flex:2;background:linear-gradient(135deg,#8B0000,#c0392b);border:none;
                     color:#fff;border-radius:10px;padding:0.75rem;font-size:0.82rem;
                     font-weight:700;cursor:pointer">পরিবর্তন করুন</button>
    </div>
  </div>
</div>

{{-- সাপোর্ট মডাল --}}
<div id="supportModal" style="display:none;position:fixed;inset:0;z-index:20000;
     background:rgba(0,0,0,0.7);align-items:flex-end;max-width:480px;margin:0 auto">
  <div style="background:#fff;border-radius:20px 20px 0 0;padding:1.5rem;width:100%">
    <div style="font-size:1rem;font-weight:800;color:#333;margin-bottom:1.2rem;text-align:center">🎧 সাপোর্ট যোগাযোগ</div>
    <a href="https://t.me/CS_VIP666" target="_blank"
       style="display:flex;align-items:center;gap:1rem;padding:1rem;background:#e8f4ff;
              border-radius:12px;margin-bottom:0.75rem;text-decoration:none">
      <div style="width:48px;height:48px;background:#0088cc;border-radius:50%;
                  display:flex;align-items:center;justify-content:center;font-size:1.5rem">✈️</div>
      <div>
        <div style="font-size:0.85rem;font-weight:700;color:#333">টেলিগ্রাম সাপোর্ট</div>
        <div style="font-size:0.7rem;color:#0088cc">@CS_VIP666 — ২৪/৭ অনলাইন</div>
      </div>
    </a>
    <a href="https://wa.me/8801800000000" target="_blank"
       style="display:flex;align-items:center;gap:1rem;padding:1rem;background:#e8fff0;
              border-radius:12px;text-decoration:none">
      <div style="width:48px;height:48px;background:#25D366;border-radius:50%;
                  display:flex;align-items:center;justify-content:center;font-size:1.5rem">📱</div>
      <div>
        <div style="font-size:0.85rem;font-weight:700;color:#333">WhatsApp সাপোর্ট</div>
        <div style="font-size:0.7rem;color:#25D366">+880 1800-000000</div>
      </div>
    </a>
    <button onclick="document.getElementById('supportModal').style.display='none'"
            style="width:100%;background:#8B0000;color:#fff;border:none;border-radius:12px;
                   padding:0.8rem;font-size:0.85rem;font-weight:700;cursor:pointer;margin-top:1rem">
      বন্ধ করুন
    </button>
  </div>
</div>
@endsection

@push('scripts')
<script>
function openChangePassword(){ document.getElementById('passModal').style.display='flex'; }
function openSupport(){ document.getElementById('supportModal').style.display='flex'; }

async function submitChangePassword() {
  var data = {
    old_password: document.getElementById('old_password').value,
    new_password: document.getElementById('new_password').value,
    new_password_confirmation: document.getElementById('confirm_password').value,
  };
  try {
    var r = await fetch('{{ route("member.password") }}', {
      method:'POST', headers:{'Content-Type':'application/json','X-CSRF-TOKEN':window.CSRF},
      body: JSON.stringify(data)
    });
    var d = await r.json();
    showToast(d.message, d.success ? 'success' : 'error');
    if(d.success) document.getElementById('passModal').style.display='none';
  } catch(e){ showToast('সংযোগ সমস্যা!','error'); }
}
</script>
@endpush
