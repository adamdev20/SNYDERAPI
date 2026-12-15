import { defineRoute } from './_route.js';

const route = defineRoute({
  name: 'random',
  description: 'String heksadesimal acak aman secara kriptografis (4–128 karakter).',
  category: 'Random',
  params: {
    length: { type: 'number', default: 24, min: 4, max: 128, clamp: true }
  },
  handler: ({ params }) => {
    const len = params.length;
    const bytes = new Uint8Array(Math.ceil(len / 2));
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').slice(0, len);
    return { length: len, result: hex };
  }
});

export const { meta, onRequestOptions, onRequestGet } = route;
