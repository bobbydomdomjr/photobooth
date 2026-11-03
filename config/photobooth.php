<?php

return [
    'admin_pin' => env('PHOTOBOOTH_ADMIN_PIN', ''),
    'twilio_sid' => env('TWILIO_ACCOUNT_SID', ''),
    'twilio_token' => env('TWILIO_AUTH_TOKEN', ''),
    'twilio_from' => env('TWILIO_FROM_NUMBER', ''),
];
