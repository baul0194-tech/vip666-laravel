<header style="background:linear-gradient(135deg,#8B0000,#c0392b);
  padding:0.6rem 1rem;display:flex;align-items:center;justify-content:space-between;
  position:sticky;top:0;z-index:1000;box-shadow:0 2px 12px rgba(0,0,0,0.5)">

  {{-- লোগো --}}
  <a href="{{ route('home') }}" style="text-decoration:none;display:flex;align-items:center;gap:0.3rem">
    <span style="color:#fff;font-size:1.2rem;font-weight:900;letter-spacing:0.03em">VIP</span>
    <span style="color:#FFD700;font-size:1.2rem;font-weight:900">666</span>
  </a>

  @auth
  {{-- ব্যালেন্স + ফোন --}}
  <div onclick="window.location='{{ route('member.index') }}'"
       style="display:flex;align-items:center;gap:0.5rem;background:rgba(0,0,0,0.3);
              border-radius:20px;padding:0.3rem 0.8rem;cursor:pointer;border:1px solid rgba(255,215,0,0.3)">
    <div style="width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,0.2);
                display:flex;align-items:center;justify-content:center;font-size:0.9rem">👤</div>
    <div>
      <div style="font-size:0.65rem;color:rgba(255,255,255,0.8)">{{ auth()->user()->display_phone }}</div>
      <div style="font-size:0.7rem;color:#FFD700;font-weight:700" id="headerBalance">
        🪙 ৳{{ number_format(auth()->user()->balance, 2) }}
      </div>
    </div>
  </div>

  <div style="display:flex;align-items:center;gap:0.4rem">
    <div onclick="window.location='{{ route('payment.deposit') }}'"
         style="width:32px;height:32px;background:rgba(0,0,0,0.3);border-radius:8px;
                display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:1rem">🔒</div>
    <div style="width:32px;height:32px;background:rgba(0,0,0,0.3);border-radius:8px;
                display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:1rem">🇧🇩</div>
    <div onclick="toggleMobileMenu()"
         style="width:32px;height:32px;background:rgba(0,0,0,0.3);border-radius:8px;
                display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:1rem">☰</div>
  </div>

  @else
  {{-- লগিন/রেজিস্ট্রেশন বাটন --}}
  <div style="display:flex;gap:0.5rem">
    <button onclick="openAuthModal('login')"
            style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.4);
                   color:#fff;padding:0.4rem 1rem;border-radius:8px;font-size:0.75rem;cursor:pointer">
      লগইন
    </button>
    <button onclick="openAuthModal('register')"
            style="background:#FFD700;border:none;color:#8B0000;padding:0.4rem 1rem;
                   border-radius:8px;font-size:0.75rem;font-weight:700;cursor:pointer">
      রেজিস্টার
    </button>
  </div>
  @endauth
</header>
