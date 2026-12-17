CH({
  id: 'auth', title: 'Login & your own API key',
  segs: [
    { hi: 'Login Better-Auth से होता है, Google OAuth के साथ। यह हमारे ही server और हमारे ही Postgres में चलता है। कोई बाहरी auth सेवा नहीं, इसलिए कोई अलग bill नहीं।', en: 'Login uses Better-Auth with Google OAuth, running on our own server and Postgres. No external auth bill.' },
    { hi: 'इसकी कीमत: MFA यानी दो-स्तरीय सुरक्षा अभी नहीं है। हमने सरलता और कम लागत चुनी।', en: 'The cost: no multi-factor authentication yet. We chose simplicity and low cost.' },
    { hi: 'अब BYOK, यानी Bring Your Own Key। हर user अपनी OpenAI API key खुद डालता है। हम अपनी key पर सबका खर्च नहीं उठाते।', en: 'BYOK: Bring Your Own Key. Each user supplies their own OpenAI key, so we do not pay for everyone.' },
    { hi: 'Key सेव करते समय हम उसे AES-256-GCM से encrypt करते हैं। Database में सिर्फ encrypted text जाता है, iv, tag और cipher के रूप में। असली key plain text में कभी नहीं रखी जाती।', en: 'On save, the key is encrypted with AES-256-GCM. The database only stores the encrypted iv, tag and cipher.' },
    { hi: 'हर chat request पर हम उसे decrypt करते हैं, सिर्फ उसी request के लिए। Decrypt करने की secret ENCRYPTION_KEY हमारे environment में रहती है, database में नहीं।', en: 'On every chat request we decrypt it just for that request. The secret ENCRYPTION_KEY lives in the environment, not the database.' },
    { hi: 'हर बार नया OpenAI client बनाना महंगा है। इसलिए एक छोटा LRU cache है, बत्तीस clients का। Cache की key, API key का sha256 hash होती है, असली key नहीं।', en: 'Building a client each time is costly, so a small LRU cache holds 32 clients, keyed by the sha256 of the key.' },
    { hi: 'Trade-off: key encrypted है और खर्च user का है। पर server को हर request में decrypt करना पड़ता है, और ENCRYPTION_KEY खो गई तो सारी saved keys बेकार हो जाएँगी।', en: 'Trade-off: keys are encrypted and costs shift to users, but each request pays to decrypt, and losing ENCRYPTION_KEY loses every key.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('u', 100, 380, 280, 150, { color: 'blue', label: 'User', icon: 'user', fs: 38, at: T(0, 0.08) });
    S.box('g', 560, 200, 340, 130, { color: 'red', label: 'Google OAuth', icon: 'log-in', fs: 32, at: T(0, 0.3) });
    S.box('ba', 560, 400, 340, 150, { color: 'violet', label: 'Better-Auth', sub: 'on our server', icon: 'shield', fs: 36, at: T(0, 0.45) });
    S.box('db', 1100, 380, 300, 190, { shape: 'db', color: 'green', label: 'Postgres', sub: 'User, Account, Session', sfs: 19, fs: 34, at: T(0, 0.6) });
    S.arrow('l1', 'u@r', 'ba@l', { at: T(0, 0.35), label: 'sign in' }); S.arrow('l2', 'ba@t', 'g@b', { at: T(0, 0.5), both: true }); S.arrow('l3', 'ba@r', 'db@l', { at: T(0, 0.65), flow: true });
    S.note('mfa', 1480, 230, 360, 'No MFA yet. Free and simple.', { at: T(1, 0.2), color: 'yellow' }); S.glyph('mx', 'cross', 1620, 400, 60, T(1, 0.55));
    S.hideAll(T(2, 0) - 0.1);
    S.box('u2', 100, 330, 260, 130, { color: 'blue', label: 'User', icon: 'user', fs: 36, at: T(2, 0.05) });
    S.box('k', 520, 330, 380, 130, { color: 'yellow', label: 'sk-... (your key)', icon: 'key-round', fs: 32, at: T(2, 0.3) });
    S.box('oai', 1160, 315, 320, 160, { color: 'teal', label: 'OpenAI', sub: 'bills the user', icon: 'cpu', fs: 36, at: T(2, 0.6) });
    S.arrow('k1', 'u2@r', 'k@l', { at: T(2, 0.2) }); S.arrow('k2', 'k@r', 'oai@l', { at: T(2, 0.5), flow: true });
    S.hideAll(T(3, 0) - 0.1);
    S.box('in', 80, 360, 300, 110, { color: 'yellow', label: 'plain key', fs: 34, at: T(3, 0.05) });
    S.box('enc', 520, 330, 360, 170, { color: 'red', label: 'AES-256-GCM', sub: 'encrypt', icon: 'lock', fs: 38, at: T(3, 0.25) });
    S.box('col', 1020, 300, 440, 230, { shape: 'db', color: 'green', label: 'User.encryptedApiKey', sub: 'iv : tag : cipher (hex)', fs: 30, sfs: 22, at: T(3, 0.5) });
    S.arrow('e1', 'in@r', 'enc@l', { at: T(3, 0.18) }); S.arrow('e2', 'enc@r', 'col@l', { at: T(3, 0.42), flow: true });
    S.note('ek', 520, 640, 460, 'ENCRYPTION_KEY: 64 hex chars, only in the environment', { at: T(3, 0.8), color: 'red' });
    S.hideAll(T(4, 0) - 0.1);
    S.box('col2', 80, 340, 380, 190, { shape: 'db', color: 'green', label: 'encryptedApiKey', fs: 30, at: T(4, 0.05) });
    S.box('dec', 600, 340, 340, 190, { color: 'red', label: 'decrypt', sub: 'for this request only', icon: 'unlock', fs: 38, at: T(4, 0.25) });
    S.box('rq', 1080, 340, 340, 190, { color: 'violet', label: 'Chat request', icon: 'message-square', fs: 36, at: T(4, 0.45) });
    S.arrow('d1', 'col2@r', 'dec@l', { at: T(4, 0.2), flow: true }); S.arrow('d2', 'dec@r', 'rq@l', { at: T(4, 0.4), flow: true });
    S.box('envk', 600, 620, 340, 90, { shape: 'pill', color: 'yellow', label: 'ENCRYPTION_KEY (env)', fs: 26, at: T(4, 0.6) }); S.arrow('d3', 'envk@t', 'dec@b', { at: T(4, 0.7) });
    S.hideAll(T(5, 0) - 0.1);
    S.box('hash', 80, 260, 360, 120, { color: 'yellow', label: 'sha256(apiKey)', fs: 32, at: T(5, 0.05) });
    S.arrow('h1', 'hash@r', [560, 320], { at: T(5, 0.2), head: false, gap: 4 });
    for (let i = 0; i < 4; i++) S.box('lru' + i, 560 + (i % 2) * 300, 250 + Math.floor(i / 2) * 120, 270, 90, { color: 'teal', label: 'client #' + (i + 1), fs: 28, at: T(5, 0.3 + i * 0.1), dur: 0.4 });
    S.txt('lru', 560, 560, 'LRU cache: 32 OpenAI clients', { size: 36, at: T(5, 0.65) });
    S.txt('lrx', 560, 650, 'wrapped with LangSmith tracing', { size: 28, color: 'gray', at: T(5, 0.78) });
    S.hideAll(T(6, 0) - 0.1);
    S.trade('tb', 260, 250, 1400, { title: 'BYOK, keys encrypted and used per request', win: 'Users pay for their own usage. Keys are never stored in plain text.', cost: 'Decrypt on every request. Losing ENCRYPTION_KEY loses all keys.' }, { at: T(6, 0.04), winAt: T(6, 0.25), costAt: T(6, 0.6), fs: 34 });
  }
});
