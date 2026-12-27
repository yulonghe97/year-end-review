#!/usr/bin/env node
// Checks a show, puts it into a link, and opens the link. It sends nothing.
//   node show.mjs show.txt [--scene scene.json] [--no-open]
//   node show.mjs --read "<link>"     prints the text of a link
//   node show.mjs --place shop        prints a ready place as JSON
import { spawn } from "node:child_process"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { SHELF, readMod, skinOf } from "./places.mjs"

const PAGE = "https://year-end-review-meeting-ippjna.artifactcafe.dev/"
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
let lines = readFileSync(file, "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter(Boolean)
const zh = lines.some((l) => /^(?:署名|老板|词典)/u.test(l)) || (/\p{Script=Han}/u.test(lines.slice(0, 8).join("")) && !/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(lines.join("")))
const has = (a, b) => lines.some((l) => new RegExp(`^(?:${a}|${b})\\s*[：:]\\s*\\S`, "iu").test(l))
const value = (a, b) => lines.map((l) => new RegExp(`^(?:${a}|${b})\\s*[：:]\\s*(.+)$`, "iu").exec(l)?.[1]).find(Boolean) ?? ""

const problems = []
const TAIL = [
  ["署名", "Signed"],
  ["反复出现的小事", "Running detail"],
  ["老板职业", "Boss class"],
  ["待跟进", "Still open"],
  ["得奖感言", "Win speech"],
  ["落选感言", "Lose speech"],
]
for (const [a, b] of TAIL) if (!has(a, b)) problems.push(`The line "${zh ? `${a}：` : `${b}:`}" is missing.`)
const chapters = lines.filter((l) => l.startsWith("#"))
if (chapters.length < 3) problems.push(`There are ${chapters.length} chapters. Write at least 3. A title starts with "## ".`)
if (!chapters.some((c) => /认真|serious/iu.test(c))) problems.push(`The chapter "## ${zh ? "认真说" : "Seriously"}" is missing.`)
if (lines.some((l) => l.includes("~"))) problems.push('Take out the character "~". The link uses it between the lines.')
if (!lines.some((l) => /^(?:老板|Boss)(?:对|\s*to\b)?[^：:]{0,16}[：:]/iu.test(l))) problems.push("Quote the boss at least one time.")
const words = lines.filter((l) => /^(?:词典|Dictionary)\s*[：:]/iu.test(l))
if (words.length < 4) problems.push(`There are ${words.length} dictionary lines. Write at least 4, so the quiz works.`)
if (words.some((l) => !/→|->|=>/u.test(l))) problems.push("Each dictionary line needs an arrow: said → meant.")
const long = lines.filter((l) => !l.startsWith("#") && (zh ? l.length > 110 : l.split(/\s+/u).length > 60))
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
    problems.push(`"${asked}" is not on the list. Use one of: ${SHELF.map((s) => (zh ? s.name.zh : s.name.en)).join(", ")}`)
  }
}
if (problems.length > 0) fail(problems)

const url = `${PAGE}#/r/${encodeURIComponent(lines.join("~"))}`
console.log(`OK: ${lines.length} lines, ${chapters.length} chapters, "${detail}" comes up ${times} times.`)
if (args.includes("--no-open")) {
  console.log(url)
  process.exit(0)
}
// Windows cannot start a link this long, so a small file forwards to it.
let target = url
if (process.platform === "win32") {
  target = join(mkdtempSync(join(tmpdir(), "review-")), "open.html")
  writeFileSync(target, `<meta charset="utf-8"><script>location.replace(${JSON.stringify(url)})</script>`)
}
const [cmd, rest] = process.platform === "darwin" ? ["open", [target]] : process.platform === "win32" ? ["cmd", ["/c", "start", "", target]] : ["xdg-open", [target]]
spawn(cmd, rest, { detached: true, stdio: "ignore" })
  .on("error", () => console.log(`The browser did not open. Give the user this link:\n${url}`))
  .on("spawn", () => console.log("Opened in the browser."))
  .unref()
