@extends('layouts.app')
@section('title','মেইল')
@section('content')
<div style="min-height:80vh;background:#f5f5f5">
  <div style="background:linear-gradient(135deg,#8B0000,#c0392b);padding:0.85rem 1rem;
       display:flex;align-items:center;gap:0.75rem">
    <a href="{{ route('member.index') }}"
       style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.2);
              display:flex;align-items:center;justify-content:center;color:#fff;
              font-size:1.1rem;text-decoration:none">←</a>
    <div style="font-size:1rem;font-weight:800;color:#fff;flex:1">✉️ মেইল</div>
  </div>

  @forelse($mails as $mail)
  <a href="{{ route('member.mail.detail', $mail->id) }}"
     style="display:flex;gap:0.75rem;padding:0.85rem 1rem;background:{{ $mail->is_read ? '#fff' : '#fff8f0' }};
            border-bottom:1px solid #eee;text-decoration:none">
    <div style="width:40px;height:40px;border-radius:50%;
                background:{{ $mail->is_read ? '#ddd' : '#c0392b' }};
                display:flex;align-items:center;justify-content:center;
                font-size:1.1rem;flex-shrink:0">
      {{ $mail->is_read ? '✉️' : '📩' }}
    </div>
    <div style="flex:1;min-width:0">
      <div style="display:flex;justify-content:space-between;margin-bottom:0.2rem">
        <div style="font-size:0.78rem;font-weight:{{ $mail->is_read ? '600' : '800' }};color:#333;
                    overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:200px">
          {{ $mail->title }}
        </div>
        <div style="font-size:0.6rem;color:#aaa;flex-shrink:0">
          {{ $mail->created_at->format('m/d') }}
        </div>
      </div>
      <div style="font-size:0.68rem;color:#888;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
        {{ $mail->body }}
      </div>
    </div>
  </a>
  @empty
    <div style="text-align:center;padding:4rem 1rem;color:#aaa">
      <div style="font-size:3rem;margin-bottom:0.5rem">📭</div>
      <div>কোনো মেইল নেই</div>
    </div>
  @endforelse
</div>
@endsection
