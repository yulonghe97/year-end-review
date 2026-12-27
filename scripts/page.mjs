// The page of one show: the text as data for the player, and as words for a reader without scripts.
const isChinese = (text) => /\p{Script=Han}/u.test(text.slice(0, 200)) && !/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)
const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

export const titleOf = (text) => {
  const name = /(?:^|\n)\s*(?:署名|Signed)\s*[：:]\s*([^\n]{1,40})/iu.exec(text)?.[1].trim() ?? "AI"
  return isChinese(text) ? `${name} 的年终述职` : `Year-end review by ${name}`
}

export const pageOf = (text) => {
  const title = escape(titleOf(text))
  const words = text
    .split("\n")
    .filter((l) => l && !/^(?:场景|Scene)\s*[：:]/iu.test(l))
    .map((l) => (l.startsWith("#") ? `<h2>${escape(l.replace(/^#+\s*/u, ""))}</h2>` : `<p>${escape(l.replace(/^★\s*/u, ""))}</p>`))
    .join("\n")
  return `<!doctype html>
<html lang="${isChinese(text) ? "zh-CN" : "en"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<link rel="stylesheet" href="./player/app.css">
<style>
.words { min-height: 100vh; background: #241a33; color: #fff1d6; font-family: system-ui, sans-serif; box-sizing: border-box; padding: 3rem max(1.25rem, calc(50vw - 18rem)); line-height: 1.6; animation: words 0s 6s both; }
.words h2 { margin: 2rem 0 0.5rem; color: #ffc963; font-size: 1.25rem; font-weight: 700; }
@keyframes words { from { visibility: hidden; } }
</style>
</head>
<body>
<div id="root"><main class="words"><h1>${title}</h1>${words}</main></div>
<script id="show" type="application/json">${JSON.stringify(text).replaceAll("<", "\\u003c")}</script>
<script type="module" src="./player/app.js"></script>
</body>
</html>
`
}
