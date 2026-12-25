/* 科研绘图图谱 · 配色色卡库 —— 数据层
 * PALETTES: 色卡（分类色 / 顺序色 / 发散色）
 * FIGURES : 科研图表图谱（含适配色卡类型与绘图建议）
 */

const PALETTES = [
  /* ───────────── 顶刊期刊配色 ───────────── */
  {
    id: 'npg', name: 'Nature (NPG)', zh: '自然 · NPG 配色', type: 'categorical',
    tags: ['顶刊', '高对比'], source: 'ggsci · Nature Publishing Group',
    note: 'Nature 系期刊图表中最常见的十色组合。红、蓝、青对比强，适合 2–8 个类别的分组比较。',
    colors: ['#E64B35', '#4DBBD5', '#00A087', '#3C5488', '#F39B7F', '#8491B4', '#91D1C2', '#DC0000', '#7E6148', '#B09C85']
  },
  {
    id: 'science', name: 'Science (AAAS)', zh: '科学 · AAAS 配色', type: 'categorical',
    tags: ['顶刊', '沉稳'], source: 'ggsci · AAAS Science',
    note: 'Science 期刊的十色方案，深蓝与玫红为主色，整体饱和而不刺眼。',
    colors: ['#3B4992', '#EE0000', '#008B45', '#631879', '#008280', '#BB0021', '#5F559B', '#A20056', '#808180', '#1B1919']
  },
  {
    id: 'lancet', name: 'The Lancet 柳叶刀', zh: '柳叶刀配色', type: 'categorical',
    tags: ['顶刊', '医学'], source: 'ggsci · The Lancet',
    note: '柳叶刀经典九色，蓝、红、绿、紫交替，常用于生存曲线与亚组分析。',
    colors: ['#00468B', '#ED0000', '#42B540', '#0099B4', '#925E9F', '#FDAF91', '#AD002A', '#ADB6B6', '#1B1919']
  },
  {
    id: 'nejm', name: 'NEJM 新英格兰', zh: '新英格兰医学杂志配色', type: 'categorical',
    tags: ['顶刊', '医学'], source: 'ggsci · New England Journal of Medicine',
    note: 'NEJM 八色方案，色彩温和、明度层次清晰，适合临床试验类多组图表。',
    colors: ['#BC3C29', '#0072B5', '#E18727', '#20854E', '#7876B1', '#6F99AD', '#FFDC91', '#EE4C97']
  },
  {
    id: 'jama', name: 'JAMA', zh: '美国医学会杂志配色', type: 'categorical',
    tags: ['顶刊', '医学'], source: 'ggsci · JAMA',
    note: '低饱和、灰调为主的七色组合，排版克制，适合长表格与多面板图。',
    colors: ['#374E55', '#DF8F44', '#00A1D5', '#B24745', '#79AF97', '#6A6599', '#80796B']
  },
  {
    id: 'jco', name: 'JCO 临床肿瘤学', zh: '临床肿瘤学期刊配色', type: 'categorical',
    tags: ['顶刊', '医学'], source: 'ggsci · Journal of Clinical Oncology',
    note: 'JCO 十色，蓝黄为主、红灰点缀，信息密度大时依然可读。',
    colors: ['#0073C2', '#EFC000', '#868686', '#CD534C', '#7AA6DC', '#003C67', '#8F7700', '#3B3B3B', '#A73030', '#4A6990']
  },

  /* ───────────── 经典绘图库默认 ───────────── */
  {
    id: 'd3', name: 'D3 Category10', zh: 'D3 默认十色', type: 'categorical',
    tags: ['经典', '通用'], source: 'D3.js · Category10',
    note: '数据可视化领域最常见的默认分类色板，通用、辨识度高。',
    colors: ['#1F77B4', '#FF7F0E', '#2CA02C', '#D62728', '#9467BD', '#8C564B', '#E377C2', '#7F7F7F', '#BCBD22', '#17BECF']
  },
  {
    id: 'tableau', name: 'Tableau 10', zh: 'Tableau 十色', type: 'categorical',
    tags: ['经典', '通用', '柔和'], source: 'Tableau · Category 10',
    note: '比 D3 更柔和、更现代，适合仪表板与多系列报告图。',
    colors: ['#4E79A7', '#F28E2B', '#E15759', '#76B7B2', '#59A14F', '#EDC948', '#B07AA1', '#FF9DA7', '#9C755F', '#BAB0AC']
  },
  {
    id: 'ggplot', name: 'ggplot2 默认', zh: 'ggplot2 色相环', type: 'categorical',
    tags: ['经典', 'R'], source: 'ggplot2 · hue palette',
    note: 'R 语言 ggplot2 的默认色相环，R 用户零成本复用。',
    colors: ['#F8766D', '#D89000', '#A3A500', '#39B600', '#00BA38', '#00BFC4', '#00B0F6', '#9590FF', '#E76BF3', '#FF62BC']
  },
  {
    id: 'set1', name: 'ColorBrewer Set1', zh: 'Set1 强对比', type: 'categorical',
    tags: ['经典', '高对比'], source: 'ColorBrewer 2.0 · Set1',
    note: '经典定性色板，颜色饱和、区分度极高，适合 3–7 类的柱状与折线图。',
    colors: ['#E41A1C', '#377EB8', '#4DAF4A', '#984EA3', '#FF7F00', '#FFFF33', '#A65628', '#F781BF', '#999999']
  },
  {
    id: 'set2', name: 'ColorBrewer Set2', zh: 'Set2 柔和', type: 'categorical',
    tags: ['经典', '柔和'], source: 'ColorBrewer 2.0 · Set2',
    note: '同一色系的低饱和版本，浅底色下依然清楚，适合面积图与堆叠图。',
    colors: ['#66C2A5', '#FC8D62', '#8DA0CB', '#E78AC3', '#A6D854', '#FFD92F', '#E5C494', '#B3B3B3']
  },
  {
    id: 'dark2', name: 'ColorBrewer Dark2', zh: 'Dark2 深色', type: 'categorical',
    tags: ['经典', '印刷友好'], source: 'ColorBrewer 2.0 · Dark2',
    note: '明度偏低、打印不灰，适合期刊黑白印刷前的彩色稿与海报。',
    colors: ['#1B9E77', '#D95F02', '#7570B3', '#E7298A', '#66A61E', '#E6AB02', '#A6761D', '#666666']
  },
  {
    id: 'paired', name: 'ColorBrewer Paired', zh: 'Paired 成对配色', type: 'categorical',
    tags: ['经典', '成对'], source: 'ColorBrewer 2.0 · Paired',
    note: '十二色两两成对（深/浅），适合「对照–处理」成对出现的数据。',
    colors: ['#A6CEE3', '#1F78B4', '#B2DF8A', '#33A02C', '#FB9A99', '#E31A1C', '#FDBF6F', '#FF7F00', '#CAB2D6', '#6A3D9A', '#FFFF99', '#B15928']
  },

  /* ───────────── 色盲友好 ───────────── */
  {
    id: 'okabe', name: 'Okabe–Ito', zh: '冈部–伊藤 色盲友好色板', type: 'categorical',
    tags: ['色盲友好', '通用', '高对比'], source: 'Okabe & Ito (2008) · Nature Methods 推荐',
    note: '科学界公认的色觉友好方案，对红绿色盲仍可区分，投稿配图首选之一。',
    colors: ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7', '#000000']
  },
  {
    id: 'tolbright', name: 'Paul Tol Bright', zh: 'Paul Tol · 明亮', type: 'categorical',
    tags: ['色盲友好', '明亮'], source: 'Paul Tol · Technical Note SRON/EPS/TN/09-002',
    note: '面向出版印刷设计的七色方案，明亮但不刺眼，色盲友好。',
    colors: ['#4477AA', '#EE6677', '#228833', '#CCBB44', '#66CCEE', '#AA3377', '#BBBBBB']
  },
  {
    id: 'tolmuted', name: 'Paul Tol Muted', zh: 'Paul Tol · 柔和', type: 'categorical',
    tags: ['色盲友好', '柔和'], source: 'Paul Tol · Technical Note SRON/EPS/TN/09-002',
    note: '低饱和九色 + 灰色，适合线条密集的多组折线图。',
    colors: ['#332288', '#88CCEE', '#44AA99', '#117733', '#999933', '#DDCC77', '#CC6677', '#882255', '#AA4499', '#DDDDDD']
  },
  {
    id: 'tolvibrant', name: 'Paul Tol Vibrant', zh: 'Paul Tol · 鲜艳', type: 'categorical',
    tags: ['色盲友好', '高对比'], source: 'Paul Tol · Technical Note SRON/EPS/TN/09-002',
    note: '高饱和、高对比的六色方案，适合会议海报与幻灯片。',
    colors: ['#0077BB', '#33BBEE', '#009988', '#EE7733', '#CC3311', '#EE3377', '#BBBBBB']
  },

  /* ───────────── 柔和 · 设计感色板 ───────────── */
  {
    id: 'morandi', name: '莫兰迪 Morandi', zh: '莫兰迪灰调', type: 'categorical',
    tags: ['柔和', '高级灰'], source: '原创精选 · 莫兰迪色系',
    note: '低饱和灰调配色，画面安静克制，适合机制示意图、图形摘要和多面板大图。',
    colors: ['#8C6F6A', '#A9B4A0', '#C9B79C', '#7F8C9A', '#D5C7B9', '#9E8B8E', '#B6C4B6', '#C7A9A0', '#6E7F80', '#D9CBB8']
  },
  {
    id: 'pastel', name: '马卡龙 Pastel', zh: '马卡龙粉彩', type: 'categorical',
    tags: ['柔和', '浅色'], source: '原创精选 · 粉彩色系',
    note: '明亮轻快的粉彩色，适合展示型图表与汇报 PPT，打印时建议加深轮廓线。',
    colors: ['#F6A6B8', '#F8D77E', '#A9DCD6', '#B9A6E0', '#A9D8A0', '#F4B48B', '#9CC0EA', '#E2CCBD']
  },
  {
    id: 'earth', name: '大地色 Earth', zh: '大地 · 自然色系', type: 'categorical',
    tags: ['柔和', '自然'], source: '原创精选 · 大地色系',
    note: '取自土壤、植被与岩石的自然色阶，适合生态、地理、环境方向。',
    colors: ['#5C4033', '#8B5E3C', '#C19A6B', '#D9C3A5', '#6B7F5E', '#A3B18A', '#B5838D', '#7A9E9F']
  },
  {
    id: 'chinese', name: '中国传统色', zh: '传统色 · 东方色谱', type: 'categorical',
    tags: ['柔和', '人文'], source: '原创精选 · 中国传统色',
    note: '朱砂、石青、藤黄、黛、竹青、绛紫等传统色，适合人文社科与综述插图。',
    colors: ['#C33B2E', '#1685A9', '#F2C230', '#3B3B4F', '#789262', '#8C4356', '#D6ECF0', '#955539']
  },
  {
    id: 'ocean-earth', name: 'Terra Cotta', zh: '海与陶土', type: 'categorical',
    tags: ['现代', '设计感'], source: 'iid.sh · Color',
    note: '深青、薄荷、沙黄与陶红的冷暖平衡，适合亮点与基线对照的现代排版。',
    colors: ['#264653', '#2A9D8F', '#E9C46A', '#F4A261', '#E76F51']
  },
  {
    id: 'mono', name: '黑白灰 Monochrome', zh: '灰度 · 印刷友好', type: 'categorical',
    tags: ['灰阶', '印刷友好', '色盲友好'], source: '通用 · 灰阶',
    note: '纯灰阶方案：黑白打印不丢信息，也可用来检查各色在灰度下的明度区分度。',
    colors: ['#1A1A1A', '#4D4D4D', '#7F7F7F', '#A6A6A6', '#C9C9C9', '#E3E3E3']
  },

  /* ───────────── 顺序 / 连续渐变色 ───────────── */
  {
    id: 'viridis', name: 'Viridis', zh: 'Viridis · 感知均匀', type: 'sequential',
    tags: ['渐变', '色盲友好', '科学标准'], source: 'matplotlib · perceptually uniform',
    note: '感知均匀、色盲友好的连续色图，默认热图与等值线图的第一选择。',
    colors: ['#440154', '#482878', '#3E4A89', '#31688E', '#26828E', '#1F9E89', '#35B779', '#6DCD59', '#B4DE2C', '#FDE725']
  },
  {
    id: 'plasma', name: 'Plasma', zh: 'Plasma · 高对比连续色', type: 'sequential',
    tags: ['渐变', '色盲友好'], source: 'matplotlib · perceptually uniform',
    note: '紫–橙–黄高亮渐变，深色背景与投影展示效果极佳。',
    colors: ['#0D0887', '#46039F', '#7201A8', '#9C179E', '#BD3786', '#D8576B', '#ED7953', '#FB9F3A', '#FDCA26', '#F0F921']
  },
  {
    id: 'inferno', name: 'Inferno', zh: 'Inferno · 火焰连续色', type: 'sequential',
    tags: ['渐变', '色盲友好'], source: 'matplotlib · perceptually uniform',
    note: '黑–紫–红–金渐变，暗部层次丰富，适合显微成像与密度热图。',
    colors: ['#000004', '#1B0C41', '#4A0C6B', '#781C6D', '#A52C60', '#CF4446', '#ED6925', '#FB9B06', '#F7D13D', '#FCFFA4']
  },
  {
    id: 'magma', name: 'Magma', zh: 'Magma · 岩浆连续色', type: 'sequential',
    tags: ['渐变', '色盲友好'], source: 'matplotlib · perceptually uniform',
    note: '与 Inferno 同族，粉紫过渡更柔和，适合体渲染与热图。',
    colors: ['#000004', '#180F3D', '#440F76', '#721F81', '#9E2F7F', '#CD4071', '#F1605D', '#FD9668', '#FECA8D', '#FCFDBF']
  },
  {
    id: 'cividis', name: 'Cividis', zh: 'Cividis · 色觉友好连续色', type: 'sequential',
    tags: ['渐变', '色盲友好', '印刷友好'], source: 'Nuñez et al. (2018) · PLOS ONE',
    note: '专为红绿色盲与灰度打印优化的连续色图，适合正式发表的热图。',
    colors: ['#00204D', '#2B3F6C', '#575D6D', '#7E7A6E', '#A3916D', '#CBB26F', '#F1CF63', '#FEE838']
  },
  {
    id: 'ylorrd', name: 'YlOrRd', zh: '黄–橙–红顺序色', type: 'sequential',
    tags: ['渐变', '经典'], source: 'ColorBrewer 2.0 · YlOrRd',
    note: '暖色单极渐变，适合「数值越大越热」的常规热图与区域图。',
    colors: ['#FFFFCC', '#FFEDA0', '#FED976', '#FEB24C', '#FD8D3C', '#FC4E2A', '#E31A1C', '#BD0026', '#800026']
  },
  {
    id: 'blues', name: 'Blues', zh: '单色蓝顺序色', type: 'sequential',
    tags: ['渐变', '单色'], source: 'ColorBrewer 2.0 · Blues',
    note: '单色蓝由浅入深，克制耐看，适合单变量强度与样本覆盖度。',
    colors: ['#F7FBFF', '#DEEBF7', '#C6DBEF', '#9ECAE1', '#6BAED6', '#4292C6', '#2171B5', '#08519C', '#08306B']
  },
  {
    id: 'greens', name: 'Greens', zh: '单色绿顺序色', type: 'sequential',
    tags: ['渐变', '单色'], source: 'ColorBrewer 2.0 · Greens',
    note: '单色绿由浅入深，适合生态、农业与表达量类热图。',
    colors: ['#F7FCF5', '#E5F5E0', '#C7E9C0', '#A1D99B', '#74C476', '#41AB5D', '#238B45', '#006D2C', '#00441B']
  },
  {
    id: 'ocean', name: '深海 Ocean', zh: '深海渐变', type: 'sequential',
    tags: ['渐变', '单色', '现代'], source: '原创精选 · 海洋色阶',
    note: '由深蓝到浅蓝的连续渐变，适合海洋、气候与深度相关主题。',
    colors: ['#03045E', '#0077B6', '#00B4D8', '#90E0EF', '#CAF0F8']
  },

  /* ───────────── 发散色 ───────────── */
  {
    id: 'rdbu', name: 'RdBu', zh: '红–白–蓝 发散色', type: 'diverging',
    tags: ['发散', '经典'], source: 'ColorBrewer 2.0 · RdBu',
    note: '最经典的发散色：以白色为中点，红/蓝表示正负偏离，适合差异表达与相关系数。',
    colors: ['#67001F', '#B2182B', '#D6604D', '#F4A582', '#FDDBC7', '#F7F7F7', '#D1E5F0', '#92C5DE', '#4393C3', '#2166AC', '#053061']
  },
  {
    id: 'coolwarm', name: 'Coolwarm', zh: '冷暖发散色', type: 'diverging',
    tags: ['发散', '色盲友好'], source: 'Moreland · matplotlib coolwarm',
    note: '蓝–灰白–红对称渐变，色盲友好，适合 z-score 与 log2FC 热图。',
    colors: ['#3B4CC0', '#6788EE', '#9ABBFF', '#C9D7F0', '#EDD8C8', '#F7A889', '#E26952', '#B40426']
  },
  {
    id: 'spectral', name: 'Spectral', zh: '光谱发散色', type: 'diverging',
    tags: ['发散', '经典'], source: 'ColorBrewer 2.0 · Spectral',
    note: '红–黄–绿–蓝彩虹式发散，色彩丰富，慎用于需要严格顺序判断的连续量。',
    colors: ['#9E0142', '#D53E4F', '#F46D43', '#FDAE61', '#FEE08B', '#FFFFBF', '#E6F598', '#ABDDA4', '#66C2A5', '#3288BD', '#5E4FA2']
  },
  {
    id: 'piyg', name: 'PiYG', zh: '粉–绿 发散色', type: 'diverging',
    tags: ['发散', '经典'], source: 'ColorBrewer 2.0 · PiYG',
    note: '粉紫到绿的对称发散色，适合上下调基因表达的热图展示。',
    colors: ['#8E0152', '#C51B7D', '#DE77AE', '#F1B6DA', '#FDE0EF', '#F7F7F7', '#E6F5D0', '#B8E186', '#7FBC41', '#4D9221', '#276419']
  }
];

