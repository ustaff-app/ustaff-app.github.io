(() => {
  const all = (s) => [...document.querySelectorAll(s)], root = document.documentElement, press = (l, b) => l.forEach((x) => x.setAttribute('aria-pressed', x === b));
  const hues = all('[data-hue]');
  function paint(hue) {
    root.dataset.c = hue; press(hues, hues.find((b) => b.dataset.hue === hue));
    all('[data-pet]').forEach((i) => { i.src = `./img/${i.dataset.pet}-${hue}.webp`; });
  }
  hues.forEach((b) => b.addEventListener('click', () => { paint(b.dataset.hue); try { localStorage.setItem('utool-hue', b.dataset.hue); } catch {} }));
  if (hues.length) paint(hues.some((b) => b.dataset.hue === root.dataset.c) ? root.dataset.c : 'violet');

  const words = ['Теперь я с тобой!', 'Ты лучший!', 'Отлично справился!', 'Не спишь? Я с тобой!', 'Мята: админ, помоги', 'Ура, ещё одна жалоба!'];
  let n = 0;
  all('.pet').forEach((p) => p.addEventListener('click', () => { p.querySelector('.bubble').textContent = words[n++ % words.length]; }));

  const asks = all('.ask button'), id = (x) => document.getElementById(x);
  asks.forEach((b) => b.addEventListener('click', () => { press(asks, b); id('q').textContent = b.dataset.q; id('a').textContent = b.dataset.a; id('rule').textContent = b.dataset.rule; }));
})();
