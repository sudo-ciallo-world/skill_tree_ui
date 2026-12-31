# Skill Tree UI

English | [简体中文](README.zh-CN.md)

What if building focus worked like a strategy game? This is a skill tree for habits: get good at one, and the next one unlocks.

![Skill tree with eight focus skills; one node is open and shows its level and progress](docs/screenshot.png)

I designed it for **FocusFlow**, my own app for getting work done. The idea comes from the national focus trees in strategy games: you always see where you are, what comes next and what it leads to. A to-do list does not show that.

- **Three branches** to switch between: Focus Core, Time Sovereignty and Deep Flow.
- **Each node is one skill** with a level and a progress ring. Its look tells you whether it is locked, in progress, active or mastered.
- **Lines show what unlocks what.** Click a node to read what the skill means.

This is a design prototype with sample data, so nothing is saved. The labels are mostly in Chinese. I made it in [Figma Make](https://www.figma.com/design/zWWSljlDeCEtyZwETcKEdz/), which generated the React and SVG code.

## Run

```bash
npm install
npm run dev
```

The whole tree is in [`src/app/App.tsx`](src/app/App.tsx). Third-party parts are listed in [ATTRIBUTIONS.md](ATTRIBUTIONS.md).
