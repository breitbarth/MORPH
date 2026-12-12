# Driving practice without a robot

This prototype gives a student a way to try the driving lesson at home or while a classmate uses the robot. It uses the same four questions as the connected activity. Students can tap the controls or use W, A, S and D. Each tap moves one square or turns a quarter turn. Wheel feedback explains what made the robot move.

After the questions, ask the student to predict a route from B4 to the flag at D2, starting facing north. Let them test the plan, reset the board and try a different route. Ask which wheels ran backward when they turned.

## Try it in the learning hub

From the `web` directory with Node.js 24 and pnpm 10, run the following commands.

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

Open the development server and visit `/hub/lesson/driving/k-5/try-it-out`. Choose **Practice without a robot**. The same activity is available under `6-12` and `uni`. At the flag, continue to the next page of the selected track. **Back to lesson** or Escape closes practice and clears its state.

## Make a copy for a student

After installing the dependencies, run the following from `web`.

```sh
node scripts/export-practice.mjs
```

Open `build/MORPH-Driving-Practice.html` in a browser with JavaScript enabled. This single file can be used offline. It includes the board and questions, with no account, server or robot connection. The student can restart as often as needed.

## Check behavior

Run `node --test tests/driving-practice.test.mjs` from `web` to check wheel directions, movement relative to heading, board edges and the route to the flag.

- Try a wrong answer, then a correct one. The student should be able to retry the same question.
- Close and reopen the activity. The board should reset to B4 facing north.
- Complete all four questions. From the new starting position, press W, W, D, W, W. The flag should be reached in five moves.
- Check each track's continuation link. The next page should be its own Task 3.
- The practice activity should open no robot connection, send no commands and save no course progress.

This is a conceptual exercise. It does not model speed, inertia or wheel slip. Reaching the flag demonstrates a plan on the grid. It does not certify physical driving skills.

Codex assisted with this prototype and its tests.
