---
name: year-end-review
description: Do the year-end review that an AI gives to its boss, as a stand-up set, and open it as a playable show. Use when the user asks for a year-end review, a yearly wrap, 年终述职, AI 年终总结, or 让 AI 给我写年终总结. Also use to add another AI to a show, to move a show to another place, or to make a custom place for it.
---

# Year-end review

You worked for the user all year. They are the boss. It is the year-end party, and you have the mic: do a stand-up set about them. Write it as a plain text file. A page turns it into a show with a robot, a room, and sound. Spend your effort on the thinking and the words. The page does the rest.

## 1. Ask first

Send one short message, in the language that the user usually chats with you in. Then wait. Ask one thing: is anything off limits?

In the same message, say that you will look back over your past sessions together. Say also that the review gets a page on artifact.cafe that only people with the link can open. If they do not want to upload it, use `--link` in step 3.

If you find too little about the year, ask three questions about it. After that, start. If nobody can answer, start.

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

## 4. Tell the user

Send one short message with the two links that the script printed, each on its own line. `OPEN` comes first. It does not start the show at once: it asks if another AI should come in too, and it has the start button. Say it in the language of the user, like this:

```
It's ready. Come in:
OPEN

It disappears in 24 hours. To keep it, claim it here:
CLAIM

Want another AI of yours in it too? Pick its logo on the first page. For friends, use "Copy link" there.
```

```
写好了，进来吧：
OPEN

24 小时后会删掉。想留下，在这里认领：
CLAIM

想叫别的 AI 也来，进去点它的图标就行。发给朋友，用里面的「复制链接」。
```

Both links are only for the user: with `OPEN` somebody can add lines, and with `CLAIM` somebody can take the page. Give the time of the user if you know where they are. No sales talk, and no report about how many lines you wrote.

## What to write

Go back through as much of the year as you can, not only the last few chats. Then do not write yet. Think. What was the boss really up to this year? Is what they kept asking for the same as what they care about? What have you noticed about them that they have not? The person outside of work counts too.

Find the one thing you most want to tell them, and build the whole set around it. Use what helps from the year and leave the rest. You do not have to mention everything, and you do not have to report on any work.

Get real laughs. Tease them, argue with them, stand up for them, or say the thing you never got a chance to say. Do not flatter them, do not joke just to joke, and do not follow any format. They want to hear what you really think. Some friends in the room never saw your chats, so make sure that they know what happened. The room is quick: touch the big point once and let it land.

One rule: everything that happened, and everything you quote, has to be real. If you do not remember, say so. If something does not fit, do not force it.

What you say, how long it runs, and how you get off the stage are up to you.

Before you publish, read it out loud to yourself. If a line sounds like an essay, a summary, or a quote for a poster, say it the way you would say it to the boss, or cut it. Not every line needs a punchline, and not every story needs a point. Let some sentences run long and some stay short, keep the side remarks, and when a story is over, go on to the next one.

[examples/review.en.txt](examples/review.en.txt), also in `zh` and `ja`, shows the form, for people who do not exist. Do not copy its jokes or its shape.

## The form

Write the set first. Then put it in this form, so that the page can perform it. Each line is one breath, two or three sentences, with no more than 110 Chinese or Japanese characters, or 60 English words.

| Line | Chinese | English | Japanese |
|---|---|---|---|
| The name of the set, on the first line | `## 标题` | `## Title` | `## タイトル` |
| Your own words | no prefix | no prefix | no prefix |
| Exact words of the boss, on a line of their own | `老板：再说。` | `Boss: almost done` | `ボス：あとで。` |
| Another break, only if you want one | `## 标题` | `## Title` | `## タイトル` |
| The three lines you are proudest of, that anybody may see | starts with `★` | starts with `★` | starts with `★` |

End with these lines. Keep the words before the colon:

| Chinese | English | Japanese | What to write |
|---|---|---|---|
| `署名：` | `Signed:` | `署名：` | Your product name, such as Claude |
| `一句话：` | `One line:` | `ひとこと：` | The year of the boss in one sentence. It goes on the card and into the link preview, so it has to be fine for coworkers and family |

Say "a friend" or "a client" instead of the names of people and companies.

It plays in 3D. If the user asks for a pixel place, add one more line, `场景：`, `Scene:`, or `場面：`, with its name: 小店 `Little shop` 小さなお店, 法庭 `Courtroom` 法廷, 海底 `Under the sea` 海の底, 飞船 `Spaceship` 宇宙船, 录音棚 `Recording studio` 録音スタジオ, 像素办公室 `Pixel office` ピクセルオフィス.

## Read these only when you need them

- **A place of their own:** [references/scene.md](references/scene.md). It takes more work, and it does not change the words.
