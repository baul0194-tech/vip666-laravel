{{-- resources/views/pages/records.blade.php --}}
@extends('layouts.app')
@section('title', strip_tags($title))
@section('content')
<div style="min-height:80vh;background:#f5f5f5">
  <div style="background:linear-gradient(135deg,#8B0000,#c0392b);padding:0.85rem 1rem;
       display:flex;align-items:center;gap:0.75rem">
    <a href="{{ route('member.index') }}"
       style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.2);
              display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.1rem;
              text-decoration:none">←</a>
    <div style="font-size:1rem;font-weight:800;color:#fff">{{ $title }}</div>
  </div>

  @if($records->count())
    @foreach($records as $rec)
    <div style="display:flex;justify-content:space-between;align-items:center;
         padding:0.85rem 1rem;background:#fff;border-bottom:1px solid #f0f0f0">
      <div>
        <div style="font-size:0.78rem;color:#333;font-weight:600">
          {{ $rec->game_name ?? $rec->note ?? '-' }}
        </div>
        <div style="font-size:0.62rem;color:#aaa">
          {{ $rec->created_at->format('Y/m/d H:i') }}
        </div>
      </div>
      @if($rec instanceof \App\Models\GameLog)
        @php $profit = $rec->profit; @endphp
        <div style="font-size:0.85rem;font-weight:800;color:{{ $profit>=0 ? '#27ae60' : '#e74c3c' }}">
          {{ $profit>=0 ? '+' : '' }}৳{{ number_format($profit,2) }}
        </div>
      @else
        <div style="font-size:0.85rem;font-weight:800;color:{{ $rec->amount_color==='green' ? '#27ae60' : '#e74c3c' }}">
          {{ $rec->signed_amount }}
        </div>
      @endif
    </div>
    @endforeach
    <div style="padding:1rem">{{ $records->links() }}</div>
  @else
    <div style="text-align:center;padding:4rem 1rem;color:#aaa">
      <div style="font-size:3rem;margin-bottom:0.5rem">📭</div>
      <div style="font-size:0.85rem">কোনো রেকর্ড নেই</div>
    </div>
  @endif
</div>
@endsection
