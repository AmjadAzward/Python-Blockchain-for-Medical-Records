const statusLine = document.querySelector('#status');
const test = document.querySelector('#test');
const nav = document.querySelector('nav');
const details = document.querySelector('#details');

// Match Python's json.dumps(sort_keys=True) for the ASCII sample.
function serialize(value) {
  if (Array.isArray(value)) return '[' + value.map(serialize).join(', ') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(key =>
      JSON.stringify(key) + ': ' + serialize(value[key])).join(', ') + '}';
  }
  return JSON.stringify(value);
}

async function verify(chain) {
  for (const [i, {hash, ...block}] of chain.entries()) {
    const bytes = new TextEncoder().encode(serialize(block));
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const actual = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    if (actual !== hash || block.index !== i ||
        block.previous_hash !== (i ? chain[i-1].hash : '0') ||
        (i && !hash.startsWith('000'))) return i;
  }
  return -1;
}

function add(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

async function start() {
  const chain = await (await fetch('/chain.json')).json();
  function select(i) {
    Array.from(nav.children).forEach((button, j) => button.setAttribute('aria-pressed', i === j));
    const block = chain[i];
    details.replaceChildren();
    add(details, 'h2', i ? 'Block ' + i + ' transactions' : 'Genesis block');
    if (!i) add(details, 'p', 'The chain starts here. This block has no transactions.');
    for (const tx of block.transactions) {
      const row = add(details, 'article', '');
      const label = add(row, 'div', tx.data);
      add(label, 'span', tx.sender + ' → ' + tx.receiver);
      add(row, 'b', tx.amount + ' credits');
    }
    const list = add(details, 'dl', '');
    for (const [label, value] of Object.entries({
      'Stored hash': block.hash, 'Previous hash': block.previous_hash,
      'Nonce': block.nonce, 'Timestamp': new Date(block.timestamp * 1000).toUTCString()
    })) {
      add(list, 'dt', label);
      add(add(list, 'dd', ''), 'code', value);
    }
  }

  chain.forEach(({hash}, i) => {
    const button = add(nav, 'button', i ? 'Block ' + i : 'Genesis');
    add(button, 'code', hash.slice(0, 8) + '…' + hash.slice(-4));
    button.onclick = () => select(i);
  });
  const record = chain[1].transactions[0];
  const original = record.data;
  async function refresh() {
    test.disabled = true;
    select(1);
    const invalid = await verify(chain);
    statusLine.textContent = invalid < 0 ? 'Chain verified · 3 blocks' : 'Hash mismatch · Block ' + invalid;
    statusLine.parentElement.classList.toggle('bad', invalid >= 0);
    test.textContent = record.data === original ? 'Simulate tampering' : 'Restore record';
    test.disabled = false;
  }
  test.onclick = () => {
    record.data = record.data === original ? 'Blood Test Results: Altered' : original;
    refresh();
  };
  await refresh();
}

start().catch(() => { statusLine.textContent = 'Unable to load or verify the sample.'; });
