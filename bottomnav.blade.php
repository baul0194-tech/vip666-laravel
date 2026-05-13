<nav style="position:fixed;bottom:0;left:50%;transform:translateX(-50%);
     width:100%;max-width:480px;background:linear-gradient(135deg,#1a0000,#2d0000);
     border-top:1px solid rgba(255,215,0,0.2);display:flex;align-items:center;
     justify-content:space-around;padding:0.5rem 0;z-index:500">

  <a href="{{ route('home') }}"
     style="display:flex;flex-direction:column;align-items:center;gap:0.15rem;
            text-decoration:none;{{ request()->routeIs('home') ? 'opacity:1' : 'opacity:0.6' }}">
    <span style="font-size:1.3rem">🏠</span>
    <span style="font-size:0.58rem;color:#FFD700;font-weight:600">হোম</span>
  </a>

  <a href="{{ route('promotion.index') }}"
     style="display:flex;flex-direction:column;align-items:center;gap:0.15rem;
            text-decoration:none;{{ request()->routeIs('promotion*') ? 'opacity:1' : 'opacity:0.6' }}">
    <span style="font-size:1.3rem">🎁</span>
    <span style="font-size:0.58rem;color:#FFD700;font-weight:600">প্রোমোশন</span>
  </a>

  {{-- সেন্টার রেফারেল বাটন --}}
  <a href="{{ route('referral.index') }}"
     style="display:flex;flex-direction:column;align-items:center;gap:0.15rem;
            text-decoration:none;margin-top:-1.5rem">
    <div style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#C9A84C,#FFD700);
                display:flex;align-items:center;justify-content:center;font-size:1.5rem;
                box-shadow:0 4px 16px rgba(255,215,0,0.5);border:3px solid rgba(255,255,255,0.3)">🔗</div>
    <span style="font-size:0.58rem;color:#FFD700;font-weight:600">আমন্ত্রণ</span>
  </a>

  <a href="{{ auth()->check() ? route('payment.deposit') : '#' }}"
     onclick="{{ auth()->check() ? '' : "openAuthModal('login');return false;" }}"
     style="display:flex;flex-direction:column;align-items:center;gap:0.15rem;
            text-decoration:none;opacity:0.6">
    <span style="font-size:1.3rem">🏆</span>
    <span style="font-size:0.58rem;color:#FFD700;font-weight:600">পুরস্কার</span>
  </a>

  <a href="{{ auth()->check() ? route('member.index') : '#' }}"
     onclick="{{ auth()->check() ? '' : "openAuthModal('login');return false;" }}"
     style="display:flex;flex-direction:column;align-items:center;gap:0.15rem;
            text-decoration:none;{{ request()->routeIs('member*') ? 'opacity:1' : 'opacity:0.6' }};
            position:relative">
    <span style="font-size:1.3rem">👤</span>
    <span style="font-size:0.58rem;color:#FFD700;font-weight:600">সদস্য</span>
    @auth
      @php $unread = \App\Models\UserMail::where('user_id', auth()->id())->where('is_read',false)->count(); @endphp
      @if($unread > 0)
        <span style="position:absolute;top:-2px;right:-4px;background:#e74c3c;color:#fff;
                     border-radius:50%;width:16px;height:16px;font-size:0.55rem;
                     display:flex;align-items:center;justify-content:center;font-weight:700">
          {{ $unread }}
        </span>
      @endif
    @endauth
  </a>
</nav>
<div style="height:65px"></div>{{-- bottom padding --}}
