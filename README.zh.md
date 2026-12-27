<div align="center">
  <img src="icon.svg" width="84" height="84" alt="会话回访图标">
  <h1>会话回访</h1>
  <p><strong>给 DeepSeek Harness 会话加上「最近 / 返回 / 前进」。</strong></p>
  <p>
    <a href="README.md">English</a> ·
    <a href="https://github.com/FYZB2020/dsh-session-revisit/releases">下载</a> ·
    <a href="https://github.com/FYZB2020/dsh-session-revisit/issues">问题反馈</a>
  </p>
  <p>
    <img alt="DeepSeek Harness ^0.4.0-rc.1" src="https://img.shields.io/badge/DSH-%5E0.4.0--rc.1-385e9d?style=flat-square">
    <img alt="版本 0.2.0" src="https://img.shields.io/badge/version-0.2.0-3f7f8f?style=flat-square">
    <img alt="MIT 许可证" src="https://img.shields.io/badge/license-MIT-4c7a5b?style=flat-square">
  </p>
</div>

![会话回访控件与最近会话面板](assets/preview-zh.svg)

*界面示意图：会话标题栏右侧的导航控件与展开后的「最近会话」面板。*

DSH 用久了，会话会越攒越多。只是去另一个会话里查一眼，回来时就得在侧栏里翻半天。

**会话回访（Session revisit）** 在 DSH 会话右上角加了一组小控件，专门解决三件事：**回最新、回刚才、找最早**。单击「最近」直接回到你最近一次真正发消息、或刚结束一轮工作的会话；展开面板可以查看最近会话、搜索标题和工作区；最下面永远留着「最早的会话」；「返回 / 前进」则按你真实的访问路线走。

## 能做什么

- **一键回到最近**：直达最近发出真实消息或结束一轮工作的会话。
- **最近会话面板**：按真实活跃时间排序；每行按会话 ID 定位，而不是按行号。
- **搜索**：按会话标题或工作区名称过滤最近列表。
- **最早的会话**：直接打开仍可用且最早创建的会话。
- **返回 / 前进**：按真实访问顺序前后移动；通过侧栏或其他入口切换的会话也会记入历史，从返回后的位置另选会话会开启新路线。
- **只认真正的活动**：隐藏的运行时上下文、流式输出、工具进度、仅打开查看、改标题等都不会把会话顶上去。
- **面板不会从指针底下跑走**：面板打开后行顺序冻结；有新活动时提示「有新动态，点击刷新列表」，由你决定何时刷新。
- **历史只留本机**：访问记录存在当前浏览器，不上传。
- **融入 DSH**：跟随宿主的浅色 / 深色主题，窄窗自适应，支持键盘操作和中英文界面。

## 控件怎么用

```text
[ 最近 ▾ ]   [ ← ]   [ → ]
```

| 控件 | 作用 |
| --- | --- |
| **最近** | 直接进入当前排第一的会话。 |
| **▾** | 展开「最近会话」面板。 |
| **返回** | 回到进入当前会话前所在的会话。 |
| **前进** | 返回后，回到刚才退出来的地方；从返回后的位置另选会话会开启新路线。 |
| **搜索** | 按会话标题或工作区名称过滤当前面板里的行。 |
| **最早的会话** | 打开仍可用、非空白、未归档且最早创建的普通会话；固定在面板底部，不受搜索过滤影响。 |

按钮带有可见文字、`aria-label` 和 `title` 提示。面板支持 `Esc` 关闭、上下方向键在会话行之间移动、`Tab` 正常导航。切换会话只改变当前显示的内容，不会停止正在运行的任务，也不会改动输入框里的草稿。

## 「最近」按什么时间排？

排序时间是最近一次**你发出真实消息**，或**一轮工作结束**（完成或中止）的时间。Host 端的会话投影 `sessionRevisit` 只累计两类事件：

- `user/message` 且 `source.kind === 'user'`
- `turn/end`

运行时注入的 `runtime-context`、技能目录等隐藏上下文，即使以用户角色写进日志，也不会原地抬高会话排序。仅打开查看、流式输出、工具进度、改标题、置顶、归档等都不算新的活动。

因为排序来自 Host 端会话投影，重新加载后历史会话也能得到相同排序，而不是依赖当前窗口碰巧看到了什么。

### 为什么面板不会跳

