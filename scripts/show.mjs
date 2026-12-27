#!/usr/bin/env node
// Checks a show, publishes it on artifact.cafe, and opens it.
//   node show.mjs show.txt [--scene scene.json] [--no-open]
//   node show.mjs show.txt --link     uploads nothing: the text stays inside the link
//   node show.mjs show.txt --sign-in  publishes nothing: copies the text, and opens the website where the other AIs are
//   node show.mjs --read "<link>"     prints the text of a link
//   node show.mjs --place shop        prints a ready place as JSON
import { spawn, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"

import { cardOf, pageOf, titleOf } from "./page.mjs"
import { KINDS, SHELF, isJapanese, kindsIn, plainLabels, readMod, skinOf } from "./places.mjs"

const PLAYER = JSON.parse(readFileSync(new URL("./player.json", import.meta.url), "utf8"))
const PAGE = "https://recap.artifactcafe.dev/"
const args = process.argv.slice(2)
const after = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined)
const fail = (lines) => {
  console.error(lines.map((l) => `FIX: ${l}`).join("\n"))
  process.exit(1)
}

const link = after("--read")
if (link) {
  const text = /#\/[rnm]\/([\s\S]+?)>?\)?\s*$/u.exec(link)?.[1]
  if (!text) fail(["This is not a link of a show."])
  let plain = text
  try {
    plain = decodeURIComponent(text)
  } catch {
    // An AI can write a link without the encoding. The text is fine as it is.
  }
  console.log(plain.split(/\s*~+\s*/u).join("\n"))
  process.exit(0)
}

const place = after("--place")
if (place) {
  const found = SHELF.find((s) => s.id === place && s.mod)
  if (!found) fail([`No such place. Use one of: ${SHELF.filter((s) => s.mod).map((s) => s.id).join(", ")}`])
  console.log(JSON.stringify(found.mod, null, 1))
  process.exit(0)
}

const file = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--scene")
if (!file) fail(["Give the path of show.txt."])
// A show in Japanese gets the English words before its colons, which the player reads.
let lines = plainLabels(readFileSync(file, "utf8"))
  .split("\n")
  .map((l) => l.trim())
  .filter(Boolean)
const zh = lines.some((l) => /^(?:署名|老板|词典)/u.test(l)) || (/\p{Script=Han}/u.test(lines.slice(0, 8).join("")) && !/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(lines.join("")))
const ja = isJapanese(lines.join("\n"))
const has = (a, b) => lines.some((l) => new RegExp(`^(?:${a}|${b})\\s*[：:]\\s*\\S`, "iu").test(l))
const value = (a, b) => lines.map((l) => new RegExp(`^(?:${a}|${b})\\s*[：:]\\s*(.+)$`, "iu").exec(l)?.[1]).find(Boolean) ?? ""

