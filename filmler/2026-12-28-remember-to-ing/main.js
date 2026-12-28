// Sayfa sözleşmesi: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS
const M = await import('./film.js');
await M.init();
const Q = new URLSearchParams(location.search);
window.DUR = +(Q.get('to') ?? M.DUR());
window.EV = M.EV();
window.render = t => M.frame(t, Q.get('kapak') === '1');
window.TEXTS = t => [];
window.READY = true;
