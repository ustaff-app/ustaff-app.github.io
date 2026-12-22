(() => {
  const all = (s) => [...document.querySelectorAll(s)], root = document.documentElement, press = (l, b) => l.forEach((x) => x.setAttribute('aria-pressed', x === b));
  const hues = all('[data-hue]');
  function paint(hue) {
    root.dataset.c = hue; press(hues, hues.find((b) => b.dataset.hue === hue));
    all('[data-pet]').forEach((i) => { i.src = `./img/${i.dataset.pet}-${hue}.webp`; });
  }
  hues.forEach((b) => b.addEventListener('click', () => { paint(b.dataset.hue); try { localStorage.setItem('utool-hue', b.dataset.hue); } catch {} }));
  if (hues.length) paint(hues.some((b) => b.dataset.hue === root.dataset.c) ? root.dataset.c : 'violet');

  // Шапка: гостю кнопка «Войти», вошедшему ник и меню. Данные кладёт account.js, доступ по ним не проверяется.
  const make = (t, props, ...kids) => { const x = Object.assign(document.createElement(t), props); x.append(...kids); return x; };
  const guestLink = document.getElementById('me');
  window.ustaffOut = () => { try { localStorage.removeItem('ustaff-account'); localStorage.removeItem('ustaff-me'); } catch {} location.href = './account.html'; };
  window.ustaffBar = () => {
    let me = null; try { me = localStorage.getItem('ustaff-account') && JSON.parse(localStorage.getItem('ustaff-me')); } catch {}
    const now = document.getElementById('me'); if (!me?.login) { if (now !== guestLink) now.replaceWith(guestLink); return; }
    const name = me.nick || me.login, item = (text, href) => make('a', { href, textContent: text });
    const box = make('details', { id: 'me', className: 'me' }, make('summary', {}, make('span', { className: 'ava', textContent: name[0].toUpperCase() }), make('span', { className: 'me-name', textContent: name })),
      make('div', { className: 'me-menu' }, make('b', { textContent: name }), make('small', { textContent: me.owner ? 'Владелец' : me.wait ? 'Подписка неактивна' : me.rank ? `${me.rank} lvl` : `@${me.login}` }),
        item('Профиль', './profile.html'), ...(me.owner ? [item('Админка', './admin.html')] : []), make('button', { type: 'button', textContent: 'Выйти', onclick: window.ustaffOut })));
    now.replaceWith(box);
  };
  window.ustaffBar();
  const shut = () => document.querySelector('.me[open]')?.removeAttribute('open');
  document.addEventListener('click', (e) => { if (!e.target.closest('.me') || e.target.closest('.me-menu a')) shut(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('.me[open]')) { shut(); document.querySelector('.me summary').focus(); } });

  const words = ['Теперь я с тобой!', 'Ты лучший!', 'Отлично справился!', 'Не спишь? Я с тобой!', 'Мята: админ, помоги', 'Ура, ещё одна жалоба!'];
  let n = 0;
  all('.pet').forEach((p) => p.addEventListener('click', () => { p.querySelector('.bubble').textContent = words[n++ % words.length]; }));

})();
