# VIP 666 — Laravel 11 Gaming Platform

## ✅ ইন্সটলেশন গাইড (ধাপে ধাপে)

### ১. প্রয়োজনীয় জিনিস
- PHP 8.2+
- MySQL 5.7+ বা MariaDB 10.3+
- Composer
- Web Server (Apache / Nginx)

---

### ২. ফাইল আপলোড
```
ZIP ফাইল extract করুন → server-এ upload করুন
```

---

### ৩. কনফিগারেশন
`.env.example` কপি করে `.env` বানান:
```bash
cp .env.example .env
```

`.env` ফাইলে আপনার DB তথ্য দিন:
```
DB_DATABASE=vip666
DB_USERNAME=আপনার_username
DB_PASSWORD=আপনার_password
```

---

### ৪. Terminal কমান্ড
```bash
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan storage:link
```

---

### ৫. cPanel Shared Hosting-এ
1. `public/` ফোল্ডারের ভেতরের সব ফাইল → `public_html/` তে
2. বাকি সব ফাইল → `public_html/` এর বাইরে (parent folder)
3. `public/index.php` খুলুন, এই লাইন পরিবর্তন করুন:
   ```php
   require __DIR__.'/../vendor/autoload.php';
   // পরিবর্তন করুন আপনার path অনুযায়ী
   ```

---

### ৬. ডেমো লগইন
```
Phone: 01800000001
Password: password123
```

---

## 📁 ফাইল স্ট্রাকচার

```
vip666-laravel/
├── app/
│   ├── Http/Controllers/
│   │   ├── AuthController.php       ← লগইন/রেজিস্টার
│   │   ├── GameController.php       ← গেম লজিক + সব গেম লিস্ট
│   │   ├── PaymentController.php    ← জমা/উত্তোলন
│   │   ├── MemberController.php     ← সদস্য পেজ
│   │   ├── PromotionController.php  ← প্রোমোশন
│   │   └── ReferralController.php   ← রেফারেল
│   └── Models/
│       ├── User.php
│       ├── Transaction.php
│       ├── GameLog.php
│       └── UserMail.php
├── database/
│   ├── migrations/                  ← ৪টি টেবিল
│   └── seeders/DatabaseSeeder.php
├── resources/views/
│   ├── layouts/app.blade.php        ← মাস্টার লেআউট
│   ├── components/
│   │   ├── topbar.blade.php
│   │   ├── bottomnav.blade.php
│   │   ├── game-modal.blade.php     ← গেম মডাল
│   │   └── auth-modal.blade.php     ← লগইন মডাল
│   └── pages/
│       ├── home.blade.php           ← হোম + গেম গ্রিড
│       ├── member.blade.php         ← সদস্য পেজ
│       ├── deposit.blade.php
│       ├── withdraw.blade.php
│       ├── records.blade.php
│       ├── mail.blade.php
│       ├── mail-detail.blade.php
│       ├── promotion.blade.php
│       └── referral.blade.php
├── public/
│   ├── css/app.css                  ← সব CSS
│   └── js/app.js                    ← সব JS (গেম লজিক)
└── routes/web.php                   ← সব রুট
```

---

## 🎮 নতুন গেম যোগ করতে

`app/Http/Controllers/GameController.php` এর `allGames()` array-তে যোগ করুন:
```php
['id'=>'new-game', 'name'=>'নতুন গেম', 'badge'=>'PP', 'type'=>'slot', 'cat'=>'hot slot'],
```

---

## 🔧 Admin Panel (পরবর্তীতে যোগ করতে)
```bash
composer require laravel/nova
# অথবা
composer require filament/filament
```
