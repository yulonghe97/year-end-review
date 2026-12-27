# Make a custom place

A place is one JSON file: colors and small pixel drawings. It cannot run code, and it does not change the words. Write it to `scene.json` and run:

```sh
node scripts/show.mjs show.txt --scene scene.json
```

The script says what is wrong with the file. The place goes into the same link as the show.

## Start small

Take the nearest place, and change only what you need. Most requests need new colors, one hat, and two or three props.

```sh
node scripts/show.mjs --place shop > scene.json   # shop, court, sea, ship, studio
```

This gives you colors and small things to start from. The ready places also have a drawn background of their own, which a custom place does not get. Use `room` and `far` for that.

Take the idea from the year of the user, not from the word "office". Somebody who opened a bakery gets an oven that never cools down.

## The room

One unit is one pixel. The room is about 250 wide and 112 high. `x: 0` is the middle.

- The wall goes from y 0 to 77. The floor starts at 77.
- The desk and the robots stand from x -45 to 45. Keep that empty. The door is at x 60 to 80.
- `room` decides the layout. `inside` is a wall with a small window. `wide` has one window along the whole wall, as in a train, a tower, or a ship. `outside` has no wall: the sky is the whole background, and the floor is the ground. Pick the one that makes this place look like no other.
- The door and the desk are always there. Outside, the door stands on its own.
- A phone shows only x -56 to 56. It hangs the first two wall props above the window, so a phone needs at least one wall prop.

```json
{
  "name": "up to 6 Chinese characters or 2 words",
  "room": "inside | wide | outside",
  "wall": ["#main", "#stripe"], "wallLow": "#base of the wall",
  "floor": ["#main", "#gaps"], "desk": ["#top", "#front"],
  "sky": ["#top", "#middle", "#bottom"],
  "weather": "snow | rain | petals | bubbles | stars | embers | none",
  "far": { "c": {}, "g": [] }, "coat": "#clothes of the robots",
  "hat": { "c": { "k": "#1d1528", "w": "#fffaf0" }, "g": ["..kkkk..", ".kwwwwk."] },
  "props": [ { "x": -80, "y": 80, "art": { "c": {}, "g": [] } } ],
  "item": { "c": {}, "g": [] },
  "words": { "hold": "what somebody shouts to interrupt", "stamp": "what the boss stamps at the end" }
}
```

- Colors are `#rrggbb`. Use strong colors that belong to this place and its time of day. Keep the background and the floor clearly apart.
- A drawing has one letter for each color in `c`, and `g` holds its rows. `.` is empty. Every row has the same length.
- `y` of a prop is its bottom edge. Things on the wall: 30 to 60. Things on the floor: 80.

| Drawing | Wide | High | |
|---|---|---|---|
| `far` | 24 to 40 | 14 to 28 | Only for `wide` and `outside`. One large thing in the distance, at double size: a mountain, a lighthouse, a castle |
| `hat` | 14 to 20 | 5 to 9 | The robots wear it. The last rows sit on the head |
| `props` | 12 to 34 | 12 to 34 | 3 to 5 of them, one or two on the wall |
| `item` | 9 to 12 | 9 to 14 | Optional. The running detail. It piles up during the show |

## Draw so that people know it at once

- Draw a dark outline in `#1d1528` around each thing.
- Use 3 to 6 colors for each drawing: a base, a shadow, a light, and one accent.
- Pick things with a clear outline: an oven, an anchor, a tent. Do not draw thin or detailed things.
- Do not write words with pixels, except one or two big letters.

## Look at it

The script opens the show. If you can take a screenshot of the browser, look at the room on a wide window and on a phone. Fix what nobody would recognize. If you cannot look, tell the user that you did not see it.
