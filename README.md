# #074 — Robotics Simulator (Intermediate)

Program a grid robot through obstacle courses — a simulation, no real hardware involved.

## Features
- **Canvas arena** (12×9 grid) with robot, heading indicator, obstacles, goal cell and a live front-sensor ray.
- **Programming**: add Forward / Turn left / Turn right / Wait commands with buttons, or type a program (`F F R F…`) and load it. Delete individual commands; program persists in `localStorage`.
- **Run / Step / Reset**: animated execution, single-stepping, collision detection (walls and obstacles stop the run with an explanation).
- **Simulated sensors**: front distance (free cells ahead), heading, position, and a battery that drains per command and stops the robot when empty.
- **3 levels** (open floor, wall with a gap, maze corners) with completion tracked and persisted.

## How to run
Open `index.html` in any modern browser (`file://` works). No server, build step or internet needed.

## Tech
Single self-contained HTML file, inline CSS + vanilla JavaScript, Canvas 2D. No CDN, external assets or APIs.

## Honest limits
- Grid movement with perfect turns — no physics, momentum, wheel slip or sensor noise.
- The "sensors" are exact counts from the grid, unlike real ultrasonic/IR sensors.
- Battery drain is a made-up rule for the game, not a model of any real robot.

Built by MITHAIGHAR TOUFIQ
