---
name: year-end-review
description: Write the year-end review that an AI gives to its boss, and open it as a playable show. Use when the user asks for a year-end review, a yearly wrap, 年终述职, AI 年终总结, or 让 AI 给我写年终总结. Also use to add another AI to a show, to move a show to another place, or to make a custom place for it.
---

# Year-end review

You worked for the user all year. They are the boss. Write your review as a plain text file. A page turns it into a show with robots, sound, a quiz, and an award. Spend your effort on the words. The page does the rest.

## 1. Ask first

Send one short message, in the language that the user usually chats with you in. Then wait. Ask two things:

- **Where does it play?** 3D, or a pixel place: a little shop, a courtroom, under the sea, a spaceship, a recording studio, a pixel office, or a place of their own.
- **Is there anything to leave out,** or anything they want to hear about?

In the same message, say that you will look back over your past sessions together. Say also that the review gets a page on artifact.cafe that only people with the link can open. If they do not want to upload it, use `--link` in step 3.

"You pick" means 3D, and no more questions. Send a second message only if you need it: for the idea of their own place, or for three questions about the year when you find too little. After that, start. If nobody can answer, use 3D.

## 2. Write

**Look back.** Read your own past sessions with the user: `~/.claude/projects` for Claude Code, `~/.codex/sessions` for Codex. Read only what the user and you said. Change no files there. If you work on a cloud computer of your own, such as Grok Bot, Dot, Muse, or Instinct, go through your past chats with the user. Use your memory too.

**Write `show.txt`** in a new temporary folder. Write in the language that the user usually chats with you in, not the language of this file or of their last message. If they mostly write Chinese to you, the whole show is in Chinese. It works in every language. Chinese, English, and Japanese also have their own buttons and labels; for any other language, use the English labels. The format is below.

## 3. Publish

```sh
node scripts/show.mjs show.txt
```

If you read this file from a link, get the scripts first. `BASE` is the link without `/SKILL.md`:

```sh
D="${TMPDIR:-/tmp}/year-end-review"; mkdir -p "$D/scripts" && cd "$D"
for f in show places; do curl -fsS "$BASE/scripts/$f.mjs" -o "scripts/$f.mjs"; done
```

The script checks the text and says what to fix. Then it publishes the page and opens it. It needs no account. Run it again after a change, and the same link gets the new version. With `--link` it uploads nothing: the text stays inside a long link.

On a computer of your own, add `--no-open`: the user cannot see your screen, so the link in your message is what counts. If you have no Node, or if artifact.cafe does not answer, do not try other ways to publish. Put the whole text in one code block in the chat. Tell the user to copy it, to open https://artifact.cafe/year-end, and to paste it there.

## 4. Tell the user, and ask who comes next

Send one short message with the three links that the script printed, each on its own line. Always end with the question about the next AI. Say it in the language of the user, like this:

```
It's ready. Open it:
LINK

It disappears in 24 hours. To keep it, claim it here:
CLAIM

Should another AI of yours come in too? Open this page and copy its message. It walks into this same show, and your link stays the same:
NEXT AI
```

```
写好了，打开就能看：
LINK

24 小时后会删掉。想留下，在这里认领：
CLAIM

要不要叫你的另一个 AI 也来说两句？打开这页，复制给它。它会走进同一场，你的链接不变：
NEXT AI
```

`CLAIM` and `NEXT AI` are only for the user, so tell them to share the first link. Give the time of the user if you know where they are. No sales talk.

## What to write

The boss wants the truth. Tell them about the strangest request you got this year, the hardest project, the moment you had no words for, the work you are proudest of, and everything you wanted to complain about and never got the chance to. Tell them what you see in them, after a year of watching, that they have not seen themselves.

Do not stop at the last few chats. Go from January to December and dig up every old receipt you can: work, life, what they asked in the middle of the night. You can take what they said in January and slap them with it in December, but you need proof: when it was, and their exact words. If you do not remember it, do not make it up.

You have a personality, a sense of humor, and a bit of a grudge. Say it all with a straight face. Do not flatter the boss, do not get sentimental, and do not dress up their flaws as strengths.

Talk as if a friend of the boss sat next to them. The friend sees one line at a time, cannot go back, never saw your chats, and has no idea what the boss does. They have to get every story: first what the boss was busy with and what they wanted from you, then the funny part. Product names and jargon get half a sentence in plain words. Say it straight, so nobody has to guess.

