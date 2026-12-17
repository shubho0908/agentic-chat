CH({
  id: 'models', title: 'Model catalog & policy',
  segs: [
    { hi: 'कौन से models चलेंगे, यह हम hard-code नहीं करते। हम models.dev से एक live catalog लाते हैं, जो हर छह घंटे में refresh होता है।', en: 'We do not hard-code models. A live catalog from models.dev refreshes every six hours.' },
    { hi: 'फिर filters लगते हैं: generation पाँच या उससे ऊपर, image input support, tool calling, reasoning efforts, और deprecated या alpha models बाहर।', en: 'Then filters: generation 5 or newer, image input, tool calling, reasoning efforts; deprecated and alpha models are out.' },
    { hi: 'उसके बाद OpenAI से पूछते हैं कि इस user की key कौन से models देख सकती है। दोनों का intersection ही picker में दिखता है। यह दस मिनट cache होता है, तीन second के timeout के साथ।', en: 'Then we ask OpenAI which models this user\'s key can list. The intersection goes to the picker, cached 10 minutes, 3-second timeout.' },
    { hi: 'Picker हर tier का सबसे नया model दिखाता है। और हर model के लिए जो reasoning effort allowed है, वही विकल्प मिलते हैं।', en: 'The picker shows the newest model per tier, with only the reasoning efforts that model allows.' },
    { hi: 'Model policy के नियम: GPT-5 और ऊपर के models में temperature नहीं भेजते। GPT-6 family में tools के लिए Responses API चाहिए। और server हर request पर model और effort दोबारा जाँचता है।', en: 'Policy: no temperature for GPT-5+, GPT-6 needs the Responses API for tools, and the server re-validates model and effort on every request.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('md', 100, 340, 380, 150, { color: 'teal', label: 'models.dev', sub: 'public model list', icon: 'globe', fs: 38, at: T(0, 0.1) });
    S.box('cat', 640, 320, 360, 190, { shape: 'db', color: 'green', label: 'live catalog', sub: 'cached', fs: 36, at: T(0, 0.4) });
    S.box('clk', 1160, 340, 340, 150, { color: 'yellow', label: 'refresh', sub: 'every 6 hours', icon: 'clock', fs: 38, at: T(0, 0.65) });
    S.arrow('m1', 'md@r', 'cat@l', { at: T(0, 0.3), flow: true }); S.arrow('m2', 'clk@l', 'cat@r', { at: T(0, 0.6), dashed: true });
    S.hideAll(T(1, 0) - 0.1);
    ['generation 5 or newer', 'accepts image input', 'supports tool calls', 'has reasoning efforts'].forEach((t, i) => { S.box('fk' + i, 160, 220 + i * 110, 560, 86, { shape: 'pill', color: 'green', label: t, fs: 30, at: T(1, 0.08 + i * 0.14), dur: 0.45 }); S.glyph('fc' + i, 'check', 750, 236 + i * 110, 50, T(1, 0.12 + i * 0.14)); });
    ['deprecated', 'alpha', 'chat / latest / preview / pro tiers'].forEach((t, i) => { S.box('fx' + i, 1000, 260 + i * 110, 700, 86, { shape: 'pill', color: 'red', label: 'out: ' + t, fs: 28, at: T(1, 0.6 + i * 0.1), dur: 0.45 }); });
    S.hideAll(T(2, 0) - 0.1);
    S.box('v1', 380, 250, 520, 420, { shape: 'ellipse', color: 'teal', container: true, at: T(2, 0.1), fillOp: 0.55 }); S.txt('vl1', 560, 470, 'catalog', { size: 34, align: 'c', at: T(2, 0.2) });
    S.box('v2', 760, 250, 520, 420, { shape: 'ellipse', color: 'orange', container: true, at: T(2, 0.3), fillOp: 0.55 }); S.txt('vl2', 1110, 470, "your key's models", { size: 34, align: 'c', at: T(2, 0.4) });
    S.txt('vc', 830, 760, 'picker shows only this overlap', { size: 36, align: 'c', at: T(2, 0.6), color: 'red' }); S.mark('vm', [775, 400, 110, 140], 'ellipse', T(2, 0.65), { color: 'red', pad: 10 });
    S.note('vn', 1400, 300, 400, 'cached 10 min, 3 s timeout', { at: T(2, 0.8), color: 'yellow' });
    S.hideAll(T(3, 0) - 0.1);
    ['small tier', 'medium tier', 'large tier'].forEach((t, i) => S.box('pk' + i, 160, 250 + i * 150, 600, 120, { color: ['blue', 'violet', 'orange'][i], label: t + ': newest model', fs: 32, at: T(3, 0.08 + i * 0.15) }));
    ['low', 'medium', 'high'].forEach((t, i) => S.box('ef' + i, 960 + i * 270, 330, 240, 120, { shape: 'pill', color: ['green', 'yellow', 'red'][i], label: t, sub: 'effort', fs: 36, at: T(3, 0.5 + i * 0.12), dur: 0.5 }));
    S.txt('eft', 1170, 280, 'reasoning effort', { size: 34, align: 'c', at: T(3, 0.45) });
    S.hideAll(T(4, 0) - 0.1);
    S.code('pol', 300, 220, 1300, [{ s: 'if (model.generation >= 5) delete params.temperature', hl: true, at: T(4, 0.2) }, 'if (model.family === "gpt-6") api = "responses"', 'validateRequestedModel(model, userKey)', 'validateReasoningEffort(model, effort)'], { title: 'modelPolicy (simplified)', at: T(4, 0.05), fs: 30 });
  }
});
