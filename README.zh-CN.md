# 技能树界面

[English](README.md) | 简体中文

如果练专注像玩策略游戏一样呢？这是一棵习惯的技能树：练好一个，就解锁下一个。

![八个专注技能组成的技能树，点开的节点显示等级和进度](docs/screenshot.png)

这是我给自己的专注应用 **FocusFlow** 做的界面设计，灵感来自策略游戏里的国策树：一眼看到自己走到哪、下一步是什么、再往后通向哪里。普通的待办清单看不出这些。

- **三条分支**可以切换：专注核心、时间主权、深度心流。
- **每个节点是一项技能**，有等级和进度环，看样子就知道是锁定、进行中、已解锁还是精通。
- **连线表示谁解锁谁**，点节点能看这项技能的说明。

这是设计原型，用的是示例数据，不会保存进度。界面在 [Figma Make](https://www.figma.com/design/zWWSljlDeCEtyZwETcKEdz/) 里做的，React 和 SVG 代码由它生成。

## 运行

```bash
npm install
npm run dev
```

整棵树都在 [`src/app/App.tsx`](src/app/App.tsx)。用到的第三方内容见 [ATTRIBUTIONS.md](ATTRIBUTIONS.md)。
