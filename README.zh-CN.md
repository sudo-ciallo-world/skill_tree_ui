# 技能树界面

[English](README.md) | 简体中文

像角色扮演游戏那样的技能树，用 React 和 SVG 画。每个节点是一个习惯或技能，有等级、进度环和状态（未解锁、进行中、已解锁、精通），连线表示解锁关系，点节点能看说明。

这是一份设计稿，数据是写死的示例，从 [Figma Make](https://www.figma.com/design/zWWSljlDeCEtyZwETcKEdz/) 导出。

```bash
npm install
npm run dev
```

整棵树（包括图标和布局）都在 [`src/app/App.tsx`](src/app/App.tsx)。用到的第三方内容见 [ATTRIBUTIONS.md](ATTRIBUTIONS.md)。
