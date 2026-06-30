// test/runner.js
export function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}
export function assertEqual(a, b, msg) {
  const as = JSON.stringify(a), bs = JSON.stringify(b);
  if (as !== bs) throw new Error(msg || `expected ${bs}, got ${as}`);
}
export function runTests(tests) {
  const out = document.getElementById('output');
  let pass = 0, fail = 0;
  for (const [name, fn] of tests) {
    try { fn(); out.innerHTML += `<span class="ok">✓ ${name}</span>\n`; pass++; }
    catch(e) { out.innerHTML += `<span class="err">✗ ${name}: ${e.message}</span>\n`; fail++; }
  }
  out.innerHTML += `\n<b>${pass} passou, ${fail} falhou</b>`;
}
