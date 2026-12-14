/* Brainy Rocket first-party page statistics. No cookies, no third parties, no personal data.
   A random id is kept in this browser's storage so repeat visits can be counted. */
(function () {
  var API = 'https://brainy-rocket-api.brainyrocket.workers.dev/events';
  var id;
  try {
    id = localStorage.getItem('br_vid');
    if (!id) {
      id = 'w_' + Array.from(crypto.getRandomValues(new Uint8Array(12)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      localStorage.setItem('br_vid', id);
    }
  } catch (e) { return; }
  if (navigator.doNotTrack === '1') return;

  function send(name, props) {
    var body = JSON.stringify({ anonId: id, source: 'site', events: [{ name: name, ts: Math.floor(Date.now() / 1000), props: props }] });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([body], { type: 'text/plain' }))) return;
      fetch(API, { method: 'POST', body: body, keepalive: true, headers: { 'Content-Type': 'text/plain' } });
    } catch (e) {}
  }

  var q = new URLSearchParams(location.search);
  var props = { path: location.pathname };
  ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (q.get(k)) props[k] = q.get(k).slice(0, 60); });
  try {
    var ref = document.referrer && new URL(document.referrer).hostname;
    if (ref && ref !== location.hostname) props.ref_host = ref.replace(/^www\./, '');
  } catch (e) {}
  props.mobile = /Mobi|Android/i.test(navigator.userAgent);
  send('page_view', props);

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a && /\/play\/?(\?|$)/.test(a.getAttribute('href'))) send('play_click', { path: location.pathname, label: (a.textContent || '').trim().slice(0, 40) });
  });
})();
