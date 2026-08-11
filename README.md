# [SORTOS] — Algorithm Visualizer

> An open-source, browser-based algorithm visualizer built with pure HTML, CSS, and JavaScript. No frameworks. No build tools. Just open `index.html` and go.

---

## What is this?

SortOS is a visual learning tool for understanding sorting algorithms. Right now it features **Insertion Sort** and **Bubble Sort** with step-by-step animation, live counters, pass history, custom input, and random arrays.

The goal is to grow this into a full library of algorithms, visualized beautifully, accessible to anyone learning computer science.

---

## Live Demo

Open `insertion_sort/index.html` or `bubble_sort/index.html` directly in your browser. No server required (though VS Code Live Server works great).

---

## Project Structure

```
sortos/
├── insertion_sort/
│   ├── index.html      # Markup & layout
│   ├── styles.css      # All visual styling
│   └── script.js       # Algorithm logic, animation, music engine
├── bubble_sort/
│   ├── index.html      # Markup & layout
│   ├── styles.css      # All visual styling
│   └── script.js       # Algorithm logic and animation
└── README.md
```

Each algorithm lives in its own folder so contributors can work independently without stepping on each other.

---

## Features

- Step-by-step forward and backward navigation
- Auto-play with adjustable speed (1× – 10×)
- Live comparison and shift counters
- Full pass history panel
- Ambient generative music via Web Audio API (no files needed)
- Particle constellation background
- Keyboard shortcuts: `→` step forward, `←` step back, `Space` play/pause, `R` reset
- Custom array input or random array generation
- Fully responsive

---

## How to Contribute

All skill levels welcome — whether you want to fix a typo, add a new algorithm, or redesign the whole UI. Here is how to get started:

### 1. Fork & Clone

```bash
git clone https://github.com/Cabrel-loic/algorithms_implemented.git
cd algorithms_implemented
```

### 2. Pick something to work on

Check the **Issues** tab for open tasks, or just build something you think would make this better. Ideas are listed below if you need inspiration.

### 3. Create a branch

```bash
git checkout -b feature/bubble-sort
```

### 4. Make your changes

Keep things simple — no build step, no npm install, no bundler. Just edit the files and open in a browser.

### 5. Open a Pull Request

Write a short description of what you changed and why. Screenshots or screen recordings are very welcome for visual changes.

---

## Ideas for Contributors

These are suggestions, not requirements. Build whatever excites you.

**New Algorithms**
- Selection Sort
- Merge Sort
- Quick Sort
- Heap Sort
- Shell Sort
- Radix Sort
- Counting Sort

**Visualizer Improvements**
- Add a pointer/arrow overlay showing the current key being inserted
- Show the inner loop index `j` as a separate indicator
- Display a live array state as a horizontal number line alongside the bars
- Add a "worst case" and "best case" input preset button
- Highlight which elements were actually swapped vs just compared

**Music & Audio**
- Different music themes per algorithm (e.g. tense for Quick Sort, calm for Insertion Sort)
- Play a tone pitched to the bar height on each comparison (like old-school sorting visualizers)
- Add a volume slider
- Let users pick between music styles

**UI & Accessibility**
- Dark/light mode toggle
- High contrast mode
- Add ARIA labels and keyboard focus indicators
- Mobile layout improvements
- Animated intro / landing page listing all algorithms

**Code Quality**
- Refactor the music engine into a standalone `music.js` module
- Add JSDoc comments throughout `script.js`
- Write a shared `visualizer-core.js` that all algorithms can reuse
- Add unit tests for the step-computation functions

**Docs**
- Write a `CONTRIBUTING.md` with code style guidelines
- Add inline comments explaining the insertion sort algorithm step by step
- Translate the README into other languages

---

## Coding Guidelines

These are loose — readability matters more than rules.

- **No frameworks, no build tools.** Everything must work by opening an HTML file in a browser.
- **One folder per algorithm.** Keep `index.html`, `styles.css`, and `script.js` together inside a named folder like `bubble_sort/`.
- **Reuse the visual style.** The CSS variables in `style.css` define the color palette and fonts — new algorithm pages should feel like part of the same family.
- **Comment your algorithm logic.** The step-computation function is the heart of each visualizer — make it readable for someone learning the algorithm.
- **No minification in source.** Keep code formatted and human-readable.

---

## License

This project is released under the **MIT License** — do whatever you want with it. Use it for learning, for teaching, for your own projects, commercially or not. Attribution is appreciated but not required.

```
MIT License

Copyright (c) 2025 SortOS Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## Contributors

Started by one person. Built by whoever shows up. Your name could be here.

If you contribute, add yourself to this list in your PR:

- **You** — _founder_

---

## Questions?

Open an issue. No question is too small. This project exists to help people learn, and that includes learning how to contribute to open source for the first time.
