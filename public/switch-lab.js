(() => {
  const lab = document.querySelector('[data-switch-lab]');
  if (!lab) return;

  const frames = [
    { src: 'A', dst: 'B', vlan: 10, port: 1 },
    { src: 'B', dst: 'A', vlan: 10, port: 2 },
    { src: 'A', dst: 'B', vlan: 10, port: 1 },
    { src: 'D', dst: 'broadcast', vlan: 20, port: 4 },
  ];
  const ports = [{ id: 1, vlan: 10 }, { id: 2, vlan: 10 }, { id: 3, vlan: 10 }, { id: 4, vlan: 20 }];
  const next = lab.querySelector('[data-switch-next]');
  const previous = lab.querySelector('[data-switch-back]');
  const reset = lab.querySelector('[data-switch-reset]');
  const message = lab.querySelector('[data-switch-message]');
  const table = lab.querySelector('[data-switch-fdb]');
  let index = -1;

  function row(values) {
    const entry = document.createElement('tr');
    for (const value of values) {
      const cell = document.createElement('td');
      cell.textContent = value;
      entry.append(cell);
    }
    return entry;
  }

  function render() {
    const learned = new Map();
    let current = null;
    for (const frame of frames.slice(0, index + 1)) {
      learned.set(frame.vlan + ':' + frame.src, { vlan: frame.vlan, mac: frame.src, port: frame.port });
      const sameVlan = ports.filter(port => port.vlan === frame.vlan && port.id !== frame.port);
      const destination = learned.get(frame.vlan + ':' + frame.dst);
      const outgoing = destination ? sameVlan.filter(port => port.id === destination.port) : sameVlan;
      current = { frame, outgoing, destination };
    }

    for (const port of ports) {
      const element = lab.querySelector('[data-port="' + port.id + '"]');
      const state = current?.frame.port === port.id ? 'Ingress' :
        current?.outgoing.some(out => out.id === port.id) ? 'Egress' : 'Idle';
      element.dataset.state = state.toLowerCase();
      element.querySelector('[data-port-state]').textContent = state;
    }

    table.replaceChildren(...[...learned.values()].map(entry => row([entry.vlan, entry.mac, entry.port])));
    if (!learned.size) table.append(row(['—', 'No learned addresses', '—']));
    if (!current) {
      message.textContent = 'The forwarding database is empty. Send the first frame.';
    } else {
      const { frame, outgoing, destination } = current;
      const reason = frame.dst === 'broadcast' ? 'Broadcast destination' : destination ? 'Known unicast' : 'Unknown unicast';
      const egress = outgoing.length ? outgoing.map(port => 'port ' + port.id).join(', ') : 'no egress ports in this VLAN';
      message.textContent = 'Frame ' + (index + 1) + ' of ' + frames.length + ' · ' +
        frame.src + ' → ' + frame.dst + ' on VLAN ' + frame.vlan + '. ' + reason + ': ' + egress + '.';
    }
    previous.disabled = index < 0;
    next.disabled = index >= frames.length - 1;
  }

  next.addEventListener('click', () => { index += 1; render(); if (next.disabled) previous.focus(); });
  previous.addEventListener('click', () => { index -= 1; render(); if (previous.disabled) next.focus(); });
  reset.addEventListener('click', () => { index = -1; render(); });
  render();
  lab.querySelector('[data-switch-controls]').hidden = false;
})();
