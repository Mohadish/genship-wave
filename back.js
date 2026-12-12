try { sessionStorage.setItem('genship-wave.back', '1'); sessionStorage.setItem('genship-wave.q', location.search); } catch (e) { /* no storage */ }
location.replace('./');
