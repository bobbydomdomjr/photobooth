<?php

namespace App\Http\Controllers;

use App\Models\PhotoBoothCapture;
use App\Models\PhotoBoothEvent;
use App\Models\PhotoBoothFrameTemplate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PhotoBoothAdminController extends Controller
{
    public function loginForm()
    {
        return view('photobooth.admin-login', ['pinConfigured' => (bool) config('photobooth.admin_pin')]);
    }

    public function login(Request $request)
    {
        $request->validate(['pin' => ['required', 'string', 'max:100']]);
        $expected = (string) config('photobooth.admin_pin', '');
        if ($expected === '' || ! hash_equals($expected, (string) $request->input('pin'))) {
            return back()->withErrors(['pin' => $expected === '' ? 'Set PHOTOBOOTH_ADMIN_PIN in .env first.' : 'Invalid host PIN.']);
        }
        $request->session()->regenerate();
        $request->session()->put('photobooth_admin', true);

        return redirect()->route('photobooth.admin.dashboard');
    }

    public function logout(Request $request)
    {
        $request->session()->forget('photobooth_admin');
        $request->session()->regenerateToken();

        return redirect()->route('photobooth.admin.login');
    }

    public function dashboard(Request $request)
    {
        if (! $request->session()->get('photobooth_admin')) {
            return redirect()->route('photobooth.admin.login');
        }
        $events = PhotoBoothEvent::withCount('captures')->latest()->get();
        $frameTemplates = PhotoBoothFrameTemplate::with('event')->latest()->get();
        $captureCount = PhotoBoothCapture::count();

        return view('photobooth.admin-dashboard', compact('events', 'frameTemplates', 'captureCount'));
    }

    public function storeEvent(Request $request)
    {
        $this->ensureAdmin($request);
        $data = $this->validateEvent($request, true);
        $data['slug'] = $this->uniqueSlug($data['title']);
        $data['gallery_pin_hash'] = Hash::make($data['gallery_pin']);
        unset($data['gallery_pin']);
        $data['gallery_enabled'] = $request->boolean('gallery_enabled');
        $data['is_active'] = $request->boolean('is_active');
        $data['hands_free_settings'] = $this->handsFreeSettings($request);
        unset($data['hands_free_enabled'], $data['face_stability_seconds'], $data['countdown_seconds'], $data['idle_reset_seconds'], $data['camera_facing_mode'], $data['voice_commands_enabled'], $data['wake_lock_enabled']);
        $event = PhotoBoothEvent::create($data);

        return redirect()->route('photobooth.admin.dashboard')->with('status', 'Event created. Booth: '.route('photobooth.event', $event->slug));
    }

    public function updateEvent(Request $request, PhotoBoothEvent $event)
    {
        $this->ensureAdmin($request);
        $data = $this->validateEvent($request, false);
        if ($request->filled('gallery_pin')) {
            $data['gallery_pin_hash'] = Hash::make($data['gallery_pin']);
        }
        unset($data['gallery_pin']);
        $data['gallery_enabled'] = $request->boolean('gallery_enabled');
        $data['is_active'] = $request->boolean('is_active');
        $data['hands_free_settings'] = $this->handsFreeSettings($request);
        unset($data['hands_free_enabled'], $data['face_stability_seconds'], $data['countdown_seconds'], $data['idle_reset_seconds'], $data['camera_facing_mode'], $data['voice_commands_enabled'], $data['wake_lock_enabled']);
        $event->update($data);

        return redirect()->route('photobooth.admin.dashboard')->with('status', 'Event settings updated.');
    }

    public function storeFrameTemplate(Request $request)
    {
        $this->ensureAdmin($request);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:255'],
            'event_id' => ['nullable', 'integer', 'exists:photo_booth_events,id'],
            'layout_key' => ['required', 'in:any,two-landscape,two-strip,three-strip,four-strip,four-grid,four-wide,six-strip,six-grid,nine-grid'],
            'frame_image' => ['required', 'image', 'mimes:png', 'mimetypes:image/png', 'max:12288'],
        ]);

        $file = $request->file('frame_image');
        $dimensions = @getimagesize($file->getRealPath());
        if (! $dimensions || $dimensions[0] < 100 || $dimensions[1] < 100 || $dimensions[0] > 7000 || $dimensions[1] > 12000) {
            return back()->withErrors(['frame_image' => 'Use a valid PNG between 100×100 and 7000×12000 pixels.'])->withInput();
        }

        $path = $file->store('photo-booth-frames', 'public');
        PhotoBoothFrameTemplate::create([
            'event_id' => $data['event_id'] ?: null,
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'layout_key' => $data['layout_key'],
            'image_path' => $path,
            'is_active' => $request->boolean('is_active'),
        ]);

        return redirect()->route('photobooth.admin.dashboard')->with('status', 'Frame template uploaded. It is now available in the booth template picker.');
    }

    public function toggleFrameTemplate(Request $request, PhotoBoothFrameTemplate $frameTemplate)
    {
        $this->ensureAdmin($request);
        $frameTemplate->update(['is_active' => ! $frameTemplate->is_active]);

        return back()->with('status', $frameTemplate->is_active ? 'Frame template is now available to guests.' : 'Frame template hidden from guests.');
    }

    public function deleteFrameTemplate(Request $request, PhotoBoothFrameTemplate $frameTemplate)
    {
        $this->ensureAdmin($request);
        Storage::disk('public')->delete($frameTemplate->image_path);
        $frameTemplate->delete();

        return back()->with('status', 'Frame template deleted. Existing downloaded prints are not affected.');
    }

    public function deleteCapture(Request $request, PhotoBoothCapture $capture)
    {
        $this->ensureAdmin($request);
        Storage::disk('local')->delete($capture->media_path);
        $capture->delete();

        return back()->with('status', 'Capture and private media file deleted.');
    }

    public function toggleCapture(Request $request, PhotoBoothCapture $capture)
    {
        $this->ensureAdmin($request);
        $capture->update(['show_in_gallery' => ! $capture->show_in_gallery]);

        return back()->with('status', 'Gallery visibility updated.');
    }

    private function ensureAdmin(Request $request): void
    {
        abort_unless($request->session()->get('photobooth_admin'), 403, 'Host administrator login required.');
    }

    private function validateEvent(Request $request, bool $creating): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:140'],
            'venue' => ['nullable', 'string', 'max:180'],
            'starts_at' => ['nullable', 'date'],
            'welcome_title' => ['nullable', 'string', 'max:140'],
            'welcome_message' => ['nullable', 'string', 'max:2000'],
            'welcome_media_url' => ['nullable', 'url', 'max:500'],
            'theme_color' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'background_color' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'overlay_text' => ['nullable', 'string', 'max:140'],
            'overlay_font' => ['required', 'in:Inter,Arial,Georgia,monospace'],
            'props_notes' => ['nullable', 'string', 'max:5000'],
            'gallery_pin' => [$creating ? 'required' : 'nullable', 'string', 'min:4', 'max:100'],
            'hands_free_enabled' => ['nullable', 'boolean'],
            'face_stability_seconds' => ['nullable', 'integer', 'between:1,5'],
            'countdown_seconds' => ['nullable', 'integer', 'between:2,5'],
            'idle_reset_seconds' => ['nullable', 'integer', 'between:60,600'],
            'camera_facing_mode' => ['nullable', 'in:user,environment'],
            'voice_commands_enabled' => ['nullable', 'boolean'],
            'wake_lock_enabled' => ['nullable', 'boolean'],
        ]);
    }

    /**
     * @return array{enabled: bool, face_stability_seconds: int, countdown_seconds: int, idle_reset_seconds: int, camera_facing_mode: string, voice_commands_enabled: bool, wake_lock_enabled: bool}
     */
    private function handsFreeSettings(Request $request): array
    {
        return [
            'enabled' => $request->boolean('hands_free_enabled', true),
            'face_stability_seconds' => $request->integer('face_stability_seconds', 2),
            'countdown_seconds' => $request->integer('countdown_seconds', 3),
            'idle_reset_seconds' => $request->integer('idle_reset_seconds', 180),
            'camera_facing_mode' => $request->input('camera_facing_mode', 'user'),
            'voice_commands_enabled' => $request->boolean('voice_commands_enabled'),
            'wake_lock_enabled' => $request->boolean('wake_lock_enabled', true),
        ];
    }

    private function uniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'event';
        $slug = $base;
        $n = 2;
        while (PhotoBoothEvent::where('slug', $slug)->exists()) {
            $slug = $base.'-'.$n++;
        }

        return $slug;
    }
}
