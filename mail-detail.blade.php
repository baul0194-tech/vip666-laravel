{{-- mail-detail.blade.php --}}
@extends('layouts.app')
@section('title', $mail->title)
@section('content')
<div style="min-height:80vh;background:#f5f5f5">
  <div style="background:linear-gradient(135deg,#8B0000,#c0392b);padding:0.85rem 1rem;
       display:flex;align-items:center;gap:0.75rem">
    <a href="{{ route('member.mail') }}"
       style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.2);
              display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.1rem;text-decoration:none">←</a>
    <div style="font-size:1rem;font-weight:800;color:#fff">মেইল বিস্তারিত</div>
  </div>
  <div style="padding:1.5rem;background:#fff;margin:0.5rem;border-radius:12px">
    <div style="font-size:1rem;font-weight:800;color:#333;margin-bottom:0.4rem">{{ $mail->title }}</div>
    <div style="font-size:0.65rem;color:#aaa;margin-bottom:1.2rem">{{ $mail->created_at->format('Y/m/d H:i') }}</div>
    <div style="font-size:0.82rem;color:#555;line-height:1.8">{{ $mail->body }}</div>
  </div>
</div>
@endsection
