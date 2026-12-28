#!/usr/bin/env node
// Checks a show, publishes it on artifact.cafe, and opens it.
//   node show.mjs show.txt [--scene scene.json] [--no-open]
//   node show.mjs show.txt --link     uploads nothing: the text stays inside the link
//   node show.mjs --read "<link>"     prints the text of a link
//   node show.mjs --place shop        prints a ready place as JSON
import { spawn } from "node:child_process"
import { randomUUID } from "node:crypto"
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"

import { KINDS, SHELF, isJapanese, kindsIn, plainLabels, readMod, skinOf } from "./places.mjs"

const SITE = process.env.YEAR_END_SITE ?? "https://artifact.cafe"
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

if (args.includes("--link")) {
  const url = `${PAGE}#/r/${encodeURIComponent(lines.join("~"))}`
  console.log(`LINK: ${url}`)
  open(url)
} else {
  // The state stays beside the text, so a second run updates the same link.
  const note = join(dirname(resolve(file)), "year-end-page.json")
  const text = lines.join("\n")
  const send = async (path, headers, body) => {
    const answer = await fetch(`${SITE}/api/v1/year-end${path}`, { body, headers, method: "POST" }).catch((error) => ({ error }))
    const json = answer.json ? await answer.json().catch(() => ({})) : {}
    return answer.ok ? json : { error: json.message ?? String(answer.error?.cause?.message ?? answer.error ?? answer.status) }
  }
  let page
  if (existsSync(note)) {
    const old = JSON.parse(readFileSync(note, "utf8"))
    const headers = { "content-type": "text/plain", "x-join-code": old.join }
    const now = await fetch(`${SITE}/api/v1/year-end/join`, { headers }).then((a) => (a.ok ? a.json() : null)).catch(() => null)
    // With other AIs in it, the page keeps this show as it is.
    const answer = now?.names.length === 1 ? await send("/join", headers, text) : { error: "closed" }
    if (!answer.error) page = { ...old, ...answer }
    else console.log("NEW: the first page cannot change any more, so this is a new one.")
  }
  if (!page) {
    page = await send("", { "content-type": "application/json" }, JSON.stringify({ intentId: randomUUID(), text }))
    if (page.error) fail([`The page was not published: ${page.error}`, "Run this again. If it fails again, put the whole text in one code block in the chat, and tell the user to paste it at https://artifact.cafe/year-end"])
  }
  writeFileSync(note, JSON.stringify(page, null, 1))
  // The first link asks about more AIs. The show itself is one press behind it.
  const lobby = `${SITE}/year-end#/j/${page.join}`
  console.log(`OPEN: ${lobby}`)
  console.log(`TYPE: ${kinds[0].code}`)
  if (page.expiresAt) {
    console.log(`CLAIM: ${page.claimUrl}`)
    // The clock of a cloud computer is not the clock of the user.
    const hours = Math.round((new Date(page.expiresAt) - Date.now()) / 3_600_000)
    console.log(`GONE AFTER: ${hours} hours (${new Date(page.expiresAt).toISOString().slice(0, 16).replace("T", " ")} UTC), unless the user claims it.`)
  }
  console.log(`THE SHOW ITSELF, for friends: ${page.url}`)
  console.log("NOW: send the user OPEN and CLAIM in one short message. OPEN comes first.")
  open(lobby)
}
