CH({
  id: 'webtools', title: 'Web tools & SSRF safety',
  segs: [
    { hi: 'अब tools की दुनिया। पहला: web_search। यह Exa से चलता है, और Exa न चले तो Serper fallback बनता है। Results के साथ images की gallery भी मिलती है, और बेकार images छान दी जाती हैं।', en: 'Now the tools. web_search uses Exa with Serper as fallback, plus an image gallery with junk images filtered out.' },
    { hi: 'Search providers पर circuit breaker लगा है। लगातार चार बार फेल हो, तो वह provider तीस second के लिए बंद। ताकि हम बार-बार टूटे दरवाज़े पर दस्तक न दें।', en: 'A circuit breaker guards the providers: after 4 straight failures one is paused for 30 seconds, so we stop knocking on a broken door.' },
    { hi: 'दूसरा: web_scrape, तीन स्तरों में। पहले सीधा fetch और Readability से पढ़ना। न चले तो Firecrawl। फिर भी न चले तो Jina का reader। नतीजा तीन हज़ार अक्षर तक काटा जाता है, और response दो MB तक।', en: 'web_scrape has three tiers: fetch plus Readability, then Firecrawl, then Jina\'s reader. Output is capped at 3,000 characters, responses at 2 MB.' },
    { hi: 'तीसरा: web_crawl, जो एक site के अधिकतम दस पन्ने पढ़ता है, गहराई तीन तक। और user के message में URLs हों, तो पाँच तक अपने आप पढ़ लिए जाते हैं। Link preview cheerio से OG metadata निकालता है।', en: 'web_crawl reads up to 10 pages, depth 3. URLs in your message are auto-read, up to 5. Link previews pull OG metadata with cheerio.' },
    { hi: 'इन सबमें सबसे जरूरी है सुरक्षा: SSRF। कोई ऐसा URL दे सकता है जो हमारे ही internal network की तरफ ले जाए, जैसे 127.0.0.1, या 169.254.169.254, जो cloud का metadata पता है।', en: 'The key risk is SSRF: a user could supply a URL that points at our own internal network, like 127.0.0.1 or the cloud metadata address 169.254.169.254.' },
    { hi: 'इसलिए assertSafePublicUrl है। सिर्फ http या https, कोई credentials नहीं, blocked hostnames, और private IP ranges बंद: 10, 127, 169.254, 172.16, 192.168 और IPv6 के prefixes। फिर DNS resolve करके दोबारा जाँचा जाता है।', en: 'assertSafePublicUrl allows only http/https, no credentials, blocks private hostnames and IP ranges (10/8, 127/8, 169.254/16, 172.16/12, 192.168/16), and re-checks after DNS.' },
    { hi: 'और DNS pinning: safeFetch उसी जाँचे हुए IP से जुड़ता है, ताकि जाँच के बाद DNS बदलकर धोखा न दिया जा सके। इसे DNS rebinding हमला कहते हैं, और यह उसी का इलाज है।', en: 'And DNS pinning: safeFetch connects to the very IP it verified, defeating DNS rebinding tricks after the check.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('ag', 90, 340, 320, 150, { color: 'orange', label: 'agent', fs: 44, at: T(0, 0.05) });
    S.box('ws', 560, 340, 380, 150, { color: 'blue', label: 'web_search', icon: 'search', fs: 40, at: T(0, 0.2) });
    S.box('ex', 1120, 230, 300, 110, { color: 'teal', label: 'Exa', fs: 40, at: T(0, 0.45) }); S.box('sp', 1120, 490, 300, 110, { color: 'gray', label: 'Serper', sub: 'fallback', fs: 40, at: T(0, 0.6) });
    S.arrow('a1', 'ag@r', 'ws@l', { at: T(0, 0.15) }); S.arrow('a2', 'ws@r', 'ex@l', { at: T(0, 0.4), mode: 'elbow' }); S.arrow('a3', 'ws@r', 'sp@l', { at: T(0, 0.55), mode: 'elbow', dashed: true });
    S.box('gl', 1580, 340, 260, 150, { color: 'pink', label: 'image gallery', icon: 'images', fs: 30, at: T(0, 0.78) }); S.arrow('a4', 'ex@r', 'gl@l', { at: T(0, 0.75), mode: 'elbow' });
    S.hideAll(T(1, 0) - 0.1);
    S.box('cl', 90, 330, 360, 170, { color: 'green', label: 'CLOSED', sub: 'normal calls', fs: 44, at: T(1, 0.06) });
    S.box('op', 650, 330, 360, 170, { color: 'red', label: 'OPEN', sub: 'paused 30 s', fs: 44, at: T(1, 0.4) });
    S.box('ht', 1210, 330, 360, 170, { color: 'yellow', label: 'HALF-OPEN', sub: 'a trial call', fs: 40, at: T(1, 0.7) });
    S.arrow('b1', 'cl@r', 'op@l', { at: T(1, 0.3), label: '4 failures', ly: -34 }); S.arrow('b2', 'op@r', 'ht@l', { at: T(1, 0.6), label: '30 s', ly: -34 });
    S.arrow('b3', 'ht@b', 'cl@b', { at: T(1, 0.85), mode: 'elbow', mid: 640, color: 'green', label: 'success', ly: 36 });
    S.hideAll(T(2, 0) - 0.1);
    window.LIB.row(S, 280, 90, 480, 180, 100, [{ id: 'f1', label: '1. fetch + Readability', sub: 'fast, free', color: 'green', fs: 34 }, { id: 'f2', label: '2. Firecrawl', sub: 'if tier 1 fails', color: 'orange', fs: 38 }, { id: 'f3', label: '3. Jina reader', sub: 'r.jina.ai', color: 'violet', fs: 38 }], T(2, 0.08), du[2] * 0.2);
    S.box('cp', 400, 620, 520, 100, { shape: 'pill', color: 'yellow', label: 'cap: 3,000 chars', fs: 34, at: T(2, 0.75) }); S.box('mb', 1040, 620, 520, 100, { shape: 'pill', color: 'yellow', label: 'response: 2 MB max', fs: 34, at: T(2, 0.85) });
    S.hideAll(T(3, 0) - 0.1);
    S.box('wc', 90, 240, 520, 190, { color: 'blue', label: 'web_crawl', sub: 'up to 10 pages, depth 3', icon: 'network', fs: 46, at: T(3, 0.06) });
    S.box('au', 90, 520, 520, 190, { color: 'green', label: 'URLs in your message', sub: 'auto-read, up to 5', icon: 'link', fs: 40, at: T(3, 0.3) });
    S.box('lp', 840, 380, 700, 210, { color: 'pink', label: 'Link preview', sub: 'OG title, image, description (cheerio, 5 MB)', fs: 48, sfs: 26, at: T(3, 0.6) });
    S.hideAll(T(4, 0) - 0.1);
    S.box('us', 90, 340, 360, 170, { color: 'red', label: 'sneaky URL', sub: 'http://169.254.169.254/', fs: 40, sfs: 22, at: T(4, 0.06) });
    S.box('sv', 560, 340, 360, 170, { color: 'violet', label: 'our server', fs: 44, at: T(4, 0.3) });
    S.box('in', 1260, 240, 520, 370, { color: 'green', label: 'internal network', sub: 'database, metadata, private services', fs: 44, sfs: 26, at: T(4, 0.55), dashed: true });
    S.arrow('s1', 'us@r', 'sv@l', { at: T(4, 0.25) }); S.arrow('s2', 'sv@r', 'in@l', { at: T(4, 0.5), color: 'red', label: 'must not happen', ly: -50 });
    S.hideAll(T(5, 0) - 0.1);
    ['http or https only', 'no credentials in URL', 'blocked hostnames', 'private IPs blocked', 'DNS resolved, then checked again'].forEach((t, i) => { S.box('ck' + i, 100, 200 + i * 125, 760, 95, { shape: 'pill', color: 'green', label: t, fs: 34, at: T(5, 0.06 + i * 0.1), dur: 0.45 }); S.glyph('cg' + i, 'check', 890, 216 + i * 125, 52, T(5, 0.1 + i * 0.1)); });
    S.table('ip', 1100, 230, 720, 'blocked ranges', ['10.0.0.0/8', '127.0.0.0/8', '169.254.0.0/16', '172.16.0.0/12', '192.168.0.0/16', 'IPv6 private prefixes'], { color: 'red', at: T(5, 0.5), fs: 28 });
    S.hideAll(T(6, 0) - 0.1);
    S.box('dn', 90, 340, 360, 150, { color: 'blue', label: 'DNS lookup', sub: 'example.com = 93.x.x.x', fs: 38, at: T(6, 0.06) });
    S.box('vf', 620, 340, 360, 150, { color: 'green', label: 'verified: public', fs: 40, at: T(6, 0.25) });
    S.box('pn', 1150, 340, 660, 150, { color: 'violet', label: 'connect to that exact IP', sub: 'safeFetch (DNS pinning)', fs: 42, at: T(6, 0.5) });
    S.arrow('d1', 'dn@r', 'vf@l', { at: T(6, 0.2) }); S.arrow('d2', 'vf@r', 'pn@l', { at: T(6, 0.45) });
    S.note('rb', 480, 620, 960, 'Blocks DNS rebinding: the address cannot change after the check.', { at: T(6, 0.8), color: 'yellow' });
  }
});
