import { readFileSync } from 'node:fs';
import { captureLibrary } from './capture-library.mjs';

const file = new URL('../curriculum/diagrams/packet-layouts.json', import.meta.url);
const layoutsById = new Map();
const data = JSON.parse(readFileSync(file, 'utf8'));
for (const layout of data) {
  const source = URL.parse(layout.source.url);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(layout.id) || layoutsById.has(layout.id) ||
      !layout.title || !layout.context || !layout.source.title || source?.protocol !== 'https:' ||
      !/^[a-f0-9]{2}(?: [a-f0-9]{2})*$/.test(layout.hex) || !layout.fields.length) {
    throw new Error('Invalid packet layout ' + layout.id);
  }
  const bytes = layout.hex.split(' ');
  const binary = bytes.map(byte => Number.parseInt(byte, 16).toString(2).padStart(8, '0')).join('');
  let offset = 0;
  const fields = layout.fields.map(field => {
    if (!field.name || !field.meaning || !field.wireshark || !Number.isInteger(field.bits) || field.bits < 1) {
      throw new Error('Invalid packet field in ' + layout.id);
    }
    const start = offset;
    offset += field.bits;
    return Object.freeze({ ...field, start, binary: binary.slice(start, offset) });
  });
  if (offset !== binary.length) throw new Error('Packet length does not match the field widths in ' + layout.id);
  if (layout.capture) {
    const captured = captureLibrary.find(entry => entry.id === layout.capture.id);
    if (!captured || !Number.isInteger(layout.capture.frame) || layout.capture.frame < 1 ||
      layout.capture.frame > captured.frames || !Number.isInteger(layout.capture.offset) || layout.capture.offset < 0) {
      throw new Error('Invalid capture reference in packet layout ' + layout.id);
    }
  }
  layoutsById.set(layout.id, Object.freeze({ ...layout, bytes: Object.freeze(bytes), fields: Object.freeze(fields) }));
}

export const layouts = Object.freeze([...layoutsById.values()]);
export const getLayout = id => layoutsById.get(id);
export const osiModel = JSON.parse(readFileSync(new URL('../curriculum/diagrams/osi.json', import.meta.url), 'utf8'));
if (osiModel.layers.length !== 7 || osiModel.layers.some((layer, index) =>
  layer.number !== 7 - index || !layer.name || !layer.unit || !layer.outbound || !layer.inbound ||
  !layer.address || !layer.devices || !layer.verify)) throw new Error('Invalid OSI walkthrough');

export function packetSegments(layout) {
  return layout.fields.flatMap((field, index) => {
    const segments = [];
    const end = field.start + field.bits;
    for (let start = field.start; start < end;) {
      const row = Math.floor(start / 32);
      const length = Math.min(end, (row + 1) * 32) - start;
      segments.push({ index, start: start % 32, row, length, label: field.name });
      start += length;
    }
    return segments;
  });
}
