# Level 0 – Elevator process sketch

## What to keep track of

- **Elevator**: current floor, direction (up/down), list of pickup requests (who is waiting and where), list of current riders (who is on board and their drop-off floor).
- **Per request**: person identity, current floor (pickup), drop-off floor.
- **Efficiency**: total floors traversed, total stops (to compare algorithms).

## Modern elevator pickup/dropoff strategy (concept)

- **Direction-based batching**: Often elevators keep a “current direction” and only pick up riders going that way, then reverse when there are no more requests in that direction (SCAN-like).
- **Request order (FCFS)**: Simpler approach: serve requests in the order they were made. Pick up and drop off each person in sequence. This challenge uses this model for Levels 1–5.
- **Lobby return**: Many buildings have elevators return to the lobby when idle (e.g. before noon) to be ready for the next rider; after noon they may stay at the last drop-off to save energy (Level 6).
