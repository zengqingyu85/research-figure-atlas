# 科研绘图图谱 · 配色色卡库

一个属于你自己的科研绘图工作台，综合参考了 **Xplore-LAB 科研绘图图谱** 与 **Academic Color 学术配色库** 的思路：
把顶刊论文插图里的配色与图表结构，整理成一套随手可查、可复制、可收藏的本地工具。

纯静态前端，**无需安装、无需联网**：双击 `index.html` 即可在浏览器中打开（推荐 Chrome / Edge / Firefox）。

## 内容

| 模块 | 内容 |
| --- | --- |
| 配色色卡库 | 36 套学术配色：Nature (NPG)、Science、Lancet、NEJM、JAMA、JCO、D3、Tableau、ggplot2、ColorBrewer、Okabe–Ito、Paul Tol、莫兰迪、马卡龙、中国传统色，以及 Viridis / Plasma / Inferno / Magma / Cividis / RdBu / Coolwarm / Spectral 等渐变色卡 |
| 科研绘图图谱 | 24 种论文常见图表：折线图、面积图、散点图、气泡图、分组柱状图、堆叠柱状图、水平条形图、箱线图、小提琴图、山脊图、密度图、直方图、聚类热图、火山图、PCA/UMAP、环形图、桑基图、瀑布图、雷达图、平行坐标图、相关性矩阵、森林图、Kaplan–Meier 生存曲线、网络图 |
| 图片取色器 | 上传论文插图 / 显微照片，点击画布精确取色，K-means 一键提取主色，支持取色历史 |
| 我的配色 | 收藏整套色卡、手动增删颜色、随机生成灵感色、导出 JSON 备份（保存在浏览器 localStorage） |

## 特色

- **实时套用**：选定任意色卡，图谱里所有 24 张图即时重绘；点击色卡「预览 / 代码」可同时看到 4 张图表效果。
- **色觉模拟**：图谱页可切换 原彩 / 红色盲 / 绿色盲 / 蓝黄色盲 预览。
- **多格式复制**：单色 HEX、整套 HEX / RGB / JSON，以及 Python (matplotlib)、R (ggplot2)、CSS 变量代码。
- **色差评估**：对分类色卡自动计算最小两两 CIEDE 色差 ΔE，辅助判断颜色区分度。
- **图表知识库**：每种图表附「适用场景 / 数据形态 / 推荐色卡类型 / 设计要点 / 常见误区 / Python 示例」。
- **明暗主题**、响应式布局、离线可用。

## 文件结构

```
research-figure-atlas/
├─ index.html          页面结构
├─ styles.css          样式（浅色 / 深色主题）
├─ data.js             色卡与图表元数据（想加色卡或图表改这里）
├─ figures.js          24 个图表的纯 SVG 绘制函数 + 颜色工具
├─ app.js              搜索筛选、弹窗、取色器、我的配色等交互
├─ dist/
│  └─ research-figure-atlas.html  全部内联的单文件版，便于分享与携带
└─ screenshots/        预览截图
```

## 如何添加自己的色卡

打开 `data.js`，在 `PALETTES` 数组里追加一项即可：

```js
{
  id: 'my-lab', name: '课题组主色', zh: '课题组主色', type: 'categorical', // categorical | sequential | diverging
  tags: ['自建'], source: '课题组',
  note: '一句话说明适用场景。',
  colors: ['#26456E', '#F2A65A', '#3E9C8F', '#C8553D']
}
```

## 说明

- 所有数据只保存在本机浏览器（localStorage），不会上传到任何服务器。
- 色卡 HEX 值整理自 ggsci、ColorBrewer、matplotlib、Paul Tol、Okabe–Ito 等公开配色资料。
- 图表示例数据均为程序生成的示意数据，仅用于展示配色效果。
