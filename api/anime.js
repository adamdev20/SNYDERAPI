module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const quotes = [
    { anime: "Jujutsu Kaisen", quote: "Nilai seseorang ditentukan oleh tekadnya." },
    { anime: "Naruto", quote: "Jangan pernah menyerah pada impianmu." },
    { anime: "One Piece", quote: "Kebebasan adalah hak semua orang." }
  ];
  res.status(200).json({ status: true, result: quotes[Math.floor(Math.random() * quotes.length)] });
};