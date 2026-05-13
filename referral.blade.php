@extends('layouts.app')
@section('title','রেফারেল')
@section('content')
<div style="min-height:80vh;background:#f5f5f5">
  <div style="background:linear-gradient(135deg,#8B0000,#c0392b);padding:0.85rem 1rem;
       display:flex;align-items:center;gap:0.75rem">
    <a href="{{ route('home') }}"
       style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.2);
              display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.1rem;text-decoration:none">←</a>
    <div style="font-size:1rem;font-weight:800;color:#fff">🔗 রেফারেল প্রোগ্রাম</div>
  </div>

  <div style="padding:1rem">
    {{-- স্ট্যাটস --}}
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.75rem;margin-bottom:1rem">
      <div style="background:#fff;border-radius:14px;padding:1.1rem;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
        <div style="font-size:2rem;font-weight:900;color:#c0392b">{{ $referrals }}</div>
        <div style="font-size:0.72rem;color:#666">মোট রেফারেল</div>
      </div>
      <div style="background:#fff;border-radius:14px;padding:1.1rem;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
        <div style="font-size:2rem;font-weight:900;color:#27ae60">৳{{ number_format($earned) }}</div>
        <div style="font-size:0.72rem;color:#666">মোট আয়</div>
      </div>
    </div>

    {{-- রেফারেল কোড --}}
    <div style="background:#fff;border-radius:14px;padding:1.2rem;margin-bottom:1rem;
         box-shadow:0 2px 8px rgba(0,0,0,0.08)">
      <div style="font-size:0.78rem;font-weight:700;color:#333;margin-bottom:0.5rem">আপনার রেফারেল কোড</div>
      <div style="display:flex;gap:0.5rem;align-items:center">
        <div style="flex:1;background:#f5f5f5;border-radius:8px;padding:0.7rem 1rem;
                    font-size:1.1rem;font-weight:900;color:#c0392b;letter-spacing:0.1em;
                    text-align:center;border:2px dashed #c0392b">
          {{ auth()->user()->referral_code ?? 'N/A' }}
        </div>
        <button onclick="copyCode()"
                style="background:#c0392b;color:#fff;border:none;border-radius:8px;
                       padding:0.7rem 1rem;font-size:0.75rem;font-weight:700;cursor:pointer">
          কপি
        </button>
      </div>
    </div>

    {{-- শেয়ার লিংক --}}
    <div style="background:#fff;border-radius:14px;padding:1.2rem;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
      <div style="font-size:0.78rem;font-weight:700;color:#333;margin-bottom:0.8rem">শেয়ার করুন</div>
      <div style="display:flex;gap:0.6rem">
        <a href="https://wa.me/?text=VIP 666 তে যোগ দিন! রেফারেল কোড: {{ auth()->user()->referral_code }}"
           target="_blank"
           style="flex:1;background:#25D366;color:#fff;border-radius:10px;padding:0.7rem;
                  text-align:center;text-decoration:none;font-size:0.75rem;font-weight:700">
          📱 WhatsApp
        </a>
        <a href="https://t.me/share/url?text=VIP 666 রেফারেল: {{ auth()->user()->referral_code }}"
           target="_blank"
           style="flex:1;background:#0088cc;color:#fff;border-radius:10px;padding:0.7rem;
                  text-align:center;text-decoration:none;font-size:0.75rem;font-weight:700">
          ✈️ Telegram
        </a>
      </div>
    </div>
  </div>
</div>
@endsection

@push('scripts')
<script>
function copyCode() {
  var code = '{{ auth()->user()->referral_code ?? "" }}';
  navigator.clipboard.writeText(code).then(function(){
    showToast('✅ রেফারেল কোড কপি হয়েছে!','success');
  });
}
</script>
@endpush
