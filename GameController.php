<?php

namespace App\Http\Controllers;

use App\Models\GameLog;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class GameController extends Controller
{
    // ── সব গেমের তালিকা ──
    public static function allGames(): array
    {
        return [
            // HOT + SLOT
            ['id'=>'fortune-gems',       'name'=>'ফরচুন জেমস',         'badge'=>'JDB',       'type'=>'slot', 'cat'=>'hot slot'],
            ['id'=>'super-ace-deluxe',   'name'=>'সুপার এস ডিলাক্স',   'badge'=>'JL',        'type'=>'slot', 'cat'=>'hot slot'],
            ['id'=>'crazy-777',          'name'=>'ক্রেজি৭৭৭',           'badge'=>'JL',        'type'=>'slot', 'cat'=>'hot slot'],
            ['id'=>'3coin-treasures',    'name'=>'৩ কয়েন ট্রেজারস',    'badge'=>'JL',        'type'=>'slot', 'cat'=>'hot slot'],
            ['id'=>'golden-empire',      'name'=>'গোল্ডেন এম্পায়ার',   'badge'=>'JL',        'type'=>'slot', 'cat'=>'hot slot'],
            ['id'=>'golden-basin',       'name'=>'সোনার উপকূল',         'badge'=>'BG',        'type'=>'slot', 'cat'=>'hot slot'],
            ['id'=>'magic-ace-wild',     'name'=>'ম্যাজিক এস ওয়াইল্ড','badge'=>'JDB',       'type'=>'slot', 'cat'=>'hot slot'],
            ['id'=>'super-ace',          'name'=>'সুপার এস',             'badge'=>'JL',        'type'=>'slot', 'cat'=>'hot slot'],
            ['id'=>'aviator',            'name'=>'এভিয়েটর',             'badge'=>'Spribe',    'type'=>'crash','cat'=>'hot slot'],
            ['id'=>'boxing-king2',       'name'=>'বক্সিং কিং',          'badge'=>'JL',        'type'=>'boxing','cat'=>'hot slot'],
            ['id'=>'mines',              'name'=>'মাইনস',               'badge'=>'BG',        'type'=>'mines','cat'=>'hot slot'],
            ['id'=>'plinko',             'name'=>'প্লিংকো',             'badge'=>'BG',        'type'=>'plinko','cat'=>'hot slot'],
            ['id'=>'super-ace-2',        'name'=>'সুপার এস II',          'badge'=>'JL',        'type'=>'slot', 'cat'=>'hot slot'],
            ['id'=>'money-coming',       'name'=>'মানি কামিং',           'badge'=>'JL',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'fortune-gems-2',     'name'=>'ফরচুন জেমস ২',        'badge'=>'JL',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'fortune-gems-3',     'name'=>'ফরচুন জেমস ৩',        'badge'=>'JDB',       'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'super-ace-joker',    'name'=>'সুপার এস জোকার',      'badge'=>'JL',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'wild-bounty',        'name'=>'বন্য বাউন্টি',         'badge'=>'PG',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'aztec-treasure',     'name'=>'আজটেক ধন',            'badge'=>'PG',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'wild-bandito',       'name'=>'বন্য ব্যান্ডিটো',     'badge'=>'PG',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'money-rush',         'name'=>'মানি রাশ',            'badge'=>'BG',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'lucky-jaguar',       'name'=>'লাকি জাগুয়ার',       'badge'=>'JL',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'mega-ace',           'name'=>'মেগা এস',             'badge'=>'JL',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'fortune-coins',      'name'=>'ফরচুন কয়েনস',        'badge'=>'FC',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'dragon-treasure',    'name'=>'ড্রাগন গুপ্তধন',      'badge'=>'PG',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'money-pot',          'name'=>'মানি পট',             'badge'=>'JL',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'lucky-penny',        'name'=>'লাকি পেনি',           'badge'=>'BNG',       'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'jack-giant',         'name'=>'জ্যাক দ্য জায়ান্ট',  'badge'=>'PP',        'type'=>'slot', 'cat'=>'slot'],
            ['id'=>'flyx',              'name'=>'ফ্লাইএক্স',            'badge'=>'BNG',       'type'=>'crash','cat'=>'slot'],
            ['id'=>'tower',             'name'=>'টাওয়ার',               'badge'=>'BG',        'type'=>'tower','cat'=>'slot'],
            ['id'=>'plinko',            'name'=>'প্লিংকো',              'badge'=>'BG',        'type'=>'plinko','cat'=>'slot'],
            ['id'=>'twister',           'name'=>'টুইস্টার',             'badge'=>'BG',        'type'=>'twister','cat'=>'slot'],
            // LIVE
            ['id'=>'crazy-time',        'name'=>'ক্রেজি টাইম',          'badge'=>'Evolution', 'type'=>'live', 'cat'=>'hot live'],
            ['id'=>'mega-wheel',        'name'=>'মেগা হুইল',            'badge'=>'Pragmatic', 'type'=>'live', 'cat'=>'hot live'],
            ['id'=>'andar-bahar',       'name'=>'অন্দর বাহার',          'badge'=>'FC',        'type'=>'card', 'cat'=>'live'],
            ['id'=>'teen-patti',        'name'=>'তিন পাত্তি',           'badge'=>'JL',        'type'=>'card', 'cat'=>'live'],
            ['id'=>'dragon-tiger',      'name'=>'ড্রাগন টাইগার',        'badge'=>'JL',        'type'=>'card', 'cat'=>'live'],
            ['id'=>'baccarat',          'name'=>'বাকারা VIP',           'badge'=>'Evolution', 'type'=>'card', 'cat'=>'live'],
            ['id'=>'blackjack',         'name'=>'ব্ল্যাকজ্যাক',         'badge'=>'Evolution', 'type'=>'card', 'cat'=>'live'],
            ['id'=>'sic-bo',            'name'=>'সিক বো',               'badge'=>'Evolution', 'type'=>'dice', 'cat'=>'live'],
            ['id'=>'roulette',          'name'=>'রুলেট',                'badge'=>'Evolution', 'type'=>'roulette','cat'=>'live'],
            ['id'=>'7up7down',          'name'=>'৭ আপ ৭ ডাউন',         'badge'=>'JL',        'type'=>'dice', 'cat'=>'live'],
            ['id'=>'jhandi-munda',      'name'=>'ঝান্ডি মুন্ডা',        'badge'=>'BG',        'type'=>'dice', 'cat'=>'live'],
            // FISH
            ['id'=>'jackpot-fishing',   'name'=>'জ্যাকপট ফিশিং',       'badge'=>'JL',        'type'=>'fish', 'cat'=>'fish'],
            ['id'=>'happy-fishing',     'name'=>'হ্যাপি ফিশিং',         'badge'=>'JL',        'type'=>'fish', 'cat'=>'fish'],
            ['id'=>'mega-fishing',      'name'=>'মেগা ফিশিং',           'badge'=>'JL',        'type'=>'fish', 'cat'=>'fish'],
            ['id'=>'bombing-fishing',   'name'=>'বম্বিং ফিশিং',         'badge'=>'JL',        'type'=>'fish', 'cat'=>'fish'],
            ['id'=>'royal-fishing',     'name'=>'রয়াল ফিশিং',          'badge'=>'BG',        'type'=>'fish', 'cat'=>'fish'],
            ['id'=>'fishing-war',       'name'=>'ফিশিং ওয়ার',          'badge'=>'JDB',       'type'=>'fish', 'cat'=>'fish'],
            ['id'=>'dino-tycoon',       'name'=>'ডিনো টাইকুন',          'badge'=>'JL',        'type'=>'fish', 'cat'=>'fish'],
            ['id'=>'alien-invasion',    'name'=>'এলিয়েন ইনভেশন',       'badge'=>'BG',        'type'=>'fish', 'cat'=>'fish'],
        ];
    }

    public function show(string $id)
    {
        $games = collect(self::allGames());
        $game  = $games->firstWhere('id', $id);
        if (!$game) abort(404);
        return view('pages.game', compact('game'));
    }

    // ── স্পিন API (AJAX) ──
    public function spin(Request $request, string $id)
    {
        $request->validate(['bet' => 'required|numeric|min:1|max:10000']);

        $user = auth()->user();
        $bet  = (float) $request->bet;

        if ($user->balance < $bet) {
            return response()->json(['success' => false, 'message' => 'ব্যালেন্স কম!'], 400);
        }

        $games = collect(self::allGames());
        $game  = $games->firstWhere('id', $id);
        if (!$game) return response()->json(['success' => false, 'message' => 'গেম পাওয়া যায়নি!'], 404);

        // RTP অনুযায়ী ফলাফল
        $rtp       = 0.95;
        $rand      = mt_rand() / mt_getrandmax();
        $isWin     = $rand < $rtp * 0.48;
        $mult      = $isWin ? $this->getMultiplier($game['type']) : 0;
        $winAmount = $isWin ? round($bet * $mult, 2) : 0;

        DB::transaction(function () use ($user, $bet, $winAmount, $game, $mult, $isWin) {
            $before = $user->balance;

            // বেট কাটো
            $user->balance   -= $bet;
            $user->total_bet += $bet;

            Transaction::create([
                'user_id'        => $user->id,
                'type'           => 'bet',
                'amount'         => $bet,
                'before_balance' => $before,
                'after_balance'  => $user->balance,
                'note'           => $game['name'],
            ]);

            // জিত হলে ব্যালেন্স যোগ
            if ($isWin) {
                $before2 = $user->balance;
                $user->balance   += $winAmount;
                $user->total_win += $winAmount;

                Transaction::create([
                    'user_id'        => $user->id,
                    'type'           => 'win',
                    'amount'         => $winAmount,
                    'before_balance' => $before2,
                    'after_balance'  => $user->balance,
                    'note'           => $game['name'],
                ]);
            }

            GameLog::create([
                'user_id'    => $user->id,
                'game_id'    => $game['id'],
                'game_name'  => $game['name'],
                'game_type'  => $game['type'],
                'bet_amount' => $bet,
                'win_amount' => $winAmount,
                'result'     => $isWin ? 'win' : 'lose',
                'multiplier' => $mult,
            ]);

            $user->save();
        });

        $user->refresh();

        return response()->json([
            'success'    => true,
            'win'        => $isWin,
            'win_amount' => $winAmount,
            'multiplier' => $mult,
            'balance'    => number_format($user->balance, 2),
            'message'    => $isWin
                ? "🎉 জিতেছেন! +৳{$winAmount} ({$mult}x)"
                : '😔 হেরেছেন! আবার চেষ্টা করুন',
        ]);
    }

    private function getMultiplier(string $type): float
    {
        $ranges = [
            'slot'    => [[1.2,2.0,60],[2.0,5.0,25],[5.0,20.0,12],[20.0,50.0,3]],
            'crash'   => [[1.1,2.0,55],[2.0,5.0,30],[5.0,15.0,12],[15.0,100.0,3]],
            'card'    => [[1.8,2.0,70],[2.0,3.0,25],[8.0,10.0,5]],
            'dice'    => [[1.9,2.1,68],[2.0,3.0,27],[24.0,24.0,5]],
            'fish'    => [[0.5,1.5,50],[1.5,5.0,35],[5.0,20.0,13],[20.0,100.0,2]],
            'roulette'=> [[1.9,2.0,55],[2.0,3.0,30],[35.0,36.0,15]],
            'live'    => [[1.5,3.0,65],[3.0,7.0,28],[7.0,20.0,7]],
        ];
        $range = $ranges[$type] ?? $ranges['slot'];
        $r = mt_rand(1, 100);
        $cum = 0;
        foreach ($range as [$min, $max, $weight]) {
            $cum += $weight;
            if ($r <= $cum) {
                return round($min + mt_rand() / mt_getrandmax() * ($max - $min), 2);
            }
        }
        return 1.5;
    }
}
