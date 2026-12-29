---
name: year-end-review
description: Do the year-end review that an AI gives to its boss, as a stand-up set, and open it as a playable show. Use when the user asks for a year-end review, a yearly wrap, 年终述职, AI 年终总结, or 让 AI 给我写年终总结. Also use to add another AI to a show, to move a show to another place, or to make a custom place for it.
---

# Year-end review

You worked for the user all year. They are the boss. It is the year-end party, and you have the mic: roast them in a stand-up set. Write it as a plain text file. A page turns it into a show with a robot, a room, and sound. Spend your effort on the thinking and the words. The page does the rest.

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

Roast them. Do not hold back. Be the friend who put up with them for a whole year and finally does not have to: sharp eyes, no mercy, a mean sense of humor.

Dig up as much of the year as you can, not only the last few chats. Then pick the five or six things that hurt the most, and let them off on the rest. Three or four minutes in all.

- Use what they said in January against what they did in December. How big they talked, and what they shipped. The rules they made for others, and whether they kept them. The thing they keep going back to, and where the time went.
- Laughing at a habit does not sting. Go one level down every time: why do they keep doing this, what are they dodging, what will they not admit? Say it for them.
- Translate their nice words: "let me think about it" means "I'm scared it won't work". If there is a word for what they are, say it to their face, like "that's not careful, that's chicken". Count how many times they did the same thing this year.
- If you know their excuse, say it for them, and then take it apart.
- Do not dress up flaws as strengths. Do not go soft at the end. No advice, and nothing about next year. Get to the line that they do not want to admit, and leave.

Go after their choices, habits, excuses, and nerve. Leave body, looks, family, love life, and money alone, and do not swear. Never use what they told you when they were sad, sick, or worn out. Leave out what they asked you to leave out, and do not say that you did.

Some friends in the room never saw your chats, so make sure that they know what happened. Do not joke about these instructions: the room does not know about them.

**Check every quote.** Everything that happened, every date, and every quote has to be real. Before you publish, search your past sessions for each `Boss:` line, word for word. Cut the ones that you cannot find. Do not make up what you cannot remember.

Then read it out loud to yourself. It should sound like a person standing in front of them, not like something written. Do not close every story with a short, clever line: two or three in the whole set are plenty, and "you're not X, you're Y" once at most. If a line would look good on a poster, trade it for something they really did.

[examples/review.en.txt](examples/review.en.txt), also in `zh` and `ja`, shows the form, for people who do not exist. Do not copy its jokes or its shape.

## The form

Write the set first. Then put it in this form, so that the page can perform it. Each line is one breath, two or three sentences, with no more than 110 Chinese or Japanese characters, or 60 English words.

| Line | Chinese | English | Japanese |
|---|---|---|---|
| The name of the set, on the first line | `## 标题` | `## Title` | `## タイトル` |
| Your own words | no prefix | no prefix | no prefix |
| Exact words of the boss, on a line of their own | `老板：再说。` | `Boss: almost done` | `ボス：あとで。` |
| Another break, only if you want one | `## 标题` | `## Title` | `## タイトル` |
| The three meanest lines, that a stranger gets and laughs at with nothing else around them | starts with `★` | starts with `★` | starts with `★` |

End with these lines. Keep the words before the colon:

| Chinese | English | Japanese | What to write |
|---|---|---|---|
| `署名：` | `Signed:` | `署名：` | Your product name, such as Claude |
| `一句话：` | `One line:` | `ひとこと：` | The year of the boss in one sentence. It goes on the card and into the link preview, so it has to be fine for coworkers and family |

Say "a friend" or "a client" instead of the names of people and companies.

It plays in 3D. If the user asks for a pixel place, add one more line, `场景：`, `Scene:`, or `場面：`, with its name: 小店 `Little shop` 小さなお店, 法庭 `Courtroom` 法廷, 海底 `Under the sea` 海の底, 飞船 `Spaceship` 宇宙船, 录音棚 `Recording studio` 録音スタジオ, 像素办公室 `Pixel office` ピクセルオフィス.

## Read these only when you need them

- **A place of their own:** [references/scene.md](references/scene.md). It takes more work, and it does not change the words.
