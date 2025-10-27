Pac-Man: The Core Chase

A minimal Pac-Man-like game using HTML/CSS/JavaScript.

How to run

- Open `index.html` in a modern browser (double-click the file).
- Or serve the folder and open http://localhost:8000 in your browser. Example (PowerShell):

```powershell
# from the project folder
python -m http.server 8000
# then open http://localhost:8000
```

Controls

- Arrow keys or WASD to move Pac-Man.
- Press R to restart the page.

Gameplay

- Eat all dots to win.
- A single red ghost chases Pac-Man; colliding with it loses a life.
- You have 3 lives.

Notes

- The implementation is intentionally simple: grid-based movement and a BFS-based ghost chase.
- If you want features (multiple ghosts, power pellets, sound, mobile controls), tell me which and I can add them.