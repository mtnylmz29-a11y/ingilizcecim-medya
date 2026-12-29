// Sayfa sözleşmesi: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS
const M = await import('./film.js');
await M.init();
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
window.DUR = +(Q.get('to') ?? M.DUR());
window.EV = M.EV();
window.render = t => M.frame(g, t, Q.get('kapak') === '1');
window.TEXTS = t => [];
window.READY = true;
