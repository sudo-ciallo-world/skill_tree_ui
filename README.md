# Skill Tree UI

English | [简体中文](README.zh-CN.md)

A skill tree like in a role-playing game, drawn in React and SVG. Each node is a habit or skill with a level, a progress ring and a state (locked, in progress, unlocked, mastered); lines show what unlocks what. Click a node to read its description.

This is a design study with fixed sample data. It was exported from [Figma Make](https://www.figma.com/design/zWWSljlDeCEtyZwETcKEdz/), and the labels are in Chinese.

```bash
npm install
npm run dev
```

The whole tree, including icons and layout, is in [`src/app/App.tsx`](src/app/App.tsx). Third-party parts are listed in [ATTRIBUTIONS.md](ATTRIBUTIONS.md).
