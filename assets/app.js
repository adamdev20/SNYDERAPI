function copySnippet() {
  const text = `const res = await fetch("https://api.adamsnyder.my.id/api/ai/chatgpt?text=Hello");
const data = await res.json();
console.log(data.result);`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text);
  }
}