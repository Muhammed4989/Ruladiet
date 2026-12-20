(() => {
  const byId = id => document.getElementById(id);
  const form = byId('cost');
  const format = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 });
  const number = id => byId(id).valueAsNumber;

  function calculate() {
    const ready = form.checkValidity();
    const need = number('need');
    const lines = [];
    for (let i = 0; i < 2; i++) {
      const price = number('p' + i);
      const weight = number('w' + i);
      byId('unit' + i).textContent = ready ? format.format(price * 100 / weight) + ' لكل ١٠٠ غرام' : '';
      if (!ready) continue;
      // Avoid counting a spare can when decimal weights divide exactly.
      const ratio = need / weight;
      const quantity = Math.max(1, Math.ceil(ratio - Number.EPSILON * ratio));
      const spare = Math.max(0, quantity * weight - need);
      lines.push((i ? 'الثانية' : 'الأولى') + ' · عدد العبوات ' + format.format(quantity)
        + '، المبلغ ' + format.format(quantity * price) + '، المتبقّي ' + format.format(spare) + ' غرام');
    }
    byId('answer').textContent = ready ? lines.join('\n') : 'أدخلي الأسعار والأوزان، وتأكدي من أن الوزن أكبر من صفر.';
  }

  form.addEventListener('input', calculate);
  form.addEventListener('reset', () => setTimeout(calculate, 0));
  form.addEventListener('submit', event => event.preventDefault());
  calculate();
})();
