SNAPBLOOM PALM CONTROL UI PATCH (for an already-installed v4 system)

Back up your existing files, then merge these three files into the project root C:\laragon\www\photobooth:
  resources\views\photobooth.blade.php
  public\css\photobooth-full.css
  public\js\photobooth-full.js

No route changes, .env changes, or database migrations are required for this UI-only patch.
After copying, run in Laragon Terminal:
  cd C:/laragon/www/photobooth
  php artisan view:clear
  php artisan optimize:clear
Then refresh http://127.0.0.1:8000 with Ctrl+F5.

Palm detection downloads MediaPipe Hands from jsDelivr and requires an internet connection. The app requests browser camera permission when the user enables this option. Hand landmarks are processed locally and are not uploaded.
