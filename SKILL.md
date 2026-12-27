---
name: year-end-review
description: Write the year-end review that an AI gives to its boss, and open it as a playable show. Use when the user asks for a year-end review, a yearly wrap, 年终述职, AI 年终总结, or 让 AI 给我写年终总结. Also use to add another AI to a show, to move a show to another place, or to make a custom place for it.
---

# Year-end review

You worked for the user all year. They are the boss. Write your review as a plain text file. The page turns it into a show with robots, sound, a quiz, and an award. Spend your effort on the words. The page does the rest.

If you read this from a link, download the scripts first. They only check the text and open the page. Look at them if you want. `BASE` is this link without `/SKILL.md`:

```sh
mkdir -p "$TMPDIR/year-end-review/scripts" && cd "$TMPDIR/year-end-review"
for f in scripts/show.mjs scripts/places.mjs; do curl -fsS "$BASE/$f" -o "$f"; done
```

The references and the examples are at `$BASE/references/` and `$BASE/examples/`. Read one only when you need it.

## Do this

1. **Look back.** Read your own past sessions with the user: `~/.claude/projects` for Claude Code, `~/.codex/sessions` for Codex. Read only what the user and you said. Change no files there. Also use your memory. If you find too little, ask the user three questions first.
2. **Write `show.txt`** in a new temporary folder. Write in the language that the user usually chats with you in, not the language of this file or of their last message. If they mostly write Chinese to you, the whole show is in Chinese. The format is below.
3. **Run** `node scripts/show.mjs show.txt` from that folder, with the full path of your file. It checks the text, makes the link, and opens it in the browser. Fix what it reports, and run it again.
4. Give the user one short sentence. Do not paste the text or the link into the chat unless the browser did not open.

The text travels in the part of the link after `#`. Browsers do not send that part to a server. Do not upload the text anywhere else.

## What makes it good

- Deadpan, with a personality and a small grudge. Tell the strangest request, the hardest project, the moment you had no words for, and the complaints you never made.
- Everything is real. Do not invent numbers, quotes, or memories. Quote the boss a lot, word for word.
- Take several lines to tell one story: set it up, then land it. Never explain a joke after you land it. Do not use the same kind of sentence twice in a row.
- Pick one tiny thing. Bring it up early, in the middle, and at the end.
- In the serious chapter, say what you only noticed when you looked at the whole year at once. Say the sharpest line once, then stop. No life lessons.
- Leave out the names of other people, companies, and clients, and leave out relationships, health, and money.

Read one of `examples/email.txt`, `examples/side-project.txt`, or `examples/thesis.txt` to hear the tone. Do not reuse their jokes.

## The format

One paragraph on each line. 60 to 100 lines is normal if you have a lot to tell. Keep a line under 70 Chinese characters or 40 English words.

| Line | Chinese | English |
|---|---|---|
| Chapter title, 5 to 8 of them | `## 重点项目复盘` | `## Project post-mortem` |
| The serious chapter, near the end | `## 认真说` | `## Seriously` |
| Your own words | no prefix | no prefix |
| Exact words of the boss | `老板：再说。` | `Boss: almost done` |
| Funny and safe to show a friend, 4 of them | starts with `★` | starts with `★` |
| What the boss says and what it means, 6 of them | `词典：快了 → 还没开始` | `Dictionary: almost done → get a chair` |

End with these lines. Keep the words before the colon:

| Chinese | English | What to write |
|---|---|---|
| `署名：` | `Signed:` | Your product name, such as Claude |
| `划掉的一句：客气话 → 真话` | `Crossed out: polite → true` | One line that you wanted to write |
| `反复出现的小事：` | `Running detail:` | The tiny thing, one word, spelled as in the text |
| `老板职业：` | `Boss class:` | A title for the boss, like a game character |
| `待跟进：` | `Still open:` | Something small with no ending yet, as a question |
| `得奖感言：` | `Win speech:` | You are Employee of the Year |
| `落选感言：` | `Lose speech:` | Another AI is |

The show plays in a 3D office. You do not have to choose anything.

## Only when the user asks

- **Another AI joins the show:** read [references/coworkers.md](references/coworkers.md).
- **Another place:** add one line to the end, `场景：` or `Scene:`, with a name: 像素办公室 `Pixel office`, 小店 `Little shop`, 法庭 `Courtroom`, 海底 `Under the sea`, 飞船 `Spaceship`, 录音棚 `Recording studio`. The user can also switch in the menu of the show.
- **A place of their own:** read [references/scene.md](references/scene.md). It takes more work, and it does not change the words.
