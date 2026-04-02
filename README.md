# Engagement Layer UI

SAP返回订单管理界面的交互层设计。

## 项目文件

- `engagement-layer-final.html` - 主要工作文件
- `engagement-layer-v3.html` - 参考设计文件
- `engagement-layer-assets/` - 资源文件（图标、图片等）

## 主要功能

- 欢迎页面（Welcome Page）
  - 用户问候
  - 快速输入框
  - 分类标签
  - 右上角操作按钮（More, Share, Fullscreen）

- 对话模式页面（Chat Mode）
  - 左侧导航栏
  - 中间内容区域（订单详情、任务、数据表格）
  - 右侧聊天面板（Joule AI助手）
  - 底部输入框（900px宽，居中对齐）

## 版本历史

- 04021307 - 完成欢迎页面右上角按钮样式统一，对话模式隐藏部分按钮
- 04021240 - 修复Create Space卡片样式，去掉图标

## 技术栈

- HTML5
- CSS3 (Flexbox, Grid)
- Vanilla JavaScript
- SAP Fiori设计语言
