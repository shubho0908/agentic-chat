CH({
  id: 'security', title: 'Security, layer by layer',
  segs: [
    { hi: 'अब security, परत दर परत। पहली परत: login। Better-Auth का session cookie, और हर route पर साफ़ जाँच कि user कौन है। बिना login कोई private data नहीं मिलता।', en: 'Security, layer by layer. First, login: a Better-Auth session cookie and an explicit who-is-this check on every route. No login, no private data.' },
    { hi: 'दूसरी परत: ownership। हर query में user का id जुड़ा रहता है। किसी और की thread, document या artifact का id पता भी हो, तो वह नहीं मिलेगा।', en: 'Second, ownership: every query carries the user id. Even if you know someone else\'s thread, document or artifact id, you will not get it.' },
    { hi: 'तीसरी परत: secrets। BYOK keys AES-256-GCM से encrypted हैं और बस request के समय खुलती हैं। Drain route का secret timingSafeEqual से जाँचा जाता है, ताकि समय से अंदाज़ा न लगे।', en: 'Third, secrets: BYOK keys are AES-256-GCM encrypted and opened per request. The drain secret is compared with timingSafeEqual so timing leaks nothing.' },
    { hi: 'चौथी परत: बाहर से आने वाला content। Web pages और tool outputs को sanitizeToolOutput साफ़ करता है, और prompt-injection जैसी पंक्तियाँ हटाई जाती हैं। SSRF से बचाव पहले देख चुके हैं।', en: 'Fourth, content from outside: sanitizeToolOutput cleans web pages and tool results and strips prompt-injection lines. SSRF defence we saw earlier.' },
    { hi: 'पाँचवीं परत: browser। Security headers, artifacts के लिए sandboxed iframe, और share करते समय निजी metadata हटाना, SAFE_METADATA_KEYS की सूची के अनुसार।', en: 'Fifth, the browser: security headers, sandboxed iframes for artifacts, and stripping private metadata when sharing, per the SAFE_METADATA_KEYS list.' },
    { hi: 'छठी परत: लिखने वाली हर कार्रवाई पर human approval, rate limits, और Jev stats सिर्फ मालिक के लिए। कोई एक परत टूटे, तो बाकी बचाती हैं। यही defence in depth है।', en: 'Sixth: human approval on every write action, rate limits, and owner-only Jev stats. If one layer breaks, the others hold. That is defence in depth.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('u', 90, 330, 330, 170, { color: 'blue', label: 'user', icon: 'user', fs: 46, at: T(0, 0.06) }); S.box('ck', 600, 330, 400, 170, { color: 'green', label: 'session cookie', sub: 'Better-Auth', fs: 40, at: T(0, 0.28) }); S.box('rt', 1200, 330, 400, 170, { color: 'violet', label: 'route: who?', sub: 'checks every time', fs: 42, at: T(0, 0.5) });
    S.arrow('a1', 'u@r', 'ck@l', { at: T(0, 0.25) }); S.arrow('a2', 'ck@r', 'rt@l', { at: T(0, 0.46) }); S.box('no', 1200, 620, 400, 110, { shape: 'pill', color: 'red', label: 'no login: 401', fs: 36, at: T(0, 0.75) });
    S.hideAll(T(1, 0) - 0.1);
    S.code('q', 90, 250, 1000, ['SELECT * FROM thread', 'WHERE id = $1', '  AND user_id = $2   -- always'], { title: 'every query', at: T(1, 0.08), fs: 32, hl: 2 });
    S.box('ot', 1260, 280, 540, 200, { color: 'red', label: "someone else's id", sub: 'returns nothing', fs: 42, at: T(1, 0.5) }); S.glyph('x1', 'cross', 1530, 560, 80, T(1, 0.75));
    S.hideAll(T(2, 0) - 0.1);
    S.box('bk', 90, 280, 520, 190, { color: 'red', label: 'BYOK key', sub: 'AES-256-GCM', icon: 'key', fs: 46, at: T(2, 0.06) }); S.box('dr', 760, 280, 520, 190, { color: 'orange', label: 'drain secret', sub: 'timingSafeEqual', fs: 46, at: T(2, 0.4) });
    S.box('nt', 1430, 280, 400, 190, { color: 'gray', label: 'never logged', fs: 42, at: T(2, 0.7) });
    S.hideAll(T(3, 0) - 0.1);
    S.box('wb', 90, 330, 380, 170, { color: 'teal', label: 'web page / tool output', fs: 34, at: T(3, 0.06) }); S.box('sn', 700, 330, 440, 170, { color: 'red', label: 'sanitizeToolOutput', sub: 'strips injection', fs: 38, at: T(3, 0.3) }); S.box('md', 1370, 330, 440, 170, { color: 'orange', label: 'model sees clean text', fs: 36, at: T(3, 0.6) });
    S.arrow('s1', 'wb@r', 'sn@l', { at: T(3, 0.25) }); S.arrow('s2', 'sn@r', 'md@l', { at: T(3, 0.55) });
    S.hideAll(T(4, 0) - 0.1);
    ['security headers', 'sandboxed iframe', 'share: safe keys only'].forEach((t, i) => S.box('br' + i, 100 + i * 600, 300, 560, 200, { color: ['red', 'violet', 'green'][i], label: t, fs: 44, at: T(4, 0.08 + i * 0.22) }));
    S.hideAll(T(5, 0) - 0.1);
    ['login', 'ownership', 'encryption', 'sanitising', 'browser', 'approval'].forEach((t, i) => S.box('ly' + i, 100 + (i % 3) * 590, 220 + Math.floor(i / 3) * 230, 540, 160, { color: ['blue', 'violet', 'red', 'teal', 'green', 'orange'][i], label: t, fs: 46, at: T(5, 0.05 + i * 0.1), dur: 0.5 }));
    S.box('dd', 450, 700, 1020, 110, { shape: 'pill', color: 'yellow', label: 'one layer breaks, the rest hold', fs: 38, at: T(5, 0.75) });
  }
});
