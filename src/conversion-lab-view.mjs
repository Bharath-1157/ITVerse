function branch({ id, title, expression, first, last, output }) {
  return `<section class="conversion-branch conversion-branch--${id}" aria-labelledby="conversion-${id}-heading">
    <h3 id="conversion-${id}-heading">${title}</h3>
    <code class="conversion-expression" data-conversion-${id}-expression>${expression}</code>
    <ol class="conversion-route">
      <li>
        <span class="conversion-wire" aria-hidden="true"></span>
        <button class="conversion-node" type="button" disabled data-conversion-step="1" data-conversion-branch="${id}">
          <strong>${first.label}</strong><code data-conversion-${first.field}>${first.value}</code>
        </button>
      </li>
      <li>
        <span class="conversion-wire" aria-hidden="true"></span>
        <button class="conversion-node" type="button" disabled data-conversion-step="2" data-conversion-branch="${id}">
          <strong>${last.label}</strong><code data-conversion-${last.field}>${last.value}</code>
        </button>
      </li>
    </ol>
    <span class="conversion-wire conversion-wire--output" aria-hidden="true"></span>
    <div class="conversion-result"><code data-conversion-${id}-result>${output}</code><span>double result</span></div>
  </section>`;
}

export function conversionLab() {
  return `<section class="conversion-lab" id="conversion-lab" aria-labelledby="conversion-lab-title" data-conversion-lab>
    <header class="conversion-lab-heading">
      <h2 id="conversion-lab-title">See where the fraction goes</h2>
      <button type="button" class="button button--primary button--small" data-conversion-play hidden>Play trace</button>
    </header>
    <div class="conversion-board" data-conversion-board>
      <div class="conversion-source" data-conversion-default><span>Integer operands</span><code>3 / 8</code></div>
      <div class="conversion-source" data-conversion-controls hidden>
        <label for="conversion-example">Example operands</label>
        <select id="conversion-example" data-conversion-example>
          <option value="3">3 / 8</option>
          <option value="-7">−7 / 8</option>
          <option value="9">9 / 8</option>
          <option value="8">8 / 8</option>
        </select>
      </div>
      <div class="conversion-fork" aria-hidden="true"><span></span><span></span></div>
      <div class="conversion-paths">
        ${branch({
          id: 'after', title: 'Divide first', expression: '(double)(3 / 8)',
          first: { label: 'Integer divide', field: 'integer', value: '3 / 8 = 0' },
          last: { label: 'Cast quotient', field: 'cast', value: '0 → 0.0' },
          output: '0.0',
        })}
        ${branch({
          id: 'before', title: 'Cast first', expression: '(double)3 / 8',
          first: { label: 'Convert operands', field: 'promote', value: '3.0 and 8.0' },
          last: { label: 'Double divide', field: 'quotient', value: '3.0 / 8.0 = 0.375' },
          output: '0.375',
        })}
      </div>
    </div>
    <p class="conversion-explanation" data-conversion-static>Integer division truncates toward zero. Converting an operand before division makes C use floating-point division.</p>
    <p class="conversion-explanation" role="status" data-conversion-status hidden></p>
  </section>`;
}
