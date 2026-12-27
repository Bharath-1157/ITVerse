import { escapeHtml as html } from './html.mjs';

const lamps = {
  file: 'three-of-eight.jpg',
  alt: 'Eight indicator lamps in two rows of four. The first three lamps in the top row are lit.',
  title: 'Three lights out of eight',
  caption: 'Count the lit lamps, then divide by the total. The ratio is 37.5%. Trace both expressions to see which one keeps that fraction.',
};
const tiles = {
  file: 'array-elements.jpg',
  alt: 'Four equal tiles in a row. The third tile from the left is highlighted in turquoise.',
  title: 'An array has neighboring elements',
  caption: 'Each tile represents one element. Counting from zero makes the highlighted tile index 2. If p points to the first element, p + 2 points to that third element.',
};
const connector = {
  file: 'ethernet-connector.jpg',
  alt: 'A blue copper Ethernet cable with a clear modular plug, a row of gold contacts, and a retaining clip.',
  title: 'Follow the link into the switch',
  caption: 'On a copper Ethernet link, signals pass through the contacts. When the switch receives a frame, it learns the source MAC from the frame and associates it with the ingress port and VLAN.',
};

const illustrations = new Map([
  ['c-types-conversions', lamps],
  ['c-pointer-address-walk', tiles],
  ['c-arrays-pointers', tiles],
  ['network-ethernet', connector],
  ['network-l1-links', {
    ...connector,
    title: 'Inspect the copper link first',
    caption: 'The gold contacts carry electrical signals and the clip holds the plug in its socket. If the link is down, check the seating, cable, and both port indicators before investigating higher layers.',
  }],
]);
const imageDirectory = '/lesson-images/';
export const illustrationAssets = [...new Set([...illustrations.values()].map(figure => figure.file))]
  .map(name => [imageDirectory + name, ['image/jpeg', '../public' + imageDirectory + name]]);

export function lessonIllustration(id, next) {
  const figure = illustrations.get(id);
  if (!figure) return '';
  return `<figure class="panel lesson-illustration" aria-labelledby="lesson-illustration-title">
    <img src="${imageDirectory + figure.file}" alt="${html(figure.alt)}" width="960" height="640" loading="lazy" decoding="async">
    <figcaption>
      <h2 id="lesson-illustration-title">${html(figure.title)}</h2>
      <p>${html(figure.caption)}</p>
      ${next ? `<a class="text-link" href="${html(next.href)}">${html(next.label)} <span aria-hidden="true">→</span></a>` : ''}
    </figcaption>
  </figure>`;
}