const FIGURE_CATEGORIES = ['全部', '趋势与关系', '比较与分布', '组成与流向', '组学与高维', '统计推断', '网络与结构'];

const FIGURES = [
  {
    id: 'line', name: '多序列折线图', en: 'Line chart', cat: '趋势与关系', role: 'categorical',
    tags: ['趋势', '时间序列'],
    use: '展示连续变量随时间或有序条件的变化趋势，比较 2–6 个分组/处理。',
    data: '有序的 x 轴（时间、剂量、阶次）+ 若干数值序列。',
    tips: ['序列控制在 5–6 条以内，超过时改用小多图', '每条线使用独特标记点而非只靠颜色区分', '在线条末端直接标注名称，替代图例', '误差区间用半透明带（ribbon）而不是上下两条线'],
    pitfall: '纵轴范围选择要谨慎；不要用彩虹色给无序序列上色。',
    code: "import matplotlib.pyplot as plt\nfig, ax = plt.subplots(figsize=(3.5, 2.6))\nfor i, (label, y) in enumerate(data.items()):\n    ax.plot(x, y, marker='o', ms=4, lw=1.6, label=label, color=PALETTE[i])\nax.set_xlabel('Time (days)'); ax.set_ylabel('Response')\nax.spines[['top', 'right']].set_visible(False)\nax.legend(frameon=False, fontsize=8)"
  },
  {
    id: 'area', name: '面积图', en: 'Area chart', cat: '趋势与关系', role: 'categorical',
    tags: ['趋势', '组成'],
    use: '强调总量或构成随时间的累积变化，适合 2–4 组半透明叠加或堆叠。',
    data: '有序 x 轴 + 非负数值序列。',
    tips: ['堆叠时把变化最稳定的系列放在底部', '填充透明度 0.35–0.55，保留描边', '纵轴基线必须为 0', '类别较少时直接标注系列名'],
    pitfall: '不要用面积图比较无时间顺序的分类；多序列重叠会遮挡信息。',
    code: "ax.stackplot(x, y1, y2, colors=PALETTE[:2], alpha=.55,\n              labels=['Group A', 'Group B'])\nax.set_xlabel('Week'); ax.set_ylabel('Cumulative count')\nax.legend(frameon=False, loc='upper left')"
  },
  {
    id: 'scatter', name: '散点图', en: 'Scatter plot', cat: '趋势与关系', role: 'categorical',
    tags: ['关系', '相关'],
    use: '展示两个连续变量之间的关系、聚类与离群点，可加回归线和置信带。',
    data: '成对的连续变量 (x, y)，可附加分组标签。',
    tips: ['点大小 8–28 平方像素，避免过大遮挡', '添加拟合线时同时给出 R² 或 p 值', '分组用颜色 + 形状双重编码', '点超过数百时调低透明度观察密度'],
    pitfall: '相关不等于因果；避免在无时间信息时连接散点。',
    code: "for i, (name, g) in enumerate(groups.items()):\n    ax.scatter(g.x, g.y, s=18, alpha=.8, color=PALETTE[i], label=name)\nsns.regplot(data=df, x='x', y='y', scatter=False, ax=ax, color='0.3')\nax.set_xlabel('Variable X'); ax.set_ylabel('Variable Y')\nax.legend(frameon=False)"
  },
  {
    id: 'bubble', name: '气泡图', en: 'Bubble chart', cat: '趋势与关系', role: 'categorical',
    tags: ['关系', '多变量'],
    use: '在一张图里同时编码 x、y 与第三维数值（气泡面积），适合地区、年份、类别对比。',
    data: 'x、y 连续变量 + 一个正值变量映射到气泡大小。',
    tips: ['面积而非半径映射第三变量', '提供气泡大小图例（如 10 / 50 / 100）', '气泡透明度 0.7 左右', '类别较多时配合直接标注'],
    pitfall: '气泡过大导致视觉权重压过坐标轴含义；避免超过 3 个变量同时编码。',
    code: "sizes = (df['value'] / df['value'].max()) * 400\nax.scatter(df.x, df.y, s=sizes, alpha=.7, color=PALETTE[0],\n           edgecolors='white', linewidths=1)\nfor _, r in df.iterrows():\n    ax.annotate(r.label, (r.x, r.y), fontsize=7)"
  },
  {
    id: 'bar', name: '分组柱状图', en: 'Grouped bar chart', cat: '比较与分布', role: 'categorical',
    tags: ['比较', '分组'],
    use: '比较多个类别在不同分组（处理/时间点）下的数值，是最常见的定量比较图。',
    data: '分类变量 × 一个或多个数值系列。',
    tips: ['柱宽与间距比约 0.7，组内柱子紧邻', '一种颜色一个系列，跨图保持颜色一致', '必要时叠加单个样本散点（jitter）', '基线从 0 开始，误差线注明 SD/SEM/CI'],
    pitfall: '纵轴截断会造成夸大差异；不要用 3D 柱形。',
    code: "x = np.arange(len(categories)); w = 0.26\nfor i, (group, vals) in enumerate(series.items()):\n    ax.bar(x + (i - 1) * w, vals, w, color=PALETTE[i], label=group,\n           yerr=err, capsize=2, error_kw=dict(lw=.8))\nax.set_xticks(x, categories); ax.legend(frameon=False)"
  },
  {
    id: 'stacked', name: '堆叠柱状图', en: 'Stacked bar chart', cat: '组成与流向', role: 'categorical',
    tags: ['组成', '比较'],
    use: '展示每个类别内部各成分的占比与绝对值之和，适合 2–4 个成分。',
    data: '分类变量 × 多个可加和的数值系列。',
    tips: ['成分不超过 4–5 个，把最大、最稳定的放底部', '柱段之间留 1–2px 白色间隔', '若重点是占比可改用 100% 堆叠', '只给关键段标数值'],
    pitfall: '堆叠顺序在各柱之间要保持一致，否则无法比较。',
    code: "bottom = np.zeros(len(categories))\nfor i, (part, vals) in enumerate(parts.items()):\n    ax.bar(categories, vals, 0.62, bottom=bottom,\n           color=PALETTE[i], edgecolor='white', linewidth=1, label=part)\n    bottom += vals\nax.legend(frameon=False, ncol=len(parts))"
  },
  {
    id: 'hbar', name: '水平条形图', en: 'Horizontal bar chart', cat: '比较与分布', role: 'categorical',
    tags: ['排序', '比较'],
    use: '类别较多或名称较长时（如基因名、药物名）按数值排序展示，便于阅读。',
    data: '分类变量 + 数值，按数值降序排列。',
    tips: ['按数值排序，拒绝字母序', '端点直接标数值', '只给重点类别上强调色，其余用灰色', '条形比柱形更适合长标签'],
    pitfall: '类别超过 15 个时应合并为「其他」或改用表格。',
    code: "df = df.sort_values('value')\ncolors = [PALETTE[0] if i >= 2 else '0.82' for i in range(len(df))]\nax.barh(df.label, df.value, color=colors, height=.65)\nax.bar_label(ax.containers[0], padding=3, fontsize=8)\nax.spines[['top', 'right', 'bottom']].set_visible(False)"
  },
  {
    id: 'box', name: '箱线图', en: 'Box plot', cat: '比较与分布', role: 'categorical',
    tags: ['分布', '统计'],
    use: '比较多个分组的中位数、四分位距与离群点，适合非正态数据的组间比较。',
    data: '分组标签 + 连续数值，每组样本量建议 ≥ 8。',
    tips: ['中位线加粗，箱体 0.6–0.8 透明度', '叠加抖动散点展示真实样本量', '须线画到 1.5×IQR，离群点稍大一点', '组间显著性用括号标注 p 值'],
    pitfall: '箱线图掩盖双峰分布，样本量小时优先用散点+均值。',
    code: "bp = ax.boxplot([g.values for g in groups], patch_artist=True, widths=.55,\n                medianprops=dict(color='white', lw=1.4),\n                flierprops=dict(marker='o', ms=3, alpha=.6))\nfor patch, c in zip(bp['boxes'], PALETTE):\n    patch.set_facecolor(c); patch.set_edgecolor(c)\nax.set_xticklabels(group_names)"
  },
  {
    id: 'violin', name: '小提琴图', en: 'Violin plot', cat: '比较与分布', role: 'categorical',
    tags: ['分布', '概率密度'],
    use: '同时展示各组的概率密度形状与分位数，适合比较分布形状不同的多组数据。',
    data: '分组标签 + 连续数值，每组 ≥ 15 个样本较合适。',
    tips: ['两侧对称密度，叠加内部迷你箱线图', '带宽保持组间一致', '样本量较少时叠加散点', '去尾避免细长尖线'],
    pitfall: '核密度会受带宽影响，不可用于精确读数；不要用于样本量很小的分组。',
    code: "vp = ax.violinplot([g.values for g in groups], showextrema=False, widths=.8)\nfor body, c in zip(vp['bodies'], PALETTE):\n    body.set_facecolor(c); body.set_alpha(.75); body.set_edgecolor(c)\nax.boxplot([g.values for g in groups], widths=.14, showfliers=False,\n           medianprops=dict(color='white'))"
  },
  {
    id: 'ridge', name: '山脊图', en: 'Ridgeline plot', cat: '比较与分布', role: 'categorical',
    tags: ['分布', '堆叠'],
    use: '沿纵轴排列多组密度曲线（如不同年份、不同细胞类型），美观地比较分布漂移。',
    data: '分组变量（有序）+ 连续数值。',
    tips: ['行距大于曲线高度，让相邻山脊轻微重叠', '按分组中位数排序展开变化趋势', '只保留左侧分组标签，去掉多余网格', '每行使用同色系或一个渐变色阶'],
    pitfall: '分组超过 10 行会失去可比性；纵轴不是连续变量，不要误读。',
    code: "gs = sns.FacetGrid(df, row='group', aspect=7, height=.55, hue='group', palette=PALETTE)\ngs.map(sns.kdeplot, 'value', fill=True, alpha=.8, lw=1, clip_on=False)\ngs.set(yticks=[], ylabel=''); gs.set_xlabels('Value')\ngs.despine(left=True, bottom=False)"
  },
  {
    id: 'density', name: '核密度图', en: 'Density plot', cat: '比较与分布', role: 'categorical',
    tags: ['分布', '概率密度'],
    use: '用连续曲线展示数值分布，比直方图更平滑，方便多组分布叠加比较。',
    data: '一个连续变量 + 分组标签。',
    tips: ['曲线 1.5–1.8px、填充透明度 0.18–0.25', '带宽统一，避免不同组各自最优带宽', '纵轴明确标注为「密度」而非频数', '叠加均值/中位数竖线'],
    pitfall: '核密度会延伸到负值区域，必要时设置 clip 边界。',
    code: "for i, (name, g) in enumerate(groups.items()):\n    sns.kdeplot(g, ax=ax, color=PALETTE[i], lw=1.8, fill=True, alpha=.2, label=name)\nax.set_xlabel('Value'); ax.set_ylabel('Density'); ax.legend(frameon=False)"
  },
  {
    id: 'histogram', name: '直方图', en: 'Histogram', cat: '比较与分布', role: 'categorical',
    tags: ['分布', '频数'],
    use: '展示单个连续变量的频数分布，判断偏态、峰态与异常值。',
    data: '单个连续数值。',
    tips: ['分箱数约 sqrt(n)，或使用 Freedman–Diaconis 规则', '柱子之间保留细白缝', '可叠加核密度曲线辅助判断形状', '在图上标注中位数与样本量 n'],
    pitfall: '分箱过粗或过细都会误导分布形状，最好同时给出原始数据点。',
    code: "ax.hist(values, bins=14, color=PALETTE[0], edgecolor='white', linewidth=1.2, alpha=.85)\nsns.kdeplot(values, ax=ax, color='0.2', lw=1.4)\nax.set_xlabel('Value'); ax.set_ylabel('Count')"
  },
  {
    id: 'heatmap', name: '聚类热图', en: 'Heatmap', cat: '组学与高维', role: 'sequential',
    tags: ['矩阵', '表达量'],
    use: '用颜色矩阵展示样本 × 基因 / 时间 × 条件的数值，常带层次聚类树。',
    data: '二维数值矩阵，行列为样本或特征。',
    tips: ['表达量先做 Z-score 标准化，再选发散色图', '相位/计数用顺序色图，不截断离群值', '色标（colorbar）标明范围与含义', '行列聚类树与分组色条放在边缘'],
    pitfall: '避免使用 jet 彩虹色图；不要用红绿作为唯一的正负区分。',
    code: "sns.heatmap(z, cmap='RdBu_r', center=0, vmin=-2, vmax=2,\n            xticklabels=cols, yticklabels=rows, linewidths=.5)\nax.set_xlabel('Conditions'); ax.set_ylabel('Genes')"
  },
  {
    id: 'volcano', name: '火山图', en: 'Volcano plot', cat: '组学与高维', role: 'diverging',
    tags: ['差异表达', '组学'],
    use: '同时展示差异倍数与统计显著性，快速定位显著上调/下调的基因或蛋白。',
    data: '每个特征一个点：x = log2FC，y = -log10(P)。',
    tips: ['阈值线（|log2FC| ≥ 1 且 P < 0.05）用虚线标出', '上调/下调各用一种高饱和色，不显著用浅灰', '仅标注 Top 5–10 的关键基因', '阈值两侧使用对称或一致的坐标尺度'],
    pitfall: '不要把 P 值和校正后 FDR 混用；点数很多时降低透明度。',
    code: "sig = df.padj < 0.05\nax.scatter(df.log2FC[~sig], df.negLogP[~sig], s=6, c='0.82')\nax.scatter(df.log2FC[sig & (df.log2FC > 1)], df.negLogP[sig & (df.log2FC > 1)],\n           s=8, c=PALETTE[0], label='Up')\nax.scatter(df.log2FC[sig & (df.log2FC < -1)], df.negLogP[sig & (df.log2FC < -1)],\n           s=8, c=PALETTE[1], label='Down')\nax.axvline(1, ls='--', c='0.5', lw=.8); ax.axhline(-np.log10(0.05), ls='--', c='0.5', lw=.8)"
  },
  {
    id: 'pca', name: 'PCA / UMAP 散点图', en: 'PCA / UMAP embedding', cat: '组学与高维', role: 'categorical',
    tags: ['降维', '聚类'],
    use: '在二维平面上展示样本或细胞的分群结构，观察组间分离与批次效应。',
    data: '降维坐标 (PC1, PC2) 或 (UMAP1, UMAP2) + 分组/簇标签。',
    tips: ['每个类别一种颜色，同一类别跨图同色', '标注解释方差百分比（如 PC1 42%）', '用 95% 置信椭圆或边界强调分群', '点数很多时点半径 2–3px、透明度 0.6'],
    pitfall: 'UMAP 的簇间距离不代表真实距离，坐标轴无单位时不画数值刻度。',
    code: "for i, (name, g) in enumerate(clusters.items()):\n    ax.scatter(g.x, g.y, s=9, color=PALETTE[i], alpha=.8, label=name)\n    c = g[['x', 'y']].mean().values\n    conf = Ellipse(c, 2 * g.x.std(), 2 * g.y.std(), angle=0,\n                   fill=False, ls='--', ec=PALETTE[i])\n    ax.add_patch(conf)\nax.set_xlabel('UMAP 1'); ax.set_ylabel('UMAP 2'); ax.legend(frameon=False)"
  },
  {
    id: 'donut', name: '环形图', en: 'Donut chart', cat: '组成与流向', role: 'categorical',
    tags: ['占比', '组成'],
    use: '展示 3–6 个类别在整体中的占比，环形中间可放总数或总量。',
    data: '一组互斥的类别及数值/百分比。',
    tips: ['类别 ≤ 5 个，按占比从大到小排列', '扇区间留 2–3px 白色间隔', '中心放置总计数字，图例放右侧', '占比很小时合并为「其他」'],
    pitfall: '人眼难以精确比较扇区角度，需要精确比较时请改用条形图。',
    code: "ax.pie(values, labels=None, colors=PALETTE[:len(values)],\n       wedgeprops=dict(width=.42, edgecolor='white', linewidth=2),\n       startangle=90, counterclock=False)\nax.text(0, 0, 'Total\\n100%', ha='center', va='center', fontsize=9)\nax.legend(labels, frameon=False, loc='center left', bbox_to_anchor=(1, .5))"
  },
  {
    id: 'sankey', name: '桑基图', en: 'Sankey diagram', cat: '组成与流向', role: 'categorical',
    tags: ['流向', '转化'],
    use: '展示能量、人流、资金或数据在不同阶段之间的流转与分配比例。',
    data: '左右两列节点 + 节点间的流量数值。',
    tips: ['节点按流量排序，带状流宽度与数值成正比', '同一源的流共用一个颜色、透明度 0.35 左右', '只保留一条流线方向（左→右）', '节点标签直接写在节点旁'],
    pitfall: '层级超过 3–4 层时难以阅读；流量不守恒的数据不适合画桑基图。',
    code: "import plotly.graph_objects as go\nfig = go.Figure(go.Sankey(\n    node=dict(label=nodes, color=PALETTE, pad=16, thickness=14),\n    link=dict(source=src, target=tgt, value=vals,\n              color=[PALETTE[i] for i in src])))\nfig.show()"
  },
  {
    id: 'waterfall', name: '瀑布图', en: 'Waterfall chart', cat: '组成与流向', role: 'categorical',
    tags: ['贡献分解', '增减'],
    use: '展示一个总量如何被一系列正负变化分解，例如基因功能富集、营收驱动或排放构成。',
    data: '初始值 + 若干增量（正/负）+ 最终合计。',
    tips: ['增量与减量用两种对比色，合计用第三种中性色', '柱间用虚线连接累计水平', '柱顶标注变化值（带 +/− 号）', '按贡献大小排序或按因果顺序排列'],
    pitfall: '瀑布图的纵轴基线不一定是 0，需要在图上明确标示。',
    code: "cum = np.concatenate([[0], np.cumsum(deltas)[:-1]])\nfor i, (d, base) in enumerate(zip(deltas, cum)):\n    ax.bar(i, d, bottom=base, color=PALETTE[0] if d > 0 else PALETTE[1], width=.62)\nax.bar(len(deltas), cum[-1] + deltas[-1], color=PALETTE[2], width=.62)\nax.axhline(0, color='0.4', lw=.8)"
  },
  {
    id: 'radar', name: '雷达图', en: 'Radar / Spider chart', cat: '组成与流向', role: 'categorical',
    tags: ['多维', '评分'],
    use: '比较 2–3 个对象在 5–7 个维度上的综合表现，如方法评估、性能画像。',
    data: '若干对象 × 5–7 个归一化到同一尺度（0–100）的指标。',
    tips: ['维度归一化到同一尺度后再比较', '最多 3 个对象，填充透明度 0.2', '轴从大到小或按逻辑顺序排列', '同心多边形网格用浅灰色'],
    pitfall: '面积会随维度顺序变化而改变观感；维度太多可读性骤降。',
    code: "ax = plt.subplot(111, polar=True)\nfor i, (name, vals) in enumerate(models.items()):\n    v = np.vstack([vals, vals[:1]]); ang = np.linspace(0, 2*np.pi, len(vals) + 1)\n    ax.plot(ang, v, color=PALETTE[i], lw=1.6, label=name)\n    ax.fill(ang, v, color=PALETTE[i], alpha=.2)\nax.set_xticks(ang[:-1], metrics); ax.set_yticklabels([])"
  },
  {
    id: 'parallel', name: '平行坐标图', en: 'Parallel coordinates', cat: '组学与高维', role: 'categorical',
    tags: ['高维', '多特征'],
    use: '把多个特征并排成竖轴，用一条折线代表一个样本或分组，适合观察高维模式与分组差异。',
    data: '样本 × 多个连续特征（建议先归一化到 0–1 或做标准化）。',
    tips: ['一条折线代表一个样本或一个分组均值', '特征轴按语义顺序排列（时间、剂量、大小）', '样本多时降低透明度，重点样本加粗高亮', '各特征量纲不同时先做归一化'],
    pitfall: '特征轴的排列顺序会改变视觉模式；轴数超过 7–8 条时可读性明显下降。',
    code: "from pandas.plotting import parallel_coordinates\ndf_norm = (df - df.min()) / (df.max() - df.min())\ndf_norm['group'] = df['group']\nparallel_coordinates(df_norm, 'group', color=PALETTE[:3], alpha=.6)\nplt.xticks(rotation=20)"
  },
  {
    id: 'correlogram', name: '相关性矩阵', en: 'Correlogram', cat: '组学与高维', role: 'diverging',
    tags: ['相关', '矩阵'],
    use: '展示多个变量两两之间的相关系数矩阵，识别共线与模块。',
    data: '方阵，数值范围为 −1 到 1。',
    tips: ['发散色图以 0 为白色中点，正负对称', '圆点大小或颜色深浅同时编码 |r|', '只保留下三角可减少重复信息', '非显著相关用叉号或空白表示'],
    pitfall: '相关矩阵不能替代因果关系；变量多于 10 个时建议聚类排序。',
    code: "corr = df.corr(method='pearson')\nmask = np.triu(np.ones_like(corr, dtype=bool), k=1)\nsns.heatmap(corr, mask=mask, cmap='RdBu_r', vmin=-1, vmax=1, center=0,\n            annot=True, fmt='.2f', square=True, linewidths=.5)"
  },
  {
    id: 'forest', name: '森林图', en: 'Forest plot', cat: '统计推断', role: 'categorical',
    tags: ['效应量', 'Meta 分析'],
    use: '展示多项研究或亚组的效应量与置信区间，下方给出合并效应量。',
    data: '每行一项研究：效应量（HR / OR / RR / MD）+ 95% 置信区间。',
    tips: ['无效线（HR=1 或 MD=0）用虚线标出', '效应量用方块、置信区间用横线', '方块大小反映权重，合并效应用菱形', '横轴在比例尺度上使用对数坐标'],
    pitfall: '不要把森林图和漏斗图混淆；效应量方向（预防 vs 风险）要统一。',
    code: "for i, (study, eff, lo, hi) in enumerate(studies):\n    ax.plot([lo, hi], [i, i], color=PALETTE[0], lw=1.4)\n    ax.scatter([eff], [i], s=40, color=PALETTE[0], marker='s')\nax.axvline(1, ls='--', color='0.4', lw=.9)\nax.set_xscale('log'); ax.set_yticks(range(len(studies)), [s[0] for s in studies])\nax.set_xlabel('Hazard ratio (95% CI)')"
  },
  {
    id: 'survival', name: 'Kaplan–Meier 生存曲线', en: 'Kaplan–Meier curve', cat: '统计推断', role: 'categorical',
    tags: ['生存分析', '阶梯图'],
    use: '展示不同分组随时间推移的无事件生存概率，是临床与预后研究的核心图。',
    data: '每个样本的随访时间 + 事件状态（0/1）+ 分组。',
    tips: ['阶梯线（step），不要平滑', '删失点用短竖线标记', '图下方放风险人数表（Number at risk）', '标注 log-rank P 值与 HR（95% CI）'],
    pitfall: '不要画超过最长随访时间的尾巴；曲线不交叉前不宜断言优劣。',
    code: "from lifelines import KaplanMeierFitter\nax = plt.subplots(figsize=(4, 3.2))[1]\nfor i, g in enumerate(groups):\n    km = KaplanMeierFitter().fit(g.time, g.event, label=g.name)\n    km.plot_survival_function(ax=ax, ci_show=False, color=PALETTE[i])\nax.set_ylim(0, 1.02); ax.set_ylabel('Overall survival'); ax.set_xlabel('Months')\nax.legend(frameon=False); ax.spines[['top', 'right']].set_visible(False)"
  },
  {
    id: 'network', name: '网络图', en: 'Network diagram', cat: '网络与结构', role: 'categorical',
    tags: ['网络', '关系'],
    use: '展示节点之间的连接结构，如基因互作、共现网络、通路与社交关系。',
    data: '节点表 + 边表（可带权重/方向）。',
    tips: ['按模块/社区着色，同模块同色', '节点大小映射度中心性，边宽映射权重', '只标注重要节点的标签避免遮挡', '使用力导向布局（如 Fruchterman–Reingold）'],
    pitfall: '节点位置本身没有定量含义，不要把布局坐标解释为数值。',
    code: "import networkx as nx\nG = nx.from_pandas_edgelist(edges, source='s', target='t')\npos = nx.spring_layout(G, seed=42, k=0.6)\nfor i, comm in enumerate(communities):\n    nx.draw_networkx_nodes(G, pos, nodelist=comm, node_color=PALETTE[i], node_size=180, alpha=.9)\nnx.draw_networkx_edges(G, pos, alpha=.25)\nnx.draw_networkx_labels(G, pos, font_size=7)"
  }
];
