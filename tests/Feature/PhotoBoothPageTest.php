<?php

namespace Tests\Feature;

use App\Models\PhotoBoothEvent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PhotoBoothPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_homepage_renders_the_snapbloom_landing_page(): void
    {
        $this->get(route('photobooth.home'))
            ->assertOk()
            ->assertSee('SnapBloom')
            ->assertSee('Little moments.')
            ->assertSee('Start your photo booth')
            ->assertSee('How it works')
            ->assertSee(route('photobooth.booth'), false);
    }

    public function test_booth_renders_capture_editor_and_production_controls(): void
    {
        $this->get(route('photobooth.booth'))
            ->assertOk()
            ->assertSee('Save & make QR')
            ->assertSee('Retake all')
            ->assertSee('Print setup')
            ->assertSee('shotReviewGrid')
            ->assertSee('Customize frame')
            ->assertSee('prepareDelay')
            ->assertSee('countdownSound')
            ->assertSee('Hands-free palm control')
            ->assertSee('cameraDevice')
            ->assertSee('liveFrameOverlay')
            ->assertSee('networkStatus')
            ->assertSee('kioskModeButton')
            ->assertSee('guestPreviewButton')
            ->assertSee('guestPreviewHud')
            ->assertSee('guestPreviewInstruction')
            ->assertSee('guestFramingGuide')
            ->assertSee('face_detection')
            ->assertSee('handsFreeSettings')
            ->assertSee('exitGuestPreviewButton')
            ->assertSee('Organizer panel')
            ->assertSee('reviewBrightness')
            ->assertSee('captionRotation')
            ->assertSee('reviewFrameTemplateGrid')
            ->assertDontSee('data-tool="frames"', false);
    }

    public function test_booth_shows_empty_live_preview_before_the_first_photo(): void
    {
        $this->get(route('photobooth.booth'))
            ->assertOk()
            ->assertSee('id="shotReview"', false)
            ->assertSee('shotReviewGrid')
            ->assertSee('0 of 4 captured');
    }

    public function test_event_booth_requires_guest_gallery_opt_in(): void
    {
        $event = PhotoBoothEvent::create([
            'slug' => 'gallery-opt-in-test',
            'title' => 'Gallery Opt-in Test',
            'gallery_enabled' => true,
            'is_active' => true,
        ]);

        $this->get(route('photobooth.event', $event->slug))
            ->assertOk()
            ->assertSee('includeInGallery')
            ->assertSee('Include in the host gallery');
    }

    public function test_saved_captures_are_private_until_the_guest_opts_in_to_gallery(): void
    {
        Storage::fake('local');
        $event = PhotoBoothEvent::create([
            'slug' => 'private-capture-test',
            'title' => 'Private Capture Test',
            'gallery_enabled' => true,
            'is_active' => true,
        ]);
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/D4sAAAAASUVORK5CYII=');

        $privateResponse = $this->postJson(route('photobooth.captures.store'), [
            'media' => UploadedFile::fake()->createWithContent('private.png', $png),
            'event_id' => $event->id,
            'mode' => 'classic',
            'metadata' => '{}',
        ])->assertCreated();

        $this->assertDatabaseHas('photo_booth_captures', [
            'token' => $privateResponse->json('token'),
            'show_in_gallery' => false,
        ]);

        $publicResponse = $this->postJson(route('photobooth.captures.store'), [
            'media' => UploadedFile::fake()->createWithContent('opted-in.png', $png),
            'event_id' => $event->id,
            'mode' => 'classic',
            'metadata' => '{}',
            'include_in_gallery' => '1',
        ])->assertCreated();

        $this->assertDatabaseHas('photo_booth_captures', [
            'token' => $publicResponse->json('token'),
            'show_in_gallery' => true,
        ]);
    }

    public function test_host_login_page_is_available(): void
    {
        $this->get(route('photobooth.admin.login'))
            ->assertOk()
            ->assertSee('Host Studio');
    }

    public function test_frame_template_library_is_available_to_logged_in_host(): void
    {
        $this->withSession(['photobooth_admin' => true])
            ->get(route('photobooth.admin.dashboard'))
            ->assertOk()
            ->assertSee('Create new event')
            ->assertSee('Event dashboard')
            ->assertSee('Custom frames')
            ->assertSee('Upload a frame');
    }

    public function test_event_dashboard_offers_a_dedicated_guest_preview_screen(): void
    {
        $event = PhotoBoothEvent::create([
            'slug' => 'guest-preview-test',
            'title' => 'Guest Preview Test',
            'is_active' => true,
        ]);

        $this->withSession(['photobooth_admin' => true])
            ->get(route('photobooth.admin.dashboard'))
            ->assertOk()
            ->assertSee('Guest preview')
            ->assertSee('Copy guest link')
            ->assertSee('data-copy-url="'.route('photobooth.event', $event->slug).'?screen=guest"', false)
            ->assertSee(route('photobooth.event', $event->slug).'?screen=guest', false);
    }

    public function test_host_can_save_hands_free_settings_for_an_event(): void
    {
        $event = PhotoBoothEvent::create([
            'slug' => 'hands-free-event',
            'title' => 'Hands Free Event',
            'theme_color' => '#e84688',
            'background_color' => '#fff7fa',
            'overlay_font' => 'Inter',
            'gallery_enabled' => true,
            'is_active' => true,
        ]);

        $this->withSession(['photobooth_admin' => true])
            ->put(route('photobooth.admin.events.update', $event), [
                'title' => $event->title,
                'theme_color' => '#e84688',
                'background_color' => '#fff7fa',
                'overlay_font' => 'Inter',
                'gallery_enabled' => '1',
                'is_active' => '1',
                'hands_free_enabled' => '1',
                'face_stability_seconds' => '3',
                'countdown_seconds' => '4',
                'idle_reset_seconds' => '120',
                'camera_facing_mode' => 'environment',
                'voice_commands_enabled' => '1',
                'wake_lock_enabled' => '1',
            ])
            ->assertRedirectToRoute('photobooth.admin.dashboard');

        $settings = $event->fresh()->hands_free_settings;
        $this->assertSame([
            'enabled' => true,
            'face_stability_seconds' => 3,
            'countdown_seconds' => 4,
            'idle_reset_seconds' => 120,
            'camera_facing_mode' => 'environment',
            'voice_commands_enabled' => true,
            'wake_lock_enabled' => true,
        ], $settings);
    }

    public function test_host_can_create_an_event_from_the_studio(): void
    {
        $payload = [
            'title' => 'Launch Party',
            'venue' => 'The Atrium',
            'theme_color' => '#e84688',
            'background_color' => '#fff7fa',
            'overlay_font' => 'Inter',
            'gallery_pin' => '836194',
            'gallery_enabled' => '1',
            'is_active' => '1',
        ];

        $this->withSession(['photobooth_admin' => true])
            ->post(route('photobooth.admin.events.store'), $payload)
            ->assertRedirectToRoute('photobooth.admin.dashboard');

        $this->assertDatabaseHas('photo_booth_events', [
            'title' => 'Launch Party',
            'slug' => 'launch-party',
            'venue' => 'The Atrium',
            'gallery_enabled' => true,
            'is_active' => true,
        ]);
    }
}
