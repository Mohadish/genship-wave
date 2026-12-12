// the gate: takes the key from the link, hands it to the worker, opens the game. The key is not in this site.
(async () => {
  const word = t => { document.getElementById('word').textContent = t; };
  const ask = () => {
    const f = document.getElementById('enter'); f.hidden = false; const box = document.getElementById('link'); box.focus();
    f.addEventListener('submit', e => {
      e.preventDefault(); const t = box.value.trim(), k = /(?:^|#k=)([A-Za-z0-9_-]{43})$/.exec(t);
      if (!k) { document.getElementById('bad').hidden = false; return; }
      let q = ''; try { const u = new URL(t); if (u.origin === location.origin && u.pathname.replace(/[^/]*$/, '') === location.pathname.replace(/[^/]*$/, '')) q = u.search; } catch (x) { /* a bare key */ }
      location.replace(location.pathname + q + '#k=' + k[1]); if (!q) location.reload();
    });
  };
  const hash = location.hash, isLink = hash.startsWith('#k'), found = /^#k=([A-Za-z0-9_-]{43})$/.exec(hash);
  let q = location.search; try { if (!q) q = sessionStorage.getItem('genship-wave.q') || ''; sessionStorage.removeItem('genship-wave.q'); } catch (e) { /* no storage */ }
  addEventListener('hashchange', () => { if (location.hash.startsWith('#k')) location.reload(); });
  if (hash) history.replaceState(null, '', location.pathname);
  if (isLink && !found) { ask(); return word('This link is cut short or mistyped. Copy the whole link.'); }
  if (!('serviceWorker' in navigator) || typeof DecompressionStream === 'undefined' || !window.crypto || !crypto.subtle)
    return word('This browser cannot open the game. Use an up-to-date browser in a normal window (not a private one).');
  let back = false;
  try { back = sessionStorage.getItem('genship-wave.back') === '1'; sessionStorage.removeItem('genship-wave.back'); } catch (e) { /* no storage */ }
  try {
    await navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' });
    const reg = await navigator.serviceWorker.ready;
    const said = await new Promise(done => {
      const ch = new MessageChannel(), late = setTimeout(() => done('late'), 30000);
      ch.port1.onmessage = e => { clearTimeout(late); done(e.data); };
      reg.active.postMessage({ key: found ? found[1] : null }, [ch.port2]);
    });
    if (said === 'none') { ask(); return word('This game is private. Paste your link to open it.'); }
    if (said === 'wrong') { ask(); return word('This link does not open this game.'); }
    if (said !== 'ok') return word('Could not reach the game. Check the internet and reload.');
    if (found) { try { localStorage.setItem('genship-wave.k', found[1]); } catch (e) { /* no storage: the invite link will lack the key */ } }
    if (back) { word('Ready.'); const o = document.getElementById('open'); o.href = 'play.html' + q; o.hidden = false; return; }   // came back from a reload that went round the worker: no loop
    location.replace('play.html' + q);
  } catch (e) {
    word('This browser blocked the game. Use a normal window (not a private one) and reload.');
  }
})();