打开面板时，它会记下当时的行、顺序和状态徽标。面板打开期间如果有会话发了新消息、刚结束任务或状态变化，行不会移动或重排；顶部提示会原地变成 **有新动态，点击刷新列表**。点击刷新后才采用新顺序和最新状态。面板里的每一行都绑定会话 ID，不按行号打开；而独立的「最近」按钮始终直接进入实时的第一名。

## 安装

**要求：** DeepSeek Harness `^0.4.0-rc.1`，使用 DSH 的 Web / 桌面客户端界面。仍在使用 DSH 0.3 的读者请保留 `0.1.0`；`0.2.0` 按 DSH 0.4 的客户端接口更新了会话状态服务。

1. 到 [Releases](https://github.com/FYZB2020/dsh-session-revisit/releases) 下载 `dsh-session-revisit-0.2.0.tgz`。
2. 在 DSH 中打开 **插件管理 → 添加本地插件**，选择这个 `.tgz` 文件。
3. 启用 **会话回访**。打开任意已有会话，标题栏右上角就会出现控件。

安装包已经带上 Host 唯一需要的运行时依赖 `zod`，以及客户端界面、本地化文案和图标。**不需要** 执行 `npm install`、不需要构建，也不依赖联网。

停用或卸载 **会话回访** 后，控件会移除，Host 投影停止驱动；本机访问历史不会被删除。重新启用后会继续使用。

## 隐私与边界

- **历史只在本机。** 返回 / 前进历史最多保留最近 **50 步**，保存在 `localStorage` 的 `dsh.session-revisit.history.v1` 键下，不写进会话内容，也不上传到任何地方。插件自身不发送网络请求。
- **上下文不等于导航。** 隐藏的运行时上下文、技能目录、流式分片、工具进度、仅查看的打开、改名和归档都不会改排序。
- **只列真实会话。** 空白会话、已归档会话、子代理会话和旁支会话不会出现在最近面板里，也不会被选为「最早的会话」。如果返回 / 前进的目标已被归档、删除或不再可见，会自动跳过并给出简短提示。
- **不抓其他插件的 DOM，不改 DSH 核心。** 客户端只使用 DSH 官方的 Session、Workspace、Session 状态、Locale 和 Slot 服务。
- **窗口缩放。** 改变窗口大小时面板会关闭，重新展开即可。窗口较窄时「最近」按钮只留时钟图标，仍然可以展开面板。

## 实现方式

```text
DSH 会话事件
  └─ user/message（source.kind === 'user'）+ turn/end
        └─ Host 投影：sessionRevisit
              └─ 客户端：最近 / 面板 / 返回 / 前进
                    └─ uiWorkspace.openSession(sessionId)
```

- **Host 半部——`index.js`**：注册 `sessionRevisit` 会话投影，把真实用户消息与 `turn/end` 折叠为最近活动时间和最早创建时间。它是投影，不是第二个数据库。
- **Client 半部——`client.js`**：通过 `conversation.session.header.utilities` 这个 Slot 加入标题栏控件，通过 `shell.overlay` 渲染下拉面板；从官方服务读取会话、工作区和状态，用 `uiWorkspace.openSession` 打开目标会话。
- **界面文字**：内置英文和简体中文，其他语言回退到英文。控件和面板使用宿主主题变量，自动适应浅色 / 深色。

### 项目结构

| 路径 | 用途 |
| --- | --- |
| `index.js` | Host 端 `sessionRevisit` 投影（纯 ESM）。 |
| `client.js` | 浏览器端控件、最近会话面板和导航状态。 |
| `locale/en.json`、`locale/zh.json` | 显示在 DSH 插件管理里的名称与简介。 |
| `cordis.patch.yml` | DSH bundle patch，以 `session-revisit` 注册插件。 |
| `icon.svg` | 插件图标。 |
| `assets/preview-*.svg` | README 示意图。 |
| `tests/*.test.mjs` | 会话投影与客户端兼容性回归测试。 |

没有构建步骤：客户端通过 DSH 的模块加载器载入，Host 入口是纯 ESM。

## 版本状态

**0.2.0** —— 适配 DeepSeek Harness 0.4 的兼容性更新。更新记录见 [CHANGELOG.md](CHANGELOG.md)。

遇到问题或有想法，欢迎 [提交 issue](https://github.com/FYZB2020/dsh-session-revisit/issues)。请附上 DSH 版本、复现步骤，以及你期望看到的结果。

## 许可证

[MIT](LICENSE) © 2026 FYZB2020
