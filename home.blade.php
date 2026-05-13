@extends('layouts.app')
@section('title','হোম')

@section('content')

{{-- ── প্রমো ব্যানার ── --}}
<div style="background:linear-gradient(135deg,#8B0000,#c0392b);padding:0.6rem 1rem;
     display:flex;align-items:center;gap:0.6rem;font-size:0.78rem;color:#fff;position:relative">
  <span style="font-size:1rem">🔔</span>
  <div style="overflow:hidden;flex:1">
    <div style="white-space:nowrap;animation:marquee 18s linear infinite">
      🎉 প্রতি শুক্রবার সুপার বোনাস দিবস! &nbsp;&nbsp; 👑 প্রথম জমায় বোনাস পান &nbsp;&nbsp; 🏆 VIP আপগ্রেড অফার চলছে!
    </div>
  </div>
  <span style="cursor:pointer;opacity:0.7" onclick="this.parentElement.style.display='none'">✕</span>
</div>

{{-- ── ক্যাটাগরি ন্যাভ ── --}}
<div id="categoryNav" style="display:flex;gap:0.4rem;padding:0.5rem;overflow-x:auto;
     background:rgba(0,0,0,0.3);scrollbar-width:none">
  @foreach([['hot','🔥','গরম'],['slot','👑','স্লট'],['live','🎰','লাইভ'],['fish','🐟','মাছ ধরা']] as [$cat,$icon,$label])
  <div onclick="filterGames('{{ $cat }}')" data-cat="{{ $cat }}"
       class="cat-item {{ $cat==='hot' ? 'cat-active' : '' }}"
       style="display:flex;flex-direction:column;align-items:center;gap:0.15rem;
              background:{{ $cat==='hot' ? 'rgba(139,0,0,0.85)' : 'rgba(139,0,0,0.4)' }};
              border-radius:10px;padding:0.5rem 0.7rem;min-width:70px;cursor:pointer;
              border:2px solid {{ $cat==='hot' ? '#FFD700' : 'transparent' }};flex-shrink:0">
    <span style="font-size:1.4rem">{{ $icon }}</span>
    <span style="font-size:0.68rem;color:#FFD700;font-weight:700">{{ $label }}</span>
  </div>
  @endforeach
</div>

{{-- ── গেম গ্রিড ── --}}
<div id="gameGrid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.5rem;padding:0.5rem">
  @foreach($games as $game)
  <div class="game-card"
       data-cat="{{ $game['cat'] }}"
       onclick="openGameModal('{{ $game['id'] }}','{{ $game['name'] }}','{{ $game['badge'] }}','{{ $game['type'] }}')"
       style="background:linear-gradient(135deg,#1a0030,#2d0050);border-radius:12px;
              overflow:hidden;cursor:pointer;border:1px solid rgba(255,215,0,0.15);
              transition:transform 0.15s;position:relative">

    {{-- ব্যাজ --}}
    <div style="position:absolute;top:4px;left:4px;background:rgba(0,0,0,0.7);
                border-radius:4px;padding:1px 5px;font-size:0.55rem;color:#FFD700;
                font-weight:700;z-index:2">{{ $game['badge'] }}</div>

    @if(in_array($game['type'],['live','card']))
    <div style="position:absolute;top:4px;right:4px;display:flex;align-items:center;
                gap:3px;background:rgba(0,0,0,0.6);border-radius:4px;padding:2px 5px;z-index:2">
      <div style="width:6px;height:6px;border-radius:50%;background:#2ecc71;
                  animation:liveDot 1.5s infinite"></div>
      <span style="font-size:0.5rem;color:#2ecc71;font-weight:700">LIVE</span>
    </div>
    @endif

    {{-- গেম আইকন --}}
    <div style="height:80px;display:flex;align-items:center;justify-content:center;
                background:{{ match($game['type']) {
                  'slot'=>'linear-gradient(135deg,#2d0060,#4a0090)',
                  'fish'=>'linear-gradient(135deg,#003355,#005588)',
                  'live','card'=>'linear-gradient(135deg,#001a2a,#003355)',
                  'crash'=>'linear-gradient(135deg,#000011,#001133)',
                  'dice'=>'linear-gradient(135deg,#1a1000,#333300)',
                  default=>'linear-gradient(135deg,#1a0030,#2d0060)'
                } }}">
      <div style="font-size:2.2rem;filter:drop-shadow(0 0 8px rgba(255,215,0,0.4))">
        {{ match($game['type']) {
          'slot'=>'🎰', 'fish'=>'🐟', 'card'=>'🃏',
          'live'=>'🎡', 'crash'=>'✈️', 'dice'=>'🎲',
          'boxing'=>'🥊', 'roulette'=>'🎡',
          default=>'🎮'
        } }}
      </div>
    </div>

    {{-- গেম নাম --}}
    <div style="padding:0.4rem 0.5rem;background:rgba(0,0,0,0.5)">
      <div style="font-size:0.68rem;font-weight:700;color:#fff;
                  white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
        {{ $game['name'] }}
      </div>
    </div>
  </div>
  @endforeach
</div>

@endsection

@push('scripts')
<script>
function filterGames(cat) {
  document.querySelectorAll('#categoryNav .cat-item').forEach(function(el) {
    var c = el.getAttribute('data-cat');
    var active = c === cat;
    el.style.background = active ? 'rgba(139,0,0,0.85)' : 'rgba(139,0,0,0.4)';
    el.style.borderColor = active ? '#FFD700' : 'transparent';
  });
  var count = 0;
  document.querySelectorAll('#gameGrid .game-card').forEach(function(card) {
    var cardCat = card.getAttribute('data-cat') || '';
    var show = cardCat.indexOf(cat) !== -1;
    card.style.display = show ? '' : 'none';
    if (show) count++;
  });
}
document.addEventListener('DOMContentLoaded', function(){ filterGames('hot'); });
</script>
@endpush
