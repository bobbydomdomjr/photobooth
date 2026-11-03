<?php

use App\Http\Controllers\PhotoBoothAdminController;
use App\Http\Controllers\PhotoBoothController;
use App\Http\Controllers\PhotoBoothDeliveryController;
use Illuminate\Support\Facades\Route;

// Complete SnapBloom route file for a standard Laravel application. If your application has other custom routes, merge these route definitions and keep those routes. Do not register duplicate paths.
Route::get('/', [PhotoBoothController::class, 'home'])->name('photobooth.home');
Route::get('/booth', [PhotoBoothController::class, 'booth'])->name('photobooth.booth');
Route::get('/e/{slug}', [PhotoBoothController::class, 'event'])->name('photobooth.event');
Route::post('/api/captures', [PhotoBoothController::class, 'saveCapture'])->middleware('throttle:15,1')->name('photobooth.captures.store');
Route::get('/media/{token}', [PhotoBoothController::class, 'media'])->name('photobooth.media');
Route::get('/share/{token}', [PhotoBoothController::class, 'share'])->name('photobooth.share');
Route::post('/share/{token}/email', [PhotoBoothDeliveryController::class, 'email'])->middleware('throttle:5,1')->name('photobooth.delivery.email');
Route::post('/share/{token}/sms', [PhotoBoothDeliveryController::class, 'sms'])->middleware('throttle:5,1')->name('photobooth.delivery.sms');

Route::get('/gallery/{slug}', [PhotoBoothController::class, 'gallery'])->name('photobooth.gallery');
Route::post('/gallery/{slug}/unlock', [PhotoBoothController::class, 'unlockGallery'])->middleware('throttle:10,1')->name('photobooth.gallery.unlock');
Route::get('/slideshow/{slug}', [PhotoBoothController::class, 'slideshow'])->name('photobooth.slideshow');
Route::get('/api/events/{slug}/feed', [PhotoBoothController::class, 'feed'])->middleware('throttle:120,1')->name('photobooth.gallery.feed');

Route::get('/studio/admin', [PhotoBoothAdminController::class, 'loginForm'])->name('photobooth.admin.login');
Route::post('/studio/admin/login', [PhotoBoothAdminController::class, 'login'])->middleware('throttle:10,1')->name('photobooth.admin.authenticate');
Route::post('/studio/admin/logout', [PhotoBoothAdminController::class, 'logout'])->name('photobooth.admin.logout');
Route::get('/studio/admin/dashboard', [PhotoBoothAdminController::class, 'dashboard'])->name('photobooth.admin.dashboard');
Route::post('/studio/admin/events', [PhotoBoothAdminController::class, 'storeEvent'])->name('photobooth.admin.events.store');
Route::put('/studio/admin/events/{event}', [PhotoBoothAdminController::class, 'updateEvent'])->name('photobooth.admin.events.update');
Route::post('/studio/admin/frame-templates', [PhotoBoothAdminController::class, 'storeFrameTemplate'])->name('photobooth.admin.frames.store');
Route::post('/studio/admin/frame-templates/{frameTemplate}/toggle', [PhotoBoothAdminController::class, 'toggleFrameTemplate'])->name('photobooth.admin.frames.toggle');
Route::delete('/studio/admin/frame-templates/{frameTemplate}', [PhotoBoothAdminController::class, 'deleteFrameTemplate'])->name('photobooth.admin.frames.delete');
Route::post('/studio/admin/captures/{capture}/toggle', [PhotoBoothAdminController::class, 'toggleCapture'])->name('photobooth.admin.captures.toggle');
Route::delete('/studio/admin/captures/{capture}', [PhotoBoothAdminController::class, 'deleteCapture'])->name('photobooth.admin.captures.delete');
