module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const quotes = [
    { anime: "Jujutsu Kaisen", quote: "Nilai seseorang tidak ditentukan oleh kekuatannya, tapi oleh tekadnya." },
    { anime: "Naruto", quote: "Jangan pernah menyerah pada impianmu, teruslah melangkah." },
    { anime: "One Piece", quote: "Kebebasan adalah hak semua orang yang berani bermimpi." },
    { anime: "Cyberpunk: Edgerunners", quote: "Bakar semuanya sampai sisa terakhir." }
  ];
  const pick = quotes[Math.floor(Math.random() * quotes.length)];
  res.status(200).json({ status: true, total: quotes.length, result: pick });
};