const problems = []
const TAIL = [
  ["署名", "Signed", "署名"],
  ["反复出现的小事", "Running detail", "何度も出てくる小ネタ"],
  ["老板职业", "Boss class", "ボスの肩書き"],
  ["待跟进", "Still open", "続きが気になること"],
  ["得奖感言", "Win speech", "受賞スピーチ"],
  ["落选感言", "Lose speech", "落選スピーチ"],
]
for (const [a, b, c] of TAIL) if (!has(a, b)) problems.push(`The line "${ja ? `${c}：` : zh ? `${a}：` : `${b}:`}" is missing.`)
const kinds = kindsIn(value("人格", "Type"))
if (kinds.length < 2) problems.push(`The line "${ja ? "タイプ：" : zh ? "人格：" : "Type:"}" needs two of these: ${KINDS.map((k) => k.code).join(", ")}. Example: TAB / ZOOM`)
const several = (a, b) => lines.filter((l) => new RegExp(`^(?:${a}|${b})\\s*[：:]\\s*\\S`, "iu").test(l))
if (several("证据", "Proof").length < 2) problems.push(`Write 3 lines that start with "${ja ? "証拠：" : zh ? "证据：" : "Proof:"}". The boss can object to the verdict, and each objection brings the next one.`)
const mottos = several("一句话", "One line")
if (mottos.length < 2) problems.push(`Write 3 lines that start with "${ja ? "ひとこと：" : zh ? "一句话：" : "One line:"}". The boss picks one for the card.`)
for (const l of mottos) if (zh || ja ? l.length > 48 : l.split(/\s+/u).length > 24) problems.push(`Too long for the card: ${l}`)
const chapters = lines.filter((l) => l.startsWith("#"))
if (chapters.length < 3) problems.push(`There are ${chapters.length} chapters. Write at least 3. A title starts with "## ".`)
if (!chapters.some((c) => /认真|serious|まじめ|真面目/iu.test(c))) problems.push(`The chapter "## ${ja ? "まじめな話" : zh ? "认真说" : "Seriously"}" is missing.`)
if (lines.some((l) => l.includes("~"))) problems.push('Take out the character "~". The link uses it between the lines.')
if (!lines.some((l) => /^(?:老板|Boss)(?:对|\s*to\b)?[^：:]{0,16}[：:]/iu.test(l))) problems.push("Quote the boss at least one time.")
const words = lines.filter((l) => /^(?:词典|Dictionary)\s*[：:]/iu.test(l))
if (words.length < 4) problems.push(`There are ${words.length} dictionary lines. Write at least 4, so the quiz works.`)
if (words.some((l) => !/→|->|=>/u.test(l))) problems.push("Each dictionary line needs an arrow: said → meant.")
const long = lines.filter((l) => !l.startsWith("#") && (zh || ja ? l.length > 110 : l.split(/\s+/u).length > 60))
for (const l of long.slice(0, 5)) problems.push(`Too long for one screen, split it: ${l.slice(0, 40)}…`)
const detail = value("反复出现的小事", "Running detail").replace(/[「」“”"。.]/gu, "").trim().toLowerCase()
const times = detail ? lines.filter((l) => !/^(?:反复|Running)/iu.test(l)).join("\n").toLowerCase().split(detail).length - 1 : 0
if (detail && times < 2) problems.push(`The running detail "${detail}" comes up ${times} times. Use the same word at least 3 times, or pick another one.`)

const scene = after("--scene")
if (scene) {
  let raw
  try {
    raw = JSON.parse(readFileSync(scene, "utf8"))
  } catch (error) {
    fail([...problems, `scene.json is not JSON: ${error.message}`])
  }
  const text = JSON.stringify(raw)
  const mod = readMod(text)
  if (!mod) problems.push('scene.json needs "wall", "floor", "desk" with 2 colors each, "sky" with 3, and a "hat". Colors are #rrggbb.')
  else {
    const drawings = [["hat", raw.hat], ["item", raw.item], ...(raw.props ?? []).map((p, i) => [`props ${i + 1}`, p.art])]
    for (const [name, a] of drawings) {
      if (!a) continue
      if (new Set(a.g.map((r) => r.length)).size > 1) problems.push(`${name}: the rows do not have the same length (${[...new Set(a.g.map((r) => r.length))].join(", ")}).`)
      const unknown = [...new Set(a.g.join("").replaceAll(".", ""))].filter((c) => !a.c[c])
      if (unknown.length > 0) problems.push(`${name}: no color for the letters ${unknown.join(" ")}.`)
    }
    if (mod.props.length < (raw.props ?? []).length) problems.push("Some props are outside of the room, too many (8 at most), or have no drawing.")
    for (const [i, p] of mod.props.entries()) {
      const half = (p.art.g[0]?.length ?? 0) / 2
      if (Math.abs(p.x) - half < 40) problems.push(`props ${i + 1}: it stands behind the robots. Move it out of x -45 to 45.`)
    }
    if (!mod.props.some((p) => p.y < 66)) problems.push("Hang at least one prop on the wall (y 30 to 60). A phone shows only those.")
    if (text.length > 9000) problems.push(`scene.json has ${text.length} characters. Keep it under 9000.`)
  }
  lines = [...lines.filter((l) => !/^(?:场景|Scene)\s*[：:]/iu.test(l)), `${zh ? "场景：" : "Scene: "}${text.replaceAll("~", "")}`]
} else {
  const asked = value("场景", "Scene")
  if (asked && !asked.startsWith("{") && skinOf(asked).id === "3d" && !/3\s*d|立体/iu.test(asked)) {
    problems.push(`"${asked}" is not on the list. Use one of: ${SHELF.map((s) => (ja ? s.name.ja : zh ? s.name.zh : s.name.en)).join(", ")}`)
  }
}
if (problems.length > 0) fail(problems)

console.log(`OK: ${lines.length} lines, ${chapters.length} chapters, "${detail}" comes up ${times} times.`)

const open = (url) => {
  if (args.includes("--no-open")) return
  // Windows cannot start a link this long, so a small file forwards to it.
  let target = url
  if (process.platform === "win32") {
    target = join(mkdtempSync(join(tmpdir(), "review-")), "open.html")
    writeFileSync(target, `<meta charset="utf-8"><script>location.replace(${JSON.stringify(url)})</script>`)
  }
  const [cmd, rest] = process.platform === "darwin" ? ["open", [target]] : process.platform === "win32" ? ["cmd", ["/c", "start", "", target]] : ["xdg-open", [target]]
  spawn(cmd, rest, { detached: true, stdio: "ignore" }).on("error", () => null).unref()
}

const copy = (text) => {
  // Windows reads other encodings wrong, so it gets UTF-16 with its mark.
  const tools = { darwin: [["pbcopy"]], win32: [["clip"]] }[process.platform] ?? [["wl-copy"], ["xclip", "-selection", "clipboard"], ["xsel", "-ib"]]
  const input = process.platform === "win32" ? Buffer.from(`\ufeff${text}`, "utf16le") : text
  return tools.some(([cmd, ...rest]) => spawnSync(cmd, rest, { env: { ...process.env, LC_ALL: "en_US.UTF-8" }, input, stdio: ["pipe", "ignore", "ignore"] }).status === 0)
}

if (args.includes("--sign-in")) {
  const site = "https://recap.artifact.cafe"
  if (copy(lines.join("\n"))) {
    console.log(`COPIED: the review is on the clipboard. Tell the user to paste it at ${site}`)
    open(site)
  } else console.log(`NOT COPIED: show the text of ${file} in one code block, and tell the user to copy it and paste it at ${site}`)
} else if (args.includes("--link")) {
  const url = `${PAGE}#/r/${encodeURIComponent(lines.join("~"))}`
  console.log(`LINK: ${url}`)
  open(url)
} else {
  // The page stays beside the text, so a second run updates the same link.
  const site = join(dirname(resolve(file)), "year-end-page")
  const text = lines.join("\n")
  mkdirSync(site, { recursive: true })
  writeFileSync(join(site, "index.html"), pageOf(text))
  const sum = (bytes) => createHash("sha256").update(bytes).digest("hex")
  await Promise.all(
    PLAYER.files.filter(({ path }) => !path.startsWith("og/") || path === cardOf(text)).map(async ({ path, sha256 }) => {
      const to = join(site, path)
      if (existsSync(to) && sum(readFileSync(to)) === sha256) return
      const answer = await fetch(PLAYER.base + path).catch(() => null)
      const bytes = answer?.ok ? Buffer.from(await answer.arrayBuffer()) : Buffer.alloc(0)
      if (sum(bytes) !== sha256) fail([`Could not get ${path}. Check the network and run this again. With --link you need no upload.`])
      mkdirSync(dirname(to), { recursive: true })
      writeFileSync(to, bytes)
    }),
  )
  const publish = (env = {}) => {
    const run = spawnSync("npx", ["-y", "artifact-cafe@latest", "publish", site, "--json", "--no-open", "--review", "off", "--title", titleOf(text)], {
      encoding: "utf8",
      env: { ...process.env, ...env },
      shell: process.platform === "win32",
    })
    try {
      return JSON.parse(run.stdout)
    } catch {
      return { error: { message: (run.stderr || String(run.error ?? "")).trim().slice(-300) } }
    }
  }
  let page = publish()
  // A sandbox can refuse the npm cache in the home folder. Then the cache goes to a temporary folder.
  let env
  if (!page.url && !page.error?.code) {
    env = { npm_config_cache: join(tmpdir(), "year-end-npm") }
    page = publish(env)
  }
  // The first publish on a computer stops one time to show its manual.
  if (page.error?.code === "read_skill_manual") page = publish(env)
  if (page.error || !page.url) fail([`The page was not published: ${page.error?.message ?? "no answer"}`, "Run this again, or use --link, which uploads nothing."])
  // Only the first answer has the claim link.
  const note = join(site, ".artifactcafe", "claim.txt")
  const token = page.claimUrl?.split("#claim=")[1]
  if (token) writeFileSync(note, `https://artifact.cafe/claim/${token}\n`)
  console.log(`LINK: ${page.url}`)
  console.log(`TYPE: ${kinds[0].code}`)
  if (page.claimed) console.log("SAVED: it is in the artifact.cafe account of the user, and it stays.")
  else {
    console.log(`CLAIM: ${existsSync(note) ? readFileSync(note, "utf8").trim() : "the user got it with the first version"}`)
    console.log(`GONE AFTER: ${new Date(page.expiresAt).toLocaleString()} unless the user claims it.`)
  }
  open(page.url)
}
