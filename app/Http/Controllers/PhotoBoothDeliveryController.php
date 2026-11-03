<?php

namespace App\Http\Controllers;

use App\Models\PhotoBoothCapture;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;

class PhotoBoothDeliveryController extends Controller
{
    public function email(Request $request, string $token)
    {
        $capture = PhotoBoothCapture::where('token', $token)->firstOrFail();
        $data = $request->validate(['email' => ['required', 'email:rfc', 'max:190']]);
        $url = route('photobooth.share', $capture->token);
        Mail::raw("Your photo booth memory is ready!\n\nOpen and download it here: {$url}\n\nThank you for joining us.", function ($message) use ($data, $capture) {
            $message->to($data['email'])->subject('Your photo booth memory'.($capture->event ? ' — '.$capture->event->title : ''));
        });

        return back()->with('delivery_status', 'Email sent. Check the recipient inbox and spam folder.');
    }

    public function sms(Request $request, string $token)
    {
        $capture = PhotoBoothCapture::where('token', $token)->firstOrFail();
        $data = $request->validate(['phone' => ['required', 'regex:/^\+[1-9]\d{7,14}$/']]);
        $sid = (string) config('photobooth.twilio_sid');
        $secret = (string) config('photobooth.twilio_token');
        $from = (string) config('photobooth.twilio_from');
        if ($sid === '' || $secret === '' || $from === '') {
            return back()->withErrors(['phone' => 'SMS delivery is not configured. Add Twilio credentials to .env first.']);
        }

        $response = Http::asForm()->withBasicAuth($sid, $secret)->timeout(15)->post("https://api.twilio.com/2010-04-01/Accounts/{$sid}/Messages.json", [
            'To' => $data['phone'],
            'From' => $from,
            'Body' => 'Your photo booth memory: '.route('photobooth.share', $capture->token),
        ]);

        if (! $response->successful()) {
            report(new \RuntimeException('Twilio delivery failed: '.$response->status()));

            return back()->withErrors(['phone' => 'SMS delivery failed. Verify the Twilio account, sender number, and destination format.']);
        }

        return back()->with('delivery_status', 'Text message queued by Twilio. Carrier delivery may take a short time.');
    }
}
