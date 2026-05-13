@extends('layouts.app')
@section('title','জমা')
@section('content')
<div style="min-height:80vh;background:#f5f5f5">
  <div style="background:linear-gradient(135deg,#27ae60,#1e8449);padding:0.85rem 1rem;
       display:flex;align-items:center;gap:0.75rem">
    <a href="{{ route('member.index') }}"
       style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.2);
              display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.1rem;text-decoration:none">←</a>
    <div style="font-size:1rem;font-weight:800;color:#fff">📥 জমা করুন</div>
  </div>

  <div style="padding:1rem">
    {{-- পেমেন্ট মেথড --}}
    <div style="font-size:0.8rem;font-weight:700;color:#333;margin-bottom:0.6rem">পেমেন্ট পদ্ধতি বেছে নিন</div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.5rem;margin-bottom:1rem">
      @foreach(['bkash'=>['#E2136E','📱','বিকাশ'],'nagad'=>['#F7941D','📱','নগদ'],'rocket'=>['#8B2FC9','📱','রকেট'],'upay'=>['#00AEEF','📱','উপায়']] as $key=>[$color,$icon,$name])
      <div onclick="selectMethod('{{ $key }}')" id="method-{{ $key }}"
           style="background:#fff;border:2px solid #eee;border-radius:12px;padding:0.85rem;
                  text-align:center;cursor:pointer;transition:all 0.2s">
        <div style="font-size:1.5rem">{{ $icon }}</div>
        <div style="font-size:0.75rem;font-weight:700;color:{{ $color }};margin-top:0.2rem">{{ $name }}</div>
      </div>
      @endforeach
    </div>

    {{-- পরিমাণ --}}
    <div style="background:#fff;border-radius:12px;padding:1rem;margin-bottom:0.8rem">
      <label style="font-size:0.72rem;color:#666;display:block;margin-bottom:0.4rem">💰 পরিমাণ (ন্যূনতম ৳১০০)</label>
      <input id="depositAmount" type="number" min="100" placeholder="পরিমাণ লিখুন"
             style="width:100%;border:1px solid #ddd;border-radius:8px;padding:0.7rem;font-size:0.9rem;outline:none">
      <div style="display:flex;gap:0.4rem;margin-top:0.6rem">
        @foreach([200,500,1000,2000,5000] as $amt)
        <button onclick="document.getElementById('depositAmount').value={{ $amt }}"
                style="flex:1;background:#f0f0f0;border:none;border-radius:6px;padding:0.4rem;
                       font-size:0.65rem;cursor:pointer;font-weight:600">৳{{ $amt }}</button>
        @endforeach
      </div>
    </div>

    {{-- ট্রানজেকশন আইডি --}}
    <div style="background:#fff;border-radius:12px;padding:1rem;margin-bottom:1rem">
      <label style="font-size:0.72rem;color:#666;display:block;margin-bottom:0.4rem">🔢 ট্রানজেকশন আইডি</label>
      <input id="depositTrxId" type="text" placeholder="TrxID লিখুন"
             style="width:100%;border:1px solid #ddd;border-radius:8px;padding:0.7rem;font-size:0.85rem;outline:none">
    </div>

    <button onclick="submitDeposit()"
            style="width:100%;background:linear-gradient(135deg,#27ae60,#1e8449);border:none;
                   color:#fff;padding:0.9rem;border-radius:12px;font-size:0.9rem;
                   font-weight:800;cursor:pointer">
      জমার অনুরোধ পাঠান
    </button>

    {{-- ইতিহাস --}}
    @if($history->count())
    <div style="margin-top:1.2rem">
      <div style="font-size:0.8rem;font-weight:700;color:#333;margin-bottom:0.5rem">সাম্প্রতিক জমা</div>
      @foreach($history as $tx)
      <div style="background:#fff;border-radius:10px;padding:0.75rem;margin-bottom:0.4rem;
           display:flex;justify-content:space-between;align-items:center">
        <div>
          <div style="font-size:0.75rem;font-weight:600;color:#333">{{ $tx->note }}</div>
          <div style="font-size:0.6rem;color:#aaa">{{ $tx->created_at->format('m/d H:i') }} · {{ $tx->ref }}</div>
        </div>
        <div>
          <div style="font-size:0.8rem;font-weight:700;color:#27ae60">+৳{{ number_format($tx->amount,2) }}</div>
          <div style="font-size:0.58rem;text-align:right;color:{{ $tx->status==='approved'?'#27ae60':($tx->status==='pending'?'#f39c12':'#e74c3c') }}">
            {{ ['pending'=>'অপেক্ষারত','approved'=>'অনুমোদিত','rejected'=>'বাতিল'][$tx->status] ?? $tx->status }}
          </div>
        </div>
      </div>
      @endforeach
    </div>
    @endif
  </div>
</div>
@endsection

@push('scripts')
<script>
var selectedMethod = '';
function selectMethod(m) {
  selectedMethod = m;
  document.querySelectorAll('[id^="method-"]').forEach(function(el){
    el.style.border='2px solid #eee'; el.style.background='#fff';
  });
  var el = document.getElementById('method-'+m);
  if(el){ el.style.border='2px solid #27ae60'; el.style.background='#f0fff4'; }
}

async function submitDeposit() {
  if(!selectedMethod){ showToast('পেমেন্ট পদ্ধতি বেছে নিন!','error'); return; }
  var amount = document.getElementById('depositAmount').value;
  var trxId  = document.getElementById('depositTrxId').value.trim();
  if(!amount || amount < 100){ showToast('ন্যূনতম ৳১০০ জমা করুন!','error'); return; }
  if(!trxId){ showToast('ট্রানজেকশন আইডি দিন!','error'); return; }
  try {
    var r = await fetch('{{ route("payment.deposit.store") }}', {
      method:'POST', headers:{'Content-Type':'application/json','X-CSRF-TOKEN':window.CSRF},
      body: JSON.stringify({amount, method: selectedMethod, trx_id: trxId})
    });
    var d = await r.json();
    showToast(d.message, d.success ? 'success' : 'error');
    if(d.success){ setTimeout(()=>location.reload(), 1500); }
  } catch(e){ showToast('সংযোগ সমস্যা!','error'); }
}
</script>
@endpush
