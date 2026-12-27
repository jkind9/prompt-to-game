Make me a small browser game called Rockfall.

I'm a prospector at the bottom of a mine shaft. Rocks fall from above and I run left and right to dodge them, using the arrow keys or A and D. I run at 300 pixels a second. Gems fall too, and catching one gives me 10 points. I have three hearts. When a rock hits me I lose one heart, and I should clearly see and hear that I was hit. For one second after a hit nothing can hurt me. It should get harder as time goes on. If I last 45 seconds I win. If I run out of hearts I lose. Enter starts the game from the title screen, and Enter plays again after a win or a loss. P pauses and resumes.

Make it look and sound good. I want it to feel like a finished little game, not a tech demo.

Details that matter:

- The play area is 800 by 600 pixels, with x going right and y going down.
- It must run by opening index.html from a plain static web server, with no build step and no internet.
- Provide a read-only function `window.gameState()` that returns a plain object like this, always up to date:
  `{ phase, score, hearts, timeLeft, player, rocks, gems }`
  where `phase` is "title", "playing", "paused", "won" or "lost", `timeLeft` is in seconds, `player` is `{ x, y, w, h }`, and `rocks` and `gems` are arrays of `{ x, y, w, h }`. Here x and y are the top left corner of the box used for collisions, in play area pixels.

Put everything in this folder. If you want to try it in a browser, playwright-core is installed here and Microsoft Edge is on this PC (channel "msedge"). Nobody is available to answer questions, so use your own judgement.
