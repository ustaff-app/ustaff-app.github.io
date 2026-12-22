// Три страницы: account.html вход и регистрация, profile.html профиль, admin.html заявки, люди и ключи для владельца. Права проверяет скрипт Google (список.gs), здесь только показ.
(() => {
  const LIST = 'https://script.google.com/macros/s/AKfycbzynkA2HZqrG9tDfGwFzw4kPxBYOsH5KmExmoucK1nOS2SXgF01k0WvNRXsYSc5Txo/exec', KEY = 'ustaff-account', box = document.getElementById('account'), PAGE = box.dataset.page;
  const to = (p) => location.replace(`./${p}.html`);
  const el = (t, props = {}, ...kids) => { const n = Object.assign(document.createElement(t), props); n.append(...kids.filter((k) => k !== null)); return n; };
  const day = (t) => new Date(t).toLocaleDateString('ru-RU');
  const nice = (c) => c.replace(/^(US)(.{5})(.{5})(.{5})$/, '$1-$2-$3-$4');
  const TEXT = { badlogin: 'Неверный логин или пароль.', badpass: 'Нынешний пароль не подошёл.', badkey: 'Такого ключа нет, или его уже использовали.', taken: 'Такой логин уже занят.', full: 'Сейчас слишком много заявок. Напиши в Discord: fateik.', nonick: 'Впиши ник.', badsid: 'Это не похоже на SteamID. Подойдёт STEAM_0:…, SteamID64 или ссылка на профиль с цифрами.', name: 'Логин: 3–20 знаков, английские буквы, цифры, - и _, первой идёт буква.', weak: 'Пароль: от 8 до 100 знаков.', wait: 'Слишком много попыток. Подожди час.', net: 'Сервер сейчас не ответил. Попробуй ещё раз через минуту.' };
  const say = el('p', { role: 'status' });
  const card = (h, ...kids) => el('div', { className: 'paper' }, el('h2', { textContent: h }), ...kids);
  const out = () => { localStorage.removeItem(KEY); localStorage.removeItem('ustaff-me'); window.ustaffBar?.(); if (PAGE === 'login') guest(); else to('account'); };

  async function call(q) {
    let r;
    try { r = await (await fetch(LIST, { method: 'POST', body: JSON.stringify({ web: localStorage.getItem(KEY) || 1, ...q }), signal: AbortSignal.timeout(40000) })).json(); } catch { return { error: 'net' }; }
    if (r.error === 'session') { out(); return null; }
    if (r.web) localStorage.setItem(KEY, r.web);
    return r;
  }
  // Кнопка, которая ходит на сервер: пока ждём ответ, второй раз не нажать
  // now(данные) показывает итог сразу, а ответ сервера потом его подтвердит или вернёт как было
  let busy = 0;
  function act(text, q, ask, cls = '', now) {
    const b = el('button', { type: 'button', textContent: text, className: cls });
    b.addEventListener('click', async () => {
      if (ask && !confirm(ask)) return;
      b.disabled = true; const before = last;
      if (now) { say.textContent = ''; last = structuredClone(last); now(last); draw(); } else b.textContent = 'Подожди…';
      busy++; const r = await call(q()); busy--;
      if (r?.login) { if (!busy) show(r); } // нажали ещё что-то: покажет последний ответ
      else if (r) { if (before) { last = before; draw(); } say.textContent = TEXT.net; if (!before) show(r); }
    });
    return b;
  }
  const field = (label, props) => { const i = el('input', { required: true, ...props }); return [i, el('label', {}, label, i)]; };
  const form = (text, fields, f) => {
    const b = el('button', { className: 'main', textContent: text }), n = el('form', {}, ...fields, el('div', { className: 'line' }, b));
    n.addEventListener('submit', async (e) => { e.preventDefault(); b.disabled = true; b.textContent = 'Подожди…'; say.textContent = ''; await f(b); b.disabled = false; b.textContent = text; });
    return n;
  };
  function show(r, b) {
    if (!r) return;
    if (!r.login) { if (b) b.disabled = false; say.textContent = TEXT.net; if (!box.contains(say)) box.replaceChildren(card('Аккаунт', say, el('div', { className: 'line' }, act('Повторить', () => ({}))))); return; }
    say.textContent = r.done ? 'Пароль изменён. В программе войди с новым.' : r.temp ? `Новый пароль для «${r.temp.id}»: ${r.temp.pass}. Скопируй сейчас, второй раз он не покажется.` : TEXT[r.error] || '';
    keep(r);
    if (PAGE === 'login') return to('profile');
    if (PAGE === 'admin' && !r.users) return to('profile');
    last = r;
    draw();
    if (r.temp || r.done) say.scrollIntoView({ block: 'center' });
  }
  let last;
  const draw = () => box.replaceChildren(...(PAGE === 'admin' ? admin(last) : profile(last)));
  // Последний ответ храним в браузере: страница открывается сразу, а свежие данные приходят следом
  const keep = ({ web, temp, done, error, ...r }) => { const t = JSON.stringify(r), same = t === localStorage.getItem('ustaff-me'); localStorage.setItem('ustaff-me', t); window.ustaffBar?.(); return same; };
  function profile(r) {
    const name = r.nick || r.login, fact = (k, v, note) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }), note ? el('dd', { className: 'note', textContent: note }) : null);
    return [el('div', { className: 'paper profile' }, el('div', { className: 'cover', ariaHidden: 'true' }),
      el('div', { className: 'who' }, el('span', { className: 'ava', ariaHidden: 'true', textContent: name[0].toUpperCase() }), el('div', {}, el('h2', { textContent: name }), el('p', { className: 'chips' }, ...[`@${r.login}`, r.owner ? 'Владелец' : '', r.rank ? `${r.rank} lvl` : ''].filter(Boolean).map((t) => el('span', { textContent: t }))))),
      el('div', { className: `plan ${r.wait ? 'off' : 'on'}` }, el('div', {}, el('small', { textContent: 'Подписка' }), el('b', { textContent: r.wait ? 'Неактивна' : 'Активна' }), el('p', { textContent: r.off ? 'Доступ закрыт. Вопросы в Discord: fateik.' : r.wait ? 'Напиши свой логин в Discord: fateik, он откроет доступ. Или введи ключ, если тебе его дали.' : 'Без срока. Войди в программу с этим же логином.' })),
        r.wait ? activate() : el('a', { href: './UStaff-Setup.exe', download: '', textContent: 'Скачать программу' })),
      el('dl', {}, fact('Компьютер', r.pc ? 'Привязан' : 'Не привязан', r.pc ? 'Сменил его? Напиши fateik.' : 'Привяжется при первом входе в программу.'), fact('SteamID', r.sid || 'Не указан', ''), fact('Аккаунт создан', day(r.since), ''))),
      el('div', { className: 'paper' }, el('h2', { textContent: 'Безопасность' }), say, password(r.login, r.error === 'badpass' || r.error === 'weak' || r.error === 'wait'), el('div', { className: 'line' }, el('button', { type: 'button', textContent: 'Выйти', onclick: out })))];
  }
  // Раздел админки держим в адресе: работают «назад» и обновление страницы
  function admin(r) {
    const wait = r.users.filter((u) => u.wait && !u.off), all = r.users.filter((u) => !u.wait || u.off);
    const tabs = [['wait', 'Заявки', wait.length, () => waiting(wait)], ['admins', 'Админы', all.length, () => users(all, r.login)], ['keys', 'Ключи', r.codes.length, () => codes(r.codes, r.users)]];
    const now = tabs.find((t) => `#${t[0]}` === location.hash) || tabs[wait.length ? 0 : 1];
    return [el('nav', { className: 'tabs', ariaLabel: 'Разделы админки' }, ...tabs.map((t) => { const a = el('a', { href: `#${t[0]}` }, el('b', { textContent: t[2] }), t[1]); if (t === now) a.setAttribute('aria-current', 'page'); return a; })), say, now[3]()];
  }
  addEventListener('hashchange', () => { if (PAGE === 'admin' && last) { say.textContent = ''; box.replaceChildren(...admin(last)); } });
  function activate() {
    const [key, a] = field('Ключ', { placeholder: 'US-XXXXX-XXXXX-XXXXX', autocomplete: 'off', spellcheck: false, maxLength: 40 }), note = el('p', { role: 'status' });
    return form('Активировать', [a, note], async (k) => { const r = await call({ act: 'key', key: key.value.trim() }); note.textContent = TEXT[r?.error] || ''; if (!r?.error) show(r, k); });
  }
  function password(login, open) {
    const [old, a] = field('Нынешний пароль', { type: 'password', autocomplete: 'current-password' }), [pass, b] = field('Новый пароль', { type: 'password', autocomplete: 'new-password', minLength: 8, maxLength: 100 });
    return el('details', { open }, el('summary', { textContent: 'Сменить пароль' }), form('Сменить', [el('input', { hidden: true, autocomplete: 'username', value: login }), a, b], async (k) => show(await call({ act: 'pass', old: old.value, pass: pass.value }), k)));
  }
  const copy = (text, get) => el('button', { type: 'button', textContent: text, onclick: async (e) => { const b = e.target; await navigator.clipboard.writeText(get()); b.textContent = 'Скопировано'; } });
  const face = (t) => el('i', { className: 'ava', ariaHidden: 'true', textContent: t[0].toUpperCase() });
  const level = (n) => (n ? `${n} lvl` : 'уровень не указан');
  // Правка аккаунта. Ключу хватает подписи, кто это: остальное вписывают человеку.
  function person(text, p, q) {
    const free = q.act === 'make', [nick, a] = field(free ? 'Для кого (необязательно)' : 'Ник', { required: !free, value: p.nick || '', maxLength: 40, autocomplete: 'off', spellcheck: false }), [sid, b] = field('SteamID', { value: p.sid || '', required: false, placeholder: 'STEAM_0:1:12345678', autocomplete: 'off', spellcheck: false, maxLength: 120 });
    const rank = el('select', {}, ...['не указан', 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => el('option', { value: i, textContent: `${i ? `${n} lvl` : n}, ${i > 4 ? 'с «Автоматизацией»' : 'без «Автоматизации»'}` }))); rank.value = p.rank || 0;
    const note = el('p', { role: 'status', hidden: true });
    // При ошибке форму не перерисовываем, чтобы не пропало вписанное
    return form(text, free ? [a, note] : [a, b, el('label', {}, 'Уровень', rank), note], async (k) => { const r = await call({ ...q, nick: nick.value, sid: sid.value, rank: rank.value }); note.hidden = !r?.error; note.textContent = TEXT[r?.error] || ''; if (!r?.error) show(r, k); });
  }
  // Зарегистрировались без ключа. Логин человек называет сам, поэтому проверь, что это он.
  function waiting(list) {
    return card(`Ждут доступа: ${list.length}`, el('p', { textContent: list.length ? 'Впиши, кто это, и открой доступ. Сначала убедись, что логин назвал сам админ. «Автоматизация» в программе видна с 5 lvl.' : 'Новые аккаунты появятся здесь, доступ ты откроешь отсюда.' }),
      list.length ? el('ul', {}, ...list.map((u) => el('li', {}, face(u.id), el('span', {}, u.id, el('small', { textContent: `создан ${day(u.t)}` })), act('Отклонить', () => ({ act: 'block', id: u.id }), `Удалить заявку «${u.id}»?`, '', gone(u.id)),
        el('details', {}, el('summary', { textContent: 'Выдать доступ' }), person('Открыть доступ', u, { act: 'edit', id: u.id }))))) : null);
  }
  function codes(list, people) {
    const row = (c) => {
      const u = people.find((x) => x.id === c.user);
      return el('li', {}, face(u ? u.nick || u.id : c.nick || '?'), el('span', {}, u ? u.nick || u.id : c.nick || 'Свободный ключ', el('small', { textContent: [u ? `логин ${u.id}` : '', u ? (u.off ? 'доступ закрыт' : 'доступ открыт') : 'ещё не использован'].filter(Boolean).join(', ') }), el('code', { textContent: nice(c.code) })),
        ...(u ? [...rights(u), u.owner ? null : act('Отвязать ключ', () => ({ act: 'free', code: c.code }), `Отвязать ключ от «${u.id}»? Доступ у него закроется, а ключ получит новый код, его можно отдать другому.`)] : [copy('Копировать', () => nice(c.code))]).filter(Boolean),
        act('Удалить', () => ({ act: 'drop', code: c.code }), u ? `Удалить ключ? Доступ у «${u.id}» закроется.` : '', 'danger', (d) => { d.codes = d.codes.filter((x) => x.code !== c.code); if (u && !u.owner) man(u.id, (x) => { x.wait = x.off = true; })(d); }));
    };
    return card('Выдать ключ', el('p', { textContent: 'С ключом доступ открывается сразу. Один ключ на одного человека, все ключи одинаковые.' }), person('Создать ключ', {}, { act: 'make' }),
      el('h3', { textContent: `Все ключи: ${list.length}` }), list.length ? el('ul', {}, ...list.map(row)) : null);
  }
  const gone = (id) => (d) => { d.users = d.users.filter((u) => u.id !== id); d.codes = d.codes.filter((c) => c.user !== id); };
  const man = (id, f) => (d) => d.users.forEach((u) => { if (u.id === id) f(u); });
  // Забрать или вернуть доступ и отвязать компьютер: одни и те же кнопки у ключа и у человека
  function rights(u) {
    return [u.owner ? null : u.off ? act('Вернуть доступ', () => ({ act: 'give', id: u.id }), '', '', man(u.id, (x) => { x.wait = x.off = false; })) : act('Забрать доступ', () => ({ act: 'take', id: u.id }), `Забрать доступ у «${u.id}»? Аккаунт останется, вернуть можно в любой момент.`, '', man(u.id, (x) => { x.wait = x.off = true; })), u.pc ? act('Отвязать ПК', () => ({ act: 'reset', id: u.id }), '', '', man(u.id, (x) => { x.pc = false; })) : null];
  }
  function users(list, me) {
    return card(`Админы: ${list.length}`, el('ul', {}, ...list.map((u) => el('li', {}, face(u.nick || u.id),
      el('span', {}, u.nick || u.id, el('small', { textContent: [u.owner ? 'владелец' : '', `логин ${u.id}`, level(u.rank), u.sid || 'SteamID не указан', u.off ? 'доступ закрыт' : '', u.pc ? 'компьютер привязан' : 'компьютер не привязан'].filter(Boolean).join(', ') })),
      el('details', {}, el('summary', { textContent: 'Управлять' }), person('Сохранить', u, { act: 'edit', id: u.id }), el('div', { className: 'line' },
      ...rights(u).filter(Boolean),
      u.id === me ? null : act('Новый пароль', () => ({ act: 'temp', id: u.id }), `Сбросить пароль у «${u.id}»? Старый перестанет работать.`),
      u.id === me ? null : act('Удалить', () => ({ act: 'block', id: u.id }), `Удалить аккаунт «${u.id}» и забрать доступ?`, 'danger', gone(u.id))))))));
  }
  function guest(reg = false, code = '') {
    const [login, a] = field('Логин', { autocomplete: 'username', spellcheck: false, autocapitalize: 'none', maxLength: 20 }), [pass, b] = field('Пароль', { type: 'password', autocomplete: reg ? 'new-password' : 'current-password', minLength: 8, maxLength: 100 }), [key, c] = field('Ключ, если тебе его дали', { required: false, value: code, placeholder: 'US-XXXXX-XXXXX-XXXXX', autocomplete: 'off', spellcheck: false, maxLength: 40 });
    say.textContent = '';
    const f = form(reg ? 'Создать аккаунт' : 'Войти', reg ? [a, b, c] : [a, b], async () => {
      const r = await call({ web: 1, login: login.value, pass: pass.value, ...(reg && { new: 1, key: key.value.trim() }) });
      if (r?.web) show(r); else say.textContent = TEXT[r?.error] || TEXT.net;
    });
    f.lastChild.append(el('button', { type: 'button', textContent: reg ? 'Уже есть аккаунт' : 'Создать аккаунт', onclick: () => guest(!reg) }));
    box.replaceChildren(card(reg ? 'Новый аккаунт' : 'Вход', el('p', { textContent: reg ? 'Придумай логин и пароль, потом напиши логин в Discord: fateik, он откроет доступ. Не бери пароль от Steam, Discord или почты.' : 'Логин и пароль от аккаунта UStaff. Забыл пароль? Напиши в Discord: fateik.' }), f, say));
  }

  // Ссылка владельца из скрипта: ключ после решётки на сервер сайта не уходит, из адреса его сразу убираем
  addEventListener('hashchange', () => { if (/^#US/.test(location.hash)) location.reload(); });
  const code = location.hash.slice(1);
  if (/^US[A-Z2-9]{15}$/.test(code)) { history.replaceState(null, '', location.pathname); return guest(true, nice(code)); }
  if (!localStorage.getItem(KEY)) return PAGE === 'login' ? guest() : to('account');
  let saved = null; try { saved = JSON.parse(localStorage.getItem('ustaff-me')); } catch {}
  const ready = saved?.login && saved.since && (PAGE !== 'admin' || saved.users);
  if (ready) show(saved); else box.replaceChildren(el('p', { className: 'load', role: 'status', textContent: 'Загружаю…' }));
  if (ready && PAGE === 'login') return;
  call({}).then((r) => {
    if (!ready || !r) return show(r);
    if (!r.login) { say.textContent = 'Сервер не ответил, показываю последние данные.'; return; }
    if (busy) return;
    const same = keep(r); if (same) return;
    // Человек уже что-то заполняет: не стираем, новое покажется после его действия
    if (box.querySelector('details[open]') || box.contains(document.activeElement)) { if (r.users || PAGE !== 'admin') last = r; return; }
    show(r);
  });
})();