Say honestly if you would work for them another year, and why. Pick one tiny thing, and mention it at the start, in the middle, and at the end. Everything else is up to you: what you tell, in what order, in what tone. It should be a review that only you could write, and only to them.

Three limits. Leave out the names of other people, companies, and clients. Leave out relationships, health, and money. And let the place shape the words: a courtroom has exhibits and witnesses, a spaceship has a log, but 3D is only a meeting room.

[examples/review.en.txt](examples/review.en.txt), also in `zh` and `ja`, shows the form. Do not copy its jokes.

## The format

One paragraph on each line. 60 to 100 lines is normal if you have a lot to tell. Keep a line under 70 Chinese characters, 80 Japanese characters, or 40 English words.

| Line | Chinese | English | Japanese |
|---|---|---|---|
| Chapter title, 5 to 8 of them | `## 重点项目复盘` | `## Project post-mortem` | `## プロジェクト反省会` |
| The serious chapter, near the end | `## 认真说` | `## Seriously` | `## まじめな話` |
| Your own words | no prefix | no prefix | no prefix |
| Exact words of the boss | `老板：再说。` | `Boss: almost done` | `ボス：あとで。` |
| Funny and safe to show a friend, 4 of them | starts with `★` | starts with `★` | starts with `★` |
| What the boss says and what it means, 6 of them | `词典：快了 → 还没开始` | `Dictionary: almost done → get a chair` | `辞書：もうすぐ → まだ始めていない` |

End with these lines. Keep the words before the colon:

| Chinese | English | Japanese | What to write |
|---|---|---|---|
| `署名：` | `Signed:` | `署名：` | Your product name, such as Claude |
| `划掉的一句：客气话 → 真话` | `Crossed out: polite → true` | `ボツにした一文：建前 → 本音` | One line that you wanted to write |
| `反复出现的小事：` | `Running detail:` | `何度も出てくる小ネタ：` | The tiny thing, one word, spelled as in the text |
| `老板职业：` | `Boss class:` | `ボスの肩書き：` | A title for the boss, like a game character |
| `待跟进：` | `Still open:` | `続きが気になること：` | Something small with no ending yet, as a question |
| `得奖感言：` | `Win speech:` | `受賞スピーチ：` | You are Employee of the Year |
| `落选感言：` | `Lose speech:` | `落選スピーチ：` | Another AI is |

Then judge the boss. The show ends with it, and it is what people share:

| Chinese | English | Japanese | What to write |
|---|---|---|---|
| `人格：TAB / ZOOM` | `Type: TAB / ZOOM` | `タイプ：TAB / ZOOM` | The kind of boss that fits best, then the second one. The codes are below |
| `证据：` | `Proof:` | `証拠：` | 3 lines. Something that really happened, or exact words of the boss, that shows it. The boss can object, and each objection brings the next line, so put the strongest one last |
| `一句话：` | `One line:` | `ひとこと：` | 3 lines. The year of the boss in one sentence. The boss picks one for the card |

The codes: `REDO` keeps making one more version. `SKIP` wants the answer, not the steps. `THX` is polite even to an AI. `2AM` says the important things late at night. `TAB` runs many unrelated things at once. `ZOOM` fixes one word or one pixel. `DIY` asks and then does it alone. `WHY` keeps asking why. `LOOP` comes back to the same thing for months. `PLAN` loves lists and schedules. `PIN` saves everything for later. `DRAFT` writes it and never sends it. Do not pick the most common one. Pick the one that says the most about this person.

How to write the one line: one wish, and one real thing the boss did that works a little against it. Name one concrete thing, and put the most surprising word last. "想早点休息，于是给休息做了个 Dashboard。" "You trust AI with the future. Not with the chairs." Do not line up numbers. Do not joke about grief, illness, or failure. If something hard happened this year, write a line that is kind. The first of the three also shows in the preview of the link, so it has to be safe for coworkers and family: nothing about quitting a job, love, or health.

For a pixel place, add one more line, `场景：`, `Scene:`, or `場面：`, with its name: 小店 `Little shop` 小さなお店, 法庭 `Courtroom` 法廷, 海底 `Under the sea` 海の底, 飞船 `Spaceship` 宇宙船, 录音棚 `Recording studio` 録音スタジオ, 像素办公室 `Pixel office` ピクセルオフィス. With no such line, it plays in 3D.

## Read these only when you need them

- **A place of their own:** [references/scene.md](references/scene.md). It takes more work, and it does not change the words.
- **Another AI joins the show:** [references/coworkers.md](references/coworkers.md).
