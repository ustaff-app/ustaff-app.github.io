// Пропускает только запрос входа UStaff с этого же компьютера, адреса Google и Discord заданы жёстко
(async () => {
  const LIST = 'https://script.google.com/macros/s/AKfycbzynkA2HZqrG9tDfGwFzw4kPxBYOsH5KmExmoucK1nOS2SXgF01k0WvNRXsYSc5Txo/exec', HERE = 'https://ustaff-app.github.io/google.html', LOCAL = /^http:\/\/127\.0\.0\.1:\d{1,5}\/$/;
  const $ = (s) => document.querySelector(s), say = (t) => { $('#say').textContent = t; };
  const back = JSON.parse(sessionStorage.getItem('ustaff') || 'null');

  // Discord вернул человека сюда: меняем его ключ на одноразовый билет и отдаём программе
  if (location.hash.length > 1) {
    const h = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, '', location.pathname);
    sessionStorage.removeItem('ustaff');
    $('#go').hidden = true;
    if (!back || !LOCAL.test(back.to) || h.get('state') !== back.state) return say('Вход устарел. Нажми «Войти» в программе ещё раз.');
    const give = (x) => location.replace(back.to + '?error=' + encodeURIComponent(x));
    if (!h.get('access_token')) return give('access_denied');
    say('Проверяю, есть ли ты в составе…');
    try {
      const r = await (await fetch(LIST, { method: 'POST', body: JSON.stringify({ discord: h.get('access_token') }), signal: AbortSignal.timeout(40000) })).json();
      if (r.ticket) return give('ustaff.' + r.ticket);
      if (r.error === 'staff') return give('ustaff-staff');
    } catch { /* ниже один ответ на все сбои */ }
    return say('Discord сейчас не ответил. Нажми «Войти» в программе ещё раз через минуту.');
  }

  const q = new URLSearchParams(location.search), get = (k) => q.get(k) || '';
  if (!/^993232343395-[a-z0-9]{32}\.apps\.googleusercontent\.com$/.test(get('client_id')) || !LOCAL.test(get('redirect_uri'))) return;
  const state = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('');
  sessionStorage.setItem('ustaff', JSON.stringify({ state, to: get('redirect_uri') }));
  const d = new URL('https://discord.com/oauth2/authorize');
  for (const [k, v] of Object.entries({ client_id: '1584920488436695153', response_type: 'token', scope: 'identify', redirect_uri: HERE, state })) d.searchParams.set(k, v);
  const a = $('#go a'); a.href = d.href; a.textContent = 'Войти через Discord';

  const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  for (const k of ['client_id', 'redirect_uri', 'code_challenge', 'code_challenge_method', 'state']) u.searchParams.set(k, get(k));
  for (const [k, v] of Object.entries({ response_type: 'code', access_type: 'offline', scope: 'https://www.googleapis.com/auth/drive.file', prompt: 'consent', trigger_onepick: 'true', mimetypes: 'application/vnd.google-apps.spreadsheet' })) u.searchParams.set(k, v);
  if (get('v') !== '2') { a.href = u.href; a.textContent = 'Войти через Google'; return; } // сборки до 2.0.109 вход через Discord не понимают
  $('#google a').href = u.href; $('#google').hidden = false;
})();
