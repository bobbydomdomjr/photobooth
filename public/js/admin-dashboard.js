document.addEventListener('DOMContentLoaded', () => {
    const dialog = document.querySelector('#eventCreateDialog');
    const toast = document.querySelector('#hostToast');
    const form = document.querySelector('#createEventForm');
    const showToast = (message) => { if (toast) { toast.textContent = message; toast.classList.add('is-visible'); window.setTimeout(() => toast.classList.remove('is-visible'), 3000); } };
    document.querySelectorAll('[data-open-event-dialog]').forEach((button) => button.addEventListener('click', () => dialog?.showModal()));
    document.querySelectorAll('[data-close-event-dialog]').forEach((button) => button.addEventListener('click', () => dialog?.close()));
    dialog?.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    document.querySelector('[data-toggle-frame-form]')?.addEventListener('click', (button) => { const upload = document.querySelector('#frameUploadForm'); if (upload) { upload.hidden = !upload.hidden; button.textContent = upload.hidden ? 'Upload a frame' : 'Close upload'; if (!upload.hidden) upload.querySelector('input')?.focus(); } });
    document.querySelectorAll('[data-copy-url]').forEach((button) => button.addEventListener('click', async () => { try { await navigator.clipboard.writeText(button.dataset.copyUrl); showToast('Booth link copied to your clipboard.'); } catch { showToast('Copy the booth link from your browser address bar.'); } }));
    document.querySelector('.reveal-pin')?.addEventListener('click', (button) => { const input = document.querySelector('#newEventPin'); if (input) { input.type = input.type === 'password' ? 'text' : 'password'; button.textContent = input.type === 'password' ? 'Show' : 'Hide'; } });
    const templates = { wedding: ['Wedding Celebration', 'Love looks good on you.', 'A LOVE STORY', '#a56a7a', '#fff9f2'], birthday: ['Birthday Celebration', 'Make a wish. Strike a pose.', 'BIRTHDAY MAGIC', '#e84688', '#fff4f8'], corporate: ['Company Celebration', 'Celebrate the team.', 'MAKING MEMORIES', '#334b7d', '#f5f7fb'] };
    document.querySelectorAll('[data-event-template]').forEach((button) => button.addEventListener('click', () => { const values = templates[button.dataset.eventTemplate]; if (!values || !form) return; ['title', 'welcome_title', 'overlay_text', 'theme_color', 'background_color'].forEach((name, index) => { form.querySelector(`[name="${name}"]`).value = values[index]; }); form.querySelector('.create-advanced').open = true; button.parentElement.querySelectorAll('button').forEach((item) => item.classList.toggle('active', item === button)); }));
    if (document.querySelector('.alert.error') && dialog) dialog.showModal();
});
