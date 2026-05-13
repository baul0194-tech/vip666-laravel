@extends('layouts.app')
@section('title','প্রোমোশন')
@section('content')
<div style="min-height:80vh;background:#f5f5f5">
  <div style="background:linear-gradient(135deg,#8B0000,#c0392b);padding:0.85rem 1rem;
       display:flex;align-items:center;gap:0.75rem">
    <a href="{{ route('home') }}"
       style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.2);
              display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.1rem;text-decoration:none">←</a>
    <div style="font-size:1rem;font-weight:800;color:#fff">🎁 প্রোমোশন</div>
  </div>

  <div style="padding:0.75rem">
    @foreach($promotions as $promo)
    <div style="background:#fff;border-radius:14px;padding:1.1rem;margin-bottom:0.75rem;
         box-shadow:0 2px 8px rgba(0,0,0,0.08);border-left:4px solid #c0392b">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.5rem">
        <div style="font-size:0.88rem;font-weight:800;color:#333">{{ $promo['title'] }}</div>
        <span style="background:#c0392b;color:#fff;font-size:0.58rem;font-weight:700;
                     padding:2px 8px;border-radius:10px">{{ $promo['badge'] }}</span>
      </div>
      <div style="font-size:0.75rem;color:#666;line-height:1.5;margin-bottom:0.75rem">{{ $promo['desc'] }}</div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div style="font-size:0.65rem;color:#aaa">ন্যূনতম জমা: ৳{{ $promo['min'] }}</div>
        <button onclick="window.location='{{ route('payment.deposit') }}'"
                style="background:#c0392b;color:#fff;border:none;border-radius:8px;
                       padding:0.4rem 0.9rem;font-size:0.72rem;font-weight:700;cursor:pointer">
          এখনই নিন
        </button>
      </div>
    </div>
    @endforeach
  </div>
</div>
@endsection
