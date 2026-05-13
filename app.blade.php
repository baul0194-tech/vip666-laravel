<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <title>VIP 666 – @yield('title','প্রিমিয়াম গেমিং')</title>
  <link rel="stylesheet" href="{{ asset('css/app.css') }}">
  <style>
    :root { --gold:#FFD700; --red:#8B0000; --dark:#0d0d1a; }
    * { box-sizing:border-box; margin:0; padding:0; }
    body { background:var(--dark); color:#fff; font-family:'Segoe UI',sans-serif;
           max-width:480px; margin:0 auto; min-height:100vh; overflow-x:hidden; }
  </style>
  @stack('styles')
</head>
<body>

  {{-- ── টপ বার ── --}}
  @include('components.topbar')

  {{-- ── মেইন কন্টেন্ট ── --}}
  <main id="mainContent">
    @yield('content')
  </main>

  {{-- ── বটম নেভিগেশন ── --}}
  @include('components.bottomnav')

  {{-- ── গেম মডাল ── --}}
  @include('components.game-modal')

  {{-- ── লগিন মডাল ── --}}
  @include('components.auth-modal')

  {{-- ── টোস্ট ── --}}
  <div id="toastContainer" style="position:fixed;top:1rem;left:50%;transform:translateX(-50%);
       z-index:99999;display:flex;flex-direction:column;gap:0.4rem;max-width:340px;width:90%;
       pointer-events:none"></div>

  <script>
    window.CSRF   = '{{ csrf_token() }}';
    window.IS_AUTH = {{ auth()->check() ? 'true' : 'false' }};
    @auth
    window.currentUser = {
      id      : {{ auth()->id() }},
      phone   : '{{ auth()->user()->display_phone }}',
      balance : {{ auth()->user()->balance }},
      vip     : {{ auth()->user()->vip_level }},
    };
    @else
    window.currentUser = null;
    @endauth
  </script>
  <script src="{{ asset('js/app.js') }}"></script>
  @stack('scripts')
</body>
</html>
