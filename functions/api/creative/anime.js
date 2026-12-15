import { jsonResponse, optionsResponse } from '../_utils.js';

export const onRequestOptions = () => optionsResponse();

export const onRequestGet = () => {
  const quotes = [
    { anime: 'Jujutsu Kaisen', quote: 'Nilai seseorang ditentukan oleh tekadnya.' },
    { anime: 'Naruto', quote: 'Jangan pernah menyerah pada impianmu.' },
    { anime: 'One Piece', quote: 'Kebebasan adalah hak semua orang.' }
  ];

  return jsonResponse({
    status: true,
    result: quotes[Math.floor(Math.random() * quotes.length)]
  });
};
