module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const url = new URL(req.url, "https://" + (req.headers.host || "localhost"));
  const title = url.searchParams.get('title') || url.searchParams.get('text') || 'Neon Horizon';
  const style = url.searchParams.get('style') || 'Synthwave';
  res.status(200).json({
    status: true,
    task_id: "suno_" + Math.random().toString(36).substring(2, 12),
    title: title,
    style: style,
    audio_url: "https://api.adamsnyder.my.id/demo/audio/" + encodeURIComponent(title) + ".mp3",
    status_task: "completed"
  });
};