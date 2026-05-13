<?php

namespace App\Http\Controllers;

class HomeController extends Controller
{
    public function index()
    {
        $games = GameController::allGames();
        $user  = auth()->user();
        return view('pages.home', compact('games', 'user'));
    }
}
