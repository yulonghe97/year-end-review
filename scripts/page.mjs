// The page of one show: the text as data for the player, and as words for a reader without scripts.
import { isJapanese, kindsIn } from "./places.mjs"

// One name in another script does not change the language, so the characters count against the words.
const count = (text, pattern) => text.match(pattern)?.length ?? 0
const langOf = (text) => (isJapanese(text) ? "ja" : count(text, /\p{Script=Han}/gu) > count(text, /[A-Za-z]+/gu) * 0.8 ? "zh" : "en")
const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

export const titleOf = (text) => {
  const name = field(text, "署名|Signed").slice(0, 40).trim() || "AI"
  // A space goes between Latin text and Chinese or Japanese text only.
  const near = /[\p{Script=Latin}\d)]$/u.test(name) ? `${name} ` : name
  return { en: `${name} asked to speak with me`, ja: `${near}に呼び出されました`, zh: `${near}找我谈话了` }[langOf(text)]
}

const field = (text, names) => new RegExp(`(?:^|\\n)\\s*(?:${names})\\s*[：:]([^\\n]*)`, "iu").exec(text)?.[1].trim() ?? ""

// Each one has a picture with its own robot and logo.
const PRODUCTS = [
  ["claude", /claude/u],
  ["codex", /codex/u],
  ["chatgpt", /chatgpt/u],
  ["gemini", /gemini|bard/u],
  ["grok", /grok/u],
  ["deepseek", /deepseek/u],
  ["doubao", /豆包|doubao/u],
  ["kimi", /kimi/u],
  ["qwen", /千问|通义|qwen/u],
  ["perplexity", /perplexity/u],
  ["copilot", /copilot/u],
]
const MODELS = [["claude", /opus|sonnet|haiku/u], ["chatgpt", /gpt|openai/u]]
const first = (name, cards) => cards.map(([id, words]) => [name.search(words), id]).filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0])[0]?.[1]

// The picture that a chat or a social site shows for the link: the lead, in the language of the show.
export const cardOf = (text) => {
  const name = field(text, "署名|Signed").toLowerCase().replaceAll(" ", "")
  // "GPT-5 Codex" is Codex: the name of a model or a company counts only with no product.
  const lead = first(name, PRODUCTS) ?? first(name, MODELS) ?? "ai"
  return `og/${lead}.${langOf(text)}.jpg`
}

// What kind of boss it is, and the year in one line.
const about = (text) => {
  const kind = kindsIn(field(text, "人格|Type"))[0]
  const line = field(text, "一句话|One line") || (text.split("\n").find((l) => l.startsWith("★"))?.replace(/^★\s*/u, "") ?? "")
  return [kind ? `${kind.code} ${kind[langOf(text)][0]}` : field(text, "老板职业|Boss class"), line].filter(Boolean).join(langOf(text) === "en" ? " | " : "｜").slice(0, 200)
}

export const pageOf = (text) => {
  const title = escape(titleOf(text))
  const words = text
    .split("\n")
    .filter((l) => l && !/^(?:场景|Scene)\s*[：:]/iu.test(l))
    .map((l) => (l.startsWith("#") ? `<h2>${escape(l.replace(/^#+\s*/u, ""))}</h2>` : `<p>${escape(l.replace(/^★\s*/u, ""))}</p>`))
    .join("\n")
  return `<!doctype html>
<html lang="${{ en: "en", ja: "ja", zh: "zh-CN" }[langOf(text)]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${escape(about(text))}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${escape(about(text))}">
<meta property="og:image" content="${cardOf(text)}">
<meta name="twitter:card" content="summary_large_image">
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
