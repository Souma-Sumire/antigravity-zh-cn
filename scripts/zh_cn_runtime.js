(function () {
  'use strict';

  function isAllowedLocalizationContext() {
    try {
      const loc = globalThis.location;
      if (!loc || !loc.protocol) return false;
      const protocol = String(loc.protocol).toLowerCase();
      if (protocol === 'vscode-file:' || protocol === 'vscode-webview:' || protocol === 'plugin:') {
        return true;
      }
      if (protocol === 'blob:') {
        if (!window.__AGY_SIDECAR_SUBFRAME__) return false;
        try {
          const innerUrl = new URL(String(loc.href || '').slice(5));
          const innerHost = String(innerUrl.hostname || '').toLowerCase();
          return (
            innerHost === '127.0.0.1' ||
            innerHost === 'localhost' ||
            innerHost === '[::1]' ||
            innerHost === '::1' ||
            innerHost.endsWith('.localhost') ||
            innerHost.endsWith('.scf.usercontent.goog')
          );
        } catch (_) {
          return false;
        }
      }
      if (
        protocol === 'https:' &&
        Boolean(window.__AGY_SIDECAR_SUBFRAME__) &&
        String(loc.hostname || '').toLowerCase().endsWith('.scf.usercontent.goog')
      ) {
        return true;
      }
      const isLoopbackHttp =
        (protocol === 'http:' || protocol === 'https:') &&
        (() => {
          const host = String(loc.hostname || '').toLowerCase();
          return host === '127.0.0.1' || host === 'localhost' || host === '[::1]' || host === '::1' || host.endsWith('.localhost');
        })();
      if (protocol === 'file:' || isLoopbackHttp) {
        let isTop = true;
        try {
          isTop = window.self === window.top;
        } catch (_) {
          isTop = false;
        }
        if (isTop) {
          return Boolean(
            window.electronNative ||
              window.nativeStorage ||
              (typeof document !== 'undefined' &&
                document.querySelector(
                  'link[href*="jetbox.css"], .agy-shell, [data-testid="sidebar-split"], [data-testid="settings-button"]'
                ))
          );
        }
        return Boolean(window.__AGY_SIDECAR_SUBFRAME__);
      }
      return false;
    } catch (_) {
      return false;
    }
  }
  if (!isAllowedLocalizationContext()) return;

  let isSubframeContext = false;
  try {
    isSubframeContext =
      window.self !== window.top ||
      String(globalThis.location && globalThis.location.protocol || '').toLowerCase() === 'plugin:';
  } catch (_) {
    isSubframeContext = true;
  }

  const STORAGE_KEY = 'antigravity.ui.locale';
  const rawInitLang = window.__AGY_INITIAL_LANG__;
  const initLangHint = rawInitLang === 'en-US' || rawInitLang === 'zh-CN' ? rawInitLang : null;
  try {
    delete window.__AGY_INITIAL_LANG__;
  } catch (_) {
    window.__AGY_INITIAL_LANG__ = undefined;
  }
  let currentLang = 'zh-CN';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isSubframeContext) {
      if (initLangHint) {
        currentLang = initLangHint;
      } else if (saved === 'en-US' || saved === 'zh-CN') {
        currentLang = saved;
      }
    } else {
      if (saved === 'en-US' || saved === 'zh-CN') {
        currentLang = saved;
      } else if (initLangHint) {
        currentLang = initLangHint;
      }
    }
  } catch (_) {
    if (initLangHint) currentLang = initLangHint;
  }

  const deferInitWalk = Boolean(window.__AGY_DEFER_INIT_APPLY__);
  try {
    delete window.__AGY_DEFER_INIT_APPLY__;
  } catch (_) {
    window.__AGY_DEFER_INIT_APPLY__ = false;
  }

  const state = window.__AGY_I18N_STATE__ || {};
  const instanceId = (state.instanceId || 0) + 1;
  state.instanceId = instanceId;
  if (!state.nodeMap) state.nodeMap = new WeakMap();
  if (!state.attrMap) state.attrMap = new WeakMap();
  if (!state.translatedNodes) state.translatedNodes = new Set();
  if (!state.translatedAttrElements) state.translatedAttrElements = new Set();
  window.__AGY_I18N_STATE__ = state;

  if (state.sidebarEnsureTimer) {
    clearTimeout(state.sidebarEnsureTimer);
    state.sidebarEnsureTimer = null;
  }

  if (state.pruneTimer) {
    clearTimeout(state.pruneTimer);
    state.pruneTimer = null;
  }

  if (typeof state.cancelFlush === 'function') {
    try {
      state.cancelFlush();
    } catch (_) {}
    state.cancelFlush = null;
  }

  if (state.observer) {
    try {
      state.observer.disconnect();
    } catch (_) {}
    state.observer = null;
  }

  const EXACT_MAP = {
    "Configure remote control, network secrets, environment variables, and runtime settings for your local and remote environments.": "为本地与远程环境配置远程控制、网络密钥、环境变量和运行时设置。",
    "Configure your interface layout, chat input, application behavior, and workspace defaults.": "配置界面布局、对话输入、应用行为和工作区默认设置。",
    "Configure voice mode and speech dictation preferences.": "配置语音模式与语音听写偏好设置。",
    "Control what the agent can access and run without asking for approval.": "控制智能体无需审批即可访问和执行的内容。",
    "Mute Antigravity": "将 Antigravity 静音",
    "Unmute Antigravity": "取消 Antigravity 静音",
    "Unmute mic": "取消麦克风静音",
    "Voice Speed": "语速",
    "The precursor to Helium for speed and efficiency": "Helium 的前代模型，主打速度与效率",
    "ABFS Workspace (Beta)": "ABFS 工作区 (Beta)",
    "Archive Workspace": "归档工作区",
    "Archive project": "归档项目",
    "Browser is disabled by administrator": "浏览器已被管理员停用",
    "CitC workspace type": "CitC 工作区类型",
    "Code Search": "代码搜索",
    "Copy Trajectory ID": "复制轨迹 ID",
    "Create a workspace to set the agent and environment for its conversations.": "创建工作区以为其对话设置 Agent 和运行环境。",
    "Create workspace": "创建工作区",
    "Default Cog branch / ref": "默认 Cog 分支 / 引用",
    "Default Cog repository": "默认 Cog 仓库",
    "Disabled by your organization": "已被您的组织停用",
    "Electron (Gemini App, Browser Enabled)": "Electron（Gemini 应用，已启用浏览器）",
    "Enable browser agent": "启用浏览器 Agent",
    "Extension (Cider, remote agents)": "扩展（Cider，远程 Agent）",
    "Extension (remote agents)": "扩展（远程 Agent）",
    "Extension (remote agents, enterprise)": "扩展（远程 Agent，企业版）",
    "Fit to Width": "适合宽度",
    "Last 7 days": "最近 7 天",
    "Recents": "最近",
    "Stream error": "流错误",
    "Telemetry is disabled for enterprise and Google Cloud plans.": "企业版与 Google Cloud 套餐已停用遥测。",
    "Terminal command auto execution": "终端命令自动执行",
    "There was an error with your authentication. To log in, click ": "身份验证出错。如需登录，请点击 ",
    "To use the agent, please login ": "要使用 Agent，请登录 ",
    "Unable to parse RpcStatus": "无法解析 RpcStatus",
    "Unknown error": "未知错误",
    "Web (desktop, remote agents, enterprise)": "Web（桌面端，远程 Agent，企业版）",
    "Web (desktop, remote agents, enterprise, PWA)": "Web（桌面端，远程 Agent，企业版，PWA）",
    "Web (mobile, remote agents, enterprise)": "Web（移动端，远程 Agent，企业版）",
    "Web (mobile, remote agents, enterprise, PWA)": "Web（移动端，远程 Agent，企业版，PWA）",
    "Pin Project": "固定项目",
    "Unpin Project": "取消固定项目",
    "Show Automations": "显示自动化",
    "Show Plugins": "显示插件",
    "Higher limits on AI Ultra": "AI Ultra 提供更高用量限额",
    "Start paid Pro for Argon & Neon": "开通付费 Pro 即可使用 Argon 和 Neon",
    "Upgrade for highest rate limits": "升级即可获享最高速率限制",
    "Upgrade for access": "升级以获取访问权限",
    "Hide snow": "隐藏雪花",
    "Configure what the agent can do in local and cloud conversations.": "配置智能体在本地和云端对话中可执行的操作。",
    "Controls permissions for cloud conversations.": "控制云端对话的权限。",
    "your Google AI Studio key": "您的 Google AI Studio 密钥",
    "to use Gemini models at API pricing for chats on this computer.": "，即可在此计算机的对话中按 API 定价使用 Gemini 模型。",
    "Configure global network secrets and environment variables for your cloud environments.": "为您的云端环境配置全局网络密钥和环境变量。",
    "+ Add secret": "+ 添加密钥",
    "+ Add variable": "+ 添加变量",
    "No global network secrets saved yet.": "尚未保存任何全局网络密钥。",
    "No network secrets saved for this project yet.": "尚未为此项目保存任何网络密钥。",
    "No global environment variables saved yet.": "尚未保存任何全局环境变量。",
    "No environment variables saved for this project yet.": "尚未为此项目保存任何环境变量。",
    "Cloud Agents Data": "云端智能体数据",
    "Delete all Cloud Agents data": "删除所有云端智能体数据",
    "Permanently delete your cloud conversations, projects, scheduled tasks, connected plugins and settings. Data in the desktop app and your Google account are not affected.": "永久删除您的云端对话、项目、定时任务、已连接的插件和设置。桌面应用中的数据和您的 Google 账号不会受到影响。",
    "<1K users": "<1,000 位用户",
    "API Keys": "API 密钥",
    "Accurate": "准确无误",
    "Action": "操作",
    "Add Skill": "添加 Skill",
    "Add your Google AI Studio key to use Gemini models at API pricing for chats on this computer.": "添加您的 Google AI Studio 密钥，即可在这台计算机上按 API 价格使用 Gemini 模型进行对话。",
    "Allow or block sites from saving files to your computer through the built-in browser.": "允许或禁止网站通过内置浏览器将文件保存到您的电脑。",
    "Approved Sites": "已批准的网站",
    "Banked Resets": "储备重置",
    "Browser File Downloads": "浏览器文件下载",
    "Call dropped": "通话中断",
    "Change conversation": "更改对话",
    "Clear answers": "回答清晰",
    "Computer app access": "电脑应用访问权限",
    "Computer use: app permissions": "计算机使用：应用权限",
    "Configure the websites the agent can visit or read.": "配置智能体可以访问或读取的网站。",
    "Copied thread link": "已复制话题链接",
    "Copy thread link": "复制话题链接",
    "Couldn't trust this folder.": "无法信任此文件夹。",
    "Couldn't untrust this folder.": "无法取消信任此文件夹。",
    "Cut me off": "打断了我的话",
    "Delete key": "删除密钥",
    "Delivered to agent": "已送达智能体",
    "Didn't do it": "未完成任务",
    "Edit in chat": "在对话中修改",
    "Element": "元素",
    "Enter API key": "请输入 API 密钥",
    "Falcon MCP server URL": "Falcon MCP 服务器 URL",
    "Fast replies": "回复迅速",
    "Feedback is not available here": "反馈功能在此处不可用",
    "Gemini API Key": "Gemini API 密钥",
    "Gemini API key status is unavailable.": "Gemini API 密钥状态不可用。",
    "Gemini quota restored to 100%!": "Gemini 配额已恢复至 100%！",
    "Got it done": "完成了任务",
    "Hidden": "已隐藏",
    "Hide Seasonal Touches": "隐藏季节性点缀",
    "Hide name and email": "隐藏姓名和邮箱",
    "Hide your name, email, and profile photo from the greeting, settings, and feedback screens.": "在欢迎、设置和反馈界面中隐藏您的姓名、邮箱和个人资料照片。",
    "Live browser": "实时浏览器",
    "Made things up": "编造信息",
    "Message delivery failed": "消息发送失败",
    "Misheard me": "听错了我的话",
    "Natural voice": "语音自然",
    "Never exposed inside your environment. Injected by the proxy only on requests to allowed hosts.": "绝不会在您的环境中暴露。仅在向允许的主机发送请求时由代理注入。",
    "New conversation each run": "每次运行新建对话",
    "Not responding": "无响应",
    "One list for all websites the agent can visit or read. Accessible from both General → Permissions and Browser.": "统一管理智能体可访问或读取的网站列表。可在“通用 → 权限”和“浏览器”中访问。",
    "Open to review and confirm": "打开查看并确认",
    "Personal Agents": "个人智能体",
    "Queued for delivery to the agent": "已排队等待发送给智能体",
    "Refill your Gemini limits to 100%. The soonest-expiring reset is used first.": "将您的 Gemini 用量限额恢复至 100%。系统会优先使用最快过期的重置。",
    "Replace Skill": "替换 Skill",
    "Same conversation each run": "每次运行使用同一对话",
    "Search Chrome sites": "搜索 Chrome 网站",
    "Seasonal touches": "季节性点缀",
    "Select Chrome profile": "选择 Chrome 配置文件",
    "Send after the current tool call.": "在当前工具调用结束后发送。",
    "Send feedback or report a problem.": "发送反馈或报告问题。",
    "Send feedback with your account": "使用您的账号发送反馈",
    "Sensitive action confirmation": "敏感操作确认",
    "Sign-in is currently unavailable.": "目前无法登录。",
    "Site": "网站",
    "Site Access": "网站访问权限",
    "Small holiday details through Jan 1": "截至 1 月 1 日的节日小细节",
    "Speech recognition service is failing, and the current model doesn't support direct audio file input.": "语音识别服务出现故障，且当前模型不支持直接输入音频文件。",
    "Team Agents": "团队智能体",
    "Text to send": "要发送的文本",
    "Text to type": "要输入的文本",
    "To": "至",
    "Too slow": "响应太慢",
    "Too wordy": "回答太啰嗦",
    "Understood me": "理解了我的意思",
    "Update required": "需要更新",
    "Use /feedback on its own to open the feedback form": "单独输入 /feedback 可打开反馈表单",
    "Use 1 banked reset?": "要使用 1 次储备重置吗？",
    "Voice dictation error": "语音听写错误",
    "Websites allowed, asked, or blocked for the agent. Clicking \"Always allow\" on a prompt adds the site here.": "设置允许、询问或禁止智能体访问的网站。在提示中点击“始终允许”即可将该网站添加到此处。",
    "What did you like about this call? (optional)": "您喜欢此通话的哪些方面？（可选）",
    "Workspace Trust is not available": "工作区信任不可用",
    "You can open its conversations when it reconnects.": "待其重新连接后，您即可打开其中的对话。",
    "Your CrowdStrike Falcon MCP server URL": "您的 CrowdStrike Falcon MCP 服务器 URL",
    "already canceling": "正在取消中",
    "Search Hosts…": "搜索主机…",
    "Search Hosts...": "搜索主机...",
    "Find last quarter's budget and share it with Alex": "查找上季度的预算并与 Alex 共享",
    "Move this week's design exports into the Launch folder": "将本周的设计导出文件移至 Launch 文件夹",
    "Download the Q3 report as a PDF": "将第三季度报告下载为 PDF",
    "Find and organize your Google Drive. Search across your files, tidy up folders, share them with the right people, and download or export them as PDF, CSV, or Markdown.": "查找并整理您的 Google 云端硬盘。搜索各类文件、整理文件夹、与合适的人员共享，并下载或导出为 PDF、CSV 或 Markdown 格式。",
    "Keybinding Scheme": "按键绑定方案",
    "Customize Shortcuts": "自定义快捷键",
    "Antigravity (AGY) Style": "Antigravity (AGY) 风格",
    "VS Code Default": "VS Code 默认方案",
    "Choose between non-colliding VS Code defaults or standalone Antigravity chords.": "选择无冲突的 VS Code 默认快捷键或独立的 Antigravity 组合键。",
    "All active Antigravity shortcuts and user keybinding overrides are managed directly by VS Code.": "所有生效的 Antigravity 快捷键和用户按键绑定覆盖设置均由 VS Code 直接管理。",
    "Manage your keybinding scheme and customize shortcuts in VS Code.": "管理按键绑定方案并在 VS Code 中自定义快捷键。",
    "Managed by application menu": "由应用菜单管理",
    "Enable Browser Agent": "启用浏览器 Agent",
    "Browsing Data": "浏览数据",
    "Clear Browsing Data?": "要清除浏览数据吗？",
    "Clear history, cookies and site data from the built-in browser, or manage cookies for each site.": "清除内置浏览器中的历史记录、Cookie 和网站数据，或管理每个网站的 Cookie。",
    "Cookies by Site": "各网站的 Cookie",
    "Voice dictation unavailable": "语音听写不可用",
    "Microphone problem": "麦克风问题",
    "Microphone silent": "麦克风无音频",
    "Check that the microphone is unmuted and the right input device is selected.": "请检查麦克风是否未静音，以及是否已选择正确的输入设备。",
    "Interrupt Agent": "中断智能体",
    "Side Question Selection": "针对所选内容提出侧边问题",
    "The main conversation's input isn't available right now.": "主对话的输入框目前不可用。",
    "This side question isn't available in this conversation.": "此侧边提问在当前对话中不可用。",
    "Review bundle before adding": "添加前请先检查组合包",
    "Installed separately": "已单独安装",
    "Disabling or removing this bundle doesn't affect it.": "停用或移除此组合包不会影响该插件。",
    "Removed from the marketplace. Stays installed until you uninstall it.": "已从插件市场移除。在您卸载前会保持已安装状态。",
    "Setup Script": "初始化脚本",
    "System default app": "系统默认应用",
    "Terminal: Select All": "终端：全选",
    "Initialized with": "初始化自",
    "Declared by": "声明自",
    "Extension (Cider)": "扩展（Cider）",
    "Web (desktop, remote agents)": "Web（桌面端远程 Agent）",
    "Web (desktop, remote agents, PWA)": "Web（桌面端远程 Agent PWA）",
    "Web (mobile, remote agents)": "Web（移动端远程 Agent）",
    "Web (mobile, remote agents, PWA)": "Web（移动端远程 Agent PWA）",
    "Robot": "机器人",
    "Tree": "树状图",
    "Hub": "枢纽",
    "Sliders": "滑块",
    "Terminal window": "终端窗口",
    "Command prompt": "命令提示符",
    "Code": "代码",
    "Sparkles": "星光",
    "Wrench": "扳手",
    "Shield": "盾牌",
    "Speedometer": "速度计",
    "Gauge": "仪表盘",
    "Eye": "眼睛",
    "Flask": "烧瓶",
    "Radar": "雷达",
    "Bot": "机器人",
    "Argon that may offload routine steps to Hydrogen. Same Argon-level quality, fewer tokens used.": "可将常规步骤分流至 Hydrogen 执行的 Argon 模型。保持 Argon 级推理质量，同时消耗更少 Token。",
    "Neon that may offload routine steps to Hydrogen. Same Neon-level quality, fewer tokens used.": "可将常规步骤分流至 Hydrogen 执行的 Neon 模型。保持 Neon 级推理质量，同时消耗更少 Token。",
    "The original Gemini 4 model for advanced workflows": "适用于高级工作流的原版 Gemini 4 模型",
    "For your hardest, long-horizon tasks": "适用于最复杂、长周期的深度任务",
    "For most deep reasoning and complex problems": "适用于大多数深度推理与复杂问题",
    "For speed and efficiency in execution tasks": "适用于追求速度与效率的执行任务",
    "GPT-OSS will be removed from Antigravity on November 18, 2026.": "GPT-OSS 将于 2026 年 11 月 18 日从 Antigravity 中移除。",
    "No swarm in this conversation": "当前对话中暂无协作群 (Swarm)",
    "Swarms started in this conversation appear here automatically, with their board, members and @mention graph. Start one with": "在此对话中启动的协作群会自动显示在此处，包含消息看板、成员列表与 @提及 关系图。输入以下命令即可启动：",
    "Swarms started in this conversation appear here automatically, with their board, members and @mention graph. Start one with /swarm.": "在此对话中启动的协作群会自动显示在此处，包含消息看板、成员列表与 @提及 关系图。可使用 /swarm 启动。",
    "Open this pane from a conversation to see its swarm. Swarms started there appear here automatically; start one with": "请从对话中打开此面板以查看其协作群。在对话中启动的协作群会自动显示在此处；输入以下命令即可启动：",
    "Watching for a swarm": "正在监听协作群动态",
    "Looking for this conversation's swarm…": "正在查找当前对话的协作群…",
    "Updates automatically": "自动实时更新",
    "Lost contact with the swarm sidecar; retrying": "与协作群伴随服务连接断开，正在重试",
    "Swarm views": "协作群视图",
    "Board": "看板",
    "Graph": "关系图",
    "System alerts": "系统提醒",
    "overview · from the narrator's notes": "概览 · 来自解说员记录",
    "Narrator's page": "解说员视图",
    "Want this view different? Tell the coordinator.": "想要调整此视图？请直接告诉协调器。",
    "Open coordinator chat": "打开协调器对话",
    "Search posts": "搜索看板消息",
    "Filters": "筛选条件",
    "Filter by poster": "按发布者筛选",
    "Show posts by one member": "仅显示指定成员发布的消息",
    "From anyone": "来自所有成员",
    "Filter by recipient": "按接收者筛选",
    "Show posts that call on one member": "仅显示提及指定成员的消息",
    "To anyone": "提及所有成员",
    "To @all": "提及 @all",
    "To no one": "未提及特定成员",
    "Filter by channel": "按频道筛选",
    "Show posts in one channel": "仅显示指定频道中的消息",
    "All channels": "全部频道",
    "Keep the newest post in view": "自动滚动并保持最新消息可见",
    "Follow": "跟随滚动",
    "Show or hide each member's posts": "显示或隐藏各成员的消息",
    "Latest": "最新",
    "Replay": "回放",
    "Jump to start": "跳转到开头",
    "Previous post (←)": "上一条消息 (←)",
    "Previous post": "上一条消息",
    "Play / pause replay (space)": "播放 / 暂停回放 (空格)",
    "Play replay": "播放回放",
    "Pause replay": "暂停回放",
    "Next post (→)": "下一条消息 (→)",
    "Next post": "下一条消息",
    "Replay position": "回放进度",
    "Scrub through board posts": "拖动浏览看板消息历史",
    "Show everything and follow live": "显示全部内容并跟随实时动态",
    "Hide killed and inactive members from the graph": "在关系图中隐藏已终止和未活动的成员",
    "Hide inactive": "隐藏未活动成员",
    "Draw @all as an edge to every member": "将 @all 绘制为指向每位成员的连线",
    "Expand @all": "展开 @all",
    "Replay pacing": "回放节奏",
    "Even pacing": "匀速回放",
    "Real-time gaps": "真实时间间隔",
    "Replay speed": "回放倍速",
    "Who @mentions whom": "成员 @提及 关系图",
    "@mention, width = count": "@提及（线宽代表次数）",
    "via @all": "通过 @all 广播",
    "posted with no mention": "发布时未 @提及",
    "@all posts, drawn by Expand @all": "@all 广播消息（开启“展开 @all”时绘制）",
    "All workers": "全部工作节点",
    "Filter by worker": "按工作节点筛选",
    "Search members": "搜索成员",
    "Give feedback on this item": "对此项提供反馈",
    "Hidden from the board; click to show": "已在看板中隐藏；点击显示",
    "Click to hide from the board": "点击在看板中隐藏",
    "No narrator in this swarm. Ask the coordinator to add one.": "此协作群暂无解说员。可让协调器添加一位。",
    "The coordinator is waiting for your reply": "协调器正在等待您的回复",
    "The narrator is updating the overview": "解说员正在更新概览视图",
    "The narrator is waiting for new board posts": "解说员正在等待新的看板消息",
    "Waiting for your reply in chat": "正在对话中等待您的回复",
    "Waiting on @coordinator": "正在等待 @coordinator",
    "Waiting: turn ended, asleep on the board until a post wakes it": "等待中：当前轮次已结束，在看板上休眠直至被新消息唤醒",
    "Killed: removed from the swarm": "已终止：已从协作群中移除",
    "Standing by": "待命中",
    "Stuck": "已卡住",
    "Moving": "执行中",
    "Not on the roster": "不在花名册中",
    "Not started": "未开始",
    "Nothing blocked": "无受阻项",
    "Nothing needs you": "暂无需要您处理的事项",
    "Nothing planned": "暂无后续计划",
    "Nothing running": "暂无正在运行的任务",
    "Nothing stuck": "无卡死项",
    "Nothing waiting": "无等待项",
    "Needs you": "需要您处理",
    "Planned next": "下一步计划",
    "Latest action": "最新动作",
    "Open full timeline": "打开完整时间线",
    "Compare with now": "与当前状态对比",
    "Hide compare": "隐藏对比",
    "Untitled swarm": "未命名协作群",
    "Answer it in the coordinator chat.": "请在协调器对话中回复。",
    "Click a link in the view to open it.": "点击视图中的链接即可打开。",
    "Opening files needs the app.": "需要在桌面客户端中打开文件。",
    "Unlock the power of agent swarms.": "释放多 Agent 协作群的强大潜能。",
    "Live view of the native swarm board, roster and @mention graph for the current conversation's swarm.": "实时查看当前对话协作群的原生消息看板、成员花名册及 @提及 关系图。",
    "Knowledge Work": "知识办公",
    "Simplified interface for research, writing, and everyday tasks.": "专为调研、写作与日常办公打造的高效精简界面。",
    "Software Engineering": "软件工程",
    "Full interface for coding, developer tools, and managing agents.": "专为编程开发、开发者工具与管理多 Agent 打造的完整专业界面。",
    "Antigravity can review code, trace errors, and ship across your stack.": "Antigravity 可协助您审查代码、排查错误并完成全栈交付。",
    "Build me a web app": "帮我构建一个 Web 应用",
    "Add a Gemini feature to my app": "为我的应用接入 Gemini 功能",
    "Bring over my setup from other Agentic Developer Tools": "从其他 AI 开发工具迁移我的配置",
    "Antigravity can turn notes and docs into plans, decks, and action items.": "Antigravity 可将笔记与文档转化为执行计划、演示文稿与待办事项。",
    "Brief me on my meetings every morning": "每天早上为我汇总会议简报",
    "Catch up on my recent meeting notes": "梳理我最近的会议纪要",
    "Turn a doc into a slide deck": "将文档转换为演示文稿",
    "Data & Analytics": "数据与分析",
    "Antigravity can query tables, clean spreadsheets, and chart trends.": "Antigravity 可查询数据表、清洗电子表格并绘制趋势图表。",
    "Check a BigQuery table for anomalies": "检查 BigQuery 数据表中的异常波动",
    "Build a dashboard from my sheet": "根据我的电子表格构建数据看板",
    "Analyze user trends and retention cohorts": "分析用户趋势与留存队列",
    "Antigravity can review literature, design experiments, and analyze results.": "Antigravity 可协助您综述文献、设计实验方案并分析结果。",
    "Synthesize recent preprints and papers on a topic": "综述某一课题的最新预印本与论文",
    "Visualize a protein's 3D structure": "可视化蛋白质 3D 结构",
    "Prioritize genetic targets and pathways for a disease": "评估疾病相关基因靶点与通路的优先级",
    "Analyze small-molecule bioactivity and drug-likeness": "分析小分子生物活性与成药性",
    "Design": "创意设计",
    "Antigravity can turn your designs into live code, briefs, and assets.": "Antigravity 可将您的设计稿转化为可用代码、设计简报与素材资源。",
    "Build a page from my Figma design": "根据我的 Figma 设计稿构建页面",
    "Turn a screenshot into a web page": "将截图转换为网页",
    "Write a design brief from my research": "根据我的调研资料撰写设计简报",
    "Antigravity can draft docs, analyze files, and organize your work.": "Antigravity 可协助您起草文档、分析文件并整理日常工作。",
    "Summarize a spreadsheet": "总结电子表格要点",
    "Configure allowed and denied URLs for the browser subagent. It runs in the built-in browser, so no separate browser install is needed.": "为浏览器子智能体配置允许和拒绝的 URL。它在内置浏览器中运行，因此无需单独安装浏览器。",
    "Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires": "配置浏览器子 Agent（通过 /browser 调用）允许和拒绝访问的 URL 列表。需要安装",
    "Automation credentials expiring soon": "自动化凭据即将过期",
    "Clicked": "已点击",
    "Clicked in Browser": "已在浏览器中点击",
    "Clicking in Browser": "正在浏览器中点击",
    "Describe your changes, or leave empty to auto-generate": "描述您的更改，或留空以自动生成",
    "Messaged": "已发送消息",
    "Messaging": "正在发送消息",
    "Mouse button pressed": "已按下鼠标按钮",
    "Mouse button released": "已释放鼠标按钮",
    "Moved Mouse in Browser": "已在浏览器中移动鼠标",
    "Moving Mouse in Browser": "正在浏览器中移动鼠标",
    "No conversation": "未关联对话",
    "One or more, comma-separated": "一个或多个，以逗号分隔",
    "Opened URL in Browser": "已在浏览器中打开 URL",
    "Opening URL in Browser": "正在浏览器中打开 URL",
    "Other conversation": "其他对话",
    "Reading Browser Page in Browser": "正在浏览器中读取网页",
    "Reading page": "正在读取网页",
    "Refreshed Browser page": "已刷新浏览器页面",
    "Refreshing Browser page": "正在刷新浏览器页面",
    "Resized Browser window": "已调整浏览器窗口大小",
    "Resizing Browser window": "正在调整浏览器窗口大小",
    "Retrieved Browser Pages": "已获取浏览器页面",
    "Retrieved Console Logs from Browser": "已从浏览器检索控制台日志",
    "Retrieving Browser Pages": "正在获取浏览器页面",
    "Retrieving Console Logs from Browser": "正在从浏览器检索控制台日志",
    "Scrolled down in Browser": "已在浏览器中向下滚动",
    "Scrolled in Browser": "已在浏览器中滚动",
    "Scrolled up in Browser": "已在浏览器中向上滚动",
    "Scrolling down in Browser": "正在浏览器中向下滚动",
    "Scrolling in Browser": "正在浏览器中滚动",
    "Scrolling up in Browser": "正在浏览器中向上滚动",
    "Selected Option in Browser": "已在浏览器中选择选项",
    "Selecting Option in Browser": "正在浏览器中选择选项",
    "Timed out fetching the Google Drive file's title. The link was kept as-is.": "获取 Google 云端硬盘文件标题超时，已保留原链接。",
    "Typed into Browser": "已键入到浏览器",
    "Typing into Browser": "正在键入到浏览器",
    "You don't have access to this Google Drive file, so its title couldn't be added. The link was kept as-is.": "您没有此 Google 云端硬盘文件的访问权限，无法加载其标题，已保留原链接。",
    "1. Accessibility": "1. 辅助功能",
    "2. Screen Recording": "2. 屏幕录制",
    "A bash script run in your cloud environment after cloning repositories (or configure interactively in chat with /env-setup).": "克隆代码库后在您的云端环境中运行的 bash 脚本（或在对话中使用 /env-setup 进行交互式配置）。",
    "Account connection was not completed.": "账号连接未完成。",
    "Added": "已添加",
    "Allow/deny agent browser file downloads from specific sites.": "允许或拒绝代理从特定站点下载浏览器文件。",
    "Appears larger on mobile": "在移动设备上显示更大",
    "Browser downloads": "浏览器下载",
    "Built to help, not hurt": "旨在助力，而非添乱",
    "Chat Layout": "对话布局",
    "Configure built-in browser, link opening, and browser subagent preferences.": "配置内置浏览器、链接打开方式以及浏览器子代理偏好设置。",
    "Connect to SSH Host": "连接到 SSH 主机",
    "Connect to SSH Host…": "连接到 SSH 主机…",
    "Cookies and site data": "Cookie 和网站数据",
    "Coordinator settings": "协调器设置",
    "Coordinator name": "协调器名称",
    "Coordinators": "协调器",
    "Delete Side Question": "删除旁路提问",
    "Developer-only tools. These settings do not affect other users.": "仅限开发者使用的工具。这些设置不会影响其他用户。",
    "Developer: Reset NUX": "开发者：重置新手引导 (NUX)",
    "Developer: Reset Onboarding": "开发者：重置初始引导",
    "Discard comment draft": "舍弃评论草稿",
    "Download files": "下载文件",
    "Enter always submits. This adds a second shortcut.": "Enter 键始终用于提交。这会添加第二个快捷键。",
    "Environment Setup Script": "环境初始化脚本",
    "Environments": "运行环境",
    "Exit inspect element mode (Esc)": "退出检查元素模式 (Esc)",
    "Failed to clone project locally": "未能在本地克隆项目",
    "Failed to delete side question": "未能删除侧边提问",
    "Failed to export artifact": "未能导出产物",
    "Failed to unarchive local project": "未能取消归档本地项目",
    "Filter files...": "筛选文件…",
    "Filter rows...": "筛选行…",
    "Find References": "查找引用",
    "Google One Referral": "Google One 推荐计划",
    "Hide from this list": "从列表中隐藏",
    "Ignore events emitted by automated review or robot accounts (groupagent-*).": "忽略由自动审查或机器人账号 (groupagent-*) 触发的事件。",
    "Ignore events triggered by the automation owner to avoid self-trigger loops.": "忽略由自动化所有者自身触发的事件，以避免循环自触发。",
    "Inspect element to comment": "检查元素并添加评论",
    "Interface Layout": "界面布局",
    "Jump to Next Prompt": "跳转到下一个提示",
    "Jump to Previous Prompt": "跳转到上一个提示",
    "Keep Open": "保持打开",
    "Link Settings": "链接设置",
    "MCP server error": "MCP 服务器错误",
    "MCP error": "MCP 错误",
    "Match when any modified file path starts with the given depot prefix.": "当任意修改的文件路径以指定仓库前缀开头时匹配。",
    "Match when push_def equals or is a child of the given PushDef prefix.": "当 push_def 等于指定 PushDef 前缀或为其子项时匹配。",
    "Match when the issue component equals or is under the given Buganizer component ID.": "当问题组件等于或隶属于指定 Buganizer 组件 ID 时匹配。",
    "Match when the principal belongs to the specified MDB group.": "当主体属于指定 MDB 群组时匹配。",
    "Match when the principal equals any listed username or belongs to any listed mdb/ group.": "当主体等于任一所列用户名或属于任一所列 mdb/ 群组时匹配。",
    "NAVIGATION_BLOCKED: Opaque-origin subframe cannot be pierced without a verified parent origin": "导航已阻止：未验证父级源时无法穿透不透明源子帧",
    "Network error. Check your connection and try again.": "网络错误。请检查网络连接并重试。",
    "New Coordinator": "新建协调器",
    "New Side Question": "新建旁路提问",
    "No coordinators": "暂无协调器",
    "Open Blame in Code Search": "在代码搜索中打开 Blame",
    "Open SSH Host": "打开 SSH 主机",
    "Open in full conversation": "在完整对话中打开",
    "Open in tab": "在标签页中打开",
    "Open on another device": "在其他设备上打开",
    "Open on phone": "在手机上打开",
    "Optimized for you": "为您量身优化",
    "Paste authorization code": "粘贴授权码",
    "Pick up this remote conversation on your phone or in any browser. Scan the QR code or open the link below.": "在手机或任意浏览器中继续此远程对话。扫描下方二维码或打开链接。",
    "Pin / Unpin Conversation": "固定/取消固定对话",
    "Plan upgrade required": "需要升级方案",
    "Relaunches the app": "重新启动应用",
    "Remove from Recent": "从最近使用中移除",
    "Reply to /help... (Esc to minimize)": "回复 /help…（按 Esc 键最小化）",
    "Resolving link…": "正在解析链接…",
    "Resolving link...": "正在解析链接...",
    "Resume comment draft": "继续编辑评论草稿",
    "Resume this agent where it paused": "在暂停处恢复此智能体",
    "SSH Config": "SSH 配置",
    "SSH Host": "SSH 主机",
    "SSH Host…": "SSH 主机…",
    "Send reply": "发送回复",
    "Share your referral link with friends": "与好友分享您的推荐链接",
    "Show Details": "显示详细信息",
    "Show in the list again": "再次在列表中显示",
    "Sidecar": "伴随面板",
    "Starting the conversation…": "正在发起对话…",
    "Starting the conversation...": "正在启动对话...",
    "Stay up to date.": "保持最新状态。",
    "Stop SSH Server…": "停止 SSH 服务器…",
    "Stop SSH server": "停止 SSH 服务",
    "Stop Server": "停止服务",
    "Stop this agent": "停止此智能体",
    "Submit Prompt (Alternate to Enter)": "提交提示（替代 Enter 键）",
    "Switch To": "切换至",
    "Switch to This Computer": "切换到此计算机",
    "The Hub sent an unexpected response.": "Hub 返回了意外的响应。",
    "Toggle Word Wrap": "切换自动换行",
    "Untracked": "未跟踪",
    "View MCP servers": "查看 MCP 服务器",
    "Waiting for response... (Esc to minimize)": "正在等待响应…（按 Esc 键最小化）",
    "Waiting for the SSH connection to finish": "正在等待 SSH 连接完成",
    "What should this coordinator accomplish?": "此协调器需要完成什么目标？",
    "You are in control": "一切尽在您掌控之中",
    "no live view service": "无实时视图服务",
    "unknown error": "未知错误",
    "+ Add Hook": "+ 添加 Hook",
    "+ Add Organization policy": "+ 添加组织策略",
    "+ Add Repository policy": "+ 添加代码库策略",
    "+ Add branch policy": "+ 添加分支策略",
    "+ Add issue policy": "+ 添加 Issue 策略",
    "+ Add pull request policy": "+ 添加 Pull Request 策略",
    "+ Add workflow run policy": "+ 添加工作流运行策略",
    "/ 1M tokens": "/ 百万 Token",
    "1 comment": "1 条评论",
    "A chunk is a section of the page. Long pages are chunked so that only the sections that are relevant to your query are read.": "分块是指页面的一部分。系统会对较长的页面进行分块，以便仅读取与您的查询相关的部分。",
    "A comma-separated list like org-a, org-b, or * for all.": "以逗号分隔的列表，例如 org-a, org-b，或使用 * 表示全部。",
    "A comma-separated list like repo-a, repo-b, or * for all.": "以逗号分隔的列表，例如 repo-a, repo-b，或使用 * 表示全部。",
    "A few things to know, and a couple settings to review.": "使用前需了解的几点事项，以及几项待确认的设置。",
    "A new version is available.": "有新版本可用。",
    "A snapshot was saved before running. To restore your previous output:": "运行前系统已保存快照。如需恢复之前的输出，请执行以下操作：",
    "AI Credits are used when you've exceeded your model quota. Keep track of your current AI Credits in the": "当超出模型配额时将使用 AI 积分。您可以在以下位置查看当前 AI 积分：",
    "Add New Handler to": "添加新处理器至",
    "Add filter": "添加筛选条件",
    "Add schedule": "添加时间表",
    "Add trigger": "添加触发器",
    "Agent ID:": "Agent ID：",
    "Agent can": "Agent 可以",
    "Agent can run": "Agent 可执行",
    "Agent said": "智能体说",
    "Agent working": "Agent 正在工作",
    "Agents created by": "创建者：",
    "All agents": "所有智能体",
    "All runs": "全部运行记录",
    "Allow Google to collect and use your Interactions data, subject to the": "允许 Google 收集并使用您的交互数据，具体受制于",
    "Allow Next Non-Corp Prompt": "允许下一次非企业密码提示",
    "Alt text:": "替代文本：",
    "Antigravity would like to use the browser.": "Antigravity 想要使用浏览器。",
    "Apps connected to your account": "已连接到您账号的应用",
    "Are you sure you want to delete this side question? This action cannot be undone.": "确定要删除此支线提问吗？此操作无法撤销。",
    "Ask /btw": "提问 /btw",
    "Applies to /btw and messages sent after this turn": "适用于 /btw 和此轮次之后发送的消息",
    "Applies to messages sent after this turn": "适用于此轮次之后发送的消息",
    "Ask a side question without interrupting the main conversation": "在不打断主对话的情况下发起支线提问",
    "Attach terminal output": "附加终端输出",
    "Attackers might be trying to steal your information from": "攻击者可能正试图窃取您在该网站上的信息：",
    "Authenticated as": "已认证身份：",
    "Authorization code": "授权码",
    "Available for": "适用于",
    "Avoid uploading highly sensitive data and verify actions taken by your agent. Make sure you have the": "请避免上传高度敏感的数据，并仔细核实 Agent 执行的操作。请确保您拥有",
    "Back to safety": "返回安全连接",
    "Best of N mode is not available": "Best of N 模式不可用",
    "Blocked by organization policy": "已被组织政策阻止",
    "Boolean AND, OR, and negation": "布尔与 (AND)、或 (OR) 及非 (NOT)",
    "Browse MCP resources": "浏览 MCP 资源",
    "Browse rules": "浏览规则",
    "Browser is currently being operated by this conversation in another Hub window": "此对话当前正在另一个 Hub 窗口中操作浏览器",
    "Business Account Sign In": "企业账号登录",
    "Bytes": "字节",
    "CEL Expression Reference": "CEL 表达式参考",
    "CEL Reference": "CEL 参考",
    "Cache:": "缓存：",
    "Canvas page · display only": "画布页面 · 仅供展示",
    "Canvas · written by your Chief of Staff · display only": "画布 · 由您的智能幕僚长撰写 · 仅供展示",
    "Captured DOM tree for": "已捕获 DOM 树：",
    "Card": "卡片",
    "Chat anyways": "仍然继续对话",
    "Checking...": "正在检查…",
    "Checking…": "正在检查…",
    "Choose File…": "选择文件…",
    "Choose File...": "选择文件...",
    "Choose a Subscription": "选择订阅",
    "Chrome on the machine you are controlling is not accepting remote debugging. Complete these steps on that machine, not in this tab:": "您正在控制的计算机上的 Chrome 未接受远程调试连接。请在该计算机（而非此标签页）上完成以下步骤：",
    "Clear cookies and site data": "清除 Cookie 和网站数据",
    "Cleared Count": "已清除数量",
    "Clearing cookies and site data for": "正在清除 Cookie 和网站数据：",
    "Click": "点击",
    "Click to view more": "点击查看更多",
    "Code Preview": "代码预览",
    "Collapse Questionnaire": "折叠问卷",
    "Conditions": "条件",
    "Connecting…": "正在连接…",
    "Connecting...": "正在连接…",
    "Connections": "连接",
    "Contact your administrator to set up Gemini Enterprise for this project": "请联系管理员为此项目设置 Gemini Enterprise",
    "Contents": "内容",
    "Continue Task →": "继续任务 →",
    "Copy transcript": "复制对话记录",
    "Could not clear site data for": "无法清除网站数据：",
    "Could not load": "无法加载",
    "Could not load the app view:": "无法加载应用视图：",
    "Could not start.": "无法启动。",
    "Couldn't connect to": "无法连接到",
    "Couldn't connect to the SSH host. See the app log.": "无法连接到 SSH 主机。请查看应用日志。",
    "Couldn't load message": "无法加载消息",
    "Couldn't load the suggested plugin.": "无法加载推荐的插件。",
    "Couldn't load your SSH hosts": "无法加载 SSH 主机",
    "Couldn't load your SSH hosts. You can still type one.": "无法加载 SSH 主机。你仍可手动输入。",
    "Couldn't search files": "无法搜索文件",
    "Couldn't start the coordinator:": "无法启动协调器：",
    "Couldn't switch accounts:": "无法切换账号：",
    "Count": "数量",
    "Create Coordinator": "创建协调器",
    "Create a token": "创建令牌",
    "Creating projects for your conversations": "正在为您的对话创建项目",
    "Current parameter:": "当前参数：",
    "Decorations": "装饰项",
    "Definition:": "定义：",
    "Delete all": "全部删除",
    "Disk is full. Search will no longer match in conversation bodies until you clear up space and restart.": "磁盘已满。在您清理出空间并重启前，搜索将不再匹配对话内容。",
    "Docs, Sheets, Slides, and folders": "文档、表格、幻灯片和文件夹",
    "Document Answers": "文档结果",
    "Domains:": "域名：",
    "Don't enter corp passwords": "请勿输入企业密码",
    "Each plugin can be managed on its own.": "每个插件均可独立管理。",
    "Embedding Limitations": "嵌入限制",
    "Empty table": "表格为空",
    "Enable macOS Permissions": "启用 macOS 权限",
    "Enable the plugin to sign in.": "请启用该插件以登录。",
    "Enable this plugin to manage its accounts.": "请启用此插件以管理其账号。",
    "Encountered an error while running the plugin.": "运行插件时出错。",
    "End": "结束",
    "Enter [user@]host[:port], or pick a host from your SSH config.": "输入 [user@]host[:port]，或从 SSH 配置中选择主机。",
    "Enter [user@]host[:port], or pick a host from your SSH config. Then create the project in its window.": "输入 [user@]host[:port]，或从 SSH 配置中选择主机，然后在该主机的窗口中创建项目。",
    "Enter an SSH host, for example \"devbox\" or \"user@host\".": "请输入 SSH 主机，例如 \"devbox\" 或 \"user@host\"。",
    "Error: Artifacts from remote conversations are not available here.": "错误：此处无法查看来自远程对话的产物。",
    "Error: No artifact URI provided in URL parameters.": "错误：URL 参数中未提供产物 URI。",
    "Events": "事件",
    "Events and stdout streams will appear here as they occur.": "事件和 stdout 流将在发生时显示在此处。",
    "Excluded": "已排除",
    "Execution Identity": "执行身份",
    "Expand Questionnaire": "展开问卷",
    "Extracted DOM elements": "已提取 DOM 元素",
    "Extracting DOM elements": "正在提取 DOM 元素",
    "FAQ": "常见问题",
    "Failed to download Firebase skill.": "未能下载 Firebase skill。",
    "Failed to fetch diffs": "未能获取差异",
    "Failed to load shared conversation": "未能加载共享对话",
    "Failed to load some diffs": "未能加载部分差异",
    "Fallback Summary Used": "已使用备用摘要",
    "Fetched network request": "已获取网络请求",
    "Fetched network request for page.": "已获取页面的网络请求。",
    "Fetched network requests": "已获取网络请求",
    "Fetched network requests for page.": "已获取页面的网络请求。",
    "Fetching network request": "正在获取网络请求",
    "Fetching network requests": "正在获取网络请求",
    "Fields": "字段",
    "File Tree Component is not loaded.": "文件树组件未加载。",
    "File not found": "未找到文件",
    "Finalizing transcription...": "正在完成转录…",
    "Finish signing in to": "请在浏览器中完成登录：",
    "Fix": "修复",
    "For Turn": "按轮次",
    "Found references to": "已找到引用：",
    "Full View": "完整视图",
    "Full output written to": "完整输出已写入",
    "Get API key": "获取 API 密钥",
    "Get Anything Done with": "万事皆可交由",
    "Go to": "前往",
    "Go to the machine you are controlling and quit Antigravity. It installs pending updates the next time it starts.": "前往您正在控制的机器并退出 Antigravity。该应用会在下次启动时安装待处理的更新。",
    "Goal": "目标",
    "Google Antigravity Terms of Service": "Google Antigravity 服务条款",
    "Google Cloud Project ID": "Google Cloud 项目 ID",
    "Google Privacy Policy": "Google 隐私权政策",
    "Google3 projects are being deprecated. Select a CitC workspace instead.": "Google3 项目即将弃用，请改选 CitC 工作区。",
    "Google3 projects are deprecated": "Google3 项目已弃用",
    "Grant create, update, or delete access to specific branches.": "授予对特定分支的创建、更新或删除权限。",
    "Grant read access to workflow runs and allow dispatching workflows on specific files and refs.": "授予对工作流运行的读取权限，并允许在特定文件和引用上分派工作流。",
    "Grant repository access": "授予代码库访问权限",
    "Grant the selected actions on the listed issue numbers — a comma-separated list like 1, 2, 3, or * for all.": "为列出的 Issue 编号授予所选操作权限：使用以逗号分隔的列表（例如 1, 2, 3），或使用 * 表示全部。",
    "Grant the selected actions on the listed pull request numbers — a comma-separated list like 1, 2, 3, or * for all.": "为列出的 Pull Request 编号授予所选操作权限：使用以逗号分隔的列表（例如 1, 2, 3），或使用 * 表示全部。",
    "Handler #": "处理器 #",
    "Having trouble signing in?": "登录遇到问题？",
    "Helpers": "辅助 Agent",
    "Here's how uploaded files, attachments, and connected resources work in your cloud environment": "以下是上传文件、附件及关联资源在云端环境中的工作方式",
    "Here's how you and your agents work together": "以下是您与智能体的协作方式",
    "Hide advanced": "隐藏高级设置",
    "Hide earlier steps": "隐藏先前的步骤",
    "Hold": "按住",
    "Host Endpoint": "主机端点",
    "ID:": "ID：",
    "If that machine is a cloudtop, reach it via": "如果该设备是 Cloudtop，请通过以下方式连接：",
    "If you add multiple accounts, MCP servers use the one marked Default.": "如果您添加了多个账号，MCP 服务器会使用标记为“默认”的账号。",
    "Image Answers": "图片结果",
    "Image URL:": "图片 URL：",
    "Importing shared conversation...": "正在导入共享对话…",
    "In this case,": "在这种情况下，",
    "Include at least one positive": "请至少包含一个正向匹配项",
    "Input:": "输入：",
    "Inspected commit": "已检查提交",
    "Install this plugin to see the commands it adds, along with its skills, agents and MCP servers.": "安装此插件即可查看其添加的命令，以及其中的 skill、智能体和 MCP 服务器。",
    "Invalid CEL": "无效的 CEL 表达式",
    "Invalid embed:": "无效的嵌入内容：",
    "Invite a Friend": "邀请好友",
    "Knowledge Generation": "知识库生成",
    "Last run": "上次运行",
    "Launching the browser...": "正在启动浏览器…",
    "Layout": "布局",
    "Learn more by visiting our": "访问以下页面了解更多详情：",
    "Let's tailor the experience for you. What best describes your work?": "让我们为您量身定制体验。以下哪项最符合您的工作内容？",
    "License:": "许可证：",
    "List resources:": "列出资源：",
    "Listening. Ask anything.": "正在聆听。随时提问。",
    "Loading Hosts…": "正在加载主机…",
    "Loading logs...": "正在加载日志…",
    "Loading runs…": "正在加载运行记录…",
    "Loading skills…": "正在加载 skill…",
    "Loading…": "正在加载…",
    "Location:": "位置：",
    "Long pages like this one will be broken down into outlines and read as needed. Read more at our": "此类长页面将被拆分为大纲并按需读取。详情请参阅",
    "Machine": "机器",
    "Manager Error": "管理器错误",
    "Matcher:": "匹配器：",
    "Missing a repository? Configure on GitHub": "缺少仓库？前往 GitHub 配置",
    "Navigate to": "导航至",
    "Needs Target": "需要指定目标",
    "Next run": "下次运行",
    "No": "否",
    "No agent is working right now.": "当前没有正在工作的智能体。",
    "No compatible devices found.": "未找到兼容的设备。",
    "No content available for this resource": "此资源暂无可用内容",
    "No events recorded": "未记录任何事件",
    "No folder selected": "未选择文件夹",
    "No handlers configured for": "尚未配置处理器：",
    "No hosts in": "未找到主机：",
    "No instances yet.": "暂无实例。",
    "No instructions.": "暂无说明。",
    "No license available for this project and location": "此项目和位置没有可用的许可",
    "No matching": "无匹配项：",
    "No matching files": "没有匹配的文件",
    "No matching project folders. Apply to use the custom URI.": "没有匹配的项目文件夹。点击“应用”即可使用自定义 URI。",
    "No message text": "无消息文本",
    "No recent downloads": "暂无近期下载内容",
    "No runs yet": "尚未运行",
    "No upcoming run.": "暂无后续运行。",
    "Nothing is running right now": "当前没有正在运行的内容",
    "Nothing said yet": "暂无语音内容",
    "OK": "确定",
    "One last thing before getting started…": "开始前的最后一步…",
    "Only for": "仅适用于",
    "Open Appearance": "打开外观",
    "Open Source Code": "打开源代码",
    "Open ↗": "打开 ↗",
    "Optional boolean filter": "可选布尔筛选条件",
    "Organizations": "组织",
    "Other License": "其他许可",
    "Page contents": "网页内容",
    "Page title:": "页面标题：",
    "Page was short enough to be read as a single document.": "该网页较短，已作为单个文档读取。",
    "Password Prompt Blocked": "密码输入提示已拦截",
    "Paste a code instead": "改为粘贴授权码",
    "Paused.": "已暂停。",
    "Paused. Resume it to schedule the next run.": "已暂停。恢复即可安排下次运行。",
    "Payload:": "载荷：",
    "Pick a model to change it.": "选择模型以进行更换。",
    "Playback available": "回放可用",
    "Please fill out all required values to continue.": "请填写所有必填值以继续。",
    "Please sign in using the Antigravity sidebar panel to view this page.": "请使用 Antigravity 边栏面板登录以查看此页面。",
    "Please verify your account to continue using": "请先验证您的账号以继续使用",
    "Please verify your account, then sign in again to continue. Learn more by visiting our": "请验证您的账号后重新登录以继续使用。详情请访问",
    "Powered by Gemini Live ·": "由 Gemini Live 提供支持 ·",
    "Press": "按",
    "Preview unavailable": "预览不可用",
    "Previous chats live under a deprecated Google3 Project": "历史对话位于已弃用的 Google3 项目下",
    "Pricing is based on public API pricing": "费用基于公开 API 定价",
    "Privacy Notice": "隐私声明",
    "Proceed to": "继续前往",
    "Process Error": "进程错误",
    "Prohibited Use Policy": "禁止使用政策",
    "Project ID:": "项目 ID：",
    "Protocol": "协议",
    "Raw": "原始数据",
    "Read URL rejected": "已拒绝读取 URL",
    "Read access to code, refs, commits, and other repository contents.": "对代码、引用、提交和其他代码库内容的读取权限。",
    "Read resource:": "已读取资源：",
    "Recent Events": "近期事件",
    "Relaunch the app once to activate Screen Recording.": "请重启一次应用以激活屏幕录制权限。",
    "Relaunch ↻": "重新启动 ↻",
    "Remote Control isn't active on this instance. Enable it in": "此实例未启用远程控制。请在以下位置启用：",
    "Remote only": "仅限远程",
    "Removing the bundle removes all of its plugins.": "移除套装将同时移除其中的所有插件。",
    "Rendering playback": "正在渲染回放",
    "Repeat every": "重复：每",
    "Replace": "替换",
    "Replacing removes the currently installed plugin and installs the new one in its place.": "替换会移除当前安装的插件，并在原位置安装新插件。",
    "Replacing...": "正在替换…",
    "Required": "必填",
    "Reset overrides": "重置覆盖",
    "Resuming environment…": "正在恢复环境…",
    "Run command step not found": "未找到运行命令步骤",
    "Running processes are killed. This cannot be undone.": "系统会终止正在运行的进程。此操作无法撤销。",
    "Runs": "运行记录",
    "Runs a command": "运行命令",
    "Runs as": "运行身份",
    "Saving…": "正在保存…",
    "Scope": "范围",
    "Scopes:": "权限范围：",
    "Section header:": "章节标题：",
    "See": "查看",
    "Select License": "选择许可",
    "Select all in": "全选：",
    "Select an option...": "选择选项…",
    "Select text in the artifact to add a comment": "在产物中选择文本即可添加评论",
    "Select the latest snapshot from the": "从以下位置选择最新快照：",
    "Sending transcribed message...": "正在发送已转录的消息…",
    "Sent Message": "已发送消息",
    "Services this plugin connects to on your behalf.": "此插件代表您连接的服务。",
    "Session Summary": "会话摘要",
    "Set at least one scope filter": "请至少设置一个范围筛选条件",
    "Set up": "设置",
    "Settings -": "设置 -",
    "Settings ↗": "设置 ↗",
    "Setup script failed.": "设置脚本运行失败。",
    "Setup script ran successfully.": "设置脚本运行成功。",
    "Side Pane UI Available": "侧边栏界面可用",
    "Side Question:": "侧边提问：",
    "Sidecar feature is not available.": "Sidecar 功能不可用。",
    "Sign in in your browser, then paste the authorization code shown on the callback page.": "请在浏览器中登录，然后粘贴回调页面上显示的授权码。",
    "Sign in to an app once and your agent can use it on any device. Open an app to see the account it uses or to disconnect it.": "只需登录一次应用，您的 Agent 即可在任意设备上使用。打开应用可查看当前关联账号或断开连接。",
    "Sign up for newsletters, tips and tricks, and other notifications about": "订阅新闻资讯、使用技巧及其他相关通知：",
    "Sign-in failed:": "登录失败：",
    "Site data cleared for": "已清除网站数据：",
    "Snooze for 24 Hours": "延后 24 小时",
    "Some non-image binary content was truncated.": "部分非图片二进制内容已截断。",
    "Something went wrong.": "出了点问题。",
    "Sorry, this account is ineligible to use": "抱歉，当前账号不符合使用资格：",
    "Source": "来源",
    "Sources": "来源",
    "Start Extension": "启动扩展",
    "Start it again.": "再次启动该应用。",
    "Starting terminal…": "正在启动终端…",
    "Step Type": "步骤类型",
    "Still running": "仍在运行",
    "Stop Side Question": "停止支线提问",
    "Stop all agents": "停止所有智能体",
    "Stopping…": "正在停止…",
    "Stream and control": "流式传输与控制",
    "Submit code": "提交授权码",
    "Successfully imported project:": "已成功导入项目：",
    "Suggested plugin:": "推荐插件：",
    "Summarizing call…": "正在总结通话…",
    "Switch IDE Workspace": "切换 IDE 工作区",
    "Switch mic": "切换麦克风",
    "Taking longer than usual to load": "加载时间比平时长",
    "Target": "目标",
    "Target Tools:": "目标工具：",
    "Terms and Privacy:": "条款与隐私：",
    "The agent will wait for you to install the browser extension.": "智能体将等待您安装浏览器扩展程序。",
    "The remote workspace is not running": "远程工作区未运行",
    "The suggested plugin isn't in the marketplace.": "推荐的插件不在插件市场中。",
    "Then create the project in its window.": "随后在其窗口中创建项目。",
    "There are currently no Build with": "当前暂无可用项：",
    "There are no customizations enabled.": "未启用任何自定义项。",
    "There was an error with your authentication. To log in, click": "身份验证出错。如需登录，请点击",
    "There was an unexpected issue setting up your account.": "设置您的账号时出现意外问题。",
    "These MCP allowlist rules are enforced by your organization's administrator.": "这些 MCP 允许列表规则由您的组织管理员强制执行。",
    "These allowed domain rules are set by your organization's administrator and cannot be removed.": "这些允许的域名规则由您的组织管理员设置，无法移除。",
    "These servers need you to sign in before the agent can use their tools.": "这些服务器需要您先登录，智能体才能使用其工具。",
    "This bundle has no plugins yet.": "此组合包中暂无插件。",
    "This chat is archived.": "此对话已归档。",
    "This chat's environment is paused": "此对话的环境已暂停",
    "This conversation grew too large, so the history before this point may be missing or incomplete.": "此对话内容过长，此节点之前的历史记录可能缺失或不完整。",
    "This extension has no declared permissions requiring user input.": "此扩展程序没有需要用户输入的已声明权限。",
    "This link wants to open an app on your device.": "此链接想要打开您设备上的应用。",
    "This may take a few minutes": "这可能需要几分钟",
    "This page is blocked in the built-in browser by your organization's Context-Aware Access policy.": "由于您组织的情境感知访问权限政策，内置浏览器已阻止访问此页面。",
    "This project uses Firebase. Do you want to download the Firebase skill?": "此项目使用 Firebase。要下载 Firebase skill 吗？",
    "This server needs you to sign in before the agent can use its tools.": "此服务器需要您先登录，智能体才能使用其工具。",
    "This sidecar failed to start.": "此伴随面板启动失败。",
    "This skill came from the marketplace, so you can add it again whenever you need it.": "此 skill 来自插件市场，因此您可以随时重新添加。",
    "Timeout:": "超时：",
    "Tip: Complex tasks get better results with multiple responses.": "提示：对于复杂任务，多个回答可带来更好的效果。",
    "Title:": "标题：",
    "To update:": "如要更新：",
    "To use browser tools, you need to enable remote debugging:": "如需使用浏览器工具，请启用远程调试：",
    "Toggle Terminal Panel": "切换终端面板",
    "Toggle Google Cloud projects": "切换 Google Cloud 项目",
    "Trajectory Stats": "轨迹统计",
    "Triggered": "已触发",
    "Trouble signing in? Enter authorization code": "登录遇到问题？输入授权码",
    "Typing your corp password here may trigger a Password Alert reset.": "在此处输入您的企业密码可能会触发密码防护警示的密码重置。",
    "UI view does not exist.": "UI 视图不存在。",
    "Unable to load PDF:": "无法加载 PDF：",
    "Unable to resolve audio source URL": "无法解析音频源 URL",
    "Unknown Notebook": "未知 Notebook",
    "Unnamed MCP Server": "未命名 MCP 服务器",
    "Untitled project": "无标题项目",
    "Updating…": "正在更新…",
    "Uptime": "运行时长",
    "Use Advanced SSO Config": "使用高级 SSO 配置",
    "Use Default": "使用默认",
    "Use Existing": "使用现有项目",
    "Use Google Cloud project instead": "改用 Google Cloud 项目",
    "Use this if your admin gave you a WIF config. Paste it below to sign in.": "如果您的管理员向您提供了 WIF 配置，请使用此方式。请将其粘贴到下方以登录。",
    "User Intent": "用户意图",
    "Valid CEL": "有效的 CEL 表达式",
    "Validate": "验证",
    "Validated with GitHub and stored in": "已通过 GitHub 验证并存储于",
    "Validating setup script…": "正在验证设置脚本…",
    "Variables": "变量",
    "Verify that these licenses were provided by your administrator and that you trust the project ID before proceeding. Account activity and data may be logged by your organization.": "继续操作前，请先确认这些许可证由您的管理员提供，且您信任该项目 ID。您的组织可能会记录账号活动和数据。",
    "View could not be opened": "无法打开视图",
    "Voice speed": "语速",
    "WIF Config": "WIF 配置",
    "Wait for": "等待",
    "Waiting for the agents' windows…": "正在等待 Agent 窗口就绪…",
    "Waiting for you to finish signing in…": "正在等待您完成登录…",
    "We apologize for the inconvenience. Please try again later.": "由此给您带来不便，我们深表抱歉。请稍后重试。",
    "We'll keep waiting, or you can open it directly in a new tab.": "我们将继续等待，或者您也可以直接在新标签页中打开。",
    "Web search prioritized results from": "网页搜索已优先采用来自以下域名的结果：",
    "What's in this bundle": "此组合包包含的内容",
    "When Turbo mode is on, the agent will automatically capture screenshots in the Browser without explicit user input. You can toggle this setting in Antigravity's settings.": "启用了 Turbo 模式后，智能体会自动在浏览器中捕获截图，而无需用户明确输入。可以在 Antigravity 的设置中切换此选项。",
    "When should it run?": "它应该何时运行？",
    "Where should it run?": "它应该在哪里运行？",
    "Workflow runs": "工作流运行",
    "Workflows are changing on October 19th—stay tuned for updates. You can use the agent to migrate your workflows.": "工作流将于 10 月 19 日发生变化，敬请关注后续更新。您可以使用智能体迁移工作流。",
    "Working directory:": "工作目录：",
    "You": "您",
    "You said": "您说",
    "Your Antigravity use will be associated with provided project. Make sure you trust the project ID before proceeding. Account activity and data may be logged by your organization.": "您对 Antigravity 的使用将与所提供的项目关联。继续操作前，请务必确保您信任该项目 ID。您的组织可能会记录账号活动和数据。",
    "Your Plan": "您的订阅方案",
    "Your agent's ability to execute commands is also controlled by enterprise security policies.": "Agent 执行命令的权限同时受企业安全策略管控。",
    "Your connection is not private": "您的连接不是私密连接",
    "Zipping": "正在打包压缩",
    "[Dev Mode] View full search results": "[开发者模式] 查看完整搜索结果",
    "· estimated": "· 预估",
    "• Aggregate cost across all subagents": "• 所有子智能体的汇总费用",
    "• Includes nested subagent costs": "• 包含嵌套子智能体的费用",
    "⚠️ Failed to render LaTeX:": "⚠️ 渲染 LaTeX 失败：",
    "⚠️ Failed to render Mermaid diagram:": "⚠️ 渲染 Mermaid 图表失败：",
    "✓ Target set": "✓ 已设置目标",
    "✓ macOS permissions granted": "✓ 已授予 macOS 权限",
    "macOS Permissions Ready": "macOS 权限已就绪",
    "New Preview": "新建预览",
    "Sandbox fetch failed": "沙箱网络请求失败",
    "Reconnecting…": "正在重新连接…",
    "No items found": "未找到项",
    "Something went wrong!": "出错了！",
    "Open Editor": "打开编辑器",
    "Search by name": "按名称搜索",
    "Type to search...": "输入以搜索...",
    "Editor Window": "编辑器窗口",
    "Description:": "描述：",
    "Artifact Name": "产物名称",
    "Encountered an error": "遇到错误",
    "Error Details": "错误详情",
    "An error was thrown.": "抛出了一个错误。",
    "Allow reading this URL?": "允许读取此 URL？",
    "Allow the browser agent to download a file?": "允许浏览器智能体下载文件？",
    "Allow browser downloads from this site?": "是否允许从此站点进行浏览器下载？",
    "Save rule to always allow browser downloads from this site?": "保存规则以始终允许浏览器从此站点下载文件？",
    "Waiting for upload approval": "等待上传审批",
    "Yes, allow this download": "是，允许此次下载",
    "Yes, allow for this task": "是，在此任务中允许",
    "Redirected from": "重定向自",
    "Save to": "保存到",
    "(tell the agent what to do instead)": "（告诉智能体接下来该做什么）",
    "Yes, and always allow": "是，并始终允许",
    "New Scheduled Task": "新建计划任务",
    "Add Scheduled Task": "添加计划任务",
    "Pending messages": "等待中的消息",
    "Downloading Update": "正在下载更新",
    "Failed to load conversation": "加载对话失败",
    "Failed to load trajectory": "加载轨迹失败",
    "Failed to read file content": "未能读取文件内容",
    "Failed to approve execution": "批准执行失败",
    "Failed to reject execution": "拒绝执行失败",
    "Failed to approve file access": "批准文件访问失败",
    "Failed to deny file access": "拒绝文件访问失败",
    "Failed to save project": "保存项目失败",
    "Error loading Browser recording": "加载浏览器录制内容时出错",
    "Loading Browser recording...": "正在加载浏览器录制内容…",
    "Error rendering playback": "渲染回放出错",
    "Error while editing": "编辑文件时出错：",
    "Error while editing notebook": "编辑 Notebook 时出错：",
    "Error while reading notebook": "读取 Notebook 时出错：",
    "Files to edit:": "要编辑的文件：",
    "Generated image preview": "生成的图片预览",
    "Multi-conversation view is not available": "多对话视图不可用",
    "Agent Script Command Configuration": "Agent 脚本命令配置",
    "Agent will always ask to review in strict mode.": "严格模式下，Agent 始终会请求人工审核。",
    "Auto-proceeded with": "已自动继续处理",
    "Check again": "重新检查",
    "Commented on:": "评论于：",
    "Did restarting the desktop app help?": "重启桌面应用是否有帮助？",
    "Introducing Remote Agents": "推出远程 Agent",
    "Our daily driver for rapid coding and dependable agentic execution!": "适用于快速编码与可靠 Agent 执行的日常主力模型！",
    "Our daily driver for rapid coding and dependable agentic execution": "适用于快速编码与可靠 Agent 执行的日常主力模型",
    "Your agents can now run in the cloud and keep working after you close the app. Check on them from any browser at antigravity.google.com. Create a Remote Project to get started": "您的 Agent 现已可在云端运行，并在关闭应用后继续工作。可通过任意浏览器访问 antigravity.google.com 查看它们。创建远程项目即可开始",
    "Your agents can now run in the cloud and keep working after you close the app": "您的 Agent 现已可在云端运行，并在关闭应用后继续工作",
    "Check on them from any browser at antigravity.google.com": "可通过任意浏览器访问 antigravity.google.com 查看它们",
    "Create a Remote Project to get started": "创建远程项目即可开始",
    "Uploaded files and connected resources are mounted in your cloud environment": "已上传的文件与已连接的资源已挂载至您的云端环境",
    "+ Add Resource": "+ 添加资源",
    "+ Add Folder": "+ 添加文件夹",
    "Refactor the settings page": "重构设置页面",
    "Add a dark mode toggle": "添加暗黑模式切换开关",
    "Fix the flaky login test": "修复不稳定的登录测试",
    "Fix rounding in invoice totals": "修复发票总计中的四舍五入问题",
    "Add CSV export for invoices": "为发票添加 CSV 导出功能",
    "Uses your local files and tools. Schedules only.": "使用您的本地文件和工具。仅支持定时触发。",
    "Runs even when your computer is off. Schedules and events.": "即使您的计算机已关机也能运行。支持定时和事件触发。",
    "Runs even when your computer is off. Schedules only.": "即使您的计算机已关机也能运行。仅支持定时触发。",
    "Instructions": "指令",
    "at": "于",
    "Where it runs": "运行位置",
    "Create a project first.": "请先创建项目。",
    "Creating…": "正在创建…",
    "Work in a New Worktree": "在新工作树中工作",
    "Keeps your checkout untouched": "保持您的检出内容不变",
    "Unknown Worktree": "未知工作树",
    "new worktree": "新工作树",
    "Base branch for new worktree": "新工作树的基础分支",
    "What can we get done today": "今天我们要做些什么",
    "Hey there, what should we build today?": "您好！今天想构建什么？",
    "Welcome back. Where should we pick up?": "欢迎回来。您想从哪里继续？",
    "Good to see you. What's next?": "很高兴见到您。接下来做什么？",
    "Next card": "下一张卡片",
    "Previous card": "上一张卡片",
    "Manage project folders and settings": "管理项目文件夹与设置",
    "Manage workspace folders and settings": "管理工作区文件夹与设置",
    "Manage project resources and settings": "管理项目资源与设置",
    "Manage workspace resources and settings": "管理工作区资源与设置",
    "Manage project folders, agent settings, and permissions": "管理项目文件夹、Agent 设置及权限",
    "Manage workspace folders, agent settings, and permissions": "管理工作区文件夹、Agent 设置及权限",
    "Manage project resources, agent settings, and permissions": "管理项目资源、Agent 设置及权限",
    "Manage workspace resources, agent settings, and permissions": "管理工作区资源、Agent 设置及权限",
    "Agent settings and permissions for conversations outside of projects": "项目外会话的 Agent 设置与权限",
    "Settings for conversations outside of projects": "项目外会话的设置",
    "Agent settings and permissions for conversations outside of workspaces": "工作区外会话的 Agent 设置与权限",
    "Settings for conversations outside of workspaces": "工作区外会话的设置",
    "A project with this name already exists": "已存在同名项目",
    "A workspace with this name already exists": "已存在同名工作区",
    "Manage Antigravity app settings": "管理 Antigravity 应用设置",
    "Remove individual uploaded files or connected resources": "移除单个已上传的文件或已连接的资源",
    "Folder where files downloaded in the built-in browser are saved.": "保存内置浏览器下载文件的文件夹。",
    "Change…": "更改...",
    "Change...": "更改…",
    "CitC workspace paths are world-readable and permanently snapshotted. Choose a local folder outside CitC.": "CitC 工作区路径是全局可读且永久快照的。请选择 CitC 外部的本地文件夹。",
    "Choose a local folder outside CitC.": "请选择 CitC 外部的本地文件夹。",
    "Failed to fetch": "获取失败",
    "Something went wrong": "出了点问题",
    "Unknown execution error": "未知执行错误",
    "Precondition check failed": "前置条件检查失败",
    "NetworkError": "网络错误",
    "Search or enter a URL": "搜索或输入 URL",
    "Search tabs, files and more": "搜索标签页、文件等内容",
    "Add an optional message, ⏎ to submit comments": "添加可选消息，按 ⏎ 键提交评论",
    "Clear visited URLs and autocomplete suggestions from side panel preview.": "清除侧边栏预览中访问过的 URL 和自动补全建议。",
    "Clear visited URLs and autocomplete suggestions from the built-in browser.": "清除内置浏览器中访问过的 URL 和自动补全建议。",
    "Comments unavailable at this screen size": "当前屏幕尺寸下无法查看评论",
    "Other Projects": "其他项目",
    "Worktree Branches": "工作树分支",
    "Unknown Project": "未知项目",
    "Untitled Conversation": "无标题对话",
    "Working": "工作中",
    "Working...": "处理中...",
    "Worked": "处理完成",
    "Compacting": "正在压缩",
    "Thinking…": "正在思考…",
    "Using browser": "正在使用浏览器",
    "Using browser · Thinking...": "正在使用浏览器 · 思考中...",
    "Loading browser steps…": "正在加载浏览器步骤…",
    "Loading browser steps...": "正在加载浏览器步骤...",
    "Browser task still running…": "浏览器任务仍在运行…",
    "Browser task still running...": "浏览器任务仍在运行中...",
    "No browser steps recorded": "未记录浏览器步骤",
    "Prompt": "提示词",
    "Document": "文档",
    "Bounding box": "边界框",
    "line bounding box": "直线边界框",
    "square bounding box": "矩形边界框",
    "Breadcrumb": "面包屑导航",
    "Connect GitHub: Run gh auth login in a terminal": "连接 GitHub：请在终端中运行 gh auth login",
    "Event": "事件",
    "Schedule type": "调度类型",
    "Search shortcuts": "搜索快捷键",
    "API key for Arize AX": "Arize AX API 密钥",
    "API key for Meshy 3D generation": "Meshy 3D 生成 API 密钥",
    "Add Reaction": "添加表情回应",
    "Add your API key or configuration to use this plugin.": "请添加您的 API 密钥或配置以使用此插件。",
    "Alert": "提醒",
    "Arize API Key": "Arize API 密钥",
    "Available directly inside your environment. Code running in the environment can read these values.": "可直接在您的环境中使用。在环境中运行的代码可以读取这些值。",
    "Back to split view": "返回分屏视图",
    "Bolt": "闪电",
    "Bug": "缺陷",
    "Close search (Esc)": "关闭搜索 (Esc)",
    "Configuration saved.": "配置已保存。",
    "Configure global network secrets and environment variables for your remote environments.": "为您的远程环境配置全局网络密钥和环境变量。",
    "Configure global network secrets for your remote environments.": "为您的远程环境配置全局网络密钥。",
    "Coordinator": "协调器",
    "Creates a git worktree of this repository, with a working copy of its own.": "为此代码库创建 Git 工作树，并带有独立的工作副本。",
    "Credentials": "凭据",
    "Delete Environment Variable": "删除环境变量",
    "Delete Network Secret": "删除网络密钥",
    "Diff": "差异",
    "Dynatrace API token": "Dynatrace API 令牌",
    "Enter value": "输入值",
    "Environment URL": "环境 URL",
    "Environment paused": "环境已暂停",
    "Environment variables": "环境变量",
    "Expand full view": "展开为全屏视图",
    "Feeds": "动态",
    "Filter agents…": "筛选智能体…",
    "Fork in Current Folder": "在当前文件夹中 Fork",
    "Fork in New Git Worktree": "在新 Git 工作树中 Fork",
    "Global (all projects)": "全局（所有项目）",
    "Hide from Sidebar": "从边栏隐藏",
    "Hide matching messages list": "隐藏匹配消息列表",
    "Idea": "灵感",
    "Kept outside your environment and sent only on requests to allowed hosts.": "保存在您的环境之外，仅在向允许的主机发送请求时附带。",
    "Meshy API Key": "Meshy API 密钥",
    "Network secrets": "网络密钥",
    "Next (newer) match (Enter)": "下一个（较新）匹配项 (Enter)",
    "Open conversation": "打开对话",
    "Open linked conversation": "打开关联对话",
    "Org recommended": "组织推荐",
    "Org required": "组织必需",
    "Organization prepaid wallet is empty": "组织预付余额已耗尽",
    "Package": "软件包",
    "Platform Token": "平台令牌",
    "Previous (older) match (Shift+Enter)": "上一个（较旧）匹配项 (Shift+Enter)",
    "Reply in Thread": "在话题中回复",
    "Resume it to see its git changes.": "请恢复环境以查看其 Git 更改。",
    "Rocket": "火箭",
    "Saved securely. Secret values are hidden after saving.": "已安全保存。保存后将隐藏密钥值。",
    "Search by name or identity…": "按名称或身份搜索…",
    "Search messages…": "搜索消息…",
    "Search settings": "搜索设置",
    "Sent as a quiet FYI (delivered on next turn without waking agent)": "作为静默参考发送（在下一轮次投递，不唤醒 Agent）",
    "Show matching messages list": "显示匹配消息列表",
    "Unread message": "未读消息",
    "Your Dynatrace environment URL": "您的 Dynatrace 环境 URL",
    "Your organization has run out of Antigravity funds. Prompt generation is paused until your administrator adds funds.": "您所在组织的 Antigravity 额度资金已用尽。在管理员充值前，提示词生成已暂停。",
    "Switch to RTL text direction": "切换为 RTL 文本方向",
    "Switch to default text direction": "切换为默认文本方向",
    "Switch to LTR text direction": "切换为从左到右 (LTR) 文本方向",
    "Couldn't connect": "无法连接",
    "Couldn't fetch the Google Drive file's title. The link was kept as-is.": "无法获取 Google 云端硬盘文件的标题。已保留原链接。",
    "Lost connection to the language server. Agent features may not work.": "与语言服务器的连接已断开。智能体功能可能无法正常工作。",
    "Lost connection to the remote instance. Please wait a minute or refresh the page.": "与远程实例的连接已断开。请稍等片刻或刷新页面。",
    "Remote instance is unreachable": "无法连接到远程实例",
    "Process exited with an error": "进程因错误退出",
    "A folder in this project could not be loaded because its location is invalid.": "由于路径无效，无法加载此项目中的某个文件夹。",
    "Authenticated via Enterprise Gateway": "已通过 Enterprise Gateway 进行身份验证",
    "Authentication required": "需要身份验证",
    "Host supports receiving content messages (ui/message) from the view.": "宿主支持接收来自视图的内容消息 (ui/message)。",
    "Validation timed out.": "验证超时。",
    "Mermaid rendering error:": "Mermaid 渲染错误：",
    "Failed to load PDF:": "加载 PDF 失败：",
    "Signed in": "已登录",
    "Aborted": "已中止",
    "Internal error": "内部错误",
    "Killed": "已终止",
    "Creates a local automation that runs on this computer": "创建在此计算机上运行的本地自动化任务",
    "Credentials for one or more automations expire in less than a week.": "一个或多个自动化任务的凭据将在不到一周内过期。",
    "Credentials for one or more automations have expired.": "一个或多个自动化任务的凭据已过期。",
    "Refreshing credentials...": "正在刷新凭据…",
    "What should the agent do on each run? For example: summarize new bugs assigned to me and anything that changed overnight.": "智能体每次运行时应该做什么？例如：汇总分配给我的新 bug 以及昨晚发生的所有更改。",
    "Dark Mode": "深色模式",
    "Light Mode": "浅色模式",
    "Enter Fullscreen": "进入全屏",
    "Exit Fullscreen": "退出全屏",
    "forced off": "强制关闭",
    "forced on": "强制开启",
    "Saved!": "已保存！",
    "How loud Antigravity's voice is.": "Antigravity 语音的音量大小。",
    "How loud Jetski's voice is.": "Jetski 的语音音量大小。",
    "The voice used in Voice mode. Powered by Gemini Live.": "语音模式中使用的语音。由 Gemini Live 提供支持。",
    "Voice mode": "语音模式",
    "Live transcript": "Live 对话记录",
    "Voice transcript": "语音对话记录",
    "Mute (m)": "静音 (m)",
    "Unmute (m)": "取消静音 (m)",
    "Muted": "已静音",
    "Uploading to Drive…": "正在上传到 Drive…",
    "Chat": "对话",
    "Google3 Configuration": "Google3 配置",
    "Makes \\\\color behave like LaTeX's 2-argument \\\\textcolor, instead of LaTeX's one-argument \\\\color mode change.": "使 \\color 的行为类似于 LaTeX 的双参数 \\textcolor，而不是 LaTeX 的单参数 \\color 模式变更。",
    "Render math in display mode, which puts the math in display style (so \\\\int and \\\\sum are large, for example), and centers the math on the page on its own line.": "在块级模式下呈现数学公式，以独立行居中显示（例如放大 \\int 和 \\sum 符号）。",
    "Trust the input, enabling all HTML features such as \\\\url.": "信任输入内容，启用所有 HTML 特性（如 \\url）。",
    "Accessibility": "无障碍",
    "Screen Reader Mode": "屏幕阅读器模式",
    "Optimize the interface and terminal output for screen readers.": "针对屏幕阅读器优化界面和终端输出。",
    "Terminal Placement": "终端放置位置",
    "Choose where terminal sessions appear.": "选择终端会话的显示位置。",
    "Bottom Panel": "底部面板",
    "Aux Pane": "辅助侧边栏",
    "Context and Quota Indicator": "上下文与配额指示器",
    "Show how full the context window is next to the send button. Click it for a breakdown and to see your model quota.": "在发送按钮旁显示上下文窗口的占用情况。点击即可查看明细和模型配额。",
    "Enter to Send": "按回车发送",
    "Send messages with the keyboard's Enter key instead of starting a new line.": "使用键盘上的 Enter 键发送消息，而不是换行。",
    "Conversation Steps": "会话步骤",
    "Choose how much detail is shown during a conversation.": "选择在对话期间显示的详细程度。",
    "Verbose": "详细",
    "verbose": "详细",
    "Interrupt the agent and send immediately.": "中断 Agent 并立即发送。",
    "Queue until after the current turn.": "在当前轮次结束后排队发送。",
    "Allow the agent to automatically view and edit files outside the current workspace. Use with caution: this gives the agent access to additional potentially-relevant information, but also allows the agent to access credential files, secrets, and other files outside of the workspace that could be targeted in prompt injection attacks or other exploits by malicious actors.": "允许 Agent 自动查看和编辑当前工作区以外的文件。请谨慎使用：这虽然赋予了 Agent 访问其他可能相关信息的权限，但也允许其访问凭据文件、机密以及工作区外的其他文件，这可能会成为恶意攻击者通过提示词注入攻击或其他手段利用的目标。",
    "Controls whether terminal commands require your approval before running.\n\nNote: A change to this setting will only apply to new messages sent to the agent. In-progress responses will use the previous setting value.": "控制终端命令在运行前是否需要您的批准。\n\n注意：更改此设置仅适用于向 Agent 发送的新消息。正在进行中的响应将继续使用先前的设置值。",
    "Terminal command automatically proceeds if the command runs inside the sandbox. Otherwise, it requests review.": "如果命令在沙箱中运行则自动执行，否则请求审查。",
    "Terminal commands automatically proceed inside the sandbox. A command that needs to leave the sandbox proceeds only if an agent judges it reversible, and otherwise requests review.": "终端命令在沙箱中自动执行。需要脱离沙箱的命令仅在 Agent 判定其可逆时才自动执行，否则请求审查。",
    "The agent always asks for confirmation before executing terminal commands (except those in the Allow list).": "Agent 在执行终端命令前始终要求确认（允许列表中的命令除外）。",
    "The agent always asks for review.": "Agent 始终请求审查。",
    "The agent never asks for confirmation before executing terminal commands (except those in the Deny list). This provides the agent with the maximum ability to operate over long periods without intervention, but also has the highest risk of the agent executing an unsafe terminal command.": "Agent 在执行终端命令前从不要求确认（拒绝列表中的命令除外）。这使 Agent 拥有最强的长时间自主运行能力，但也带来了执行不安全终端命令的最高风险。",
    "Let the agent use browser tools to open URLs, read web pages, and interact with browser content. This gives the agent access to important (and often critical) knowledge and methods of validation, but any browser integration does increase exposure to external malicious parties for security exploits.": "允许 Agent 使用浏览器工具打开 URL、读取网页并与网页内容进行交互。这为 Agent 提供了重要的（通常是关键的）知识与验证手段，但任何浏览器集成都会增加遭受外部恶意攻击的安全暴露风险。",
    "Logs each telemetry event to the browser's DevTools console as it fires, with the click or key that caused it. Stays on across reloads until you turn it off.": "每当遥测事件触发时，都会将其连同触发该事件的点击或按键操作一并记录到浏览器的 DevTools 控制台中。重新加载后仍会保持开启，直到您将其关闭。",
    "Which workspace the New Conversation button and keyboard shortcut start you in.": "通过“新建对话”按钮和快捷键启动时所进入的工作区。",
    "Sets the `workspaceUri` URL parameter and reloads, repointing the active workspace. Pick a folder from an existing project or enter a custom URI (e.g. file:///path/to/workspace).": "设置 `workspaceUri` URL 参数并重新加载，以重新指向活动工作区。从现有项目中选择文件夹，或输入自定义 URI（例如 file:///path/to/workspace）。",
    "Chat Input": "聊天输入框",
    "Chat Width": "聊天框宽度",
    "Close Tabs to the Left": "关闭左侧标签页",
    "New Conversation Button": "新会话按钮",
    "Next Side Panel Tab": "下一个侧边栏标签页",
    "Previous Side Panel Tab": "上一个侧边栏标签页",
    "Toggle Side Panel": "切换侧边面板",
    "Toggle Maximize Side Panel": "切换最大化侧边面板",
    "Fit Mode": "适配模式",
    "Thumbnails": "缩略图",
    "Show in folder": "在文件夹中显示",
    "Download Location": "下载保存位置",
    "Cancel download": "取消下载",
    "Background tasks and terminals agents left running, across all conversations.": "所有对话中由智能体留下并仍在运行的后台任务和终端。",
    "Conversation Unarchived": "对话已取消归档",
    "Conversation limit reached": "已达到对话上限",
    "Daily conversation limit reached": "已达到每日对话上限",
    "Daily environment time used": "每日环境时长已用完",
    "Couldn't edit queued message": "无法编辑排队消息",
    "It was already sent or couldn't be removed from the queue.": "该消息已发送或无法从队列中移除。",
    "Created a new branch on Origin.": "已在 Origin 上创建新分支。",
    "Change model": "更改模型",
    "Thinking": "思考中",
    "Remote agents are busy": "远程智能体正忙",
    "Runs remotely": "远程运行",
    "More cloud environments": "更多云端环境",
    "Too many environments running": "正在运行的环境过多",
    "Controls permissions for remote conversations.": "控制远程会话的权限。",
    "Failed to create remote project": "创建远程项目失败",
    "Failed to send side question": "未能发送侧边提问",
    "Failed to start side question": "未能启动侧边提问",
    "Connect an account so the agent can run automations.": "连接账号以便 Agent 运行自动化。",
    "Connect an account so the agent can run automations while you're offline.": "请连接账号，以便智能体在您离线时运行自动化任务。",
    "Set up or change a remote automation in chat": "在对话中设置或更改远程自动化任务",
    "Describe what should run and when — the agent will ask any follow-up questions and configure the schedule for you.": "描述要运行的内容和时间，智能体会提出后续问题并为您配置时间表。",
    "Set up in chat": "在对话中设置",
    "Change schedule": "更改时间表",
    "On a schedule": "按计划定时",
    "When something happens": "当事件触发时",
    "What should it do?": "它应该做什么？",
    "What should the agent do on each run?": "智能体每次运行时应执行什么操作？",
    "For example: Morning bug summary": "例如：早间 bug 汇总",
    "For example: every morning, summarize new bugs assigned to me and anything that changed overnight.": "例如：每天早上汇总分配给我的新 bug 以及昨晚发生的所有更改。",
    "Every day": "每天",
    "Every hour": "每小时",
    "Every week": "每周",
    "Every weekday": "每个工作日",
    "Search triggers…": "搜索触发器…",
    "Search filters…": "搜索筛选器…",
    "Search connectors": "搜索连接器",
    "Browse Connectors": "浏览连接器",
    "Loading connectors…": "正在加载连接器…",
    "on for this conversation": "个已在此会话启用",
    "Search branches": "搜索分支",
    "Input device for voice mode and dictation.": "语音模式与听写所使用的输入设备。",
    "Mute Voice Mic": "将语音麦克风静音",
    "Mute Voice Speaker": "将语音扬声器静音",
    "Save audio recordings": "保存录音",
    "Delete all recordings?": "确定要删除所有录音吗？",
    "Recordings": "录音",
    "Type a voice variant name, such as rev27.": "请输入语音变体名称，例如 rev27。",
    "Whatever the voice-engine-addr flag serves you.": "由 voice-engine-addr 标志提供的任何服务。",
    "Connect GitHub": "连接 GitHub",
    "GitHub Personal Access Token": "GitHub 个人访问令牌",
    "Enable fine-grained GitHub permissions and define the org, repository, and resource-level access the agent is allowed to use.": "启用精细的 GitHub 权限，并定义允许智能体使用的组织、代码库和资源级访问权限。",
    "Search Google Drive": "搜索 Google 云端硬盘",
    "Diff contents are no longer available.": "Diff 差异内容已不再可用。",
    "Failed to load diff contents.": "加载 Diff 差异内容失败。",
    "Staged index changes and working tree changes": "已暂存的索引更改和工作树更改",
    "No notebook cells were found.": "未找到任何 Notebook 单元格。",
    "Notebook execution not implemented": "尚未实现 Notebook 执行",
    "This notebook has no renderable cells.": "此 Notebook 没有可渲染的单元格。",
    "Directory not shown": "目录未显示",
    "Failed to read file": "未能读取文件",
    "Target text in PDF...": "PDF 中的目标文本...",
    "Announcements and tips": "公告和提示",
    "Browser Use": "浏览器自动化",
    "Browsing History": "浏览历史",
    "Critique": "评审",
    "Custom…": "自定义…",
    "Deleted": "已删除",
    "Downloads": "下载内容",
    "Members": "成员",
    "Repository": "代码库",
    "Subscription": "订阅",
    "Untitled": "无标题",
    "Updater": "更新器",
    "Website": "网站",
    "When": "时间",
    "Where": "位置",
    "Author": "作者",
    "Folder": "文件夹",
    "Font": "字体",
    "Free": "可用",
    "From": "来源",
    "Pull Requests": "拉取请求",
    "Remote": "远程",
    "Sample GDoc": "示例 Google 文档",
    "Default (Mendel)": "默认 (Mendel)",
    "Extension (Antigravity IDE)": "扩展 (Antigravity IDE)",
    "Parent workspace not found for this battle.": "未找到该对战的父工作区。",
    "Only stored on your machine.": "仅存储在您的计算机上。",
    "Open In": "打开方式",
    "Remove from history (Shift+Delete)": "从历史记录中移除 (Shift+Delete)",
    "Remove from list": "从列表中移除",
    "Instructions and tools": "指令和工具",
    "Auto-assignment not configured": "未配置自动分配",
    "Attackers might be able to see the images you're looking at on this site and trick you by modifying them.": "攻击者可能能够看到您正在此网站上浏览的图片，并通过编辑这些图片让您受骗。",
    "dynamic import() is disabled in isolated script worker": "隔离脚本 Worker 中已禁用 dynamic import()",
    "script return value is not JSON-serializable": "脚本返回值无法进行 JSON 序列化",
    "element is disabled": "元素已被禁用",
    "Host file-chooser interception bridge is unavailable": "宿主文件选择器拦截桥不可用",
    "Host native setInputFiles bridge is unavailable": "宿主原生 setInputFiles 桥不可用",
    "Host upload path resolver bridge is unavailable": "宿主上传路径解析桥不可用",
    "conversation ID is invalid for browser_sandbox/uploads/": "browser_sandbox/uploads/ 的会话 ID 无效",
    "each file path must be a non-empty filename string inside browser_sandbox/uploads/": "browser_sandbox/uploads/ 内的每个文件路径必须是非空文件名字符串",
    "Render display math flush left.": "将块级数学公式靠左对齐呈现。",
    "Render display math in leqno style (left-justified tags).": "以 leqno 风格（左对齐公式编号标签）呈现块级数学公式。",
    "Render math in display mode, which puts the math in display style (so \\int and \\sum are large, for example), and centers the math on the page on its own line.": "在块级模式下呈现数学公式，以独立行居中显示（例如放大 \\int 和 \\sum 符号）。",
    "Turn on strict / LaTeX faithfulness mode, which throws an error if the input uses features that are not supported by LaTeX.": "开启严格 / LaTeX 保真模式，如果输入使用了 LaTeX 不支持的特性则抛出错误。",
    "Trust the input, enabling all HTML features such as \\url.": "信任输入内容，启用所有 HTML 特性（如 \\url）。",
    "Limit the number of macro expansions to the specified number, to prevent e.g. infinite macro loops. If set to Infinity, the macro expander will try to fully expand as in LaTeX.": "将宏展开次数限制为指定数量以防止死循环。若设为 Infinity，宏展开器将尝试像 LaTeX 一样完全展开。",
    "Makes \\color behave like LaTeX's 2-argument \\textcolor, instead of LaTeX's one-argument \\color mode change.": "使 \\color 的行为类似于 LaTeX 的双参数 \\textcolor，而不是 LaTeX 的单参数 \\color 模式变更。",
    "Agent finished": "Agent 已完成",
    "Subagent finished": "子 Agent 已完成",
    "Task finished": "任务已完成",
    "Agent finished running": "Agent 已运行完成",
    "Agent has finished": "Agent 已完成",
    "Agent finished with error": "Agent 执行出错",
    "Agent finished with errors": "Agent 执行出错",
    "Agent finished successfully": "Agent 已成功完成",
    "Finished": "已完成",
    "finished": "已完成",
    "Individual quota reached. Please upgrade your subscription to increase your limits": "已达个人额度上限。请升级您的订阅以提升限制",
    "Individual quota reached": "已达个人额度上限",
    "Please upgrade your subscription to increase your limits": "请升级您的订阅以提升限制",
    "Your plan's baseline quota will refresh on": "您方案的基础额度将于",
    "You can upgrade to a Google AI Ultra plan to receive higher rate limits.": "您可以升级至 Google AI Ultra 方案以获得更高的速率限制。",
    "You can upgrade to a Google AI Ultra plan to receive higher rate limits": "您可以升级至 Google AI Ultra 方案以获取更高的速率限制",
    "To continue using this model now, enable AI Credit overages": "如需立即继续使用此模型，请启用 AI 积分超额用量",
    "View plans": "查看方案",
    "View plan": "查看计划",
    "Enable overage": "启用超额用量",
    "Enable overages": "启用超额用量",
    "Enable AI Credit Overages": "启用 AI 积分超额抵扣",
    "Enable AI credit overages": "启用 AI 点数超额使用",
    "Rate limit reached": "已达速率限制",
    "Rate limit exceeded": "速率限制超限",
    "Just now": "刚刚",
    "(empty)": "（空）",
    "Are you sure you want to delete this conversation? This action cannot be undone.": "确定要删除此对话吗？此操作无法撤销。",
    "Are you sure you want to permanently delete this conversation? This action cannot be undone.": "确定要永久删除此对话吗？此操作无法撤销。",
    "Are you sure you want to delete this conversation permanently? This action cannot be undone.": "确定要永久删除此对话吗？此操作无法撤销。",
    "Are you sure you want to permanently delete this conversation?": "确定要永久删除此对话吗？",
    "Are you sure you want to delete this conversation permanently?": "确定要永久删除此对话吗？",
    "Delete conversation permanently?": "永久删除对话？",
    "Permanently delete this conversation?": "永久删除此对话？",
    "Permanently delete conversation": "永久删除对话",
    "Permanently delete this conversation": "永久删除此对话",
    "Recent": "最近使用",
    "Search Cloud...": "搜索云端项目...",
    "Search Remote...": "搜索远程...",
    "Remote Projects": "远程项目",
    "Loading Repositories...": "正在加载仓库...",
    "No projects found": "未找到任何项目",
    "Business": "商务与业务",
    "Payments, CRM, accounting, data, identity, customer support, marketing, and workflow automation.": "支付、CRM、财务会计、数据、身份认证、客户支持、营销与工作流自动化。",
    "Design, Creative & Media": "设计、创意与多媒体",
    "Design, creative, and media tools.": "设计、创意和多媒体工具。",
    "Productivity & Project Management": "效率与项目管理",
    "Plan work, track issues, sign documents, and manage your notes and files.": "规划工作、跟踪 Issue、签署文档并管理笔记与文件。",
    "Cloud Hosting & Deployment": "云托管与部署",
    "Deploy and host your apps, sites, and their backends.": "部署与托管您的应用程序、网站及其后端服务。",
    "Developer Tools": "开发者工具",
    "APIs, services, and tools to build, test, secure, and run your apps.": "用于构建、测试、保护和运行应用程序的 API、服务与工具。",
    "Build with Google": "借助 Google 进行构建",
    "Build on Google's developer platforms, including Android, Chrome, Gemini, and Google Cloud.": "基于 Google 开发者平台进行构建，涵盖 Android、Chrome、Gemini 与 Google Cloud。",
    "Connect to Google Workspace, including Docs, Sheets, Slides, Drive, and Calendar.": "连接至 Google Workspace，涵盖 Docs、Sheets、Slides、Drive 与 Calendar。",
    "No automations configured": "未配置自动化",
    "No scheduled tasks configured.": "暂无已配置的计划任务。",
    "No scheduled tasks configured": "未配置计划任务",
    "No automations matching your search": "未找到匹配的自动化",
    "No scheduled tasks matching your search": "未找到匹配的计划任务",
    "Refresh all credentials": "刷新所有凭据",
    "Refreshed credentials for all automations.": "已刷新所有自动化凭据。",
    "Failed to refresh credentials": "未能刷新凭据",
    "This sidecar runs from a path that is not officially supported. Make sure your code is in a trusted location in google3.": "此 Sidecar 运行于未受官方支持的路径。请确保您的代码位于受信任的路径中。",
    "See less": "收起",
    "See more": "查看更多",
    "See more results": "查看更多结果",
    "See more in Bundles": "在套件中查看更多",
    "See less in Bundles": "在套件中收起",
    "See more in Plugins": "在“插件”中查看更多",
    "See less in Plugins": "在“插件”中显示更少",
    "Give your agent a real browser: navigate, click, type, screenshot, and extract data from any site, locally or on Browserbase cloud browsers.": "为 Agent 提供真实浏览器：在本地或 Browserbase 云端浏览器上导航、点击、输入、截图并提取任意网站数据。",
    "AI-powered code review and review-comment autofix, powered by CodeRabbit.": "基于 AI 的代码审查与审查建议自动修复，由 CodeRabbit 提供支持。",
    "Up-to-date documentation lookup. Pull version-specific documentation and code examples directly from source repositories into your LLM context.": "最新技术文档查询。直接从源代码仓库将特定版本的官方文档与代码示例拉取至大语言模型上下文中。",
    "Use the official CrowdStrike-hosted MCP server to work across Falcon: detections, cases, threat intel, SIEM, hosts, vulnerabilities, cloud, and more.": "使用官方 CrowdStrike 托管的 MCP 服务在 Falcon 中协同工作：威胁检测、安全事件、威胁情报、SIEM、主机、漏洞、云安全等。",
    "Manage your Bigin CRM from Antigravity: review pipelines, find contacts and deals, log calls, plan follow-ups, and email customers.": "在 Antigravity 中管理您的 Bigin CRM：查看业务流程、查找联系人与交易、记录通话、规划跟进并向客户发送邮件。",
    "Databricks skills for the CLI, Apps, Lakebase, Model Serving, Lakeflow Jobs, Spark Declarative Pipelines, Declarative Automation Bundles (DABs), and classic-to-serverless migration.": "适用于 CLI、应用、Lakebase、模型服务、Lakeflow 任务、Spark 声明式流水线、声明式自动化 Bundle (DAB) 以及向 Serverless 架构迁移的 Databricks Skill。",
    "Search Intercom conversations, contacts, and companies, spot support trends, and install the Intercom Messenger with secure identity verification.": "搜索 Intercom 对话、联系人与公司，洞察技术支持趋势，并通过安全身份验证安装 Intercom Messenger。",
    "SEO workflows on live Semrush data: keyword research, site audits, backlinks, competitor, traffic and market analytics, PPC, and AI brand visibility.": "基于实时 Semrush 数据的 SEO 工作流：关键词研究、网站审查、反向链接、竞品与流量市场分析、PPC 及 AI 品牌曝光度。",
    "Accept payments and grow your business. Stripe's official MCP server enables AI agents to manage customers, products, prices, payment links, invoices, subscriptions, and refunds, as well as search Stripe documentation.": "接收付款并助力业务增长。Stripe 官方 MCP 服务让 Agent 能够管理客户、产品、定价、支付链接、发票、订阅与退款，并检索 Stripe 官方文档。",
    "Search and read your Wispr Flow meeting notes, transcripts, scratchpad notes, and calendar events. Read-only access to your own account.": "搜索并查阅您的 Wispr Flow 会议笔记、转录文本、便签笔记与日历日程（仅对个人账户拥有只读权限）。",
    "Turn Figma designs into production code, map components with Code Connect, and create or edit Figma files in Antigravity.": "将 Figma 设计直接转化为生产级代码，通过 Code Connect 映射组件，并在 Antigravity 中创建或编辑 Figma 文件。",
    "Create, edit, review, resize, and brand-check Canva designs with the Canva MCP server.": "使用 Canva MCP 服务创建、编辑、审查、调整尺寸并进行品牌一致性检查。",
    "Connect Antigravity to Dropbox to search, inspect, summarize, share, collect uploads, organize folders, and clean up files with confirmation for write actions.": "连接 Dropbox 以搜索、检查、汇总、共享、整理与清理文件（写入操作需确认）。",
    "The product development system for teams and agents. Manage issues, projects, and documents across your Linear workspace from Antigravity.": "专为团队与 Agent 打造的产品研发系统。在 Antigravity 中统一管理 Linear 工作区的 Issue、项目与文档。",
    "Build and deploy on Netlify: functions, edge functions, blobs, database, identity, forms, image CDN, caching, and AI Gateway, plus the Netlify MCP server.": "在 Netlify 上构建与部署：云函数、边缘函数、Blob 存储、数据库、身份认证、表单、图像 CDN、缓存及 AI Gateway，并附带 Netlify MCP 服务。",
    "Build web apps and AI agents on Vercel with skills for Next.js, AI SDK, and cloud services, plus the official Vercel MCP server.": "在 Vercel 上构建 Web 应用与 AI Agent，提供 Next.js、AI SDK 与云服务 Skill，并内置官方 Vercel MCP 服务。",
    "Add Auth0 authentication to any app: login, MFA, SSO, Organizations, RBAC, custom domains, and branding. Debug auth errors and migrate from other providers.": "为应用集成 Auth0 认证：登录、MFA、SSO、组织、RBAC、自定义域名与品牌定制。调试认证错误并支持平滑迁移。",
    "Build and deploy Base44 full-stack apps: CLI project management, JavaScript/TypeScript SDK development, and production troubleshooting skills.": "构建与部署 Base44 全栈应用：涵盖 CLI 项目管理、JavaScript/TypeScript SDK 开发及生产环境故障排查 Skill。",
    "A permanent Chief of Staff conversation in the sidebar that manages your other conversations: delegate tasks, check status, and read results from one place.": "侧边栏常驻总管 Agent 对话，集中管理其他对话：分派任务、检查状态并查阅结果。",
    "ABFS Workspace (Alpha)": "ABFS 工作区 (Alpha)",
    "Adds an Autonomous Mode switch to the modes dropdown below the input box. Turns sent with it on run non-interactively: the agent does not ask questions or request new permissions.": "在输入框下方的模式下拉菜单中添加“自主模式”开关。开启后发送的对话将以非交互方式运行：Agent 不会提出疑问或请求新权限。",
    "Agent never asks for review. This maximizes the autonomy of the Agent, but also has the highest risk of the Agent operating over unsafe or injected Artifact content.": "Agent 从不请求审查。这能最大化 Agent 的自主性，但当工件内容不安全或存在注入风险时，也会带来最高的操作风险。",
    "Cancel Render Page Failed": "取消页面渲染失败",
    "Cancel Render Thumbnail Failed": "取消缩略图渲染失败",
    "Changelists": "变更列表",
    "Chief of Staff voice message failed": "幕僚长语音消息发送失败",
    "Chief of Staff voice mode is active": "幕僚长语音模式处于激活状态",
    "Chief of Staff voice mode stopped": "幕僚长语音模式已停止",
    "Created a new branch on GitHub.": "已在 GitHub 上创建新分支。",
    "Created a pull request on GitHub.": "已在 GitHub 上创建 Pull Request。",
    "Creating branch...": "正在创建分支...",
    "Creating pull request...": "正在创建 Pull Request...",
    "Discard changes and reset": "放弃更改并重置",
    "Double-click to expand or collapse": "双击展开或收起",
    "Enter commit message...": "输入提交信息...",
    "Enter remote branch name...": "输入远程分支名称...",
    "Everything up to date": "全部内容已是最新",
    "Failed to discard changes": "放弃更改失败",
    "Failed to fetch branch": "获取分支失败",
    "Failed to pull latest changes": "拉取最新更改失败",
    "Failed to push changes": "推送更改失败",
    "Failed to Commit": "未能提交",
    "Failed to Generate Commit Message": "未能生成提交消息",
    "Failed to Push": "未能推送",
    "Failed to get all annotations": "获取所有标注失败",
    "Failed to get annotations": "获取标注失败",
    "Failed to load comments": "加载评论失败",
    "Failed to render diagram": "渲染图表失败",
    "Failed to render math": "未能渲染数学公式",
    "Failed to save token to ~/.env": "未能将令牌保存到 ~/.env",
    "Failed to validate the saved GitHub token.": "未能验证已保存的 GitHub 令牌。",
    "Render failed": "渲染失败",
    "Determines the markup language of the output.": "指定输出内容的标记语言。",
    "Download this site as an app to get notified when the agent needs your attention or completes a task.": "将此网站作为应用下载，以便在智能体需要您注意或完成任务时接收通知。",
    "Get notified when the agent needs your attention or completes a task.": "在智能体需要您注意或完成任务时接收通知。",
    "Keeps working in this folder. Nothing is copied.": "继续在此文件夹中工作。不会复制任何内容。",
    "Sent to Chief of Staff": "已发送给幕僚长",
    "Team of subagents to do long running work": "协同执行长时间运行任务的子 Agent 团队",
    "Updates to your sidebar": "侧边栏更新",
    "Uploaded project files and in-chat attachments are stored on Google servers and mounted into your cloud sandbox so your agent can read and work with them.": "上传的项目文件与会话附件存储于 Google 服务器，并挂载到您的云端沙箱中，以便 Agent 读取与处理。",
    "Force push": "强制推送",
    "No changes detected": "未检测到更改",
    "Open on GitHub": "在 GitHub 上打开",
    "Pull from remote": "从远程拉取",
    "Push to remote": "推送到远程",
    "Stage all changes": "暂存所有更改",
    "Unstage all changes": "取消暂存所有更改",
    "Aborted due to condition callback returning false.": "因条件回调返回 false 而中止。",
    "Standalone": "独立",
    "Click to view or edit comment": "点击即可查看或编辑评论",
    "Enter a URL (e.g. http://localhost:8080)": "输入 URL（例如 http://localhost:8080）",
    "script source must not be empty": "脚本源码不能为空",
    "This page isn't working": "此页面无法正常运作",
    "This site can't be reached": "无法访问此网站",
    "Google (internal)": "Google (内部)",
    "Specifies the agent's behavior when asking for review on artifacts, which are documents it creates to enable a richer conversation experience.": "指定 Agent 在请求审查工件时的行为方式。工件是 Agent 创建的文档，用于提供更丰富的交互体验。",
    "Git-on-Borg repository used when creating a new Cog workspace from your initial prompt (e.g., chromium/src or android/platform/superproject).": "从初始提示词创建新 Cog 工作区时使用的 Git-on-Borg 仓库（例如 chromium/src 或 android/platform/superproject）。",
    "Failed to inspect license for this project": "未能检查此项目的许可",
    "Turn on a flag you don't have": "开启当前没有的标志",
    "United States": "美国",
    "Europe": "欧洲",
    "MacOS": "macOS",
    "Windows": "Windows",
    "Linux": "Linux",
    "Unknown": "未知",
    "Electron (Desktop)": "Electron（桌面端）",
    "Electron (Gemini App)": "Electron（Gemini 应用）",
    "Electron (Android Desktop)": "Electron（Android 桌面端）",
    "Web (desktop)": "Web（桌面端）",
    "Web (desktop, PWA)": "Web（桌面端 PWA）",
    "Web (desktop, remote control)": "Web（桌面端远程控制）",
    "Web (desktop, remote control, PWA)": "Web（桌面端远程控制 PWA）",
    "Web (mobile)": "Web（移动端）",
    "Web (mobile, PWA)": "Web（移动端 PWA）",
    "Web (mobile, remote control)": "Web（移动端远程控制）",
    "Web (mobile, remote control, PWA)": "Web（移动端远程控制 PWA）",
    "Extension": "扩展",
    "Extension (VS Code)": "扩展（VS Code）",
    "Extension (Visual Studio)": "扩展（Visual Studio）",
    "Extension (Eclipse)": "扩展（Eclipse）",
    "External": "外部",
    "Enterprise": "企业",
    "Host Environment": "宿主环境",
    "Type any voice server address.": "输入任意语音服务器地址。",
    "Voice engine": "语音引擎",
    "Thank you! Your feedback has been submitted successfully.": "谢谢！您的反馈已成功提交。",
    "An error occurred while submitting your feedback. Please try again.": "提交反馈时出错。请重试。",
    "System default": "系统默认",
    "Organization Allowed Domains (Read-Only)": "组织允许的域名（只读）",
    "All tools (*)": "所有工具 (*)",
    "run_command or view_file": "run_command 或 view_file",
    "Browser tools (browser_.*)": "浏览器工具 (browser_.*)",
    "CitC Workspace Type": "CitC 工作区类型",
    "Stored and mounted in your cloud environment": "存储并挂载于您的云端环境中",
    "Files, folders, and repositories you connect are accessible to your agent in this project, including during background or scheduled runs.": "您连接的文件、文件夹和代码仓库可供此项目中的 Agent 访问，包括在后台或计划任务运行期间。",
    "Remove individual uploaded files or connected resources in Project Settings, or delete a project or conversation to remove its stored files.": "在“项目设置”中移除已上传的文件或已连接的资源，或删除项目/对话以移除其存储的文件。",
    "Failed to load resources": "加载资源失败",
    "Failed to revert conversation": "未能还原对话",
    "Import AI Studio Project": "导入 AI Studio 项目",
    "Failed to create terminal": "创建终端失败",
    "Table options": "表格选项",
    "Seek": "跳转",
    "Back 5s (←)": "后退 5 秒 (←)",
    "Forward 5s (→)": "快进 5 秒 (→)",
    "Playback speed (< / >)": "播放速度 (< / >)",
    "Previous (←)": "上一个 (←)",
    "Next (→)": "下一个 (→)",
    "Too many requests, please try again in a bit!": "请求次数过多，请稍后重试。",
    "Before": "修改前",
    "After": "修改后",
    "Chief of Staff canvas": "幕僚长画布",
    "Inline Widget": "内嵌组件",
    "Capture Console Logs": "捕获控制台日志",
    "Method not found": "找不到方法",
    "Could not create Cog workspace": "无法创建 Cog 工作区",
    "Could not create project": "无法创建项目",
    "Failed to start Best of N mode": "未能启动 Best of N 模式",
    "View archived in the sidebar (![filter](icon://filter_list) menu).": "在侧边栏中查看已归档内容（通过筛选菜单）。",
    "View archived in the sidebar (Display options menu).": "在边栏中查看已归档对话（显示选项菜单）。",
    "View archived in the sidebar (Customize Sidebar).": "在边栏中查看已归档对话（自定义边栏）。",
    "Customize Sidebar)": "自定义侧边栏）",
    "Failed to rename conversation": "未能重命名对话",
    "Failed to delete conversation": "未能删除对话",
    "Failed to stop conversation": "未能停止对话",
    "Failed to start conversation": "未能发起对话",
    "Failed to proceed": "未能继续",
    "Failed to continue": "未能继续",
    "view full search results": "查看完整搜索结果",
    "Generations": "生成次数",
    "Couldn't mark conversations as read": "无法将对话标记为已读",
    "Set the rules, define the boundaries.": "制定规则，划定边界。",
    "Uploading to Google Drive…": "正在上传到 Google Drive…",
    "Uploaded to Google Drive": "已上传到 Google Drive",
    "Failed to upload HTML artifact to Drive": "未能将 HTML 产物上传到 Drive",
    "Antigravity Interactive HTML": "Antigravity 交互式 HTML",
    "Best-of-N Started": "Best-of-N 已开始",
    "Best-of-N Ended": "Best-of-N 已结束",
    "Enter authorization code...": "请输入授权码…",
    "Backoff": "等待重试",
    "Setup required": "需要设置",
    "Binary file not shown": "二进制文件未显示",
    "Documents": "文档",
    "Custom View": "自定义视图",
    "Telemetry is disabled in Settings": "已在“设置”中停用遥测",
    "Updated sidebar grouping": "已更新侧边栏分组",
    "Tip": "提示",
    "Drag to resize, double-click to reset": "拖动以调整大小，双击以重置",
    "Too many surveys": "调查问卷过于频繁",
    "The current trigger rate is too high.": "当前触发频率过高。",
    "Prompt too simple": "提示词过短或过于简单",
    "In a rush": "赶时间",
    "I prefer an immediate single response to prioritize productivity right now.": "我更倾向于立即获得单个回答，以优先保证当前的工作效率。",
    "Why are you opting out of auto-triggered Best-of-N?": "您为什么选择停用自动触发的 Best-of-N？",
    "(Optional) Tell us more or type your reason...": "（可选）请详细说明或输入您的原因…",
    "Don't show this for 2 days": "2 天内不再显示",
    "This conversation is also open in another app. Sending messages from both may cause conflicts.": "此对话也已在其他应用中打开。同时从两个应用发送消息可能会导致冲突。",
    "Complete verification": "完成验证",
    "Insufficient AI Credits": "AI 点数不足",
    "Purchase Credits": "购买点数",
    "Baseline model quota reached": "已达到基础模型配额上限",
    "No models are available for your current project or account. Please check your project settings and IAM permissions.": "您当前的项目或账号暂无可用模型。请检查项目设置和 IAM 权限。",
    "Click to copy URL": "点击即可复制 URL",
    "Failed to create worktree": "未能创建工作树",
    "Failed to create CitC clone workspace": "创建 CitC 克隆工作区失败",
    "CitC Clone": "CitC 克隆",
    "Voice recording is unavailable while the Chief of Staff mic is on": "幕僚长麦克风开启时无法使用语音录制",
    "Invalid Media": "无效媒体",
    "Couldn't load Google Drive link title": "无法加载 Google 云端硬盘链接标题",
    "Failed to stop agent": "未能停止智能体",
    "Use theme to be imported with settings": "使用随设置一起导入的主题",
    "Goals": "目标",
    "Links": "链接",
    "Chief of Staff Dashboard": "幕僚长仪表板",
    "Trajectory Debug View": "轨迹调试视图",
    "Dismiss service announcement": "关闭服务公告",
    "Check pending conversations in the last 3 days that require action from me.": "检查过去 3 天中需要我采取行动的挂起对话。",
    "Address CLs needing attention": "处理待关注的 CL",
    "Check CLs that require my attention and fix them in their respective conversations.": "检查需要我关注的 CL 并在对应的对话中进行修复。",
    "Learn from my conversation history to write a personalized set of rules for future agentic interactions.": "从我的对话历史中学习，为未来的 Agent 交互制定一套个性化规则。",
    "Use my conversation history to tell me which skills and plugins would be helpful for me.": "分析我的对话历史，告诉我哪些 Skill 与插件对我最有帮助。",
    "Getting scripts...": "正在获取脚本…",
    "Enter workspace name (e.g., my-feature)": "输入工作区名称（例如 my-feature）",
    "Failed to open created workspace": "打开已创建的工作区失败",
    "An unexpected error occurred during creation": "创建过程中发生意外错误",
    "Enter workspace name (e.g., my-cog-feature)": "输入工作区名称（例如 my-cog-feature）",
    "Unmount workspace": "卸载工作区",
    "Remount workspace": "重新挂载工作区",
    "Delete ABFS Workspace": "删除 ABFS 工作区",
    "Failed to remount workspace": "重新挂载工作区失败",
    "Failed to unmount workspace": "卸载工作区失败",
    "Failed to delete workspace": "未能删除工作区",
    "Deleting workspace...": "正在删除工作区...",
    "Unmounting workspace...": "正在卸载工作区...",
    "Remounting workspace...": "正在重新挂载工作区...",
    "Workspace deleted successfully": "工作区删除成功",
    "Workspace unmounted successfully": "工作区卸载成功",
    "Workspace remounted successfully": "工作区重新挂载成功",
    "Are you sure you want to delete this workspace?": "确定删除此工作区？",
    "This action cannot be undone.": "此操作无法撤销。",
    "Unmount": "卸载",
    "Remount": "重新挂载",
    "Switch Workspace": "切换工作区",
    "Open in Terminal": "在终端中打开",
    "Reveal in Explorer": "在资源管理器中显示",
    "Copy Workspace Path": "复制工作区路径",
    "New Cog Workspace": "新建 Cog 工作区",
    "New CitC Workspace": "新建 CitC 工作区",
    "New Local Workspace": "新建本地工作区",
    "Export Workspace": "导出工作区",
    "Import Workspace": "导入工作区",
    "Replace with New": "替换为新对话",
    "Hook will only trigger if the tool name starts with browser_.": "仅当工具名称以 browser_ 开头时触发此 Hook。",
    "Hook will only trigger if the tool name matches run_command or view_file.": "仅当工具名称匹配 run_command 或 view_file 时触发此 Hook。",
    "Hook will only trigger if the tool name matches run_command.": "仅当工具名称匹配 run_command 时触发此 Hook。",
    "Hook will trigger if any tool is executed.": "执行任何工具时都会触发 Hook。",
    "Draft documents, emails, and notes that sound like you.": "起草符合您个人风格的文档、邮件和笔记。",
    "Ask about your code or any topic, get clear answers.": "围绕您的代码或任何主题提问，即可获得清晰解答。",
    "Research, writing, and everyday tasks, without code.": "面向调研、写作及日常办公场景，无需编写代码。",
    "The full developer experience with code and tooling.": "包含代码编辑与开发工具的完整专业开发体验。",
    "Clone current workspace into a new independent workspace": "将当前工作区克隆为新的独立工作区",
    "Install or enable the Google Drive plugin in Customizations to search files with @drive: or paste Drive links": "在“自定义”中安装或启用 Google Drive 插件，以通过 @drive: 搜索文件或直接粘贴云端硬盘链接",
    "Enter the configuration values this MCP server needs. Saving restarts the server with them.": "请输入此 MCP 服务器所需的配置值。保存后，系统会使用这些值重启服务器。",
    "True changes vs the parent workspace": "相对于父级工作区的实际变更",
    "By default, agents work in folders you choose and ask before sensitive changes. Adjust this anytime in Settings.": "默认情况下，智能体会在您选择的文件夹中工作，并在进行敏感更改前询问您。您随时可以在“设置”中进行调整。",
    "Comment on the plan before your agent starts, and get a walkthrough when it finishes.": "在智能体开始前对计划发表评论，并在完成后获取变更回顾。",
    "Select the workspace type that will be used for new conversations started with the New Workspace option.": "选择通过“新建工作区”选项开启新对话时默认使用的工作区类型。",
    "Optional branch or ref used when creating a new Cog workspace (defaults to main if unset).": "创建新 Cog 工作区时使用的可选分支或引用（未设置则默认为 main）。",
    "Port number for Chrome DevTools Protocol remote debugging. Leave empty for default (9222).": "用于 Chrome DevTools 协议远程调试的端口号。留空则使用默认端口 (9222)。",
    "Custom path for the browser user profile directory. Leave empty for default (~/.gemini/antigravity-browser-profile).": "浏览器用户配置目录的自定义路径。留空则使用默认路径 (~/.gemini/antigravity-browser-profile)。",
    "so the weekly limit does not currently apply": "因此本周额度暂不适用",
    "the weekly limit does not currently apply": "本周额度暂不适用",
    "so the 5-hour limit does not currently apply": "因此 5 小时额度暂不适用",
    "the 5-hour limit does not currently apply": "5 小时额度暂不适用",
    "Your weekly limit will fully refresh in": "您的本周额度将于",
    "Your weekly limit will refresh in": "您的本周额度将于",
    "Your 5-hour limit will fully refresh in": "您的 5 小时额度将于",
    "Your 5-hour limit will refresh in": "您的 5 小时额度将于",
    "If on a supported paid plan, you can use AI credits in the interim.": "若使用受支持的付费订阅方案，期间可以使用 AI 积分继续调用。",
    "Solarized Dark": "Solarized Dark",
    "Configure link opening and built-in browser preferences.": "配置链接打开方式与内置浏览器偏好设置。",
    "File": "文件",
    "Edit": "编辑",
    "View": "查看",
    "Selection": "选择",
    "Find": "查找",
    "Help": "帮助",
    "Docs": "文档",
    "Docs & API Reference": "文档与 API 参考",
    "Toggle Developer Tools": "开发者工具",
    "New Window": "新建窗口",
    "Quit": "退出",
    "Cancel": "取消",
    "Confirm Quit": "确认退出",
    "Are you sure you want to quit?": "确定退出？",
    "There may be agents or background tasks running.": "可能还有 Agent 或后台任务正在运行。",
    "Connect to WSL": "连接到 WSL",
    "Reopen Locally": "在本地重新打开",
    "WSL Environment": "WSL 环境",
    "Distro": "发行版",
    "Distros": "发行版",
    "Default Distro": "默认发行版",
    "Setting up WSL": "正在配置 WSL",
    "Setting up WSL…": "正在配置 WSL...",
    "Downloading the Antigravity binary…": "正在下载 Antigravity 二进制组件…",
    "Downloading the Antigravity binary": "正在下载 Antigravity 二进制组件",
    "Installing into": "正在安装到",
    "Folder is on the Windows filesystem": "文件夹位于 Windows 文件系统",
    "Cannot open folder": "无法打开文件夹",
    "WSL distro not found": "未找到 WSL 发行版",
    "WSL setup failed": "WSL 配置失败",
    "Open workspace": "打开工作区",
    "Open workspaces": "打开工作区",
    "Welcome to the new Antigravity!": "欢迎使用全新 Antigravity！",
    "Antigravity has been redesigned to put agents first with new capabilities. If you'd still like a code editor, you can download it as a separate app named": "Antigravity 经过全面重构，赋予 Agent 更强大的原生能力。如果您仍需要代码编辑器，可单独下载独立应用",
    "Antigravity IDE": "Antigravity IDE 编辑器",
    "Download the Antigravity IDE": "下载 Antigravity IDE",
    "Explore the new Antigravity": "探索全新 Antigravity",
    "Setting up…": "正在启动/设置中...",
    "Agent": "智能体",
    "Agents": "智能体",
    "Subagent": "子 Agent",
    "Subagents": "子智能体",
    "Task": "任务",
    "Tasks": "任务",
    "Workspace": "工作区",
    "Workspaces": "工作区",
    "Command": "命令",
    "Run": "运行",
    "Settings": "设置",
    "Model": "模型",
    "Stop": "停止",
    "Approve": "批准",
    "Reject": "拒绝",
    "Terminal": "终端",
    "Output": "输出",
    "Codebase": "代码库",
    "Error": "错误",
    "Success": "成功",
    "Pending": "启动中",
    "Running": "运行中",
    "Completed": "已完成",
    "Failed": "失败",
    "Branch": "分支",
    "Merge": "合并",
    "Conflict": "冲突",
    "Generate Image": "生成图像",
    "Web Search": "网页搜索",
    "Grep Search": "全局搜索",
    "Active Agents": "活跃 Agent",
    "No agents running": "没有运行中的 Agent",
    "active workspace": "活动工作区",
    "Search": "搜索",
    "Type a command...": "输入命令...",
    "Settings & Preferences": "设置与偏好",
    "General": "常规",
    "Themes": "主题",
    "Language": "语言",
    "Model Selection": "模型选择",
    "Advanced": "高级",
    "Developer": "开发者",
    "Save": "保存",
    "Close": "关闭",
    "Status": "状态",
    "Progress": "进度",
    "Logs": "日志",
    "Console": "控制台",
    "Running task...": "任务运行中...",
    "Task completed successfully": "任务成功完成",
    "An error occurred": "发生错误",
    "Language Server": "语言服务器",
    "Connected": "已连接",
    "Disconnected": "已断开连接",
    "Select a folder": "选择文件夹",
    "Open Folder": "打开文件夹",
    "Create Project": "创建项目",
    "New Project": "新建项目",
    "Create New Project": "创建新项目",
    "Open Project": "打开项目",
    "Reset Zoom": "重置缩放",
    "Toggle Fullscreen": "切换全屏",
    "Google DeepMind": "谷歌 DeepMind",
    "Advanced Agentic Coding": "高级 Agent 编码",
    "Welcome to Antigravity": "欢迎使用 Antigravity",
    "Get Started": "开始使用",
    "Create an agent to get started": "创建一个 Agent 以开始",
    "New Agent": "新建 Agent",
    "Agent Name": "Agent 名称",
    "System Prompt": "系统提示词",
    "Description": "说明",
    "Capabilities": "能力",
    "Write Files": "写入文件",
    "Run Commands": "运行命令",
    "Web Browsing": "网页浏览",
    "Define Subagents": "定义子 Agent",
    "Call MCP Tools": "调用 MCP 工具",
    "Inherit Workspace": "继承工作区",
    "Branch Workspace": "分支隔离工作区",
    "Share Workspace": "共享工作区",
    "timer": "定时器",
    "Timers": "定时器",
    "Cron Jobs": "计划任务",
    "Schedule": "时间表",
    "Directory analysis": "目录分析",
    "File edit": "文件编辑",
    "Command execution": "命令执行",
    "Semantic search": "语义搜索",
    "Permissions": "权限",
    "Configure what the agent can do in local and remote conversations. Learn more.": "配置 Agent 在本地和远程会话中可执行的操作。了解更多。",
    "Configure what the agent can do in local and remote conversations": "配置 Agent 在本地和远程会话中可执行的操作",
    "Configure what the agent can do in local conversations": "配置 Agent 在本地会话中可执行的操作",
    "Configure what the agent can do in remote conversations": "配置 Agent 在远程会话中可执行的操作",
    "Modified in": "已修改于",
    "Modified in workspace": "已在工作区中修改",
    "Modified in project": "已在项目中修改",
    "Modified in user settings": "已在用户设置中修改",
    "Configure global allowed and denied resource permissions. Learn more.": "配置全局允许与拒绝的资源访问权限。了解更多。",
    "Configure global allowed and denied resource permissions.": "配置全局允许和拒绝的资源权限。",
    "Learn more": "了解更多",
    "Project-Specific Settings": "项目专属设置",
    "Project-Specific": "项目专属",
    "Modify scoped permissions, folders, and Agent settings like Sandbox and Terminal command execution.": "修改项目专属访问权限、工作文件夹以及 Agent 设置（例如沙箱和终端命令执行）。",
    "Modify scoped permissions, folders, and Agent settings": "修改项目专属访问权限、工作文件夹以及 Agent 设置",
    "like Sandbox and Terminal command execution.": "例如沙箱与终端命令执行。",
    "Go to Projects": "转到项目",
    "File Permissions": "文件权限",
    "File Access Rules": "文件访问规则",
    "Configure allowed and denied paths for file reads and writes.": "配置允许和拒绝读写文件的路径。",
    "Network Permissions": "网络权限",
    "Network Access Rules": "网络访问规则",
    "Configure allowed and denied URLs for reading.": "配置允许和拒绝读取的 URL。",
    "Terminal & Tooling Permissions": "终端与工具权限",
    "Terminal Commands": "终端命令",
    "Configure allowed terminal commands.": "配置允许的终端命令。",
    "Commands Outside Sandbox": "沙箱外命令",
    "Configure allowed commands outside the sandbox.": "配置允许在沙箱外执行的命令。",
    "MCP Tools": "MCP 工具",
    "Tool Permissions": "工具权限",
    "工具 Permissions": "工具权限",
    "Configure external tools via Model Context Protocol.": "通过模型上下文协议配置外部工具。",
    "Global": "全局",
    "Sandbox": "沙箱",
    "Sandbox enabled": "沙箱已启用",
    "Sandbox disabled": "沙箱已禁用",
    "Allowed": "已允许",
    "Denied": "已拒绝",
    "Paths": "路径",
    "Tools": "工具",
    "Appearance": "外观",
    "Configure the Agent's visual theme and display preferences.": "配置 Agent 的视觉主题与显示偏好。",
    "Chat Settings": "对话显示设置",
    "Verbose Agent Chat": "显示详细思考步骤",
    "Display and preserve intermediate thinking steps": "显示并保留 Agent 中间思考过程",
    "Choose light, dark, or inherit system settings.": "选择浅色、深色，或继承系统设置。",
    "Dark": "深色",
    "Light": "浅色",
    "Light Theme": "浅色主题",
    "Preset": "预设",
    "Default Light": "默认浅色",
    "Background": "背景色",
    "Foreground": "前景色",
    "Accent": "强调色",
    "Dark Theme": "深色主题",
    "Default Dark": "默认深色",
    "Customizations": "自定义项",
    "Configure default behaviors, skills, and MCP servers.": "配置默认行为、skill 和 MCP 服务器。",
    "Token Usage": "Token 用量",
    "The breakdown below shows token usage from customizations like skills, rules, and MCP. If the budget is exceeded, large customizations will be truncated automatically.": "下方细目展示了 Skill、Rule 和 MCP 等个性化定制的 Token 使用量。如果超出预算额度，大型定制组件将被自动截断。",
    "of the customization budget is available.": "的自定义额度可用。",
    "% of the customization budget is available。": "% 的自定义额度可用。",
    "% of the customization budget is available": "% 的自定义额度可用。",
    "% of the budget is available.": "% 的自定义额度可用。",
    "% of the budget is available。": "% 的自定义额度可用。",
    "% of the customization budget is used.": "% 的自定义额度已使用。",
    "% of the customization budget is used。": "% 的自定义额度已使用。",
    "100.0% of the customization budget is available.": "100.0% 的自定义额度可用。",
    "No customizations found for this workspace.": "当前工作区暂无自定义。",
    "Installed MCP Servers": "已安装的 MCP 服务器",
    "No MCP Servers": "无已安装的 MCP 服务器",
    "You currently don't have any MCP Servers installed.": "未安装任何 MCP 服务器。",
    "Add an MCP server above": "在上方添加一个 MCP 服务器",
    "Build With Google Plugins": "Build With Google 插件",
    "Build with Google Plugins": "使用 Google 插件构建",
    "build with google plugins": "使用 Google 插件构建",
    "Google Plugins": "Google 插件",
    "Official Google plugins": "Google 官方插件",
    "Official Google plugins designed for Antigravity.": "专为 Antigravity 设计的 Google 官方扩展插件。",
    "Plugins are packaged collections of skills and MCPs to help the Agent in Antigravity work with Google developer products. You can always change your choices in Settings.": "插件是 Skill 与 MCP 服务器的打包集合，用于帮助 Antigravity 中的 Agent 更好地协同 Google 开发者产品。您可以随时在设置中更改配置。",
    "Plugins are packaged collections of skills and MCPs to help the Agent in Antigravity work with Google developer products. You can always change your choices in Settings": "插件是 Skill 和 MCP 的打包集合，用于协助 Antigravity 中的 Agent 使用 Google 开发者产品。你可以随时在设置中更改你的选择",
    "Plugins are packaged collections of skills and MCPs to help the Agent in Antigravity work with Google developer products.": "插件是 Skill 与 MCP 服务器的打包集合，用于帮助 Antigravity 中的 Agent 更好地协同 Google 开发者产品。",
    "Plugins are packaged collections of skills and MCPs to help the Agent in Antigravity work with Google developer products": "插件是 Skill 和 MCP 的打包集合，用于协助 Antigravity 中的 Agent 使用 Google 开发者产品",
    "You can always change your choices in Settings.": "您可以随时在设置中更改配置。",
    "You can always change your choices in Settings": "你可以随时在设置中更改你的选择",
    "Plugins are packaged collections of skills and MCPs to help the Agent in": "插件是 Skill 与 MCP 的打包集合，可协助",
    "Antigravity work with Google developer products. You can always change your choices in Settings": "Antigravity 中协同 Google 开发者产品工作。你可以随时在设置中更改你的选择",
    "Antigravity work with Google developer products": "Antigravity 中协同 Google 开发者产品工作",
    "work with Google developer products. You can always change your choices in Settings.": "中的 Agent 使用 Google 开发者产品。您随时可以在“设置”中更改选择。",
    "work with Google developer products. You can always change your choices in Settings": "协同 Google 开发者产品工作。你可以随时在设置中更改你的选择",
    "work with Google developer products": "协同 Google 开发者产品工作",
    "Plugins built and maintained by Google to extend Antigravity capabilities.": "由 Google 官方构建并维护，用于全面扩展 Antigravity 各项能力的插件。",
    "Explore, install, and manage plugins to enhance your agent with specialized skills, MCP servers, and rules.": "浏览、安装并管理插件，为 Agent 扩展专属 Skill、MCP 服务器与 Rule。",
    "Discover plugins to integrate with Google APIs, Cloud services, and developer tools.": "发现并集成适用于 Google API、云服务及开发者工具的官方插件。",
    "Install Plugin": "安装插件",
    "Uninstall Plugin": "卸载插件",
    "Enable Plugin": "启用插件",
    "Disable Plugin": "禁用插件",
    "Installed Plugins": "已安装插件",
    "Available Plugins": "可用插件",
    "All Plugins": "全部插件",
    "Featured Plugins": "精选插件",
    "Search plugins": "搜索插件",
    "No plugins found": "未找到相关插件",
    "No plugins installed": "尚未安装任何插件",
    "Loading plugins...": "正在加载插件…",
    "Failed to load plugins": "未能加载插件",
    "Reload plugins": "重新加载插件",
    "Check for plugin updates": "检查插件更新",
    "Plugin Settings": "插件设置",
    "Plugin details": "插件详情",
    "View details": "查看详情",
    "View Documentation": "查看文档",
    "Bundled Skills": "内置 Skill",
    "Bundled Rules": "内置规则",
    "Bundled MCP Servers": "内置 MCP 服务器",
    "Bundled Hooks": "内置生命周期 Hook",
    "Skills included": "包含 Skill",
    "Rules included": "包含规则",
    "MCP servers included": "包含 MCP 服务器",
    "Hooks included": "包含 Hook",
    "Author: Google": "作者: Google",
    "Browse and enable plugins from the Build With Google catalog.": "浏览并启用 Build With Google 目录中的插件。",
    "Browse and enable plugins from the Build With Google catalog": "浏览并启用来自 Build With Google 目录的官方插件",
    "Use Add MCP to browse the store, or add a custom server via the MCP config.": "请使用“添加 MCP”浏览商店，或通过 MCP 配置添加自定义服务器。",
    "Use Add MCP to browse the store, or add a custom server via the MCP config": "使用“添加 MCP”浏览应用商店，或通过 MCP 配置文件添加自定义服务器",
    "No MCP servers installed": "未安装 MCP 服务器",
    "Add MCP": "添加 MCP",
    "Open MCP Config": "打开 MCP 配置",
    "Guidelines for interacting with GitHub and request permissions from the user when commands fail due to restrictions in the agent environment.": "与 GitHub 交互的操作准则，当命令因 Agent 环境限制执行失败时向用户申请授权。",
    "Skills and MCP servers for building with Firebase": "用于基于 Firebase 构建应用的专属 Skill 与 MCP 服务器",
    "Skills and MCP servers for working with Google Cloud": "用于在 Google Cloud 云平台上进行开发的 Skill 与 MCP 服务器",
    "Configure agent execution, queued message delivery, and permissions.": "配置 Agent 执行方式、排队消息发送策略与权限。",
    "Configure agent execution, queued message delivery, and permissions": "配置 Agent 执行策略、消息队列发送机制以及安全权限",
    "Configure 智能体 执行, queued 消息 delivery, and 权限。": "配置 Agent 执行策略、消息队列发送机制以及安全权限。",
    "Configure 智能体 执行, queued 消息 delivery, and 权限": "配置 Agent 执行策略、消息队列发送机制以及安全权限",
    "Use Build With Google Plugins": "使用 Google 插件构建",
    "Use Build With Google Plugins to": "使用 Google 插件构建以",
    "queued message delivery": "消息队列发送",
    "queued message": "排队消息",
    "queued messages": "排队消息",
    "Build with Antigravity Plugins": "使用 Antigravity 插件构建",
    "Build with Antigravity 插件": "使用 Antigravity 插件构建",
    "Core tools and knowledge required to develop for Android": "面向 Android 应用开发所需的核心工具集与专业领域知识",
    "Core 工具 and knowledge required to develop 持续 Android": "面向 Android 应用开发所需的核心工具集与专业领域知识",
    "develop for Android": "Android 应用开发",
    "Modern Web Guidance": "现代 Web 开发指南",
    "Keep your coding agent up to date with the latest web best practices": "让您的编码 Agent 紧跟最新的 Web 最佳实践与现代技术规范",
    "Keep your coding 智能体 已是最新版本 with the latest web best practices。": "让您的编码 Agent 紧跟最新的 Web 最佳实践与现代技术规范。",
    "Keep your coding 智能体 已是最新版本 with the latest web best practices": "让您的编码 Agent 紧跟最新的 Web 最佳实践与现代技术规范",
    "latest web best practices": "最新的 Web 最佳实践",
    "Using the Antigravity Python SDK to build AI agents": "使用官方 Antigravity Python SDK 构建自定义 AI Agent",
    "Using the Antigravity Python SDK to build AI 智能体": "使用官方 Antigravity Python SDK 构建自定义 AI Agent",
    "build AI agents": "构建 AI Agent",
    "Science": "科学研究",
    "Curated collection of agent skills for science": "专为科学计算、学术研究与实验探索精选的 AgentSkill 集合",
    "agent skills for science": "科学研究 AgentSkill",
    "Prototype, build & run modern apps users love with Firebase's backend, AI, and operational infrastructure": "借助 Firebase 强大的后端、AI 与运维基础设施，原型设计、构建并运行深受用户喜爱的现代应用程序",
    "backend, AI, and operational infrastructure": "后端、AI 与运维基础设施",
    "Reliable automation, in-depth debugging, and performance analysis in Chrome using Chrome DevTools and Puppeteer": "在 Chrome 中结合 Chrome DevTools 与 Puppeteer，实现高可靠的自动化操作、深度调试与性能分析",
    "in-depth debugging, and performance analysis in Chrome": "在 Chrome 中进行深度调试与性能分析",
    "Dart and Flutter": "Dart 与 Flutter",
    "Skills providing tailored instructions for happy path Dart and Flutter development workflows": "为流畅、标准的 Dart 与 Flutter 开发工作流提供定制化指令与实践 Skill",
    "happy path Dart and Flutter development workflows": "标准的 Dart 与 Flutter 开发工作流",
    "Google Maps Platform": "Google Maps 平台",
    "Build and prototype location-aware applications with Google Maps Platform. Integrate interactive maps, search and inspect Places details, calculate optimal routes": "基于 Google Maps Platform 构建并原型设计位置感知应用。支持集成交互式地图、搜索与查看地点详情、计算最优行车路线",
    "Integrate interactive maps, search and inspect Places details, calculate optimal routes": "集成交互式地图、搜索与查看地点详情、计算最优行车路线",
    "Data Agent Kit": "数据 Agent 套件",
    "Data 智能体 Kit": "数据 Agent 套件",
    "Specialized suite of skills for data engineers and database practitioners on Google Cloud": "专为 Google Cloud 上的数据工程师与数据库从业者打造的专业 Skill 套件",
    "data engineers and database practitioners on Google Cloud": "Google Cloud 数据工程师与数据库从业者",
    "Build applications with the Gemini Interactions API and Live API, including text generation, multi-turn chat, streaming, function calling, managed agents, and real-time audio/video.": "使用 Gemini Interactions API 和 Live API 构建应用，包括文本生成、多轮对话、流式响应、函数调用、托管 Agent 以及实时音视频处理。",
    "Use this skill when building applications with Gemini API hosted models, including Gemini and Gemma 4, working with multimodal content (text, images, audio, video), implementing function calling, using structured outputs, or needing current model specifications. Covers SDK usage (google-genai for Python, @google/genai for JavaScript/TypeScript, com.google.genai:google-genai for Java, google.golang.org/genai for Go), model selection, and API capabilities.": "在使用 Gemini API 托管模型（包括 Gemini 与 Gemma 4）构建应用、处理多模态内容（文本/图像/音频/视频）、实现函数调用、使用结构化输出或需要当前模型规格时使用此 Skill。覆盖各主流语言 SDK 使用、模型选择及 API 核心能力。",
    "Use this skill when writing code that calls the Gemini API for text generation, multi-turn chat, multimodal understanding, image generation, video generation, streaming responses, background research tasks, function calling, structured output, or migrating from the old generateContent API. This skill covers the Interactions API, the recommended way to use Gemini models and agents in Python and TypeScript.": "在编写调用 Gemini API 进行文本生成、多轮对话、多模态理解、图像/视频生成、流式响应、后台调研、函数调用、结构化输出或从旧版迁移时使用此 Skill。本 Skill 覆盖 Interactions API，这是在 Python 和 TypeScript 中使用 Gemini 模型与 Agent 的官方推荐方式。",
    "Use this skill when building real-time, bidirectional streaming applications with the Gemini Live API. Covers WebSocket-based audio/video/text streaming, voice activity detection (VAD), native audio features, function calling, session management, ephemeral tokens for client-side auth, live translation, and all Live API configuration options. SDKs covered - google-genai (Python), @google/genai (JavaScript/TypeScript).": "在通过 Gemini Live API 构建低延迟双向实时流式应用时使用此 Skill。覆盖基于 WebSocket 的音视频/文本流、语音活动检测 (VAD)、原生音频特性、函数调用、会话管理、客户端临时 Token 认证、实时翻译及所有 Live API 配置项。",
    "Use this skill for generative video editing, text-to-video, image-referenced video generation, first-frame-to-video, first-and-last-frame transitions, and video extensions using Gemini Omni 1.1 Flash (gemini-omni-1.1-flash) via the official google-genai SDK. Includes workflows for pre-processing/optimizing high-resolution or long source videos with ffmpeg, stripping audio for full sound regeneration, and handling turn-by-turn video editing and parallel execution.": "在使用 Gemini Omni 1.1 Flash (gemini-omni-1.1-flash) 通过官方 google-genai SDK 进行生成式视频编辑、文生视频、图像参考视频生成、首尾帧过渡及视频拓展时使用此 Skill。包含使用 ffmpeg 预处理优化高分辨率源视频、音频分离以及多轮分步编辑工作流。",
    "How to render rich interactive HTML widgets inline in the chat or as standalone artifacts. Use this skill when you want to show the user diagrams, data visualizations, interactive controls, educational walkthroughs, or any rich visual content beyond plain text and markdown.": "如何在对话中以内联方式或作为独立工件渲染丰富的交互式 HTML 小部件。当需要向用户展示架构图表、数据可视化、交互式控件、教程回顾或超出纯文本与 Markdown 的丰富视觉内容时使用此 Skill。",
    "Comprehensive guide and reference for the Antigravity Customization System. Use to explain how customizations work, their loading priority, discovery mechanisms, and to guide the creation of skills, rules, plugins, hooks, and MCP servers.": "Antigravity 自定义系统的完整指南与参考。用于阐述自定义项的工作机制、加载优先级、发现规则，并指导 Skill、Rule、插件、Hook 及 MCP 服务的创建。",
    "Provides a comprehensive guide, quick reference, and sitemap for Google Antigravity (AGY), including the Antigravity CLI (agy), Antigravity 2.0, Antigravity IDE, Python SDK, slash commands, keybindings, and customizations (skills, rules, MCP, sidecars). Activate this skill when the user asks questions about how to use, configure, or customize Antigravity, AGY, the agy CLI, the Antigravity IDE, or Antigravity 2.0.": "提供 Google Antigravity (AGY) 的完整指南、速查参考与系统导航，涵盖 Antigravity CLI (agy)、Antigravity 2.0、Antigravity IDE、Python SDK、斜杠命令、快捷键及自定义（Skill、Rule、MCP、Sidecar）。",
    "Account": "账号",
    "Manage your plan, credentials, and general preferences.": "管理您的方案、凭据和常规偏好设置。",
    "Enable Telemetry": "启用遥测",
    "When toggled on, Antigravity collects usage data to help Google enhance performance and features.": "开启后，Antigravity 会收集匿名使用数据，以帮助 Google 持续改进性能和功能。",
    "Marketing Emails": "营销邮件",
    "Receive product updates, tips, and promotions from Google Antigravity via email.": "通过电子邮件接收来自 Google Antigravity 的产品更新、技巧与促销信息。",
    "Your Plan:": "方案：",
    "Your Plan: Google AI Pro": "当前方案：Google AI Pro",
    "You can upgrade to a Google AI Ultra plan to receive the highest rate limits.": "您可以升级到 Google AI Ultra 计划以获得更高额的使用速率限制。",
    "Email": "电子邮箱",
    "Labs": "实验室",
    "For help, visit": "如需帮助，请访问",
    "Follow the guide at": "请参考此指南：",
    "to back up your data and run the migration.": "以备份您的数据并执行迁移。",
    "Browser Settings": "浏览器设置",
    "Configure the browser subagent. It requires Google Chrome to be installed. The browser subagent can be invoked by typing /browser in the conversation input box.": "配置浏览器子 Agent。需要安装 Google Chrome。在对话输入框中输入 /browser 即可调用浏览器子 Agent。",
    "Configure the browser subagent. It requires Google Chrome to be installed. The browser subagent can be invoked by typing": "配置浏览器子 Agent。这需要安装 Google Chrome。可以通过输入",
    "Configure the browser subagent. It requires": "配置浏览器子 Agent。此功能需要安装",
    "in the conversation input box.": "在对话输入框中调用浏览器子 Agent。",
    "Browser Javascript Execution Policy": "浏览器 JS 执行策略",
    "Controls whether the agent can run custom JavaScript to automate complex browser actions.": "控制智能体是否可以运行自定义 JavaScript 以自动执行复杂的浏览器操作。",
    "Request Review": "请求审查",
    "Disabled": "已停用",
    "Block all browser JavaScript execution.": "阻止所有浏览器 JavaScript 执行。",
    "Prompt for approval before running browser scripts.": "运行浏览器脚本前提示进行批准。",
    "Allow full browser script execution without prompting.": "允许完整执行浏览器脚本，无需提示。",
    "Actuation Permissions": "动作执行权限",
    "Browser Actuation Rules": "浏览器交互规则",
    "Configure allowed and denied URLs for browser actuation.": "配置允许和禁止进行浏览器自动化操作的 URL。",
    "App Settings": "应用设置",
    "Prevent Sleep": "防止系统休眠",
    "Prevent the computer from sleeping while the app is running.": "在应用运行期间防止计算机休眠。",
    "Keep In Menu Bar": "关闭窗口后保留在托盘后台运行",
    "The app will be accessible from the menu bar and will keep running in the background when all windows are closed.": "关闭所有窗口后，应用将常驻菜单栏并在后台保持运行。",
    "Notifications": "通知",
    "Notification Settings": "通知设置",
    "To modify notification settings, open your operating system's system preferences.": "如要修改通知设置，请打开操作系统的系统偏好设置。",
    "Agent Settings": "智能体设置",
    "Security Preset": "安全预设",
    "Choose a predefined security preset for the agent. This controls terminal auto-execution policy, and file access policy.": "为 Agent 选择预定义的安全预设。这将控制终端自动执行策略和文件访问策略。",
    "Choose a predefined security preset for the agent.": "为 Agent 选择预定义的安全预设。",
    "This controls terminal auto-execution policy, and file access policy.": "这将控制终端自动执行策略和文件访问策略。",
    "Learn more about Default": "了解关于默认预设的更多信息",
    "Default": "默认",
    "Agent Behavior": "Agent 行为",
    "Artifact Review Policy": "产物审查策略",
    "Specifies agent's behavior when asking for review on artifacts, which are documents it creates to enable a richer conversation experience.": "设置 Agent 在请求审核工件时的行为方式。工件是其为提供更丰富对话体验而创建的文档。",
    "Always Ask": "总是询问",
    "Plan Review": "计划审核",
    "Plan Review Policy": "计划审查策略",
    "Plan review policy": "计划审核策略",
    "Policy": "策略",
    "policy": "策略",
    "Type / and select plan to have the agent generate a plan.": "输入 / 并选择 plan 让 Agent 生成计划。",
    "Type / and select plan to have the agent generate a plan": "输入 / 并选择 plan 来让 Agent 生成计划",
    "Type / and select 'plan' to have the agent generate a plan": "输入 / 并选择 'plan' 来让 Agent 生成计划",
    "Type / and 选择 plan to have the agent generate a plan": "输入 / 并选择 plan 来让 Agent 生成计划",
    "Type / and 选择 'plan' to have the agent generate a plan": "输入 / 并选择 'plan' 来让 Agent 生成计划",
    "Type / and": "输入 / 并",
    "Type / and select": "输入 / 并选择",
    "Type / and 选择": "输入 / 并选择",
    "Type /": "输入 /",
    "to have the agent generate a plan.": "让 Agent 生成计划。",
    "to have the agent generate a plan": "来让 Agent 生成计划",
    "have the agent generate a plan": "让 Agent 生成计划",
    "generate a plan": "生成计划",
    "plan to have the agent generate a plan": "plan 来让 Agent 生成计划",
    "Never": "从不",
    "Always": "始终",
    "Auto": "自动",
    "Manual": "手动",
    "Ask": "询问",
    "Binary not found": "未找到核心二进制组件",
    "No updates available": "当前已是最新版本",
    "No updates available.": "当前已是最新版本，暂无可用更新。",
    "Up to date": "已是最新版本",
    "Permission denied": "权限被拒绝",
    "Permissions and Memberships": "权限与成员资格",
    "Select all options that apply": "选择所有适用的选项",
    "Press ENTER to continue": "按回车键继续",
    "Additional Context": "附加上下文",
    "Directory not empty": "目录非空",
    "File already exists": "文件已存在",
    "File too large": "文件过大",
    "Filename too long": "文件名过长",
    "Not a directory": "不是有效目录",
    "Review this code": "审核此代码",
    "Review my design": "审核我的设计",
    "Review this paper": "审核此论文/文档",
    "Local Permissions": "本地权限",
    "Remote Permissions": "远程权限",
    "Inherits from global settings. Local permissions have higher priority.": "继承自全局设置。项目专属权限具有更高的优先级。",
    "Inherits from global settings.": "继承自全局设置。",
    "Local permissions have higher priority.": "项目专属权限具有更高的优先级。",
    "Danger Zone": "危险操作",
    "Permanently delete this project and all of its conversations.": "永久删除当前项目及其所有历史对话。",
    "Permanently delete this workspace and all of its conversations.": "永久删除当前工作区及其所有历史对话。",
    "is managed by the": "由",
    "automation and can only be deleted by deleting that automation": "自动化管理，只能通过删除该自动化来删除",
    "This page is going away soon": "此页面即将下线",
    "This page is going away soon.": "此页面即将下线。",
    "in the top left": "（位于左上角）",
    "menu)": "菜单）",
    "5h limit": "5 小时额度",
    "Daily limit": "每日额度",
    "Weekly limit": "每周额度",
    "For paid Pro plans, Argon quota is separate. Higher Argon quota (included as part of the larger Gemini quota bucket) is available on Ultra plans.": "对于 Pro 付费方案，Argon 额度是独立的。Ultra 方案提供更高的 Argon 额度（作为更大 Gemini 额度池的一部分）。",
    "Custom": "自定义",
    "Outside of folders file access policy": "文件夹外文件访问策略",
    "Configures how the agent tries to access files outside of its working folders.": "配置智能体如何尝试访问其工作文件夹外的文件。",
    "Terminal command Auto execution": "终端命令自动执行",
    "Controls whether terminal commands require your approval before running.": "控制终端命令在运行前是否需要您的批准。",
    "Require Review": "需要审查",
    "Add Context": "添加上下文",
    "Media": "媒体",
    "Mentions": "提及",
    "Actions": "操作",
    "Browser": "浏览器",
    "Worktree": "工作树",
    "Projects": "项目",
    "Review Changes": "审查更改",
    "Ask anything, @ to mention, / for actions": "随时提问，@ 可提及，/ 可执行操作",
    "Ask anything, @to mention, /for actions": "输入任何问题，输入 @ 提及，/ 触发操作",
    "Ask anything, @ to mention, / for commands": "输入任何问题，输入 @ 提及，/ 触发命令",
    "Ask anything, @to mention, /for commands": "输入任何问题，输入 @ 提及，/ 触发命令",
    "Overview": "概览",
    "Artifacts": "产物",
    "Conversations": "对话",
    "Agent settings and permissions for conversations outside of projects.": "项目外对话的智能体设置和权限。",
    "Not in Project": "未关联项目",
    "Manage project folders, agent settings, and permissions.": "管理项目文件夹、智能体设置和权限。",
    "Full Machine": "完整本机访问",
    "All terminal commands require review. The agent can read or write to any file in the machine.": "所有终端命令都需要审查。智能体可以读取或写入机器上的任意文件。",
    "Unrestricted": "无限制模式",
    "Disables all safety barriers for maximal iteration velocity.": "停用所有安全屏障，以实现最快的迭代速度。",
    "Always Proceed": "总是直接继续",
    "One Light": "One Light",
    "Solarized Light": "Solarized Light",
    "One Dark Pro": "One Dark Pro",
    "Configure AI models and view your quota.": "配置 AI 模型并查看配额。",
    "Refresh": "刷新",
    "Model Credits": "模型点数",
    "When toggled on, Antigravity will use your AI credits to fulfill model requests once you're out of model quota. Antigravity will always use your model quota first before using AI credits.": "开启后，当您的免费配额耗尽时，Antigravity 将使用您的 AI 点数来满足请求。系统会优先扣除免费模型配额，配额不足时再使用点数。",
    "Model Quota": "模型配额",
    "View your available model quota and AI credits. Model quota refreshes periodically based on your plan. Enable AI Credit Overages to continue using models when your quota is exhausted.": "查看您的可用模型配额与 AI 账户额度。模型配额会根据您的订阅计划定期刷新。额度耗尽后，可开启 AI 额度超限使用以继续体验。",
    "Shortcuts": "快捷键",
    "Keyboard shortcuts for quick navigation and control.": "用于快速导航和控制的键盘快捷键。",
    "Recommended": "推荐",
    "Open Conversation Picker": "打开对话选择器",
    "Open File Search": "打开文件搜索",
    "Focus Input": "聚焦输入框",
    "New Conversation": "新建对话",
    "Navigation": "导航",
    "Go Back": "后退",
    "Go Forward": "前进",
    "File Picker": "文件选择器",
    "Scheduled Tasks": "计划任务",
    "Select Previous Conversation": "选择上一个对话",
    "Select Next Conversation": "选择下一个对话",
    "Open Settings": "打开设置",
    "Conversation": "对话",
    "Conversation History": "对话历史记录",
    "Conversation history": "历史对话",
    "Toggle Model Selector": "切换模型选择器",
    "Toggle Voice Recording": "切换录音",
    "Find in Pane": "在面板中查找",
    "Layout Controls": "布局控制",
    "Toggle Sidebar": "切换侧边栏",
    "Toggle Auxiliary Pane": "切换辅助面板",
    "Zoom In": "放大",
    "Zoom Out": "缩小",
    "Give Feedback": "提供反馈",
    "Give feedback": "提供反馈",
    "give feedback": "提供反馈",
    "Send Feedback": "发送反馈",
    "Share Feedback": "分享反馈",
    "Provide Feedback": "提供反馈",
    "Provide feedback": "提供反馈",
    "Feedback Type": "反馈类型",
    "Bug Report": "错误报告",
    "Feature Request": "功能请求",
    "Auth and Billing": "身份验证和结算",
    "General Feedback": "一般反馈",
    "Please describe the feature you'd like to see. The more detailed the requirements, the easier it will be for our team to incorporate your ideas. Some helpful information includes:": "请描述您希望看到的功能。需求越详细，我们的团队就越容易采纳您的想法。有用的信息包括：",
    "What is missing in your workflow": "您的工作流中缺少哪些内容",
    "What you would like to see to address this gap in your workflow": "您希望看到什么功能来弥补工作流中的这一不足",
    "How this feature would help you and other users": "此功能将如何为您和其他用户提供帮助",
    "Describe the feature you would like to see...": "请描述您希望看到的功能…",
    "Attach a screenshot (optional)": "附加屏幕截图（可选）",
    "Attach Antigravity server logs": "附加 Antigravity 服务器日志",
    "Send feedback as": "发送反馈身份",
    "We recommend attaching logs. Attaching logs will help the Antigravity team act on and prioritize your feedback.": "建议您附加日志。附加日志有助于 Antigravity 团队跟进并优先处理您的反馈。",
    "Checking for Updates...": "正在检查更新...",
    "Restart to Update": "重启以应用更新",
    "Check for Updates": "检查更新",
    "Update available": "发现新版本",
    "Downloading...": "正在下载…",
    "Update downloaded": "更新已下载完成",
    "Error checking for updates": "检查更新失败",
    "Window": "窗口",
    "Install IDE": "安装 IDE",
    "App": "应用",
    "Inherits from": "继承自",
    "Rules": "规则",
    "Skills": "Skill",
    "Plugin": "插件",
    "Plugins": "插件",
    "Customize": "自定义",
    "Setup": "设置",
    "Upgrade": "升级",
    "Sign Out": "退出账号",
    "By using this app, you agree to its": "使用本应用即表示您同意其",
    "Terms of Service": "服务条款",
    "Google Drive integration not available": "Google 云端硬盘集成不可用",
    "Select light, dark, or inherit system settings.": "选择浅色、深色，或继承系统设置。",
    "Configure editor-specific behaviors and shortcuts.": "配置编辑器专属行为与快捷键。",
    "Tab": "Tab 补全",
    "Configure tab completion, suggestions, and navigation behavior.": "配置 Tab 代码补全、输入建议与光标跳转行为。",
    "Marketplace": "插件市场",
    "Marketplace Item URL": "扩展市场项目 URL",
    "Marketplace Gallery URL": "扩展市场图库 URL",
    "Changes the base URL on each extension page. You must restart Antigravity to use the new marketplace after changing this value.": "更改每个扩展页面的基础 URL。更改此值后，必须重启 Antigravity 才能使用新的扩展市场。",
    "Changes the base URL for marketplace search results. You must restart Antigravity to use the new marketplace after changing this value.": "更改扩展市场搜索结果的基础 URL。更改此值后，必须重启 Antigravity 才能使用新的扩展市场。",
    "To modify editor settings, open Settings within the editor window.": "如需修改编辑器详细设置，请在编辑器窗口内打开设置。",
    "Editor": "编辑器",
    "Editor Settings": "编辑器设置",
    "Open Editor Settings": "打开编辑器设置",
    "Configure the browser subagent.": "配置浏览器子 Agent。",
    "It requires": "它需要",
    "Google Chrome to be installed.": "安装 Google Chrome。",
    "The browser subagent can be invoked by typing": "可以通过输入",
    "PDF Document": "PDF 文档",
    "MCP Resource": "MCP 资源",
    "Browser Page": "浏览器页面",
    "Browser Text": "浏览器文本",
    "Git Commit": "Git 提交",
    "Git Diff": "Git 差异",
    "Directory": "目录",
    "Conversation Width": "对话内容宽度",
    "Configure the maximum width of the conversation panel.": "配置对话面板的最大宽度。",
    "New Conversation in Project": "在项目中新建对话",
    "Show": "显示",
    "all": "全部",
    "breakdown": "明细",
    "breakdowns": "明细",
    "Configure a chat bot so you can use Jetski directly from Google Chat.": "配置一个聊天机器人，以便您可以直接在 Google Chat 中使用 Jetski。",
    "Jetski Chat": "Jetski 聊天",
    "Setup Jetski Chat": "设置 Jetski 聊天",
    "Bot Name": "机器人名称",
    "Avatar URL": "头像 URL",
    "Enter bot name (optional)": "输入机器人名称（可选）",
    "Enter avatar URL (optional)": "输入头像 URL（可选）",
    "Chat Space": "聊天空间",
    "Continue to help, visit": "如需继续获取帮助，请访问",
    "Please describe the issue in detail. The more actionable your feedback, the quicker our team can address your request. Some helpful information includes:": "请详细描述该问题。您的反馈越具有可操作性，我们的团队就能越快地处理您的请求。有用的信息包括：",
    "Steps to reproduce the issue": "重现该问题的步骤",
    "Expected behavior": "预期行为",
    "Actual behavior": "实际行为",
    "Any relevant information": "任何相关信息",
    "Any error messages": "任何错误消息",
    "Steps to Reproduce": "重现步骤",
    "Submit": "提交",
    "Describe the bug you encountered...": "请描述您遇到的错误…",
    "Please list the steps to reproduce the issue": "请列出重现该问题的步骤",
    "Manage your notification preferences.": "管理您的通知偏好设置。",
    "Manage application settings.": "管理应用设置。",
    "Refresh quota and credits data": "刷新配额和 AI 点数数据",
    "No conversations yet": "暂无对话",
    "Run a prompt on a schedule, like a morning summary of yesterday's changes. Runs show up here.": "定时运行提示词，例如每天早晨汇总昨天的更改。运行记录会显示在此处。",
    "No conversation yet": "暂无对话",
    "Add an MCP Server": "添加 MCP 服务器",
    "width": "宽度",
    "priority": "优先级",
    "quota": "配额",
    "credits": "额度",
    "preference": "偏好",
    "preferences": "偏好",
    "application": "应用",
    "subagent": "子 Agent",
    "notification": "通知",
    "notifications": "通知",
    "bot": "机器人",
    "space": "空间",
    "visit": "访问",
    "editor": "编辑器",
    "marketplace": "扩展市场",
    "avatar": "头像",
    "name": "名称",
    "messages": "消息",
    "message": "消息",
    "Weekly Limit": "每周限额",
    "Hourly Limit": "每小时限额",
    "Daily Limit": "每日限额",
    "Monthly Limit": "每月限额",
    "limit": "限额",
    "limits": "限额",
    "weekly": "每周",
    "hourly": "每小时",
    "customization": "自定义",
    "budget": "额度",
    "available": "可用",
    "to be installed": "需要安装",
    "or join the": "或加入",
    "Ran command": "已执行命令",
    "Ran commands": "已运行命令",
    "Running command": "正在运行命令",
    "Running commands": "正在运行命令",
    "Run command": "运行命令",
    "Running commands, editing files": "正在运行命令、编辑文件",
    "Running commands, editing artifact": "正在运行命令、编辑工件",
    "Running commands, editing artifacts": "正在运行命令、编辑工件",
    "Checking command status": "正在检查命令状态",
    "Checked command status": "已检查命令状态",
    "Analyzing Task Log": "正在分析任务日志",
    "Analyzed Task Log": "已分析任务日志",
    "Analyzing content": "正在分析内容",
    "Analyzed content": "已分析内容",
    "Unknown file edit": "未知文件编辑",
    "termination request": "终止请求",
    "User cancelled agent execution": "用户已取消 Agent 执行",
    "Agent execution failed": "Agent 执行失败",
    "The agent has encountered an internal error.": "智能体遇到内部错误。",
    "Used MCP tool": "已使用 MCP 工具",
    "Used tool": "已使用工具",
    "Generated image": "已生成图像",
    "Browser task": "浏览器任务",
    "Opened browser": "已打开浏览器",
    "Read URL": "读取 URL",
    "Searched web": "网页搜索",
    "Invoked subagent": "调用子 Agent",
    "Searched for files": "搜索文件",
    "Searched files": "已搜索文件",
    "Code search": "代码搜索",
    "Internal search": "内部搜索",
    "Select Environment": "选择环境",
    "Local": "本地",
    "Toggle Environment Selector": "切换环境选择器",
    "Toggle Project Selector": "切换项目选择器",
    "Select Billing Model": "选择结算模式",
    "Select Default Branch": "选择默认分支",
    "Select All": "全选",
    "Select Agent": "选择 Agent",
    "Select Project": "选择项目",
    "Select Resource(s)": "选择资源",
    "Select Theme": "选择主题",
    "Select Workspace": "选择工作区",
    "Select Worktree": "选择工作树",
    "Select Folder(s)": "选择文件夹",
    "Select category to search...": "选择要搜索的类别…",
    "Select a model in the model selector": "在模型选择器中选择模型",
    "Select a model to send message": "请选择模型以发送消息",
    "Select workspace to send message": "请选择工作区以发送消息",
    "Select your license": "选择许可证",
    "Select an option": "选择选项",
    "Choose Region": "选择区域",
    "Choose a License": "选择许可证",
    "Open Agent on Reload": "重载窗口时打开 Agent 面板",
    "Open the agent panel on window reload": "重新加载窗口时打开 Agent 面板",
    "Open Browser Setup": "打开浏览器设置",
    "Open Command Palette": "打开命令面板",
    "Open Commit Graph": "打开提交图谱",
    "Open Conversation History": "打开对话历史",
    "Open File": "打开文件",
    "Open Keyboard Shortcuts": "打开键盘快捷键",
    "Open Preferences": "打开偏好设置",
    "Open Preview": "打开预览",
    "Open Project Picker": "打开项目选择器",
    "Open Search": "打开搜索",
    "Open Tabs": "打开标签页列表",
    "Open Terminal": "打开终端",
    "Open Workspace Selector": "打开工作区选择器",
    "Open in Browser": "在浏览器中打开",
    "Open in Built-in Browser": "在内置浏览器中打开",
    "Open in External Browser": "在外部浏览器中打开",
    "Open in New Tab": "在新标签页中打开",
    "Open in New Window": "在新窗口中打开",
    "Open in Preview": "在预览中打开",
    "Open in Preview Tab": "在预览标签页中打开",
    "Open in Side Pane": "在侧边栏中打开",
    "Open in Notebook View": "在 Notebook 视图中打开",
    "Open in Critique": "在 Critique 中打开",
    "Open link": "打开链接",
    "Open plugin page": "打开插件页面",
    "Open project settings": "打开项目设置",
    "Open settings menu": "打开设置菜单",
    "Open skill page": "打开 skill 页面",
    "Open the change": "打开更改",
    "Open the page in system browser": "在系统浏览器中打开此页面",
    "Open search in external browser": "在外部浏览器中打开搜索结果",
    "Open System Browser": "打开系统浏览器",
    "Open System Preferences": "打开系统偏好设置",
    "Open Launchpad": "打开 Launchpad",
    "Open Hub": "打开 Hub",
    "View Debug": "查看调试信息",
    "View Diff": "查看差异",
    "View File": "查看文件",
    "View Logs": "查看日志",
    "View Page": "查看网页",
    "View comments": "查看评论",
    "View network request": "查看网络请求",
    "View network requests": "查看网络请求",
    "View or edit comment": "查看或编辑评论",
    "View archived in the sidebar": "在侧边栏中查看已归档",
    "Toggle Editor": "切换编辑器",
    "Toggle File Viewer": "切换文件查看器",
    "Toggle Overview Panel": "切换概览面板",
    "Toggle Status Bar": "切换状态栏",
    "Toggle Thumbnails": "切换缩略图",
    "Toggle Sidebar, conversations need attention": "切换侧边栏（有对话需要关注）",
    "Show All": "显示全部",
    "Show or Hide Plugins": "显示或隐藏插件",
    "Show suggestions when typing in the editor": "在编辑器中输入时显示代码建议",
    "Show temporary and forked workspaces": "显示临时及 Fork 工作区",
    "Show token": "显示令牌",
    "Hide token": "隐藏令牌",
    "Hide Thumbnail Sidebar": "隐藏缩略图边栏",
    "Show Thumbnail Sidebar": "显示缩略图边栏",
    "Show all resources": "显示所有资源",
    "Show fewer resources": "显示较少资源",
    "Show more results on Agent Market": "在 Agent 市场显示更多结果",
    "Show settings anyway": "仍然显示设置",
    "Close Sidebar": "关闭边栏",
    "Close panel": "关闭面板",
    "Close skills panel": "关闭 Skill 面板",
    "Close Logs Modal": "关闭日志弹窗",
    "Close Other Tabs": "关闭其他标签页",
    "Close Settings": "关闭设置",
    "Close Tab": "关闭标签页",
    "Close Tabs to the Right": "关闭右侧标签页",
    "Close Terminal Tab": "关闭终端标签页",
    "Pin Tab": "固定标签页",
    "Unpin Tab": "取消固定标签页",
    "Tab to Jump": "Tab 预测跳转",
    "Tab to Import": "Tab 自动导入依赖",
    "Next Page": "下一页",
    "Previous Page": "上一页",
    "Next match": "下一个匹配项",
    "Previous match": "上一个匹配项",
    "Next question": "下一个问题",
    "Previous question": "上一个问题",
    "Next side question": "下一个侧边提问",
    "Previous side question": "上一个侧边提问",
    "Next Aux Pane Tab": "下一个辅助面板标签页",
    "Previous Aux Pane Tab": "上一个辅助面板标签页",
    "Next toast": "下一个通知",
    "Previous toast": "上一个通知",
    "Collapse Diffs": "收起差异",
    "Expand Diffs": "展开差异",
    "Collapse queued messages": "收起排队消息",
    "Expand queued messages": "展开排队消息",
    "Collapse subagents": "折叠子 Agent",
    "Expand subagents": "展开子 Agent",
    "Collapse idle": "折叠空闲项",
    "Collapse string": "折叠字符串",
    "Expand long string": "展开长字符串",
    "Collapse toast": "折叠通知",
    "Add All": "全部添加",
    "Add Custom Model": "添加自定义模型",
    "Add Model": "添加模型",
    "Add Workspace": "添加工作区",
    "Add Terminal": "添加终端",
    "Add Folder": "添加文件夹",
    "Add Resource": "添加资源",
    "Add Handler": "添加处理程序",
    "Add Hook Card": "添加 Hook 卡片",
    "Add to Chat": "添加到对话",
    "Add to allowlist": "添加到白名单",
    "Create New": "创建新项目",
    "Create a Project": "创建项目",
    "Create project from scratch": "从头创建项目",
    "Create a Plugin with the Agent": "使用智能体创建插件",
    "Create with Prompt": "使用提示词创建",
    "Remove All": "全部移除",
    "Remove audio": "移除音频",
    "Remove policy": "移除策略",
    "Remove resource": "移除资源",
    "Delete Task": "删除任务",
    "Delete Terminal": "删除终端",
    "Delete agent": "删除智能体",
    "Delete plugin": "删除插件",
    "Delete Handler": "删除处理程序",
    "Delete Hook": "删除 Hook",
    "Delete comment": "删除评论",
    "Delete Data Directory": "删除数据目录",
    "Delete Permanently": "永久删除",
    "Delete organization policy": "删除组织策略",
    "Delete repository policy": "删除代码库策略",
    "Rename Conversation": "重命名对话",
    "Edit Conversation Title": "编辑对话标题",
    "Restore Conversation": "还原对话",
    "Archive This Conversation": "归档此对话",
    "Conversation Archived": "对话已归档",
    "Project archived": "项目已归档",
    "Workspace archived": "工作区已归档",
    "Conversation unavailable": "对话不可用",
    "Conversation turns": "对话轮次",
    "Conversation navigator off": "对话导航器已关闭",
    "Conversation copied as Markdown to clipboard": "已将对话以 Markdown 格式复制到剪贴板",
    "Move Down": "下移",
    "Move Up": "上移",
    "Move to New Group": "移动到新分组",
    "Group Actions": "分组操作",
    "Sort By": "排序方式",
    "Sort By Input Model": "按输入模型排序",
    "Sort Projects": "排序项目",
    "Sort Workspaces": "排序工作区",
    "Sort and filter conversations": "排序和筛选对话",
    "Review pending conversations": "审查待处理的对话",
    "Copy Message": "复制消息",
    "Copy as Markdown": "复制为 Markdown",
    "Copy output": "复制输出",
    "Copy response": "复制回复",
    "Copy value": "复制值",
    "Copy email address": "复制邮箱地址",
    "Copy sign-in link": "复制登录链接",
    "Link copied to clipboard.": "链接已复制到剪贴板。",
    "Paste code": "粘贴授权码",
    "Paste code here": "在此粘贴代码",
    "Paste key": "粘贴密钥",
    "Paste auth code": "粘贴授权码",
    "Replace with": "替换为",
    "Search files...": "搜索文件…",
    "Search across files...": "跨文件搜索...",
    "Search for commands...": "搜索命令…",
    "Search for conversations...": "搜索对话…",
    "Search for files in the project...": "搜索项目中的文件…",
    "Search for content to open": "搜索要打开的内容",
    "Search complete": "搜索完成",
    "Search failed": "搜索失败",
    "Search results": "搜索结果",
    "Find in Conversation": "在对话中查找",
    "Clear Search": "清除搜索",
    "Clear filter": "清除筛选",
    "Clear all": "全部清除",
    "Filter resources...": "筛选资源…",
    "Loading apps...": "正在加载应用…",
    "Loading available plugins...": "正在加载可用插件…",
    "Loading custom agents...": "正在加载自定义 Agent...",
    "Loading customizations...": "正在加载自定义...",
    "Loading events...": "正在加载事件…",
    "Loading hooks...": "正在加载 Hook…",
    "Loading installed plugins...": "正在加载已安装的插件…",
    "Loading instances...": "正在加载实例…",
    "Loading licenses...": "正在加载许可证…",
    "Loading models...": "正在加载模型…",
    "Loading page": "正在加载页面",
    "Loading resources...": "正在加载资源…",
    "Loading skills...": "正在加载 Skill...",
    "Loading subagent...": "正在加载子智能体…",
    "Loading token usage...": "正在加载 token 使用情况…",
    "Loading trajectory...": "正在加载轨迹…",
    "Loading workspace customizations...": "正在加载工作区自定义...",
    "Loading worktrees...": "正在加载工作树…",
    "Loading Notebook View...": "正在加载 Notebook 视图…",
    "Agent Auto-Fix Lints": "Agent 自动修复 Lint 错误",
    "Agent Edits": "智能体编辑",
    "Agent Team": "Agent 团队",
    "Agent options": "智能体选项",
    "Agent Hooks Configuration": "智能体 Hook 配置",
    "Agent Security Settings": "Agent 安全设置",
    "Agent security mode": "Agent 安全模式",
    "Agent stopped": "Agent 已停止",
    "Agent encountered an internal error.": "智能体遇到内部错误。",
    "Agent terminated due to error": "智能体因出错而终止",
    "You can prompt the model to try again or start a new conversation if the error persists.": "您可以向模型发送提示词重试；如果错误仍然存在，也可以发起新对话。",
    "This error is likely temporary. You can prompt the model to try again after some time.": "此错误可能是暂时的。您可以过一段时间再向模型发送提示词重试。",
    "See our": "查看我们的",
    "troubleshooting guide": "排查指南",
    "for more help": "以获取更多帮助",
    "Agent data is not available": "Agent 数据不可用",
    "Accept Step": "接受步骤",
    "Reject Step": "拒绝步骤",
    "Cancel Step": "取消步骤",
    "Cancel All Tasks": "取消全部任务",
    "Cancel Generation": "取消生成",
    "Cancel recording": "取消录制",
    "Cancel Sending Message": "取消发送消息",
    "Stop All Subagents": "停止所有子 Agent",
    "Stop Subagent": "停止子 Agent",
    "Stop Task": "停止任务",
    "Stop Voice Recording": "停止录音",
    "Stop recording": "停止录音",
    "Task Log": "任务日志",
    "Task Logs": "任务日志",
    "Task not found": "未找到任务",
    "Continue Response": "继续生成回复",
    "Explain and Fix": "解释并修复",
    "Debug and fix": "调试并修复",
    "Help me understand the current context.": "帮我理解当前上下文。",
    "Run Now": "立即运行",
    "Send Now": "立即发送",
    "Stop Recording and Send": "停止录音并发送",
    "Mute mic": "将麦克风静音",
    "Unmute mic": "取消麦克风静音",
    "Project Settings": "项目设置",
    "Project Folders": "项目文件夹",
    "Project Agent": "项目智能体",
    "Project not found": "未找到项目",
    "Project already exists": "项目已存在",
    "Project management is not available": "项目管理不可用",
    "Workspace Settings": "工作区设置",
    "Workspace Creation": "工作区创建",
    "Workspace File Access": "工作区文件访问",
    "Workspace Web Access": "工作区网络访问",
    "Workspace Command Access": "工作区命令访问",
    "Workspace File Explorer": "工作区文件资源管理器",
    "Workspace name cannot be empty": "工作区名称不能为空",
    "Workspace setup warning": "工作区设置警告",
    "Workspace mismatch actions": "工作区不匹配操作",
    "Workspace folder suggestions": "工作区文件夹建议",
    "Fork in Current Workspace": "在当前工作区中 Fork",
    "Fork in New Workspace": "在新工作区中 Fork",
    "Fork in Shared Workspace": "在共享工作区中 Fork",
    "Fork conversation in this folder": "在此文件夹中 Fork 对话",
    "Fork warning": "Fork 警告",
    "Allow List Terminal Commands": "终端命令白名单",
    "Deny List Terminal Commands": "终端命令黑名单",
    "Advanced Command Access": "高级命令访问",
    "Advanced File Access": "高级文件访问",
    "Advanced Web Access": "高级网络访问",
    "Agent Non-Workspace File Access": "允许访问工作区外文件",
    "Run terminal commands with sandbox restrictions.": "在沙箱限制环境中运行终端命令。",
    "Terminal commands the agent can execute.": "Agent 可执行的终端命令。",
    "Review permissions": "检查权限",
    "Confirm Browser Interaction": "确认浏览器交互",
    "Manage Permissions": "管理权限",
    "Manage Hooks": "管理 Hook",
    "Manage Skills": "管理 Skill",
    "Configure Branches": "配置分支",
    "Configure Worktree Branches": "配置工作树分支",
    "Configure GitHub access policies.": "配置 GitHub 访问策略。",
    "Review Policy": "审查策略",
    "Enable Notifications": "启用通知",
    "Enable Chat": "启用对话",
    "Enable Shell Integration": "启用 Shell 集成",
    "Enable Text Selection": "启用文本选择",
    "Disable Text Selection": "停用文本选择",
    "Font Size": "字号",
    "Zoom Level": "缩放级别",
    "Tab Speed": "Tab 补全速度",
    "Debug Mode": "调试模式",
    "General Compactor": "常规压缩器",
    "General Punctuation": "常规标点",
    "General work": "常规工作",
    "Settings Unavailable": "设置不可用",
    "Reset Onboarding": "重置引导流程",
    "Reset to preset": "重置为预设",
    "Switch to Dark Mode": "切换到深色模式",
    "Switch to Light Mode": "切换到浅色模式",
    "Switch Roles": "切换角色",
    "Set the speed of tab suggestions": "设置 Tab 补全建议的生成速度",
    "Set Project Name": "设置项目名称",
    "Editor background color.": "编辑器背景色。",
    "Editor default foreground color.": "编辑器默认前景色。",
    "Input box background.": "输入框背景色。",
    "Input box border.": "输入框边框色。",
    "Input box foreground.": "输入框前景色。",
    "Input box foreground color for placeholder text.": "输入框占位文本前景色。",
    "Output view background color.": "输出视图背景色。",
    "Output view sticky scroll background color.": "输出视图粘性滚动背景色。",
    "Font size used for a label.": "标签使用的字号。",
    "Layout Hierarchy": "布局层级",
    "Layout Partition": "布局分区",
    "Layout Partitioning": "布局分区",
    "Debug view layout": "调试视图布局",
    "Apply layout results": "应用布局结果",
    "Find roots": "查找根目录",
    "Branch Changes": "分支更改",
    "Stage change": "暂存更改",
    "Stage and commit all changes": "暂存并提交所有更改",
    "Discard unstaged changes": "放弃未暂存的更改",
    "Revert file changes": "还原文件更改",
    "Commit message cannot be empty": "提交消息不能为空",
    "Commit staged changes": "提交已暂存的更改",
    "Commit succeeded": "提交成功",
    "Push succeeded": "推送成功",
    "Pull requests": "PR",
    "Pull request creation": "创建 Pull Request",
    "Open a pull request": "打开 Pull Request",
    "Open a merge request": "打开合并请求",
    "Merge Conflict": "合并冲突",
    "Undo to Here": "撤销到此处",
    "Run in a new worktree": "在新的工作树中运行",
    "Run in a new git worktree": "在新的 Git 工作树中运行",
    "Run in your current workspace": "在当前工作区中运行",
    "Download File": "下载文件",
    "Download image": "下载图片",
    "Download video": "下载视频",
    "Download Diagnostics": "下载诊断信息",
    "Upload Files": "上传文件",
    "Upload to Agent": "上传给智能体",
    "Upload to Google Drive": "上传到 Google Drive",
    "Upload Debug Bundle": "上传调试包",
    "Upload debug bundle": "上传调试诊断包",
    "Read Files": "读取文件",
    "Read URLs": "读取 URL",
    "Read page": "已读取网页",
    "Read Browser Page in Browser": "已在浏览器中读取网页",
    "Export Artifact": "导出产物",
    "Export artifact": "导出产物",
    "Install Update": "安装更新",
    "Update Anyway": "仍然更新",
    "Reload app": "重新加载应用",
    "Reload this window.": "重新加载此窗口。",
    "Restart Main Language Server": "重启主语言服务器",
    "Confirm Window Reload": "确认重新加载窗口",
    "Confirm Undo": "确认撤销",
    "Confirm Selection": "确认选择",
    "Back to": "返回到",
    "Back to home": "返回首页",
    "Generate Share Link": "生成分享链接",
    "Generate personalized rules": "生成个性化规则",
    "Mention Page": "提及页面",
    "Command Center": "命令中心",
    "Command Setup Script": "命令前置初始化脚本",
    "Agent Market Search Results": "Agent 市场搜索结果",
    "Connect your account to browse": "连接您的账号以浏览内容",
    "Continue with Google": "使用 Google 账号继续",
    "Continue with Google Cloud": "使用 Google Cloud 账号继续",
    "Continue with different account": "使用其他账号继续",
    "Sign in again": "重新登录",
    "Sign in with a different account": "登录其他账号",
    "Log back in": "重新登录",
    "Log in to use the agent": "请登录以使用智能体",
    "Refresh Skills": "刷新 Skill",
    "Refresh skills": "刷新 Skill 列表",
    "Refresh custom agents": "刷新自定义 Agent",
    "Refresh customizations": "刷新自定义项",
    "Refresh skills paths": "刷新 Skill 路径",
    "Write a comment...": "写评论...",
    "Write and edit docs": "撰写和编辑文档",
    "Save Comment": "保存评论",
    "Edit Comment": "编辑评论",
    "Submit comment": "提交评论",
    "Submit Appeal": "提交申诉",
    "Pick at most 2 reasons": "最多选择 2 个原因",
    "Input required": "需要输入",
    "Model quota reached": "已达到模型配额上限",
    "Model selector loading": "正在加载模型选择器",
    "Model Label": "模型标签",
    "Add not supported on this list": "此列表不支持添加",
    "Remove not supported on this list": "此列表不支持移除",
    "Set not supported on this list": "此列表不支持设置",
    "write access to this path": "对此路径的写入权限",
    "read access to this path": "对此路径的读取权限",
    "terminal auto execution policy value": "终端自动执行策略值",
    "lint error": "Lint 错误",
    "Models within this group": "本组内的模型",
    "Windows Subsystem for Linux": "适用于 Linux 的 Windows 子系统",
    "Run the app against a Linux environment. Connecting relaunches the app into the selected WSL distro.": "在 Linux 环境中运行应用。连接后将重启应用并进入所选的 WSL 发行版。",
    "Choose a Passkey": "选择 Passkey",
    "Choose a passkey": "选择通行密钥",
    "Select a passkey account to continue": "选择通行密钥账号以继续",
    "Passkey": "通行密钥",
    "Passkeys": "通行密钥",
    "Passkey QR code": "通行密钥二维码",
    "Scan with your phone": "使用手机扫码",
    "Use a phone or tablet": "使用手机或平板电脑",
    "Security State": "安全状态",
    "Secure Connection": "安全连接",
    "Insecure Connection": "不安全连接",
    "Connection is secure": "连接是安全的",
    "Connection is not secure": "连接不安全",
    "Certificate valid": "证书有效",
    "Certificate invalid": "证书无效",
    "Script Jail": "脚本安全沙箱",
    "Script execution failed": "脚本执行失败",
    "Script aborted by host": "脚本已被宿主中止",
    "Webview Browser": "内置浏览器",
    "Open in Default Browser": "在默认浏览器中打开",
    "Open Link in New Tab": "在新标签页中打开链接",
    "New Tab": "新建标签页",
    "Reload Tab": "重新加载标签页",
    "Duplicate Tab": "复制标签页",
    "Mute Tab": "将标签页静音",
    "Unmute Tab": "取消标签页静音",
    "Back": "返回",
    "Forward": "前进",
    "Copy URL": "复制链接",
    "Copy link address": "复制链接地址",
    "View Page Source": "查看网页源代码",
    "Inspect Element": "检查元素",
    "Zoom 100%": "缩放 100%",
    "Sidebar": "边栏",
    "Display Options": "显示选项",
    "Message input": "消息输入框",
    "Record voice memo": "录制语音备忘录",
    "Typeahead menu": "预输入菜单",
    "voice memo": "语音备忘",
    "memo": "备忘",
    "typeahead": "预输入",
    "current": "当前",
    "Choose a model": "选择模型",
    "Select model": "选择模型",
    "current model": "当前模型",
    "Group By": "分组方式",
    "Last Updated": "最近更新",
    "Alphabetical (A-Z)": "字母顺序 (A-Z)",
    "Date Added": "添加日期",
    "Subtitles": "副标题",
    "No Subtitle": "无副标题",
    "Filter": "筛选",
    "Scheduled": "已计划",
    "Environment": "环境",
    "Repo": "代码库",
    "Repos": "代码仓库",
    "None": "无",
    "Fast": "快速",
    "Sort Conversations": "排序对话",
    "Last Prompt": "最近提示词",
    "Last prompt": "最新提示词",
    "Archived Only": "仅限已归档",
    "Active Only": "仅活跃",
    "Pinned Only": "仅置顶",
    "Unarchived Only": "仅未归档",
    "Last 24 hours": "最近 24 小时",
    "Display": "显示",
    "Project": "项目",
    "project": "项目",
    "projects": "项目",
    "conversation": "对话",
    "workspace": "工作区",
    "Minimize": "最小化",
    "Maximize": "最大化",
    "You have used some of your weekly limit": "您已使用部分每周限额",
    "You have used some of your 5-hour limit": "您已使用部分 5 小时限额",
    "You have used some of your Five Hour Limit": "您已使用部分 5 小时限额",
    "You have used some of your five-hour limit": "您已使用部分 5 小时限额",
    "it will fully refresh in": "它将在以下时间后完全刷新：",
    "hours": "小时",
    "minutes": "分钟",
    "days": "天",
    "Folders": "文件夹",
    "folders": "文件夹",
    "including": "包括",
    "Allow/deny agent read access to specific files or directories.": "允许/拒绝智能体读取特定文件或目录。",
    "Allow/deny agent write access to specific files or directories.": "允许/拒绝智能体写入特定文件或目录。",
    "Allow/deny": "允许/拒绝",
    "read access": "读取权限",
    "write access": "写入权限",
    "specific files or directories": "特定文件或目录",
    "The browser subagent can be invoked by typing /browser in the conversation input box.": "在对话输入框中输入 /browser 即可调用浏览器子 Agent。",
    "Missing": "缺失",
    "Missing folder": "缺失文件夹",
    "does not exist": "不存在",
    "not found": "未找到",
    "No longer available": "不再可用",
    "Path": "路径",
    "Planning Mode": "规划模式",
    "Planning Mode is ON": "规划模式已开启",
    "Planning Mode is OFF": "规划模式已关闭",
    "Implementation Plan": "实施计划",
    "implementation_plan.md": "实施计划.md",
    "Walkthrough": "变更回顾",
    "walkthrough": "变更回顾",
    "walkthrough.md": "变更回顾.md",
    "User Review Required": "需用户审批",
    "Open Questions": "待确认问题",
    "Proposed Changes": "拟定变更",
    "Verification Plan": "验证计划",
    "Automated Tests": "自动化测试",
    "Manual Verification": "手动验证",
    "Proceed": "继续",
    "Plan Execution": "计划执行",
    "Approve Plan": "批准计划",
    "Reject Plan": "拒绝计划",
    "Plan approved": "计划已批准",
    "Plan rejected": "计划已拒绝",
    "Creating plan...": "正在生成计划...",
    "Updating plan...": "正在更新计划...",
    "Reviewing plan...": "正在审核计划...",
    "Implementation plan created": "实施计划已创建",
    "Implementation plan updated": "实施计划已更新",
    "Exit Planning Mode": "退出规划模式",
    "Enter Planning Mode": "进入规划模式",
    "Plan Mode": "规划模式",
    "Plan": "方案",
    "Goal Description": "目标描述",
    "Component Name": "组件名称",
    "Default model": "默认模型",
    "Inherit model": "继承模型",
    "Select a model": "选择模型",
    "Model tier": "模型级别",
    "Remaining tokens": "剩余 Token",
    "Remaining": "剩余",
    "remaining": "剩余",
    "Weekly limit remaining": "每周限额剩余",
    "Weekly limit Remaining": "每周限额剩余",
    "Weekly Limit Remaining": "本周剩余额度",
    "5-hour limit remaining": "5 小时限额剩余",
    "5-hour limit Remaining": "5 小时限额剩余",
    "5-Hour Limit Remaining": "5 小时剩余额度",
    "Five Hour Limit Remaining": "5 小时剩余额度",
    "Five Hour Limit remaining": "5 小时限额剩余",
    "Five hour limit remaining": "5 小时限额剩余",
    "Five-Hour Limit Remaining": "5 小时限额剩余",
    "每周限额 Remaining": "每周限额剩余",
    "五小时限额 Remaining": "5 小时限额剩余",
    "weekly limit": "每周限额",
    "Claude and GPT models": "Claude 与 GPT 系列模型",
    "Gemini models": "Gemini 模型",
    "Gemini Models": "Gemini 系列模型",
    "Gemini 3.8 Flash using ADC in AGY Enterprise": "AGY 企业版通过 ADC 使用 Gemini 3.8 Flash",
    "Gemini 3.8 Flash using ADC": "通过 ADC 使用 Gemini 3.8 Flash",
    "Enterprise users can now select and use Gemini 3.8 Flash via ADC for agentic tasks.": "企业用户现可通过 ADC 为 Agent 任务选用 Gemini 3.8 Flash 推理模型。",
    "Application Default Credentials": "应用默认凭据 (ADC)",
    "Application Default Credentials (ADC)": "应用默认凭据 (ADC)",
    "Quoting, /boost, and improved Settings": "划词引用、/boost 与设置优化",
    "Rename": "重命名",
    "rename": "重命名",
    "Mark Unread": "标记为未读",
    "Mark as Unread": "标记为未读",
    "Mark Read": "标记为已读",
    "Mark as Read": "标记为已读",
    "Pin": "固定",
    "pin": "置顶",
    "Unpin": "取消固定",
    "unpin": "取消置顶",
    "Archive": "归档",
    "archive": "归档",
    "Unarchive": "取消归档",
    "unarchive": "取消归档",
    "Move to New Window": "移动到新窗口",
    "Duplicate Conversation": "创建对话副本",
    "Copy Conversation ID": "复制对话 ID",
    "Copy Terminal": "复制终端命令",
    "Copy terminal command": "复制终端命令",
    "Conversation name": "对话名称",
    "Conversation ID": "对话 ID",
    "Workspace Name": "工作区名称",
    "Worktree Name": "工作树名称",
    "Project Name": "项目名称",
    "Copy": "复制",
    "copy": "复制",
    "Copied": "已复制",
    "copied": "已复制",
    "Copied!": "已复制！",
    "Copy Content": "复制内容",
    "Copy Link": "复制链接",
    "Copy Path": "复制路径",
    "Copy Image": "复制图片",
    "Copy prompt": "复制提示词",
    "Copy Command": "复制命令",
    "Copy error": "复制错误",
    "Copy error to clipboard": "复制错误到剪贴板",
    "Copy config file path": "复制配置文件路径",
    "Copy full URL to clipboard": "将完整 URL 复制到剪贴板",
    "Copy to clipboard": "复制到剪贴板",
    "Copy File Path": "复制文件路径",
    "Copy File Name": "复制文件名",
    "Copy workspace": "复制工作区",
    "Copy project": "复制项目",
    "Copy debug info": "复制调试信息",
    "Copy conversation markdown": "复制对话 Markdown",
    "Copy trajectory ID": "复制轨迹 ID",
    "Copy the trajectory ID": "复制轨迹 ID",
    "Trajectory ID": "轨迹 ID",
    "Attach the trajectory ID to the feedback form": "在反馈表单中附带当前对话轨迹 ID",
    "Open in Trajectory Dashboard": "在轨迹仪表盘中打开",
    "Trajectory Metadata": "轨迹元数据",
    "No trajectory metadata available": "暂无轨迹元数据",
    "Updated": "已更新",
    "updated": "已更新",
    "Action Required": "需要操作",
    "Unread": "未读",
    "unread": "未读",
    "Active": "活跃",
    "active": "活跃",
    "Idle": "空闲",
    "idle": "空闲",
    "Canceling": "正在取消",
    "canceling": "正在取消",
    "Side Question": "侧边提问",
    "Side Questions": "分支问题",
    "Side question answered": "侧边提问已回答",
    "View side question": "查看侧边提问",
    "View side questions": "查看侧边提问",
    "Minimize side question": "最小化侧边提问",
    "Minimize side questions": "最小化侧边提问",
    "Delete side question": "删除侧边提问",
    "Delete side questions": "删除侧边提问",
    "Cancel questionnaire": "取消问卷",
    "Cancel questionnaire and stop the agent": "取消问答并停止 Agent",
    "Amend": "修正",
    "amend": "追加提交",
    "Amending...": "正在修正…",
    "Amend staged changes into the current commit": "将已暂存的更改修正到当前提交中",
    "Stage and amend all changes into the current commit": "暂存所有更改并将其修正到当前提交中",
    "Amend succeeded": "修正成功",
    "Failed to Amend": "未能修正",
    "No changes to amend": "没有可修正的更改",
    "No commit to amend": "没有可修正的提交",
    "Resolve conflicts first": "请先解决冲突",
    "Best of N settings have moved": "Best of N 设置已迁移",
    "Best of N settings have moved to the Advanced section of General settings.": "Best of N 设置已移至通用设置中的“高级”区域。",
    "CitC settings have moved": "CitC 设置已迁移",
    "CitC settings have moved to the Advanced section of General settings.": "CitC 设置已移至通用设置中的“高级”区域。",
    "Labs settings have moved": "实验室设置已迁移",
    "Labs settings have moved to the Advanced section of General settings.": "实验室设置已移至通用设置中的“高级”区域。",
    "Change VCS in General settings, under Advanced": "在通用设置的“高级”区域中更改版本控制系统",
    "Skills and rules settings": "Skill 与规则设置",
    "Markdown Artifact Width": "Markdown 产物宽度",
    "Configure the default width of markdown artifacts.": "配置 Markdown 产物的默认宽度。",
    "Table Width": "表格宽度",
    "Configure the default width of tables.": "配置表格的默认显示宽度。",
    "Fit to content": "适应内容",
    "Fit to width": "适应宽度",
    "Administrator access (UAC)": "管理员权限 (UAC)",
    "Grant administrator access for": "授予管理员访问权限",
    "Grant one-time administrator access": "授予一次性管理员权限",
    "Requesting a one-time administrator (UAC) elevation": "正在请求一次性管理员 (UAC) 提权",
    "Yes, allow": "是，允许",
    "Create plugin": "创建插件",
    "Describe a plugin and the agent builds it": "描述插件功能，Agent 将自动构建",
    "Delete Skill": "删除 Skill",
    "Enable recommended skills": "启用推荐 Skill",
    "Disable recommended skills": "禁用推荐 Skill",
    "Customizations views": "自定义项视图",
    "Installed by you": "由您安装",
    "Bundled with the app": "随应用内置",
    "Listed in your config": "已在您的配置中列出",
    "Found in this workspace": "在此工作区中找到",
    "No custom agents yet.": "暂无自定义智能体。",
    "No customizations match your search.": "未找到匹配的自定义。",
    "No skills or rules match this filter.": "没有符合此筛选条件的 skill 或规则。",
    "No skills or rules yet.": "暂无 skill 或规则。",
    "Pre-installed": "预置",
    "Builtin": "内置",
    "Split": "分屏",
    "split": "分屏",
    "Split Right": "向右拆分",
    "Split Down": "向下拆分",
    "Replace With New": "替换为新建",
    "replace with new": "替换为新建",
    "Remove From Split": "从拆分视图中移除",
    "Split Terminal": "拆分终端",
    "Split Conversation Vertically": "垂直拆分对话",
    "Split Conversation Horizontally": "水平拆分对话",
    "Equalize Split Panes": "均分拆分面板",
    "Restore split view": "恢复分屏视图",
    "Close split view and go to forked conversation": "关闭分屏视图并转到 Fork 后的对话",
    "View Split Diff": "查看拆分差异",
    "Resize terminal panes": "调整终端面板大小",
    "Fork": "Fork",
    "fork": "fork",
    "Fork Conversation": "Fork 对话",
    "Create fork in current workspace": "在当前工作区创建 Fork",
    "Create fork in shared workspace": "在共享工作区创建 Fork",
    "Create fork in new workspace": "在新建工作区创建 Fork",
    "Failed to fork conversation": "未能 Fork 对话",
    "Forked from": "Fork 自",
    "Fork Environment Notice": "Fork 环境通知",
    "The server returned no conversation to fork into.": "服务器未返回可用于 Fork 的对话。",
    "Move to Group": "移至分组",
    "New Group": "新建分组",
    "Create Group": "创建分组",
    "Rename Group": "重命名分组",
    "Remove from Group": "从分组中移除",
    "No groups yet": "暂无分组",
    "Group name": "分组名称",
    "Enter group name": "输入分组名称",
    "A group with this name already exists.": "已存在同名分组。",
    "Group By Project": "按项目分组",
    "Group By Workspace": "按工作区分组",
    "Sidebar grouped by project": "侧边栏按项目分组",
    "Sidebar grouped by workspace": "侧边栏按工作区分组",
    "New chats will be grouped by workspace.": "新会话将按工作区进行分组。",
    "Maximize Pane": "最大化面板",
    "Restore Pane": "还原面板",
    "Auxiliary Pane": "辅助面板",
    "Open in Preview Pane": "在预览面板中打开",
    "No plugins available": "暂无可用插件",
    "Replace With 新建": "替换为新建",
    "移除 From Split": "从分屏中移除",
    "Split 终端": "拆分终端",
    "新建 Group": "新建分组",
    "创建 Group": "创建分组",
    "移动到 Group": "移动到分组",
    "重命名 Group": "重命名分组",
    "删除 Group": "删除分组",
    "从 Group 中移除": "从分组中移除",
    "向右 Split": "向右分屏",
    "向下 Split": "向下分屏",
    "Pin this conversation": "置顶此对话",
    "Unpin this conversation": "取消置顶此对话",
    "Rename this conversation": "重命名此对话",
    "Forked conversation": "Fork 对话",
    "Scratch Files": "暂存文件",
    "No scratch files": "暂无暂存文件",
    "Show Whitespace Changes": "显示空白更改",
    "Hide Whitespace Changes": "隐藏空白更改",
    "Search Conversations": "搜索对话",
    "Search Projects": "搜索项目",
    "Search Workspaces": "搜索工作区",
    "Scroll to Bottom": "滚动到底部",
    "Code block": "代码块",
    "Code snippet": "代码段",
    "Comment on Selection": "评论所选内容",
    "Configure MCP Server": "配置 MCP 服务器",
    "Conversation Log": "对话日志",
    "Copy error messages": "复制错误消息",
    "Failed to display native context menu:": "无法显示原生上下文菜单：",
    "Failed to load media": "未能加载媒体",
    "Failed to parse settings. Fix and restart.": "解析设置失败。请修复并重启。",
    "Loading media...": "正在加载媒体…",
    "More info": "更多信息",
    "No documents": "暂无文档",
    "No matching items": "未找到匹配项",
    "Reason for opting out": "停用原因",
    "Remote Control channel closed": "远程控制通道已关闭",
    "This cannot be undone.": "此操作无法撤销。",
    "Vetted (Preview)": "官方审核 (预览版)",
    "What counts as a document": "哪些内容属于文档",
    "Your changes were not saved. Please try again.": "更改未保存。请重试。",
    "License Required": "需要许可证",
    "Project Required": "需要关联项目",
    "Manage License": "管理许可证",
    "A Google Cloud project is required to use Antigravity.": "使用 Antigravity 需要 Google Cloud 项目。",
    "A license or project selection is required to use Antigravity.": "使用 Antigravity 需要选择许可证或项目。",
    "Teamwork": "团队协作",
    "teamwork": "团队协作",
    "Manage Subagents": "管理子 Agent",
    "Active Subagents": "活跃子 Agent",
    "Invoke subagent": "调用子 Agent",
    "Define subagent": "定义子 Agent",
    "Kill subagent": "终止子 Agent",
    "Kill all": "终止全部",
    "Waiting for input": "等待输入",
    "Waiting for dependents": "等待依赖任务",
    "Waiting for message": "等待消息",
    "Errored": "已出错",
    "Unspecified": "未指定",
    "Research Agent": "调研 Agent",
    "Codebase Researcher": "代码库调研员",
    "Conversation transcript": "对话记录",
    "Transcript logs": "转录日志",
    "Reactive Wakeup": "响应式唤醒",
    "No polling needed": "无需轮询",
    "Subagent conversation": "子 Agent 对话",
    "Parent agent": "父 Agent",
    "Child agent": "子 Agent",
    "Isolated branch": "隔离分支",
    "Shared repository": "共享仓库",
    "Workspace directory permissions": "工作区目录权限",
    "Add folder to workspace": "添加文件夹到工作区",
    "Remove from workspace": "从工作区移除",
    "MCP Servers": "MCP 服务器",
    "MCP Server": "MCP 服务器",
    "Active MCPs": "活跃 MCP 服务",
    "Connectors": "连接器",
    "Inspect parameters": "检查参数",
    "Tool execution": "工具执行",
    "Tool call": "工具调用",
    "Tool calls": "工具调用",
    "Tool summary": "工具摘要",
    "Tool action": "工具操作",
    "Built-in tools": "内置工具",
    "External tools": "外部工具",
    "Analyzing directory": "分析目录",
    "Analyzed directory": "分析目录",
    "Analyzed": "已分析",
    "analyzed": "已分析",
    "Analyzing": "正在分析",
    "analyzing": "正在分析",
    "Edited": "已编辑",
    "edited": "已编辑",
    "Editing": "正在编辑",
    "editing": "正在编辑",
    "Created": "已创建",
    "created": "已创建",
    "Creating": "正在创建",
    "creating": "正在创建",
    "deleted": "已删除",
    "Deleting": "正在删除",
    "deleting": "正在删除",
    "Reading": "正在读取",
    "reading": "正在读取",
    "Read": "已读取",
    "read": "已读取",
    "Viewing": "正在查看",
    "viewing": "正在查看",
    "Viewed": "已查看",
    "viewed": "已查看",
    "Listing": "正在列出",
    "listing": "正在列出",
    "Listed": "已列出",
    "listed": "已列出",
    "Searching": "正在搜索",
    "searching": "正在搜索",
    "Searched": "已搜索",
    "searched": "已搜索",
    "Explored": "已探索",
    "explored": "已探索",
    "Exploring": "正在探索",
    "exploring": "正在探索",
    "working": "工作中",
    "thinking": "思考中",
    "Done": "完成",
    "done": "已完成",
    "Bookmarked": "已添加书签：",
    "bookmarked": "已添加书签",
    "Bookmarking": "正在添加书签：",
    "bookmarking": "正在添加书签",
    "Removed bookmark": "已移除书签：",
    "Removing bookmark": "正在移除书签：",
    "Canceled bookmark of": "已取消添加书签：",
    "Canceled removal of bookmark": "已取消移除书签：",
    "Canceled edit to": "已取消编辑",
    "Canceled creation of": "已取消创建",
    "Canceled deletion of": "已取消删除",
    "Failed to edit": "未能编辑",
    "Failed to read": "未能读取",
    "Failed to create": "创建失败",
    "Failed to delete": "删除失败",
    "Failed to execute": "执行失败",
    "Ran": "已运行",
    "ran": "已执行",
    "Searching the web": "搜索网页",
    "Editing file": "正在编辑文件",
    "Viewing file": "查看文件",
    "Semantic searching": "正在语义搜索",
    "Sandboxed": "沙箱运行",
    "Unsandboxed": "沙箱外",
    "Allowed paths": "允许路径",
    "Denied paths": "拒绝路径",
    "Allowed commands": "允许命令",
    "Denied commands": "拒绝命令",
    "Allowed URLs": "允许的 URL",
    "Denied URLs": "拒绝的 URL",
    "Always allow": "总是允许",
    "Ask every time": "每次询问",
    "Deny by default": "默认拒绝",
    "Allowlist": "白名单",
    "Denylist": "黑名单",
    "Global permissions": "全局权限",
    "Project permissions": "项目权限",
    "One-shot timer": "单次定时器",
    "Recurring cron": "循环定时任务",
    "Cron expression": "Cron 表达式",
    "Duration in seconds": "持续秒数",
    "Max iterations": "最大执行次数",
    "Timer condition": "定时条件",
    "Early termination": "提前终止",
    "Any message": "任何消息",
    "Specific sender": "特定发送者",
    "Expired": "已过期",
    "Fired": "已触发",
    "fired": "已触发",
    "Timer has expired": "定时器已到期",
    "Timer expired": "定时器已到期",
    "Timer cancelled": "定时器已取消",
    "Timer was cancelled": "定时器已取消",
    "Timer active": "定时器运行中",
    "Timer scheduled": "定时器已调度",
    "Skill": "Skill",
    "Rule": "规则",
    "Sidecars": "Sidecars",
    "Hooks": "Hooks",
    "App Data Directory": "应用数据目录",
    "Artifact": "产物",
    "Artifact metadata": "工件元数据",
    "Loading Antigravity": "正在加载 Antigravity...",
    "Setting up...": "正在启动/设置中...",
    "Recent Workspaces": "最近工作区",
    "Clear Cache": "清除缓存",
    "Reset Settings": "重置设置",
    "Log Out": "退出登录",
    "Sign In": "登录",
    "Sign in with Google": "使用 Google 账号登录",
    "Signed in as": "当前登录身份为",
    "New version available": "有新版本可用",
    "Automatic 检查更新": "自动检查更新",
    "Automatic check for updates": "自动检查更新",
    "Automatic Updates": "自动更新",
    "Automatically prompt you to restart the app when a new update is available. When disabled, you can check for updates manually from the app menu.": "有新更新可用时，自动提示您重启应用。停用后，您可以从应用菜单手动检查更新。",
    "Automatically prompt you to restart the app when a new update is available. When disabled, you can check for updates manually from the app menu": "当有新版本可用时，自动提示您重启应用以完成更新。禁用后，您仍可通过应用菜单手动检查更新",
    "Automatically prompt you to restart the app when a new update is available": "当有新版本可用时，自动提示您重启应用以完成更新",
    "When disabled, you can check for updates manually from the app menu.": "禁用后，您可以在应用菜单中手动检查更新。",
    "When disabled, you can check for updates manually from the app menu": "禁用后，您仍可通过应用菜单手动检查更新",
    "Copy code": "复制代码",
    "Collapse": "折叠",
    "Expand": "展开",
    "Show more": "显示更多",
    "Show less": "收起",
    "Details": "详情",
    "run": "运行",
    "Exited with code": "退出代码",
    "Canceled": "已取消",
    "canceled": "已取消",
    "Cancelled": "已取消",
    "cancelled": "已取消",
    "Load older messages": "加载较早的消息",
    "Artifact not found": "未找到产物",
    "could not be opened": "无法打开",
    "Tool definitions": "工具定义",
    "Subagent definitions": "子 Agent 定义",
    "Command Palette": "命令面板",
    "Palette": "面板",
    "palette": "面板",
    "命令palette": "命令面板",
    "命令 Palette": "命令面板",
    "Save As": "另存为",
    "Save all": "全部保存",
    "Close Window": "关闭窗口",
    "Close Workspace": "关闭工作区",
    "Close Editor": "关闭编辑器",
    "Close Folder": "关闭文件夹",
    "Quit Antigravity": "退出 Antigravity",
    "Exit": "退出",
    "exit": "退出",
    "appearance": "外观",
    "Theme": "主题",
    "Theme mode": "主题模式",
    "Color theme": "颜色主题",
    "Custom theme": "自定义主题",
    "System": "系统",
    "Follow system": "跟随系统",
    "Inherit from system": "跟随系统设置",
    "Conversation width": "对话宽度",
    "conversation width": "对话区宽度",
    "Compact": "紧凑",
    "Comfortable": "适中",
    "Wide": "宽",
    "Full width": "全宽",
    "Keep computer awake": "保持电脑唤醒",
    "Keep computer awake while running tasks": "运行任务时防止电脑休眠",
    "Prevent the system from sleeping during long-running agent tasks.": "在 Agent 执行长时间任务期间防止系统进入休眠。",
    "Run in background": "后台运行",
    "Run in background when closed": "关闭窗口后在后台继续运行",
    "Run in background when all windows are closed": "关闭所有窗口后在后台继续运行",
    "Keep Antigravity running in the background when all windows are closed.": "关闭所有窗口后，保持 Antigravity 在系统后台运行。",
    "Auto-check for updates": "自动检查更新",
    "Auto check for updates": "自动检查更新",
    "Automatically check for updates": "自动检查软件更新",
    "Automatically check for and notify about application updates.": "自动检查并提示新版本应用程序更新。",
    "Notification preferences": "通知偏好",
    "Manage your notification preferences": "管理您的通知偏好",
    "Enable Notifications for Agent": "启用 Agent 系统通知",
    "Enable notifications for agent": "启用智能体通知",
    "Show system notifications when your action is needed or the agent finishes.": "在需要您处理或智能体完成任务时显示系统通知。",
    "Show system notifications when your action is needed or the agent finishes": "当需要您的操作或 Agent 完成任务时显示系统通知",
    "Enable system notifications": "启用系统通知",
    "Enable system notifications on task completion": "任务完成时发送系统通知",
    "Task completion notifications": "任务完成通知",
    "Receive desktop notifications when background tasks or agent turns finish.": "当后台任务或 Agent 回合完成时接收桌面通知。",
    "Play sound on task completion": "任务完成时播放提示音",
    "Sound effects": "声音效果",
    "Sound": "声音",
    "sound": "声音",
    "Sounds": "声音",
    "sounds": "声音",
    "Enable Sounds for Agent": "启用 Agent 提示音",
    "Play a sound when your action is needed or the agent finishes.": "在需要您处理或智能体完成任务时播放提示音。",
    "Play a sound when your action is needed or the agent finishes": "当需要您的操作或 Agent 完成任务时播放提示音",
    "Volume": "音量",
    "volume": "音量",
    "Set the volume of agent sounds": "设置 Agent 提示音的音量",
    "Agent sounds": "Agent 提示音",
    "Agent sound": "Agent 提示音",
    "No Project": "无项目",
    "Invalid tool call": "无效的工具调用",
    "Main Agent": "主智能体",
    "Main Agent (Default)": "主 Agent (默认)",
    "Default tools": "默认工具",
    "Default prompt sections": "默认提示词小节",
    "Default prompts": "默认提示词",
    "Switch off default tools": "关闭默认工具",
    "Switch off default prompts": "关闭默认提示词",
    "Switch off default prompt sections": "关闭默认提示词小节",
    "Add back tools": "重新添加工具",
    "Cannot display binary file": "无法显示二进制文件",
    "Binary file cannot be displayed": "无法显示二进制文件",
    "Unable to display binary file": "无法显示二进制文件",
    "Command canceled": "命令已取消",
    "Command cancelled": "命令已取消",
    "Canceled on restart": "重启时已取消",
    "Cancelled on restart": "重启时已取消",
    "Working outside of a project": "在项目外部工作",
    "Good response": "答得好",
    "Bad response": "答得不好",
    "More actions": "更多操作",
    "More options": "更多选项",
    "Pin conversation": "固定对话",
    "Unpin conversation": "取消固定对话",
    "Pinned Conversations": "已固定的对话",
    "Pinned Conversation": "置顶对话",
    "Pinned": "已固定",
    "pinned": "已置顶",
    "Unpinned": "未置顶",
    "unpinned": "未置顶",
    "Recent Conversations": "近期对话",
    "All Conversations": "全部对话",
    "Other Conversations": "其他对话",
    "Undo to this point": "撤销到此处",
    "At mention code block": "@提及代码块",
    "Add inline comment": "添加行内评论",
    "Fold code block": "折叠代码块",
    "User message": "用户消息",
    "Send message": "发送消息",
    "Agent execution terminated due to error": "Agent 执行因错误而终止",
    "Agent execution terminated": "Agent 执行已终止",
    "See all": "查看全部",
    "Media actions": "媒体操作",
    "Overview tab": "概览标签页",
    "Review tab": "评审标签页",
    "Terminal tab": "终端标签页",
    "Resolve Merge": "解决合并",
    "Add comment": "添加注释",
    "Open in Remote Control": "在远程控制中打开",
    "Continue your work from another device with Remote Control. Scan the QR code or open the link below.": "通过远程控制在另一台设备上继续工作。请扫描二维码或打开下方链接。",
    "Continue your work from another device with Remote Control. Scan the QR code or open the link below": "借助远程控制从另一台设备继续工作。请扫描下方二维码或打开下方链接",
    "Continue your work from another device with Remote Control": "借助远程控制从另一台设备继续工作",
    "Continue your work from another device": "从另一台设备继续工作",
    "Scan the QR code or open the link below": "扫描二维码或打开下方链接",
    "Scan the QR code": "扫描二维码",
    "open the link below": "打开下方链接",
    "Remote Control": "远程控制",
    "Scan the code to open this device in remote control, or copy link": "扫描二维码以在远程控制中打开此设备，或复制链接",
    "Scan the code to open this device in 远程控制, or copy link。": "扫描二维码以在远程控制中打开此设备，或复制链接。",
    "Scan the code to open this device in 远程控制, or copy link": "扫描二维码以在远程控制中打开此设备，或复制链接",
    "Scan the code to 打开 this device in 远程控制, or copy link。": "扫描二维码以在远程控制中打开此设备，或复制链接。",
    "Scan the code to 打开 this device in 远程控制, or copy link": "扫描二维码以在远程控制中打开此设备，或复制链接",
    "Scan the code to 打开 this 设备 in 远程 Control, or 复制链接": "扫描二维码以在远程控制中打开此设备，或复制链接。",
    "Scan the code to 打开 this 设备 in 远程 Control, or 复制链接。": "扫描二维码以在远程控制中打开此设备，或复制链接。",
    "Scan the code to 打开 this 设备 in 远程 控制, or 复制链接": "扫描二维码以在远程控制中打开此设备，或复制链接。",
    "Scan the code to 打开 this 设备 in 远程 控制, or 复制链接。": "扫描二维码以在远程控制中打开此设备，或复制链接。",
    "Scan the code to open this device in Remote Control, or": "扫描二维码以在远程控制中打开此设备，或",
    "Scan the code to 打开 this 设备 in 远程 控制, or": "扫描二维码以在远程控制中打开此设备，或",
    "Scan the code to 打开 this 设备 in 远程 Control, or": "扫描二维码以在远程控制中打开此设备，或",
    "Scan the code to 打开 this device in 远程控制, or": "扫描二维码以在远程控制中打开此设备，或",
    "Scan the code to": "扫描二维码以",
    "open this device in Remote Control": "在远程控制中打开此设备",
    "this device in Remote Control": "在远程控制中的此设备",
    "Control": "控件",
    "control": "控制",
    "Scan the code to open this device": "扫描二维码以打开此设备",
    "in remote control": "在远程控制中",
    "or copy link": "或复制链接",
    "Link copied": "已复制链接",
    "Link copied!": "链接已复制！",
    "Scan the code": "扫描二维码",
    "Scan code": "扫描二维码",
    "QR code": "二维码",
    "Connect device": "连接设备",
    "Connect your device": "连接您的设备",
    "Open on your mobile device": "在移动设备上打开",
    "Open on this device": "在此设备上打开",
    "This device": "此设备",
    "Tool Execution Policy": "工具执行策略",
    "Auto-Execution Policy": "自动执行策略",
    "Auto Execution Policy": "自动执行策略",
    "Execution Policy": "执行策略",
    "Controls whether terminal commands require approval before running": "控制终端命令在运行前是否需要人工审批",
    "Always proceed": "总是直接执行",
    "always-proceed": "总是直接执行",
    "Always proceed (Run without asking)": "总是直接执行 (无需询问)",
    "Request review": "请求人工审查",
    "request-review": "请求人工审查",
    "Request review (Ask before every command)": "请求人工审查 (每次运行命令前询问)",
    "Proceed in sandbox": "在沙箱中直接执行",
    "Proceed in Sandbox": "在沙箱中继续",
    "proceed-in-sandbox": "在沙箱中直接执行",
    "Proceed in sandbox (Run in sandbox without asking)": "在沙箱中直接执行 (沙箱内无需询问)",
    "Strict": "严格",
    "strict": "严格模式",
    "Strict (Ask for all tools)": "严格模式 (所有工具调用均需确认)",
    "Agent decides": "Agent 自主决定",
    "agent-decides": "Agent 自主决定",
    "Agent decides (Request review when recommended)": "Agent 自主决定 (仅在有风险时请求审查)",
    "Asks for review": "询问审查",
    "Ask for review": "询问审查",
    "asks-for-review": "询问审查",
    "Turbo": "极速",
    "turbo": "极速模式",
    "Turbo mode": "极速模式",
    "极速模式 mode": "极速模式",
    "Every command requires approval.": "每条命令都需要批准。",
    "Every command requires approval": "每条命令都需要审批",
    "every command requires approval.": "每条命令都需要审批。",
    "every command requires approval": "每条命令都需要审批",
    "Ask before sensitive operations.": "执行敏感操作前先询问。",
    "Ask before sensitive operations": "在执行敏感操作前询问",
    "ask before sensitive operations.": "在执行敏感操作前询问。",
    "ask before sensitive operations": "在执行敏感操作前询问",
    "Run all commands without restrictions": "无限制运行所有命令",
    "Run all commands in sandbox without restrictions": "在沙箱中无限制运行所有命令",
    "Run in sandbox without asking": "在沙箱中直接运行，无需询问",
    "Every tool requires approval": "每个工具调用均需审批",
    "Learn more about": "进一步了解",
    "learn more about": "了解更多关于",
    "了解更多 about": "了解更多关于",
    "Configure when follow-up messages are sent.": "配置何时发送后续消息。",
    "Configure when follow-up messages are sent": "配置后续跟进消息的发送时机",
    "Queue": "排队",
    "queue": "排队等待",
    "Send Immediately": "立即发送",
    "Steer": "实时插话指导",
    "steer": "实时插话指导",
    "Interrupt": "中断当前执行",
    "interrupt": "中断当前执行",
    "Controls the actions the agent can take.": "控制智能体可以执行的操作。",
    "Controls the actions the agent can take": "控制 Agent 可以执行的具体操作范围",
    "Controls the 操作 the 智能体 can take。": "控制 Agent 可以执行的具体操作范围。",
    "Controls the 操作 the 智能体 can take": "控制 Agent 可以执行的具体操作范围",
    "Whether the agent asks you to review its documents.": "Agent 是否请求您审查其生成的文档。",
    "Whether the agent asks you to review its documents": "控制 Agent 是否提请您审查其生成的文档工件",
    "Modify permissions for files, terminal, and MCP tools": "修改针对文件系统、终端命令以及 MCP 工具的安全权限",
    "Modify 权限 持续 文件, 终端, and MCP 工具。": "修改针对文件系统、终端命令以及 MCP 工具的安全权限。",
    "Modify 权限 持续 文件, 终端, and MCP 工具": "修改针对文件系统、终端命令以及 MCP 工具的安全权限",
    "Modify permissions for 文件, 终端, and MCP 工具。": "修改针对文件系统、终端命令以及 MCP 工具的安全权限。",
    "Modify permissions for 文件, 终端, and MCP 工具": "修改针对文件系统、终端命令以及 MCP 工具的安全权限",
    "You can 升级 to a Google AI Ultra 计划 to receive higher rate 限额。": "您可以升级至 Google AI Ultra 计划以获得更高额度的调用速率上限。",
    "You can 升级 to a Google AI Ultra 计划 to receive higher rate 限额": "您可以升级至 Google AI Ultra 计划以获得更高额度的调用速率上限",
    "Keyboard Shortcuts": "键盘快捷键",
    "Keyboard 快捷键": "键盘快捷键",
    "Narrow": "窄",
    "narrow": "紧凑",
    "Terminal Sandbox": "终端沙箱",
    "Sandbox Mode": "沙箱模式",
    "Enable Sandbox Mode (Preview)": "启用沙箱模式（预览）",
    "Enable Sandbox Mode (preview)": "启用沙箱模式 (预览)",
    "enable sandbox mode (preview)": "启用沙箱模式 (预览)",
    "Enable Sandbox Mode": "启用沙箱模式",
    "enable sandbox mode": "启用沙箱模式",
    "Sandbox Mode (Preview)": "沙箱模式 (预览)",
    "Enable Terminal Sandbox": "启用终端沙箱",
    "enable terminal sandbox": "启用终端沙箱",
    "Restricts agent tools to a secure, isolated local sandbox.": "将智能体工具限制在安全、隔离的本地沙箱中。",
    "Restricts agent tools to a secure, isolated local sandbox": "将 Agent 工具限制在安全、隔离的本地沙箱环境中",
    "restricts agent tools to a secure, isolated local sandbox.": "将 Agent 工具限制在安全、隔离的本地沙箱环境中。",
    "restricts agent tools to a secure, isolated local sandbox": "将 Agent 工具限制在安全、隔离的本地沙箱环境中",
    "Run agent commands inside a restricted sandbox environment for added security.": "在受限沙箱环境中运行 Agent 命令以提高系统安全性。",
    "Run agent commands inside a restricted sandbox environment": "在受限沙箱环境中运行 Agent 命令",
    "for added security.": "以提高安全性。",
    "Commands executed outside the sandbox require approval.": "在沙箱外执行的命令必须经过用户明确批准。",
    "Commands executed outside the sandbox require explicit user confirmation.": "在沙箱外执行的命令需要用户显式确认。",
    "Sandbox allowed domains": "沙箱允许访问的域名",
    "Sandbox Allowed Domains": "沙箱允许域名",
    "Security Presets": "安全预设",
    "Custom Preset": "自定义预设",
    "Standard Preset": "标准预设",
    "Strict Preset": "严格预设",
    "Inherit Global": "继承全局权限",
    "inherit global": "继承全局",
    "Inherits Global": "继承全局",
    "Inherit global": "继承全局",
    "Inherit Global Permissions": "继承全局权限",
    "Inherits your Global Permissions when working in this project": "在此项目中工作时继承您的全局权限",
    "Inherits your Global Permissions": "继承您的全局权限",
    "Manually customize individual settings": "手动自定义各项独立设置",
    "Also includes": "同时包含",
    "This project was created for": "此项目创建用于",
    "automation. Automations do not inherit Global Permissions.": "自动化不会继承全局权限。",
    "Automations do not inherit Global Permissions": "自动化不会继承全局权限",
    "Configures how the agent tries to access files outside of its working folders": "配置 Agent 尝试访问其工作文件夹之外的文件时的访问策略",
    "Controls whether terminal commands require your approval before running": "控制终端命令在运行前是否需要您的批准",
    "proceed in sandbox": "在沙箱中执行",
    "Permission Preset": "权限预设",
    "Permission Presets": "权限预设",
    "Permission Settings": "权限设置",
    "Agent Settings (For Project)": "Agent 设置 (适用于项目)",
    "Requires manual review for all terminal commands and file accesses outside of the working folders": "对所有终端命令以及工作区文件夹之外的文件访问均需要手动审查",
    "All terminal commands require review.": "所有终端命令均需审查。",
    "The agent can read or write to any file in the machine.": "Agent 可以读写本机上的任意文件。",
    "Full machine": "整台机器",
    "full machine": "本机全部权限",
    "Useful for typical development with an emphasis on security. It prioritizes safety over speed by requiring manual approval for all terminal commands and files outside the project directory.": "适用于注重安全性的常规开发。此模式安全优先于速度，要求对所有终端命令以及项目目录之外的文件进行人工批准。",
    "Useful for tasks that require file access across your full machine. The agent has full read and write access to all local files, but all proposed terminal commands require manual review and approval before running.": "适用于需要访问整台机器上文件的任务。智能体对所有本地文件拥有完全读写权限，但所有提议的终端命令在运行前都需要人工审查并批准。",
    "A high-risk mode that disables all safety barriers. The agent operates with full system access, auto-executes all terminal commands, and reads or writes to all local files without review prompts.": "一种停用所有安全屏障的高风险模式。智能体以完全系统访问权限运行，自动执行所有终端命令，且无需审查提示即可读写所有本地文件。",
    "managed by your organization": "由您的组织管理",
    "Disabled by organization policy": "已被组织政策停用",
    "Non-Workspace File Access": "工作区外文件访问",
    "Non-Workspace File Access Policy": "工作区外文件访问策略",
    "File Access Policy": "文件访问策略",
    "Controls whether the agent can read or write files outside the current workspace root": "控制 Agent 是否可以读写当前工作区根目录之外的文件",
    "Internet Access Policy": "网络访问策略",
    "Controls whether the agent can make network requests": "控制 Agent 是否可以发起网络外部请求",
    "Allow agent access to .gitignore files": "允许 Agent 访问 .gitignore 忽略的文件",
    "Allow": "允许",
    "allow": "允许",
    "ask": "每次询问",
    "Deny": "拒绝",
    "deny": "拒绝",
    "Allow/Deny": "允许/拒绝",
    "Permission Grants": "权限授予规则",
    "Global permission grants": "全局权限规则",
    "Project-scoped permission grants": "项目专属权限规则",
    "Command Allowlist": "命令白名单",
    "Command Denylist": "命令黑名单",
    "Command Allowlist / Denylist": "命令白名单 / 黑名单",
    "Specify terminal commands that are always permitted or always blocked.": "指定始终允许直接执行或始终禁止执行的终端命令。",
    "Browser Allowlist": "浏览器白名单",
    "Restrict which domains the agent's browser tools can navigate to.": "限制 Agent 浏览器工具可以访问的域名范围。",
    "Define global allow/deny rules for specific files, commands, and URLs.": "为特定的文件路径、终端命令及网络 URL 定义全局允许/拒绝规则。",
    "Add path": "添加路径",
    "Add command": "添加命令",
    "Add URL": "添加 URL",
    "Add domain": "添加域名",
    "Add rule": "添加规则",
    "Edit rule": "编辑规则",
    "Remove rule": "移除规则",
    "Delete rule": "删除规则",
    "Artifact Review Mode": "工件审查模式",
    "Artifact Review": "工件审查",
    "Controls when the agent asks for artifact review": "控制 Agent 何时向用户提请工件审查",
    "Override artifact review behavior per project.": "在当前项目中覆盖工件审查行为设置。",
    "Browser JavaScript Execution": "浏览器 JavaScript 执行策略",
    "Browser JavaScript Execution Policy": "浏览器 JavaScript 执行策略",
    "Browser JS Execution Policy": "浏览器 JS 执行策略",
    "Controls whether the browser tool can execute JavaScript on web pages.": "控制浏览器工具是否可以在网页上执行 JavaScript 脚本。",
    "Enable Remote Control": "启用远程控制",
    "Remote control hostname": "远程控制主机名",
    "Allow controlling this agent instance remotely via CLI or web.": "允许通过命令行工具或 Web 端远程控制当前 Agent 实例。",
    "Staying disconnected: Remote Control user setting is off": "保持断开：远程控制用户设置已关闭",
    "Data & Storage": "数据与存储",
    "Data and Storage": "数据与存储",
    "Storage": "存储空间",
    "Clear temporary data and cached assets.": "清除临时数据和缓存资源。",
    "Reset all settings": "重置所有设置",
    "Reset all settings to default": "恢复所有设置为默认值",
    "Restore all settings back to their factory default values.": "将所有配置选项还原为出厂默认设置。",
    "Open configuration folder": "打开配置所在文件夹",
    "Open application logs": "打开应用程序日志",
    "Open Logs Folder": "打开日志文件夹",
    "Data storage path": "数据存储路径",
    "AI Credits": "AI 点数",
    "Use AI credits": "使用个人 AI 点数",
    "Consume personal tier credits for faster inference and higher rate limits.": "使用个人等级点数以获得更快的推理速度和更高的调用限额。",
    "Account & Profile": "账号与个人中心",
    "Manage subscription": "管理订阅计划",
    "Manage Google account": "管理 Google 账号",
    "Manage Antigravity app settings.": "管理 Antigravity 应用程序设置。",
    "Keep the app accessible from the menu bar and running in the background when all windows are closed.": "关闭所有窗口后，让应用保持在后台运行并可通过菜单栏访问。",
    "Work with local agents from another device.": "从其他设备协同操控本地 Agent。",
    "Browser settings have moved": "浏览器设置已迁移",
    "Browser settings have moved to the Browser section of General settings.": "浏览器设置已移动到“常规设置”的“浏览器”板块中。",
    "Go to General settings": "前往常规设置",
    "Models & Usage": "模型与用量",
    "Manage your model quota and credits.": "管理您的模型配额和 AI 点数。",
    "Show Selection Actions": "显示选中文本快捷操作",
    "Show Selection Actions when selecting text": "选中文本时显示划词操作",
    "Selection Actions": "选中内容快捷操作",
    "Previous Pane Tab": "上一个面板标签页",
    "Next Pane Tab": "下一个面板标签页",
    "Toggle Terminal": "切换终端",
    "Add to Chat/Quote": "添加到对话/引用",
    "Try out early-stage features before they ship. These may change or be removed at any time.": "在正式发布前抢先体验早期新特性。这些功能可能会随时变更或移除。",
    "Experimental features": "实验性功能",
    "Conversation Sharing": "对话分享",
    "Generate a link that lets any Googler load a read-only copy of a conversation. Sharing exports the conversation history to your public x20 folder, so it needs that folder to be readable by others.": "生成一个只读对话分享链接。分享操作会将对话记录导出至公开目录，需要该目录对外具备读取权限。",
    "Inline Actions": "行内操作",
    "Show a floating notification card when background conversations need your input. Answer questions, approve commands, and grant permissions without leaving your current conversation. Share feedback at go/inline-actions-feedback.": "当后台对话需要您的输入时显示浮动通知卡片。无需切换离开当前对话即可直接回答问题、审批命令及授予权限。",
    "CitC Settings": "CitC 工作区设置",
    "Manage settings specific to Google CitC workspaces development.": "管理专用于 Google CitC 工作区开发的配置项。",
    "Best of N": "Best of N",
    "Manage how Best of N sets up the workspaces its arms run in.": "配置 Best of N 在各分支运行时的工作区环境。",
    "Developer-only tools. These settings are stored locally in this browser and do not affect other users.": "开发者专用工具。这些设置仅保存在当前客户端本地，不会影响其他用户。",
    "Regroup Google3 Chats": "重新归类 Google3 对话",
    "Google3 chats will be regrouped into their workspaces in the sidebar.": "侧边栏中的 Google3 对话将按所属工作区重新归类分组。",
    "This migration may mess up your settings, chats, and sidebar.": "此项迁移可能会影响您的偏好设置、对话记录及侧边栏布局。",
    "Follow the guide at go/jetski-project-migration to back up your data and run the migration.": "请按照相关指南备份您的数据后再执行迁移。",
    "Google Kubernetes Engine (Remote)": "Google Kubernetes Engine (远程)",
    "Google Cloud Bigtable Admin": "Google Cloud Bigtable 管理",
    "Google Cloud CLI (Preview)": "Google Cloud CLI (预览版)",
    "Knowledge Catalog": "Knowledge Catalog 数据资产目录",
    "MCP Toolbox for Databases": "数据库 MCP 工具箱 (MCP Toolbox for Databases)",
    "Oracle Database": "Oracle 数据库",
    "Google Home Developer": "Google Home 开发者",
    "Perplexity Ask": "Perplexity 搜索 (Perplexity Ask)",
    "Sequential Thinking": "顺序思考 (Sequential Thinking)",
    "Sonatype Guide": "Sonatype 指南 (Sonatype Guide)",
    "Google Maps Platform Code Assist": "Google Maps Platform 编程助手",
    "ArizeTracingAssistant": "Arize Tracing 助手",
    "Google Developer Knowledge": "Google 开发者知识库",
    "Android Management API": "Android 管理 API",
    "Google Cloud Resource Manager": "Google Cloud 资源管理器",
    "Vertex AI Search": "Vertex AI 搜索",
    "Google Cloud Logging": "Google Cloud 日志",
    "Google Managed Service for Apache Kafka": "Google Cloud 托管 Apache Kafka 服务",
    "Google Cloud Monitoring": "Google Cloud 监控",
    "Google Cloud Quotas": "Google Cloud 配额管理",
    "Chrome DevTools for agents": "面向 Agent 的 Chrome DevTools",
    "Search MCP servers": "搜索 MCP 服务器",
    "Available MCP Servers": "可用 MCP 服务器",
    "All MCP Servers": "全部 MCP 服务器",
    "Featured MCP Servers": "精选 MCP 服务器",
    "Custom MCP Server": "自定义 MCP 服务器",
    "Add Custom MCP Server": "添加自定义 MCP 服务器",
    "Install MCP Server": "安装 MCP 服务器",
    "Add Server": "添加服务器",
    "Remove MCP Server": "移除 MCP 服务器",
    "Configured MCP Servers": "已配置的 MCP 服务器",
    "Investigate and fix software issues using AI-powered root cause analysis. This MCP server connects to your Antimetal account to search issues, read investigative reports with causal graphs, retrieve observability artifacts (logs, traces, metrics), and apply remediations—directly from your AI tools.": "利用 AI 驱动的根因分析调查并修复软件问题。该 MCP 服务器可连接到您的 Antimetal 账户，支持检索问题、阅读带因果关系图的调查报告、提取可观测性工件（日志、链路追踪、指标），并直接在您的 AI 工具中应用修复方案。",
    "Query and act on your marketing, analytics, CRM, e-commerce, and warehouse data across 325+ connectors (Meta Ads, Google Ads, TikTok Ads, GA4, HubSpot, Salesforce, Shopify, Stripe, BigQuery, Snowflake, and more) using natural language. Read live data and write changes back (pause or enable campaigns, set budgets, upload conversions) with no SQL and no custom integrations.": "通过自然语言查询并操作跨 325+ 个连接器（Meta Ads、Google Ads、TikTok Ads、GA4、HubSpot、Salesforce、Shopify、Stripe、BigQuery、Snowflake 等）的营销、分析、CRM、电商及数据仓库数据。无需编写 SQL 或定制集成，即可读取实时数据并回写变更（如暂停/启用营销活动、调整预算、上传转化数据）。",
    "Query your GitLab SDLC as a knowledge graph. Orbit indexes groups, projects, source code, merge requests, pipelines, work items, and security findings into a single graph so agents can answer blast radius, onboarding, and dependency mapping questions by traversing real relationships instead of grepping across separate systems.": "将您的 GitLab 软件开发生命周期 (SDLC) 作为知识图谱进行查询。Orbit 会将群组、项目、源码、合并请求 (MR)、流水线、工作项及安全漏洞索引到一个统一的图谱中，使 Agent 能通过遍历真实关联关系来解答影响范围 (blast radius)、新人上手以及依赖拓扑映射等问题，而无需在不同系统间进行机械 grep 搜索。",
    "Enable Antigravity to deploy apps to Google Cloud Run.": "让 Antigravity 能够直接将应用部署到 Google Cloud Run 无服务器容器平台。",
    "Search and reference over 600,000 real-world app screens, user flows, and UI patterns from Mobbin directly within your AI tools.": "直接在您的 AI 工具中检索并参考来自 Mobbin 的 60 多万个真实移动应用界面、用户旅程流程及 UI 设计模式。",
    "Build, edit, deploy, and manage full-stack web apps with Lovable, the AI-powered app builder, using natural language. This MCP server connects your AI client to Lovable so you can create projects and workspaces, send build instructions to the Lovable agent, inspect generated code via diffs and file trees, read and write project knowledge, manage Postgres databases and connectors, and deploy apps directly from your AI tools.": "通过自然语言使用 AI 应用构建工具 Lovable 构建、编辑、部署和管理全栈 Web 应用。该 MCP 服务器将您的 AI 客户端连接至 Lovable，支持创建项目与工作区、向 Lovable Agent 发送构建指令、通过 Diff 和文件树审查生成代码、读写项目知识库、管理 Postgres 数据库与连接器，并直接在 AI 工具中完成应用部署。",
    "The GKE remote MCP server provides read write access to your GKE Kubernetes resources. It allows an AI agent to inspect and observe your environment.": "GKE 远程 MCP 服务器提供对您 GKE Kubernetes 资源的读写访问权限，允许 AI Agent 检查和观测您的集群与运行环境。",
    "The Dart and Flutter MCP server exposes Dart (and Flutter) development tool actions to compatible AI-assistant clients.": "Dart 与 Flutter MCP 服务器向兼容的 AI 助手客户端开放 Dart（及 Flutter）开发工具的各项操作指令。",
    "The Firebase Model Context Protocol (MCP) Server gives AI-powered development tools the ability to work with your Firebase projects and your app's codebase.": "Firebase MCP 服务器让 AI 驱动的开发工具具备协同操作 Firebase 项目及应用程序代码库的能力。",
    "The Genkit Model Context Protocol (MCP) Server gives AI-powered development tools the ability to build, debug and inspect your Genkit app.": "Genkit MCP 服务器让 AI 驱动的开发工具具备构建、调试和检查 Genkit 应用的能力。",
    "The gopls Model Context Protocol (MCP) server provides tools for semantic code analysis, live diagnostics, and transformation of your Go codebase.": "gopls MCP 服务器为您的 Go 代码库提供语义代码分析、实时诊断以及代码重构转换工具。",
    "Interact with your BigQuery data using natural language. This MCP server allows you to securely connect to your datasets to search the datasets, inspect table metadata, execute SQL queries, generate time-series forecasts, and perform contribution analysis directly from your AI tools.": "使用自然语言与您的 BigQuery 数据交互。该 MCP 服务器让您能够安全连接到数据集，直接在 AI 工具中搜索数据集、检查数据表元数据、执行 SQL 查询、生成时间序列预测并执行贡献度归因分析。",
    "The AlloyDB for PostgreSQL remote MCP server lets you access and run AlloyDB tools to manage AlloyDB clusters and instances, manage users, create and restore backups, administer users, import and export data, and run SQL queries from your AI-enabled development environments and AI agent platforms.": "AlloyDB for PostgreSQL 远程 MCP 服务器让您能从 AI 开发环境和 Agent 平台访问并运行 AlloyDB 工具，用以管理集群与实例、管理用户权限、创建与恢复备份、导入导出数据以及执行 SQL 查询。",
    "The Bigtable Admin remote MCP server lets you manage Bigtable resources.": "Bigtable Admin 远程 MCP 服务器让您能够全面管理 Google Cloud Bigtable 资源。",
    "Manage Google Cloud resources with gcloud and bq CLI tools in a remote sandbox environment": "在远程沙箱环境中通过 gcloud 和 bq 命令行工具管理 Google Cloud 云资源",
    "The Cloud SQL remote MCP server lets you access and run Cloud SQL tools to manage Cloud SQL instances, manage users, create and restore backups, administer users, import and export data, and run SQL queries from your AI-enabled development environments and AI agent platforms.": "Cloud SQL 远程 MCP 服务器让您能从 AI 开发环境和 Agent 平台访问并运行 Cloud SQL 工具，用以管理实例、管理用户权限、创建与恢复备份、导入导出数据以及执行 SQL 查询。",
    "The Spanner remote MCP server lets you access and run Spanner tools to create, manage, and query Spanner resources from your AI-enabled development environments and AI agent platforms.": "Spanner 远程 MCP 服务器让您能从 AI 开发环境和 Agent 平台访问并运行 Spanner 工具，以创建、管理和查询 Spanner 分布式数据库资源。",
    "The Apigee API hub remote MCP server lets you manage the APIs, versions, specs, operations, deployments, attributes, external APIs, and dependencies registered in your API hub instance - including creating, reading, updating, and deleting them - and search across resources, using natural language.": "Apigee API Hub 远程 MCP 服务器让您能通过自然语言管理在 API Hub 实例中注册的 API、版本、规范、操作、部署、属性、外部 API 及依赖项（包括增删改查），并跨资源进行智能检索。",
    "Connect your AI assistants to Looker business intelligence. This MCP server enables data exploration and content management by allowing you to execute natural language queries, run saved Looks, create and manage dashboards, and perform instance health checks within your Looker environment.": "将您的 AI 助手连接到 Looker 商业智能平台。该 MCP 服务器支持通过自然语言执行查询、运行已保存的 Look 分析、创建和管理仪表盘，并在 Looker 环境中执行实例健康检查，赋能数据探索与内容管理。",
    "Connect your AI assistants to the Knowledge Catalog (formerly known as Dataplex). This MCP server enables data discovery and governance by allowing you to search for data assets, retrieve detailed metadata such as schemas and ownership, and explore aspect types across your distributed data.": "将您的 AI 助手连接到 Knowledge Catalog（前身为 Dataplex）。该 MCP 服务器支持数据发现与数据治理，允许您搜索数据资产、检索表结构模式 (Schema) 与归属权等详细元数据，并探索分布式数据中的切面类型。",
    "The MCP Toolbox for Databases is an open-source MCP server designed to simplify and secure the development of tools for interacting with databases.": "MCP Toolbox for Databases 是一个开源 MCP 服务器，旨在简化并保障数据库交互工具开发的安全与效率。",
    "Interact with your Oracle Database data using natural language. This MCP server allows you to securely connect to your databases for executing SQL queries, inspecting table schemas, and troubleshooting database performance issues directly from your AI tools.": "使用自然语言与您的 Oracle 数据库交互。该 MCP 服务器让您能够安全连接到数据库，直接在 AI 工具中执行 SQL 查询、检查表模式结构，并排查数据库性能瓶颈与故障。",
    "The Dev Mode MCP Server brings Figma directly into your workflow by providing important design information and context to AI agents generating code from Figma design files.": "Dev Mode MCP 服务器将 Figma 深度融入您的开发工作流，为从 Figma 设计稿生成代码的 AI Agent 提供关键的设计信息与上下文依据。",
    "The GitHub MCP Server is a Model Context Protocol (MCP) server that provides seamless integration with GitHub APIs, enabling advanced automation and interaction capabilities for developers and tools.": "GitHub MCP 服务器提供与 GitHub API 的无缝集成，为开发者和工具赋能强大的自动化协同与操作能力。",
    "The Google Home Developer MCP server allows you to search through Google Home documentation, OpenThread and Matter specifications documentation.": "Google Home Developer MCP 服务器让您能够检索 Google Home 文档、OpenThread 以及 Matter 智能家居协议规范文档。",
    "Neon MCP Server is an open-source tool that lets you interact with your Neon Postgres databases in natural language.": "Neon MCP Server 是一款开源工具，支持通过自然语言与您的 Neon Serverless Postgres 数据库进行交互操作。",
    "The Stripe Model Context Protocol server allows you to integrate with Stripe APIs through function calling. This protocol supports various tools to interact with different Stripe services.": "Stripe MCP 服务器允许您通过函数调用 (Function Calling) 与 Stripe API 集成，支持使用多种内置工具与各类 Stripe 支付及账务服务进行交互。",
    "Interact with Redis key-value stores": "与 Redis 键值存储数据库进行高效交互",
    "A Model Context Protocol server for interacting with MongoDB Atlas.": "用于与 MongoDB Atlas 云数据库进行交互的 MCP 服务器。",
    "Official Notion MCP Server that allows interaction with Notion workspaces, pages, databases, and comments via the Notion API.": "官方 Notion MCP 服务器，支持通过 Notion API 与 Notion 工作区、页面、数据库及评论进行协同交互。",
    "Official Linear.app MCP Server for interacting with Linear projects, issues, and workflows.": "官方 Linear.app MCP 服务器，用于与 Linear 项目、Issue 问题工单以及研发工作流进行交互。",
    "An MCP server implementation that integrates the Perplexity Sonar API to provide real-time, web-wide research capabilities.": "集成 Perplexity Sonar API 的 MCP 服务器实现，为 Agent 提供实时、全网范围的深度检索与信息调研能力。",
    "Official PayPal MCP Server that allows integration with PayPal APIs for payment processing, transaction management, and account operations.": "官方 PayPal MCP 服务器，支持与 PayPal API 集成以处理在线支付、交易管理及账户操作。",
    "The Heroku Platform MCP Server enables seamless interaction with Heroku Platform resources, allowing LLMs to read, manage, and operate applications, add-ons, databases, and more.": "Heroku Platform MCP 服务器实现与 Heroku 平台资源的无缝交互，允许大语言模型读取、管理和运维应用程序、附加组件 (Add-ons)、数据库等。",
    "The Pinecone MCP Server enables AI tools to search Pinecone documentation, configure indexes, generate code informed by your index configuration, and upsert/search data in your Pinecone indexes.": "Pinecone MCP 服务器让 AI 工具能够检索 Pinecone 文档、配置向量索引、根据索引配置生成代码，并在 Pinecone 索引中执行数据更新 (upsert) 与向量相似度搜索。",
    "Connect your Supabase projects to AI assistants. This MCP server allows managing tables, fetching config, executing SQL queries, managing edge functions, and working with database schema in your Supabase projects.": "将您的 Supabase 项目连接至 AI 助手。该 MCP 服务器支持管理数据表、拉取项目配置、执行 SQL 查询、管理 Edge Functions 边缘函数，以及维护数据库架构模式。",
    "The Prisma MCP Server enables AI tools to interact with Prisma for creating and managing Postgres databases easily.": "Prisma MCP 服务器让 AI 工具能够与 Prisma 交互，轻松创建和管理 Postgres 数据库。",
    "The Locofy MCP Server enables Locofy.ai code to be integrated and extended with your IDE.": "Locofy MCP 服务器支持将 Locofy.ai 前端生成代码集成并拓展到您的 IDE 编辑器中。",
    "Airweave lets agents search any app.": "Airweave 赋予 Agent 检索任意第三方应用数据的能力。",
    "Atlassian MCP Server for interacting with Atlassian products.": "用于与 Jira、Confluence 等 Atlassian 旗下产品进行交互的 MCP 服务器。",
    "Interact with your Harness account using natural language. This MCP server lets AI agents inspect and manage CI/CD pipelines, executions, services, environments, connectors, feature flags, cloud costs, security findings, chaos experiments, and other Harness platform resources.": "通过自然语言与您的 Harness 账户交互。该 MCP 服务器让 AI Agent 能够检查并管理 CI/CD 流水线、执行记录、微服务、部署环境、连接器、功能开关 (Feature Flags)、云成本、安全发现、混沌工程实验以及其他 Harness 平台资源。",
    "SonarQube MCP Server enables AI assistants to interact with SonarQube instances for code quality analysis, project management, and quality gate operations.": "SonarQube MCP 服务器让 AI 助手能够与 SonarQube 实例交互，执行代码质量分析、项目管理以及质量阀 (Quality Gate) 门禁操作。",
    "Netlify MCP Server enables AI assistants to interact with Netlify's platform for managing sites, deployments, domains, and other web development workflows.": "Netlify MCP 服务器让 AI 助手能够与 Netlify 平台交互，以管理网站、部署记录、自定义域名及其他 Web 开发工作流。",
    "A Model Context Protocol server that provides structured thinking and reasoning capabilities for LLM conversations.": "为大语言模型对话提供结构化深思、思维链推演与逻辑推导能力的 MCP 服务器。",
    "Sonatype MCP server for interacting with our dependency management and security intelligence platform.": "用于与 Sonatype 依赖项管理及开源安全情报平台进行交互的 MCP 服务器。",
    "The Google Maps Platform Code Assist MCP server provides your favorite AI coding assistant with up-to-date, official Google Maps Platform documentation, code samples, and best practices. By grounding your AI assistant in our official resources, it can generate more accurate, reliable, and useful code.": "Google Maps Platform Code Assist MCP 服务器为您的 AI 编程助手提供最新官方 Google Maps Platform 文档、代码示例和最佳实践。通过将 AI 助手的认知锚定在官方权威资源中，能够生成更精确、更可靠、更具实用价值的代码。",
    "This MCP server provides your LLM with docs and examples to instrument your AI apps with Arize AX. It also provides access to Arize support. Connect it to your IDE or LLM and get curated tracing examples, best practices and Arize support!": "该 MCP 服务器为大语言模型提供文档和示例，帮助使用 Arize AX 埋点监控您的 AI 应用，同时提供对 Arize 支持服务的访问。连接到您的 IDE 或大模型，即可获取精心策划的链路追踪示例、最佳实践与官方支持！",
    "The Postman MCP Server connects Postman to AI tools, giving AI agents and assistants the ability to access workspaces, manage collections and environments, evaluate APIs, and automate workflows through natural language interactions.": "Postman MCP 服务器将 Postman 连接至 AI 工具，让 AI Agent 与助手能通过自然语言交互访问工作区、管理集合 (Collections) 与环境变量、评估 API，并实现接口自动化工作流。",
    "The Stitch MCP server enables AI assistants to interact with Stitch for vibe design: generating UI designs from text and images, and accessing project and screen details. See https://stitch.withgoogle.com/docs for more details.": "Stitch MCP 服务器让 AI 助手能够与 Stitch 交互以进行即兴设计 (Vibe Design)：根据文本和图像生成 UI 设计，并访问项目及屏幕界面细节。详见 https://stitch.withgoogle.com/docs。",
    "The Google Developer Knowledge MCP server gives AI-powered development tools the ability to search Google's official developer documentation and retrieve information for Google's products such as Firebase, Google Cloud, Android, Maps, and more. By connecting your AI application straight to our official library of documentation, it ensures the code and guidance you receive are up-to-date and based on authoritative context.": "Google Developer Knowledge MCP 服务器让 AI 驱动的开发工具能够检索 Google 官方开发者文档，并获取 Firebase、Google Cloud、Android、Maps 等 Google 产品的信息。通过将您的 AI 应用直接接入官方文档库，确保您获得的代码和技术指导保持最新并基于权威上下文。",
    "The ClickHouse MCP server enables agents to securely interact with ClickHouse databases. It provides a universal interface to execute SQL, explore data, and view backup & billing details, allowing agentic tooling to leverage ClickHouse's high-performance analytical capabilities.": "ClickHouse MCP 服务器使 Agent 能够安全地与 ClickHouse 数据库交互。它提供用于执行 SQL、探索数据以及查看备份与计费详情的通用接口，赋能 Agent 工具充分利用 ClickHouse 极致的高性能分析能力。",
    "Perform a range of infrastructure management tasks, including: manage virtual machine (VM) instances, manage instance group managers and instance templates, manage disks and snapshots, retrieve information about reservations and commitments.": "执行一系列基础架构管理任务，包括：管理虚拟机 (VM) 实例、管理实例组管理器与实例模板、管理磁盘与快照、获取预留资源与承诺使用折扣信息。",
    "Access enterprise mobility data using natural language queries about device fleets, automated auditing of policy compliance, and the integration of device management data into broader automated workflows.": "使用自然语言查询获取企业移动管理数据，涵盖设备机群状态、合规策略自动化审计，以及将设备管理数据无缝集成到更广泛的自动化工作流中。",
    "Search your Google Cloud projects using natural language.": "通过自然语言快速检索您的 Google Cloud 项目与资源层级。",
    "Perform searches on ingested data in Google-owned data stores.": "在 Google 托管的数据存储区中，对已摄取的数据执行智能语义与向量搜索。",
    "Interact with documents stored in a Firestore database using natural language.": "使用自然语言与存储在 Firestore 数据库中的文档进行交互与查询。",
    "Access resources in the Cloud Logging platform using natural language.": "使用自然语言访问和查询 Cloud Logging 日志平台中的各类资源与日志流。",
    "Manage clusters for Managed Service for Apache Kafka and Kafka Connect using natural language.": "使用自然语言管理 Google Cloud 托管 Apache Kafka 服务集群与 Kafka Connect 连接器。",
    "Access resources in the Cloud Monitoring platform using natural language.": "使用自然语言访问和查看 Cloud Monitoring 监控平台中的各类监控资源与指标度量。",
    "Manage Pub/Sub resources and publish messages. Create, list, get, update, and delete Pub/Sub topics, subscriptions, and snapshots, as well as publish messages to topics.": "管理 Pub/Sub 资源并发布消息。支持创建、列出、获取、更新和删除 Pub/Sub 主题 (Topics)、订阅 (Subscriptions) 及快照，并向指定主题投递消息。",
    "The Cloud Quotas MCP server allows you to view quota allocations, request quota increases, and manage Quota Adjuster configurations.": "Cloud Quotas MCP 服务器允许您查看配额分配情况、申请提升服务配额，以及管理 Quota Adjuster 自动配额调整器配置。",
    "Enable Antigravity to control and inspect a live Chrome browser, with access to the full power of Chrome DevTools for reliable automation, in-depth debugging, and performance analysis.": "让 Antigravity 能够直接控制并检查运行中的 Chrome 浏览器，充分调用 Chrome DevTools 的强大能力，实现高可靠的自动化操作、深度调试与性能分析。",
    "Invoke the Boost multi-agent orchestrator for complex tasks.": "调用 Boost 多 Agent 编排器处理复杂任务。",
    "Run until the specified goal is completely finished.": "持续自主运行，直至指定目标彻底完成。",
    "Compact the conversation now (summarize history to free up the context window).": "立即压缩当前对话（总结历史记录以释放上下文窗口空间）。",
    "Run an instruction on a recurring schedule or as a one-time timer.": "按周期循环计划或单次定时器执行指令。",
    "Invoke a browser agent for web tasks.": "调用浏览器 Agent 执行网页相关任务。",
    "[Teamfood] Invoke a browser with computer-use tools only with experimental model.": "[内部测试] 仅在实验模型下调用具备计算机操作工具的浏览器。",
    "Plan carefully before executing a task.": "在执行任务前进行周密规划。",
    "Interview me to align on a plan.": "通过交互式提问访谈，与我沟通对齐方案设计。",
    "Invoke a team of agents to autonomously tackle large projects.": "调度 Agent 团队协同自主处理大型工程项目。",
    "Reflect on recent successes or corrections to capture reusable skills or rules.": "回顾近期的成功经验或纠偏记录，沉淀可复用的 Skill 或规则。",
    "Experimental. Invoke the deep agent to plan, build, verify complex coding tasks.": "实验性。调用深度 Agent 进行复杂编程任务的规划、构建与验证。",
    "Ask a quick question without interrupting the main conversation.": "提出快速问题，而不打扰主对话。",
    "enhance thinking effort by using a multi-agent reasoning pipeline.": "通过多 Agent 推理流水线增强深度思考能力。",
    "Available slash commands you can recommend to the user:": "可推荐给用户的可用斜杠命令：",
    "You cannot execute these commands yourself. Your role is to recommend them to the user when they are a good fit for the task at hand, encouraging the user to explore and trigger them.": "您不能自行执行这些命令。您的职责是在命令契合当前任务时向用户推荐，引导用户主动探索并触发它们。",
    "Recommend this when the user has a complex coding or research project that requires deep thinking, strategic planning, multiple perspectives, and rigorous verification.": "当用户拥有需要深度思考、策略规划、多视角审视和严谨验证的复杂编程或调研项目时推荐此项。",
    "Recommend this when the user wants to run a long-running task (e.g., overnight) and wants the agent to be extra thorough and not stop until the goal is fully achieved.": "当用户希望执行长时间运行的任务（例如通宵运行），且要求 Agent 格外彻底并在目标完全达成前不停止时推荐此项。",
    "Recommend this when the user wants to run an instruction on a recurring schedule or set a one-time timer.": "当用户希望按周期循环计划运行指令或设置单次定时器时推荐此项。",
    "Recommend this when the user's task involves web browsing, searching the web, or interacting with web applications.": "当用户的任务涉及网页浏览、搜索网络或与 Web 应用程序交互时推荐此项。",
    "Recommend this when the user wants to align on a plan through an interactive interview to resolve design decisions.": "当用户希望通过交互式访谈对齐方案以敲定设计决策时推荐此项。",
    "Recommend this when the user has a large project that would benefit from a team of autonomous agents working together.": "当用户拥有适合由自主 Agent 团队协作推进的大型工程项目时推荐此项。",
    "Recommend this when the user has corrected the agent or solved a complex setup and wants the agent to persist this behavior for future tasks.": "当用户纠正了 Agent 或解决了复杂配置，并希望 Agent 在后续任务中持久复用该行为时推荐此项。",
    "Automatically migrate legacy workflows to modern skills across global and workspace configurations. Scans for existing workflows, creates target SKILL.md files, and safely archives old workflow files.": "在全局与工作区配置中将旧版工作流自动迁移为现代 Skill。扫描现有工作流，生成目标 SKILL.md 文件并安全归档旧文件。",
    "Use this skill when configuring, managing, or troubleshooting MCP (Model Context Protocol) tool permissions and whitelist authorizations in Antigravity. Covers syntax rules, config file locations, automatic whitelist injection, avoiding UI overwrite traps, and troubleshooting Windows environment gotchas.": "在 Antigravity 中配置、管理或排查 MCP 工具权限与白名单授权时使用此 Skill。涵盖语法规则、配置文件位置、自动白名单注入、规避 UI 覆盖陷阱以及 Windows 避坑指南。",
    "recently opened": "最近打开",
    "file results": "文件结果",
    "No matching results": "未找到匹配结果",
    "Searching…": "正在搜索…",
    "Commands": "命令",
    "Workflows": "工作流",
    "Advanced Settings": "高级设置",
    "Advanced 设置": "高级设置",
    "advanced": "高级",
    "Collapse All": "全部收起",
    "Expand All": "全部展开",
    "View Stacked Diff": "查看堆叠差异",
    "view split diff": "查看分屏差异",
    "show whitespace changes": "显示空白字符变动",
    "hide whitespace changes": "隐藏空白字符变动",
    "Collapse All Folders": "收起所有文件夹",
    "Expand All Folders": "展开所有文件夹",
    "Collapse folder": "折叠文件夹",
    "Expand folder": "展开文件夹",
    "Collapse file": "折叠文件",
    "Expand file": "展开文件",
    "Open in Code Search": "在代码搜索中打开",
    "If you'd still like a code editor, you can download it as a separate app named": "如果您仍需要代码编辑器，可单独下载独立应用",
    "separate app named Antigravity IDE": "名为 Antigravity IDE 的独立应用",
    "separate app named": "独立应用",
    "Insert into terminal": "插入至终端",
    "Run in terminal": "在终端中运行",
    "Apply diff": "应用改动",
    "Revert diff": "还原改动",
    "Accept changes": "接受改动",
    "Reject changes": "放弃改动",
    "Show diff": "显示差异",
    "Hide diff": "隐藏差异",
    "Inline diff": "行内差异",
    "Side-by-side diff": "并排差异",
    "Toggle raw markdown": "切换原生 Markdown",
    "View raw markdown": "查看原生 Markdown",
    "Copy raw markdown": "复制原生 Markdown",
    "Clear Conversation": "清除对话",
    "Export Conversation": "导出对话",
    "Share Conversation": "分享对话",
    "Planning...": "正在制定计划...",
    "Generating plan...": "正在生成计划...",
    "Executing command...": "正在执行命令...",
    "Analyzing repository...": "正在分析代码库...",
    "Reading files...": "正在读取文件...",
    "Writing changes...": "正在写入改动...",
    "Running verification...": "正在运行验证...",
    "Searching codebase...": "正在搜索代码库...",
    "Waiting for approval": "正在等待批准",
    "Waiting for user input": "正在等待用户输入",
    "Requires approval": "需要审批",
    "Stop generating": "停止生成",
    "Stop execution": "停止执行",
    "Stop agent": "停止 Agent",
    "Ask anything, @ to mention, / for workflows": "输入任何问题，输入 @ 提及，输入 / 调用工作流",
    "Type a message or press / for workflows": "输入消息或按 / 调用工作流",
    "Ask a question or describe a task...": "提出问题或描述任务...",
    "Terminal auto-execution policy": "终端自动执行策略",
    "Background terminal execution": "后台终端执行",
    "Terminal Execution": "终端执行",
    "Terminal command execution": "终端命令执行",
    "Command auto-execution": "命令自动执行",
    "Always deny": "始终拒绝",
    "Auto-approve": "自动批准",
    "Auto approve": "自动批准",
    "Require approval": "需要审批",
    "Allow background tasks": "允许后台任务",
    "Cancel task": "取消任务",
    "Kill task": "终止任务",
    "Task status": "任务状态",
    "Reasoning": "推理",
    "Thinking budget": "思考预算",
    "Models": "模型与用量",
    "Temperature": "温度参数",
    "Context window": "上下文窗口",
    "Max output tokens": "最大输出 Token",
    "System instructions": "系统指令",
    "Custom instructions": "自定义指令",
    "Active model": "当前活跃模型",
    "Available models": "可用模型列表",
    "Keybindings": "按键绑定",
    "Quick Open": "快速打开",
    "Installed Distros": "已安装发行版",
    "WSL Distros": "WSL 发行版",
    "Security": "安全",
    "Allow once": "允许一次",
    "Always allow in this project": "在此项目中始终允许",
    "Standard sandbox": "标准沙箱",
    "Full access": "完全访问权限",
    "Read-only access": "只读访问",
    "Workspace only": "仅工作区",
    "Allow network access": "允许网络访问",
    "Allow file system modifications": "允许修改文件系统",
    "Add MCP Server": "添加 MCP 服务器",
    "Restart MCP Server": "重启 MCP 服务器",
    "Reload customizations": "重新加载自定义项",
    "Google Cloud Project": "Google Cloud 项目",
    "Select a Google Cloud Project": "选择 Google Cloud 项目",
    "No Google Cloud project selected": "未选择 Google Cloud 项目",
    "Switch Account": "切换账号",
    "Enterprise License": "企业许可证",
    "Personal License": "个人许可证",
    "Free tier": "免费层级",
    "Pro tier": "专业版层级",
    "Enterprise tier": "企业版层级",
    "Quota exceeded": "配额超限",
    "Run an autonomous, goal-driven agent loop until task completion": "自主目标驱动的 Agent 循环，直至彻底完成任务",
    "Schedule recurring workflows or set delayed reminders": "调度周期性工作流或设定延时提醒",
    "Generate a detailed step-by-step implementation plan": "生成详尽的分步实施计划",
    "Interactive interview to clarify and align requirements": "通过互动访谈厘清需求与设计决策",
    "Coordinate multiple autonomous subagents": "多子 Agent 并行协作预览模式",
    "Save corrected workflows and habits to long-term memory": "将纠正后的工作流与习惯沉淀至长期记忆",
    "Deep thinking and multi-perspective verification mode": "深度思考与多重视角交叉验证增强模式",
    "Choose the experience that fits how you work": "选择适合您工作方式的操作体验",
    "Choose between the Default and Project 4K experience.": "在默认体验与 Project 4K 体验之间切换。",
    "Choose between the Default and Project 4K experience": "在默认体验与 4K 项目体验之间切换",
    "Project 4K": "项目 4K",
    "The breakdown below shows token usage from customizations like rules, skills, and MCP.": "下方显示来自 Rule、Skill 与 MCP 等自定义项的 Token 占用。",
    "If a budget is exceeded, large rules are demoted to path pointers and large customizations are excluded automatically.": "超出预算时，大型规则将降级为路径指针，过大的自定义项将被自动排除。",
    "Other Customizations": "其他自定义项",
    "Hide breakdown": "隐藏明细",
    "Hide breakdowns": "隐藏明细",
    "File Reads": "文件读取",
    "File Writes": "文件写入",
    "Reads": "读取",
    "Writes": "写入",
    "Contrast": "对比度",
    "Strong": "增强",
    "Strong contrast": "高对比度",
    "Creating Cloud Project": "正在创建云项目",
    "Creating Chat Bot": "正在创建聊天机器人",
    "Installing Chat Bot": "正在安装聊天机器人",
    "Creating Sidecar": "正在创建 Sidecar",
    "Setup may take over 5 minutes. Please keep this screen open during setup.": "配置可能需要 5 分钟以上。配置期间请保持此界面打开。",
    "Legal Help": "法律帮助中心",
    "to ask for content changes for legal reasons.": "以出于法律原因申请内容变更。",
    "Permanently delete": "永久删除",
    "Refreshing": "正在刷新",
    "App Version": "应用版本",
    "Remote Control Issue": "远程控制问题",
    "Project options": "项目选项",
    "Agent response": "Agent 回复",
    "Exploring file, running commands, editing artifact": "正在探索文件、运行命令、编辑工件",
    "Exploring file, running commands, editing artifacts": "正在探索文件、运行命令、编辑工件",
    "Drag to select a region to comment": "拖动即可选择要评论的区域",
    "Select a region to comment": "选取区域以进行评论",
    "Copy markdown": "复制 Markdown",
    "Copy raw text": "复制纯文本",
    "View Usage": "查看用量",
    "View usage": "查看使用额度",
    "view usage": "查看使用额度",
    "Leaving Soon": "即将下线",
    "Notice": "提示",
    "High": "高",
    "Medium": "中",
    "Low": "低",
    "Extra": "极高",
    "extra": "极高",
    "Max": "最大",
    "max": "最高",
    "Extra High": "极高",
    "extra high": "极高",
    "Thinking effort": "思考力度",
    "Controls how much time and quota the model spends reasoning before responding. Higher effort improves accuracy on hard problems, at the cost of slower responses and higher quota use.": "控制模型在回答前用于推理的时间和配额。力度越高，解决难题的准确率越高，但响应速度会变慢，消耗的配额也会增加。",
    "Build applications with the Gemini Interactions API and Live API, including text, image, video, and speech generation, managed agents, and real-time multimodal streaming.": "借助 Gemini Interactions API 与 Live API 构建应用程序，涵盖文本、图像、视频与语音生成，托管 Agent 以及实时多模态流式交互。",
    "Build applications with the Gemini Interactions API and Live API": "借助 Gemini Interactions API 与 Live API 构建应用程序",
    "Download": "下载",
    "Gemini 3.8 Flash High": "Gemini 3.8 Flash (高)",
    "Gemini 3.7 Flash Medium": "Gemini 3.7 Flash (中)",
    "Gemini 3.6 Flash Low": "Gemini 3.6 Flash (低)",
    "Gemini 3.1 Pro Low": "Gemini 3.1 Pro (低)",
    "Claude Sonnet 4.6 (Thinking)": "Claude Sonnet 4.6 (深度思考)",
    "Claude Opus 4.6 (Thinking)": "Claude Opus 4.6 (深度思考)",
    "GPT-OSS 120B (Medium)": "GPT-OSS 120B (中)",
    "Duplicate": "创建副本",
    "Share": "分享",
    "Export": "导出",
    "Clear History": "清除历史",
    "This plugin provides a specialized suite of skills for data engineers and database practitioners working on Google Cloud. It acts as an expert assistant, allowing you to use natural language prompts in your preferred coding agent to architect complex data pipelines, transform data with dbt, write Spark and BigQuery SQL notebooks, and orchestrate end-to-end workflows across GCP's data ecosystem.": "此插件为在 Google Cloud 上工作的数据工程师和数据库从业人员提供了专业 Skill 套件。它充当专家助手，让您可以在首选的编码 Agent 中使用自然语言提示来构建复杂的数据流水线、使用 dbt 转换数据、编写 Spark 和 BigQuery SQL 笔记本，并在 GCP 的数据生态系统中编排端到端工作流。",
    "This skill helps the agent generate or update orchestration pipeline definitions for Google Cloud Composer to initialize orchestration pipeline or update the orchestration definition for orchestration of various data pipelines, like dbt pipelines, notebooks, Spark jobs, Dataform, Python scripts or inline BigQuery SQL queries. This skill also helps deploy and trigger orchestration pipelines.": "此 Skill 可帮助 Agent 为 Google Cloud Composer 生成或更新编排流水线定义，以初始化编排流水线或更新各种数据流水线（如 dbt 流水线、笔记本、Spark 作业、Dataform、Python 脚本或内联 BigQuery SQL 查询）的编排定义。此 Skill 还有助于部署和触发编排流水线。",
    "Automations": "自动化",
    "automations": "自动化",
    "Automation": "自动化",
    "automation": "自动化",
    "New Automation": "新建自动化",
    "new automation": "新建自动化",
    "Create Automation": "创建自动化",
    "Scheduled Automations": "定时自动化",
    "Background Automations": "后台自动化",
    "Active Automations": "活跃自动化",
    "Automation Settings": "自动化设置",
    "Automations Settings": "自动化设置",
    "No automations": "暂无自动化",
    "No automations found": "未找到自动化",
    "Run Automation": "运行自动化",
    "Trigger Automation": "触发自动化",
    "Manage Automations": "管理自动化",
    "Installed": "已安装",
    "installed": "已安装",
    "Browse the Marketplace": "浏览插件市场",
    "browse the marketplace": "浏览扩展市场",
    "Find skills, agents, and more in the Marketplace.": "在插件市场中查找 skill、智能体等更多内容。",
    "Search customizations": "搜索自定义",
    "Skills & Rules": "Skill 与规则",
    "Built In": "内置",
    "Built-in": "内置",
    "Custom Agents": "自定义智能体",
    "Loading plugin": "正在加载插件",
    "This is a preview of the plugin's source. Nothing below is active until you install it.": "这是此插件源码的预览。在您安装之前，以下内容均未激活生效。",
    "Google Docs": "Google 文档",
    "Read, draft, and edit docs.": "阅读、起草和编辑文档。",
    "Read and write your Google Docs. Summarize any doc from its link, draft proposals and announcements in a new doc, and reply to and resolve open comments.": "阅读与编辑您的 Google 文档。通过链接总结任意文档内容，在新文档中起草提案与公告，并回复与解决未结评论。",
    "Read, create, edit, and manage Google Docs. Use when the user shares a docs.google.com URL, asks to summarize or extract content from a doc, wants a doc drafted, edited, formatted, or commented on, wants tables, images, or smart chips inserted, wants markdown imported or synchronized with a doc, or wants a doc exported. Requires a known document ID — use the gdrive skill to search for or locate documents. Don't use for Google Sheets, Slides, or Drive file management.": "读取、创建、编辑与管理 Google 文档。当用户分享 docs.google.com 链接、要求总结或提取文档内容、起草或修改文档排版评论、插入表格与图像智能芯片、导入导出 Markdown 时使用。",
    "Google Sheets": "Google 表格",
    "Read, write, and format spreadsheets.": "读取、编写和格式化电子表格。",
    "Read, create, edit, and manage Google Sheets spreadsheets. Use when the user shares a sheets.google.com URL, asks to summarize, inspect, or analyze spreadsheet data, wants sheets drafted, edited, formatted, cleared, or deleted, wants rows/columns inserted, appended, deleted, or sorted, wants cells updated, formulas added, charts created, or formatting applied, or wants CSV/tsv imported or synchronized with a sheet. Requires a known spreadsheet ID — use the gdrive skill to search for or locate spreadsheets. Don't use for Google Docs, Slides, or Drive file management.": "读取、创建、编辑与管理 Google 表格。当用户分享 sheets.google.com 链接、要求汇总分析表格数据、增删修改行列单元格、添加公式图表时使用。",
    "Google Slides": "Google 幻灯片",
    "Read, edit, and export presentations.": "阅读、编辑和导出演示文稿。",
    "Google Drive": "Google 云端硬盘",
    "Search, upload, download, and share files.": "搜索、上传、下载和共享文件。",
    "Google Calendar": "Google 日历",
    "Check availability, schedule events, and RSVP.": "查看空闲时间、安排活动日程并回复邀请。",
    "Connect to Google Workspace, including Docs, Sheets, Slides, Drive, Calendar, and Gmail.": "连接 Google Workspace，涵盖文档、表格、幻灯片、云端硬盘、日历和 Gmail。",
    "Search, read, draft, and send emails in Gmail.": "在 Gmail 中搜索、阅读、起草和发送电子邮件。",
    "Integration skill and tools for Google Maps Platform APIs": "用于 Google Maps Platform API 的集成 Skill 与工具套件",
    "Official plugin for Dart and Flutter that installs Flutter/Dart Skills, Rules, Custom Agents, and Dart MCP server for building natively compiled, visually stunning applications for mobile, web, desktop, and embedded devices from a single codebase": "Dart 与 Flutter 官方插件，提供 Flutter/Dart Skill、Rule、自定义 Agent 与 Dart MCP 服务器，支持从单一代码库构建适用于移动端、Web、桌面及嵌入式设备的原生编译精美应用。",
    "Prototype, build & run modern apps that users love with Firebase's backend, AI, and operational infrastructure.": "借助 Firebase 的后端、AI 和运维基础设施，原型设计、构建并运行深受用户喜爱的现代化应用程序。",
    "Curated collection of agent skills for science tasks.": "精选的面向科学计算与科研任务的 AgentSkill 套件。",
    "Agent skills, databases, and interactive viewers for scientific research.": "面向科学研究的 Agent 技能、数据库与交互式可视化工具。",
    "Science Overview": "科研概览",
    "Scientific Literature": "科学文献",
    "Structural Biology": "结构生物学",
    "Genomics": "基因组学",
    "Chemistry": "化学",
    "Mass Spectrometry": "质谱分析",
    "Using the Google Antigravity Python SDK to build AI agents": "使用 Google Antigravity Python SDK 构建 AI Agent",
    "Interactive guide to design and create a scheduled background automation. Use this skill when the user wants to create an automated or recurring scheduled task (e.g. \"summarize my emails every morning\", \"every Monday send me a to-do list\"). Also triggered by the /automation slash command.": "设计与创建后台定时自动化的指南。当用户需要创建定时或循环调度流程时使用（如“每天早上汇总邮件”、“每周一发送待办清单”），亦可通过 /automation 命令触发。",
    "Build, package, and debug MCP Apps for Antigravity: MCP server tools whose results render as interactive UI in the conversation, in the side pane, or full-page from the sidebar. Use when adding a UI to an MCP tool, building or theming the app itself, packaging it as a plugin, or debugging an app that doesn't render or behave as expected.": "构建、打包与调试 Antigravity 的 MCP 应用：将 MCP 服务器工具的返回结果渲染为对话内、侧边栏窗格或侧边栏全屏页面中的交互式界面。适用于为 MCP 工具添加 UI、构建或定制应用主题、将其打包为插件，或排查应用无法正常渲染及行为异常的问题。",
    "Migrates the user's MCP servers, skills, slash commands, subagents, and instruction files from other coding agents (Claude Code, Codex, Cursor, Gemini CLI) into one new Antigravity plugin. Use when the user wants to bring over, import, or migrate their setup or config from another agent or tool. Don't use for installing Marketplace plugins or authoring a new plugin from scratch (use the plugin skill).": "将用户的 MCP 服务器、Skill、斜杠命令、子 Agent 及指令文件从其他编程助手（Claude Code、Codex、Cursor、Gemini CLI）迁移并整合为一个新的 Antigravity 插件。当用户希望从其他助手或工具导入、迁移配置时使用；安装应用市场插件或从零编写新插件请使用 plugin 技能。",
    "(Preview & Quota Heavy) Run a swarm: several agents working in parallel on one task, each in its own conversation, collaborating through a shared message board. Use when the work splits into pieces that can be done at the same time, or when a second pair of eyes should check the first pair's work.": "（预览版 · 额度消耗较高）启动协作群（Swarm）：多个 Agent 在各自独立的对话中并行处理同一任务，并通过共享消息看板协同工作。适用于可拆分为多个并行子任务，或需要另一组视角复核已有成果的场景。",
    "How to write and run a dynamic workflow script with the `run_workflow` tool: a Python script that orchestrates many agents with `agent`, `parallel`, `pipeline`, and `phase`. Use when a task splits into many independent or staged pieces of agent work (fan out over files, modules, bugs, or review angles, then aggregate), or when the user asks for a workflow. Don't use for a single delegated task (use a subagent) or for legacy workflow files (see migrate-workflows).": "指导如何使用 `run_workflow` 工具编写并运行动态工作流脚本：通过 `agent`、`parallel`、`pipeline` 和 `phase` 编排多个 Agent 的 Python 脚本。适用于将任务拆分为多个独立或分阶段 Agent 子任务（按文件、模块、缺陷或评审视角扇出执行后再聚合），或用户明确要求使用工作流的场景。单个委派任务请用子 Agent，旧版工作流文件迁移请参见 migrate-workflows。",
    "ONLY for the native-swarm worker whose brief says it is the monitor. On a timer, it checks whether the whole swarm has stalled and calls on the one member who can unstick it. Coordinators and other workers: do not load this.": "仅限任务简报中指定为监控员（monitor）的原生协作群成员使用。它会定时检查整个协作群是否停滞，并唤醒能够推进阻塞环节的对应成员。协调器及其他成员请勿加载此 Skill。",
    "ONLY for the native-swarm worker whose brief says it is the narrator. It watches the board and keeps the facts behind the user's Overview (view.json) current. Coordinators and other workers: do not load this.": "仅限任务简报中指定为解说员（narrator）的原生协作群成员使用。它会持续关注消息看板，实时更新用户概览视图（view.json）背后的事实状态。协调器及其他成员请勿加载此 Skill。",
    "What the coordinator writes so the Swarm UI's Overview can show the swarm's goal, its groups of work and a screenshot timeline. Load it before you brief and add the first workers to a swarm.": "由协调器编写的内容，用于让 Swarm 界面的概览视图展示协作群目标、工作分组及截图时间线。请在向首批成员下达简报并添加进协作群之前加载此 Skill。",
    "How to manage and create plugins — namespaced bundles of skills, agents, rules, MCP servers and hooks that install, enable and disable as a single unit. Use this skill when the user wants to enable, disable, install or uninstall a plugin, when they want to create a new plugin, or when a new customization should be packaged into a plugin rather than left loose. Also triggered by the /plugin slash command. Don't use for the underlying customization system itself — discovery roots, loading priority, or authoring a standalone skill, agent, rule, hook or MCP server outside a plugin; see the customizations guide skill for those.": "管理与创建插件的指南——插件是将 Skill、Agent、Rule、MCP 服务器和 Hook 整合成具有独立命名空间的套件包，支持作为独立单元进行安装、启用与禁用。当用户需要管理插件、创建新插件或将扩展组件打包封装时使用。亦可通过 /plugin 斜杠命令触发。",
    "Build, package, run, and debug UI extensions for Antigravity: interactive web panels that render in the side pane, served by a Node.js sidecar using the built-in Sidecar SDK.": "构建、打包、运行与调试 Antigravity UI 扩展：在侧边窗格中渲染的交互式 Web 面板，由基于内置 Sidecar SDK 的 Node.js sidecar 提供服务。",
    "Discover UI plugin panels relevant to the current task and surface a one-click pill in chat to open (toggle) them in the side pane. Use when a running UI plugin's panel would help with what the user is doing, or right after the user enables a new UI plugin pane and a shortcut to open it is handy.": "发现与当前任务相关的 UI 插件面板，并在对话中提供一键展开胶囊按钮，以便在侧边窗格中快速切换显示。",
    "Guidelines for interacting with GitHub, prompting the user for approval when commands fail due to agent environment restrictions.": "与 GitHub 交互的操作准则，当命令因 Agent 环境限制执行失败时向用户申请授权。",
    "last prompt": "最新提示词",
    "Last week": "最近一周",
    "Last month": "最近一个月",
    "All time": "全部时间",
    "display": "显示",
    "Done.": "已完成。",
    "errored": "已出错",
    "Rejected": "已拒绝",
    "rejected": "已拒绝",
    "Waiting": "等待中",
    "waiting": "等待中",
    "Sent": "已发送",
    "sent": "已发送",
    "Sending": "正在发送",
    "sending": "正在发送",
    "Browser Actuation Permissions": "浏览器操作权限",
    "Browser Configuration Required": "需要配置浏览器",
    "Browser Subagent Viewer": "浏览器子智能体查看器",
    "Browser User Profile Path": "浏览器用户配置目录路径",
    "Browser actions": "浏览器操作",
    "New Browser": "新建浏览器",
    "Enable Browser Tools": "启用浏览器工具",
    "Deny setting up browser": "拒绝设置浏览器",
    "Allow remote debugging for this browser instance": "允许对此浏览器实例进行远程调试",
    "Allow/deny agent browser actuation access to specific URLs.": "允许或拒绝代理对特定 URL 的浏览器操作访问。",
    "Allow/deny agent read access to specific URLs or domains.": "允许/拒绝智能体读取特定 URL 或域名。",
    "Allow/deny agent command execution outside the sandbox.": "允许/拒绝智能体在沙箱外执行命令。",
    "Allow/deny specific terminal commands.": "允许/拒绝特定终端命令。",
    "Allow sandboxed commands to make network requests.": "允许沙箱内的命令发起网络请求。",
    "Open Google Chrome on the machine running Antigravity.": "在运行 Antigravity 的计算机上打开 Google Chrome。",
    "Open Link in External Browser": "在外部浏览器中打开链接",
    "Open with External Browser": "使用外部浏览器打开",
    "Open in Hub": "在 Hub 中打开",
    "Open in Antigravity IDE": "在 Antigravity IDE 中打开",
    "Open Antigravity IDE": "打开 Antigravity IDE",
    "Open IDE": "打开 IDE",
    "The Agent attempted to interact with some sites that are not allowlisted": "Agent 尝试与部分不在允许列表中的站点交互",
    "The agent was prevented from accessing some sites": "智能体被禁止访问某些网站",
    "Agent can retrieve console logs from the browser and return it for further processing.": "智能体可以从浏览器检索控制台日志并将其返回以供进一步处理。",
    "Agent can scroll on browser pages to access more content.": "智能体可以在浏览器页面上滚动以访问更多内容。",
    "Browser tools are disabled in the Antigravity Android desktop app.": "在 Antigravity Android 桌面应用中，浏览器工具已禁用。",
    "Browser tools are not available in the Antigravity Android desktop app.": "在 Antigravity Android 桌面应用中，浏览器工具不可用。",
    "Replace the default browser right-click menu with quick actions.": "将浏览器的默认右键菜单替换为快捷操作。",
    "Permissions granted by the host (camera, microphone, geolocation).": "由宿主机授予的权限（摄像头、麦克风、地理位置）。",
    "Add them to allow future interactions": "添加它们以允许后续交互",
    "Are you sure you want to delete": "确定要删除",
    "Are you sure you want to delete the": "确定要删除",
    "Create ABFS Workspace (Alpha)": "创建 ABFS 工作区（Alpha）",
    "Select ABFS Workspace (Alpha)": "选择 ABFS 工作区（Alpha）",
    "Create CitC Workspace": "创建 CitC 工作区",
    "Select CitC Workspace": "选择 CitC 工作区",
    "This is a CitC workspace (Fig share)": "这是一个 CitC 工作区（Fig 共享）",
    "Create a new project using normal folders and/or citc workspaces.": "使用普通文件夹和/或 CitC 工作区创建新项目。",
    "Your existing conversations in CitC are grouped under a": "你在 CitC 中的现有对话归类于",
    "Create Cog Workspace": "创建 Cog 工作区",
    "Select Cog Workspace": "选择 Cog 工作区",
    "Default Cog Branch / Ref": "默认 Cog 分支 / 引用",
    "Default Cog Repository": "默认 Cog 仓库",
    "Create a Fig shared workspace": "创建 Fig 共享工作区",
    "New Fig Share": "新建 Fig 共享",
    "New Fig Share?": "新建 Fig 共享？",
    "New Fig Workspace": "新建 Fig 工作区",
    "Run in a new jj workspace or Fig share": "在新的 jj 工作区或 Fig 共享中运行",
    "Start in a new Fig share (go/fig-shares)": "在新的 Fig 共享中开始",
    "Create a JJ worktree": "创建 JJ 工作树",
    "Previous Worktrees": "以往工作树",
    "Search past worktrees...": "搜索以往工作树…",
    "No previous worktrees": "暂无以往工作树",
    "Workspace + Worktree": "工作区 + 工作树",
    "Project + Worktree": "项目 + 工作树",
    "New Remote Project": "新建远程项目",
    "Create a project whose conversations run remotely.": "创建对话在云端远程运行的项目。",
    "Create a new project from one or more folders.": "从一个或多个文件夹创建新项目。",
    "New Workspace (Do not use for PII/NTK data)": "新建工作区（请勿用于 PII/NTK 数据）",
    "Files and resources in cloud workspaces": "云工作区中的文件与资源",
    "Workspace URI Switcher": "工作区 URI 切换器",
    "Workspace URI not found": "未找到工作区 URI",
    "Workspace URI to switch to": "要切换到的工作区 URI",
    "Workspace URI query parameter": "工作区 URI 查询参数",
    "Select or enter a workspace URI": "选择或输入工作区 URI",
    "Workspace CL Status": "工作区 CL 状态",
    "Workspace name can only contain letters, numbers, underscores, and dashes": "工作区名称只能包含字母、数字、下划线和连字符",
    "No workspaces found": "未找到任何工作区",
    "No workspaces open.": "未打开任何工作区。",
    "Search Recent Workspaces": "搜索最近的工作区",
    "Search past workspaces...": "搜索以往工作区…",
    "Select a workspace to save agent scripts to your workspace.": "选择工作区，以将 Agent 脚本保存到你的工作区。",
    "All Workspaces": "所有工作区",
    "This conversation is in a different workspace.": "此对话位于不同的工作区。",
    "This project is associated with a different workspace.": "此项目关联了不同的工作区。",
    "Your administrator has disabled MCP servers for this workspace.": "你的管理员已为此工作区禁用 MCP 服务器。",
    "No recommended skills found in workspace": "工作区中未找到推荐 Skill",
    "This skill is installed in your workspace": "此 Skill 已安装到你的工作区",
    "Configure workspace-specific permissions, resources, and customizations.": "配置工作区权限、资源与自定义。",
    "No environments found": "未找到环境",
    "Environment not found": "未找到环境",
    "Environment Status": "环境状态",
    "Environment name should contain only text characters and spaces": "环境名称只能包含文字字符和空格",
    "No project selected": "未选择项目",
    "No projects created": "尚未创建项目",
    "No project selected or project management not available.": "未选择项目或项目管理不可用。",
    "Search GoB repositories...": "搜索 GoB 仓库...",
    "Select or enter GoB repository...": "选择或输入 GoB 仓库...",
    "The branch was pushed to GitLab.": "分支已推送到 GitLab。",
    "The change was pushed to Gerrit.": "更改已推送到 Gerrit。",
    "The remote shared a link for this push.": "远程仓库为此推送分享了一个链接。",
    "No remote configured": "未配置远程仓库",
    "Not on a branch": "当前不在任何分支上",
    "Continue with SSO": "通过 SSO 继续",
    "Sign In with SSO": "通过 SSO 登录",
    "Use enterprise SSO": "使用企业 SSO",
    "Use this option if your administrator has provided you with a Google Cloud Workforce Identity Federation URL": "如果您的管理员向您提供了 Google Cloud 员工身份联合 URL，请使用此选项",
    "Workforce Identity Federation": "员工身份联合",
    "Workforce Identity Federation URL": "员工身份联合 URL",
    "Having trouble? Let us know": "遇到问题？请告诉我们",
    "Sign in required": "需要登录",
    "Sign-in required": "需要登录",
    "Not Signed In": "未登录",
    "No sign-in needed": "无需登录",
    "Log in": "登录",
    "Log in to Google Drive": "登录到 Google 云端硬盘",
    "Set up authentication": "设置身份验证",
    "This sign-in option is only available to invited teams.": "此登录选项仅对受邀团队开放。",
    "Your session has expired. Please log back in to continue.": "您的会话已过期。请重新登录以继续。",
    "Use Business Account": "使用企业账号",
    "Sign out of this server?": "要退出登录此服务器吗？",
    "You cannot sign out from Remote Control. Please sign out on your local application.": "你无法从远程控制登出，请在本地应用上登出。",
    "Show Remote Control QR code": "显示远程控制二维码",
    "Your credentials (gcert) are currently valid, but you can renew them if needed:": "你的凭证（gcert）当前有效，但如有需要可以续期：",
    "Refresh gcert Credentials": "刷新 gcert 凭据",
    "Your environment is active, but you can renew it if needed.": "你的环境已激活，但如有需要可以续期。",
    "Provide Google Cloud Project": "提供 Google Cloud 项目",
    "Your Antigravity use will be associated with provided project.": "您对 Antigravity 的使用将与所提供的项目关联。",
    "Manage and delete your data anytime": "随时管理和删除你的数据",
    "Security Notice & Data Use": "安全提示与数据使用说明",
    "Manage your conversations from the companion website.": "通过配套网页端管理您的本地对话。",
    "Account connected.": "账号已连接。",
    "Add account": "添加账号",
    "Go to Accounts": "前往“账号”",
    "Connected apps": "已连接的应用",
    "Connected Google Drive and GitHub resources": "已连接的 Google Drive 与 GitHub 资源",
    "No apps connected yet. Connect one from Marketplace.": "尚未连接任何应用。请从插件市场连接应用。",
    "No apps available.": "暂无可用应用。",
    "Select Google Drive files or folders": "选择 Google Drive 文件或文件夹",
    "Manage fine-grained permissions for GitHub.": "管理 GitHub 的精细权限。",
    "Issue creation": "创建 Issue",
    "Allow creating issues and grant access to specific issues.": "允许创建 Issue 并授予对特定 Issue 的访问权限。",
    "Allow opening pull requests and grant access to specific PRs.": "允许发起 Pull Request 并授予对特定 PR 的访问权限。",
    "Allow reading workflow runs (list, view, watch) across the whole repository.": "允许读取整个代码库中的工作流运行（列出、查看、监控）。",
    "Toggle this on to allow creating new issues.": "开启此开关即可允许创建新 Issue。",
    "Toggle this on to allow creating new pull requests.": "开启此开关即可允许创建新 Pull Request。",
    "Toggle this on to enable read access on contents.": "开启此开关即可启用内容的读取权限。",
    "Access grants": "访问授权",
    "Access rules": "访问规则",
    "No access": "无访问权限",
    "Add MCP Servers": "添加 MCP 服务器",
    "Delete MCP Server": "删除 MCP 服务器",
    "Loading MCP servers...": "正在加载 MCP 服务器…",
    "MCP Servers Disabled": "MCP 服务器已禁用",
    "Refresh MCP servers": "刷新 MCP 服务器",
    "Search MCP servers by name": "按名称搜索 MCP 服务器",
    "Search for MCP servers to add to your configuration": "搜索要添加到配置中的 MCP 服务器",
    "No MCP servers yet. Use Add to browse the store.": "暂无 MCP 服务器。请使用“添加”浏览商店。",
    "Use Add MCP to browse the store.": "请使用“添加 MCP”浏览商店。",
    "Ask the agent to diagnose and fix this server": "让智能体诊断并修复此服务器",
    "Delete server": "删除服务器",
    "This MCP server can no longer be configured.": "此 MCP 服务器已无法配置。",
    "MCP App": "MCP 应用",
    "MCP Authentication Error:": "MCP 身份验证错误：",
    "MCP Configuration Error:": "MCP 配置错误：",
    "MCP Install Error:": "MCP 安装错误：",
    "MCP Restart Error:": "MCP 重启错误：",
    "Plugin Operation Error:": "插件操作错误：",
    "Plugin update required": "需要更新插件",
    "Plugin metadata": "插件元数据",
    "Plugins, skills and MCP servers installed here. They run locally.": "此处安装的插件、Skill 和 MCP 服务器均在本地运行。",
    "You can also add or remove each plugin below.": "你也可以在下方添加或移除每个插件。",
    "This plugin requires authentication before the agent can use its tools.": "此插件需要先完成身份验证，智能体才能使用其工具。",
    "This plugin was force disabled.": "此插件已被强制停用。",
    "No plugins available in the marketplace.": "插件市场中暂无可用插件。",
    "No plugins match your search.": "没有符合您搜索条件的插件。",
    "No matching plugins found.": "未找到匹配的插件。",
    "No matching customizations found.": "未找到匹配的自定义。",
    "No matching resources found.": "未找到匹配的资源。",
    "No resources added yet.": "尚未添加任何资源。",
    "No resources available": "没有可用的资源",
    "No extensions available": "暂无可用扩展",
    "Skill deletion is not available.": "Skill 删除不可用。",
    "Skill download success": "Skill 下载成功",
    "Skills are instructions that extend what Agent can do.": "Skill 是用于扩展 Agent 能力的指令集。",
    "Active Skills": "活跃 Skill",
    "No skills available": "暂无可用 skill",
    "No skills loaded.": "未加载任何 Skill。",
    "Default Customizations": "默认自定义项",
    "No archived conversations": "暂无已归档对话",
    "No pinned conversations": "暂无固定的对话",
    "No conversations found": "未找到任何对话",
    "No matching conversations": "未找到匹配的对话",
    "Loading conversations...": "正在加载对话…",
    "Search conversations with": "搜索对话：",
    "Search conversations, commands, and code...": "搜索对话、命令和代码…",
    "Search tasks...": "搜索任务...",
    "Search automations...": "搜索自动化...",
    "Search file contents...": "搜索文件内容…",
    "Search in document...": "在文档中搜索...",
    "No more older messages": "没有更多较早的消息",
    "The conversation was compacted to fit within the context window.": "系统已压缩对话，以适应上下文窗口大小。",
    "The conversation was compacted while generating this response.": "生成此回答时，系统已压缩对话。",
    "The conversation could not be loaded because its data was not found.": "无法加载对话，因为未找到其数据。",
    "This conversation is not on disk. Delete it to remove it from your sidebar.": "此对话不在磁盘上。请将其删除，以便从边栏中移除。",
    "Conversation is not open in this Hub window": "此对话未在该 Hub 窗口中打开",
    "No agent client available to start conversation": "没有可用于启动对话的智能体客户端",
    "The new conversation has no ID": "新对话没有 ID",
    "New Conversation in Workspace": "在工作区中新建对话",
    "Share Conversation (Preview)": "分享对话（预览）",
    "Back to chat": "返回对话",
    "Conversation Telemetry": "对话遥测",
    "New: Per-Conversation Telemetry": "新功能：按对话独立控制遥测",
    "Enable telemetry in Settings before changing per-conversation telemetry.": "请先在“设置”中启用遥测，然后再更改单个对话的遥测设置。",
    "The task has not begun yet.": "任务尚未开始。",
    "The task is already done.": "任务已完成。",
    "Active Tasks & Conversations:": "进行中的任务和对话：",
    "Not scheduled": "未设置定时",
    "Start Automation": "启动自动化任务",
    "This automation is currently stopped. Events and stdout streams will appear here once started.": "此自动化任务当前已停止。启动后，事件和 stdout 流将显示在此处。",
    "This extension is currently stopped. Events and stdout streams will appear here once started.": "此扩展当前已停止。启动后，事件和标准输出流将显示在此处。",
    "Prompt to execute on schedule...": "输入定时执行的提示词...",
    "Prompt to run when triggered...": "触发时运行的提示词…",
    "Not suitable for Best-of-N": "不适合 Best-of-N",
    "This prompt is straightforward and does not need alternative comparisons.": "此提示词简单直接，无需进行其他对比。",
    "Submit & Reroll": "提交并重新生成",
    "Review plans and walkthroughs": "审查计划和变更回顾",
    "Review": "审查",
    "Agent Script": "智能体脚本",
    "New Agent Script": "新建智能体脚本",
    "Custom Agent Error:": "自定义智能体错误：",
    "The agent has a question for you:": "智能体有一个问题需要您回答：",
    "The agent has questions for you:": "智能体有多个问题需要您回答：",
    "The agent is waiting for your input.": "智能体正在等待您的输入。",
    "Model cannot be changed while the agent is running": "Agent 运行期间无法切换模型",
    "Permissions cannot be changed while the agent is running": "智能体正在运行时无法更改权限",
    "Error during tool execution": "执行工具时出错",
    "Error while running MCP tool": "运行 MCP 工具时出错",
    "Error while running command": "运行命令时出错",
    "Error while searching": "搜索时出错",
    "Error while searching filesystem": "搜索文件系统时出错",
    "Error while searching the web": "搜索网页时出错",
    "Error while semantic searching": "语义搜索时出错",
    "Error while viewing": "查看文件时出错：",
    "Error editing file": "编辑文件时出错",
    "Error viewing file": "查看文件时出错",
    "Error reading notebook": "读取 Notebook 时出错",
    "Error editing notebook": "编辑 Notebook 时出错",
    "Error parsing JSON:": "解析 JSON 时出错：",
    "Error fetching MCP prompt": "获取 MCP 提示词时出错",
    "Error fetching rules:": "获取规则时出错：",
    "Error occurred during import.": "导入时出错。",
    "Error while analyzing directory": "分析目录时出错",
    "Model Summarization Failed": "模型摘要生成失败",
    "Debug bundle uploaded!": "调试日志包已上传！",
    "Download the bundle manually and share it instead:": "手动下载日志包并进行分享：",
    "Configure hooks that run on agent lifecycle events.": "配置在智能体生命周期事件发生时运行的 Hook。",
    "Hook with this name already exists": "此名称的 Hook 已存在",
    "New hook name": "新 Hook 名称",
    "Delete command": "删除命令",
    "Edit permission target": "编辑权限目标",
    "Next: Review Permissions": "下一步：检查权限",
    "The agent auto-executes commands matched by an allow list entry.": "Agent 会自动执行匹配白名单的终端命令。",
    "The agent asks for permission before executing commands matched by a deny list entry.": "Agent 在执行匹配黑名单的命令前会询问权限。",
    "Terminal allowed commands are no longer supported": "已不再支持终端允许命令",
    "Terminal denied commands are no longer supported": "已不再支持终端拒绝命令",
    "New Terminal": "新建终端",
    "New Terminal Tab": "新建终端标签页",
    "No active terminals": "暂无活跃终端",
    "No active terminals. Click + to create one.": "暂无活动终端，点击 + 创建一个终端。",
    "Terminal input": "终端输入",
    "Terminal: Add to Chat": "终端：添加到聊天",
    "Terminal Disabled on Non-Corp Domains": "终端在非企业域名下已禁用",
    "Run (unsandboxed)": "运行（无沙盒）",
    "This command ran in the sandbox.": "此命令已在沙箱中运行。",
    "Run visibility": "运行可见性",
    "Tool visibility scope - who can access the tool.": "工具可见范围——谁可以访问该工具。",
    "Tool arguments": "工具参数",
    "Tool Output": "工具输出",
    "Custom Context Menus": "自定义右键菜单",
    "Context Menus": "上下文菜单",
    "Context Providers": "上下文提供程序",
    "Context usage": "上下文用量",
    "Code Context Items": "代码上下文项",
    "Toggle Between Light/Dark Themes": "切换浅色/深色主题",
    "Toggle Maximize Auxiliary Pane": "最大化/还原辅助面板",
    "Maximize Width": "最大化宽度",
    "Minimize Width": "最小化宽度",
    "Open side-by-side view": "打开并排视图",
    "Show in Sidebar": "在边栏中显示",
    "Go Back in Pane": "在面板中后退",
    "Go Forward in Pane": "在面板中前进",
    "Reset NUX": "重置新手引导",
    "Reset State": "重置状态",
    "Reset zoom (0)": "重置缩放 (0)",
    "Reload Window": "重新加载窗口",
    "Reload": "重新加载",
    "Open Trajectory Debug View": "打开轨迹调试视图",
    "Open extracted DOM in editor": "在编辑器中打开提取的 DOM",
    "Open allowlist": "打开白名单",
    "Download PDF": "下载 PDF",
    "Export as PDF": "导出为 PDF",
    "Download SVG": "下载 SVG",
    "Save Image": "保存图片",
    "Save Video": "保存视频",
    "Copy Image Address": "复制图片地址",
    "Leave a comment": "输入评论",
    "Add Comment": "添加评论",
    "No comments yet": "暂无评论",
    "File Comments": "文件评论",
    "Diff Comments": "差异评论",
    "Artifact Comments": "产物评论",
    "Artifact Viewer": "产物查看器",
    "Artifact updated by agent": "智能体已更新产物",
    "Artifact URL not found": "未找到产物 URL",
    "No artifacts generated": "尚未生成产物",
    "File Explorer": "文件资源管理器",
    "File Viewer": "文件查看器",
    "Files Changed": "已更改的文件",
    "Files modified by the agent in this conversation": "智能体在此对话中修改的文件",
    "No file changes": "暂无文件更改",
    "No changes to review": "没有可审查的更改",
    "No branches": "无分支",
    "No commits to push": "没有可推送的提交",
    "No commit message was generated": "未生成提交消息",
    "Select branch": "选择分支",
    "Branch / Ref": "分支 / 引用",
    "All Files": "所有文件",
    "No files or folders found": "未找到任何文件或文件夹",
    "No folders added yet.": "尚未添加任何文件夹。",
    "Select a folder.": "选择文件夹。",
    "Copy the folder elsewhere first if you might want it back.": "如果日后可能需要恢复，请先将该文件夹复制到其他位置。",
    "Are you sure you want to delete this hook card?": "确定要删除此 Hook 卡片吗？",
    "Edit title": "编辑标题",
    "Edit task title": "编辑任务标题",
    "Add label": "添加标签",
    "Add label for": "添加标签至",
    "Add files": "添加文件",
    "Add a message...": "添加消息…",
    "Add screenshot to conversation": "将屏幕截图添加到对话",
    "Audio file size exceeds 20MB limit": "音频文件大小超过 20MB 上限",
    "Text file size exceeds 1MB limit": "文本文件大小超过 1MB 上限",
    "Image preview not available": "图片预览不可用",
    "Audio File": "音频文件",
    "Audio attachment": "音频附件",
    "Image attachment": "图片附件",
    "Text attachment": "文本附件",
    "File attachment": "文件附件",
    "Text Selection": "文本选择",
    "Continue": "继续",
    "Accept and continue": "接受并继续",
    "Next": "下一步",
    "Previous": "上一步",
    "Save & Continue": "保存并继续",
    "Save Configuration": "保存配置",
    "Confirm & Save": "确认并保存",
    "Confirm": "确认",
    "Apply": "应用",
    "Change": "更改",
    "Clear": "清除",
    "Configure": "配置",
    "Connect": "连接",
    "Disable": "停用",
    "Enable": "启用",
    "Disconnect": "断开连接",
    "Install": "安装",
    "Manage": "管理",
    "Restart": "重启",
    "Restore": "恢复",
    "Retry": "重试",
    "Try Again": "重试",
    "Not now": "暂不",
    "Not set": "未设置",
    "Not configured": "未配置",
    "Not connected": "未连接",
    "Unavailable": "不可用",
    "Not available": "不可用",
    "Optional": "可选",
    "This field is required": "此字段为必填项",
    "Show Error": "显示错误",
    "Hide Error": "隐藏错误",
    "Hide tools": "隐藏工具",
    "Bold": "加粗",
    "Italic": "斜体",
    "Underline": "下划线",
    "Error ID:": "错误 ID：",
    "Error Loading Models": "加载模型时出错",
    "No Models Available": "暂无可用模型",
    "No Model Selected": "未选择模型",
    "Select Model to Send Message": "选择模型以发送消息",
    "Select a model using the model selector in the input box": "请使用输入框中的模型选择器选择模型",
    "Select another model": "选择其他模型",
    "Edit Model": "编辑模型",
    "Edit Custom Model": "编辑自定义模型",
    "Model URL": "模型 URL",
    "Model URL info": "模型 URL 信息",
    "Custom models are only supported on Linux machines.": "自定义模型仅支持 Linux 机器。",
    "Your quota for this model is running low.": "您使用此模型的配额即将用完。",
    "Your AI credits balance is too low to continue.": "您的 AI 点数余额不足，无法继续。",
    "No quota information available.": "暂无配额信息。",
    "New models have been enabled for you!": "已为您启用新模型！",
    "This request is not well-suited for parallel Best-of-N generation.": "此请求不太适合进行并行 Best-of-N 生成。",
    "Custom agents are not available in Best of N mode.": "自定义 Agent 在 Best of N 模式下不可用。",
    "No model specified for Battle Mode, falling back to use current selected model": "未为 Battle Mode 指定模型，将回退使用当前所选模型",
    "Code search is not available.": "代码搜索不可用。",
    "No internet. Agent features may not work.": "无网络连接。智能体功能可能无法正常使用。",
    "Agent sound playback blocked.": "Agent 语音播放被阻止。",
    "Start Voice Recording": "开始录音",
    "Start Live Chat": "开启 Live 对话",
    "End Live chat": "结束 Live 对话",
    "Voice mode in progress": "语音模式进行中",
    "Live chat in progress": "Live 对话进行中",
    "The voice Jetski speaks with.": "Agent 发音的声音风格。",
    "Next voice": "下一个语音",
    "Previous voice": "上一个语音",
    "Not supported.": "不支持。",
    "Not implemented": "未实现",
    "Request aborted": "请求已中止",
    "Request timed out": "请求超时",
    "No results": "未找到结果",
    "No results found": "未找到结果",
    "Size": "大小",
    "Open in Cider": "在 Cider 中打开",
    "Manifest Changes": "清单变更",
    "Live chat": "Live 对话",
    "Mute Live Chat Mic": "静音实时对话麦克风",
    "Unmute Live Chat Mic": "取消静音实时对话麦克风",
    "Voice": "语音",
    "Microphone": "麦克风",
    "Input device for voice mode.": "语音模式的音频输入设备。",
    "Voice volume": "语音音量",
    "Choose Antigravity's Voice": "选择 Antigravity 的语音",
    "Choose Jetski's Voice": "选择 Jetski 语音",
    "Voices": "语音",
    "Clear and friendly": "清晰亲切",
    "Confident and clear": "自信清晰",
    "Warm and engaging": "温暖生动",
    "Warm and approachable": "温暖亲和",
    "Deep and velvety": "低沉柔和",
    "Light and precise": "轻盈精准",
    "later.": "中更改此设置。",
    "You can change this in Settings later.": "您可以稍后在设置中更改此设置。",
    "Use": "使用",
    "Use Fola": "使用 Fola",
    "Use Arlo": "使用 Arlo",
    "Use Cleo": "使用 Cleo",
    "Use Finn": "使用 Finn",
    "Use Gero": "使用 Gero",
    "Use Lora": "使用 Lora",
    "Use Neno": "使用 Neno",
    "Use Olin": "使用 Olin",
    "Use Tari": "使用 Tari",
    "Google Chat": "Google Chat",
    "fn · target": "fn · 目标",
    "Malformed Worker RPC batch entry: id must be a finite number": "Worker RPC 批处理条目格式错误：id 必须为有限数字",
    "Malformed Worker RPC call: method must be a non-empty string": "Worker RPC 调用格式错误：method 必须为非空字符串",
    "Commands outside sandbox": "沙箱外命令",
    "Enable sandbox mode": "启用沙箱模式",
    "Enable terminal sandbox": "启用终端沙盒",
    "Computer": "本机",
    "Input Box": "输入框",
    "Choose which key sends a message in the chat composer.": "选择在对话输入框中用于发送消息的按键。",
    "Enter to send": "按 Enter 键发送",
    "Orchestrator": "Orchestrator",
    "Offloads routine steps to a faster executor. Same quality, fewer tokens used.": "将常规步骤交由更快的执行器处理。质量不变，消耗的 token 更少。",
    "Orchestrator Settings": "Orchestrator 设置",
    "Choose the models Orchestrator uses. A larger, smarter orchestrator model with a faster, cheaper executor gives high quality for fewer tokens.": "选择 Orchestrator 使用的模型。将规模更大、更智能的 Orchestrator 模型与速度更快、成本更低的执行器搭配使用，可用更少的 token 获得高质量结果。",
    "Orchestrator Model": "Orchestrator 模型",
    "Plans the work, makes design decisions, and reviews the result. Pick a top-tier model. You can also pick one per conversation from the Orchestrator row in the model menu.": "负责规划任务、制定设计决策并审核结果。请选择顶级模型。您也可以从模型菜单的“Orchestrator”行中为每个对话单独选择模型。",
    "Executor Model": "执行器模型",
    "Carries out the plan: searches, edits, builds, and tests. Pick a faster, cheaper model.": "负责执行计划：搜索、编辑、构建与测试。建议选择更快速、更经济的模型。",
    "7 days": "7 天",
    "14 days": "14 天",
    "21 days": "21 天",
    "Any time": "不限时间",
    "Add a note or condition...": "添加备注或条件...",
    "Edits the conversation title": "编辑对话标题",
    "Instead of queueing, try asking the agent to do something after the current task.": "与其排队等待，不妨试试让智能体在当前任务完成后再执行后续操作。",
    "Tell the agent what to do instead...": "告诉 Agent 改为执行什么操作...",
    "New conversation button": "“新建对话”按钮",
    "Reply": "回复",
    "Unsent draft": "未发送的草稿",
    "Customize Sidebar": "自定义边栏",
    "View archived in the sidebar (![tune](icon://tune) Customize Sidebar).": "可在侧边栏中查看已归档对话 (![tune](icon://tune) 自定义侧边栏)。",
    "Idle Conversations": "空闲对话",
    "Last Activity": "最近活动",
    "Manual Order": "手动排序",
    "Needs Input": "需要输入",
    "Show 5": "显示 5 条",
    "Show 10": "显示 10 条",
    "Show Automation Conversations": "显示自动化对话",
    "Show Plugin Conversations": "显示插件对话",
    "Select Sidebar Item 1": "选择侧边栏第 1 项",
    "Select Sidebar Item 2": "选择侧边栏第 2 项",
    "Select Sidebar Item 3": "选择侧边栏第 3 项",
    "Select Sidebar Item 4": "选择侧边栏第 4 项",
    "Select Sidebar Item 5": "选择侧边栏第 5 项",
    "Select Sidebar Item 6": "选择侧边栏第 6 项",
    "Select Sidebar Item 7": "选择侧边栏第 7 项",
    "Select Sidebar Item 8": "选择侧边栏第 8 项",
    "Select Sidebar Item 9": "选择侧边栏第 9 项",
    "Command setup script": "命令设置脚本",
    "Default workspace VCS": "默认工作区版本控制",
    "Sync JJ worktrees to head": "将 JJ 工作树同步到最新版本",
    "Failed to create automation.": "未能创建自动化任务。",
    "New automation": "新建自动化任务",
    "Failed to reload PDF in place:": "原位重新加载 PDF 失败：",
    "No sign-in required. This app is ready to use.": "无需登录。此应用已就绪，可以使用。",
    "UI Plugins": "UI 插件",
    "not installed": "未安装",
    "Run Jetski Live on the ELMO composite voice actor.": "使用 ELMO 复合语音演员运行 Jetski Live。",
    "Message this chat": "向此对话发送消息",
    "Write a message": "写消息",
    "Close message": "关闭消息",
    "Drop to attach": "拖放即可附加",
    "Failed to capture screenshot": "截取屏幕失败",
    "Attached context": "已附带的上下文",
    "Markdown view mode": "Markdown 视图模式",
    "Drag to move": "拖动即可移动",
    "Drive": "云端硬盘",
    "Uploads logs, settings, conversation summaries, and voice call traces to your Drive.": "将日志、设置、对话摘要与语音通话轨迹上传至您的 Google 云端硬盘。",
    "Used for:": "用于：",
    "To switch accounts, sign out in the": "如需切换账号，请前往",
    "Accounts tab": "账号标签页",
    "Owner": "所有者",
    "Resume environment": "恢复环境",
    "Resume it to load this file.": "请恢复环境以加载此文件。",
    "Resume it to open a new terminal. Anything that was running in this one has stopped.": "恢复后即可打开新终端。此前在此终端中运行的所有内容均已停止。",
    "Change details unavailable": "变更详情不可用",
    "Other Workspaces": "其他工作区",
    "Create a new Piper workspace from your initial prompt. Customize in General Settings, under Advanced.": "根据您的初始提示词创建新的 Piper 工作区。可在“常规设置 - 高级”中进行自定义。",
    "VCS used when creating a new CitC workspace, including workspaces generated based off your initial prompt.": "创建新 CitC 工作区（包括根据初始提示词生成的工作区）时使用的版本控制系统。",
    "When enabled, the values below replace the auto-detected OS, host, and user type used for feature gating.": "启用后，下方的值将替换用于功能控制的自动检测操作系统、宿主环境和用户类型。",
    "You can change this in": "您可以在此更改：",
    "Opening page": "正在打开网页",
    "Going back": "正在后退",
    "Going forward": "正在前进",
    "Reloading page": "正在重新加载网页",
    "Pressing key": "正在按下按键",
    "Scrolling down": "正在向下滚动",
    "Selecting option": "正在选择选项",
    "Switching tabs": "正在切换标签页",
    "Automatically decide if commands run.": "自动决定是否运行命令。",
    "Complete Onboarding Step": "完成引导步骤",
    "Chief of Staff": "参谋长",
    "Open Image in New Tab": "在新标签页中打开图片",
    "Dev mode: Localhost server automatically detected": "开发模式：已自动检测到 localhost 服务器",
    "Agent Host Address": "Agent 主机地址",
    "Path to the Chrome/Chromium executable. Leave empty for auto-detection.": "Chrome/Chromium 可执行文件路径。留空则自动检测。",
    "Absolute path to the Chrome/Chromium executable": "Chrome/Chromium 可执行文件的绝对路径",
    "A nickname for identifying this application in the companion website. Changing this will restart the connection.": "用于在配对网站中标识此应用程序的昵称。更改此项将重启连接。",
    "Default Workspace VCS": "默认工作区版本控制系统",
    "Sync JJ Worktrees to Head": "将 JJ 工作树同步至 HEAD",
    "Sync newly created JJ worktrees to head when starting a conversation.": "在开始对话时，将新创建的 JJ 工作树同步至最新 HEAD。",
    "Use full VCS clones for Best of N": "在 Best of N 中使用完整 VCS 克隆",
    "Use full Git clones for Best of N": "为 Best of N 使用完整 Git 克隆",
    "Gemini Enterprise": "Gemini 企业版",
    "Managed by Enterprise Gateway": "由 Enterprise Gateway 管理",
    "Dynamic code evaluation is disabled in isolated script worker": "隔离脚本 Worker 中已禁用动态代码求值",
    "Worker environment lockdown failed": "Worker 环境锁定失败",
    "Invalid script body": "无效的脚本内容",
    "Worker sandbox host document is unavailable": "Worker 沙箱宿主文档不可用",
    "Worker sandbox host root element is unavailable": "Worker 沙箱宿主根元素不可用",
    "Worker execution error": "Worker 执行出错",
    "No onupdatemodelcontext handler set": "未设置 onupdatemodelcontext 处理器",
    "No oncalltool handler set": "未设置 oncalltool 处理器",
    "Tool calls are not supported by this host": "此宿主环境不支持工具调用",
    "Too many concurrent tool calls": "并发工具调用过多",
    "Model context updates are not supported here": "此处不支持模型上下文更新",
    "Host did not answer storage request within 2000ms": "宿主未在 2000 毫秒内响应存储请求",
    "Outside of Project": "不在项目中",
    "Project General": "项目常规",
    "Current workspace": "当前工作区",
    "Available workspaces": "可用工作区",
    "Customization": "自定义项",
    "Customizations & Skills": "自定义与 Skill",
    "Skills & Customizations": "Skill 与自定义",
    "Installed Skills": "已安装 Skill",
    "Recommended Skills": "推荐 Skill",
    "Bundles": "组合包",
    "Hook": "Hook",
    "MCP": "MCP 服务",
    "Configured servers": "已配置的服务器",
    "UI Extensions": "UI 扩展",
    "Extensions": "扩展程序",
    "Accounts": "账号",
    "Signed-in accounts": "已登录的账号",
    "Application": "应用",
    "Apps": "应用",
    "GitHub Permissions": "GitHub 权限",
    "GitHub Policies": "GitHub 策略",
    "Models Tab": "模型标签页",
    "Usage": "用量",
    "Quota": "配额",
    "Feedback": "反馈",
    "Click to Open Docs": "点击打开文档",
    "About": "关于",
    "re out of model quota. Antigravity will always use your model quota first before using AI credits.": "开启后，当您的模型配额耗尽时，Antigravity 将使用您的 AI 积分继续响应模型请求。系统始终优先消耗模型配额，随后才会使用 AI 积分。",
    "See Activity": "查看活动记录",
    "Get More AI Credits": "获取更多 AI 点数",
    "Daily Limit Remaining": "今日剩余额度",
    "Monthly Limit Remaining": "本月剩余额度",
    "Claude and GPT Weekly Limit": "Claude 与 GPT 本周额度",
    "Claude and GPT Five Hour Limit": "Claude 与 GPT 5 小时额度",
    "AI Credits Used to Generate Response": "已使用 AI 点数生成回答",
    "ve exceeded your model quota. Keep track of your current AI Credits in the": "当超出模型配额时将使用 AI 积分。您可以在此查看当前积分余额：",
    "Pay As You Go": "随用随付",
    "Pay only for the tokens you use, billed through Agent Platform (formerly Vertex AI).": "仅为您实际使用的 Token 付费，通过 Agent Platform（原 Vertex AI）计费。",
    "Ask anything, @ to mention": "随时提问，@ 可提及",
    "Message subagent, @ to mention, / for actions": "向子智能体发送消息，@ 可提及，/ 可执行操作",
    "Message subagent, @ to mention": "向子智能体发送消息，@ 可提及",
    "Enter a prompt for the agent to run...": "请输入供智能体运行的提示词…",
    "Initializing...": "正在初始化...",
    "Background Tasks": "后台任务",
    "Background Task": "后台任务",
    "Background Task Output": "后台任务输出",
    "Child Subagent": "子 Agent",
    "Parent Conversation": "父对话",
    "Root Conversation": "根对话",
    "Modified Files": "已修改的文件",
    "Code Change Summary": "代码更改摘要",
    "Files": "文件",
    "Recent Files": "最近文件",
    "Virtual File Viewer": "虚拟文件查看器",
    "Directory Viewer": "目录查看器",
    "Terminals": "终端",
    "Standalone Terminals": "独立终端",
    "Active Browser pages": "活动浏览器页面",
    "Preview": "预览",
    "Web Preview": "网页预览",
    "Embedded web preview": "嵌入式网页预览",
    "Comments": "评论",
    "Comment": "评论",
    "File Diff Comments": "文件差异评论",
    "Changes": "更改",
    "Staged Changes": "已暂存的更改",
    "Full Logs": "完整日志",
    "Console logs": "控制台日志",
    "Errors": "错误",
    "Full Error": "完整错误信息",
    "Warning": "警告",
    "Info": "信息",
    "Activity": "活动",
    "History": "历史",
    "Home": "首页",
    "Go to Home": "前往首页",
    "Inspector": "检查器 (Inspector)",
    "Timeline": "时间线",
    "Trajectory": "执行轨迹",
    "Add": "添加",
    "Added to allowlist": "已添加到白名单",
    "Adding...": "正在添加…",
    "Accept": "接受",
    "Accept all": "全部接受",
    "Reject all": "全部拒绝",
    "Decline": "拒绝",
    "Always Allow": "始终允许",
    "Always run": "始终运行",
    "Ask first": "先询问",
    "Block": "阻止",
    "Blocked": "已阻止",
    "Ignore": "忽略",
    "Proceed Anyway": "仍然继续",
    "Proceed with Plan": "继续执行计划",
    "Cancel (Ctrl+D)": "取消 (Ctrl+D)",
    "Cancel Questionnaire and Stop the Agent": "取消问卷并停止智能体",
    "Skip": "跳过",
    "Skip All": "全部跳过",
    "Skipped": "已跳过",
    "Skipping...": "正在跳过...",
    "Submitting...": "正在提交…",
    "Saved": "已保存",
    "Saving...": "正在保存…",
    "Got it": "知道了",
    "Close (Esc)": "关闭 (Esc)",
    "Close (Escape)": "关闭 (Esc)",
    "Open": "打开",
    "Open Folder (Interactive)": "打开文件夹（交互式）",
    "Open Diff": "打开差异",
    "Open URL": "打开 URL",
    "Open preview in embedded pane": "在内嵌预览面板中打开",
    "Go to global settings": "前往全局设置",
    "Create": "创建",
    "Creating environment...": "正在创建环境…",
    "Creating terminal...": "正在创建终端...",
    "New": "新",
    "new": "新",
    "New Workspace": "新建工作区",
    "New Editor Window": "新建编辑器窗口",
    "Drop to add to group": "拖放以添加到分组",
    "Delete": "删除",
    "Remove": "移除",
    "Removing...": "正在移除…",
    "Archive / Restore": "归档 / 恢复",
    "Archived": "已归档",
    "Only Archived": "仅限已归档",
    "Only Unread": "仅限未读",
    "Only Automations": "仅限自动化",
    "Only Scheduled": "仅计划任务",
    "Pin Entire Project": "固定整个项目",
    "Unpin Entire Project": "取消置顶整个项目",
    "Auto Pin": "自动固定",
    "Mark All as Read": "全部标记为已读",
    "Mark This Conversation as Read": "将此对话标记为已读",
    "Mark This Conversation as Unread": "将此对话标记为未读",
    "Creating Fork...": "正在创建 Fork…",
    "Side-by-Side": "并排视图",
    "Side-by-side layout": "并排布局",
    "Stacked": "堆叠视图",
    "Stacked layout": "堆叠布局",
    "Generating Link": "正在生成链接",
    "Edit Config": "编辑配置",
    "Copied to clipboard": "已复制到剪贴板",
    "Path copied!": "路径已复制！",
    "Copy thinking": "复制思考过程",
    "Copied error": "已复制错误",
    "Cut": "剪切",
    "Paste": "粘贴",
    "Undo": "撤销",
    "Select": "选择",
    "Select...": "选择…",
    "Multi-select": "多选",
    "Clear search (Esc)": "清除搜索 (Esc)",
    "Reset": "重置",
    "Start": "启动",
    "Started": "已启动",
    "Pause": "暂停",
    "Resume": "恢复",
    "Queue Message": "将消息加入队列",
    "Sent!": "已发送！",
    "Reconnect": "重新连接",
    "Customize Sections": "自定义分区",
    "Customize Global Skills": "自定义全局 Skill",
    "Installing": "正在安装",
    "Uninstalling...": "正在卸载…",
    "Update": "更新",
    "Enabling...": "正在启用…",
    "Uploads": "已上传的文件",
    "Browse": "浏览",
    "Last Used": "上次使用",
    "Custom Order": "自定义排序",
    "Unfold code block": "展开代码块",
    "Hide": "隐藏",
    "See Plans": "查看方案",
    "Dismiss": "忽略",
    "Dismissed": "已关闭",
    "Dismiss Tip": "关闭提示",
    "Dismiss error": "关闭错误提示",
    "Dismiss notification": "关闭通知",
    "Dismiss toast": "忽略提示",
    "Previous Match (Shift+Enter)": "上一个匹配项 (Shift+Enter)",
    "Next Match (Enter)": "下一个匹配项 (Enter)",
    "Match Case (Aa)": "区分大小写 (Aa)",
    "Match case": "区分大小写",
    "Match Whole Word (ab)": "全字匹配 (ab)",
    "Match whole word": "全字匹配",
    "Use Regular Expression (.*)": "使用正则表达式 (.*)",
    "Use regular expression": "使用正则表达式",
    "Zoom": "缩放",
    "Zoom in (+)": "放大 (+)",
    "Zoom out (-)": "缩小 (-)",
    "Zoom to Fit": "缩放以适应",
    "Fit to Page": "适合页面",
    "More": "更多",
    "More toolbar actions": "更多工具栏操作",
    "Options": "选项",
    "Fullscreen (f)": "全屏 (f)",
    "Exit fullscreen (f)": "退出全屏 (f)",
    "Record Audio": "录制音频",
    "Recording": "正在录音",
    "Capture Screenshot": "截取屏幕截图",
    "Taking Screenshot": "正在截屏",
    "Took Screenshot": "已截屏",
    "Screenshot": "截图",
    "Screen Recording": "屏幕录制",
    "Quote": "引用",
    "Quote Selection": "引用所选内容",
    "Insert in Terminal": "插入到终端",
    "Thought Process": "思考过程",
    "Planning": "规划中",
    "Processing": "处理中",
    "Building": "构建中",
    "Testing": "测试中",
    "Starting": "正在启动",
    "Stopped": "已停止",
    "Ready": "就绪",
    "In Progress": "进行中",
    "Waiting for your input": "正在等待您的输入",
    "Needs Attention": "需要关注",
    "Needs re-auth": "需要重新验证",
    "Needs reconnect": "需要重新连接",
    "Blocked, needs input": "已阻止，需要输入",
    "Confirmation required to execute this step": "需要确认才能执行此步骤",
    "Subagent ended": "子智能体已结束",
    "View child subagents": "查看子 Agent",
    "Queued Messages": "排队消息",
    "Queued messages": "排队消息",
    "Message queued.": "消息已加入队列。",
    "Sends after agent finishes working": "智能体完成工作后发送",
    "Autonomous Mode": "自主模式",
    "Best of N Models": "Best of N 模型",
    "Voice on": "语音已开启",
    "Start voice": "开启语音",
    "End voice": "结束语音",
    "Pro": "Pro",
    "Flash": "Flash",
    "Flash Lite": "Flash Lite",
    "Fix with Agent": "使用智能体修复",
    "Migrate with Agent": "使用智能体迁移",
    "No conversations available": "暂无可用对话",
    "No background tasks": "暂无后台任务",
    "No subagents": "暂无子智能体",
    "No links": "暂无链接",
    "No uploads": "暂无已上传文件",
    "No Custom Agents or Plugins": "暂无自定义 Agent 或插件",
    "No browser pages open": "没有打开的浏览器页面",
    "No logs available.": "暂无可用日志。",
    "No data available": "暂无可用数据",
    "No token data available.": "暂无 token 数据。",
    "No description": "无描述",
    "No description available": "暂无描述",
    "Empty directory": "空目录",
    "Empty log": "日志为空",
    "Empty message": "空消息",
    "Loading": "正在加载",
    "Connecting to language server...": "正在连接语言服务器...",
    "Connecting to terminal...": "正在连接到终端…",
    "Scanning skills config file...": "正在扫描 Skill 配置文件...",
    "Resolving permissions...": "正在解析权限…",
    "Resolving...": "正在解析…",
    "Commit": "提交",
    "Push": "推送",
    "Remote branches": "远程分支",
    "Staged": "已暂存",
    "Unstage change": "取消暂存更改",
    "Discard": "放弃",
    "Include unstaged changes": "包含未暂存的更改",
    "Added (Staged)": "已添加（已暂存）",
    "Modified": "已修改",
    "Renamed": "已重命名",
    "Untracked (Unstaged)": "未跟踪（未暂存）",
    "Uncommitted": "未提交的更改",
    "Issues": "Issues",
    "Repositories": "代码库",
    "Sandbox Allow Network": "沙箱允许网络访问",
    "Auto-Open Edited Files": "自动打开已编辑文件",
    "Auto-Expand Changes Overview": "自动展开变更概览",
    "Explain and Fix in Current Conversation": "在当前对话中解释并修复",
    "Open Agent panel on window reload": "重新加载窗口时打开 Agent 面板",
    "Notification Preferences": "通知偏好设置",
    "Chime volume": "提示音音量",
    "Strict Mode": "严格模式",
    "Permission Details": "权限详情",
    "Execute JavaScript Policy": "执行 JavaScript 策略",
    "Chrome Binary Path": "Chrome 可执行文件路径",
    "Browser CDP Port": "浏览器 CDP 调试端口",
    "Site Allowlist": "网站白名单",
    "Allowed Domains": "允许的域名",
    "Denied Sites": "拒绝访问的网站",
    "Dark preview": "深色主题预览",
    "Light preview": "浅色主题预览",
    "Execution": "执行设置",
    "Type": "类型",
    "and select": "并选择",
    "Fill": "填充",
    "Slow": "平缓",
    "The agent never asks for review. This maximizes the autonomy of the agent, but also has the highest risk of the agent operating over unsafe or injected artifact content.": "Agent 从不请求审查。这能最大化 Agent 的自主性，但也有更高的安全风险。",
    "Color": "颜色",
    "Suggestions in Editor": "编辑器内代码补全建议",
    "Highlight After Accept": "接受补全后高亮文本",
    "Tab Gitignore Access": "允许 Tab 访问 .gitignore 文件",
    "Include Jetski Default Customizations": "包含内置默认自定义项",
    "Skill Custom Paths": "自定义 Skill 目录路径",
    "Update Available": "有可用的更新",
    "App update required": "需要更新应用",
    "Version": "版本",
    "Remote Control Instances": "远程控制实例",
    "Remote Control link": "远程控制链接",
    "Get started with Remote Control": "开始使用远程控制",
    "Device Name": "设备名称",
    "Nickname": "设备昵称",
    "Local Windows environment": "本地 Windows 环境",
    "Telemetry": "遥测",
    "Console Telemetry": "控制台遥测",
    "Print telemetry to the console": "将遥测数据输出到控制台",
    "Working with sensitive data? You can now disable telemetry on a per-conversation basis.": "正在处理敏感数据？您现在可以按单个对话禁用遥测上传。",
    "Debug (Enabled)": "调试（已启用）",
    "Debug (Disabled)": "调试（已禁用）",
    "Custom Flags": "自定义标志",
    "Feature Environment Override": "功能环境覆盖",
    "Override feature environment": "覆盖功能环境",
    "Operating System": "操作系统",
    "Host": "主机",
    "Binary": "二进制类型",
    "User Type": "用户类型",
    "File Access": "文件访问",
    "Unsandboxed commands": "沙箱外命令",
    "Execute URLs": "执行 URL",
    "Admin escalation": "管理员提权",
    "Access": "访问",
    "Runs on this computer": "在此计算机上运行",
    "Runs in the cloud": "在云端运行",
    "On this computer": "在此计算机上",
    "This computer": "本机",
    "Cloud": "云端",
    "Use Global Settings": "使用全局设置",
    "Inherit Editor": "继承编辑器设置",
    "Bundled With the App": "随应用附带",
    "Currently installed": "当前已安装",
    "Managed by plugin": "由插件管理",
    "Enabled": "已启用",
    "Make default": "设为默认",
    "All": "全部",
    "Other": "其他",
    "Other (write your answer)": "其他（填写您的回答）",
    "Auto (detected)": "自动（已检测）",
    "Auto (Preview)": "自动（预览）",
    "Allows the agent to access files outside of your current workspace.": "允许 Agent 访问当前工作区以外的文件。",
    "Agents run in a secure sandbox that restricts access to external resources outside of your trusted folders.": "Agent 在安全沙箱中运行，限制访问受信任文件夹以外的外部资源。",
    "Agents have full access to your machine and external resources.": "Agent 拥有对本机及外部资源的完全访问权限。",
    "Terminal commands always require review and the agent cannot access files outside of its given workspaces.": "终端命令始终需要人工审查，且 Agent 无法访问工作区以外的文件。",
    "The agent works with autonomy-enhancing features and does not ask questions or request new permissions.": "Agent 以自主增强模式工作，不会中途提问或请求新权限。",
    "Autonomous mode active: the agent works independently and does not ask questions or request new permissions.": "自主模式已激活：Agent 将独立完成工作，不会中途提问或请求新权限。",
    "When enabled, sandboxed commands are allowed to make network requests.": "启用后，允许沙箱内的命令发起网络请求。",
    "Confirm the command is safe to run outside of the sandbox with full network and disk access.": "请确认该命令在沙盒外运行是安全的，且具备完整的网络与磁盘访问权限。",
    "A shell setup script run before every command the agent executes.": "智能体执行每条命令前运行的 shell 设置脚本。",
    "A shell setup script run before every command the agent executes in this project. Overrides the global script.": "智能体在此项目中执行每条命令前运行的 shell 设置脚本。此脚本会覆盖全局脚本。",
    "Give the agent awareness of lint errors created by its edits so it can fix them without explicit prompting.": "让 Agent 感知其编辑产生的 Lint 错误并自动修复，无需手动提示。",
    "When enabled, Agent is given awareness of lint errors created by its edits and may fix them without explicit user prompting.": "启用后，Agent 将感知其编辑产生的 Lint 错误，并可在无需手动提示的情况下自动修复。",
    "When enabled, Antigravity will play a sound when Agent finishes generating a response.": "启用后，当 Agent 完成生成回复时将播放提示音。",
    "Automatically expand the Changes Overview toolbar when the agent finishes generating a response.": "当 Agent 完成回复时自动展开变更概览工具栏。",
    "When enabled, the Changes Overview toolbar will automatically expand when Agent finishes generating a response.": "启用后，当 Agent 完成生成回复时将自动展开变更概览工具栏。",
    "Let the agent access past conversations to inform its responses.": "允许 Agent 参考历史对话以提供更准确的回答。",
    "When enabled, the agent will be able to access past conversations to inform its responses.": "启用后，Agent 可以访问历史对话以提供更贴合上下文的回答。",
    "Open files in the background if the agent creates or edits them": "当 Agent 创建或编辑文件时在后台打开文件",
    "Open files in the background if Agent creates or edits them": "当 Agent 创建或编辑文件时在后台打开文件",
    "Display and preserve intermediate thinking steps.": "显示并保留 Agent 的中间思考步骤。",
    "Predict the location of your next edit and navigate you there with a tab keypress.": "预测您下一步编辑的位置，按 Tab 键即可快速跳转。",
    "Quickly add and update imports with a tab keypress.": "按 Tab 键快速添加和更新导入语句。",
    "Highlight newly inserted text after accepting a Tab completion.": "接受 Tab 补全后高亮显示新插入的文本。",
    "Include default customizations, such as default skills.": "包含默认自定义项（如默认 Skill）。",
    "When enabled, the agent will include default customizations, including default skills.": "启用后，Agent 将包含默认自定义项（包括默认 Skill）。",
    "The app is currently connected to a WSL distro. Reopening locally relaunches it directly on Windows.": "当前应用已连接到 WSL 发行版。选择在本地重新打开将直接在 Windows 环境重启应用。",
    "A label for this computer when you connect from another device. Changing it reconnects.": "从其他设备连接时用于标识此电脑的名称。修改后将重新连接。",
    "These settings can only be changed on the computer running the app, not from a remote session.": "这些设置只能在运行应用的本机上修改，无法通过远程会话修改。",
    "Find plugins - bundles of skills, agents, MCP servers, UI extensions and more, and install them in one click.": "查找插件（包含 skill、智能体、MCP 服务器、UI 扩展程序等的组合包），并一键安装。",
    "Curated sets of plugins for common workflows and roles.": "适用于常见工作流和角色的精选插件合集。",
    "Try out early-stage features before they ship. These may be changed or removed at any time. These features are experimental, and we make no guarantees about performance or functionality.": "在正式发布前试用早期功能。这些功能随时可能更改或移除。这些功能均为实验性功能，我们不对其性能或功能作任何保证。",
    "Custom flag to turn on": "要开启的自定义标志",
    "This client was started with no custom flags.": "此客户端启动时没有任何自定义标志。",
    "No matching flags": "无匹配的标志",
    "No custom flag matches your search.": "没有符合您搜索条件的自定义标志。",
    "When enabled, the values below replace the auto-detected OS, host, binary, and user type used for feature gating.": "启用后，下方参数将替换用于功能开关判定的自动检测操作系统、宿主环境、二进制类型和用户类型。",
    "Simulate running on a different OS.": "模拟在其他操作系统上运行。",
    "Simulate a different host (Electron, desktop or mobile Web, Extension, remote control, or installed PWA).": "模拟不同的宿主环境（Electron、桌面端或移动端 Web、扩展程序、远程控制或已安装的 PWA）。",
    "Simulate running as a different binary (Hub or the IDE/editor).": "模拟以不同二进制程序运行（Hub 或 IDE/编辑器）。",
    "Simulate a different user cohort (Google, External, Enterprise).": "模拟不同的用户群组（Google、外部、企业）。",
    "Agent always asks for review.": "Agent 始终请求人工审查。",
    "Folders these agents can access.": "这些智能体可访问的文件夹。",
    "Commands and files these agents can use.": "这些智能体可使用的命令和文件。",
    "Paths the agent can read.": "Agent 可读取的路径。",
    "Paths the agent can modify.": "Agent 可修改的路径。",
    "Paths the agent can read inside this workspace.": "Agent 在此工作区内可读取的路径。",
    "Paths the agent can modify inside this workspace.": "Agent 在此工作区内可修改的路径。",
    "Terminal commands the agent can execute in this workspace.": "Agent 在此工作区内可执行的终端命令。",
    "Commands the agent can run outside the sandbox.": "Agent 可在沙箱外运行的命令。",
    "Commands the agent can run outside the sandbox in this workspace.": "Agent 在此工作区内可在沙箱外运行的命令。",
    "External tools the agent can call via Model Context Protocol.": "智能体可通过模型上下文协议调用的外部工具。",
    "URLs the agent can read or open in the browser.": "Agent 可在浏览器中读取或打开的 URL。",
    "URLs the agent can actuate on using the browser.": "Agent 可在浏览器中操作的 URL。",
    "URLs the agent can read or open in this workspace.": "Agent 在此工作区内可读取或打开的 URL。",
    "URLs the agent can actuate on in this workspace.": "Agent 在此工作区内可操作的 URL。",
    "Modify permissions for file and terminal tools.": "修改文件和终端工具的权限。",
    "Modify permissions for file, terminal, and MCP tools.": "修改文件、终端和 MCP 工具的权限。",
    "Join the Google Chat space": "加入 Google Chat 聊天室",
    "Ask questions, report issues, and discuss features": "提问、报告问题和讨论功能",
    "Please describe your auth or billing issue. More details will help our support team resolve your issue quicker. Some helpful information includes:": "请描述您的身份验证或结算问题。详细信息有助于我们的支持团队更快地解决您的问题。有用的信息包括：",
    "For any feedback that does not fit into the above categories.": "适用于不属于上述类别的任何反馈。",
    "Any error messages seen when trying to log in": "尝试登录时看到的任何错误消息",
    "What quota or feature is being incorrectly limited": "哪项配额或功能受到了错误限制",
    "What functionality you expect your account tier to have available that is missing": "您的账号层级应提供但目前缺少的功能",
    "Whether it never connects or is intermittent/flaky": "是完全无法连接，还是连接不稳定/时断时续",
    "Describe your Remote Control issue...": "请描述您的远程控制问题…",
    "Describe your auth or billing issue...": "请描述您的身份验证或结算问题…",
    "Enter your feedback here...": "请在此处输入您的反馈…",
    "Tell us anything else here (optional)": "请在此补充其他反馈（可选）",
    "Screenshot must be under 10 MB": "屏幕截图不得超过 10 MB",
    "Attaching logs requires an email address": "附加日志需要提供电子邮件地址",
    "We recommend attaching logs as they are critical for debugging": "建议勾选附带日志，这对排查问题至关重要",
    "Thanks for your feedback!": "感谢您的反馈！",
    "Thanks for helping make Gemini better! This is a critical part of evaluating and improving our models.": "感谢您帮助改进 Gemini！这对于评估和改进我们的模型至关重要。",
    "Your feedback directly improves Gemini. See": "您的反馈将直接帮助改进 Gemini。请参阅",
    "Visit": "访问",
    "Search conversations (by name or Cascade ID)": "搜索对话（按名称或 Cascade ID）",
    "Search by name or Cascade ID...": "按名称或 Cascade ID 搜索...",
    "Search steps...": "搜索步骤...",
    "Search flags": "搜索标志",
    "Type to search file contents": "输入内容即可搜索文件内容",
    "Type to search for code across your workspace.": "输入以在工作区中搜索代码。",
    "Type absolute path or navigate folders...": "输入绝对路径或浏览文件夹…",
    "Enter file or directory path...": "输入文件或目录路径...",
    "Enter command (e.g., git, blaze)...": "输入命令（例如 git、npm）...",
    "Enter command...": "输入命令...",
    "Enter tool name or server...": "输入工具或服务器名称…",
    "Enter URL pattern...": "输入 URL 匹配规则...",
    "Enter directory path...": "输入目录路径...",
    "Enter device name...": "输入设备名称…",
    "Enter project name...": "请输入项目名称…",
    "Enter target...": "请输入目标…",
    "Name workspace...": "命名工作区...",
    "Trigger": "触发器",
    "Trigger Type": "触发类型",
    "Time Trigger": "时间触发",
    "Event Trigger": "事件触发",
    "Frequency": "执行频率",
    "Time": "时间",
    "Time Zone": "时区",
    "Select Day": "选择日期",
    "Select Hour": "选择时间",
    "Hourly": "每小时",
    "Daily": "每日",
    "Weekly": "每周",
    "Monday": "星期一",
    "Tuesday": "星期二",
    "Wednesday": "星期三",
    "Thursday": "星期四",
    "Friday": "星期五",
    "Saturday": "星期六",
    "Sunday": "星期日",
    "Now": "现在",
    "now": "刚刚",
    "Signing Out...": "正在退出登录...",
    "Other sign-in options": "其他登录选项",
    "To use the agent, please login": "请先登录以使用 Agent",
    "Restart sign-in": "重新开始登录",
    "Authenticate": "身份验证",
    "Authenticating...": "正在验证身份…",
    "Authentication Required": "需要身份验证",
    "Authorization Required": "需要授权",
    "Authentication expired": "身份验证已过期",
    "Unauthenticated": "未经身份验证",
    "Connect an account so the agent can use this app.": "请连接账号，以便智能体使用此应用。",
    "Offline": "离线",
    "Online": "在线",
    "Getting started with Google Antigravity": "开始使用 Google Antigravity",
    "Google Antigravity - Experience liftoff": "Google Antigravity - 开启 Agent 编程体验",
    "Quick Start": "快速开始",
    "Build new features": "构建新功能",
    "Hand off a feature and come back to working code.": "将功能开发交给智能体，回来即可获得可运行的代码。",
    "Automatically reproduce bugs, trace causes, test fixes.": "自动复现错误、追溯原因并测试修复方案。",
    "Research anything": "研究任何内容",
    "Explore the plugin marketplace": "探索插件市场",
    "Discover helpful skills & plugins": "发现实用 Skill 与插件",
    "Build with one agent or a team": "使用单个智能体或智能体团队进行构建",
    "Describe what you want. Your agent plans and builds it, and brings in other agents when needed.": "描述您的需求。您的智能体会进行规划和构建，并在需要时引入其他智能体。",
    "Terms of Service & Data Use": "服务条款与数据使用说明",
    "Manage workspace folders, agent settings, and permissions.": "管理工作区文件夹、智能体设置和权限。",
    "Manage project resources, agent settings, and permissions.": "管理项目资源、智能体设置和权限。",
    "Manage workspace resources, agent settings, and permissions.": "管理工作区资源、智能体设置和权限。",
    "Agent settings and permissions for conversations outside of workspaces.": "工作区外对话的智能体设置和权限。",
    "Resources": "资源",
    "when working in this workspace.": "（在此工作区中工作时）。",
    "when working in this workspace": "在此工作区中工作时",
    "when working": "（",
    "in this project": "在此项目中工作时）",
    "in this workspace": "在此工作区中",
    "Global Settings": "全局设置",
    "Move Conversation Up": "向上移动对话",
    "Move Conversation Down": "向下移动对话",
    "Open in Side Panel": "在侧边栏中打开",
    "Reopen Closed Tab": "重新打开关闭的标签页",
    "Terminal sandbox is not supported in this environment": "当前环境不支持终端沙箱",
    "Double-clicking": "正在双击",
    "Hovering": "正在悬停",
    "Typing": "正在键入",
    "Clicking": "正在点击",
    "Not secure": "不安全",
    "Your connection to this site is not secure": "您与此网站之间建立的连接不安全",
    "Connection security information is not available for this page": "此网页的连接安全信息不可用",
    "The certificate has expired or is not yet valid.": "此证书已过期或尚未生效。",
    "The certificate is not issued by a trusted authority.": "此证书并非由受信任的颁发机构签发。",
    "The certificate is not valid for this site.": "此证书对此网站无效。",
    "The certificate has been revoked.": "此证书已被吊销。",
    "Issued to": "颁发给",
    "Issued by": "颁发者",
    "Valid until": "有效期至",
    "File size exceeds 20MB limit": "文件大小超过 20MB 限制",
    "Failed to attach file": "未能附加文件",
    "Project 4K interface without developer tooling.": "无开发者工具的轻量级界面。",
    "The full developer experience.": "完整的专业开发者体验。",
    "Enable Demo Mode (Beta)": "启用演示模式 (测试版)",
    "Remote Agents Data": "远程 Agent 数据",
    "Delete All Remote Agents Data": "删除所有远程 Agent 数据",
    "Delete All Data": "删除所有数据",
    "Delete All Remote Agents Data?": "确定删除所有远程 Agent 数据吗？",
    "Press keys...": "请按键…",
    "Edit Shortcut": "修改快捷键",
    "Add Shortcut": "添加快捷键",
    "Remove Shortcut": "移除快捷键",
    "Reset to Default": "重置为默认设置",
    "Open Conversation in New Tab": "在新标签页中打开对话",
    "Capturing": "正在捕获",
    "in these conversations": "在这些对话中工作时）",
    "Failed to save image:": "保存图片失败：",
    "Plugins are packaged collections of skills and MCPs to help the Agent": "插件是 Skill 与 MCP 的打包集合，可协助",
    "to be installed. The browser subagent can be invoked by typing /browser in the conversation input box.": "。您可以在对话输入框中输入 /browser 来调用浏览器子 Agent。",
    "The browser subagent has been disabled by your administrator. Contact your administrator to enable browser use.": "浏览器子代理已被您的管理员禁用。请联系管理员以启用浏览器使用。",
    "For Antigravity Business consumption options, see": "有关 Antigravity 企业版消费选项，请参阅",
    "documentation": "官方文档",
    "Not shared automatically—share with": "不会自动共享——请发送至",
    "for debugging.": "以协助调试。",
    "Open Drive bundle": "打开云端硬盘日志包",
    "Enable New Themes": "启用新版主题",
    "Use the experimental visual themes instead of standard presets": "使用实验性视觉主题替代标准预设主题",
    "Style": "界面风格",
    "Use Google Sans instead of the default Inter typeface": "使用 Google Sans 替代默认的 Inter 字体",
    "Open Links In": "默认打开链接方式",
    "Choose where links open by default when clicked.": "选择点击链接时默认在何处打开。",
    "Side Panel": "侧边面板",
    "Side Panel (Default)": "侧边面板 (默认)",
    "Built-in Browser": "内置浏览器",
    "Built-in Browser (Default)": "内置浏览器 (默认)",
    "External Browser": "外部浏览器",
    "External Browser (Default)": "外部浏览器 (默认)",
    "New Tab (Default)": "新标签页 (默认)",
    "Side Panel Preview": "侧边栏预览",
    "Configure link opening and side panel preview preferences.": "配置链接打开方式与侧边面板预览偏好设置。",
    "View site information": "查看网站信息",
    "Certificate is valid": "证书有效",
    "Certificate details": "证书详细信息",
    "Your information (for example, passwords or credit card numbers) is private when it is sent to this site.": "您发送给这个网站的信息（例如密码或信用卡号）不会外泄。",
    "You should not enter any sensitive information on this site (for example, passwords or credit cards), because it could be stolen by attackers.": "请勿在此网站上输入任何敏感信息（例如密码或信用卡信息），因为攻击者可能会盗取这些信息。",
    "The agent auto-executes commands matched by an allow list entry. For Unix shells, an allow list entry matches a command if its space-separated tokens form a prefix of the command": "Agent 会自动执行匹配白名单的命令。对于 Unix Shell，若白名单项的空格分隔词元构成命令前缀，即视为匹配。",
    "VCS used when creating a new workspace, including workspaces generated based off your initial prompt.": "创建新工作区（包括根据初始提示词自动生成的工作区）时使用的版本控制系统。",
    "Permanently delete your remote conversations, projects, scheduled tasks, connected plugins and settings. Data in the desktop app and your Google account are not affected.": "永久删除您的远程对话、项目、计划任务、已连接插件及设置。桌面客户端内的数据与您的 Google 账号不受影响。",
    "Couldn't delete your data. Try again.": "无法删除您的数据。请重试。",
    "Microphone blocked. Allow mic access.": "麦克风已被阻止，请允许麦克风访问权限。",
    "This shortcut is reserved by browser tabs and may not trigger in Web mode. It works in the Desktop Hub or installed PWA.": "此快捷键由浏览器标签页保留，在 Web 模式下可能无法触发。它在桌面端 Hub 或已安装的 PWA 中可正常使用。",
    "Reset All to Defaults": "全部重置为默认设置",
    "Stop Editing": "停止编辑",
    "Middle Click": "中键点击",
    "No keyboard shortcuts found matching your filter.": "未找到符合筛选条件的键盘快捷键。",
    "Browser Subagent": "浏览器子智能体",
    "This Computer": "此电脑",
    "Your This Computer setting": "您的“本机”设置",
    "Your 此电脑 setting": "您的“此电脑”设置",
    "Your Default setting": "您的默认设置",
    "Your default setting": "您的默认设置",
    "Pause (k)": "暂停 (k)",
    "Play (k)": "播放 (k)",
    "See plans": "查看方案",
    "Failed to load image": "加载图片失败",
    "Failed to load video": "视频加载失败",
    "Your model does not support this media. Please select a different model to send this message, or remove the media.": "当前模型不支持此媒体格式。请切换其他模型后再发送，或移除该媒体附件。",
    "Semantic searched": "已语义搜索",
    "Dragging in Browser": "正在浏览器中拖动",
    "Dragged in Browser": "已在浏览器中拖动",
    "Created outline": "已创建大纲",
    "Waiting for your approval": "正在等待您批准",
    "Inline PDF preview is not available in this environment.": "内嵌 PDF 预览在此环境中不可用。",
    "Preview is not available for this file type.": "无法预览此文件类型。",
    "Collapse command": "收起命令",
    "Show full command": "显示完整命令",
    "No plugin loads from this folder.": "此文件夹未加载任何插件。",
    "Paste the code shown after you sign in.": "请粘贴登录后显示的授权码。",
    "Disabled. Open the plugin page to finish setup.": "已停用。请打开插件页面以完成设置。",
    "Disabled. Open Details to finish setup or enable.": "已停用。请打开“详情”以完成设置或启用。",
    "Sign in to finish setting up this plugin.": "请登录以完成此插件的设置。",
    "Sign in needed": "需要登录",
    "Local only": "仅限本地",
    "Cloud only": "仅限云端",
    "Its customizations are now available": "自定义项已可用",
    "The skill is now available": "该 Skill 现已可用",
    "Not installed here": "未在此处安装",
    "Finish signing in in your browser": "请在浏览器中完成登录",
    "Viewing Diff": "正在查看差异",
    "Not cloned locally": "尚未克隆到本地",
    "Requires a GitHub repository": "需要关联 GitHub 仓库",
    "GitHub Repositories": "GitHub 代码库",
    "No matching repositories": "未找到匹配的代码库",
    "No repositories found": "未找到任何代码库",
    "Failed to create cloud project": "创建云端项目失败",
    "Cloud Projects": "云端项目",
    "Only GitHub repos are included in Cloud": "云端仅包含 GitHub 仓库",
    "Verification required": "需要验证",
    "Local Checkout": "本地检出",
    "Unknown Environment": "未知环境",
    "Worktree Branch": "工作树分支",
    "View Branches": "查看分支",
    "Worktrees are available for Git repositories": "工作树适用于 Git 代码库",
    "Worktrees are not available for this project": "工作树不适用于此项目",
    "Enter Google Cloud Project Details": "输入 Google Cloud 项目详情",
    "This Google Cloud project is not supported. Input a different project, or sign in with another account.": "不支持此 Google Cloud 项目。请输入其他项目，或使用其他账号登录。",
    "Featured": "精选",
    "More Plugins": "更多插件",
    "Explore other marketplace customizations": "探索市场中的其他自定义项",
    "Background Commands": "后台命令",
    "No background commands": "无正在运行的后台命令",
    "Yes, allow this time": "是，仅允许这一次",
    "Messaging subagents isn't supported in remote conversations yet.": "远程对话暂不支持向子 Agent 发送消息。",
    "Search tabs, files, extensions, subagents, artifacts, commands...": "搜索标签页、文件、扩展、子 Agent、构件、命令...",
    "Kill Terminal": "终止终端",
    "Copy version details": "复制版本详情",
    "Copied version details": "已复制版本详情",
    "Show or Hide Extensions": "显示或隐藏扩展",
    "Automation credentials expired": "自动化凭据已过期",
    "Searching Agent Market...": "正在搜索 Agent 市场...",
    "Couldn't mark conversations as unread": "无法将对话标记为未读",
    "Only the conversation will be rewound; your files will be left as-is.": "仅会还原对话；您的文件将保持不变。",
    "Undo restores your entire workspace to its state at this point.": "撤销操作会将您的整个工作区恢复到此时间点的状态。",
    "The files below were changed by the agent and will be reverted, but other files may also be affected if your workspace changed for other reasons (e.g. a sync) in the meantime.": "以下文件曾由智能体更改，系统将还原这些文件；但如果您的工作区在此期间因其他原因（例如同步）而发生更改，其他文件也可能会受到影响。",
    "The agent made no code changes, but other files may still be affected if your workspace changed for other reasons (e.g. a sync) in the meantime.": "智能体未做任何代码更改，但如果您的工作区在此期间因其他原因（例如同步）而发生更改，其他文件仍可能会受到影响。",
    "Confirming this undo action will make the following changes:": "确认此撤销操作将执行以下更改：",
    "This undo action will not make any code changes.": "此撤销操作不会进行任何代码更改。",
    "3 days": "3 天",
    "Auto-Resolve": "自动解决",
    "Conversation resolved": "对话已解决",
    "Inbox": "收件箱",
    "Inbox Mode": "收件箱模式",
    "Keep running conversations in a separate Working section instead of in the Inbox.": "将正在运行的对话保留在单独的“运行中”分区，而非“收件箱”中。",
    "Locked while grouped by Status": "按“状态”分组时已锁定",
    "Move idle Inbox conversations to Resolved automatically after the selected time.": "在所选时间后，自动将闲置的“收件箱”对话移至“已解决”。",
    "Moved to Resolved.": "已移至“已解决”。",
    "Resolve": "标记为已处理",
    "Resolved": "已解决",
    "Return to Inbox": "移回收件箱",
    "Working Section": "“运行中”分区",
    "Automatically pin conversations when you send a message. Unpin as needed to keep your Pinned list focused.": "发送消息时自动固定对话。可按需取消固定，让“已固定”列表保持精简。",
    "An agent is using the built-in browser. Clearing its data signs the agent out of sites and may interrupt its task.": "有智能体正在使用内置浏览器。清除浏览器数据会使该智能体退出各网站的登录状态，并可能中断其任务。",
    "Browser JavaScript execution policy": "浏览器 JavaScript 执行策略",
    "Browser actuation rules": "浏览器操作规则",
    "Browsing history": "浏览历史记录",
    "Cookies and other site data": "Cookie 和其他网站数据",
    "Cookies, site storage and cache. Signs you out of all sites in the built-in browser and reloads its open tabs.": "Cookie、网站存储和缓存。这会使您退出内置浏览器中所有网站的登录状态，并重新加载其中打开的标签页。",
    "Download location": "下载位置",
    "No sites have cookies in the built-in browser.": "内置浏览器中没有任何网站的 Cookie。",
    "Open links in": "链接打开方式",
    "Visited URLs and autocomplete suggestions.": "访问过的 URL 和自动补全建议。",
    "Allowed by you": "您已允许的权限",
    "Build With Google plugins": "Build With Google 插件",
    "Changes plugins can make without asking.": "插件无需询问即可进行的更改。",
    "Cloud Conversation": "云端对话",
    "Included with plugin": "插件附带的权限",
    "No agents": "暂无 Agent",
    "Personal agent running as you": "以您个人身份运行的专属 Agent",
    "Plugin permissions": "插件权限",
    "Provisioning": "正在预配",
    "Revoke all": "全部撤销",
    "Shared agent for your team": "供团队共享的 Agent",
    "Stalled": "已卡住",
    "Updating": "正在更新",
    "What should this agent accomplish?": "希望此 Agent 完成什么任务？",
    "Auto-detect (browser defaults)": "自动检测（浏览器默认设置）",
    "Click items to multi-select · Drag or ‹/› pills to reorder": "点击选项即可多选 · 拖动标签或使用 ‹/› 调整顺序",
    "Constrain voice dictation to selected languages in priority order. Leave empty to auto-detect.": "按优先级将语音听写限制为所选语言。留空则自动检测。",
    "Dictation languages": "听写语言",
    "Search languages to add (e.g. English, Spanish, 中文, yue)...": "搜索要添加的语言（例如英语、西班牙语、中文、yue）…",
    "Access restricted": "访问受限",
    "Add anyway": "仍然添加",
    "Artifacts like Google Docs, PDFs, Office documents (Word, Excel, PowerPoint), etc. Everything else the agent creates is under Artifacts.": "包括 Google 文档、PDF、Office 文档（Word、Excel、PowerPoint）等产物。Agent 创建的其他所有内容均位于“产物”下。",
    "Category": "类别",
    "Chosen": "已选择",
    "Clone from Remote": "从远程克隆",
    "Clone from This Computer": "从此计算机克隆",
    "Cloning locally…": "正在本地克隆…",
    "Conversation steps": "对话步骤",
    "Default (Gemini Pro)": "默认 (Gemini Pro)",
    "Default uses server-managed routing and Orchestrator quota. Custom pins specific models for orchestration and execution.": "“默认”模式使用服务器管理的路由和 Orchestrator 配额。“自定义”模式会为编排和执行固定特定模型。",
    "Expired · Action not taken": "已过期 · 未执行操作",
    "Failed to send queued message": "发送排队消息失败",
    "Font size": "字体大小",
    "Git-on-Borg repository used when creating a new Cog workspace from your initial prompt (e.g., chromium/chromium/src or android/platform/superproject).": "根据初始提示词创建新 Cog 工作区时使用的 Git-on-Borg 仓库（例如 chromium/chromium/src 或 android/platform/superproject）。",
    "Google One referral": "Google One 推荐计划",
    "Grant the selected actions on the listed branch names — a comma-separated list like main, dev, prod (glob patterns like fix-* allowed), or * for all.": "为列出的分支名称授予所选操作权限：使用以逗号分隔的列表，例如 main, dev, prod（支持 fix-* 等 glob 模式），或使用 * 表示全部。",
    "Host environment": "宿主环境",
    "Image rendering blocked (strict mode enabled)": "图片渲染已阻止（已启用严格模式）",
    "Include Jetski default customizations": "包含 Jetski 默认自定义配置",
    "Keep in menu bar": "保留在菜单栏中",
    "Loading bundles...": "正在加载组合包…",
    "Loading preview…": "正在加载预览…",
    "Manage hooks": "管理 Hook",
    "Matches this automation's active identity.": "与此自动化任务的当前身份匹配。",
    "No bundles available.": "暂无可用组合包。",
    "No longer active": "已不再活跃",
    "No matching identities": "无匹配的身份",
    "Open with": "打开方式",
    "Permission": "权限",
    "Pick one of these themes under Preset in Settings > Appearance.": "在“设置 → 外观”的“预设”下选择以下任一主题。",
    "Prevent sleep": "防止休眠",
    "Preview disabled (experiment off)": "预览已停用（实验已关闭）",
    "Review contents": "检查内容",
    "Running (Dev only)": "运行中（仅限开发）",
    "Search Repositories…": "搜索代码库…",
    "Search by name or username": "按名称或用户名搜索",
    "Subtitle": "副标题",
    "Terminal placement": "终端位置",
    "Toggle Virtual Machine": "切换虚拟机",
    "Type your own answer": "输入您自己的回答",
    "VS Code keyboard shortcuts": "VS Code 键盘快捷键",
    "Waiting for the agents’ windows…": "正在等待 Agent 窗口…",
    "Waiting for tool permission approval — click Open in full conversation (↗) to approve": "正在等待工具权限批准：请点击“在完整对话中打开”（↗）以批准",
    "Weekdays": "工作日",
    "Workspace > Restore to Snapshot": "工作区 > 还原到快照",
    "Create a project on this computer or remotely.": "在此计算机上或远程创建项目。",
    "Create a project on a machine you reach over SSH. It opens in that host's own window.": "在通过 SSH 连接的计算机上创建项目。该项目会在该主机的独立窗口中打开。",
    "Day of the month": "每月第几天",
    "Day of the week": "星期几",
    "GitHub: not signed in": "GitHub：未登录",
    "How often": "重复频率",
    "Number of hours": "小时数",
    "Permission decision": "权限决定",
    "Pinned Actions": "“已固定”操作",
    "Repeat unit": "重复单位",
    "Search sites": "搜索网站",
    "Work in a CitC workspace.": "在 CitC 工作区中工作。",
    "Work in a Cog workspace.": "在 Cog 工作区中工作。",
    "Work in an ABFS workspace.": "在 ABFS 工作区中工作。",
    "Loading older messages…": "正在加载较早的消息…",
    "Loading older messages...": "正在加载更早的消息...",
    "Searching older messages…": "正在搜索较早的消息…",
    "Searching older messages...": "正在搜索更早的消息...",
    "Couldn't load older messages — retry": "无法加载较早的消息 · 重试",
    "Couldn't load older messages, retry": "无法加载更早的消息，重试",
    "Runs on this machine": "在本机上运行",
    "Runs in a cloud environment": "在云端环境中运行",
    "Add Network Secret": "添加网络密钥",
    "Never exposed inside your environment. The proxy injects this secret only on requests to allowed hosts.": "绝不会在您的环境中暴露。代理仅在向允许的主机发送请求时注入此密钥。",
    "Paste a single KEY=VALUE line or fill fields below": "粘贴单行 KEY=VALUE，或填写下方字段",
    "Paste .env": "粘贴 .env",
    "Name": "名称",
    "e.g. Service API Key": "例如：服务 API 密钥",
    "Secret value": "密钥值",
    "Paste secret key (hidden after saving)": "粘贴密钥（保存后将隐藏）",
    "Allowed hosts": "允许的主机",
    "At least one host is required (comma-separated). Leaving this empty does not allow all hosts.": "必须提供至少一个主机（以逗号分隔）。留空并不表示允许所有主机。",
    "Auth format": "身份验证格式",
    "Placeholder env var": "占位符环境变量",
    "Your environment gets a fake placeholder value under this name. The proxy swaps in the real secret only on requests to allowed hosts.": "您的环境会在此名称下获得一个模拟占位值。代理仅在向允许的主机发送请求时将其替换为真实密钥。",
    "Save Secret": "保存密钥",
    "Add Environment Variable": "添加环境变量",
    "Code in the environment can read this value directly. Use Network Secrets for API keys instead.": "环境中的代码可直接读取此值。API 密钥请改用网络密钥。",
    "e.g. App Environment": "例如：应用环境",
    "Key": "键",
    "Value": "值",
    "Enter value (hidden after saving; multiline supported)": "输入值（保存后将隐藏；支持多行）",
    "Save Variable": "保存变量",
    "Inactive — Relaunch to apply": "未生效 — 重新启动后应用",
    "Key still active — Relaunch to stop": "密钥仍在生效 — 重新启动后停用",
    "Relaunch": "重新启动",
    "Changes take effect after relaunching Antigravity.": "更改将在重新启动 Antigravity 后生效。",
    "Using your Gemini API key": "正在使用您的 Gemini API 密钥",
    "Manage API Key": "管理 API 密钥",
    "Relaunching...": "正在重新启动…",
    "API key saved.": "API 密钥已保存。",
    "API key reset.": "API 密钥已重置。",
    "API key deleted.": "API 密钥已删除。",
    "Add GitHub resources": "添加 GitHub 资源",
    "Connect your account to browse GitHub.": "连接您的账号以浏览 GitHub。",
    "necessary rights": "必要权限",
    "to any content or files that you upload, including content of minors. Don't generate content that infringes on others' rights, including content that deceives, harasses, or harms. When using Antigravity, you must comply with Google's": "来上传任何内容或文件（包括涉及未成年人的内容）。请勿生成侵犯他人权利的内容，包括具有欺骗性、骚扰性或有害性的内容。使用 Antigravity 时，您必须遵守 Google 的",
    ". Your use is subject to the": "。您的使用须遵守",
    "Your use is subject to the": "您的使用须遵守",
    "Set up my environment": "设置我的环境",
    "Repo default": "代码库默认分支",
    "Publish live apps": "发布在线应用",
    "Connect Google Cloud to see and manage apps deployed from chat.": "连接 Google Cloud 以查看和管理从对话中部署的应用。",
    "Instant shareable HTTPS URLs": "即时可分享的 HTTPS 链接",
    "Cloud Run hosting, database & Sign-In": "Cloud Run 托管、数据库与登录服务",
    "Use your project or 10 no-cost apps, no card": "使用您自己的项目，或免费创建 10 个应用（无需绑卡）",
    "Connect Google Cloud": "连接 Google Cloud",
    "Connect in Chat": "在对话中连接",
    "Waiting for sign-in...": "正在等待登录...",
    "Waiting for sign-in…": "正在等待登录…",
    "Google Cloud API disabled": "Google Cloud API 未启用",
    "Create No-Cost Starter Project": "创建免费入门项目",
    "Copied prompt to clipboard.": "已将提示词复制到剪贴板。",
    "Unable to load apps": "无法加载应用",
    "Sandbox is not running": "沙盒未运行",
    "Refresh failed (Sandbox is not running) — click to retry": "刷新失败（沙盒未运行）— 点击重试",
    "Move to Project": "移动到项目",
    "Remove from Project": "从项目中移除",
    "Resume 1 comment draft": "继续编辑 1 份评论草稿",
    "Expand table": "展开表格",
    "Allow access to this resource?": "允许访问此资源？",
    "Waiting for computer app access approval": "等待计算机应用访问审批",
    "Credentials expired. This automation will not run until credentials are refreshed": "凭据已过期。在刷新凭据前，此自动化任务将无法运行。",
    "Zip attachment": "ZIP 附件",
    "Post Tool Use": "工具使用后",
    "Credentials expiring soon. Refresh credentials to keep this automation running": "凭据即将过期。请刷新凭据以保持此自动化任务运行。",
    "Key is required.": "键不能为空。",
    "Automation saved": "自动化任务已保存",
    "Application Menu": "应用菜单",
    "The browser session restarted; earlier tabs were closed.": "浏览器会话已重启；之前的标签页已关闭。",
    "Couldn't return conversation to Inbox": "无法将对话移回收件箱",
    "Higher limits on AI Pro": "AI Pro 提供更高用量限额",
    "No models are enabled by your organization policy. Contact your administrator to allow models.": "您的组织政策未启用任何模型。请联系您的管理员以允许使用模型。",
    "Blocked by Organization Policy": "已被组织政策阻止",
    "Close Panel": "关闭面板",
    "From a plugin": "来自插件",
    "Not found": "未找到",
    "This page wants to connect to a HID device": "此页面请求连接到 HID 设备",
    "Reading terminal:": "正在读取终端：",
    "Try attaching fewer files at once or splitting large folders into smaller uploads.": "请尝试一次附加更少的文件，或将大型文件夹拆分为多次上传。",
    "Fires before a tool step executes.": "在工具步骤执行前触发。",
    "week": "周",
    "Requesting your permission to open URL:": "请求您授权打开 URL：",
    "Couldn't move conversation": "无法移动对话",
    "Hooks run local commands automatically during agent lifecycle events with access to conversation context.": "Hook 会在智能体生命周期事件发生时自动运行本地命令，并可访问对话上下文。",
    "Copied transcript": "已复制对话记录",
    "You don't have access to this link, so its title couldn't be added.": "您无权访问此链接，因此无法添加其标题。",
    "Sites in Chrome": "Chrome 中的网站列表",
    "Sending…": "正在发送…",
    "Service temporarily unavailable. Please try again.": "服务暂时不可用。请重试。",
    "Generating workspace name took > 7 seconds": "生成工作区名称耗时超过 7 秒",
    "Scheduled run": "定时运行",
    "Security preset": "安全预设",
    "Get more access": "获取更多使用权限",
    "Pick this back up…": "接着上次继续…",
    "Using default worktree name": "使用默认工作树名称",
    "Choose setup flow": "选择设置流程",
    "Connected account": "已连接的账号",
    "Allow microphone access to start Voice": "允许访问麦克风即可开启语音功能",
    "This page is excluded from computer view": "此页面已从电脑视图中排除",
    "Waiting for folders to finish zipping…": "正在等待文件夹压缩完成…",
    "Billing model": "结算模式",
    "Pull request numbers": "Pull Request 编号",
    "Hey there!": "您好！",
    "Back to Browser": "返回浏览器",
    "No computer steps recorded": "未记录任何电脑步骤",
    "Please fill out all required argument values before continuing.": "请填写所有必填参数值，然后再继续。",
    "Conversations (Archived)": "对话（已归档）",
    "1 day": "1 天",
    "Added plugins are available in new conversations and sync with Antigravity app.": "已添加的插件将在新对话中可用，并与 Antigravity 应用同步。",
    "The models of this machine are still loading.": "此机器的模型仍在加载中。",
    "Loading branches…": "正在加载分支…",
    "Using computer": "正在使用电脑",
    "carousel": "轮播界面",
    "Filter files": "筛选文件",
    "Audio clip": "音频片段",
    "browser · paused": "浏览器 · 已暂停",
    "Conversation Link": "对话链接",
    "Insert in terminal": "插入到终端",
    "hourly, daily, or weekly schedule": "每小时、每天或每周时间表",
    "Enable telemetry": "启用遥测",
    "Needs attention": "需要您处理",
    "Recent files": "近期文件",
    "Get access through my organization": "通过所在组织获取访问权限",
    "MCP tools": "MCP 工具",
    "Device name": "设备名称",
    "Creating workspace…": "正在创建工作区…",
    "Enlarged media": "放大的媒体",
    "Couldn't load cookies.": "无法加载 Cookie。",
    "Delete Workspace": "删除工作区",
    "Pan": "平移",
    "In": "位于",
    "This will remove it from your MCP configuration.": "此操作会将其从您的 MCP 配置中移除。",
    "Requesting your permission to open site:": "请求您授权打开网站：",
    "Credential storage is not available.": "凭据存储不可用。",
    "Folder is nested too deeply": "文件夹嵌套过深",
    "2x playback speed": "2 倍播放速度",
    "Couldn't load Chrome sites.": "无法加载 Chrome 网站。",
    "Scrolling": "正在滚动",
    "Dismiss artifact update notice": "关闭产物更新通知",
    "Declining…": "正在拒绝…",
    "CSV spreadsheet attachment": "CSV 电子表格附件",
    "Demoted": "已降级",
    "Import": "导入",
    "Manage project settings.": "管理项目设置。",
    "Bad voice call": "语音通话欠佳",
    "Hidden hosts": "已隐藏的主机",
    "Mark done": "标记为已完成",
    "Moved conversation up": "已将对话上移",
    "Everything here is handled. Switch back to All to see the rest of your stream.": "此处内容均已处理。切换回“全部”即可查看其余动态。",
    "No MCP servers available.": "暂无可用的 MCP 服务器。",
    "Creating worktree for the forked conversation...": "正在为 Fork 对话创建工作树…",
    "Importing…": "正在导入…",
    "Queued message loaded into editor": "已将排队消息加载到编辑器",
    "Replace Secret": "替换密钥",
    "No plugins available.": "暂无可用插件。",
    "Latest screenshot": "最新截图",
    "trigger": "触发器",
    "Stop transcription": "停止转录",
    "Continue to Sign In": "继续登录",
    "Shared control": "共享控制",
    "Search identities": "搜索身份",
    "Trusted (inherited)": "受信任（继承）",
    "Pushing...": "正在推送…",
    "Type a message to send": "输入消息即可发送",
    "An error occurred while checking the port. Please try again.": "检查端口时出错。请重试。",
    "Unknown edit": "未知编辑",
    "Plan selection is not configured.": "未配置方案选择功能。",
    "example:\nnpm ci && npm run build": "示例：\nnpm ci && npm run build",
    "Suggested sending termination request to command": "已建议向命令发送终止请求",
    "Try again": "重试",
    "AI Credits are used when you've exceeded your model quota.": "当您超出模型配额时，系统会使用 AI 点数。",
    "Failed to upload skills.": "未能上传 skill。",
    "Filter agents": "筛选智能体",
    "File explorer": "文件资源管理器",
    "Toggle file diff": "展开/收起文件差异",
    "Enter a valid public https:// server URL without credentials, backslashes, or \"..\" path segments (for example, https://server.example.com/mcp).": "请输入有效的公开 https:// 服务器 URL，不要包含凭据、反斜杠或“..”路径段（例如 https://server.example.com/mcp）。",
    "This conversation isn't available here right now.": "此对话目前在此处不可用。",
    "Loading cookies…": "正在加载 Cookie…",
    "Organization prepaid AI credits are empty": "组织预付 AI 点数已用完",
    "New Worktree": "新建工作树",
    "Its projects appear when it reconnects.": "其项目会在重新连接后显示。",
    "Add a plugin": "添加插件",
    "Rewinds the conversation in a new sandbox from the repository state.": "在新沙箱中根据代码库状态回溯对话。",
    "File attachments are not supported in this conversation. Remove attached files to send.": "此对话不支持文件附件。请移除附加的文件后再发送。",
    "This environment is unavailable.": "此环境不可用。",
    "Snooze": "延后",
    "Enter your server URL to connect an account.": "请输入服务器 URL 以连接账号。",
    "Processing...": "正在处理…",
    "Continue as a new conversation": "作为新对话继续",
    "Markdown attachment": "Markdown 附件",
    "Your sign-in page was opened in a new browser tab. If your browser blocked the popup, open it directly below.": "系统已在新浏览器标签页中打开您的登录页面。如果浏览器拦截了弹窗，请在下方直接打开。",
    "Messages now send immediately. Configure in settings. Instead of queueing, try asking the agent to do something after the current task.": "消息现在会立即发送。可在设置中进行配置。与其排队等待，不妨试试让智能体在当前任务完成后再执行后续操作。",
    "Filter projects": "筛选项目",
    "Failed to pin conversation": "未能固定对话",
    "Requesting your permission to download from:": "请求您授权从以下网站下载：",
    "License required": "需要选择许可证",
    "Starting the browser…": "正在启动浏览器…",
    "Loading workspace plugins...": "正在加载工作区插件…",
    "Search conversations": "搜索对话",
    "Interrupted": "已中断",
    "Inspecting documentation, config, or issues...": "正在检查文档、配置或问题…",
    "Hosted remote agents are disabled by your organization administrator.": "托管远程智能体已被您的组织管理员停用。",
    "Streamed browser viewport": "流式浏览器视口",
    "New: Gemini can listen to your voice directly. Turn this on to attach your recording so the model hears it natively, not just the transcript.": "新功能：Gemini 可以直接聆听您的语音。开启此功能即可附加您的录音，让模型原生听取音频，而不仅是读取转录文本。",
    "Open the Swarm UI": "打开 Swarm UI",
    "Issue numbers": "Issue 编号",
    "No mic audio detected. Switch mic": "未检测到麦克风音频。切换麦克风",
    "Pick →": "选择 →",
    "Take control": "接管控制权",
    "Loading Repositories…": "正在加载代码库…",
    "Browsing…": "正在浏览…",
    "Reconnect account": "重新连接账号",
    "Add custom MCP server": "添加自定义 MCP 服务器",
    "Computer access ready": "电脑访问权限已就绪",
    "Last": "上次",
    "Started during the main conversation. Show in main conversation": "在主对话期间发起。在主对话中查看",
    "Dismiss attachment error": "关闭附件错误提示",
    "Banked resets cannot be used right now.": "当前无法使用储备重置。",
    "The conversation this was forked from is no longer available.": "作为此对话 Fork 来源的原对话已不再可用。",
    "Enable the app in System Settings, or drag it in.": "在“系统设置”中启用该应用，或将其拖入列表中。",
    "Rules token budget exceeded. Large rules are demoted to path pointers.": "已超出规则 token 预算。大型规则将降级为路径指针。",
    "Web browsers can't be controlled by Computer Use. Browser Use is disabled by your organization's administrator.": "计算机使用无法控制网页浏览器。您的组织管理员已停用浏览器使用。",
    "Edit workspace name": "修改工作区名称",
    "Rewind to before": "回溯到以下消息之前：",
    "Failed to process image": "未能处理图片",
    "The page shows here once the agent opens one.": "智能体打开网页后，页面会显示在此处。",
    "Copy link": "复制链接",
    "This skill was force disabled.": "此 skill 已被强制停用。",
    "High-stakes browser action": "高风险浏览器操作",
    "Could not verify update status after bundle update. Retry to update.": "组合包更新后无法验证更新状态。请重试更新。",
    "Back to Home": "返回首页",
    "Sign in": "登录",
    "All plugins in this bundle are blocked by organization policy.": "此组合包中的所有插件均已被组织政策阻止。",
    "Copy command": "复制命令",
    "Answered in chat": "已在对话中回答",
    "Settings → Browser → Browser Subagent": "设置 → 浏览器 → 浏览器子智能体",
    "This project could not be used.": "无法使用此项目。",
    "Out of range": "超出范围",
    "App version": "应用版本",
    "Failed to load marketplace bundles. Please try again.": "未能加载插件市场组合包。请重试。",
    "Wait": "等待",
    "Back to all agents": "返回所有智能体",
    "Image viewer": "图片查看器",
    "Unread mention": "未读提及",
    "Unable to verify organization policy": "无法验证组织政策",
    "Generating worktree name took > 7 seconds": "生成工作树名称耗时超过 7 秒",
    "Couldn’t verify this app with the host. Allow stays disabled — deny this request.": "无法通过宿主应用验证此应用。“允许”选项将保持停用状态，请拒绝此请求。",
    "Close downloads": "关闭下载内容",
    "Sign in to an app once and your agent can use it on any device. Newly connected apps are available in new conversations. Open an app to see the account it uses or to disconnect it.": "只需登录一次应用，您的智能体即可在任意设备上使用该应用。新连接的应用将在新对话中可用。打开应用即可查看其使用的账号或断开连接。",
    "Browser Use suggestion": "浏览器使用建议",
    "Show API key": "显示 API 密钥",
    "Copy Chrome remote debugging link": "复制 Chrome 远程调试链接",
    "Updates also apply automatically on next restart.": "更新也会在下次重启时自动应用。",
    "Your agent’s ability to execute commands is also controlled by enterprise security policies.": "您的智能体执行命令的能力也受企业安全策略控制。",
    "Scroll turns down": "向下滚动轮次",
    "Permission preset": "权限预设",
    "No organization-approved MCP servers are available": "暂无经组织批准的可用 MCP 服务器",
    "Plugins Options": "插件选项",
    "Creating workspace for the forked conversation...": "正在为 Fork 对话创建工作区…",
    "Requested changes": "已请求更改",
    "Insert into main conversation": "插入到主对话中",
    "Add a remote MCP server by URL to use its tools in your agents.": "通过 URL 添加远程 MCP 服务器，即可在您的智能体中使用其工具。",
    "Approve & proceed": "批准并继续",
    "Couldn't load plugin configuration.": "无法加载插件配置。",
    "Deleting...": "正在删除…",
    "Remove attachments before sending": "发送前请移除附件",
    "Header name": "标头名称",
    "File system provider not available": "文件系统提供程序不可用",
    "In progress": "进行中",
    "Moved conversation down": "已将对话下移",
    "(opens in a new tab)": "（在新标签页中打开）",
    "Controlled elsewhere": "已在别处控制",
    "Queued message deleted": "排队消息已删除",
    "Control went back to the agent: no input for two minutes.": "控制权已交还给智能体：2 分钟内无输入。",
    "The tab was closed.": "标签页已关闭。",
    "Executing notebook cells": "正在执行 Notebook 单元格",
    "Needs relaunch": "需要重新启动",
    "Download from": "下载自",
    "Checking availability…": "正在检查可用性…",
    "Response (incl. tool calls)": "响应（含工具调用）",
    "Clear category": "清除类别",
    "Select Model": "选择模型",
    "Signing out…": "正在退出…",
    "Cancel step": "取消步骤",
    "Runs before tool calls": "在工具调用前运行",
    "Clear row filter": "清除行筛选条件",
    "Reset to auto": "重置为自动",
    "Microphone capture is not supported in this environment.": "当前环境不支持麦克风捕获。",
    "Started from the main conversation. Show in main conversation": "从主对话发起。在主对话中查看",
    "Saved Gemini API key": "已保存的 Gemini API 密钥",
    "Mention suggestions": "提及建议",
    "Each header name can be used only once.": "每个标头名称只能使用一次。",
    "Remaining plugins in this bundle are blocked by organization policy.": "此组合包中的其余插件均已被组织政策阻止。",
    "Are you sure you want to delete this handler?": "确定要删除此处理程序吗？",
    "Search plugins...": "搜索插件…",
    "Show in File Manager": "在文件管理器中显示",
    "Subagent cleared": "已清除子智能体",
    "Delete Project": "删除项目",
    "Choose model": "选择模型",
    "Stop Recording": "停止录音",
    "from CLI": "来自 CLI",
    "on the": "的",
    "Unimplemented": "未实现",
    "Cloud automation": "云自动化",
    "Open Remote Control": "打开远程控制",
    "Transcribing audio…": "正在转录音频…",
    "Google Doc · Design Doc": "Google 文档 · 设计文档",
    "Could not determine MCP config file path": "无法确定 MCP 配置文件路径",
    "Failed to submit comment. Please try again.": "未能提交评论。请重试。",
    "Yes, allow for this conversation": "是，在此对话中允许",
    "e.g. main,dev or *": "例如 main,dev 或 *",
    "Server did not return a valid authorization URL.": "服务器未返回有效的授权 URL。",
    "Loading...": "正在加载…",
    "Already exists": "已存在",
    "(skipped)": "（已跳过）",
    "Search workspace files": "搜索工作区文件",
    "1 item": "1 项",
    "Clone locally": "在本地克隆",
    "Deleted environment variables cannot be recovered.": "环境变量删除后无法恢复。",
    "Uses standalone Antigravity chords (e.g. ⌘I Focus Input, ⌘⇧O New Conversation, ⌘K Picker in chat, ⌘, Settings, ⌘[/] History). Replaces Go to Symbol (⌘⇧O) and Trigger Suggest (⌘I), and rebinds VS Code Settings to ⌘⌥,.": "使用独立的 Antigravity 组合键（例如 ⌘I 聚焦输入框、⌘⇧O 新建对话、⌘K 对话内选择器、⌘, 设置、⌘[/] 历史记录）。这会替换“转到符号”(⌘⇧O) 和“触发建议”(⌘I)，并将 VS Code 设置重新绑定为 ⌘⌥,。",
    "Attachments are currently disabled": "附件功能目前已停用",
    "Couldn't set permissions for conversation": "无法设置对话权限",
    "The browser has not started yet": "浏览器尚未启动",
    "Honors standard VS Code shortcuts without collisions (e.g. ⌘L Focus Input, ⌘⇧L New Conversation, ⌘⇧A Picker, ⌘⇧, Settings).": "遵循标准 VS Code 快捷键且无冲突（例如 ⌘L 聚焦输入框、⌘⇧L 新建对话、⌘⇧A 选择器、⌘⇧, 设置）。",
    "Failed to create new workspace": "未能创建新工作区",
    "The server could not find the requested page.": "服务器无法找到请求的网页。",
    "File name cannot contain control characters": "文件名不能包含控制字符",
    "What did you like? Select any that apply (optional).": "您喜欢哪些方面？请选择所有符合项（可选）。",
    "Branch actions": "分支操作",
    "Voice dictation is temporarily busy or another session is active. Close other dictation sessions or try again in a moment.": "语音听写暂时繁忙，或已有其他会话正在进行。请关闭其他听写会话，或稍后重试。",
    "image for comment": "评论的图片",
    "Your plan": "您的方案",
    "Tool permissions": "工具权限",
    "Failed to mark as unread conversation": "未能将对话标记为未读",
    "Available Locally": "本地可用",
    "Enable Best-of-2": "启用 Best-of-2",
    "Configure your editor settings below.": "请在下方配置编辑器设置。",
    "Remove bundle": "移除组合包",
    "Copy Config File Path": "复制配置文件路径",
    "Proceeded with": "已继续处理",
    "FILE": "文件",
    "Thanks for the feedback": "感谢您的反馈",
    "Location": "位置",
    "Pending message cancelled": "待发送消息已取消",
    "Message": "消息",
    "Command Shift A": "Command 键加 Shift 键加 A",
    "Tomorrow": "明天",
    "Finalizing transcription…": "正在完成转录…",
    "Fit": "自适应",
    "Put large folders or batches of files in Google Drive, then sign in to your Google Drive account to reference them directly with @drive.": "将大型文件夹或批量文件放入 Google Drive，然后登录您的 Google Drive 账号，即可通过 @drive 直接引用它们。",
    "Your own OAuth client": "您自己的 OAuth 客户端",
    "Steer while it works…": "在处理时随时引导…",
    "Parse .env": "解析 .env",
    "Approved — continuing": "已批准，正在继续",
    "Model selection": "模型选择",
    "Local agents are disabled by your organization administrator.": "本地智能体已被您的组织管理员停用。",
    "Enable Recommended Skills": "启用推荐的 Skill",
    "from IDE": "来自 IDE",
    "Project deleted": "项目已删除",
    "Deliverable ready to review.": "产物已准备就绪，可供审查。",
    "Browser Task": "浏览器任务",
    "Looks good": "看起来不错",
    "Failed to archive conversation": "未能归档对话",
    "No remote devices are currently connected.": "当前没有已连接的远程设备。",
    "Queued": "排队中",
    "MCP servers are unavailable until your organization's policy loads.": "在您的组织政策加载完成前，MCP 服务器暂不可用。",
    "Open in new tab": "在新标签页中打开",
    "Explore other marketplace plugins": "探索插件市场中的其他插件",
    "Failed to send command input": "未能发送命令输入",
    "Always allowed": "始终允许",
    "Move": "移动",
    "Remove this conversation from its project?": "要从其项目中移除此对话吗？",
    "Access app": "访问应用",
    "Couldn't load link title": "无法加载链接标题",
    "Working…": "正在处理…",
    "Executed notebook": "已执行 Notebook：",
    "Expand message": "展开消息",
    "Re-upload the folder if you want it back.": "如需恢复，请重新上传该文件夹。",
    "Expand media (i)": "展开媒体 (i)",
    "Videos must be at least 1 second long": "视频时长必须至少为 1 秒",
    "Click an element to add it to the chat. Press Esc to cancel.": "点击元素即可将其添加到对话。按 Esc 键取消。",
    "Manage workspace settings.": "管理工作区设置。",
    "Subagent Conversation": "子智能体对话",
    "Message subagent": "向子智能体发送消息",
    "Manage permissions": "管理权限",
    "<100 users": "<100 位用户",
    "No recordings": "暂无录音",
    "Workspace Agent": "工作区智能体",
    "Settings search results": "设置搜索结果",
    "Skills & MCP": "Skill 与 MCP",
    "Plugin panel is stopped.": "插件面板已停止。",
    "Reorder": "调整顺序",
    "Click to respond to the question.": "点击即可回答此问题。",
    "Configure workspace-specific permissions, resources, and plugins.": "配置工作区特定的权限、资源和插件。",
    "Ask for a follow-up…": "继续追问…",
    "Select environment": "选择环境",
    "Error starting sign-in: this host can't start it": "发起登录时出错：此主机无法发起登录",
    "Third-party": "第三方",
    "Hosted remote agents are temporarily unavailable because your organization policy could not be verified. Please try again.": "由于无法验证您的组织政策，托管远程智能体暂时不可用。请重试。",
    "All changes since the branch point": "自分支点以来的所有更改",
    "Clear auto-updated plugins": "清除已自动更新的插件",
    "Higher usage limits": "更高用量限额",
    "Command is required": "命令为必填项",
    "This workspace isn't available here right now.": "此工作区目前在此处不可用。",
    "available run location": "可用的运行位置",
    "This page is taking longer than expected to load, or it may be blocking embedded views (via X-Frame-Options or CSP). We'll keep waiting, or you can open it directly in a new tab.": "此网页的加载时间超出预期，或者可能阻止嵌入式视图（通过 X-Frame-Options 或 CSP）。我们会继续等待，或者您也可以直接在新标签页中打开。",
    "Couldn't load Chrome profiles.": "无法加载 Chrome 配置文件。",
    "Sign in to Google Drive": "登录 Google Drive",
    "Dismiss suggestion": "关闭建议",
    "Requires manual confirmation.": "需要手动确认。",
    "Voice engine address": "语音引擎地址",
    "Branch names": "分支名称",
    "Upgrade to AI Ultra": "升级到 AI Ultra",
    "Couldn't revert conversation": "无法还原对话",
    "Edit comment": "编辑评论",
    "No projects found. Switch locations to continue.": "未找到任何项目。请切换位置以继续。",
    "Run all commands without restrictions.": "无限制运行所有命令。",
    "Credentials are only sent to the domains listed.": "凭据仅发送至所列域名。",
    "Mode": "模式",
    "Action requires your attention": "操作需要您处理",
    "Generic Tool": "通用工具",
    "Control went back to the agent: the time limit was reached.": "控制权已交还给智能体：已达到时间上限。",
    "Must be positive": "必须为正数",
    "Couldn't pin conversation": "无法固定对话",
    "Chrome profile": "Chrome 配置文件",
    "Delete workspace": "删除工作区",
    "Legacy Light": "旧版浅色",
    "Already answered — nothing was performed.": "已回答，未执行任何操作。",
    "Stop side question": "停止分支问题",
    "Upload": "上传",
    "User uploaded image": "用户上传的图片",
    "Respond": "回复",
    "Creating worktree": "正在创建工作树",
    "Settings for conversations outside of projects.": "项目外对话的设置。",
    "(opens in your browser)": "（在浏览器中打开）",
    "Accumulated State": "累积状态",
    "Save rule to always allow using this MCP tool?": "保存规则以始终允许使用此 MCP 工具？",
    "Address bar suggestions": "地址栏建议",
    "Annotate": "标注",
    "Enter a valid public domain name without wildcards (for example, company.example.com).": "请输入不含通配符的有效公开域名（例如 company.example.com）。",
    "Environment Variable": "环境变量",
    "Opens the New Conversation screen for this project": "打开此项目的“新建对话”界面",
    "Scrolling left": "正在向左滚动",
    "Remove this conversation from its workspace?": "要从其工作区中移除此对话吗？",
    "This plan could not be selected.": "无法选择此方案。",
    "Cloud automation credentials expire soon — renew to keep runs going.": "云自动化凭据即将过期，请续订以保持运行。",
    "Workflow refs": "工作流引用",
    "Dismiss conversation open elsewhere warning": "关闭对话已在其他应用中打开的警告",
    "Loading newer messages…": "正在加载较新的消息…",
    "Add context": "添加上下文",
    "Installing...": "正在安装…",
    "SSH host": "SSH 主机",
    "This page wants to connect to a serial port": "此页面请求连接到串口",
    "Bad Response": "答得不好",
    "Filter rows": "筛选行",
    "Server URL is too long. Enter a shorter https:// URL.": "服务器 URL 过长。请输入较短的 https:// URL。",
    "Subagent needs approval": "子智能体需要批准",
    "Available plans": "可用方案",
    "Computer Use": "计算机使用",
    "Managed by an automation": "由自动化任务管理",
    "UI plugins": "UI 插件",
    "Paused: review changes to re-enable.": "已暂停：需要检查更改才能重新启用。",
    "Loading newer messages": "正在加载较新的消息",
    "Use Google Drive for large uploads": "使用 Google Drive 进行大容量上传",
    "Remove from history": "从历史记录中移除",
    "Agents created by this automation run in a dedicated project with its own permissions. You can change the permissions in the project settings page.": "此自动化任务创建的智能体会在具有独立权限的专用项目中运行。您可以在项目设置页面中更改权限。",
    "Expand final result screenshot": "展开最终结果屏幕截图",
    "Pay only for the tokens you use, billed through Gemini platform API.": "仅为您使用的 token 付费，通过 Gemini platform API 结算。",
    "This removes it from your config directory.": "此操作会将其从您的配置目录中移除。",
    "Folder doesn't exist": "文件夹不存在",
    "Current Page": "当前页",
    "No mic audio detected": "未检测到麦克风音频",
    "PDF attachment": "PDF 附件",
    "Other plan options": "其他方案选项",
    "unique name": "唯一名称",
    "Runs when a session ends": "在会话结束时运行",
    "Failed to execute notebook": "未能执行 Notebook：",
    "Search Projects…": "搜索项目…",
    "Write files": "写入文件",
    "SSH config:": "SSH 配置：",
    "example:\nsource ~/.jetski_shell_setup": "示例：\nsource ~/.jetski_shell_setup",
    "Model unavailable, retrying": "模型不可用，正在重试",
    "Start Voice mode": "开启语音模式",
    "Starts a new sandbox, copying artifacts and uncommitted edits when the current sandbox is running.": "启动新沙箱，在当前沙箱正在运行时复制产物和未提交的编辑。",
    "Remove trigger": "移除触发器",
    "Filter workspaces": "筛选工作区",
    "Dismiss app": "关闭应用",
    "No mic audio detected. Switch microphone.": "未检测到麦克风音频。请切换麦克风。",
    "by Organization": "由组织提供",
    "Open video preview": "打开视频预览",
    "No trajectory found in response": "响应中未找到轨迹",
    "No open threads": "暂无未关闭的线程",
    "Yes, and always allow in this conversation": "是，并在此对话中始终允许",
    "In 3 hours": "3 小时后",
    "Local Chrome": "本地 Chrome",
    "Cannot parse folder URI.": "无法解析文件夹 URI。",
    "Floating chat input": "悬浮对话输入框",
    "Checking app identity…": "正在检查应用身份…",
    "Scheduled run finished.": "定时运行已完成。",
    "No automations yet": "暂无自动化任务",
    "Nothing in this view": "此视图中暂无内容",
    "Drag": "拖动",
    "review comments": "审查评论",
    "Video attachment": "视频附件",
    "Kept in the cloud with your account": "随您的账号保存在云端",
    "Organization MCP Allowlist (Read-Only)": "组织 MCP 允许列表（只读）",
    "Open image preview": "打开图片预览",
    "PR details unavailable": "PR 详情不可用",
    "Query": "查询参数",
    "Agent will always be able to run terminal commands locally and will never request for a review when making changes.": "智能体始终可以在本地运行终端命令，且在进行更改时绝不会请求审查。",
    "Use @drive": "使用 @drive",
    "Some sites block embedding (via X-Frame-Options or CSP) and will show a fallback message. Blocked-page detection is best-effort (based on a load timeout), so it may occasionally be wrong. Use \"Open in new tab\" if a page doesn't load.": "部分网站会阻止嵌入（通过 X-Frame-Options 或 CSP）并显示备用消息。对被阻止网页的检测仅为尽力尝试（基于加载超时），因此偶尔可能会误判。如果网页无法加载，请使用“在新标签页中打开”。",
    "Selected element preview": "所选元素预览",
    "These come with the plugin and can't be revoked.": "这些权限随插件附带，无法撤销。",
    "Global Permissions": "全局权限",
    "Previously used in this run": "本次运行中曾使用",
    "Ready to review": "准备好进行审查",
    "Message not sent": "消息未发送",
    "Higher usage limits, billed through Google One": "更高用量限额，通过 Google One 结算",
    "No matching hosts": "无匹配的主机",
    "Reset Gemini usage": "重置 Gemini 用量",
    "Available licenses": "可用许可",
    "This page isn’t working": "该网页无法正常运作",
    "User cancelled agent execution.": "用户已取消智能体执行。",
    "To continue using this model now, enable AI Credit overages.": "如要立即继续使用此模型，请启用 AI 点数超额使用功能。",
    "Remove from Split": "从拆分视图中移除",
    "Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires Google Chrome.": "为浏览器子智能体配置允许和拒绝的 URL（使用 /browser 调用）。需要使用 Google Chrome。",
    "Loading Chrome profiles…": "正在加载 Chrome 配置文件…",
    "Nothing needs your attention right now. New deliverables, docs, and agent updates will appear here.": "当前没有需要您处理的事项。新的交付成果、文档和智能体动态将显示在此处。",
    "Allow stays disabled until the host verifies this app. You can wait, retry, or deny.": "在宿主应用验证此应用前，“允许”选项将保持停用状态。您可以等待、重试或拒绝。",
    "Username (optional)": "用户名（可选）",
    "Message queued. Sends after agent finishes working. Actions available: Send Now, Edit, Delete.": "消息已排队。将在智能体完成工作后发送。可用操作：立即发送、编辑、删除。",
    "Waiting for subagent": "正在等待子智能体",
    "Upload large folders or batches of files to Google Drive, then reference them directly in your prompt with @drive.": "将大型文件夹或批量文件上传到 Google Drive，然后在提示词中通过 @drive 直接引用它们。",
    "Server URL must not include query parameters or fragments.": "服务器 URL 不得包含查询参数或片段。",
    "Failed to load more plugins. Please try again.": "未能加载更多插件。请重试。",
    "This project overrides your global permission settings.": "此项目会覆盖您的全局权限设置。",
    "System UI": "系统 UI",
    "Out of quota": "配额已用完",
    "Managed by your organization": "由您的组织管理",
    "At Mention Code Block": "@提及代码块",
    "Sending termination request to command": "正在向命令发送终止请求",
    "This workspace overrides your global permission settings.": "此工作区会覆盖您的全局权限设置。",
    "Scroll to Top": "滚动到顶部",
    "by Google": "由 Google 提供",
    "Manage project agent settings and permissions.": "管理项目智能体设置和权限。",
    "Enable the app in System Settings, or drag it in. Already enabled? Remove and re-add the app.": "在“系统设置”中启用该应用，或将其拖入列表中。已启用？请移除并重新添加该应用。",
    "Plugin contents updated": "插件内容已更新",
    "In chat": "在对话中",
    "Always allowed in this project": "在此项目中始终允许",
    "Stage": "舞台",
    "Trust": "信任",
    "Import complete": "导入完成",
    "Use each model's recommended thinking level. Turn off to choose thinking levels manually.": "使用各模型推荐的思考级别。关闭此选项即可手动选择思考级别。",
    "The agent will never request for review.": "智能体绝不会请求审查。",
    "Network access rules": "网络访问规则",
    "Unarchive the main conversation to insert": "取消归档主对话即可插入",
    "Side Question Conversation Log": "支线提问对话记录",
    "Failed to unpin conversation": "未能取消固定对话",
    "Refreshing...": "正在刷新…",
    "Forked conversation ready": "Fork 对话已就绪",
    "Failed to create workspace": "未能创建工作区",
    "This action can't be allowed.": "无法允许此操作。",
    "E.g. locations/global/workforcePools...": "例如：locations/global/workforcePools...",
    "Required by your organization": "由您的组织设为必需",
    "Failed to create folder. Please try again.": "未能创建文件夹。请重试。",
    "Click to disable tool": "点击即可停用工具",
    "Enter a public domain name. IP addresses, localhost, and internal hostnames are not supported.": "请输入公开域名。不支持 IP 地址、localhost 和内部主机名。",
    "No MCP servers are currently allowed by your organization.": "您的组织目前未允许任何 MCP 服务器。",
    "managed by application menu": "由应用菜单管理",
    "Working copy": "工作副本",
    "Amend staged changes into the current commit. This commit is already pushed; amending will require a force push.": "将已暂存的更改修正到当前提交中。此提交已推送；修正后需要强制推送。",
    "Connected just now": "刚刚连接",
    "Computer windows": "电脑窗口",
    "prompt": "提示词",
    "Screen is locked": "屏幕已锁定",
    "on": "在",
    "Connection lost. Showing the last loaded version while reconnecting…": "连接已断开。正在重新连接，当前显示上次加载的版本…",
    "Verify": "验证",
    "Your plans": "您的方案",
    "Requesting your permission in Terminal:": "请求您在终端中授权：",
    "Browser is working": "浏览器正在运行",
    "Hooks run local commands automatically during agent lifecycle events with access to conversation context. Review commands before installing.": "Hook 会在智能体生命周期事件发生时自动运行本地命令，并可访问对话上下文。请在安装前检查命令。",
    "Yes, allow in this conversation": "是，在此对话中允许",
    "Browser tools are not available in this session.": "浏览器工具在此会话中不可用。",
    "An embedded page on this page wants to connect to a USB device": "此页面上的嵌入式页面请求连接到 USB 设备",
    "Virtual File": "虚拟文件",
    "No microphone was found on this machine. Connect or enable an input device and try again.": "本机未找到麦克风。请连接或启用输入设备，然后重试。",
    "Google Doc · PRD": "Google 文档 · PRD",
    "Write": "写入",
    "Your organization's allowlist controls which MCP servers can be installed.": "您的组织允许列表控制可安装哪些 MCP 服务器。",
    "Deliverable": "产物",
    "Get started": "开始使用",
    "Recording...": "正在录音…",
    "Plugins are packaged collections of skills and MCPs to help the Agent work with Google developer products. You can always change your choices in Settings.": "插件是打包整合的 skill 和 MCP 集合，可帮助智能体配合使用 Google 开发者产品。您随时可以在“设置”中更改选择。",
    "Conversation input": "对话输入",
    "Rewind": "回溯",
    "Computer access required": "需要电脑访问权限",
    "Final result screenshot": "最终结果屏幕截图",
    "No connectors available in this project": "此项目中暂无可用的连接器",
    "Reveal in Finder": "在“访达”中显示",
    "Could not read MCP config file": "无法读取 MCP 配置文件",
    "MCP servers": "MCP 服务器",
    "Collapse Plugins": "收起插件",
    "Plugin operations are not supported in this environment.": "此环境中不支持插件操作。",
    "Free tier conversations may be used to improve Google products and AI models, and may be reviewed by people. Avoid sharing confidential information.": "免费层级中的对话可能会用于改进 Google 产品和 AI 模型，且可能会由人工审核。请避免分享机密信息。",
    "Disable Word Wrap": "停用自动换行",
    "Use computer": "使用电脑",
    "Couldn't load branches": "无法加载分支",
    "Deleted secrets cannot be recovered.": "密钥删除后无法恢复。",
    "Steps": "步骤",
    "Too many files to upload": "要上传的文件过多",
    "Your MCP servers": "您的 MCP 服务器",
    "New workspace": "新建工作区",
    "Failed to resolve permissions. Please try again.": "未能解析权限。请重试。",
    "Remove file": "移除文件",
    "Workspace setting": "工作区设置",
    "Skipped command": "已跳过命令",
    "File writes": "文件写入",
    "Non-admin": "非管理员",
    "Image exceeds the 20 MB maximum size": "图片大小超过 20 MB 上限",
    "This page says": "此网页显示",
    "Removing the message from the queue…": "正在从队列中移除该消息…",
    "Basic auth": "基本身份验证",
    "browser": "浏览器",
    "Executed notebook cells": "已执行 Notebook 单元格",
    "The browser was restarted. Pages that were open, text typed into them and sign-ins from before are gone.": "浏览器已重启。之前打开的网页、在其中输入的文本以及登录状态均已清除。",
    "Copy Project Name": "复制项目名称",
    "Only your Google One family plan manager can redeem banked resets.": "只有您的 Google One 家庭方案管理员才能兑换储备重置。",
    "I have a Gemini Enterprise plan or a Google Cloud project": "我有 Gemini Enterprise 方案或 Google Cloud 项目",
    "Starting computer view…": "正在启动电脑视图…",
    "Reply to /help": "回复 /help",
    "Gemini quota restored to 100%! Your banked reset was applied.": "Gemini 配额已恢复至 100%！您的储备重置已应用。",
    "Open Desktop Hub window required": "需要打开桌面中心窗口",
    "Control which apps the agent can use without asking. Terminals, code editors, password managers, and System Settings are always blocked.": "控制智能体在无需询问的情况下可使用的应用。终端、代码编辑器、密码管理器和“系统设置”始终处于阻止状态。",
    "This app is excluded from computer view": "此应用已从电脑视图中排除",
    "Wake now": "立即唤醒",
    "Notification settings": "通知设置",
    "Duplicate workspace name": "工作区名称重复",
    "Hook commands could not be loaded for preview.": "无法加载 Hook 命令以供预览。",
    "Unpin Workspace": "取消固定工作区",
    "Failed to start sign-in": "未能启动登录",
    "Screen locked: agents can't use this Mac until you unlock it": "屏幕已锁定：在您解锁之前，智能体无法使用此 Mac",
    "Open Google Chrome on the SSH host.": "在 SSH 主机上打开 Google Chrome。",
    "Search Workspaces…": "搜索工作区…",
    "New secret value": "新密钥值",
    "Add MCP server": "添加 MCP 服务器",
    "Question waiting": "有问题待回复",
    "Failed to resolve conversation": "未能解决对话",
    "List Network Requests": "网络请求列表",
    "Using system default microphone": "正在使用系统默认麦克风",
    "Checkpoint": "检查点",
    "Approved": "已批准",
    "Only this conversation uses this preset.": "仅此对话使用此预设。",
    "Refresh plan and quota": "刷新方案和配额",
    "API key": "API 密钥",
    "Always on": "始终开启",
    "daemon": "守护进程",
    "Could not load the app view. Try again.": "无法加载应用视图。请重试。",
    "Your Gemini usage does not need a reset right now (all covered limits are already at 100%).": "您的 Gemini 用量目前无需重置（所有适用限额均已达到 100%）。",
    "No microphone was found. Connect or enable an audio input device and try again.": "未找到麦克风。请连接或启用音频输入设备，然后重试。",
    "Confirm sensitive action": "确认敏感操作",
    "Sidecar error": "Sidecar 错误",
    "terminal": "终端",
    "Failed to set permissions for conversation": "未能设置对话权限",
    "Original conversation was deleted": "原对话已删除",
    "Updating will restart the server and apply the latest changes.": "更新将重启服务器并应用最新更改。",
    "Conversation snoozed": "对话已延后",
    "Usage past limits draws from prepaid AI credits.": "超出限额的用量将从预付 AI 点数中扣除。",
    "Shared team agent": "共享团队智能体",
    "Confirm action": "确认操作",
    "Executing notebook": "正在执行 Notebook：",
    "Resetting Gemini usage": "正在重置 Gemini 用量",
    "VCS state is not available": "版本控制状态不可用",
    "Couldn't snooze conversation": "无法延后对话",
    "Manage project folders.": "管理项目文件夹。",
    "Choose whether to be notified when the agent needs your attention or completes a task.": "选择是否在智能体需要您注意或完成任务时接收通知。",
    "Failed to delete skill.": "未能删除 skill。",
    "Operating system": "操作系统",
    "Untrusted folders": "不受信任的文件夹",
    "Move to Workspace": "移动到工作区",
    "Arguments": "参数",
    "Remote Debugging Required": "需要启用远程调试",
    "Started from the subagent conversation": "从子智能体对话发起",
    "background work": "后台任务",
    "Checkpoint (Intent Only)": "检查点（仅意图）",
    "Install or enable the Google Drive plugin in Plugins to search files with @drive: or paste Drive links": "在“插件”中安装或启用 Google Drive 插件，以便使用 @drive: 搜索文件或粘贴 Drive 链接",
    "Open and control tabs from your own Chrome with your sign-ins, security key, and Split View.": "打开并控制您自己的 Chrome 中的标签页，使用您的登录状态、安全密钥和分屏视图。",
    "Plugins views": "插件视图",
    "Unable to load sandboxed HTML preview.": "无法加载沙箱 HTML 预览。",
    "No active computer session": "暂无活跃的电脑会话",
    "Runs when a session starts": "在会话开始时运行",
    "An embedded page on this page wants to connect to a HID device": "此页面上的嵌入式页面请求连接到 HID 设备",
    "Document created and ready to review.": "已创建文档，随时可供审查。",
    "Help:": "帮助：",
    "Delete Conversation": "要删除对话吗？",
    "Browser screenshot": "浏览器屏幕截图",
    "Right-click": "右键点击",
    "Display language for the application interface": "应用界面的显示语言",
    "Guided model selection": "引导式模型选择",
    "Unknown Server": "未知服务器",
    "image for artifact level comment": "产物级评论的图片",
    "Generated media": "生成的媒体",
    "e.g., curl": "例如：curl",
    "Use a Gemini Enterprise license purchased on your own Google Cloud project.": "使用在您自己的 Google Cloud 项目中购买的 Gemini Enterprise 许可证。",
    "Dictation language options": "听写语言选项",
    "Mute tab": "将标签页静音",
    "We couldn't load your available plans. Please try again.": "无法加载您的可用方案。请重试。",
    "Side Question: ": "支线提问：",
    "Signed in with Google": "已使用 Google 账号登录",
    "Expand Plugins": "展开插件",
    "Couldn't stop conversation": "无法停止对话",
    "Failed to decline invitation.": "未能拒绝邀请。",
    "Authorization code was rejected. Paste a fresh code and try again.": "授权码已被拒绝。请粘贴新的授权码并重试。",
    "The selected workspace can't be found. Switch locations to send.": "找不到所选工作区。请切换位置后再发送。",
    "Press key": "按下按键",
    "Loading plans...": "正在加载方案…",
    "Move pointer": "移动指针",
    "Clear file filter": "清除文件筛选条件",
    "title": "标题",
    "End Voice mode": "结束语音模式",
    "Image": "图片",
    "Copied Chrome remote debugging link": "已复制 Chrome 远程调试链接",
    "Allow read access to this path?": "允许读取此路径？",
    "Published site ready to view.": "发布的网站已准备就绪，可供查看。",
    "Manually Captured": "手动捕获",
    "Env var": "环境变量",
    "Take a moment to review, then try again.": "请先查看，然后再试。",
    "Confirmation required": "需要确认",
    "Custom configuration": "自定义配置",
    "Telemetry will be enabled for this conversation; click to disable.": "将为此对话启用遥测；点击即可停用。",
    "Focus app": "切换到应用",
    "This request is no longer available.": "此请求已失效。",
    "Rules and customization token budgets exceeded. Large rules are demoted to path pointers and large customizations are excluded from context.": "已超出规则和自定义项 token 预算。大型规则将降级为路径指针，大型自定义项将被从上下文中排除。",
    "Project setting": "项目设置",
    "Couldn't fetch the link's title.": "无法获取链接标题。",
    "Couldn't load older messages. Try again.": "无法加载较早的消息。请重试。",
    "Microphone capture failed.": "麦克风捕获失败。",
    "Normal": "标准",
    "Subagent worker": "子智能体工作线程",
    "Fewer than 1,000 users": "少于 1,000 位用户",
    "Collapse panel": "收起面板",
    "You can close this tab and return to your IDE.": "您可以关闭此标签页并返回您的 IDE。",
    "Conversation Name": "对话名称",
    "Search shortcuts...": "搜索快捷键…",
    "Value is required.": "值不能为空。",
    "e.g. google or *": "例如 google 或 *",
    "Microphone is in use or unavailable.": "麦克风正被占用或不可用。",
    "Approve & run": "批准并运行",
    "Failed to approve browser interaction": "未能批准浏览器交互",
    "No branches found": "未找到分支",
    "Enter your server URL to continue to OAuth sign-in.": "请输入服务器 URL 以继续进行 OAuth 登录。",
    "Failed to load plugins. Please try again.": "未能加载插件。请重试。",
    "Save rule to always allow access to this resource?": "保存规则以始终允许访问此资源？",
    "Sending is currently disabled": "发送功能目前已停用",
    "Added plugins sync with Antigravity remote.": "已添加的插件会与 Antigravity 远程版同步。",
    "Image and media attachments are not supported with /btw in remote conversations": "在远程对话中使用 /btw 时不支持图片和媒体附件",
    "Try Knowledge Work": "试用 Knowledge Work",
    "Paste .env entries": "粘贴 .env 条目",
    "Choose your preferred terminal and review policies.": "选择您偏好的终端和审查策略。",
    "Notebook viewer": "Notebook 查看器",
    "Available in a moment": "即将可用",
    "Starting…": "正在启动…",
    "Workspaces (Archived)": "工作区（已归档）",
    "Artifact image": "产物图片",
    "MCP config file already exists. Try again.": "MCP 配置文件已存在。请重试。",
    "Save rule to always allow reading this URL?": "保存规则以始终允许读取此 URL？",
    "Add the app in System Settings and enable it. Already enabled? Remove and re-add the app.": "在“系统设置”中添加并启用该应用。已启用？请移除并重新添加该应用。",
    "Customization token budget exceeded. Large customizations are excluded from context.": "已超出自定义项 token 预算。大型自定义项将被从上下文中排除。",
    "username:password": "用户名:密码",
    "An embedded page on this page says": "此网页上的嵌入式页面显示",
    "Agent Access": "智能体访问权限",
    "Failed to save configuration": "未能保存配置",
    "Click to enable tool": "点击即可启用工具",
    "Set up Google Drive": "配置 Google Drive",
    "Scheduled run is waiting for your input.": "定时运行正在等待您的输入。",
    "Thinking...": "正在思考…",
    "Loading messages": "正在加载消息",
    "Using browser · Thinking…": "正在使用浏览器 · 正在思考…",
    "Name unavailable": "名称不可用",
    "Your connection to this site is not fully secure": "您与此网站之间建立的连接并非完全安全",
    "Context window indicator": "上下文窗口指示器",
    "Fires after tool calls finish.": "在工具调用结束后触发。",
    "Live preview unavailable": "实时预览不可用",
    "Found in This Workspace": "在此工作区中找到",
    "Manage workspace resources.": "管理工作区资源。",
    "This project isn't available here right now.": "此项目目前在此处不可用。",
    "Cannot continue a subagent's side question as a new conversation": "无法将子智能体的支线提问作为新对话继续",
    "References": "引用",
    "No sites have cookies in this Chrome profile.": "此 Chrome 配置文件中没有任何网站的 Cookie。",
    "Remote device": "远程设备",
    "Please verify your account to continue using Antigravity.": "请验证您的账号以继续使用 Antigravity。",
    "Sidecar disabled": "Sidecar 已停用",
    "Plugins are disabled by your organization. Built-in plugins remain active.": "插件已被您的组织停用。内置插件仍处于启用状态。",
    "Allow using this MCP tool?": "允许使用此 MCP 工具？",
    "Fires when the execution loop terminates.": "在执行循环终止时触发。",
    "Sign-in didn't finish. Try again.": "登录未完成。请重试。",
    "Video player": "视频播放器",
    "Default Plugins": "默认插件",
    "Plugins are unavailable until your organization's policy loads.": "在您的组织政策加载完成前，插件暂不可用。",
    "Additional voice call feedback": "语音通话补充反馈",
    "Sites with cookies": "存有 Cookie 的网站列表",
    "Configuration parameters are required before this server can be started": "必须先填写配置参数，才能启动此服务器",
    "Previous completed app": "上一个已完成的应用",
    "Cannot continue as a new conversation during Battle Mode — end the battle first": "对战模式期间无法作为新对话继续，请先结束对战",
    "Cloud trigger": "云触发器",
    "Committing...": "正在提交…",
    "Reply, or approve with changes…": "回复，或提出修改并批准…",
    "File path breadcrumbs": "文件路径面包屑导航",
    "Your sign-in session expired. Sign in again to use voice dictation.": "您的登录会话已过期。请重新登录以使用语音听写。",
    "Approximate; may start a few minutes later": "大致时间；可能会晚几分钟启动",
    "Loading bundle...": "正在加载组合包…",
    "Secondary action": "次要操作",
    "Click to load": "点击加载",
    "Not available on your plan": "您的方案不支持",
    "Good voice call": "语音通话很棒",
    "Add env secret": "添加环境变量密钥",
    "Couldn't resolve conversation": "无法解决对话",
    "A bash script run in your cloud environment after cloning repositories.": "克隆代码库后在您的云端环境中运行的 bash 脚本。",
    "Reconnect this machine to view or manage its plugins, skills, and servers.": "请重新连接此机器，以查看或管理其插件、Skill 和服务器。",
    "Import more": "导入更多",
    "Subagent stopped with an error before finishing.": "子智能体在完成前因错误而停止。",
    "Error:": "错误：",
    "Trusted": "受信任",
    "Trust folders in this project?": "要信任此项目中的文件夹吗？",
    "No command.": "暂无命令。",
    "Choose plugins environment": "选择插件环境",
    "All caught up": "已全部处理完毕",
    "Downloads, in progress": "下载内容，正在进行",
    "Save rule to always allow running this command outside the sandbox?": "保存规则以始终允许在沙盒外运行此命令？",
    "About embedding": "关于嵌入的说明",
    "Cleared built-in browser history": "已清除内置浏览器历史记录",
    "Text": "文本",
    "This site’s server IP address could not be found.": "找不到此网站的服务器 IP 地址。",
    "Register this redirect URI on your OAuth client:": "请在您的 OAuth 客户端上注册此重定向 URI：",
    "Bundle contents updated": "组合包内容已更新",
    "Yes, always allow": "是，始终允许",
    "Invalid argument": "参数无效",
    "Message queued. Sends after background work finishes. Actions available: Send Now, Edit, Delete.": "消息已排队。将在后台任务完成后发送。可用操作：立即发送、编辑、删除。",
    "Cannot revert to a message that was cleared to save space": "无法还原到为节省空间而清除的消息",
    "Open browser screenshot": "打开浏览器屏幕截图",
    "Why did you choose this response?": "您为什么选择此回答？",
    "Open doc": "打开文档",
    "Remove or retry failed attachments before sending": "发送前请移除上传失败的附件或重试",
    "No workspaces found. Switch locations to continue.": "未找到任何工作区。请切换位置以继续。",
    "No projects": "暂无项目",
    "Honors standard VS Code shortcuts without collisions (e.g. Ctrl+L Focus Input, Ctrl+Shift+L New Conversation, Ctrl+Shift+A Picker, Ctrl+Shift+, Settings).": "遵循标准 VS Code 快捷键且无冲突（例如 Ctrl+L 聚焦输入框、Ctrl+Shift+L 新建对话、Ctrl+Shift+A 选择器、Ctrl+Shift+, 设置）。",
    "Starting browser…": "正在启动浏览器…",
    "Client secret (optional)": "客户端密钥（可选）",
    "Scroll to view more files": "滚动即可查看更多文件",
    "Best of N is not supported on Remote Control conversations.": "远程控制对话不支持 Best of N。",
    "cumulative total for the conversation up to this point": "截至目前的对话累计总计",
    "Creating project…": "正在创建项目…",
    "Folder is empty": "文件夹为空",
    "Days": "星期",
    "Send the recorded audio clip alongside unedited dictated text for Gemini models.": "为 Gemini 模型同时发送录制的音频片段和未经编辑的听写文本。",
    "Text viewer": "文本查看器",
    "Agents created by this automation run in a dedicated workspace with its own permissions. You can change the permissions in the workspace settings page.": "此自动化任务创建的智能体会在具有独立权限的专用工作区中运行。您可以在工作区设置页面中更改权限。",
    "Included in:": "包含于：",
    "Move Conversation": "移动对话",
    "Archive conversation": "归档对话",
    "Malformed data:image URL": "data:image URL 格式错误",
    "Any resource": "任何资源",
    "Scrolled": "已滚动",
    "Unnamed Theme": "未命名主题",
    "Uses standalone Antigravity chords (e.g. Ctrl+I Focus Input, Ctrl+Shift+O New Conversation, Ctrl+K Picker in chat, Ctrl+, Settings, Ctrl+[/] History). Replaces Go to Symbol (Ctrl+Shift+O) and Trigger Suggest (Ctrl+I), and rebinds VS Code Settings to Ctrl+Alt+,.": "使用独立的 Antigravity 组合键（例如 Ctrl+I 聚焦输入框、Ctrl+Shift+O 新建对话、Ctrl+K 对话内选择器、Ctrl+, 设置、Ctrl+[/] 历史记录）。这会替换“转到符号”(Ctrl+Shift+O) 和“触发建议”(Ctrl+I)，并将 VS Code 设置重新绑定为 Ctrl+Alt+,。",
    "The selected project can't be found. Switch locations to send.": "找不到所选项目。请切换位置后再发送。",
    "Allow Gemini to notify you when the agent needs your attention or completes a task.": "允许 Gemini 在智能体需要您注意或完成任务时通知您。",
    "Remote branch": "远程分支",
    "Signed in on this computer": "已在此计算机上登录",
    "Couldn’t read that element. Try again.": "无法读取该元素。请重试。",
    "Only use MCP servers from developers you trust. Google does not control which tools developers make available and cannot verify that they will work as intended or that they won't change.": "请仅使用您信任的开发者提供的 MCP 服务器。Google 无法控制开发者提供哪些工具，也无法验证这些工具是否能按预期运行或不会发生变化。",
    "Link": "链接",
    "This site cannot provide a secure connection.": "此网站无法提供安全连接。",
    "Copy Link Address": "复制链接地址",
    "Copy image": "复制图片",
    "Original conversation": "原始对话",
    "Rate call": "评价通话",
    "Failed to delete API key. Please try again.": "未能删除 API 密钥。请重试。",
    "Fig share": "Fig 共享",
    "Placeholder env var is required.": "占位符环境变量不能为空。",
    "Timed out waiting for commit message generation": "等待生成提交消息时超时",
    "People": "人员",
    "Show a floating input bar at the bottom when the side panel is maximized.": "侧边栏最大化时，在底部显示悬浮输入栏。",
    "Couldn't trust these folders. Try again.": "无法信任这些文件夹。请重试。",
    "Import from Chrome": "从 Chrome 导入",
    "Active now": "当前正在使用",
    "Rewinds the conversation only. Files in this folder stay as they are now.": "仅回溯对话。此文件夹中的文件保持不变。",
    "Setup script": "设置脚本",
    "Orchestrator model selection": "Orchestrator 模型选择",
    "Doc reviewed": "已审阅文档",
    "Keyboard shortcuts": "键盘快捷键",
    "Mentioned": "被提及",
    "Failed to archive workspace": "未能归档工作区",
    "Invalid GitHub token. Please check the token and try again.": "GitHub 令牌无效。请检查令牌后重试。",
    "User type": "用户类型",
    "Could not access your microphone. Make sure no other app is using it and try again.": "无法访问麦克风。请确保没有其他应用正在使用麦克风，然后重试。",
    "Pause this agent; it keeps its place and streams. Resume to continue.": "暂停此智能体；它将保持当前位置并继续流式传输。点击恢复以继续。",
    "Could not load plugin panels": "无法加载插件面板",
    "Each rule lets the agent run the listed workflow files on the listed refs — each a comma-separated list like ci.yml, deploy.yml and main, dev (glob patterns like fix-* allowed), or * for all. Both fields must be set for a rule to grant anything.": "每条规则允许智能体在列出的引用上运行列出的工作流文件：两者均使用以逗号分隔的列表，例如 ci.yml, deploy.yml 和 main, dev（支持 fix-* 等 glob 模式），或使用 * 表示全部。两个字段均须设置，规则才会授予任何权限。",
    "Hide all": "隐藏全部",
    "No matching workspaces": "未找到匹配的工作区",
    "Notebook cell output": "笔记本单元格输出",
    "Saved in unavailable projects": "保存在不可用项目中",
    "Settings for conversations outside of workspaces.": "工作区外对话的设置。",
    "Runs before every agent turn": "在每个智能体轮次前运行",
    "JJ worktree": "JJ 工作树",
    "Runs on every user prompt": "在每次提交用户提示词时运行",
    "Joining…": "正在加入…",
    "You're viewing a local or shared file": "您正在查看一个本地文件或共享文件",
    "Manage project folders and settings.": "管理项目文件夹和设置。",
    "Make default: this account": "设为默认：此账号",
    "Review skill before installing": "安装前请检查 skill",
    "Add bundle": "添加组合包",
    "Untitled conversation": "无标题对话",
    "No Plugins Available": "暂无可用插件",
    "Failed to reset API key. Please try again.": "未能重置 API 密钥。请重试。",
    "Foreground action": "前台操作",
    "Agent finished. Queued messages send after background work finishes.": "智能体已完成工作。排队的消息将在后台任务完成后发送。",
    "Finder": "访达",
    "Creating...": "正在创建…",
    "Failed to execute notebook cells": "未能执行 Notebook 单元格",
    "Project location": "项目位置",
    "Failed to toggle plugin. Please try again.": "未能启用或停用插件。请重试。",
    "Repository access required": "需要代码库访问权限",
    "Save rule to always allow read access to this path?": "保存规则以始终允许读取此路径？",
    "Automation backlog": "自动化积压",
    "Press Enter to send, Shift+Enter for a new line.": "按 Enter 键发送，按 Shift+Enter 换行。",
    "Voice dictation lost connection. Check your network and try again.": "语音听写连接已断开。请检查网络连接，然后重试。",
    "Gemini limits": "Gemini 限额",
    "Retry loading media": "重试加载媒体",
    "Paused": "已暂停",
    "Pre Tool Use": "工具使用前",
    "Header prefix (optional)": "标头前缀（可选）",
    "Validation failed. Please verify requirements and try again.": "验证失败。请核实要求并重试。",
    "After image": "修改后的图片",
    "Open Browser Settings": "打开浏览器设置",
    "Device Control and Data Access": "设备控制和数据访问",
    "Error occurred": "出现错误",
    "Desktop": "桌面",
    "MCP server": "MCP 服务器",
    "Archive Conversation": "归档对话",
    "Expanded table": "已展开的表格",
    "Started from the subagent conversation. Show in subagent conversation": "从子智能体对话发起。在子智能体对话中查看",
    "Review details": "查看详情",
    "Markdown artifact width": "Markdown 产物宽度",
    "Upload exceeds size limit": "上传内容超过大小上限",
    "Cannot revert messages with file diff comments": "无法还原包含文件差异评论的消息",
    "Exit split": "退出分屏",
    "Couldn’t verify this app with the host. Allow stays disabled — retry or deny.": "无法通过宿主应用验证此应用。“允许”选项将保持停用状态，请重试或拒绝。",
    "Searching...": "正在搜索…",
    "Pull request actions": "Pull Request 操作",
    "No shared path provided": "未提供共享路径",
    "Stay restricted": "保持受限状态",
    "0 B": "0 字节",
    "No matching projects": "未找到匹配的项目",
    "Workspace General": "工作区常规",
    "Save rule to always allow running this command?": "保存规则以始终允许运行此命令？",
    "Show all": "显示全部",
    "Parent thread": "父级线程",
    "Before image": "修改前的图片",
    "Limited usage, billed through Google One": "用量有限，通过 Google One 结算",
    "Import to Antigravity": "导入到 Antigravity",
    "Good Response": "答得好",
    "Accept an invitation to add the project to your sidebar.": "接受邀请，即可将项目添加到边栏。",
    "At least one allowed host is required.": "必须提供至少一个允许的主机。",
    "App permissions were reset. Every app asks again.": "应用权限已被重置。每个应用将重新进行询问。",
    "Your 5-hour usage limit has been reached.": "您已达到 5 小时用量限额。",
    "Double-click": "双击",
    "Loading Remote Control QR code…": "正在加载远程控制二维码…",
    "Query param is required.": "查询参数不能为空。",
    "Could not reach GitHub to validate the token. Check your connection.": "无法连接到 GitHub 以验证令牌。请检查您的网络连接。",
    "I’ll enter it": "我来输入",
    "e.g. Api-Token ": "例如：Api-Token ",
    "Filter feed": "筛选动态",
    "Failed to reorder queued messages": "未能调整排队消息的顺序",
    "Computer view is unavailable": "电脑视图不可用",
    "Full screen": "全屏",
    "Environment paused. Click to resume it and load the video.": "环境已暂停。点击即可恢复并加载视频。",
    "Proceed to this site (unsafe)": "继续前往此网站（不安全）",
    "No models available": "暂无可用模型",
    "Browser steps": "浏览器步骤",
    "Available on your next message": "将在您的下一条消息中可用",
    "File access rules": "文件访问规则",
    "Requires manual review for all terminal commands and file accesses outside of the working folders.": "所有终端命令以及工作文件夹之外的文件访问均需要人工审查。",
    "Show how full the context window is next to the send button. Click it for a breakdown.": "在发送按钮旁显示上下文窗口的占用情况。点击即可查看明细。",
    "No plan found": "未找到任何方案",
    "Add secret": "添加密钥",
    "Verifying action…": "正在验证操作…",
    "This site can’t be reached": "无法访问此网站",
    "Network Secret": "网络密钥",
    "Sign in to an app once and your agent can use it on any device. Newly connected apps are available on your next message. Open an app to see the account it uses or to disconnect it.": "只需登录一次应用，您的智能体即可在任意设备上使用该应用。新连接的应用将在您的下一条消息中可用。打开应用即可查看其使用的账号或断开连接。",
    "e.g. work": "例如：工作",
    "Suggested sending input to command": "已建议向命令发送输入",
    "Scrolling up": "正在向上滚动",
    "This project was created for an automation.": "此项目是为自动化任务创建的。",
    "Inspect": "检查",
    "New Workspace...": "新建工作区...",
    "Web browsers can't be controlled by Computer Use. Browser Use isn't available to handle web pages right now.": "计算机使用无法控制网页浏览器。浏览器使用目前无法处理网页。",
    "Open to review and confirm before the agent continues.": "请打开查看并确认，以便智能体继续。",
    "If your server requires an OAuth redirect URI, register:": "如果您的服务器需要 OAuth 重定向 URI，请注册：",
    "Capture screen": "截取屏幕",
    "Microphone access for this SSH host was denied. Quit and reopen the app to be asked again.": "此 SSH 主机的麦克风访问权限已被拒绝。请退出并重新打开应用，以便系统再次向您询问。",
    "Still connecting…": "仍在连接…",
    "Applied": "已应用",
    "Could not load plugin panels.": "无法加载插件面板列表。",
    "Close references": "关闭引用",
    "Could not determine MCP config file path. Please check your home directory settings.": "无法确定 MCP 配置文件路径。请检查您的主目录设置。",
    "No cookies found for the selected sites in Chrome.": "在 Chrome 中未找到所选网站的 Cookie。",
    "Cannot revert messages from before this conversation was forked": "无法还原此对话 Fork 之前的消息",
    "Credentials stay on this machine and are only sent to the domains listed.": "凭据保留在本机，且仅发送至所列域名。",
    "context": "上下文",
    "Runs after every agent turn": "在每个智能体轮次后运行",
    "Copy OAuth redirect URI": "复制 OAuth 重定向 URI",
    "Started during the main conversation": "在主对话期间发起",
    "Scroll turns up": "向上滚动轮次",
    "Type to search settings": "输入内容以搜索设置",
    "Purchase": "购买",
    "Inspect window": "检查窗口",
    "No workspaces": "暂无工作区",
    "Failed to delete credential.": "未能删除凭据。",
    "Microphone is already in use by another recording session.": "麦克风已被另一个录音会话占用。",
    "Terminal execution policy": "终端执行策略",
    "Enter the required configuration values to install this MCP server.": "请输入安装此 MCP 服务器所需的配置值。",
    "Manage workspace agent settings and permissions.": "管理工作区智能体设置和权限。",
    "Failed to save changes.": "未能保存更改。",
    "Yes, save rule in this conversation": "是，在此对话中保存规则",
    "Your connection expired. Enter your server URL to reconnect.": "您的连接已过期。请输入服务器 URL 以重新连接。",
    "Your quota for this model has been reached.": "您使用此模型的配额已用完。",
    "Pay-as-you-go enabled.": "已启用随用随付。",
    "Cloud automation credentials expired — re-authorize to resume scheduled runs.": "云自动化凭据已过期，请重新授权以恢复定时运行。",
    "Started during the subagent conversation": "在子智能体对话期间发起",
    "Couldn't mark as unread conversation": "无法将对话标记为未读",
    "Open in side pane": "在侧边栏中打开",
    "Manage workspace resources and settings.": "管理工作区资源和设置。",
    "Google Doc": "Google 文档",
    "Couldn't rename conversation": "无法重命名对话",
    "Proceed with implementation plan": "继续执行实施计划",
    "Scroll left": "向左滚动",
    "Start fresh or import settings from another IDE": "全新开始或从其他 IDE 导入设置",
    "e.g., npm test": "例如：npm test",
    "Couldn’t send. Try again.": "未能发送。请重试。",
    "Next completed app": "下一个已完成的应用",
    "Ready for your review and sign-off.": "已准备好供您审查并签收。",
    "Subagent is blocked and needs your decision.": "子智能体已被阻止，需要您做出决定。",
    "Yesterday": "昨天",
    "Side question answered.": "支线提问已回答。",
    "Exit side-by-side mode and restore layout": "退出并排模式并恢复布局",
    "Yes": "是",
    "No plan found for this account. Antigravity may not be set up or available for your organization yet.": "未找到此账号的任何方案。Antigravity 可能尚未面向您的组织完成设置或开放使用。",
    "Enter credentials directly in the app, then reply in chat.": "直接在应用中输入凭据，然后在聊天中回复。",
    "Sending input to command": "正在向命令发送输入",
    "Computer screenshot": "电脑屏幕截图",
    "Update all": "全部更新",
    "Gemini quota reset": "Gemini 配额重置",
    "Toggle checkerboard background": "切换棋盘格背景",
    "Failed to accept invitation.": "未能接受邀请。",
    "The app needs both permissions to use your computer.": "该应用需要这两项权限才能使用您的电脑。",
    "Each run continues this automation’s latest unarchived conversation, or starts one if there is none.": "每次运行都会继续此自动化任务的最新未归档对话；如果尚无此类对话，则会发起新对话。",
    "Snoozed": "已延后",
    "Unverified": "未验证",
    "empty message": "空消息",
    "Merged": "已合并",
    "This file type is not currently supported in remote mode": "远程模式下暂不支持此文件类型",
    "Open in external browser": "在外部浏览器中打开",
    "Allow a one-time administrator (UAC) elevation?": "允许一次性管理员 (UAC) 提权？",
    "Enter your server hostname to continue to OAuth sign-in.": "请输入服务器主机名以继续进行 OAuth 登录。",
    "New value": "新值",
    "Dragging": "正在拖动",
    "Resize details panel": "调整详情面板大小",
    "Deadline exceeded": "已超时",
    "Voice dictation failed. Please try again.": "语音听写失败。请重试。",
    "(no title)": "（无标题）",
    "Scan again": "重新扫描",
    "Dismiss microphone warning": "关闭麦克风警告",
    "Microphone blocked in system settings.": "系统设置中已阻止麦克风。",
    "Loading Chrome sites…": "正在加载 Chrome 网站…",
    "Click to respond to the questions.": "点击即可回答这些问题。",
    "Couldn't delete conversation": "无法删除对话",
    "Type a message or attach a file to send": "输入消息或附加文件即可发送",
    "Add automation": "添加自动化任务",
    "Dismiss voice dictation error": "关闭语音听写错误提示",
    "Use this form if you cannot connect to Remote Control. If your instance is already connected and you are experiencing issues in the browser, report directly from the Remote Control web page so that relevant logs are included. Some helpful information includes:": "如果您无法连接到远程控制，请使用此表单。如果您的实例已连接，但您在浏览器中遇到问题，请直接从远程控制网页报告问题，以便附上相关日志。有用的信息包括：",
    "Sent input to command": "已向命令发送输入",
    "Add extra header": "添加额外标头",
    "Custom Header": "自定义标头",
    "Token rejected": "令牌已被拒绝",
    "No rate card for this model; showing comparable rates.": "暂无此模型的费率表；当前显示可比费率。",
    "Most popular first": "最热门优先",
    "Projects (Archived)": "项目（已归档）",
    "valid schedule": "有效的时间表",
    "Put large folders or batches of files in Google Drive, then set up the Google Drive plugin to reference them directly with @drive.": "将大型文件夹或批量文件放入 Google Drive，然后配置 Google Drive 插件，即可通过 @drive 直接引用它们。",
    "You have a banked reset — use it now to restore 100%.": "您有储备重置，立即使用即可恢复至 100%。",
    "Covered by Banked Resets": "适用储备重置",
    "not available, opens in your browser": "不可用，在浏览器中打开",
    "Cookies the built-in browser stores for each site. Deleting a site's cookies usually signs you out of it. Other site data (local storage, IndexedDB, cache) is cleared only by Browsing data → Clear.": "内置浏览器为每个网站存储的 Cookie。删除网站的 Cookie 通常会使您退出该网站的登录状态。其他网站数据（本地存储、IndexedDB、缓存）只能通过“浏览数据 → 清除”来清除。",
    "Add custom server": "添加自定义服务器",
    "Wait for the current response to finish before sending a message.": "请等待当前回复完成后再发送消息。",
    "Failed to load threads": "未能加载线程",
    "Could not load the plugin panel.": "无法加载插件面板。",
    "Bring rules, skills, MCP servers, and recent local chats from other coding apps into Antigravity.": "将其他编程应用中的规则、skill、MCP 服务器和近期本地对话导入 Antigravity。",
    "DevTools port is still closed. Please make sure Chrome is running with remote debugging enabled.": "DevTools 端口仍处于关闭状态。请确保 Chrome 正在运行且已启用远程调试。",
    "Telemetry is off for all conversations.": "所有对话的遥测均已关闭。",
    "Couldn't restore conversation": "无法恢复对话",
    "Scheduled automation": "定时自动化",
    "(opens in external browser)": "（在外部浏览器中打开）",
    "Cannot revert a message that is still being sent": "无法还原仍在发送中的消息",
    "Selected region": "所选区域",
    "RECOMMENDED": "推荐",
    "Play": "播放",
    ", from a plugin": "，来自插件",
    "Install popular language extensions. Language extensions are required for some Agent features. Other extensions can be found on the marketplace in the editor.": "安装热门语言扩展程序。部分智能体功能需要使用语言扩展程序。您可以在编辑器的插件市场中找到其他扩展程序。",
    "Scanning for other coding apps…": "正在扫描其他编程应用…",
    "Sign in required.": "需要登录",
    "Select workspace": "选择工作区",
    "Configuration saved successfully!": "已成功保存配置！",
    "Import selected": "导入所选项",
    "The agent will frequently ask for review.": "智能体会频繁请求审查。",
    "Other options": "其他选项",
    "Timed out fetching the link's title.": "获取链接标题超时。",
    "Cannot revert messages before or at the point where Best of N mode was triggered": "无法还原触发 Best of N 模式时或之前的消息",
    "Address bar": "地址栏",
    "Unable to load preview media.": "无法加载预览媒体内容。",
    "Failed to load token from ~/.env": "未能从 ~/.env 加载令牌",
    "Failed to acquire a 2D canvas context": "未能获取 2D 画布上下文",
    "From settings": "来自设置",
    "UI Plugin (SidePanel)": "UI 插件（侧边栏）",
    "Context Window": "上下文窗口",
    "Check if there is a typo in the address, or open the page in your external browser.": "请检查网址中是否有拼写错误，或在外部浏览器中打开此页面。",
    "An embedded page on this page wants to connect to a serial port": "此页面上的嵌入式页面请求连接到串口",
    "Worktrees are a git feature. This folder is shared as is.": "工作树是 Git 的一项功能。此文件夹按原样共享。",
    "Paused: setup required to re-enable.": "已暂停：需要完成设置才能重新启用。",
    "Needs your approval": "需要您的批准",
    "Click to learn more about sources": "点击即可详细了解来源",
    "Pin Entire Workspace": "固定整个工作区",
    "Most relevant first": "最相关优先",
    "No Results": "无结果",
    "Pay-as-you-go usage is not enabled": "未启用随用随付用量",
    "Could not find the MCP config file.": "无法找到 MCP 配置文件。",
    "No events recorded.": "未记录任何事件。",
    "Toggle language list": "切换语言列表",
    "Permission was denied. Allow microphone access in your browser or system settings and try again.": "权限被拒绝。请在浏览器或系统设置中允许访问麦克风，然后重试。",
    "HTML viewer": "HTML 查看器",
    "Watch live": "实时查看",
    "Cookie name": "Cookie 名称",
    "Sidecar View": "Sidecar 视图",
    "Open sign-in page": "打开登录页面",
    "Error sending input to command": "向命令发送输入时出错",
    "Switch branch": "切换分支",
    "Microphone blocked in browser site settings.": "浏览器网站设置中已阻止麦克风。",
    "account connection": "账号连接",
    "Account Error:": "账号错误：",
    "Your plan (ADC)": "您的方案 (ADC)",
    "Manually Rejected": "手动拒绝",
    "Failed to archive project": "未能归档项目",
    "Name is required.": "名称不能为空。",
    "Review plugin before installing": "安装前请检查插件",
    "Your banked reset was applied. You can continue your conversation immediately.": "您的储备重置已应用。您可以立即继续对话。",
    "Table": "表格",
    "Agents Options": "智能体选项",
    "Banked resets vault": "储备重置保险柜",
    "Signed in in Chrome": "已在 Chrome 中登录",
    "Press Cmd+Enter to send, Enter for a new line.": "按 Cmd+Enter 发送，按 Enter 键换行。",
    "Show tool arguments": "显示工具参数",
    "JavaScript execution policy": "JavaScript 执行策略",
    "Open in Tab": "在标签页中打开",
    "This project is in Restricted Mode because it contains an untrusted folder. Customizations from this project (MCP servers, hooks, agents, plugins, environment variables) are blocked until all of its folders are trusted.": "由于此项目包含不受信任的文件夹，因此正处于受限模式。在信任其所有文件夹之前，系统会阻止此项目中的自定义项（MCP 服务器、Hook、智能体、插件、环境变量）。",
    "Other credentials stay on this machine.": "其他凭据保留在本机。",
    "No commits yet": "尚无提交",
    "Loading messages…": "正在加载消息…",
    "Could not check Chrome profiles.": "无法检查 Chrome 配置文件。",
    "Project required": "需要选择项目",
    "A remote device connected to this computer.": "有一台远程设备已连接到此计算机。",
    "Scroll up": "向上滚动",
    "Failed to encode image as PNG": "未能将图片编码为 PNG",
    "Automatic": "自动",
    "Expand panel": "展开面板",
    "No active browser session": "暂无活跃浏览器会话",
    "Document attachment": "文档附件",
    "Run now": "立即运行",
    "Available in new conversations": "将在新对话中可用",
    "Invite now": "立即邀请",
    "Import could not be completed. Review your selection and try again.": "无法完成导入。请检查您的选择并重试。",
    "Microphone didn't respond.": "麦克风未响应。",
    "Unmute tab": "取消标签页静音",
    "Your models and quota now reflect your new plan.": "您的模型和配额现已按新方案更新。",
    "Use Browser Use for web pages": "使用“浏览器使用”处理网页",
    "Failed to update permissions. Please try again.": "未能更新权限。请重试。",
    "Folders cannot be attached": "无法附加文件夹",
    "Idle Guard Warning": "空闲保护警告",
    "Post Invocation": "调用后",
    "Enter a URL above to open a tab here, attach an open tab from this window, or place it side-by-side with Split View.": "在上方输入 URL 即可在此打开标签页、关联此窗口中已打开的标签页，或使用分屏视图并排显示。",
    "Open Workspaces": "打开工作区",
    "Continue in Shared Workspace": "在共享工作区中继续",
    "Browser Use unavailable": "浏览器使用不可用",
    "Ask a side question": "发起侧边提问",
    "Response actions": "回答操作",
    "Blocked: file type not allowed": "已阻止：不允许的文件类型",
    "You can always change this in Settings.": "您随时可以在“设置”中更改此设置。",
    "Web browsers can't be controlled by Computer Use. Set up Browser Use in Browser Settings to handle web pages.": "计算机使用无法控制网页浏览器。请在“浏览器设置”中设置浏览器使用，以处理网页。",
    "Removed": "已移除",
    "Allow running this command outside the sandbox?": "允许在沙盒外运行此命令？",
    "builtin": "内置",
    "5-hour usage limit reached": "已达到 5 小时用量限额",
    "Failed to return conversation to Inbox": "未能将对话移回收件箱",
    "Listed in Your Config": "已列入您的配置",
    "No KEY=VALUE entries found in .env text.": "在 .env 文本中未找到任何 KEY=VALUE 条目。",
    "Close split view": "关闭分屏视图",
    "Pre Invocation": "调用前",
    "e.g., https://example.com": "例如：https://example.com",
    "Enable sounds for agent": "启用智能体提示音",
    "Custom context menus": "自定义上下文菜单",
    "Failed to delete plugin. Please try again.": "未能删除插件。请重试。",
    "Draft": "草稿",
    "Snooze conversation": "延后对话",
    "An automation with this name already exists on this computer. Run it remotely, or go back and rename it.": "此计算机上已存在使用此名称的自动化任务。请远程运行，或返回并重命名。",
    "Prototype": "原型",
    "From workflow": "来自工作流",
    "Choice already saved": "选择已保存",
    "This deletes the server from your plugins and signs you out of it.": "此操作会从您的插件中删除该服务器，并使您退出该服务器的登录状态。",
    "Manage project resources and settings.": "管理项目资源和设置。",
    "Delete Group": "删除分组",
    "Scrolling right": "正在向右滚动",
    "You can view or manage plugins, skills, and servers once this machine is connected and available.": "此机器连接并可用后，您即可查看或管理插件、Skill 和服务器。",
    "Readme": "自述文件",
    "Failed to load your plugins. Please try again.": "未能加载您的插件。请重试。",
    "Open app": "打开应用",
    "This plugin is currently stopped. Events and stdout streams will appear here once started.": "此插件当前已停止。启动后，事件和 stdout 流将显示在此处。",
    "Simulating Key Press in Browser": "正在浏览器中模拟按键",
    "Legacy Dark": "旧版深色",
    "Grid": "网格",
    "Disconnect account": "断开账号连接",
    "Finish signing in in your browser.": "请在浏览器中完成登录。",
    "Search...": "搜索…",
    "Loading app...": "正在加载应用…",
    "Continue as a New Conversation": "作为新对话继续",
    "Yes, always allow in this project": "是，在此项目中始终允许",
    "The plugin marketplace is disabled by your organization.": "插件市场已被您的组织停用。",
    "Computer steps": "电脑步骤",
    "Manage project resources.": "管理项目资源。",
    "Couldn't load older messages · Retry": "无法加载较早的消息 · 重试",
    "Rejected sending termination request to command": "已拒绝向命令发送终止请求",
    "Queued message sent": "排队消息已发送",
    "Gemini API key": "Gemini API 密钥",
    "Workflow files": "工作流文件",
    "System Message": "系统消息",
    "How to reconnect.": "如何重新连接",
    "Live": "实时",
    "Ready for your review.": "已就绪，请您审阅。",
    "Open parent conversation": "打开父对话",
    "Manage workspace folders and settings.": "管理工作区文件夹和设置。",
    "New Project...": "新建项目...",
    "File name is required": "文件名不能为空",
    "The selected workspace can't be found. Pick another workspace from the workspace selector to send.": "找不到所选工作区。请从工作区选择器中选择其他工作区后再发送。",
    "Capture window": "截取窗口",
    "Experimental": "实验性",
    "Could not determine the GitHub username for this token.": "无法确定此令牌对应的 GitHub 用户名。",
    "This setting is turned off for your account.": "您的账号已关闭此设置。",
    "Rate limited": "速率受限",
    "Allow running this command?": "允许运行此命令？",
    "Select option": "选择选项",
    "Waking in 3 hours.": "将在 3 小时后唤醒。",
    "Plugin removal is not available.": "插件移除功能不可用。",
    "This service is disabled by your organization administrator.": "此服务已被您的组织管理员停用。",
    "Relaunch the app to apply Screen Recording.": "重新启动应用以使“屏幕录制”权限生效。",
    "Cannot revert messages with file comments": "无法还原包含文件评论的消息",
    "Select element": "选择元素",
    "Voice Mode": "语音模式",
    "File changes before the fork point can't be reverted because they belong to the original conversation.": "无法还原 Fork 点之前的文件更改，因为它们属于原对话。",
    "Save rule to always allow executing actions on this URL?": "保存规则以始终允许对此 URL 执行操作？",
    "Side question message": "侧边提问消息",
    "Microphone access is blocked by your operating system. Grant microphone permission in System Settings and try again.": "操作系统已阻止访问麦克风。请在“系统设置”中授予麦克风权限，然后重试。",
    "Show details (i)": "显示详情 (i)",
    "Close invitations popover": "关闭邀请弹窗",
    "Granted": "已授予",
    "Show Less": "收起",
    "App view for tool": "工具的应用视图",
    "What to import": "要导入的内容",
    "Waiting for attachments to finish uploading…": "正在等待附件上传完成…",
    "Search Settings": "搜索设置项",
    "Blocked external navigation": "已阻止外部导航",
    "Fires after a tool step completes.": "在工具步骤完成后触发。",
    "Invalid notebook JSON.": "Notebook JSON 无效。",
    "Using system default microphone.": "正在使用系统默认麦克风。",
    "Pay only for the tokens you use, billed through Gemini platform.": "仅按实际使用的 token 付费，通过 Gemini 平台结算。",
    "Input": "输入",
    "<1m": "<1 分钟",
    "Add site": "添加网站",
    "Stage and amend all changes into the current commit. This commit is already pushed; amending will require a force push.": "暂存所有更改并将其修正到当前提交中。此提交已推送；修正后需要强制推送。",
    "Close details": "关闭详细信息",
    "Google Search": "Google 搜索",
    "Waiting to confirm a sensitive action": "等待确认敏感操作",
    "This page is taking longer than expected to load, or it may be blocking embedded views (via X-Frame-Options or CSP).": "此网页的加载时间超出预期，或者可能阻止嵌入式视图（通过 X-Frame-Options 或 CSP）。",
    "Starting...": "正在启动…",
    "Opens the New Conversation screen for this workspace": "打开此工作区的“新建对话”界面",
    "Added plugins are available on your next message and sync with Antigravity app.": "已添加的插件将在您的下一条消息中可用，并与 Antigravity 应用同步。",
    "The selected project can't be found. Pick another project from the project selector to send.": "找不到所选项目。请从项目选择器中选择其他项目后再发送。",
    "Continue in New Workspace": "在新工作区中继续",
    "Run commands in sandbox; ask before sensitive operations.": "在沙箱中运行命令；执行敏感操作前先询问。",
    "Refresh models": "刷新模型",
    "Finalizing...": "正在完成…",
    "This site took too long to respond.": "此网站的响应时间过长。",
    "You still have at least 20% quota remaining. Unused quota won't carry over.": "您至少还剩 20% 的配额。未使用的配额不会结转。",
    "Uploading...": "正在上传…",
    "Configure your keybindings.": "配置按键绑定。",
    "Send Message": "发送消息",
    "Search projects...": "搜索项目…",
    "Conversation link": "对话链接",
    "Failed to save API key. Please try again.": "未能保存 API 密钥。请重试。",
    "Could not verify app identity": "无法验证应用身份",
    "e.g., /path/to/file": "例如：/path/to/file",
    "Upload to Remote": "上传到 Remote",
    "This page wants to connect to a USB device": "此页面请求连接到 USB 设备",
    "Couldn't trust this project. Try again.": "无法信任此项目。请重试。",
    "Confirmation": "确认",
    "Creating the forked conversation...": "正在创建 Fork 对话…",
    "Agent-driven development": "智能体驱动开发",
    "Loading computer steps…": "正在加载电脑步骤…",
    "Issue actions": "Issue 操作",
    "Simulated Key Press in Browser": "已在浏览器中模拟按键",
    "Enter a name for each header.": "请为每个标头输入名称。",
    "Task completed": "任务已完成",
    "Today": "今天",
    "Accept an invitation to add the shared agent to your sidebar.": "接受邀请，即可将共享智能体添加到边栏。",
    "Telemetry will be disabled for this conversation; click to enable.": "将为此对话停用遥测；点击即可启用。",
    "Pressing Space": "正在按下空格键",
    "Configure Your Editor": "配置编辑器",
    "This site refused to connect.": "此网站拒绝了我们的连接请求。",
    "Couldn't archive conversation": "无法归档对话",
    "Search workspace folders": "搜索工作区文件夹",
    "Select one of the options below.": "请从下方选择一个选项。",
    "Search conversations, commands, and settings...": "搜索对话、命令和设置…",
    "default": "默认账号",
    "Directories": "目录",
    "Authorization code sign-in is unavailable in this version.": "授权码登录在此版本中不可用。",
    "Audio player": "音频播放器",
    "Error sending termination request to command": "向命令发送终止请求时出错",
    "e.g. ci.yml,deploy.yml or *": "例如 ci.yml,deploy.yml 或 *",
    "Toggle sidebar": "显示/隐藏边栏",
    "New project": "新建项目",
    "Starting computer…": "正在启动电脑…",
    "Earlier": "更早",
    "Review-driven development": "审查驱动开发",
    "Video": "视频",
    "OAuth client": "OAuth 客户端",
    "Marketing emails": "营销电子邮件",
    "No saved app permissions.": "暂无保存的应用权限。",
    "Grand Total": "总计",
    "Allow write access to this path?": "允许写入此路径？",
    "Cannot revert a message sent while the agent was running": "无法还原智能体运行时发送的消息",
    "download": "下载文件",
    "Search settings...": "搜索设置…",
    "A workspace with this name already exists.": "已存在使用此名称的工作区。",
    "Enable Overages": "启用超额用量",
    "Returned conversation to Inbox": "已将对话移回收件箱",
    "Cleared built-in browser data": "已清除内置浏览器数据",
    "Secret value is required.": "密钥值不能为空。",
    "Command:": "命令：",
    "Loaded older messages": "已加载较早的消息",
    "Could not reset quota right now. Please try again in a moment.": "当前无法重置配额。请稍后重试。",
    "Zoom out": "缩小",
    "Native audio dictation": "原生音频听写",
    "Reset all shortcuts to defaults": "将所有快捷键重置为默认设置",
    "Fires before the model is called.": "在调用模型前触发。",
    "PDF viewer": "PDF 查看器",
    "Pay-as-you-go usage is not enabled for your organization. Turn on pay-as-you-go billing or ask your admin to continue.": "您的组织未启用随用随付用量。请开启随用随付结算或联系管理员以继续。",
    "Request failed": "请求失败",
    "Selected dictation languages": "已选择的听写语言",
    "Something else (optional)": "其他（可选）",
    "Worktree branch": "工作树分支",
    "Waiting for app identity verification": "正在等待应用身份验证",
    "Rejected sending input to command": "已拒绝向命令发送输入",
    "Zoom in": "放大",
    "Table of contents": "目录",
    "Runs in": "运行对话",
    "No hosts in ~/.ssh/config yet": "~/.ssh/config 中尚无主机",
    "Untrust": "取消信任",
    "Add & apply": "添加并应用",
    "Google Sheet": "Google 表格",
    "Your Chrome tabs": "您的 Chrome 标签页",
    "Not trusted": "不受信任",
    "Copied sign-in link to clipboard": "已将登录链接复制到剪贴板",
    "Connect a tool that isn't in the store, like your company's own software or a server you're building.": "连接商店中没有的工具，例如您公司的自有软件或您正在构建的服务器。",
    "Cannot revert this message": "无法还原此消息",
    "Creating git worktree for the forked conversation...": "正在为 Fork 的对话创建 Git 工作树…",
    "Enter a valid URL that starts with https://": "请输入以 https:// 开头的有效 URL",
    "Workflow": "工作流",
    "You're all caught up": "已全部处理完毕",
    "Open a Desktop Hub window on your host machine to stream and control built-in browser tabs.": "请在您的主机上打开桌面中心窗口，以流式传输和控制内置浏览器标签页。",
    "Edit project name": "修改项目名称",
    "Give each Best of N fork its own clone of your Git repository instead of a copy-on-write overlay. Each fork is then a real repository, so commits it makes are kept when you choose it as the winner. Forks take longer to create, and the wait grows with the size of your repository.": "为每个 Best of N Fork 提供独立的 Git 代码库克隆，而不是写时复制叠加层。这样一来，每个 Fork 都是真正的代码库，因此当您将其选为胜出方案时，其中所做的提交都会保留下来。创建 Fork 耗时更长，且等待时间会随着代码库大小的增加而延长。",
    "Agent: unnamed": "智能体：未命名",
    "Fewer than 100 users": "少于 100 位用户",
    "Failed to save configuration.": "未能保存配置。",
    "Browsing data": "浏览数据",
    "Your quota for this model has been reached. Switch to another available model to continue.": "您使用此模型的配额已用完。请切换到其他可用模型以继续。",
    "Copy Workspace Name": "复制工作区名称",
    "Work in Google3. Create conversations in new and existing workspaces.": "在 Google3 中工作。在新建和现有工作区中创建对话。",
    "Inherits your Global Permissions when working in these conversations.": "在这些对话中工作时继承您的全局权限。",
    "Configure the agent's visual theme and display preferences.": "配置智能体的视觉主题和显示偏好设置。",
    "Could not start the plugin panel.": "无法启动插件面板。",
    "Your organization is out of prepaid credits. Add credits or ask your admin to continue.": "您的组织预付点数已用完。请添加点数或联系管理员以继续。",
    "Local chats": "本地对话",
    "This action can’t be allowed.": "无法允许此操作。",
    "Preparing tool calls": "正在准备工具调用",
    "Enter automation name...": "请输入自动化任务名称…",
    "Workspace deleted": "工作区已删除",
    "Focus this tile": "聚焦此磁贴",
    "Run cleared": "已清除运行记录",
    "Rename This Conversation": "重命名此对话",
    "Stopping...": "正在停止…",
    "Added plugins are available in new conversations": "已添加的插件将在新对话中可用",
    "JSON attachment": "JSON 附件",
    "Failed to move conversation": "未能移动对话",
    "Clicked element in Browser": "已在浏览器中点击元素",
    "Close project invitations popover": "关闭项目邀请弹窗",
    "Could not scan local configurations. Try again.": "无法扫描本地配置。请重试。",
    "Maximum number of attachments reached": "已达到附件数量上限",
    "Microphone access for this SSH host wasn't allowed.": "此 SSH 主机的麦克风访问权限未获允许。",
    "Error Details:": "错误详情：",
    "Failed to restore conversation": "未能恢复对话",
    "Browser tools run on the SSH host this window is connected to, and Chrome there isn't accepting remote debugging. Complete these steps on the SSH host, not on this computer:": "浏览器工具在此窗口连接的 SSH 主机上运行，而该主机上的 Chrome 未接受远程调试连接。请在该 SSH 主机（而非此计算机）上完成以下步骤：",
    "Paste new key": "粘贴新密钥",
    "Design Doc": "设计文档",
    "Image dimensions exceed the maximum transcode limit": "图片尺寸超出最大转码限制",
    "Started from the main conversation": "从主对话发起",
    "Started during the subagent conversation. Show in subagent conversation": "在子智能体对话期间发起。在子智能体对话中查看",
    "Continue in Current Workspace": "在当前工作区中继续",
    "Queued messages updated before reorder completed": "顺序调整完成前，排队消息已更新",
    "Checking Chrome profiles...": "正在检查 Chrome 配置文件…",
    "Describe your changes": "描述您的更改",
    "Recently opened": "最近打开的文件",
    "Loading hosts…": "正在加载主机…",
    "Quick switch": "快速切换",
    "Workspace Folders": "工作区文件夹",
    "Plugin panel is unavailable.": "插件面板不可用。",
    "Agent execution failed.": "智能体执行失败。",
    "Couldn't unpin conversation": "无法取消固定对话",
    "Run error": "运行错误",
    "Used as this server's ID in mcp_config.json, in lowercase with hyphens (for example, \"My Server\" becomes \"my-server\").": "在 mcp_config.json 中用作此服务器的 ID，采用带连字符的小写格式（例如，“My Server”会变为“my-server”）。",
    "Generating commit message...": "正在生成提交消息…",
    "Migrate your stuff?": "要迁移您的内容吗？",
    "Enable & apply": "启用并应用",
    "Next week": "下周",
    "Fork in New Sandbox": "在新沙箱中 Fork",
    "This Conversation": "此对话",
    "Updating...": "正在更新…",
    "The Orchestrator's own planner": "Orchestrator 自带规划器",
    "Send": "发送",
    "App permissions are unavailable right now.": "应用权限当前不可用。",
    "Open Projects": "打开项目",
    "Failed to reject browser interaction": "未能拒绝浏览器交互",
    "App identity check is taking longer than expected": "应用身份检查耗时超出预期",
    "1 Draft": "1 份草稿",
    "Available dictation languages": "可用听写语言",
    "Server URL must start with https:// (for example, https://server.example.com/mcp).": "服务器 URL 必须以 https:// 开头（例如 https://server.example.com/mcp）。",
    "All plugins updated": "所有插件均已更新",
    "Workspaces are not available for this project": "工作区不适用于此项目",
    "Zoom final result": "放大最终结果",
    "Save rule to always allow write access to this path?": "保存规则以始终允许写入此路径？",
    "Plugin disabled": "插件已停用",
    "Table exceeds 100 columns.": "表格超过 100 列。",
    "What was off? Select any that apply (optional).": "哪里出了问题？请选择所有符合项（可选）。",
    "Search conversations, commands, settings, and code...": "搜索对话、命令、设置和代码…",
    "Auto-Captured": "自动捕获",
    "This request requires approval in the desktop app.": "此请求需要在桌面应用中批准。",
    "Microphone off in System Settings > Privacy & Security > Microphone.": "“系统设置 > 隐私与安全性 > 麦克风”中的麦克风权限已关闭。",
    "Its conversations appear when it reconnects.": "其对话会在重新连接后显示。",
    "Duplicate project name": "项目名称重复",
    "Source:": "来源：",
    "File name must be valid UTF-8": "文件名必须是有效的 UTF-8",
    "Sent termination request to command": "已向命令发送终止请求",
    "Terminal commands": "终端命令",
    "Select plan": "选择方案",
    "Cumulative Total": "累计总计",
    "Available in Remote": "Remote 中可用",
    "Scheduled automation is running now.": "定时自动化正在运行。",
    "Browser agents": "浏览器智能体",
    "Client ID": "客户端 ID",
    "Auto-updated": "已自动更新",
    "Review hooks before installing": "安装前请检查 Hook",
    "Untrusted sidecar": "不受信任的 Sidecar",
    "Set up remote automation in chat": "在对话中设置远程自动化任务",
    "Window hidden for privacy": "为保护隐私已隐藏窗口",
    "The environment is not running": "环境未运行",
    "Browser allowlist begins with localhost and can be updated through the settings page.": "浏览器允许列表最初包含 localhost，您可以通过设置页面进行更新。",
    "Clicking element in Browser": "正在浏览器中点击元素",
    "The browser view is not available for this conversation": "此对话无法使用浏览器视图",
    "Search conversations...": "搜索对话…",
    "Media details": "媒体详情",
    "Marked done": "已标记为完成",
    "Loading plugin...": "正在加载插件…",
    "Cache": "缓存",
    "Failed precondition": "未满足前提条件",
    "Open the desktop app to review and allow this action.": "打开桌面应用以审阅并允许此操作。",
    "Query param": "查询参数",
    "Back to Customizations": "返回自定义项",
    "Plugin configuration is missing a server URL variable.": "插件配置缺少服务器 URL 变量。",
    "Open any web app or dev server in an isolated browser tab shared with the agent.": "在与智能体共享的隔离浏览器标签页中打开任意 Web 应用或开发服务器。",
    "Added plugins sync with Antigravity app.": "已添加的插件会与 Antigravity 应用同步。",
    "Choose sites to sign into using your Chrome sessions. Nothing is selected until you choose it.": "请选择要使用您的 Chrome 会话登录的网站。在您选择之前，系统不会选中任何内容。",
    "Failed to open MCP config file": "未能打开 MCP 配置文件",
    "Screen reader mode": "屏幕阅读器模式",
    "Resolve / Return to Inbox": "解决/移回收件箱",
    "Search sites...": "搜索网站…",
    "Enter a side question after /btw": "请在 /btw 后输入附带问题",
    "Environment paused. Click to resume it and load the image.": "环境已暂停。点击即可恢复并加载图片。",
    "Microphone off in Settings > Privacy & security > Microphone.": "“设置 > 隐私和安全性 > 麦克风”中的麦克风权限已关闭。",
    "Manage workspace folders.": "管理工作区文件夹。",
    "Review policy": "审查策略",
    "Trusting applies from your next message.": "信任设置将从您的下一条消息起生效。",
    "Telemetry is off for this conversation.": "此对话的遥测已关闭。",
    "Type text": "输入文本",
    "Added plugins are available on your next message": "已添加的插件将在您的下一条消息中可用",
    "Cancel (⌃C)": "取消 (⌃C)",
    "Upload failed": "上传失败",
    "Cannot continue as a new conversation while side question is running": "支线提问正在运行时无法作为新对话继续",
    "Connecting to the live preview…": "正在连接到实时预览…",
    "Revoke all Always": "撤销所有“始终”",
    "Read files": "读取文件",
    "A password or secure field is on screen": "屏幕上包含密码或安全字段",
    "Voice dictation is unavailable right now. Check your permissions or try again later.": "语音听写目前不可用。请检查权限，或稍后重试。",
    "Requesting your permission:": "请求您授权：",
    "File reads": "文件读取",
    "Clone did not return a valid folder path.": "克隆操作未返回有效的文件夹路径。",
    "Parent conversation": "父对话",
    "A host can't contain spaces.": "主机名不能包含空格。",
    "Resetting...": "正在重置…",
    "Admin": "管理员",
    "You're viewing a blank page": "您正在查看空白页",
    "Read access": "读取权限",
    "Couldn't clear browsing data. Try again.": "无法清除浏览数据。请重试。",
    "Its workspaces appear when it reconnects.": "其工作区会在重新连接后显示。",
    "Pick a page element. Arrow keys move the pointer, Enter adds the element under it to the chat, and Escape cancels.": "选择页面元素。使用箭头键移动指针，按 Enter 键将指针下的元素添加到对话，按 Esc 键取消。",
    "Add a page element to chat": "将页面元素添加到对话",
    "Needs permission to continue.": "需要权限才能继续。",
    "Environment error": "环境错误",
    "Server URL must use the default HTTPS port (443).": "服务器 URL 必须使用默认 HTTPS 端口 (443)。",
    "Finalizing…": "正在完成…",
    "Resolve conversation": "标记为已处理",
    "Your connection expired. Enter your server hostname to reconnect.": "您的连接已过期。请输入服务器主机名以重新连接。",
    "Commits": "提交",
    "Computer access granted.": "已授予电脑访问权限。",
    "Scroll down": "向下滚动",
    "No arguments.": "暂无参数。",
    "Set the volume of agent sounds.": "设置智能体提示音的音量。",
    "Command Line": "命令行",
    "Server URL": "服务器 URL",
    "Switched to authorization code sign-in": "已切换到授权码登录",
    "Failed to load bundle. Please try again.": "未能加载组合包。请重试。",
    "Use Antigravity through your Gemini subscription.": "通过 Gemini 订阅使用 Antigravity。",
    "Header names can't contain spaces or characters like : ( ) or @.": "标头名称不能包含空格或 : ( ) 或 @ 等字符。",
    "Yes, save rule globally": "是，全局保存规则",
    "Cancel Task": "取消任务",
    "Too many environments created recently": "最近创建的环境过多",
    "Manually customize individual settings.": "手动自定义各项设置。",
    "Allowed in this conversation": "在此对话中允许",
    "Using default workspace name": "使用默认工作区名称",
    "Choose what to clear from the built-in browser. It can't be undone.": "请选择要从内置浏览器中清除的内容。此操作无法撤销。",
    "Remote skill storage limit reached.": "已达到远程 skill 存储上限。",
    "Can't import cookies from this Chrome profile while it isn't the active, most recently used profile or while a work or managed profile is open. Close any work or managed Chrome windows, switch to this profile in Chrome, then try again.": "当此 Chrome 配置文件不是当前活跃且最近使用的配置文件，或者有工作或受管理的配置文件处于打开状态时，无法从中导入 Cookie。请关闭所有工作或受管理的 Chrome 窗口，在 Chrome 中切换到此配置文件，然后重试。",
    "This removes it from your remote personal skills.": "此操作会将其从您的远程个人 skill 中移除。",
    "Data loss": "数据丢失",
    "Runs after tool calls": "在工具调用后运行",
    "Voice dictation timed out. Please try again.": "语音听写已超时。请重试。",
    "Agent paused — interact directly with the browser tab, then click Resume when done.": "智能体已暂停：请直接与浏览器标签页交互，完成后点击“恢复”。",
    "Creating workspace": "正在创建工作区",
    "Allow executing actions on this URL?": "允许对此 URL 执行操作？",
    "Signed in here · Available in Chrome": "已在此处登录 · 可在 Chrome 中使用",
    "Search conversations and commands...": "搜索对话和命令…",
    "This site uses an unsupported TLS protocol or cipher suite.": "此网站使用不受支持的 TLS 协议或加密套件。",
    "Sign in with SSO": "通过 SSO 登录",
    "MCP config file contains invalid JSON. Fix the file and try again.": "MCP 配置文件包含无效的 JSON。请修复该文件并重试。",
    "Enter your server hostname to connect an account.": "请输入服务器主机名以连接账号。",
    "Save rule to always allow a one-time administrator (UAC) elevation?": "保存规则以始终允许一次性管理员 (UAC) 提权？",
    "Show in File Explorer": "在文件资源管理器中显示",
    "reserved for sidebar switching": "保留用于切换边栏",
    "Click again in the app.": "在应用中再次点击。",
    "Marketplace notice": "插件市场声明",
    "Closed": "已关闭",
    "Add a skill": "添加 Skill",
    "Saving your choice": "正在保存您的选择",
    "Send command input?": "要发送命令输入吗？",
    "Updating all plugins": "正在更新所有插件",
    "Cookie name is required.": "Cookie 名称不能为空。",
    "Could not connect to computer view": "无法连接到电脑视图",
    "Scroll right": "向右滚动",
    "Unknown error.": "未知错误。",
    "Searching older messages": "正在搜索较早的消息",
    "Couldn't respond to conversation": "无法回复对话",
    "Resource exhausted": "资源已耗尽",
    "Plugin configuration is missing an allowed host.": "插件配置缺少允许的主机。",
    "Waking in 1 hour.": "将在 1 小时后唤醒。",
    "Failed to delete project": "未能删除项目",
    "Scrollable table": "可滚动表格",
    "Navigation stack": "导航路径",
    "This subagent was killed and can no longer be messaged.": "此子智能体已终止，无法再向其发送消息。",
    "Certificate is not valid": "证书无效",
    "Scroll": "滚动",
    "Remote Control settings": "远程控制设置",
    "Back to Cookies by Site": "返回各网站的 Cookie",
    "Close expanded screenshot": "关闭已展开的屏幕截图",
    "Resize side question panel": "调整侧边提问面板大小",
    "month": "月",
    "Remove from Workspace": "从工作区中移除",
    "You need more AI Credits to send messages. To continue using this model now, purchase more AI Credits.": "您需要更多 AI 点数才能发送消息。如要立即继续使用此模型，请购买更多 AI 点数。",
    "Turn": "本轮",
    "Member": "成员",
    "Enter only the domain name without https://, a port, a path, or query parameters (for example, company.example.com).": "请仅输入域名，不要包含 https://、端口、路径或查询参数（例如 company.example.com）。",
    "Open computer screenshot": "打开电脑屏幕截图",
    "Press Ctrl+Enter to send, Enter for a new line.": "按 Ctrl+Enter 发送，按 Enter 键换行。",
    "The server is currently unable to handle this request.": "服务器目前无法处理此请求。",
    "Sign-in method": "登录方式",
    "Agent will always ask for your permission before running terminal commands locally and will always request for a review when making changes.": "智能体在本地运行终端命令前始终会征求您的许可，并在进行更改时始终请求审查。",
    "Failed to snooze conversation": "未能延后对话",
    "No answer provided": "未提供回答",
    "Replace Variable": "替换变量",
    "Sections": "分段",
    "Telemetry is turned off in settings": "已在设置中关闭遥测",
    "Waiting on you": "等待您操作",
    "Internal": "内部错误",
    "Goal Verification": "目标验证",
    "Trusting a folder also allows customizations in its parent folders, up to the root of its repository.": "信任文件夹还会允许其父文件夹中的自定义项，直至代码库根目录。",
    "Nothing is always allowed. You'll be asked before this plugin makes changes.": "暂无始终允许的权限。此插件在做出更改前，系统会先询问您。",
    "Not running": "未运行",
    "Compacted since the last response; counts update after the next one.": "自上次回复后已压缩；计数将在下次回复后更新。",
    "Context and quota indicator": "上下文和配额指示器",
    "Failed to delete plugin.": "未能删除插件。",
    "Use reset": "使用重置",
    "Create automation": "创建自动化任务",
    "Could not apply the selected permissions.": "无法应用所选权限。",
    "Open parent": "打开父级",
    "Hide API key": "隐藏 API 密钥",
    "Limited usage at no cost": "用量有限，免费使用",
    "Enable Word Wrap": "启用自动换行",
    "Read terminal:": "已读取终端：",
    "Window title matches a privacy rule": "窗口标题符合隐私规则",
    "Start Plugin": "启动插件",
    "Pay-as-you-go selection is not configured.": "未配置随用随付选择功能。",
    "Daily voice dictation limit reached. Try again later.": "已达到每日语音听写上限。请稍后重试。",
    "Wildcard (*) sites are not supported. Enter a specific site like example.com.": "不支持通配符 (*) 网站。请输入具体网站，例如 example.com。",
    "Event:": "事件：",
    "task": "任务",
    "Managed by a plugin": "由插件管理",
    "In 1 hour": "1 小时后",
    "Computer is working": "电脑正在运行",
    "Workspace Browser": "工作区浏览器",
    "How this server appears in your list of MCP servers. You can change the suggested name.": "此服务器在您的 MCP 服务器列表中的显示方式。您可以更改建议的名称。",
    "No local Claude Code, OpenAI Codex, or Cursor configurations were found on this machine.": "本机未找到 Claude Code、OpenAI Codex 或 Cursor 的本地配置。",
    "Scheduled Task": "定时任务",
    "Pin Workspace": "固定工作区",
    "Signed in to Gemini Enterprise": "已登录到 Gemini Enterprise",
    "Ask anything": "随意提问",
    "Request access": "请求访问权限",
    "Cannot revert messages with artifact comments": "无法还原包含产物评论的消息",
    "This project is in Restricted Mode": "此项目正处于受限模式",
    "Checks": "检查",
    "File exceeds 512 KB table preview limit.": "文件大小超过 512 KB 的表格预览上限。",
    "No microphone found. Connect one.": "未找到麦克风。请连接麦克风。",
    "Copy Conversation Markdown": "复制对话 Markdown",
    "#1 Primary": "#1 首选",
    "Delete project": "删除项目",
    "Inherits your Global Permissions when working in this project.": "在此项目中工作时继承您的全局权限。",
    "Unnamed resource": "未命名资源",
    "The breakdown below shows token usage from customizations like rules, skills, and MCP. If a budget is exceeded, large rules are demoted to path pointers and large customizations are excluded automatically.": "下方明细显示了来自规则、技能和 MCP 等自定义项的 token 使用情况。如果超出预算，大型规则将自动降级为路径指针，大型自定义项将被自动排除。",
    "unique title": "唯一标题",
    "MCP servers are disabled by your organization's administrator.": "MCP 服务器已被您的组织管理员停用。",
    "Add the app in System Settings and enable it.": "在“系统设置”中添加并启用该应用。",
    "Selecting": "正在选择",
    "About thinking effort": "关于思考力度",
    "Someone else is controlling this tab.": "其他人正在控制此标签页。",
    "Runs a command, always on.": "运行命令，始终开启。",
    "Waiting…": "正在等待…",
  };

  const BUILT_IN_ENTRY_COUNT = Object.keys(EXACT_MAP).length;

  const SCOPE_NOUN_MAP = {
    'project': '项目',
    'projects': '项目',
    'workspace': '工作区',
    'workspaces': '工作区',
    'folder': '文件夹',
    'folders': '文件夹',
    'resource': '资源',
    'resources': '资源',
    'group': '分组',
    'conversation': '对话',
    'conversations': '对话'
  };

  const ACTION_TARGET_MAP = {
    file: '文件',
    files: '文件',
    artifact: '工件',
    artifacts: '工件'
  };

  function formatActionWithTarget(verbZh, target) {
    const trimmed = String(target || '').trim();
    const mapped = ACTION_TARGET_MAP[trimmed.toLowerCase()];
    return mapped ? `${verbZh}${mapped}` : `${verbZh} ${trimmed}`;
  }

  const REGEX_RULES = [
    [
      /^Mute mic \((.+?)\)$/i,
      (_m, sc) => `麦克风静音 (${sc})`
    ],
    [
      /^Unmute mic \((.+?)\)$/i,
      (_m, sc) => `取消麦克风静音 (${sc})`
    ],
    [
      /^Mute Antigravity \((.+?)\)$/i,
      (_m, sc) => `静音 Antigravity (${sc})`
    ],
    [
      /^Unmute Antigravity \((.+?)\)$/i,
      (_m, sc) => `取消 Antigravity 静音 (${sc})`
    ],
    [
      /^Voice [Ss]peed,\s*(.+)$/,
      (_m, speed) => `语音语速，${speed}`
    ],
    [
      /^Upload all local \((\d+)\)$/i,
      (_m, count) => `上传全部本地项 (${count})`
    ],
    [
      /^Cloud Run API isn['’]t enabled in (.+?)\. Choose another project above or start a no-cost Starter project\.$/i,
      (_m, project) => `${project} 中未启用 Cloud Run API。请在上方选择其他项目，或启动一个免费入门项目。`
    ],
    [
      /^Refresh failed \((.+?)\) — click to retry$/i,
      (_m, reason) => {
        const mapped = EXACT_MAP[reason] || EXACT_MAP[String(reason || '').trim()];
        return `刷新失败（${mapped || reason}）— 点击重试`;
      }
    ],
    [
      /^Changes take effect after relaunching (.+?)\.$/i,
      (_m, app) => `更改将在重新启动 ${app} 后生效。`
    ],
    [
      /^Failed to relaunch (.+?)\. Please relaunch manually\.$/i,
      (_m, app) => `重新启动 ${app} 失败，请手动重新启动。`
    ],
    [
      /^Saved Gemini API key ending in (.+)$/i,
      (_m, suffix) => `已保存的 Gemini API 密钥末尾为 ${suffix}`
    ],
    [
      /^Running\s+(?!processes\b|agents\b)(.+)$/i,
      (_m, target) => `正在执行 ${target}`
    ],
    [
      /^(.+?)\s*·\s*Exited with code\s+(-?\d+)\.?$/i,
      (_m, summary, code) => `${summary.trim()} · 退出码 ${code}`
    ],
    [
      /^Exited with code\s+(-?\d+)\.?$/i,
      (_m, code) => `退出码 ${code}`
    ],
    [
      /^(?:…|\.\.\.)\s*\((\d+)\s+lines?\s+above hidden\)$/i,
      (_m, count) => `… (上方已隐藏 ${count} 行)`
    ],
    [
      /^Show\s+(\d+)\s+earlier steps?$/i,
      (_m, count) => `显示前 ${count} 个步骤`
    ],
    [
      /^Hide\s+(\d+)\s+earlier steps?$/i,
      (_m, count) => `隐藏前 ${count} 个步骤`
    ],
    [
      /^(\d+)\s+hidden hosts?$/i,
      (_m, count) => `${count} 台隐藏主机`
    ],
    [
      /^(\d+)\s+Drafts?$/i,
      (_m, count) => `${count} 个草稿`
    ],
    [
      /^([A-Za-z]+), voice (\d+) of (\d+)$/i,
      (_m, name, idx, total) => `${name}，第 ${idx} / ${total} 个语音`
    ],
    [
      /^Handler\s+#(\d+)$/i,
      (_m, num) => `处理器 #${num}`
    ],
    [
      /^Enable\s+Best-of-(\d+)$/i,
      (_m, num) => `启用 ${num} 选优 (Best-of-${num})`
    ],
    [
      /^Start\s+Best-of-(\d+)$/i,
      (_m, num) => `启动 ${num} 选优 (Best-of-${num})`
    ],
    [
      /^(?:Ran|ran)\s+(\d+)\s+commands?$/i,
      (_m, count) => `已执行 ${count} 个命令`
    ],
    [
      /^Reading\s+(.+)$/i,
      (_m, target) => `正在读取 ${target}`
    ],
    [
      /^Editing\s+(.+)$/i,
      (_m, target) => `正在编辑 ${target}`
    ],
    [
      /^Listing\s+(.+)$/i,
      (_m, target) => `正在列出 ${target}`
    ],
    [
      /^Searching\s+(.+)$/i,
      (_m, target) => `正在搜索 ${target}`
    ],
    [
      /^Explored\s+(.+)$/i,
      (_m, target) => formatActionWithTarget('已探索', target)
    ],
    [
      /^(?:Edited|edited)\s+(.+)$/i,
      (_m, target) => formatActionWithTarget('已编辑', target)
    ],
    [
      /^(?:Created|created)\s+(.+)$/i,
      (_m, target) => `已创建 ${target}`
    ],
    [
      /^(?:Deleted|deleted)\s+(.+)$/i,
      (_m, target) => `已删除 ${target}`
    ],
    [
      /^Viewed\s+(.+)$/i,
      (_m, target) => `已查看 ${target}`
    ],
    [
      /^Ran command:\s*(.+)$/i,
      (_m, cmd) => `已执行命令：${cmd}`
    ],
    [
      /^Used MCP tool:\s*(.+)$/i,
      (_m, tool) => `已使用 MCP 工具：${tool}`
    ],
    [
      /^Used tool:\s*(.+)$/i,
      (_m, tool) => `已使用工具：${tool}`
    ],
    [
      /^Generated image:\s*(.+)$/i,
      (_m, prompt) => `已生成图像：${prompt}`
    ],
    [
      /^Failed to (archive|unarchive)\s+(project|workspace|conversation)(?::\s*(.+))?$/i,
      (_m, action, target, rest) => {
        const act = action.toLowerCase() === 'archive' ? '归档' : '取消归档';
        const tgt = target.toLowerCase() === 'project' ? '项目' : (target.toLowerCase() === 'workspace' ? '工作区' : '对话');
        return rest ? `${act}${tgt}失败：${rest}` : `${act}${tgt}失败`;
      }
    ],
    [
      /^Modified\s+in\s+(.+)$/i,
      (_m, target) => `已在 ${target} 中修改`
    ],
    [
      /^Overridden\s+in\s+(.+)$/i,
      (_m, target) => `已在 ${target} 中覆盖`
    ],
    [
      /^Configured\s+in\s+(.+)$/i,
      (_m, target) => `已在 ${target} 中配置`
    ],
    [
      /^Show\s+(\d+)\s+breakdowns?\.?$/i,
      (_m, count) => `显示 ${count} 项明细`
    ],
    [
      /^Hide\s+(\d+)\s+breakdowns?\.?$/i,
      (_m, count) => `隐藏 ${count} 项明细`
    ],
    [
      /^An?\s+(.+?)\s+with\s+the\s+ID\s+[“"'\u201c](.+?)[”"'\u201d]\s+already\s+exists\.?$/i,
      (_m, entity, id) => {
        const ent = entity.toLowerCase();
        const target = ent === 'automation' ? '自动化' : ent === 'scheduled task' ? '计划任务' : entity;
        return `已存在 ID 为“${id}”的${target}。`;
      }
    ],
    [
      /^(\d+)\s+on\s+for\s+this\s+conversation$/i,
      (_m, count) => `当前会话已启用 ${count} 个`
    ],
    [
      /^No\s+connectors\s+match\s+[“"'\u201c](.+?)[”"'\u201d]\.?$/i,
      (_m, query) => `未找到与“${query}”匹配的连接器`
    ],
    [
      /^No\s+connectors\s+available\s+in\s+this\s+(project|workspace)\.?$/i,
      (_m, scope) => `此${scope.toLowerCase() === 'project' ? '项目' : '工作区'}中无可用连接器`
    ],
    [
      /^Branch,\s*current:\s*(.+)$/i,
      (_m, branch) => `分支，当前：${branch}`
    ],
    [
      /^Hi\s+(.+?),\s*what\s+can\s+we\s+get\s+done\s+today\??$/i,
      (_m, name) => `嗨 ${name}，今天我们要做些什么？`
    ],
    [
      /^What\s+can\s+we\s+get\s+done\s+today\??$/i,
      '今天我们要做些什么？'
    ],
    [
      /^Card\s+(\d+)\s+of\s+(\d+)$/i,
      (_m, cur, total) => `第 ${cur} 张，共 ${total} 张`
    ],
    [
      /^(Enter|Alt\+Enter|\u23ce|\u2325\u23ce)\s+Queues\s+after\s+the\s+turn$/i,
      (_m, key) => `${key} 轮次结束后排队发送`
    ],
    [
      /^(Enter|Alt\+Enter|\u23ce|\u2325\u23ce)\s+Sends\s+immediately$/i,
      (_m, key) => `${key} 立即发送`
    ],
    [
      /^(Enter|Alt\+Enter|\u23ce|\u2325\u23ce)\s+On\s+empty\s+prompt,\s*sends\s+next\s+in\s+queue$/i,
      (_m, key) => `${key} 输入框为空时发送队列中的下一条`
    ],
    [
      /^(?:⚠️|\u26a0\ufe0f)?\s*Warning:\s*"Always Proceed"\s+is\s+enabled\s+without\s+sandbox\s+protection\.\s*This\s+is\s+very\s+dangerous\s+and\s+we\s+do\s+not\s+recommend\s+doing\s+this\.?$/i,
      '⚠️ 警告：在没有沙箱保护的情况下启用了“始终继续”。这非常危险，我们不建议这样做。'
    ],
    [
      /^Manage\s+(project|workspace)\s+(folders|resources)\s+and\s+settings\.?$/i,
      (_m, scope, target) => {
        const s = scope.toLowerCase() === 'project' ? '项目' : '工作区';
        const t = target.toLowerCase() === 'folders' ? '文件夹' : '资源';
        return `管理${s}${t}与设置。`;
      }
    ],
    [
      /^Manage\s+(project|workspace)\s+(folders|resources),\s*agent\s+settings,\s*and\s+permissions\.?$/i,
      (_m, scope, target) => {
        const s = scope.toLowerCase() === 'project' ? '项目' : '工作区';
        const t = target.toLowerCase() === 'folders' ? '文件夹' : '资源';
        return `管理${s}${t}、Agent 设置及权限。`;
      }
    ],
    [
      /^(?:Agent\s+settings\s+and\s+permissions|Settings)\s+for\s+conversations\s+outside\s+of\s+(projects|workspaces)\.?$/i,
      (m, scope) => {
        const s = scope.toLowerCase() === 'projects' ? '项目' : '工作区';
        const isAgent = /Agent/i.test(m);
        return isAgent ? `${s}外会话的 Agent 设置与权限。` : `${s}外会话的设置。`;
      }
    ],
    [
      /^Manage\s+(.+?)\s+app\s+settings\.?$/i,
      (_m, app) => `管理 ${app} 应用设置。`
    ],
    [
      /^This will permanently delete\s+(?:(\d+)\s+active\s+conversations?\s+and\s+(\d+)\s+archived\s+conversations?|(\d+)\s+active\s+conversations?|(\d+)\s+archived\s+conversations?)\s+within it\.?$/i,
      (_m, bothAct, bothArch, onlyAct, onlyArch) => {
        if (bothAct && bothArch) return `这将永久删除其中的 ${bothAct} 个活跃对话以及 ${bothArch} 个已归档对话。`;
        if (onlyAct) return `这将永久删除其中的 ${onlyAct} 个活跃对话。`;
        if (onlyArch) return `这将永久删除其中的 ${onlyArch} 个已归档对话。`;
        return '这将永久删除其中的对话。';
      }
    ],
    [
      /^(\d+)\s+active\s+conversations?\s+and\s+(\d+)\s+archived\s+conversations?$/i,
      (_m, c1, c2) => `${c1} 个活跃对话以及 ${c2} 个已归档对话`
    ],
    [
      /^(\d+)\s+archived\s+conversations?\s+and\s+(\d+)\s+active\s+conversations?$/i,
      (_m, c1, c2) => `${c1} 个已归档对话以及 ${c2} 个活跃对话`
    ],
    [
      /^(\d+)\s+active\s+conversations?$/i,
      (_m, c1) => `${c1} 个活跃对话`
    ],
    [
      /^(\d+)\s+archived\s+conversations?$/i,
      (_m, c1) => `${c1} 个已归档对话`
    ],
    [
      /^This will permanently delete$/i,
      '这将永久删除其中的'
    ],
    [
      /^within it\.?$/i,
      '。'
    ],
    [
      /^(\d+)\s*h\s+limit$/i,
      (_m, h) => `${h} 小时额度`
    ],
    [
      /^(\d+)\s*d\s+limit$/i,
      (_m, d) => `${d} 天额度`
    ],
    [
      /^(\d+)\s*m\s+limit$/i,
      (_m, m) => `${m} 分钟额度`
    ],
    [
      /^(\d+)\s*s\s+limit$/i,
      (_m, s) => `${s} 秒额度`
    ],
    [
      /^(\d+(?:\.\d+)?)\s*%\s*left$/i,
      (_m, p) => `${p}% 剩余`
    ],
    [
      /^%\s*left$/i,
      '% 剩余'
    ],
    [
      /^This page is going away soon\.?$/i,
      '此页面即将下线'
    ],
    [
      /^\+?\s*See\s+(\d+)\s+more$/i,
      '展开其余 $1 项'
    ],
    [
      /^See\s+(\d+)\s+more$/i,
      '展开其余 $1 项'
    ],
    [
      /^See more in\s+(.+)$/i,
      '在 $1 中查看更多'
    ],
    [
      /^See less in\s+(.+)$/i,
      '在 $1 中收起'
    ],
    [
      /^Model unavailable, retrying(?: in (\d+)s)?(?: \(attempt (\d+)\/(\d+)\))?$/i,
      (_m, sec, cur, total) => {
        const retryPart = sec ? `${sec} 秒后重试` : '正在重试';
        const attemptPart = cur && total ? `（第 ${cur}/${total} 次）` : '';
        return `模型不可用，${retryPart}${attemptPart}`;
      }
    ],
    [
      /^No hosts in (.+?) yet(?:\.\s*Type one above\.)?$/i,
      (_m, p) => _m.includes('Type one above')
        ? `${p} 中暂无主机，请在上方输入。`
        : `${p} 中暂无主机`
    ],
    [
      /^Browse, search, and manage Google Drive files and folders\./i,
      '浏览、搜索与管理 Google 云端硬盘文件和文件夹。适用于用户分享 drive.google.com 链接或操作云端硬盘文件时。'
    ],
    [
      /^No\s+(.+?)\s+yet\.?$/i,
      (_m, s) => {
        const lower = s.toLowerCase();
        if (lower === 'automations') return '暂无自动化';
        if (lower === 'scheduled tasks') return '暂无计划任务';
        return `暂无${s}`;
      }
    ],
    [
      /^No\s+(.+?)\s+match\s+[“"'\u201c](.+?)[”"'\u201d]\.?$/i,
      (_m, s, q) => {
        const lower = s.toLowerCase();
        const target = lower === 'automations' ? '自动化' : lower === 'scheduled tasks' ? '计划任务' : s;
        return `未找到与“${q}”匹配的${target}。`;
      }
    ],
    [
      /^No\s+(.+?)\s+configured\.?$/i,
      (_m, s) => `未配置${s.toLowerCase() === 'automations' ? '自动化' : s.toLowerCase() === 'scheduled tasks' ? '计划任务' : s}。`
    ],
    [
      /^No\s+(.+?)\s+matching your search\.?$/i,
      (_m, s) => `未找到匹配的${s.toLowerCase() === 'automations' ? '自动化' : s.toLowerCase() === 'scheduled tasks' ? '计划任务' : s}。`
    ],
    [
      /^Google does not control the availability or functionality of third party developer tools\..+?found here:\s*$/is,
      'Google 不控制第三方开发者工具的可用性或功能。连接到您 Antigravity 实例的第三方开发者工具数据可能会与 Google 共享。Google 将根据 Google 隐私权政策保护此类数据，详情请参见：'
    ],
    [
      /^Search Projects(?:\.{3}|\u2026)?$/i,
      '搜索项目…'
    ],
    [
      /^Search Workspaces(?:\.{3}|\u2026)?$/i,
      '搜索工作区…'
    ],
    [
      /^Search Cloud(?:\.{3}|\u2026)?$/i,
      '搜索云端项目…'
    ],
    [
      /^Search Remote(?:\.{3}|\u2026)?$/i,
      '搜索远程…'
    ],
    [
      /^Loading Repositories(?:\.{3}|\u2026)?$/i,
      '正在加载仓库…'
    ],
    [
      /^No matching\s+(.+)$/i,
      (_m, s) => `无匹配的${s.toLowerCase() === 'projects' ? '项目' : s.toLowerCase() === 'workspaces' ? '工作区' : s}`
    ],
    [
      /^No remote\s+(.+)$/i,
      (_m, s) => `暂无远程${s.toLowerCase() === 'projects' ? '项目' : s.toLowerCase() === 'workspaces' ? '工作区' : s}`
    ],
    [
      /^in the top left\.?$/i,
      '（位于左上角）。'
    ],
    [
      /^View archived in the sidebar\s*\(/i,
      '在侧边栏中查看已归档（'
    ],
    [
      /^\s*menu\)\.?$/i,
      (m) => m.includes('.') ? ' 菜单）。' : ' 菜单）'
    ],
    [
      /^Worked for\s+(\d+)\s*d\s+(\d+)\s*h\s*([›>])?$/i,
      (m, d, h, a) => `已耗时 ${d} 天 ${h} 小时${a ? ' ' + a : ''}`
    ],
    [
      /^Worked for\s+(\d+)\s*h\s+(\d+)\s*m\s*([›>])?$/i,
      (m, h, min, a) => `已耗时 ${h} 小时 ${min} 分钟${a ? ' ' + a : ''}`
    ],
    [
      /^Worked for\s+(\d+)\s*m\s+(\d+)\s*s\s*([›>])?$/i,
      (m, min, s, a) => `已耗时 ${min} 分钟 ${s} 秒${a ? ' ' + a : ''}`
    ],
    [
      /^Worked for\s+(\d+)\s*s\s*([›>])?$/i,
      (m, s, a) => `已耗时 ${s} 秒${a ? ' ' + a : ''}`
    ],
    [
      /^Worked for\s+(\d+)\s*m\s*([›>])?$/i,
      (m, min, a) => `已耗时 ${min} 分钟${a ? ' ' + a : ''}`
    ],
    [
      /^Worked for\s+(\d+)\s*h\s*([›>])?$/i,
      (m, h, a) => `已耗时 ${h} 小时${a ? ' ' + a : ''}`
    ],
    [
      /^Worked for\s+(\d+)\s*d\s*([›>])?$/i,
      (m, d, a) => `已耗时 ${d} 天${a ? ' ' + a : ''}`
    ],
    [
      /^Worked for\s+(.+?)\s*([›>])?$/i,
      (m, rest, a) => `已耗时 ${rest}${a ? ' ' + a : ''}`
    ],
    [
      /^Thought for\s+(\d+)\s*d\s+(\d+)\s*h\s*([›>])?$/i,
      (m, d, h, a) => `已思考 ${d} 天 ${h} 小时${a ? ' ' + a : ''}`
    ],
    [
      /^Thought for\s+(\d+)\s*h\s+(\d+)\s*m\s*([›>])?$/i,
      (m, h, min, a) => `已思考 ${h} 小时 ${min} 分钟${a ? ' ' + a : ''}`
    ],
    [
      /^Thought for\s+(\d+)\s*m\s+(\d+)\s*s\s*([›>])?$/i,
      (m, min, s, a) => `已思考 ${min} 分钟 ${s} 秒${a ? ' ' + a : ''}`
    ],
    [
      /^Thought for\s+(\d+)\s*s\s*([›>])?$/i,
      (m, s, a) => `已思考 ${s} 秒${a ? ' ' + a : ''}`
    ],
    [
      /^Thought for\s+(\d+)\s*m\s*([›>])?$/i,
      (m, min, a) => `已思考 ${min} 分钟${a ? ' ' + a : ''}`
    ],
    [
      /^Thought for\s+(\d+)\s*h\s*([›>])?$/i,
      (m, h, a) => `已思考 ${h} 小时${a ? ' ' + a : ''}`
    ],
    [
      /^Thought for\s+(\d+)\s*d\s*([›>])?$/i,
      (m, d, a) => `已思考 ${d} 天${a ? ' ' + a : ''}`
    ],
    [
      /^Thought for\s+(.+?)\s*([›>])?$/i,
      (m, rest, a) => `已思考 ${rest}${a ? ' ' + a : ''}`
    ],
    [
      /^Worked for$/i,
      '已耗时'
    ],
    [
      /^Thought for$/i,
      '已思考'
    ],
    [
      /^Thinking for\s+(\d+)\s*d\s+(\d+)\s*h\s*([›>])?$/i,
      (m, d, h, a) => `思考中 ${d} 天 ${h} 小时${a ? ' ' + a : ''}`
    ],
    [
      /^Thinking for\s+(\d+)\s*h\s+(\d+)\s*m\s*([›>])?$/i,
      (m, h, min, a) => `思考中 ${h} 小时 ${min} 分钟${a ? ' ' + a : ''}`
    ],
    [
      /^Thinking for\s+(\d+)\s*m\s+(\d+)\s*s\s*([›>])?$/i,
      (m, min, s, a) => `思考中 ${min} 分钟 ${s} 秒${a ? ' ' + a : ''}`
    ],
    [
      /^Thinking for\s+(\d+)\s*s\s*([›>])?$/i,
      (m, s, a) => `思考中 ${s} 秒${a ? ' ' + a : ''}`
    ],
    [
      /^Thinking for\s+(\d+)\s*m\s*([›>])?$/i,
      (m, min, a) => `思考中 ${min} 分钟${a ? ' ' + a : ''}`
    ],
    [
      /^Thinking for\s+(\d+)\s*h\s*([›>])?$/i,
      (m, h, a) => `思考中 ${h} 小时${a ? ' ' + a : ''}`
    ],
    [
      /^Thinking for\s+(\d+)\s*d\s*([›>])?$/i,
      (m, d, a) => `思考中 ${d} 天${a ? ' ' + a : ''}`
    ],
    [
      /^Thinking for\s+(.+?)\s*([›>])?$/i,
      (m, rest, a) => `思考中 ${rest}${a ? ' ' + a : ''}`
    ],
    [
      /^Thinking for$/i,
      '思考中'
    ],
    [
      /^Running for\s+(\d+)\s*d\s+(\d+)\s*h\s*([›>])?$/i,
      (m, d, h, a) => `已运行 ${d} 天 ${h} 小时${a ? ' ' + a : ''}`
    ],
    [
      /^Running for\s+(\d+)\s*h\s+(\d+)\s*m\s*([›>])?$/i,
      (m, h, min, a) => `已运行 ${h} 小时 ${min} 分钟${a ? ' ' + a : ''}`
    ],
    [
      /^Running for\s+(\d+)\s*m\s+(\d+)\s*s\s*([›>])?$/i,
      (m, min, s, a) => `已运行 ${min} 分钟 ${s} 秒${a ? ' ' + a : ''}`
    ],
    [
      /^Running for\s+(\d+)\s*s\s*([›>])?$/i,
      (m, s, a) => `已运行 ${s} 秒${a ? ' ' + a : ''}`
    ],
    [
      /^Running for\s+(\d+)\s*m\s*([›>])?$/i,
      (m, min, a) => `已运行 ${min} 分钟${a ? ' ' + a : ''}`
    ],
    [
      /^Running for\s+(\d+)\s*h\s*([›>])?$/i,
      (m, h, a) => `已运行 ${h} 小时${a ? ' ' + a : ''}`
    ],
    [
      /^Running for\s+(\d+)\s*d\s*([›>])?$/i,
      (m, d, a) => `已运行 ${d} 天${a ? ' ' + a : ''}`
    ],
    [
      /^Running for\s+(.+?)\s*([›>])?$/i,
      (m, rest, a) => `已运行 ${rest}${a ? ' ' + a : ''}`
    ],
    [
      /^Running for$/i,
      '已运行'
    ],
    [
      /^Connecting to\s+(.+?)(\.\.\.|…)$/i,
      '正在连接到 $1$2'
    ],
    [
      /^Waiting for command completion\s*\(up to\s+(\d+)\s*s\)$/i,
      '等待命令执行完成（最长 $1 秒）'
    ],
    [
      /^Waiting on\s+(\d+)\s+background\s+tasks?:\s*(.+)$/i,
      '正在等待 $1 个后台任务: $2'
    ],
    [
      /^Waiting on\s+(\d+)\s+background\s+tasks?$/i,
      '正在等待 $1 个后台任务'
    ],
    [
      /^Waiting on\s+(\d+)\s+subagents?:\s*(.+)$/i,
      '正在等待 $1 个子 Agent: $2'
    ],
    [
      /^Waiting on\s+(\d+)\s+subagents?$/i,
      '正在等待 $1 个子 Agent'
    ],
    [
      /^Searched for files:\s*(.+)$/i,
      '已搜索文件: $1'
    ],
    [
      /^Searched for\s+"(.+)"$/i,
      '已搜索 "$1"'
    ],
    [
      /^Working\s*[·\u00b7]\s*(.+)$/i,
      (_m, rest) => {
        const trimmed = rest.trim();
        const translated = /^\d+(?:\s*[smhdw])+$/i.test(trimmed)
          ? translateDuration(trimmed)
          : (translateText(trimmed) || trimmed);
        return `处理中 · ${translated}`;
      }
    ],
    [
      /^Thinking\s*\((.+?)\)[…\.]*$/i,
      (_m, dur) => {
        const trimmed = dur.trim();
        const translated = /^\d+(?:\s*[smhdw])+$/i.test(trimmed)
          ? translateDuration(trimmed)
          : trimmed;
        return `思考中 (${translated})…`;
      }
    ],
    [
      /^Using browser\s*\((\d+(?:\s*[smhdw])+)\)$/i,
      (_m, dur) => `正在使用浏览器 (${translateDuration(dur)})`
    ],
    [
      /^Using browser\s*[·\u00b7]\s*Thinking\s*\((\d+(?:\s*[smhdw])+)\)[…\.]*$/i,
      (_m, dur) => `正在使用浏览器 · 思考中 (${translateDuration(dur)})…`
    ],
    [
      /^Using browser\s*[·\u00b7]\s*Thinking[…\.]*$/i,
      '正在使用浏览器 · 思考中…'
    ],
    [
      /^Using browser\s*[·\u00b7]\s*(.+?)\s*\((\d+(?:\s*[smhdw])+)\)$/i,
      (_m, rest, dur) => `正在使用浏览器 · ${translateText(rest) || rest} (${translateDuration(dur)})`
    ],
    [
      /^Using browser\s*[·\u00b7]\s*(.+)$/i,
      (_m, rest) => `正在使用浏览器 · ${translateText(rest) || rest}`
    ],
    [
      /^(\d+)\s*s\s+ago$/i,
      '$1 秒前'
    ],
    [
      /^(\d+)\s*m\s+ago$/i,
      '$1 分钟前'
    ],
    [
      /^(\d+)\s*h\s+ago$/i,
      '$1 小时前'
    ],
    [
      /^(\d+)\s*d\s+ago$/i,
      '$1 天前'
    ],
    [
      /^(\d+)\s*w\s+ago$/i,
      '$1 周前'
    ],
    [
      /^(\d+)\s*mo\s+ago$/i,
      '$1 个月前'
    ],
    [
      /^(\d+)\s*y\s+ago$/i,
      '$1 年前'
    ],
    [
      /^(\d+)\s*d\s+(\d+)\s*h\s+(\d+)\s*m$/i,
      '$1 天 $2 小时 $3 分钟'
    ],
    [
      /^(\d+)\s*h\s+(\d+)\s*m$/i,
      '$1 小时 $2 分钟'
    ],
    [
      /^(\d+)\s*d\s+(\d+)\s*h\s+(\d+)\s*m\s+(\d+)\s*s$/i,
      '$1 天 $2 小时 $3 分钟 $4 秒'
    ],
    [
      /^(\d+)\s*d\s+(\d+)\s*h$/i,
      '$1 天 $2 小时'
    ],
    [
      /^(\d+)\s*h\s+(\d+)\s*m\s+(\d+)\s*s$/i,
      '$1 小时 $2 分钟 $3 秒'
    ],
    [
      /^(\d+)\s*m\s+(\d+)\s*s$/i,
      '$1 分钟 $2 秒'
    ],
    [
      /^(\d+)\s*s$/i,
      '$1 秒'
    ],
    [
      /^Updated\s+(\d+)\s*secs?(?:\s*ago)?$/i,
      '更新于 $1 秒前'
    ],
    [
      /^Updated\s+(\d+)\s*mins?(?:\s*ago)?$/i,
      '更新于 $1 分钟前'
    ],
    [
      /^Updated\s+(\d+)\s*hours?(?:\s*ago)?$/i,
      '更新于 $1 小时前'
    ],
    [
      /^Updated\s+(\d+)\s*days?(?:\s*ago)?$/i,
      '更新于 $1 天前'
    ],
    [
      /^Updated\s+([a-zA-Z]+)\s+(\d{1,2}),\s*(\d{1,2}:\d{2}(?:\s*[AaPp][Mm])?)$/i,
      (_m, month, day, time) => {
        const mZh = MONTH_NAMES[month.toLowerCase()] || month;
        return `更新于 ${mZh}${day}日, ${time}`;
      }
    ],
    [
      /^Updated\s+(.+)$/i,
      '更新于 $1'
    ],
    [
      /^Created\s+([a-zA-Z]+)\s+(\d{1,2}),\s*(\d{1,2}:\d{2}(?:\s*[AaPp][Mm])?)$/i,
      (_m, month, day, time) => {
        const mZh = MONTH_NAMES[month.toLowerCase()] || month;
        return `创建于 ${mZh}${day}日, ${time}`;
      }
    ],
    [
      /^Created\s+(\d+.+)$/i,
      '创建于 $1'
    ],
    [
      /^Manage (project|workspace) (folders|resources), agent settings, and permissions\.?$/i,
 (_m, s1, s2) => `管理${SCOPE_NOUN_MAP[s1.toLowerCase()] || s1}${SCOPE_NOUN_MAP[s2.toLowerCase()] || s2}、Agent 设置与权限。`
    ],
    [
      /^Agent settings and permissions for conversations outside of (projects|workspaces)\.?$/i,
 (_m, s1) => `${SCOPE_NOUN_MAP[s1.toLowerCase()] || s1}外部对话的 Agent 设置与权限。`
    ],
    [
      /^The breakdown below shows token usage from customizations.+$/is,
      '下方显示 Rule、Skill 与 MCP 等自定义项的 Token 占用。超出预算时，大型 Rule 将降级为路径指针，过大的自定义项将被自动排除。'
    ],
    [
      /^Inherits your Global Permissions when working in (this project|these conversations)\.?$/i,
      (_m, s1) => s1.toLowerCase() === 'this project'
        ? '在此项目中继承全局权限。'
        : '在这些对话中继承全局权限。'
    ],
    [
      /^Copy (Project|Workspace|Folder|Group|Conversation) Name$/i,
      (_m, s1) => `复制${SCOPE_NOUN_MAP[s1.toLowerCase()] || s1}名称`
    ],
    [
      /^Edit (project|workspace|folder|group|conversation) name$/i,
      (_m, s1) => `编辑${SCOPE_NOUN_MAP[s1.toLowerCase()] || s1}名称`
    ],
    [
      /^Delete (Project|Workspace|Folder|Group|Conversation)$/i,
      (_m, s1) => `删除${SCOPE_NOUN_MAP[s1.toLowerCase()] || s1}`
    ],
    [
      /^Archive (Project|Workspace|Folder|Group|Conversation)$/i,
      (_m, s1) => `归档${SCOPE_NOUN_MAP[s1.toLowerCase()] || s1}`
    ],
    [
      /^Unarchive (Project|Workspace|Folder|Group|Conversation)$/i,
      (_m, s1) => `取消归档${SCOPE_NOUN_MAP[s1.toLowerCase()] || s1}`
    ],
    [/^Show in File Explorer$/i, '在文件资源管理器中显示'],
    [/^Reveal in Finder$/i, '在访达中显示'],
    [/^Show in File Manager$/i, '在文件管理器中显示'],
    [/^Attached context:\s*(.+)$/i, '已附带的上下文: $1'],
    [/^Signed in as\s+(.+)$/i, '当前登录身份为 $1'],
    [/^Add label for\s+(.+)$/i, '添加标签至 $1'],
    [/^Available AI Credits:\s*(.+)$/i, '可用 AI 积分：$1'],
    [/^Shared with:\s*(.+)$/i, '共享模型：$1'],
    [/^(.+?)\s+Weekly Limit Remaining$/i, '$1 本周剩余额度'],
    [/^(.+?)\s+Five Hour Limit Remaining$/i, '$1 5 小时剩余额度'],
    [/^(.+?)\s+5-Hour Limit Remaining$/i, '$1 5 小时剩余额度'],
    [/^(.+?)\s+Daily Limit Remaining$/i, '$1 今日剩余额度'],
    [/^(.+?)\s+Monthly Limit Remaining$/i, '$1 本月剩余额度'],
    [/^(.+?)\s+Weekly Limit$/i, '$1 本周额度'],
    [/^(.+?)\s+Five Hour Limit$/i, '$1 5 小时额度'],
    [/^(.+?)\s+5-Hour Limit$/i, '$1 5 小时额度'],
    [/^(.+?)\s+Daily Limit$/i, '$1 今日额度'],
    [/^(.+?)\s+Monthly Limit$/i, '$1 本月额度'],
    [/^Send feedback as\s+(.+)$/i, '以 $1 身份发送反馈'],
    [/^Authenticated as\s+(.+)$/i, '已登录为 $1'],
    [/^Created At:\s*(.+)$/i, '创建时间：$1'],
    [/^Completed At:\s*(.+)$/i, '完成时间：$1'],
    [/^Showing lines (\d+)-(\d+) of (\d+)$/i, '显示第 $1-$2 行（共 $3 行）'],
    [/^(\d+) files? changed$/i, '$1 个文件已更改'],
 [/^(\d+) agents? running$/i, '$1 个 Agent 运行中'],
 [/^No agents running$/i, '无运行中的 Agent'],
    [/^(\d+)\s*tasks?\s*running$/i, '$1 个任务运行中'],
    [/^Show\s+(\d+)\s+more\s+subagents?$/i, '展开另外 $1 个子 Agent'],
    [/^Found\s+(\d+)\s+subagents?(?:\s*([›>]))?$/i, (_m, n, a) => `已找到 ${n} 个子 Agent${a ? ' ' + a : ''}`],
    [/^Timed\s+(\d+(?:\s*[smhdw])+)(?:\s*([›>]))?$/i, (_m, dur, a) => `定时 ${translateDuration(dur)}${a ? ' ' + a : ''}`],
    [
      /^(?:(\d+(?:\s*[smhdw])+)\s+)?timer:\s*(.+?)(?:\s*([›>]))?$/i,
      (_m, dur, status, a) => {
        const statusKey = status.trim().toLowerCase();
        const statusMap = {
          'timer has expired': '定时器已到期',
          'timer expired': '定时器已到期',
          'timer was cancelled': '定时器已取消',
          'timer cancelled': '定时器已取消',
          'timer active': '定时器运行中',
          'timer scheduled': '定时器已调度',
          'expired': '已到期',
          'fired': '已触发',
          'cancelled': '已取消',
          'canceled': '已取消',
          'pending': '等待中',
          'running': '运行中'
        };
        const statusZh = statusMap[statusKey] || EXACT_MAP[status.trim()] || status.trim();
        const prefix = dur ? `${translateDuration(dur)}定时器` : '定时器';
        return `${prefix}: ${statusZh}${a ? ' ' + a : ''}`;
      }
    ],
    [/^(\d+(?:\s*[smhdw])+)\s+timer:$/i, (_m, dur) => `${translateDuration(dur)}定时器:`],
    [/^(?:Status|状态):\s*Fired$/i, '状态: 已触发'],
    [/^Message from\s+(.+?)(?:\s*([›>]))?$/i, (_m, sender, a) => `来自 ${sender} 的消息${a ? ' ' + a : ''}`],
    [/^Last (\d+) days$/i, '最近 $1 天'],
    [/^Conversation (\d+)$/i, '对话 $1'],
    [/^Workspace_(\d+)$/i, '工作区_$1'],
    [/^Add New Handler to\s+(.+)$/i, '为 $1 添加新处理器'],
    [/^No handlers configured for\s+(.+)$/i, '$1 尚未配置处理器'],
    [/^Child Subagents \((\d+)\)$/i, '子 Agent ($1)'],
    [/^Comments \((\d+)\)$/i, '评论 ($1)'],
    [/^Tool Calls \((\d+)\)$/i, '工具调用 ($1)'],
    [/^Tools \((\d+)\)$/i, '工具 ($1)'],
    [/^Generation Steps \((\d+)\)$/i, '生成步骤 ($1)'],
    [/^Message History \((\d+)\)$/i, '消息历史 ($1)'],
    [/^System Prompt Sections \((\d+)\)$/i, '系统提示词分段 ($1)'],
    [/^See all \((\d+)\)$/i, '查看全部 ($1)'],
    [/^Show more \((\d+)\)$/i, '显示更多 ($1)'],
    [/^Show submitted \((\d+)\)$/i, '显示已提交 ($1)'],
    [/^Show\s+(\d+)\s+more$/i, '展开其余 $1 项'],
    [/^Open Antigravity$/i, '打开 Antigravity'],
    [/^Settings -\s*(.+)$/i, '设置 - $1'],
    [/^(.+?)\s*\(Experimental\)$/i, '$1 (实验性)'],
    [/^(.+?)\s*·\s*Context window$/i, '$1 · 上下文窗口'],
    [/^Open\s+(.+?)\s+panel$/i, '打开 $1 面板'],
    [/^Manage\s+(.+?)\s+app settings\.?$/i, '管理 $1 应用设置。'],
    [
      /^(.+?)\s+will be removed from Antigravity on ([a-zA-Z]+)\s+(\d{1,2}),\s*(\d{4})\.?$/i,
      (_m, model, month, day, year) => `${model} 将于 ${year}年${MONTH_NAMES[month.toLowerCase()] || month}${day}日 从 Antigravity 中下线。`
    ],
    [
      /^Marked\s+(\d+)\s+conversations?\s+as\s+read$/i,
      '已将 $1 个对话标记为已读'
    ],
    [
      /^Marked\s+(\d+)\s+conversations?\s+as\s+unread$/i,
      '已将 $1 个对话标记为未读'
    ],
    [
      /^There was an error determining the code changes that this undo action will make:\s*(.+)$/i,
      '确定此撤销操作将导致的代码更改时出错：$1'
    ],
    [
      /^(Projects|Workspaces|Conversations)\s+\(Archived\)$/i,
      (_m, s) => {
        const map = { projects: '项目', workspaces: '工作区', conversations: '对话' };
        return `${map[s.toLowerCase()] || s} (已归档)`;
      }
    ],
    [/^View\s+(\d+)\s+side\s+questions?$/i, '查看 $1 个侧边提问'],
    [/^(\d+)\s+side\s+questions?$/i, '$1 个侧边提问'],
    [/^(\d+)\s+questions?$/i, '$1 个提问'],
    [/^\+?(\d+)\s+more\s+lines?$/i, '展开另外 $1 行'],
    [/^Show\s+(\d+)\s+more(?:\.{3}|\u2026)$/i, '展开其余 $1 项...'],
    [/^Skip \(([^)]+)\),\s*Skip All \(([^)]+)\)$/i, '跳过 ($1)，全部跳过 ($2)'],
    [/^Continue \(([^)]+)\)$/i, '继续 ($1)'],
    [/^Submit \(([^)]+)\)$/i, '提交 ($1)'],
    [/^Introducing\s+(Gemini\s+.*)$/i, (_m, name) => `推出 ${name}`],
    [/^(.+?)\s+is currently available to\s+(.+?)\s+plan subscribers(\.?)$/i, (_m, model, plan, dot) => `${model} 目前仅面向 ${plan} 方案订阅用户提供${dot ? '。' : ''}`],
    [/^(.+?)\s+is only available to\s+(.+?)\s+plan subscribers(\.?)$/i, (_m, model, plan, dot) => `${model} 仅面向 ${plan} 方案订阅用户提供${dot ? '。' : ''}`],
    [/^All changes since the branch point(\.?)$/i, (_m, dot) => `自分支起点以来的所有更改${dot ? '。' : ''}`],
    [/^All changes since\s+(.+?)(\.?)$/i, (_m, target, dot) => `自 ${target} 以来的所有更改${dot ? '。' : ''}`],
    [/^(?:Start|stop|end)\s+Voice\s+mode(\b.*)$/i, (m) => m.toLowerCase().startsWith('start') ? '开始语音模式' : '结束语音模式'],
    [
      /^Your\s+(.+?)\s+settings?(\.?)$/i,
      (_m, target, dot) => {
        const t = EXACT_MAP[target] || EXACT_MAP[target.toLowerCase()] || target;
        return `您的${t}设置${dot ? '。' : ''}`;
      }
    ],
    [
      /^Hey\s+(.+?),\s*what should we build today\??$/i,
      (_m, name) => `嗨，${name.trim()}，今天我们要构建什么？`
    ],
    [
      /^Welcome back,\s*(.+?)\.\s*Where should we pick up\??$/i,
      (_m, name) => `欢迎回来，${name.trim()}。我们从哪里继续？`
    ],
    [
      /^Good to see you,\s*(.+?)\.\s*What['’]s next\??$/i,
      (_m, name) => `很高兴见到你，${name.trim()}。接下来做什么？`
    ],
    [
      /^(.+?)\s*\((low|medium|high|extra|xhigh|max)(?:\s+thinking)?\)$/i,
      (m, model, level) => {
        if (!isThinkingEffortTranslationEnabled()) return m;
        const map = { low: '低', medium: '中', high: '高', extra: '极高', xhigh: '极高', max: '最高' };
        return `${model} (${map[level.toLowerCase()] || level})`;
      }
    ],
    [
      /^(Gemini\s+.+?)\s+(Low|Medium|High|Extra\s+High|Max)$/i,
      (m, model, level) => {
        if (!isThinkingEffortTranslationEnabled()) return m;
        const map = { low: '低', medium: '中', high: '高', 'extra high': '极高', max: '最高' };
        return `${model} (${map[level.toLowerCase()] || level})`;
      }
    ],
    [
      /^Resolved\s+"(.+)"$/,
      (_m, title) => `已解决 "${title}"`
    ],
    [
      /^(\d+)\s*\/\s*(\d+)\s+steps?$/i,
      (_m, done, total) => `${done}/${total} 步`
    ],
    [
      /^The original Gemini 4 model for advanced workflows\.\s*Leaving on\s+([A-Za-z]+)\s+(\d+)(?:,\s*(\d{4}))?\.?$/i,
      (_m, month, day, year) => `适用于高级工作流的原版 Gemini 4 模型。将于 ${year ? `${year}年` : ''}${MONTH_NAMES[month.toLowerCase()] || month}${day}日 下线。`
    ],
    [
      /^Use\s+([A-Za-z0-9.\- ]+?)\s+for better quality with lower quota usage\.\s*Leaving on\s+([A-Za-z]+)\s+(\d+)(?:,\s*(\d{4}))?\.?$/i,
      (_m, model, month, day, year) => `建议使用 ${model.trim()} 以获得更高质量和更低配额消耗。将于 ${year ? `${year}年` : ''}${MONTH_NAMES[month.toLowerCase()] || month}${day}日 下线。`
    ],
    [
      /^Leaving on\s+([A-Za-z]+)\s+(\d+)(?:,\s*(\d{4}))?\.?$/i,
      (_m, month, day, year) => `将于 ${year ? `${year}年` : ''}${MONTH_NAMES[month.toLowerCase()] || month}${day}日 下线。`
    ],
    [
      /^No messages in last (\d+) steps?\s*[—-]\s*load older$/i,
      (_m, count) => `最近 ${count} 步中没有消息 — 加载更早消息`
    ],
    [
      /^No messages in last (\d+) steps?,\s*load older$/i,
      (_m, count) => `最近 ${count} 步中没有消息，加载更早消息`
    ],
    [/^(\d+)\s+browser\s+steps?$/i, '$1 个浏览器步骤'],
    [/^(Show|Hide)\s+(\d+)\s+browser\s+steps?$/i, (_m, act, n) => `${act.toLowerCase() === 'hide' ? '隐藏' : '显示'} ${n} 个浏览器步骤`],
    [/^Showing latest\s+(\d+)\s+browser\s+steps?$/i, '显示最近 $1 个浏览器步骤'],
    [/^(\d+)\s+subagents?$/i, '$1 个子 Agent'],
    [/^Starting\s+(\d+)\s+subagents?$/i, '正在启动 $1 个子 Agent'],
    [/^Started\s+(\d+)\s+subagents?$/i, '已启动 $1 个子 Agent'],
    [/^Started voice chat\s*[·\u00b7]\s*(.+)$/i, '已开始语音对话 · $1'],
    [/^Stopped voice chat\s*[·\u00b7]\s*(.+)$/i, (_m, dur) => `已结束语音对话 · ${translateDuration(dur)}`],
    [
      /^Started\s+(during|from)\s+(.+)$/i,
      (_m, prep, target) => {
        const tMap = { 'the main conversation': '主对话', 'the subagent conversation': '子 Agent 对话' };
        const t = tMap[target.trim().toLowerCase()] || target;
        return prep.toLowerCase() === 'during' ? `发起于 ${t} 期间` : `发起自 ${t}`;
      }
    ],
    [/^Starting\s+(.+)$/, '正在启动 $1'],
    [/^Started\s+(.+)$/, '已启动 $1'],
    [
      /^Allow upload\s+(.+?)\s+to\s+(.+?)\??$/i,
      (_m, what, target) => {
        const normalizedWhat = what.trim().replace(/^(\d+)\s+files?$/i, '$1 个文件');
        return `是否允许将 ${normalizedWhat} 上传至 ${target.trim()}？`;
      }
    ],
    [
      /^Save rule to always allow upload\s+(.+?)\s+to\s+(.+?)\??$/i,
      (_m, what, target) => {
        const normalizedWhat = what.trim().replace(/^(\d+)\s+files?$/i, '$1 个文件');
        return `是否保存规则，始终允许将 ${normalizedWhat} 上传至 ${target.trim()}？`;
      }
    ],
    [
      /^Files?:\s*(.+?)\s+To:\s*(.+)$/i,
      (_m, files, to) => `文件：${files.trim()} · 目标：${to.trim()}`
    ],
    [/^Open Subagent:\s*(.+)$/i, '打开子 Agent：$1'],
    [/^Upgrade to\s+(.+)$/i, (_m, plan) => `升级至 ${plan.trim()}`],
    [/^Add\s*\((\d+)\)$/i, '添加 ($1)'],
    [/^Add\s+(.+?)\s+resources$/i, (_m, src) => `添加 ${src.trim()} 资源`],
    [/^Connect your account to browse\s+(.+?)\.?$/i, (_m, target) => `连接您的账号以浏览 ${target.trim()}。`],
    [/^([·\u00b7]\s*)This computer$/i, '$1本机'],
    [/^(.+?\s*[·\u00b7]\s*)This computer$/i, '$1本机']
  ];

  const MONTH_NAMES = {
    january: '1月', february: '2月', march: '3月', april: '4月',
    may: '5月', june: '6月', july: '7月', august: '8月',
    september: '9月', october: '10月', november: '11月', december: '12月',
    jan: '1月', feb: '2月', mar: '3月', apr: '4月', jun: '6月',
    jul: '7月', aug: '8月', sep: '9月', sept: '9月', oct: '10月', nov: '11月', dec: '12月'
  };

  const PERIOD_MAP = {
    'weekly': '本周',
    '5-hour': '5 小时',
    'five-hour': '5 小时',
    'five hour': '5 小时',
    'daily': '今日',
    'monthly': '本月',
    'hourly': '本小时'
  };

  function translateDuration(s) {
    if (!s || typeof s !== 'string') return '';
    return s
      .replace(/<\s*1\s*m\b/gi, '不到 1 分钟 ')
      .replace(/(\d+)\s*weeks?/gi, '$1 周 ')
      .replace(/(\d+)\s*days?/gi, '$1 天 ')
      .replace(/(\d+)\s*hours?/gi, '$1 小时 ')
      .replace(/(\d+)\s*minutes?/gi, '$1 分钟 ')
      .replace(/(\d+)\s*mins?/gi, '$1 分钟 ')
      .replace(/(\d+)\s*seconds?/gi, '$1 秒 ')
      .replace(/(\d+)\s*secs?/gi, '$1 秒 ')
      .replace(/(\d+)w(\d+)d/gi, '$1 周 $2 天 ')
      .replace(/(\d+)d(\d+)h(\d+)m/gi, '$1 天 $2 小时 $3 分钟 ')
      .replace(/(\d+)d(\d+)h/gi, '$1 天 $2 小时 ')
      .replace(/(\d+)h(\d+)m(\d+)s/gi, '$1 小时 $2 分钟 $3 秒 ')
      .replace(/(\d+)h(\d+)m/gi, '$1 小时 $2 分钟 ')
      .replace(/(\d+)m(\d+)s/gi, '$1 分钟 $2 秒 ')
      .replace(/(\d+)\s*w\b/gi, '$1 周 ')
      .replace(/(\d+)\s*d\b/gi, '$1 天 ')
      .replace(/(\d+)\s*h\b/gi, '$1 小时 ')
      .replace(/(\d+)\s*m\b/gi, '$1 分钟 ')
      .replace(/(\d+)\s*s\b/gi, '$1 秒 ')
      .replace(/\s*,\s*/g, ' ')
      .replace(/\s+and\s+/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getCustomDict() {
    try {
      const raw = window.localStorage.getItem('antigravity.ui.customDict');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
    return {};
  }

  function translateActionSegment(seg) {
    seg = seg.trim();
    let m;
    if ((m = seg.match(/^(?:Ran|ran)\s+(\d+)\s+commands?$/i))) return `已执行 ${m[1]} 个命令`;
    if (/^(?:Ran|ran)\s+commands?$/i.test(seg)) return '已执行命令';
    if ((m = seg.match(/^Explored\s+(.+)$/i))) {
      return formatActionWithTarget('已探索', m[1]);
    }
    if (/^Explored$/i.test(seg)) return '已探索';
    if ((m = seg.match(/^(?:Edited|edited)\s+(.+)$/i))) {
      return formatActionWithTarget('已编辑', m[1]);
    }
    if (/^(?:Edited|edited)$/i.test(seg)) return '已编辑';
    if ((m = seg.match(/^(?:Created|created)\s+(.+)$/i))) return `已创建 ${m[1]}`;
    if (/^(?:Created|created)$/i.test(seg)) return '已创建';
    if ((m = seg.match(/^(?:Deleted|deleted)\s+(.+)$/i))) return `已删除 ${m[1]}`;
    if (/^(?:Deleted|deleted)$/i.test(seg)) return '已删除';
    return null;
  }

  function formatPangu(text) {
    if (!text || typeof text !== 'string') return text;
    if (!/[\u4e00-\u9fa5]/.test(text) || !/[a-zA-Z0-9]/.test(text)) {
      return text;
    }
    let s = text.replace(/([\u4e00-\u9fa5])([a-zA-Z0-9])/g, '$1 $2');
    s = s.replace(/([a-zA-Z0-9])([\u4e00-\u9fa5])/g, '$1 $2');
    s = s.replace(/([（【《“‘])\s+([a-zA-Z0-9])/g, '$1$2');
    s = s.replace(/([a-zA-Z0-9])\s+([）】》”’])/g, '$1$2');
    s = s.replace(/([，。！？；：、])\s+([a-zA-Z0-9\u4e00-\u9fa5])/g, '$1$2');
    s = s.replace(/([a-zA-Z0-9\u4e00-\u9fa5])\s+([，。！？；：、])/g, '$1$2');
    s = s.replace(/[ \t]+/g, ' ');
    return s;
  }

  let customDict = getCustomDict();
  let recursionDepth = 0;
  const TRANSLATE_CACHE_LIMIT = 8000;
  const TRANSLATE_CACHE_EVICT = 2000;
  const translateCache = new Map();

  function setTranslateCache(key, value) {
    if (translateCache.size >= TRANSLATE_CACHE_LIMIT) {
      let removed = 0;
      for (const k of translateCache.keys()) {
        translateCache.delete(k);
        if (++removed >= TRANSLATE_CACHE_EVICT) break;
      }
    }
    translateCache.set(key, value);
  }

  function buildRegexBuckets(rules) {
    const buckets = Object.create(null);
    const wildcardIndices = [];

    const normalizeBucketChar = (ch) => {
      if (!ch) return null;
      const code = ch.charCodeAt(0);
      if (code >= 48 && code <= 57) return '0';
      if (code >= 65 && code <= 90) return ch.toLowerCase();
      return ch;
    };

    const addChar = (set, ch, ignoreCase) => {
      const k = normalizeBucketChar(ch);
      if (k) set.add(k);
      if (ignoreCase && ch) {
        const lower = ch.toLowerCase();
        const upper = ch.toUpperCase();
        if (lower !== ch) addChar(set, lower, false);
        if (upper !== ch) addChar(set, upper, false);
      }
    };

    const findMatchingBracket = (src, start) => {
      let i = start + 1;
      let escaped = false;
      while (i < src.length) {
        const c = src[i];
        if (escaped) {
          escaped = false;
        } else if (c === '\\') {
          escaped = true;
        } else if (c === ']') {
          return i;
        }
        i++;
      }
      return -1;
    };

    const findMatchingParen = (src, start) => {
      let i = start + 1;
      let depth = 1;
      let escaped = false;
      let inClass = false;
      while (i < src.length) {
        const c = src[i];
        if (escaped) {
          escaped = false;
        } else if (c === '\\') {
          escaped = true;
        } else if (inClass) {
          if (c === ']') inClass = false;
        } else if (c === '[') {
          inClass = true;
        } else if (c === '(') {
          depth++;
        } else if (c === ')') {
          depth--;
          if (depth === 0) return i;
        }
        i++;
      }
      return -1;
    };

    const readEscape = (src, pos) => {
      if (pos + 1 >= src.length) return null;
      const next = src[pos + 1];
      if (next === 'u') {
        if (src[pos + 2] === '{') {
          const end = src.indexOf('}', pos + 3);
          if (end !== -1) {
            const cp = parseInt(src.slice(pos + 3, end), 16);
            return { type: 'char', ch: String.fromCodePoint(cp), nextPos: end + 1 };
          }
        } else {
          const hex = src.slice(pos + 2, pos + 6);
          if (/^[0-9a-fA-F]{4}$/.test(hex)) {
            return { type: 'char', ch: String.fromCharCode(parseInt(hex, 16)), nextPos: pos + 6 };
          }
        }
      }
      if (next === 'x') {
        const hex = src.slice(pos + 2, pos + 4);
        if (/^[0-9a-fA-F]{2}$/.test(hex)) {
          return { type: 'char', ch: String.fromCharCode(parseInt(hex, 16)), nextPos: pos + 4 };
        }
      }
      if (next === 'd') return { type: 'digit', nextPos: pos + 2 };
      if (next === 's') return { type: 'space', nextPos: pos + 2 };
      if (next === 'b' || next === 'B') return { type: 'assertion', nextPos: pos + 2 };
      if (next === 'w' || next === 'D' || next === 'S' || next === 'W' || next === 'p' || next === 'P') {
        return { type: 'wildcard', nextPos: pos + 2 };
      }
      if (next === 'n') return { type: 'char', ch: '\n', nextPos: pos + 2 };
      if (next === 'r') return { type: 'char', ch: '\r', nextPos: pos + 2 };
      if (next === 't') return { type: 'char', ch: '\t', nextPos: pos + 2 };
      if (/[1-9]/.test(next)) return { type: 'wildcard', nextPos: pos + 2 };
      return { type: 'char', ch: next, nextPos: pos + 2 };
    };

    const parseCharClass = (src, start, end, ignoreCase) => {
      if (start + 1 >= end || src[start + 1] === '^') return null;
      const chars = new Set();
      let i = start + 1;
      const tokens = [];
      while (i < end) {
        if (src[i] === '\\') {
          const esc = readEscape(src, i);
          if (!esc || esc.type === 'wildcard') return null;
          if (esc.type === 'digit') tokens.push({ type: 'digit' });
          else if (esc.type === 'char') tokens.push({ type: 'char', ch: esc.ch });
          i = esc.nextPos;
        } else {
          tokens.push({ type: 'char', ch: src[i] });
          i++;
        }
      }
      for (let t = 0; t < tokens.length; t++) {
        if (
          t + 2 < tokens.length &&
          tokens[t].type === 'char' &&
          tokens[t + 1].type === 'char' &&
          tokens[t + 1].ch === '-' &&
          tokens[t + 2].type === 'char'
        ) {
          const from = tokens[t].ch.charCodeAt(0);
          const to = tokens[t + 2].ch.charCodeAt(0);
          if (to < from || to - from > 36) return null;
          for (let c = from; c <= to; c++) {
            addChar(chars, String.fromCharCode(c), ignoreCase);
          }
          t += 2;
        } else if (tokens[t].type === 'digit') {
          chars.add('0');
        } else if (tokens[t].type === 'char') {
          addChar(chars, tokens[t].ch, ignoreCase);
        }
      }
      return chars;
    };

    const parseQuantifier = (src, pos, end) => {
      if (pos >= end) return { nullable: false, nextPos: pos };
      const c = src[pos];
      if (c === '?' || c === '*') {
        const nextPos = pos + 1 < end && (src[pos + 1] === '?' || src[pos + 1] === '+') ? pos + 2 : pos + 1;
        return { nullable: true, nextPos };
      }
      if (c === '+') {
        const nextPos = pos + 1 < end && (src[pos + 1] === '?' || src[pos + 1] === '+') ? pos + 2 : pos + 1;
        return { nullable: false, nextPos };
      }
      if (c === '{') {
        const m = src.slice(pos, end).match(/^\{(\d+)(?:,(\d*))?\}[?+]?/);
        if (m) {
          return { nullable: Number(m[1]) === 0, nextPos: pos + m[0].length };
        }
      }
      return { nullable: false, nextPos: pos };
    };

    const parseAlt = (src, start, end, ignoreCase) => {
      const branches = [];
      let branchStart = start;
      let depth = 0;
      let inClass = false;
      let escaped = false;
      for (let i = start; i < end; i++) {
        const c = src[i];
        if (escaped) {
          escaped = false;
        } else if (c === '\\') {
          escaped = true;
        } else if (inClass) {
          if (c === ']') inClass = false;
        } else if (c === '[') {
          inClass = true;
        } else if (c === '(') {
          depth++;
        } else if (c === ')') {
          depth--;
        } else if (c === '|' && depth === 0) {
          branches.push([branchStart, i]);
          branchStart = i + 1;
        }
      }
      branches.push([branchStart, end]);

      const union = new Set();
      let anyNullable = false;
      for (let b = 0; b < branches.length; b++) {
        const res = parseSeq(src, branches[b][0], branches[b][1], ignoreCase);
        if (!res) return null;
        res.chars.forEach((ch) => union.add(ch));
        if (res.nullable) anyNullable = true;
      }
      return { chars: union, nullable: anyNullable };
    };

    const parseSeq = (src, start, end, ignoreCase) => {
      const resultChars = new Set();
      let pos = start;
      while (pos < end) {
        const c = src[pos];
        let atomChars = null;
        let isAssertion = false;
        let isSpace = false;
        let nextPos = pos;

        if (c === '^') {
          pos++;
          continue;
        }
        if (c === '$') {
          return { chars: resultChars, nullable: true };
        }
        if (c === '.') {
          return null;
        }
        if (c === '\\') {
          const esc = readEscape(src, pos);
          if (!esc || esc.type === 'wildcard') return null;
          nextPos = esc.nextPos;
          if (esc.type === 'assertion') {
            isAssertion = true;
          } else if (esc.type === 'space') {
            isSpace = true;
          } else if (esc.type === 'digit') {
            atomChars = new Set(['0']);
          } else {
            atomChars = new Set();
            addChar(atomChars, esc.ch, ignoreCase);
          }
        } else if (c === '[') {
          const close = findMatchingBracket(src, pos);
          if (close === -1 || close >= end) return null;
          atomChars = parseCharClass(src, pos, close, ignoreCase);
          if (!atomChars) return null;
          nextPos = close + 1;
        } else if (c === '(') {
          const close = findMatchingParen(src, pos);
          if (close === -1 || close >= end) return null;
          const innerStart = pos + 1;
          if (
            src.startsWith('?=', innerStart) ||
            src.startsWith('?!', innerStart) ||
            src.startsWith('?<=', innerStart) ||
            src.startsWith('?<!', innerStart)
          ) {
            pos = close + 1;
            continue;
          }
          let bodyStart = innerStart;
          if (src.startsWith('?:', innerStart)) {
            bodyStart = innerStart + 2;
          } else if (src.startsWith('?<', innerStart)) {
            const nameEnd = src.indexOf('>', innerStart + 2);
            if (nameEnd === -1 || nameEnd >= close) return null;
            bodyStart = nameEnd + 1;
          } else if (src[innerStart] === '?') {
            return null;
          }
          const sub = parseAlt(src, bodyStart, close, ignoreCase);
          if (!sub) return null;
          const q = parseQuantifier(src, close + 1, end);
          sub.chars.forEach((ch) => resultChars.add(ch));
          if (!sub.nullable && !q.nullable) {
            return { chars: resultChars, nullable: false };
          }
          pos = q.nextPos;
          continue;
        } else {
          atomChars = new Set();
          addChar(atomChars, c, ignoreCase);
          nextPos = pos + 1;
        }

        const q = parseQuantifier(src, nextPos, end);
        pos = q.nextPos;
        if (isAssertion) continue;
        if (isSpace) {
          if (!q.nullable) return null;
          continue;
        }
        if (atomChars) {
          atomChars.forEach((ch) => resultChars.add(ch));
        }
        if (!q.nullable) {
          return { chars: resultChars, nullable: false };
        }
      }
      return { chars: resultChars, nullable: true };
    };

    const specificMap = Object.create(null);
    for (let i = 0; i < rules.length; i++) {
      const re = rules[i][0];
      const src = re.source;
      const ignoreCase = re.ignoreCase;
      // 仅当顶层所有分支均锚定行首时才能按首字符分桶
      let parsed = null;
      if (src.startsWith('^')) {
        let hasTopLevelPipe = false;
        let depth = 0;
        let inClass = false;
        let escaped = false;
        for (let k = 0; k < src.length; k++) {
          const ch = src[k];
          if (escaped) escaped = false;
          else if (ch === '\\') escaped = true;
          else if (inClass) { if (ch === ']') inClass = false; }
          else if (ch === '[') inClass = true;
          else if (ch === '(') depth++;
          else if (ch === ')') depth--;
          else if (ch === '|' && depth === 0) { hasTopLevelPipe = true; break; }
        }
        if (!hasTopLevelPipe) {
          const seqRes = parseSeq(src, 1, src.length, ignoreCase);
          if (seqRes && !seqRes.nullable && seqRes.chars.size > 0 && seqRes.chars.size <= 16) {
            parsed = seqRes.chars;
          }
        }
      }
      if (!parsed) {
        wildcardIndices.push(i);
      } else {
        parsed.forEach((ch) => {
          if (!specificMap[ch]) specificMap[ch] = [];
          specificMap[ch].push(i);
        });
      }
    }

    const keys = Object.keys(specificMap);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const merged = specificMap[k].concat(wildcardIndices);
      merged.sort((a, b) => a - b);
      const dedup = [];
      for (let j = 0; j < merged.length; j++) {
        if (j === 0 || merged[j] !== merged[j - 1]) dedup.push(merged[j]);
      }
      buckets[k] = dedup;
    }

    return { buckets, wildcardIndices };
  }

  const REGEX_INDEX = buildRegexBuckets(REGEX_RULES);

  function getRegexBucketForKey(normalizedKey) {
    if (!normalizedKey) return REGEX_INDEX.wildcardIndices;
    const c = normalizedKey.charCodeAt(0);
    let bucketKey;
    if (c >= 48 && c <= 57) bucketKey = '0';
    else if (c >= 65 && c <= 90) bucketKey = normalizedKey[0].toLowerCase();
    else bucketKey = normalizedKey[0];
    return REGEX_INDEX.buckets[bucketKey] || REGEX_INDEX.wildcardIndices;
  }

  const THINKING_EFFORT_EXACT_KEYS = new Set([
    'High',
    'Medium',
    'Low',
    'Extra',
    'extra',
    'Max',
    'max',
    'Extra High',
    'extra high',
    'Gemini 3.8 Flash High',
    'Gemini 3.7 Flash Medium',
    'Gemini 3.6 Flash Low',
    'Gemini 3.1 Pro Low',
    'GPT-OSS 120B (Medium)'
  ]);

  const EXACT_LOWER_MULTI = new Map();
  (() => {
    const ambiguous = new Set();
    for (const k in EXACT_MAP) {
      if (!k.includes(' ') || THINKING_EFFORT_EXACT_KEYS.has(k)) continue;
      const lo = k.toLowerCase();
      const v = EXACT_MAP[k];
      if (ambiguous.has(lo)) continue;
      if (EXACT_LOWER_MULTI.has(lo) && EXACT_LOWER_MULTI.get(lo) !== v) {
        EXACT_LOWER_MULTI.delete(lo);
        ambiguous.add(lo);
      } else {
        EXACT_LOWER_MULTI.set(lo, v);
      }
    }
  })();

  function lookupExactDirect(key) {
    let val = EXACT_MAP[key];
    if (!val && key.includes(' ')) {
      val = EXACT_LOWER_MULTI.get(key.toLowerCase());
    }
    if (!val) return null;
    if (THINKING_EFFORT_EXACT_KEYS.has(key) && !isThinkingEffortTranslationEnabled()) {
      return null;
    }
    return val;
  }

  function lookupExactMap(key) {
    const direct = lookupExactDirect(key);
    if (direct) return direct;
    if (key.endsWith('...') && key.length > 3) {
      const base = lookupExactDirect(key.slice(0, -3));
      if (base && !base.endsWith('.') && !base.endsWith('…')) return base + '...';
    } else if (key.endsWith('.') && key.length > 1 && !key.endsWith('..')) {
      const base = lookupExactDirect(key.slice(0, -1));
      if (base) return base.endsWith('。') ? base : base + '。';
    } else if (key.endsWith(':') && key.length > 1) {
      const base = lookupExactDirect(key.slice(0, -1));
      if (base && !base.endsWith(':') && !base.endsWith('：')) return base + '：';
    }
    return null;
  }

  function doTranslateText(str) {
    if (!str || typeof str !== 'string') return null;
    const trimmed = str.trim();
    if (!trimmed) return null;
    if (!/[A-Za-z\uFFFD]/.test(trimmed) && !customDict[trimmed]) return null;
    if (trimmed.toLowerCase() === 'antigravity') return str;

    if (customDict[trimmed]) {
      return str.replace(trimmed, () => customDict[trimmed]);
    }
    const exactTrimmed = lookupExactMap(trimmed);
    if (exactTrimmed) {
      return str.replace(trimmed, () => exactTrimmed);
    }
    const normalizedKey = trimmed.replace(/\s+/g, ' ').replace(/[’‘]/g, "'");
    const exactNormalized = lookupExactMap(normalizedKey);
    if (exactNormalized) {
      return str.replace(trimmed, () => exactNormalized);
    }

    const titleCache = (currentLang === 'zh-CN' && isTitleTranslationEnabled()) ? window.__AGY_TITLE_CACHE__ : null;
    if (titleCache) {
      if (titleCache[trimmed]) {
        return str.replace(trimmed, () => titleCache[trimmed]);
      }
      if (titleCache[normalizedKey]) {
        return str.replace(trimmed, () => titleCache[normalizedKey]);
      }
      if (trimmed.includes('\uFFFD')) {
        try {
          const pattern = '^' + trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\uFFFD+/g, '.+') + '$';
          const healRe = new RegExp(pattern);
          for (const val of Object.values(titleCache)) {
            if (typeof val === 'string' && !val.includes('\uFFFD') && healRe.test(val)) {
              return str.replace(trimmed, () => val);
            }
          }
        } catch (_) {}
      }
    }

    if (translateCache.has(trimmed)) {
      const cached = translateCache.get(trimmed);
      return cached === null ? null : str.replace(trimmed, () => cached);
    }

    if (normalizedKey.length > 800) {
      setTranslateCache(trimmed, null);
      return null;
    }

    const notApplyMatch = normalizedKey.match(
      /^You have (?:hit|reached|exhausted|used all of) your (weekly|5-hour|five-hour|five hour|daily|monthly|hourly) limit,\s*(?:so\s+)?the (weekly|5-hour|five-hour|five hour|daily|monthly|hourly) limit does not currently apply\.\s*Your (?:(?:\1|weekly|5-hour|five-hour|five hour|daily|monthly|hourly)\s+)?limit will (?:fully\s+)?refresh in (.+?)\.?$/i
    );
    if (notApplyMatch) {
      const p1 = PERIOD_MAP[notApplyMatch[1].toLowerCase()] || notApplyMatch[1];
      const p2 = PERIOD_MAP[notApplyMatch[2].toLowerCase()] || notApplyMatch[2];
      const dur = translateDuration(notApplyMatch[3]);
      const conj = /so\s+the/i.test(normalizedKey) ? '因此当前不适用' : '当前不适用';
      const fully = /fully\s+refresh/i.test(normalizedKey) ? '完全' : '';
      return str.replace(trimmed, `您已达到${p1}额度上限，${conj}${p2}额度。您的${p1}额度将在 ${dur}后${fully}刷新。`);
    }

    const notApplyOnlyMatch = normalizedKey.match(
      /^You have (?:hit|reached|exhausted|used all of) your (weekly|5-hour|five-hour|five hour|daily|monthly|hourly) limit,\s*(?:so\s+)?the (weekly|5-hour|five-hour|five hour|daily|monthly|hourly) limit does not currently apply\.?$/i
    );
    if (notApplyOnlyMatch) {
      const p1 = PERIOD_MAP[notApplyOnlyMatch[1].toLowerCase()] || notApplyOnlyMatch[1];
      const p2 = PERIOD_MAP[notApplyOnlyMatch[2].toLowerCase()] || notApplyOnlyMatch[2];
      const conj = /so\s+the/i.test(normalizedKey) ? '因此当前不适用' : '当前不适用';
      return str.replace(trimmed, `您已达到${p1}额度上限，${conj}${p2}额度。`);
    }

    const paidPlanMatch = normalizedKey.match(
      /^You have (?:hit|reached|exhausted|used all of) your (weekly|5-hour|five-hour|five hour|daily|monthly|hourly) limit,\s*it (?:will|refreshes|will refresh) (?:fully )?(?:refresh )?in (.+?)\.\s*If on a supported paid plan, you can use AI credits in the interim(?:\s+or\s+upgrade\s+to\s+a\s+higher\s+tier)?\.?$/i
    );
    if (paidPlanMatch) {
      const p1 = PERIOD_MAP[paidPlanMatch[1].toLowerCase()] || paidPlanMatch[1];
      const dur = translateDuration(paidPlanMatch[2]);
      const hasUpgrade = /upgrade to a higher tier/i.test(normalizedKey);
      const tip = hasUpgrade
        ? '若使用受支持的付费订阅方案，期间可以使用 AI 点数继续调用，或升级至更高阶方案。'
        : '若使用受支持的付费订阅方案，期间可以使用 AI 点数继续调用。';
      return str.replace(trimmed, `您已达到 ${p1} 额度上限，将在 ${dur} 后刷新。${tip}`);
    }

    const usedSomeMatch = normalizedKey.match(
      /^You have used some of your (weekly|5-hour|five-hour|five hour|daily|monthly|hourly) limit,\s*it will (?:fully )?refresh in (.+?)\.?$/i
    );
    if (usedSomeMatch) {
      const period = PERIOD_MAP[usedSomeMatch[1].toLowerCase()] || usedSomeMatch[1];
      const dur = translateDuration(usedSomeMatch[2]);
      return str.replace(trimmed, `您已使用部分${period}额度，将于 ${dur}后完全重置。`);
    }

    const reachedLimitMatch = normalizedKey.match(
      /^You have (?:hit|reached|exhausted|used all of) your (weekly|5-hour|five-hour|five hour|daily|monthly|hourly) limit,\s*it will (?:fully )?refresh in (.+?)\.?$/i
    );
    if (reachedLimitMatch) {
      const period = PERIOD_MAP[reachedLimitMatch[1].toLowerCase()] || reachedLimitMatch[1];
      const dur = translateDuration(reachedLimitMatch[2]);
      return str.replace(trimmed, `您的${period}额度已用尽，将于 ${dur}后重置。`);
    }

    const unusedLimitMatch = normalizedKey.match(
      /^You have not used any of your (weekly|5-hour|five-hour|five hour|daily|monthly|hourly) limit\.?$/i
    );
    if (unusedLimitMatch) {
      const period = PERIOD_MAP[unusedLimitMatch[1].toLowerCase()] || unusedLimitMatch[1];
      return str.replace(trimmed, `您尚未使用${period}额度。`);
    }

    const yourLimitRefreshMatch = normalizedKey.match(
      /^Your (?:(weekly|5-hour|five-hour|five hour|daily|monthly|hourly)\s+)?limit will (?:fully\s+)?refresh in (.+?)\.?$/i
    );
    if (yourLimitRefreshMatch) {
      const rawPeriod = yourLimitRefreshMatch[1];
      const period = rawPeriod ? (PERIOD_MAP[rawPeriod.toLowerCase()] || rawPeriod) : '';
      const dur = translateDuration(yourLimitRefreshMatch[2]);
      const fully = /fully\s+refresh/i.test(normalizedKey) ? '完全' : '';
      const targetStr = period ? `您的${period}额度将在 ${dur}后${fully}刷新。` : `您的额度将在 ${dur}后${fully}刷新。`;
      return str.replace(trimmed, targetStr);
    }

    const indQuotaWithResetMatch = normalizedKey.match(
      /^Individual quota reached\.\s*Please upgrade your subscription to increase your limits\.\s*(?:Resets|Refreshes|Will refresh) in\s*(.+?)\.?$/i
    );
    if (indQuotaWithResetMatch) {
      const dur = translateDuration(indQuotaWithResetMatch[1]);
      return str.replace(trimmed, `已达个人额度上限。请升级您的订阅以提升限制。将于 ${dur} 后重置。`);
    }

    const indQuotaMatch = normalizedKey.match(
      /^Individual quota reached\.\s*(?:Resets|Refreshes|Will refresh) in\s*(.+?)\.?$/i
    );
    if (indQuotaMatch) {
      const dur = translateDuration(indQuotaMatch[1]);
      return str.replace(trimmed, `已达个人额度上限。将于 ${dur} 后重置。`);
    }

    const baselineRefreshUpgradeMatch = normalizedKey.match(
      /^Your plan's baseline quota will refresh on\s+([0-9/: -]+?)\.\s*You can upgrade to a\s+([^.]+?)\s+plan to receive higher rate limits\.?$/i
    );
    if (baselineRefreshUpgradeMatch) {
      const timeStr = baselineRefreshUpgradeMatch[1].trim();
      const planName = baselineRefreshUpgradeMatch[2].trim();
      return str.replace(trimmed, `您当前方案的基础额度将于 ${timeStr} 刷新。您可以升级至 ${planName} 方案以获取更高的速率限制。`);
    }

    const baselineRefreshOverageMatch = normalizedKey.match(
      /^Your plan's baseline quota will refresh on\s+([0-9/: -]+?)\.\s*To continue using this model now,\s*enable AI Credit overages\.?$/i
    );
    if (baselineRefreshOverageMatch) {
      const timeStr = baselineRefreshOverageMatch[1].trim();
      return str.replace(trimmed, `您当前方案的基础额度将于 ${timeStr} 刷新。如需立即继续使用此模型，请启用 AI 积分超额用量。`);
    }

    const baselineRefreshMatch = normalizedKey.match(
      /^Your plan's baseline quota will refresh on\s+([0-9/: -]+?)\.?$/i
    );
    if (baselineRefreshMatch) {
      return str.replace(trimmed, `您当前方案的基础额度将于 ${baselineRefreshMatch[1].trim()} 刷新。`);
    }

    const upgradePlanMatch = normalizedKey.match(
      /^You can upgrade to a\s+([^.]+?)\s+plan to receive higher rate limits\.?$/i
    );
    if (upgradePlanMatch) {
      return str.replace(trimmed, `您可以升级至 ${upgradePlanMatch[1].trim()} 方案以获取更高的速率限制。`);
    }

    const errorIdMatch = normalizedKey.match(/^Error ID:\s*([a-zA-Z0-9-]+)$/i);

    const sendWithKeyMatch = normalizedKey.match(
      /^(Send Message|Queue Message)\s+(Enter|Return|Ctrl\+Enter|Cmd\+Enter|⌘Enter|⇧Enter|Shift\+Enter|Alt\+Enter|↵)$/i
    );
    if (sendWithKeyMatch) {
      const actionText = sendWithKeyMatch[1].toLowerCase() === 'queue message' ? '排队发送消息' : '发送消息';
      return str.replace(trimmed, `${actionText} ${sendWithKeyMatch[2]}`);
    }
    if (errorIdMatch) {
      return str.replace(trimmed, `错误 ID: ${errorIdMatch[1]}`);
    }

    const limitWithResetsMatch = normalizedKey.match(
      /^(weekly|daily|monthly|hourly|5-hour|five-hour|five hour|\d+\s*[smhdw])\s+limit(?:,\s*(?:resets|refreshes|will refresh) in\s+(.+?))?\.?$/i
    );
    if (limitWithResetsMatch) {
      const rawPeriod = limitWithResetsMatch[1].trim();
      const period = PERIOD_MAP[rawPeriod.toLowerCase()] || translateDuration(rawPeriod);
      const rawDur = limitWithResetsMatch[2] ? limitWithResetsMatch[2].trim() : '';
      if (rawDur) {
        const dur = translateDuration(rawDur);
        if (dur && dur !== rawDur) {
          return str.replace(trimmed, `${period}限额，将于 ${dur}后重置`);
        }
      }
      return str.replace(trimmed, `${period}限额`);
    }

    const resetsInMatch = normalizedKey.match(/^(?:Resets|Refreshes|Will refresh) in (.+?)\.?$/i);
    if (resetsInMatch) {
      const rawDur = resetsInMatch[1].trim();
      const dur = translateDuration(rawDur);
      if (dur && dur !== rawDur) {
        return str.replace(trimmed, `将于 ${dur}后重置`);
      }
    }

    if (normalizedKey.includes(',') && !normalizedKey.startsWith('http') && !normalizedKey.includes('\n')) {
      const parts = normalizedKey.split(/\s*,\s*/);
      if (parts.length >= 2) {
        let allMatched = true;
        const translatedParts = [];
        for (const part of parts) {
          const t = translateActionSegment(part);
          if (t) {
            translatedParts.push(t);
          } else {
            allMatched = false;
            break;
          }
        }
        if (allMatched) {
          return str.replace(trimmed, translatedParts.join('、'));
        }
      }
    }

    const bucket = getRegexBucketForKey(normalizedKey);
    for (let i = 0; i < bucket.length; i++) {
      const [re, replacement] = REGEX_RULES[bucket[i]];
      if (re.test(normalizedKey)) {
        const res = normalizedKey.replace(re, replacement);
        if (res === normalizedKey) {
          setTranslateCache(trimmed, null);
          return null;
        }
        setTranslateCache(trimmed, res);
        return str.replace(trimmed, () => res);
      }
    }

    setTranslateCache(trimmed, null);
    return null;
  }

  function translateText(str) {
    if (recursionDepth >= 2) return null;
    recursionDepth++;
    try {
      const res = doTranslateText(str);
      return res ? formatPangu(res) : null;
    } finally {
      recursionDepth--;
    }
  }

  const SKIP_TAGS = new Set([
    'PRE', 'CODE', 'KBD', 'SAMP', 'SCRIPT', 'STYLE', 'TEXTAREA', 'SVG', 'MATH', 'NOSCRIPT', 'CANVAS'
  ]);

  const CONV_ROW_SELECTOR = '[data-testid="conversation-row-sidebar"], [data-testid*="conversation-row"]';
  const PROJECT_HEADER_SELECTOR =
    '[data-testid="project-header"], [data-testid*="project-header"], [data-testid="sidebar-project-header"]';
  const PROJECT_HEADER_META_RE = /^(\s*(?:(?:.+?\s*)?[·\u00b7]\s*)?)This computer(\s*)$/i;
  const FILE_TREE_SIDEBAR_SELECTOR = '[data-testid="tab-file-tree-sidebar"]';
  const FILE_TREE_ITEM_SELECTOR = '[role="treeitem"], [data-file-uri], [data-uri], [data-testid="file-title-name"]';
  const FILE_VIEWER_SELECTOR = '[aria-label="File Viewer"], [aria-label="文件查看器"]';
  const FILE_VIEWER_CONTENT_GUARD_SELECTOR = [
    FILE_TREE_SIDEBAR_SELECTOR,
    FILE_TREE_ITEM_SELECTOR,
    '[data-markdown-root]',
    '.monaco-editor',
    '.cm-editor',
    '.code-line',
    '[data-line-tokens]',
    'pre',
    'code',
    '[contenteditable=""]',
    '[contenteditable="true"]'
  ].join(', ');
  const FILE_VIEWER_TOOLBAR_OVERRIDES = { Raw: '源码' };

  const COMMENT_UI_SELECTOR = [
    '[data-testid="comment-box"]',
    '[data-testid="comment-card"]',
    '[data-testid="selection-comment-button"]',
    '[data-testid="selection-popup-quote-button"]',
    '[data-testid="selection-code-search-button"]',
    '[data-testid="html-selection-comment"]',
    '[data-testid="html-selection-add-to-chat"]',
    '[data-testid="selection-quote-button"]',
    '[data-testid="selection-btw-button"]',
    '[data-testid="pane-selection-add-to-chat"]',
    '.agy-selection-pill',
    '.selection-popup',
    '[data-testid="gutter-comment-button"]',
    '[data-testid="image-comment-hint"]'
  ].join(', ');

  const OWN_PLUGIN_UI_IDS = new Set([
    'agy-zh-cn-settings-nav-item',
    'agy-zh-cn-settings-nav-btn',
    'agy-zh-cn-settings-panel',
    'agy-zh-cn-settings-btn-dot',
    'agy-zh-cn-sidebar-btn',
    'agy-zh-cn-context-menu'
  ]);
  const TOAST_TIDS = new Set(['toast-notification', 'nux-card']);
  const TOOLBAR_TIDS = new Set(['user-message-actions', 'cascade-system-message-toolbar']);
  const COMMENT_UI_TIDS = new Set([
    'comment-box',
    'comment-card',
    'selection-comment-button',
    'selection-popup-quote-button',
    'selection-code-search-button',
    'html-selection-comment',
    'html-selection-add-to-chat',
    'selection-quote-button',
    'selection-btw-button',
    'pane-selection-add-to-chat',
    'gutter-comment-button',
    'image-comment-hint'
  ]);
  const MARKDOWN_PROTECTED_TIDS = new Set([
    'planner-response-text',
    'user-message-content',
    'user-message-bubble',
    'user-input-step'
  ]);
  const SKIP_CODE_TIDS = new Set(['terminal-container', 'terminal-view']);
  const SKIP_GENERAL_TIDS = new Set([
    'user-message-bubble',
    'user-message-media-scroll',
    'user-message-content',
    'planner-response-text',
    'comment-card-text',
    'entity-pill',
    'file-title-name',
    'subagent-tab-header-title',
    'hover-card-title',
    'webview-download-filename',
    'breadcrumb-segment',
    'workspace-title',
    'project-header',
    'sidebar-project-header'
  ]);
  const ACCOUNT_MANAGER_IDS = new Set([
    'agy-account-manager-btn',
    'agy-account-manager-popover',
    'agy-account-confirm-modal',
    'agy-account-switch-mask'
  ]);

  const SKIP_CODE_CLASS_RE = /(?:^|\s)(?:monaco-editor|cm-editor|cm-content|cm-line|code-block|code-line|line-content|code-snippet|prism-code|shiki|hljs|xterm|katex|terminal)(?=\s|$)|font-mono|language-|token/i;
  const SKIP_GENERAL_CLASS_RE = /(?:^|\s)(?:notranslate|no-translate|agy-external-plugin)(?=\s|$)|diffEditor|agy-account-|account-manager/;
  const ICON_CLASS_RE = /(?:^|\s)(?:material-symbols(?:-outlined|-rounded|-sharp)?|material-icons(?:-outlined|-rounded|-sharp)?|codicon)(?=\s|$)/;
  const COMMENT_UI_CLASS_RE = /(?:^|\s)(?:agy-selection-pill|selection-popup)(?=\s|$)/;
  const TOAST_CLASS_RE = /toast-viewport/;

  const M_SKIP_CODE = 1 << 0;
  const M_SKIP_GENERAL = 1 << 1;
  const M_EDITABLE = 1 << 2;
  const M_ICON = 1 << 3;
  const M_TOAST = 1 << 4;
  const M_TOOLBAR = 1 << 5;
  const M_COMMENT_UI = 1 << 6;
  const M_FILE_TREE_SIDEBAR = 1 << 7;
  const M_FILE_TREE_ITEM = 1 << 8;
  const M_MARKDOWN_ROOT = 1 << 9;
  const M_PROTECTED_MD = 1 << 10;
  const M_CONV_ROW = 1 << 11;
  const M_PROJECT_HEADER = 1 << 12;
  const M_FILE_VIEWER = 1 << 13;
  const M_USER_INPUT_STEP = 1 << 14;
  const M_COMMENT_CARD_TEXT = 1 << 15;
  const M_OWN_UI = 1 << 16;
  const M_EXTERNAL_PLUGIN = 1 << 17;
  const M_BUTTON = 1 << 18;
  const M_FONT_MONO = 1 << 19;
  const M_WHITE_SPACE_PRE = 1 << 20;
  const M_CODE_LINE = 1 << 21;

  function classifyClassString(cls) {
    let mask = 0;
    if (!cls) return 0;
    if (SKIP_CODE_CLASS_RE.test(cls)) {
      mask |= M_SKIP_CODE;
      if (cls.includes('font-mono') || cls.includes('FONT-MONO')) mask |= M_FONT_MONO;
      if (/(?:^|\s)code-line(?=\s|$)/.test(cls)) mask |= M_CODE_LINE;
    }
    if (SKIP_GENERAL_CLASS_RE.test(cls)) mask |= M_SKIP_GENERAL;
    if (ICON_CLASS_RE.test(cls)) mask |= M_ICON;
    if (COMMENT_UI_CLASS_RE.test(cls)) mask |= M_COMMENT_UI;
    if (TOAST_CLASS_RE.test(cls)) mask |= M_TOAST;
    return mask;
  }

  function classifySingleElement(el) {
    let mask = 0;
    const tag = el.tagName;
    if (tag === 'BUTTON') mask |= M_BUTTON;
    else if (tag === 'PRE' || tag === 'CODE' || tag === 'KBD' || tag === 'SAMP') mask |= M_SKIP_CODE;

    const attrs = el.attributes;
    const len = attrs ? attrs.length : 0;
    if (len === 0) return mask;

    // 绝大多数布局节点仅有单个 class 属性，走免属性遍历快路径
    if (len === 1 && attrs[0].name === 'class') {
      return mask | classifyClassString(attrs[0].value);
    }

    for (let i = 0; i < len; i++) {
      const a = attrs[i];
      const name = a.name;
      const val = a.value;
      switch (name) {
        case 'class':
          mask |= classifyClassString(val);
          break;
        case 'id':
          if (OWN_PLUGIN_UI_IDS.has(val)) {
            mask |= M_OWN_UI | M_SKIP_CODE;
          } else if (
            val === 'ag-pulse-status-bar' ||
            ACCOUNT_MANAGER_IDS.has(val) ||
            val.startsWith('agy-account-') ||
            val.includes('account-manager')
          ) {
            mask |= M_SKIP_GENERAL | M_EXTERNAL_PLUGIN;
          }
          break;
        case 'data-testid':
          if (val === 'tab-file-tree-sidebar') {
            mask |= M_FILE_TREE_SIDEBAR;
          } else if (val === 'file-title-name') {
            mask |= M_FILE_TREE_ITEM | M_SKIP_GENERAL;
          } else if (val === 'user-input-step') {
            mask |= M_USER_INPUT_STEP | M_PROTECTED_MD;
          } else if (val === 'comment-card-text') {
            mask |= M_COMMENT_CARD_TEXT | M_SKIP_GENERAL;
          } else {
            if (TOAST_TIDS.has(val) || val.includes('banner') || val.includes('announcement')) mask |= M_TOAST;
            if (TOOLBAR_TIDS.has(val)) mask |= M_TOOLBAR;
            if (COMMENT_UI_TIDS.has(val)) mask |= M_COMMENT_UI;
            if (MARKDOWN_PROTECTED_TIDS.has(val)) mask |= M_PROTECTED_MD;
            if (val === 'project-header' || val === 'sidebar-project-header' || val.includes('project-header')) {
              mask |= M_PROJECT_HEADER | M_SKIP_GENERAL;
            }
            if (val === 'conversation-row-sidebar' || val.includes('conversation-row')) mask |= M_CONV_ROW;
            if (SKIP_CODE_TIDS.has(val)) mask |= M_SKIP_CODE;
            if (SKIP_GENERAL_TIDS.has(val)) mask |= M_SKIP_GENERAL;
          }
          break;
        case 'role':
          if (val === 'button') mask |= M_BUTTON;
          else if (val === 'treeitem') mask |= M_FILE_TREE_ITEM;
          else if (val === 'status' || val === 'alert') mask |= M_TOAST;
          break;
        case 'contenteditable':
          if (val === '' || val === 'true' || val === 'plaintext-only') mask |= M_EDITABLE;
          break;
        case 'data-lexical-editor':
          if (val === 'true') mask |= M_EDITABLE;
          break;
        case 'data-icon':
          mask |= M_ICON;
          break;
        case 'data-markdown-root':
          mask |= M_MARKDOWN_ROOT;
          break;
        case 'data-notification-tag':
          mask |= M_TOAST;
          break;
        case 'data-language':
        case 'data-syntax':
        case 'data-code-block':
          mask |= M_SKIP_CODE;
          break;
        case 'data-file-uri':
        case 'data-uri':
          mask |= M_FILE_TREE_ITEM | M_SKIP_GENERAL;
          break;
        case 'data-quotable-inline':
          if (val === 'true') mask |= M_SKIP_GENERAL;
          break;
        case 'aria-label':
          if (val === 'File Viewer' || val === '文件查看器') {
            mask |= M_FILE_VIEWER | M_PROTECTED_MD | M_SKIP_GENERAL;
          }
          break;
        case 'translate':
          if (val === 'no') mask |= M_SKIP_GENERAL;
          break;
        case 'data-no-translate':
        case 'data-no-i18n':
          mask |= M_SKIP_GENERAL;
          break;
        case 'data-plugin':
        case 'data-plugin-id':
        case 'data-extension-id':
        case 'data-custom-plugin':
        case 'data-external-plugin':
        case 'data-ag-pulse-bar':
        case 'data-pulse-widget':
          mask |= M_SKIP_GENERAL | M_EXTERNAL_PLUGIN;
          break;
        case 'style':
          if (val.includes('pre') && el.style && (el.style.whiteSpace === 'pre' || el.style.whiteSpace === 'pre-wrap')) {
            mask |= M_WHITE_SPACE_PRE;
          }
          break;
        default:
          break;
      }
    }
    return mask;
  }

  function isIconElement(el) {
    if (!el || el.nodeType !== 1) return false;
    return Boolean(classifySingleElement(el) & M_ICON);
  }

  function isToastOrNotificationElement(el) {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      if (classifySingleElement(cur) & M_TOAST) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function isCommentUiElement(el) {
    if (!el || el.nodeType !== 1) return false;
    let cur = el;
    let foundCommentUi = false;
    while (cur && cur.nodeType === 1) {
      const m = classifySingleElement(cur);
      if (m & (M_EDITABLE | M_COMMENT_CARD_TEXT)) return false;
      if (m & M_COMMENT_UI) foundCommentUi = true;
      cur = cur.parentElement;
    }
    return foundCommentUi;
  }

  function isOwnPluginUiElement(el) {
    if (!el || el.nodeType !== 1) return false;
    return OWN_PLUGIN_UI_IDS.has(el.id);
  }

  function isActiveEditableBlocking(el, allowFormAttr) {
    if (allowFormAttr) return false;
    const active = getActiveEditableElement();
    return Boolean(active && (active === el || (typeof active.contains === 'function' && active.contains(el))));
  }

  function shouldSkipElement(el, options) {
    if (!el || el.nodeType !== 1) return true;
    const allowFormAttr = Boolean(
      options && (options.allowInputAttr || options.allowTextareaAttr) && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT')
    );
    if (SKIP_TAGS.has(el.tagName) && !(allowFormAttr && el.tagName === 'TEXTAREA')) return true;

    const selfMask = classifySingleElement(el);
    if (selfMask & (M_OWN_UI | M_EDITABLE)) return true;
    if (isActiveEditableBlocking(el, allowFormAttr)) return true;

    const selfIcon = Boolean(selfMask & M_ICON);
    const selfWhiteSpacePre = Boolean(selfMask & M_WHITE_SPACE_PRE);
    const selfHasWhitespacePreWrap = el.classList ? el.classList.contains('whitespace-pre-wrap') : false;

    let inToast = false;
    let inToolbar = false;
    let inCommentUi = false;
    let commentExclusion = false;
    let codeSeenDepth = -1;
    let codeInsideCommentUi = false;
    let inFileTreeSidebar = false;
    let inFileTreeItem = false;
    let inButton = false;
    let inProjectHeader = false;
    let inMarkdownRoot = false;
    let inProtectedMd = false;
    let inSkipCode = false;
    let inSkipGeneral = false;
    let inFontMono = false;
    let inUserInputStep = false;
    let depth = 0;

    let cur = el;
    while (cur) {
      if (cur.nodeType === 1) {
        const m = cur === el ? selfMask : classifySingleElement(cur);
        if (m & M_EDITABLE) return true;
        if (m & M_TOAST) inToast = true;
        if (m & M_TOOLBAR) inToolbar = true;
        if (m & M_COMMENT_CARD_TEXT) commentExclusion = true;
        if (m & M_SKIP_CODE) {
          inSkipCode = true;
          if (codeSeenDepth === -1) codeSeenDepth = depth;
        }
        if (m & M_FONT_MONO) inFontMono = true;
        if (m & M_COMMENT_UI) {
          inCommentUi = true;
          if (codeSeenDepth !== -1) codeInsideCommentUi = true;
        }
        if (m & M_FILE_TREE_ITEM) inFileTreeItem = true;
        if (m & M_BUTTON) inButton = true;
        if (m & M_FILE_TREE_SIDEBAR) inFileTreeSidebar = true;
        if (m & M_PROJECT_HEADER) inProjectHeader = true;
        if (m & M_MARKDOWN_ROOT) inMarkdownRoot = true;
        if (m & M_PROTECTED_MD) inProtectedMd = true;
        if (m & M_SKIP_GENERAL) inSkipGeneral = true;
        if (m & M_USER_INPUT_STEP) inUserInputStep = true;
        depth++;
        cur = cur.parentElement;
        if (!cur) {
          const root = typeof el.getRootNode === 'function' ? el.getRootNode() : null;
          if (root && root.host && root.host !== el) {
            return shouldSkipElement(root.host, options) ? true : false;
          }
          break;
        }
        if (cur === document.body || cur === document.documentElement) {
          break;
        }
      } else {
        break;
      }
    }

    if (inToast) {
      return inSkipCode || selfIcon;
    }
    if (inToolbar) {
      return selfIcon;
    }
    if (inCommentUi && !commentExclusion) {
      return codeInsideCommentUi || selfIcon;
    }
    if (inFileTreeSidebar && !inFileTreeItem && inButton) {
      return selfIcon;
    }
    if (inProjectHeader) return true;
    if (inMarkdownRoot && (inSkipCode || inProtectedMd)) return true;
    if (selfHasWhitespacePreWrap && inUserInputStep) return true;
    if (!(options && options.skipClosestChecked) && (inSkipCode || inSkipGeneral)) return true;
    if (selfMask & M_SKIP_CODE) return true;
    if (selfWhiteSpacePre && inFontMono) return true;
    if (selfIcon) return true;
    return false;
  }

  const F_TOAST = 1 << 0;
  const F_TOOLBAR = 1 << 1;
  const F_COMMENT_UI = 1 << 2;
  const F_MARKDOWN_ROOT = 1 << 3;
  const F_PROTECTED_MD = 1 << 4;
  const F_CONV_ROW = 1 << 5;
  const F_FILE_TREE_SIDEBAR = 1 << 6;
  const F_FILE_TREE_ITEM = 1 << 7;
  const F_IN_BUTTON = 1 << 8;
  const F_USER_INPUT_STEP = 1 << 9;
  const F_EDITABLE = 1 << 10;

  function resolveAncestryFlags(startEl) {
    let flags = 0;
    let cur = startEl;
    while (cur && cur.nodeType === 1) {
      const m = classifySingleElement(cur);
      if (m & M_TOAST) flags |= F_TOAST;
      if (m & M_TOOLBAR) flags |= F_TOOLBAR;
      if (m & M_COMMENT_UI) flags |= F_COMMENT_UI;
      if (m & M_MARKDOWN_ROOT) flags |= F_MARKDOWN_ROOT;
      if (m & M_PROTECTED_MD) flags |= F_PROTECTED_MD;
      if (m & M_CONV_ROW) flags |= F_CONV_ROW;
      if (m & M_FILE_TREE_SIDEBAR) flags |= F_FILE_TREE_SIDEBAR;
      if (m & M_FILE_TREE_ITEM) flags |= F_FILE_TREE_ITEM;
      if (m & M_BUTTON) flags |= F_IN_BUTTON;
      if (m & M_USER_INPUT_STEP) flags |= F_USER_INPUT_STEP;
      if (m & M_EDITABLE) flags |= F_EDITABLE;
      cur = cur.parentElement;
    }
    return flags;
  }

  const ATTR_LIST = ['placeholder', 'title', 'aria-label'];

  function tryTranslateCompoundTextNodes(parent) {
    if (!parent || parent.children.length > 0) return false;
    const childNodes = Array.from(parent.childNodes);
    if (childNodes.length <= 1) return false;
    if (!childNodes.every((n) => n.nodeType === 3)) return false;

    const origParts = childNodes.map((n) => {
      const rec = state.nodeMap.get(n);
      if (rec && rec.translated !== null && n.nodeValue === rec.translated) {
        return rec.orig;
      }
      return n.nodeValue;
    });
    const combinedOrig = origParts.join('');
    const combinedTranslated = combinedOrig.trim() ? translateText(combinedOrig) : null;

    if (combinedTranslated) {
      childNodes.forEach((n, idx) => {
        let rec = state.nodeMap.get(n);
        if (!rec) {
          rec = { orig: origParts[idx], translated: null, compound: true };
          state.nodeMap.set(n, rec);
        } else {
          rec.orig = origParts[idx];
          rec.compound = true;
        }
        const targetVal = idx === 0 ? combinedTranslated : '';
        rec.translated = targetVal;
        state.translatedNodes.add(n);
        if (n.nodeValue !== targetVal) {
          n.nodeValue = targetVal;
        }
      });
      return true;
    }

    childNodes.forEach((n, idx) => {
      const rec = state.nodeMap.get(n);
      if (rec && rec.compound) {
        rec.orig = origParts[idx];
        rec.translated = null;
        rec.compound = false;
        state.translatedNodes.delete(n);
        if (n.nodeValue !== origParts[idx]) {
          n.nodeValue = origParts[idx];
        }
      }
    });
    return false;
  }
  function isModelMenuBadgeContext(el) {
    if (!el || typeof el.closest !== 'function') return false;
    const menu = el.closest('[role="menu"]');
    if (!menu) return false;
    const directLabel = menu.getAttribute('aria-label') || '';
    if (/select model|选择模型/i.test(directLabel)) return true;
    const labelledBy = menu.getAttribute('aria-labelledby');
    if (labelledBy && typeof document !== 'undefined') {
      const labelEl = document.getElementById(labelledBy);
      const refText = labelEl ? ((labelEl.getAttribute('aria-label') || '') + ' ' + (labelEl.textContent || '')) : '';
      if (/select model|选择模型/i.test(refText)) return true;
    }
    return false;
  }

  function processTextNode(node, ctx) {
    const parent = node.parentElement;
    if (!parent) return;
    if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) return;

    if (!ctx || !ctx.skipChecked) {
      if (shouldSkipElement(parent)) {
        if (
          currentLang === 'zh-CN' &&
          parent.closest &&
          parent.closest(PROJECT_HEADER_SELECTOR) &&
          translateProjectHeaderTextNode(node)
        ) {
          return;
        }
        if (
          currentLang === 'zh-CN' &&
          parent.closest &&
          parent.closest('button, [role="button"], [role="tab"]') &&
          parent.closest(FILE_VIEWER_SELECTOR)
        ) {
          translateFileViewerToolbar(parent);
          return;
        }
        const record = state.nodeMap.get(node);
        if (record && record.orig && node.nodeValue !== record.orig) {
          node.nodeValue = record.orig;
          record.translated = null;
          state.translatedNodes.delete(node);
        }
        return;
      }
    }

    const currentVal = node.nodeValue;
    const existingRecord = state.nodeMap.get(node);
    const isCompoundClearedByApp = Boolean(
      existingRecord && existingRecord.compound && currentVal !== existingRecord.translated
    );
    if ((!currentVal || !currentVal.trim()) && !isCompoundClearedByApp) return;

    if (currentLang === 'zh-CN') {
      const inMarkdownRoot = ctx
        ? Boolean(ctx.inMarkdownRoot && !ctx.inCommentUi && !ctx.inToast)
        : Boolean(
            parent.closest &&
            parent.closest('[data-markdown-root]') &&
            !isCommentUiElement(parent) &&
            !isToastOrNotificationElement(parent)
          );
      if (!ctx && !inMarkdownRoot && tryTranslateCompoundTextNodes(parent)) {
        return;
      }
      if (!currentVal || !currentVal.trim()) return;
      let record = state.nodeMap.get(node);
      if (record) {
        if (currentVal === record.translated) {
          return;
        }
        record.orig = currentVal;
      } else {
        record = { orig: currentVal, translated: null };
        state.nodeMap.set(node, record);
      }

      let translated;
      if (inMarkdownRoot) {
        const trimmedMd = record.orig.trim();
        const isSplitFragment = parent.childNodes.length > 1;
        const isBareWordOutsideControl =
          /^[a-zA-Z]+$/.test(trimmedMd) &&
          !(parent.closest && parent.closest('button, [role="button"], th, td, label, summary, [role="tab"], [role="menuitem"], [data-testid*="badge"], .rounded-full'));
        if (!isSplitFragment && !isBareWordOutsideControl) {
          const exactMd = lookupExactMap(trimmedMd) || lookupExactMap(trimmedMd.replace(/\s+/g, ' '));
          if (exactMd) {
            const leadingMd = record.orig.match(/^\s*/)[0];
            const trailingMd = record.orig.match(/\s*$/)[0];
            translated = leadingMd + formatPangu(exactMd) + trailingMd;
          }
        }
      } else {
        translated = translateText(record.orig);
      }
      if (!translated && record.orig.trim() === 'and' && parent) {
        const text = parent.textContent || '';
        if (/服务条款|隐私权政策|Terms of Service|Privacy Policy/i.test(text)) {
          translated = record.orig.replace(/and/i, '和');
        }
      }
      if (!translated && record.orig.trim() === 's' && parent) {
        const hasSlot = Boolean(parent.querySelector && parent.querySelector('[data-slot]'));
        if (hasSlot) {
          const text = parent.textContent || '';
          if (/思考中|已思考|已耗时|已运行/i.test(text)) {
            translated = ' 秒';
          }
        }
      }
      if (record.orig.trim() === 'New' || record.orig.trim() === 'new') {
        const isBadge = Boolean(parent.closest && parent.closest('[data-testid*="badge"], .rounded-full'));
        if (isBadge || isModelMenuBadgeContext(parent)) {
          translated = '新';
        } else {
          const actionBtn = Boolean(
            parent.closest && parent.closest('[data-testid="sidecar-new-button"], button[aria-label*="Add"], button[aria-label*="Create"], button[aria-label*="New"]')
          );
          if (actionBtn) {
            translated = '新建';
          }
        }
      }
      const inConvRow = ctx
        ? Boolean(ctx.inConvRow)
        : Boolean(parent && parent.closest && parent.closest(CONV_ROW_SELECTOR));
      if (!translated && inConvRow) {
        const relTrimmed = record.orig.trim();
        const relMatch = relTrimmed.match(/^(\d+)\s*(mo|w|d|h|m|y)$/i);
        if (relMatch) {
          const unitMap = { mo: '个月前', w: '周前', d: '天前', h: '小时前', m: '分钟前', y: '年前' };
          const unitZh = unitMap[relMatch[2].toLowerCase()];
          if (unitZh) {
            const relRes = formatPangu(`${relMatch[1]} ${unitZh}`);
            translated = record.orig.replace(relTrimmed, () => relRes);
          }
        }
      }
      if (translated) {
        if (node.nodeValue !== translated) {
          record.translated = translated;
          state.translatedNodes.add(node);
          node.nodeValue = translated;

          if (
            /^[。，、；！？）》]/.test(translated) &&
            node.previousSibling &&
            node.previousSibling.nodeType === 3 &&
            !node.previousSibling.nodeValue.trim()
          ) {
            const prev = node.previousSibling;
            let prevRecord = state.nodeMap.get(prev);
            if (!prevRecord) {
              prevRecord = { orig: prev.nodeValue, translated: '' };
              state.nodeMap.set(prev, prevRecord);
            }
            prev.nodeValue = '';
            state.translatedNodes.add(prev);
          }
        }
      } else {
        if (record.orig && node.nodeValue !== record.orig) {
          node.nodeValue = record.orig;
          record.translated = null;
          state.translatedNodes.delete(node);
        }
        if (inConvRow && typeof maybeTranslateTitleAsync === 'function') {
          maybeTranslateTitleAsync(record.orig, node, true);
        }
      }
    } else {
      const record = state.nodeMap.get(node);
      if (record && record.orig && node.nodeValue !== record.orig) {
        node.nodeValue = record.orig;
      }
    }
  }

  function processAttributes(el, options) {
    if (!el || el.nodeType !== 1 || isOwnPluginUiElement(el)) return;
    if (!el.hasAttribute('placeholder') && !el.hasAttribute('title') && !el.hasAttribute('aria-label')) return;
    if (!(options && options.skipChecked) && shouldSkipElement(el, { allowInputAttr: true })) return;
    for (let i = 0; i < ATTR_LIST.length; i++) {
      const attr = ATTR_LIST[i];
      const val = el.getAttribute(attr);
      if (!val) continue;
      if (attr === 'aria-label' && val === 'Cancel') continue;

      let elRecord = state.attrMap.get(el);
      if (!elRecord) {
        elRecord = {};
        state.attrMap.set(el, elRecord);
      }

      if (currentLang === 'zh-CN') {
        let attrInfo = elRecord[attr];
        if (attrInfo) {
          if (val === attrInfo.translated) {
            continue;
          }
          attrInfo.orig = val;
        } else {
          attrInfo = { orig: val, translated: null };
          elRecord[attr] = attrInfo;
        }

        const translated = translateText(attrInfo.orig);
        if (translated && translated !== val) {
          attrInfo.translated = translated;
          state.translatedAttrElements.add(el);
          el.setAttribute(attr, translated);
        } else {
          attrInfo.translated = val;
        }
      } else {
        const attrInfo = elRecord[attr];
        if (attrInfo && attrInfo.orig && el.getAttribute(attr) !== attrInfo.orig) {
          el.setAttribute(attr, attrInfo.orig);
        }
      }
    }
  }

  function translateCommentUiRoots(root) {
    if (currentLang !== 'zh-CN' || !root || typeof root.querySelectorAll !== 'function') return;
    if (root.nodeType === 1 && root.childElementCount === 0) return;
    if (root.nodeType === 1 && typeof root.closest === 'function' && root.closest(COMMENT_UI_SELECTOR)) return;
    const targets = root.querySelectorAll(COMMENT_UI_SELECTOR);
    for (let i = 0; i < targets.length; i++) {
      const el = targets[i];
      if (el.parentElement && el.parentElement.closest(COMMENT_UI_SELECTOR)) continue;
      walkAndTranslate(el);
    }
  }

  function getActiveEditableElement() {
    const rawActive = typeof document !== 'undefined' ? document.activeElement : null;
    if (!rawActive) return null;
    if (
      rawActive.tagName === 'INPUT' ||
      rawActive.tagName === 'TEXTAREA' ||
      Boolean(classifySingleElement(rawActive) & M_EDITABLE) ||
      rawActive.isContentEditable
    ) {
      return rawActive;
    }
    return null;
  }

  let evalNextFlags = 0;
  let evalSkipOwnText = false;

  // 同步与异步增量遍历共用的单节点准入与状态继承判定
  function evaluateElementInWalk(el, flags, activeEditable) {
    const tag = el.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT') {
      processAttributes(el);
      return false;
    }
    if (SKIP_TAGS.has(tag)) return false;
    if (el === activeEditable) return false;

    const m = classifySingleElement(el);
    if (m & (M_OWN_UI | M_EDITABLE)) return false;
    if (flags & F_EDITABLE) return false;
    if (m & M_COMMENT_CARD_TEXT) return false;
    if ((flags & F_USER_INPUT_STEP) && el.classList && el.classList.contains('whitespace-pre-wrap')) {
      return false;
    }

    let nextFlags = flags;
    if (m & M_TOAST) nextFlags |= F_TOAST;
    if (m & M_TOOLBAR) nextFlags |= F_TOOLBAR;
    if (m & M_COMMENT_UI) nextFlags |= F_COMMENT_UI;
    if (m & M_MARKDOWN_ROOT) nextFlags |= F_MARKDOWN_ROOT;
    if (m & M_PROTECTED_MD) nextFlags |= F_PROTECTED_MD;
    if (m & M_CONV_ROW) nextFlags |= F_CONV_ROW;
    if (m & M_FILE_TREE_SIDEBAR) nextFlags |= F_FILE_TREE_SIDEBAR;
    if (m & M_FILE_TREE_ITEM) nextFlags |= F_FILE_TREE_ITEM;
    if (m & M_BUTTON) nextFlags |= F_IN_BUTTON;
    if (m & M_USER_INPUT_STEP) nextFlags |= F_USER_INPUT_STEP;

    const inSpecialContext = Boolean(nextFlags & (F_TOAST | F_TOOLBAR | F_COMMENT_UI));
    if (inSpecialContext) {
      if (m & M_SKIP_CODE) return false;
    } else if ((nextFlags & F_FILE_TREE_SIDEBAR) && !(nextFlags & F_FILE_TREE_ITEM) && (nextFlags & F_IN_BUTTON)) {
      // 文件树侧边栏非条目区按钮允许翻译
    } else {
      if (m & M_FILE_VIEWER) {
        translateFileTreeSidebarHeaders(el);
        translateFileViewerToolbar(el);
        translateCommentUiRoots(el);
        return false;
      }
      if (
        (m & (M_PROJECT_HEADER | M_SKIP_GENERAL | M_SKIP_CODE)) ||
        ((nextFlags & F_MARKDOWN_ROOT) && (nextFlags & F_PROTECTED_MD))
      ) {
        if (m & M_PROJECT_HEADER) {
          translateProjectHeaderMeta(el);
        }
        if (el.childElementCount > 0 && !(m & (M_CODE_LINE | M_EXTERNAL_PLUGIN | M_OWN_UI))) {
          translateCommentUiRoots(el);
          translateFileTreeSidebarHeaders(el);
          if (!(m & M_PROJECT_HEADER)) {
            translateProjectHeaderMeta(el);
          }
        }
        return false;
      }
    }

    if (m & M_ICON) {
      if (el.firstElementChild) {
        evalNextFlags = nextFlags;
        evalSkipOwnText = true;
        return true;
      }
      return false;
    }

    processAttributes(el, { skipChecked: true });
    evalNextFlags = nextFlags;
    evalSkipOwnText = false;
    return Boolean(el.firstChild);
  }

  function walkAndTranslate(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      processTextNode(root);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;

    const activeEditable = getActiveEditableElement();
    let initFlags = 0;

    if (root.nodeType === 1) {
      if (root.tagName === 'TEXTAREA' || root.tagName === 'INPUT') {
        processAttributes(root);
        return;
      }
      if (shouldSkipElement(root)) {
        if (!isOwnPluginUiElement(root)) {
          translateProjectHeaderMeta(root);
          if (root.childElementCount > 0) {
            translateCommentUiRoots(root);
            translateFileTreeSidebarHeaders(root);
          }
        }
        return;
      }
      if (activeEditable && (root === activeEditable || (typeof activeEditable.contains === 'function' && activeEditable.contains(root)))) {
        return;
      }
      processAttributes(root, { skipChecked: true });
      initFlags = resolveAncestryFlags(root);
    } else if (root.host && shouldSkipElement(root.host)) {
      return;
    }

    const syncTextCtx = { skipChecked: true, inMarkdownRoot: false, inConvRow: false, inCommentUi: false, inToast: false };

    const visitChildren = (parent, flags, skipOwnText) => {
      if (!skipOwnText && currentLang === 'zh-CN' && parent.nodeType === 1 && !((flags & F_MARKDOWN_ROOT) && !(flags & (F_COMMENT_UI | F_TOAST)))) {
        if (parent.childElementCount === 0 && parent.childNodes.length > 1 && tryTranslateCompoundTextNodes(parent)) {
          return;
        }
      }
      const inMd = Boolean(flags & F_MARKDOWN_ROOT);
      const inConv = Boolean(flags & F_CONV_ROW);
      const inComment = Boolean(flags & F_COMMENT_UI);
      const inToast = Boolean(flags & F_TOAST);
      for (let child = parent.firstChild; child; child = child.nextSibling) {
        if (child.nodeType === 3) {
          if (!skipOwnText) {
            syncTextCtx.inMarkdownRoot = inMd;
            syncTextCtx.inConvRow = inConv;
            syncTextCtx.inCommentUi = inComment;
            syncTextCtx.inToast = inToast;
            processTextNode(child, syncTextCtx);
          }
        } else if (child.nodeType === 1) {
          if (evaluateElementInWalk(child, flags, activeEditable)) {
            const childFlags = evalNextFlags;
            const childSkipText = evalSkipOwnText;
            visitChildren(child, childFlags, childSkipText);
          }
        }
      }
    };

    visitChildren(root, initFlags, false);
    if (root === document.body || root === document.documentElement) {
      translateFileTreeSidebarHeaders(root);
      sanitizeBrandAndWorkspaceHeaders();
    }
  }

  function translateControlButtons(buttons, overrides) {
    for (let b = 0; b < buttons.length; b++) {
      const btn = buttons[b];
      processAttributes(btn, { skipChecked: true });
      const walker = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT);
      let textNode = walker.nextNode();
      while (textNode) {
        const val = textNode.nodeValue;
        const trimmed = val && val.trim();
        if (trimmed && !isIconElement(textNode.parentElement)) {
          const exact = (overrides && overrides[trimmed]) || EXACT_MAP[trimmed];
          if (exact) {
            let rec = state.nodeMap.get(textNode);
            if (!rec) {
              rec = { orig: val, translated: null };
              state.nodeMap.set(textNode, rec);
            }
            if (val !== rec.translated) {
              rec.orig = val;
            }
            const leading = val.match(/^\s*/)[0];
            const trailing = val.match(/\s*$/)[0];
            const nextVal = leading + formatPangu(exact) + trailing;
            rec.translated = nextVal;
            state.translatedNodes.add(textNode);
            if (textNode.nodeValue !== nextVal) {
              textNode.nodeValue = nextVal;
            }
          }
        }
        textNode = walker.nextNode();
      }
    }
  }

  function translateFileViewerToolbar(root) {
    if (currentLang !== 'zh-CN' || typeof document === 'undefined') return;
    const scope = root || document;
    if (!scope || (scope.nodeType !== 1 && scope.nodeType !== 9 && scope.nodeType !== 11)) return;

    let targets;
    if (scope.nodeType === 1) {
      if (typeof scope.closest === 'function' && scope.closest(FILE_VIEWER_SELECTOR)) {
        if (scope.closest(FILE_VIEWER_CONTENT_GUARD_SELECTOR)) return;
        targets = [scope];
      } else if (
        scope.childElementCount > 0 &&
        !(typeof scope.matches === 'function' && scope.matches('.code-line, [data-line-tokens], [data-file-uri], [data-uri]'))
      ) {
        targets = scope.querySelectorAll(FILE_VIEWER_SELECTOR);
      } else {
        return;
      }
    } else if (typeof scope.querySelectorAll === 'function') {
      targets = scope.querySelectorAll(FILE_VIEWER_SELECTOR);
    } else {
      return;
    }

    if (!targets || targets.length === 0) return;

    const btnSelector = 'button, [role="button"], [role="tab"]';
    const buttons = [];
    const seen = new Set();
    const pushBtn = (btn) => {
      if (!btn || btn.nodeType !== 1 || seen.has(btn)) return;
      if (isOwnPluginUiElement(btn)) return;
      if (btn.closest && btn.closest(FILE_VIEWER_CONTENT_GUARD_SELECTOR)) return;
      seen.add(btn);
      buttons.push(btn);
    };

    for (let i = 0; i < targets.length; i++) {
      const container = targets[i];
      if (!container || container.nodeType !== 1) continue;
      const hostBtn = typeof container.closest === 'function' ? container.closest(btnSelector) : null;
      if (hostBtn) pushBtn(hostBtn);
      if (typeof container.querySelectorAll === 'function') {
        const innerButtons = container.querySelectorAll(btnSelector);
        for (let k = 0; k < innerButtons.length; k++) {
          pushBtn(innerButtons[k]);
        }
      }
    }

    if (buttons.length > 0) {
      translateControlButtons(buttons, FILE_VIEWER_TOOLBAR_OVERRIDES);
    }
  }

  function translateFileTreeSidebarHeaders(root) {
    if (currentLang !== 'zh-CN' || typeof document === 'undefined') return;
    const scope = root || document;
    if (!scope || (scope.nodeType !== 1 && scope.nodeType !== 9 && scope.nodeType !== 11)) return;

    let targets;
    if (scope.nodeType === 1) {
      if (typeof scope.matches === 'function' && scope.matches(FILE_TREE_SIDEBAR_SELECTOR)) {
        targets = [scope];
      } else if (typeof scope.closest === 'function' && scope.closest(FILE_TREE_SIDEBAR_SELECTOR)) {
        if (scope.closest(FILE_TREE_ITEM_SELECTOR)) return;
        targets = [scope];
      } else if (
        scope.childElementCount > 0 &&
        !(typeof scope.matches === 'function' && scope.matches('.code-line, [data-line-tokens], [data-file-uri], [data-uri]')) &&
        !(typeof scope.closest === 'function' && scope.closest('.file-viewer-root'))
      ) {
        targets = scope.querySelectorAll(FILE_TREE_SIDEBAR_SELECTOR);
      } else {
        return;
      }
    } else if (typeof scope.querySelectorAll === 'function') {
      targets = scope.querySelectorAll(FILE_TREE_SIDEBAR_SELECTOR);
    } else {
      return;
    }

    if (!targets || targets.length === 0) return;

    for (let i = 0; i < targets.length; i++) {
      const container = targets[i];
      if (!container || container.nodeType !== 1) continue;
      const buttons = [];
      if (typeof container.matches === 'function' && container.matches('button, [role="button"]')) {
        buttons.push(container);
      }
      if (typeof container.querySelectorAll === 'function') {
        const innerButtons = container.querySelectorAll('button, [role="button"]');
        for (let k = 0; k < innerButtons.length; k++) {
          buttons.push(innerButtons[k]);
        }
      }

      const filteredButtons = [];
      for (let b = 0; b < buttons.length; b++) {
        const btn = buttons[b];
        if (btn.closest && btn.closest(FILE_TREE_ITEM_SELECTOR)) continue;
        filteredButtons.push(btn);
      }
      translateControlButtons(filteredButtons);
    }
  }

  function translateProjectHeaderTextNode(textNode) {
    if (!textNode || textNode.nodeType !== 3 || isIconElement(textNode.parentElement)) return false;
    const val = textNode.nodeValue;
    if (!val) return false;
    const existing = state.nodeMap.get(textNode);
    if (existing && existing.translated === val && PROJECT_HEADER_META_RE.test(existing.orig)) {
      return true;
    }
    const m = val.match(PROJECT_HEADER_META_RE);
    if (!m) return false;
    const nextVal = `${m[1]}本机${m[2]}`;
    let rec = existing;
    if (!rec) {
      rec = { orig: val, translated: null };
      state.nodeMap.set(textNode, rec);
    } else if (val !== rec.translated) {
      rec.orig = val;
    }
    rec.translated = nextVal;
    state.translatedNodes.add(textNode);
    if (textNode.nodeValue !== nextVal) {
      textNode.nodeValue = nextVal;
    }
    return true;
  }

  function translateProjectHeaderMeta(root) {
    if (currentLang !== 'zh-CN' || typeof document === 'undefined' || !root) return;
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;

    let targets;
    if (root.nodeType === 1) {
      if (
        (typeof root.matches === 'function' && root.matches(PROJECT_HEADER_SELECTOR)) ||
        (typeof root.closest === 'function' && root.closest(PROJECT_HEADER_SELECTOR))
      ) {
        targets = [root];
      } else if (root.childElementCount > 0 && typeof root.querySelectorAll === 'function') {
        targets = root.querySelectorAll(PROJECT_HEADER_SELECTOR);
      }
    } else if (typeof root.querySelectorAll === 'function') {
      targets = root.querySelectorAll(PROJECT_HEADER_SELECTOR);
    }

    if (!targets || targets.length === 0) return;
    for (let i = 0; i < targets.length; i++) {
      const walker = document.createTreeWalker(targets[i], NodeFilter.SHOW_TEXT);
      let textNode = walker.nextNode();
      while (textNode) {
        translateProjectHeaderTextNode(textNode);
        textNode = walker.nextNode();
      }
    }
  }

  function sanitizeBrandAndWorkspaceHeaders() {
    const REVERT_MAP = {
      '反重力-Zh-CN': 'antigravity-zh-cn',
      '反重力-zh-cn': 'antigravity-zh-cn',
      '反重力': 'antigravity'
    };
    try {
      const headers = document.querySelectorAll(PROJECT_HEADER_SELECTOR);
      headers.forEach((h) => {
        for (const [zh, en] of Object.entries(REVERT_MAP)) {
          if (h.textContent && h.textContent.includes(zh)) {
            const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
            let n = walker.nextNode();
            while (n) {
              if (n.nodeValue && n.nodeValue.includes(zh)) {
                n.nodeValue = n.nodeValue.replace(zh, en);
                const rec = state.nodeMap.get(n);
                if (rec) {
                  rec.orig = en;
                  rec.translated = null;
                }
              }
              n = walker.nextNode();
            }
          }
        }
      });

      const titleMenuItems = document.querySelectorAll(
        '[data-testid="title-menu-bar-item"], .title-menu-bar-item, [data-testid*="menu-bar-item"]'
      );
      titleMenuItems.forEach((item) => {
        if (item.textContent && item.textContent.includes('反重力')) {
          const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
          let n = walker.nextNode();
          while (n) {
            if (n.nodeValue && n.nodeValue.includes('反重力')) {
              n.nodeValue = n.nodeValue.replace(/反重力/g, 'Antigravity');
              const rec = state.nodeMap.get(n);
              if (rec) {
                rec.orig = 'Antigravity';
                rec.translated = 'Antigravity';
              }
            }
            n = walker.nextNode();
          }
        }
      });
    } catch (_) {}
  }

  function fastRestoreCachedChinese() {
    state.translatedNodes.forEach((node) => {
      if (!node || !node.isConnected) {
        state.translatedNodes.delete(node);
        return;
      }
      const record = state.nodeMap.get(node);
      if (record && typeof record.translated === 'string' && node.nodeValue === record.orig) {
        node.nodeValue = record.translated;
      }
    });
    state.translatedAttrElements.forEach((el) => {
      if (!el || !el.isConnected) {
        state.translatedAttrElements.delete(el);
        return;
      }
      const elRecord = state.attrMap.get(el);
      if (elRecord) {
        for (let i = 0; i < ATTR_LIST.length; i++) {
          const attr = ATTR_LIST[i];
          const info = elRecord[attr];
          if (info && typeof info.translated === 'string' && el.getAttribute(attr) === info.orig) {
            el.setAttribute(attr, info.translated);
          }
        }
      }
    });
  }

  function scheduleChunkedBodyWalk() {
    if (typeof document === 'undefined' || !document.body) return;
    pendingPostWalkSanitize = true;
    scheduleWalk(document.body);
  }

  function restoreAllToEnglish() {
    state.translatedNodes.forEach((node) => {
      if (!node || !node.isConnected) {
        state.translatedNodes.delete(node);
        return;
      }
      const record = state.nodeMap.get(node);
      if (record && typeof record.orig === 'string' && node.nodeValue !== record.orig) {
        node.nodeValue = record.orig;
      }
    });
    state.translatedAttrElements.forEach((el) => {
      if (!el || !el.isConnected) {
        state.translatedAttrElements.delete(el);
        return;
      }
      const elRecord = state.attrMap.get(el);
      if (elRecord) {
        for (const attr of ATTR_LIST) {
          if (elRecord[attr] && typeof elRecord[attr].orig === 'string' && el.getAttribute(attr) !== elRecord[attr].orig) {
            el.setAttribute(attr, elRecord[attr].orig);
          }
        }
      }
    });
  }

  let pendingNodes = new Set();
  let pendingAttrElements = new Set();
  const walkStackNodes = [];
  const walkStackFlags = [];
  const walkTextCtx = { skipChecked: true, inMarkdownRoot: false, inConvRow: false, inCommentUi: false, inToast: false };
  let rafScheduled = false;
  let rafId = null;
  let flushTimerId = null;
  let pendingPostWalkSanitize = false;

  function clearPendingQueues() {
    pendingNodes.clear();
    pendingAttrElements.clear();
    walkStackNodes.length = 0;
    walkStackFlags.length = 0;
    pendingPostWalkSanitize = false;
  }

  function cancelScheduledFlush() {
    if (rafId !== null && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(rafId);
    }
    rafId = null;
    if (flushTimerId !== null) {
      clearTimeout(flushTimerId);
      flushTimerId = null;
    }
    rafScheduled = false;
  }
  state.cancelFlush = () => {
    cancelScheduledFlush();
    clearPendingQueues();
  };

  function pruneAncestorNodes(nodes) {
    if (nodes.length <= 1) return nodes;
    const nodeSet = new Set(nodes);
    const pruned = [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!n || !n.isConnected) continue;
      let cur = n.parentNode;
      let covered = false;
      while (cur) {
        if (nodeSet.has(cur)) {
          covered = true;
          break;
        }
        cur = cur.parentNode;
      }
      if (!covered) pruned.push(n);
    }
    return pruned;
  }

  function pushChildNodesToWalkStack(parent, childFlags, skipOwnText) {
    if (
      !skipOwnText &&
      parent.nodeType === 1 &&
      parent.childElementCount === 0 &&
      parent.childNodes.length > 1 &&
      !((childFlags & F_MARKDOWN_ROOT) && !(childFlags & (F_COMMENT_UI | F_TOAST))) &&
      tryTranslateCompoundTextNodes(parent)
    ) {
      return;
    }
    for (let child = parent.lastChild; child; child = child.previousSibling) {
      if (child.nodeType === 3) {
        if (!skipOwnText) {
          walkStackNodes.push(child);
          walkStackFlags.push(childFlags);
        }
      } else if (child.nodeType === 1) {
        walkStackNodes.push(child);
        walkStackFlags.push(childFlags);
      }
    }
  }

  function flushPending() {
    if (!rafScheduled) return;
    cancelScheduledFlush();
    if (state.instanceId !== instanceId || currentLang !== 'zh-CN') {
      clearPendingQueues();
      return;
    }

    const startTs = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    let processed = 0;

    if (pendingAttrElements.size > 0) {
      for (const el of pendingAttrElements) {
        pendingAttrElements.delete(el);
        if (el && el.isConnected) {
          processAttributes(el);
        }
        processed++;
        if ((processed & 31) === 0) {
          const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
          if (now - startTs >= 6) {
            scheduleRafFlush();
            return;
          }
        }
      }
    }

    if (pendingNodes.size > 0) {
      const batch = pruneAncestorNodes(Array.from(pendingNodes));
      pendingNodes.clear();
      for (let i = batch.length - 1; i >= 0; i--) {
        walkStackNodes.push(batch[i]);
        walkStackFlags.push(-1);
      }
    }

    const activeEditable = getActiveEditableElement();
    while (walkStackNodes.length > 0) {
      const node = walkStackNodes.pop();
      const flags = walkStackFlags.pop();
      if (!node || !node.isConnected) continue;

      if (flags === -1) {
        if (node.nodeType === 3) {
          processTextNode(node);
        } else if (node.nodeType === 1) {
          if (node.tagName === 'TEXTAREA' || node.tagName === 'INPUT') {
            processAttributes(node);
          } else if (shouldSkipElement(node)) {
            if (!isOwnPluginUiElement(node)) {
              translateProjectHeaderMeta(node);
              if (node.childElementCount > 0) {
                translateCommentUiRoots(node);
                translateFileTreeSidebarHeaders(node);
              }
              if (
                node.childElementCount > 0 ||
                (typeof node.matches === 'function' && node.matches('button, [role="button"], [role="tab"]'))
              ) {
                translateFileViewerToolbar(node);
              }
            }
          } else if (
            !(activeEditable && (node === activeEditable || (typeof activeEditable.contains === 'function' && activeEditable.contains(node))))
          ) {
            processAttributes(node, { skipChecked: true });
            pushChildNodesToWalkStack(node, resolveAncestryFlags(node), false);
          }
        } else if (node.nodeType === 9 || node.nodeType === 11) {
          if (!node.host || !shouldSkipElement(node.host)) {
            pushChildNodesToWalkStack(node, 0, false);
          }
        }
      } else if (node.nodeType === 3) {
        walkTextCtx.inMarkdownRoot = Boolean(flags & F_MARKDOWN_ROOT);
        walkTextCtx.inConvRow = Boolean(flags & F_CONV_ROW);
        walkTextCtx.inCommentUi = Boolean(flags & F_COMMENT_UI);
        walkTextCtx.inToast = Boolean(flags & F_TOAST);
        processTextNode(node, walkTextCtx);
      } else if (node.nodeType === 1) {
        if (evaluateElementInWalk(node, flags, activeEditable)) {
          pushChildNodesToWalkStack(node, evalNextFlags, evalSkipOwnText);
        }
      }

      processed++;
      if ((processed & 63) === 0) {
        const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
        if (now - startTs >= 6) {
          scheduleRafFlush();
          return;
        }
      }
    }

    if (pendingNodes.size === 0 && pendingAttrElements.size === 0 && pendingPostWalkSanitize) {
      pendingPostWalkSanitize = false;
      if (document.body) {
        translateFileTreeSidebarHeaders(document.body);
      }
      sanitizeBrandAndWorkspaceHeaders();
    }
  }

  function scheduleRafFlush() {
    if (rafScheduled || state.instanceId !== instanceId) return;
    rafScheduled = true;
    if (typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(flushPending);
    }
    flushTimerId = setTimeout(() => {
      flushTimerId = null;
      if (rafScheduled) flushPending();
    }, 32);
  }

  function scheduleWalk(node) {
    if (!node) return;
    pendingNodes.add(node);
    scheduleRafFlush();
  }

  const TITLE_TRANS_STORAGE_KEY = '__agy_enable_remote_title_trans__';
  const TITLE_CACHE_STORAGE_KEY = '__agy_title_cache_store__';
  const THINKING_EFFORT_TRANS_STORAGE_KEY = '__agy_translate_thinking_effort__';

  function isThinkingEffortTranslationEnabled() {
    try {
      return window.localStorage.getItem(THINKING_EFFORT_TRANS_STORAGE_KEY) !== '0';
    } catch (_) {
      return true;
    }
  }

  function setThinkingEffortTranslationEnabled(enabled) {
    const val = enabled ? '1' : '0';
    try {
      window.localStorage.setItem(THINKING_EFFORT_TRANS_STORAGE_KEY, val);
    } catch (_) {}

    translateCache.clear();
    if (currentLang === 'zh-CN') {
      restoreAllToEnglish();
      state.nodeMap = new WeakMap();
      state.translatedNodes.clear();
      if (document.body) {
        walkAndTranslate(document.body);
      }
    }
  }

  try {
    const localStore = window.localStorage.getItem(TITLE_CACHE_STORAGE_KEY);
    let parsed = {};
    if (localStore) {
      try { parsed = JSON.parse(localStore); } catch (_) {}
    }
    const badKeys = ['antigravity-zh-cn', 'Antigravity', 'antigravity'];
    for (const bk of badKeys) {
      delete parsed[bk];
      if (window.__AGY_TITLE_CACHE__) delete window.__AGY_TITLE_CACHE__[bk];
    }
    window.__AGY_TITLE_CACHE__ = Object.assign(parsed, window.__AGY_TITLE_CACHE__ || {});
    for (const bk of badKeys) {
      if (window.__AGY_TITLE_CACHE__) delete window.__AGY_TITLE_CACHE__[bk];
    }
    for (const k of Object.keys(parsed)) {
      if (parsed[k] === '反重力' || parsed[k] === '反重力-Zh-CN') {
        delete parsed[k];
      }
    }
    if (window.__AGY_TITLE_CACHE__) {
      for (const k of Object.keys(window.__AGY_TITLE_CACHE__)) {
        const v = window.__AGY_TITLE_CACHE__[k];
        if (v === '反重力' || v === '反重力-Zh-CN' || !v || typeof v !== 'string' || k.includes('\uFFFD') || v.includes('\uFFFD') || /[\u4e00-\u9fa5]/.test(k) || /MYMEMORY|USAGELIMITS|FREE TRANSLATIONS|我的记忆警告|记忆警告/i.test(v)) {
          delete window.__AGY_TITLE_CACHE__[k];
        }
      }
    }
    try { window.localStorage.setItem(TITLE_CACHE_STORAGE_KEY, JSON.stringify(window.__AGY_TITLE_CACHE__)); } catch (_) {}
  } catch (_) {}

  function isTitleTranslationEnabled() {
    try {
      return window.localStorage.getItem(TITLE_TRANS_STORAGE_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function setTitleTranslationEnabled(enabled) {
    const val = enabled ? '1' : '0';
    try {
      window.localStorage.setItem(TITLE_TRANS_STORAGE_KEY, val);
    } catch (_) {}
    console.log('__AGY_CONFIG_SYNC__:' + JSON.stringify({ enableRemoteTitleTranslation: Boolean(enabled) }));

    if (currentLang === 'zh-CN') {
      translateCache.clear();
      restoreAllToEnglish();
      state.nodeMap = new WeakMap();
      state.translatedNodes.clear();
      walkAndTranslate(document.body);
    }
  }

  const titleTranslatingSet = new Set();
  async function maybeTranslateTitleAsync(rawText, node, skipConvCheck) {
    if (!isTitleTranslationEnabled() || currentLang !== 'zh-CN') return;
    if (!rawText || typeof rawText !== 'string') return;
    if (!node || !node.parentElement) return;

    const parentEl = node.parentElement;
    if (!skipConvCheck) {
      if (parentEl.closest('[data-testid="project-header"], [data-testid*="project-"], [data-testid*="workspace"], .project-header')) {
        return;
      }
      const isConvRow = Boolean(parentEl.closest('[data-testid="conversation-row-sidebar"], [data-testid*="conversation-row"]'));
      if (!isConvRow) return;
    }

    const s = rawText.trim();
    if (s.length < 3 || s.length > 80 || titleTranslatingSet.has(s)) return;
    if (!/^[A-Za-z0-9][A-Za-z0-9\s\-_:,.!?()'/]+$/.test(s)) return;
    if (!/[a-zA-Z]{3,}/.test(s)) return;
    if (EXACT_MAP[s] || (window.__AGY_TITLE_CACHE__ && window.__AGY_TITLE_CACHE__[s])) return;

    titleTranslatingSet.add(s);
    try {
      const res = await fetch('https://edge.microsoft.com/translate/translatetext?to=zh-Hans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify([s])
      });
      if (res.ok) {
        const json = await res.json();
        const trans = json?.[0]?.translations?.[0]?.text?.trim();
        if (trans && trans !== s && !trans.includes('\uFFFD') && !/MYMEMORY|USAGELIMITS|FREE TRANSLATIONS|我的记忆警告|记忆警告/i.test(trans)) {
          window.__AGY_TITLE_CACHE__ = window.__AGY_TITLE_CACHE__ || {};
          window.__AGY_TITLE_CACHE__[s] = trans;
          try {
            window.localStorage.setItem(TITLE_CACHE_STORAGE_KEY, JSON.stringify(window.__AGY_TITLE_CACHE__));
          } catch (_) {}
          try {
            console.log('__AGY_TITLE_CACHE_PUT__:' + JSON.stringify({ original: s, translated: trans }));
          } catch (_) {}
          if (isTitleTranslationEnabled() && currentLang === 'zh-CN' && node && node.parentNode && node.nodeValue && node.nodeValue.includes(s)) {
            const origVal = node.nodeValue;
            const nextVal = origVal.replace(s, trans);
            if (nextVal !== origVal) {
              if (!state.nodeMap.has(node)) {
                state.nodeMap.set(node, { orig: origVal, translated: nextVal });
              } else {
                state.nodeMap.get(node).translated = nextVal;
              }
              state.translatedNodes.add(node);
              node.nodeValue = nextVal;
            }
          }
        }
      }
    } catch (_) {} finally {
      titleTranslatingSet.delete(s);
    }
  }


  const updateState = window.__AGY_UPDATE_STATE__ || {
    status: 'idle',
    currentHash: '',
    latestHash: '',
    error: '',
    restartRequired: false,
    requestId: '',
    timerId: null
  };
  window.__AGY_UPDATE_STATE__ = updateState;

  function clearUpdateTimer() {
    if (updateState.timerId) {
      clearTimeout(updateState.timerId);
      updateState.timerId = null;
    }
  }

  const SETTINGS_UI_VERSION = '14';
  const SETTINGS_NAV_ITEM_ID = 'agy-zh-cn-settings-nav-item';
  const SETTINGS_NAV_BTN_ID = 'agy-zh-cn-settings-nav-btn';
  const SETTINGS_PANEL_ID = 'agy-zh-cn-settings-panel';
  const SETTINGS_BTN_DOT_ID = 'agy-zh-cn-settings-btn-dot';

  let isLanguageTabActive = false;

  function refreshLanguageSettingsPanelIfOpen() {
    updateToggleBadge();
    if (isLanguageTabActive) {
      renderLanguageSettingsPanel();
    }
  }

  function sendUpdateAction(action) {
    if (updateState.status === 'checking' || updateState.status === 'updating') return;
    if (action === 'restart') {
      console.log('__AGY_UPDATE_ACTION__:' + JSON.stringify({ action: 'restart', requestId: `${Date.now()}` }));
      return;
    }

    clearUpdateTimer();
    const requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    updateState.requestId = requestId;
    updateState.error = '';
    updateState.status = action === 'update' ? 'updating' : 'checking';
    refreshLanguageSettingsPanelIfOpen();

    const timeoutMs = action === 'update' ? 45000 : 15000;
    updateState.timerId = setTimeout(() => {
      if (updateState.requestId !== requestId) return;
      if (updateState.status === 'checking' || updateState.status === 'updating') {
        updateState.status = 'error';
        updateState.error = '未收到主进程响应，请确认已安装启动 Hook 并重启应用';
        refreshLanguageSettingsPanelIfOpen();
      }
    }, timeoutMs);

    console.log('__AGY_UPDATE_ACTION__:' + JSON.stringify({ action, requestId }));
  }

  function handleUpdateEvent(payload) {
    if (!payload || typeof payload !== 'object') return;
    if (payload.requestId && updateState.requestId && payload.requestId !== updateState.requestId) {
      return;
    }

    clearUpdateTimer();

    if (payload.type === 'check') {
      if (payload.currentHash) {
        updateState.currentHash = payload.currentHash;
      }
      if (payload.ok) {
        updateState.latestHash = payload.latestHash || '';
        updateState.status = payload.hasUpdate ? 'available' : 'latest';
        updateState.error = '';
      } else {
        updateState.status = 'error';
        updateState.error = payload.error || '检查更新失败';
      }
      refreshLanguageSettingsPanelIfOpen();
      return;
    }

    if (payload.type === 'updated') {
      if (payload.ok) {
        updateState.status = 'updated';
        updateState.currentHash = payload.hash || updateState.latestHash || updateState.currentHash;
        updateState.latestHash = updateState.currentHash;
        updateState.restartRequired = Boolean(payload.restartRequired);
        updateState.error = '';
        refreshLanguageSettingsPanelIfOpen();
      } else {
        updateState.status = 'error';
        updateState.error = payload.error || '更新失败';
        refreshLanguageSettingsPanelIfOpen();
      }
    }
  }

  function hideContextMenu() {
    const el = document.getElementById('agy-zh-cn-context-menu');
    if (el && el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }

  function ensureZhCnStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    const styleId = 'agy-zh-cn-style';
    let styleEl = document.getElementById(styleId);
    if (styleEl && styleEl.getAttribute('data-ver') === SETTINGS_UI_VERSION) return;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.setAttribute('data-ver', SETTINGS_UI_VERSION);
    styleEl.textContent = `
      .agy-zh-update-dot {
        display: none;
        width: 6px;
        height: 6px;
        border-radius: 9999px;
        background: var(--primary, #2563eb);
        flex-shrink: 0;
      }
      .agy-zh-seg {
        display: inline-flex;
        align-items: center;
        padding: 2px;
        border-radius: 8px;
        background: var(--secondary, color-mix(in srgb, var(--foreground, #888) 7%, transparent));
        border: 1px solid color-mix(in srgb, var(--foreground, #888) 10%, transparent);
        gap: 2px;
      }
      .agy-zh-seg-btn {
        border: none;
        background: transparent;
        color: var(--muted-foreground, #71717a);
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        line-height: 1.25;
        padding: 5px 12px;
        border-radius: 6px;
        cursor: pointer;
        transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
      }
      .agy-zh-seg-btn:hover:not(.active) {
        color: var(--foreground, #0a0a0c);
      }
      .agy-zh-seg-btn.active {
        background: var(--background, #ffffff);
        color: var(--foreground, #0a0a0c);
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
      }
      .agy-zh-switch {
        position: relative;
        display: inline-flex;
        align-items: center;
        width: 44px;
        height: 24px;
        padding: 0;
        border-radius: 9999px;
        border: none;
        background: var(--secondary, color-mix(in srgb, var(--foreground, #888) 18%, transparent));
        cursor: pointer;
        flex-shrink: 0;
        transition: background-color 0.2s ease;
      }
      .agy-zh-switch.on {
        background: var(--primary, #2563eb);
      }
      .agy-zh-switch-knob {
        display: inline-block;
        width: 16px;
        height: 16px;
        border-radius: 9999px;
        background: #ffffff;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.22);
        transform: translateX(4px);
        transition: transform 0.2s ease;
      }
      .agy-zh-switch.on .agy-zh-switch-knob {
        transform: translateX(24px);
      }
      .agy-zh-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 8px;
        background: var(--secondary, color-mix(in srgb, var(--foreground, #888) 7%, transparent));
        border: 1px solid color-mix(in srgb, var(--foreground, #888) 12%, transparent);
        color: var(--foreground, #0a0a0c);
        font-size: 13px;
        font-weight: 500;
        font-family: inherit;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 0.15s ease;
      }
      .agy-zh-btn:hover:not(:disabled) {
        background: color-mix(in srgb, var(--foreground, #888) 12%, transparent);
      }
      .agy-zh-btn:disabled {
        opacity: 0.6;
        cursor: default;
      }
      .agy-zh-primary-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 8px;
        border: none;
        background: var(--primary, #2563eb);
        color: var(--primary-foreground, #ffffff);
        font-size: 13px;
        font-weight: 500;
        font-family: inherit;
        cursor: pointer;
        white-space: nowrap;
        transition: filter 0.15s ease;
      }
      .agy-zh-primary-btn:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .agy-zh-primary-btn:disabled {
        opacity: 0.6;
        cursor: default;
      }
      .agy-zh-update-status-inline {
        margin-top: 6px;
        padding-left: 8px;
        border-left: 2px solid color-mix(in srgb, var(--foreground, #888) 28%, transparent);
        font-size: 12px;
        color: var(--muted-foreground, #71717a);
        word-break: break-word;
      }
      [data-testid="settings-sidebar"][data-agy-zh-nav-active="true"] button[data-testid^="settings-nav-item-"]:not(#agy-zh-cn-settings-nav-btn) {
        background-color: transparent !important;
      }
      [data-testid="settings-sidebar"][data-agy-zh-nav-active="true"] button[data-testid^="settings-nav-item-"]:not(#agy-zh-cn-settings-nav-btn):hover {
        background-color: var(--sidebar-muted, rgba(128, 128, 128, 0.12)) !important;
      }
      [data-testid="settings-sidebar"][data-agy-zh-nav-active="true"] button[data-testid^="settings-nav-item-"]:not(#agy-zh-cn-settings-nav-btn) span {
        color: var(--secondary-foreground, inherit) !important;
      }
      [data-testid="settings-sidebar"][data-agy-zh-nav-active="true"] button[data-testid^="settings-nav-item-"]:not(#agy-zh-cn-settings-nav-btn) svg,
      [data-testid="settings-sidebar"][data-agy-zh-nav-active="true"] button[data-testid^="settings-nav-item-"]:not(#agy-zh-cn-settings-nav-btn) span.google-symbols {
        color: var(--muted-foreground, inherit) !important;
      }
      [data-testid="settings-sidebar"][data-agy-zh-nav-active="true"] button[data-testid^="settings-nav-item-"]:not(#agy-zh-cn-settings-nav-btn):hover svg,
      [data-testid="settings-sidebar"][data-agy-zh-nav-active="true"] button[data-testid^="settings-nav-item-"]:not(#agy-zh-cn-settings-nav-btn):hover span.google-symbols {
        color: var(--foreground, inherit) !important;
      }
      [data-agy-zh-settings-active="true"] > :not([data-agy-zh-settings-panel="true"]) {
        display: none !important;
      }
    `;
  }

  const NAV_BTN_BASE_CLASS =
    'flex items-center gap-1.5 w-full px-2 py-1 rounded-lg cursor-pointer border-none text-left transition-all outline-none';
  const NAV_BTN_ACTIVE_CLASS = NAV_BTN_BASE_CLASS + ' bg-sidebar-secondary';
  const NAV_BTN_INACTIVE_CLASS = NAV_BTN_BASE_CLASS + ' hover:bg-sidebar-muted';
  const NAV_ICON_ACTIVE_CLASS = 'shrink-0 transition-colors text-foreground';
  const NAV_ICON_INACTIVE_CLASS = 'shrink-0 transition-colors text-muted-foreground group-hover/nav-item:text-foreground';
  const NAV_SPAN_ACTIVE_CLASS = 'transition-colors select-none truncate flex-1 text-foreground';
  const NAV_SPAN_INACTIVE_CLASS =
    'transition-colors select-none truncate flex-1 text-secondary-foreground group-hover/nav-item:text-foreground';

  function cleanupLegacySidebarUi() {
    const legacyIds = ['agy-zh-cn-sidebar-btn', 'agy-zh-cn-context-menu', 'agy-zh-cn-toggle-bar'];
    for (let i = 0; i < legacyIds.length; i++) {
      const el = document.getElementById(legacyIds[i]);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }
    if (window.__agyOutsideHandler) {
      window.removeEventListener('pointerdown', window.__agyOutsideHandler, true);
      window.removeEventListener('mousedown', window.__agyOutsideHandler, true);
      window.removeEventListener('click', window.__agyOutsideHandler, true);
      document.removeEventListener('pointerdown', window.__agyOutsideHandler, true);
      document.removeEventListener('mousedown', window.__agyOutsideHandler, true);
      document.removeEventListener('click', window.__agyOutsideHandler, true);
      window.__agyOutsideHandler = null;
    }
    if (window.__agyKeyHandler) {
      window.removeEventListener('keydown', window.__agyKeyHandler, true);
      document.removeEventListener('keydown', window.__agyKeyHandler, true);
      window.__agyKeyHandler = null;
    }
    if (window.__agyBlurHandler) {
      window.removeEventListener('blur', window.__agyBlurHandler);
      window.__agyBlurHandler = null;
    }
  }

  function resolveSettingsDom() {
    const sidebar = document.querySelector('[data-testid="settings-sidebar"]');
    if (!sidebar) {
      isLanguageTabActive = false;
      return null;
    }

    let browserBtn = sidebar.querySelector('button[data-testid="settings-nav-item-Browser"]');
    if (!browserBtn) {
      const btns = sidebar.querySelectorAll('button');
      for (let i = 0; i < btns.length; i++) {
        const t = (btns[i].textContent || '').trim();
        if (t === '浏览器' || t === 'Browser') {
          browserBtn = btns[i];
          break;
        }
      }
    }
    if (!browserBtn) {
      const generalBtn = sidebar.querySelector('button[data-testid="settings-nav-item-General"]');
      if (generalBtn && generalBtn.parentElement && generalBtn.parentElement.parentElement) {
        const group = generalBtn.parentElement.parentElement;
        const lastWrap = group.lastElementChild;
        browserBtn = lastWrap ? lastWrap.querySelector('button') : null;
      }
    }
    if (!browserBtn || !browserBtn.parentElement || !browserBtn.parentElement.parentElement) {
      return null;
    }

    const browserWrap = browserBtn.parentElement;
    const navGroup = browserWrap.parentElement;

    let rightContentHost = null;
    let cur = sidebar;
    for (let depth = 0; depth < 6 && cur && cur.parentElement; depth++) {
      const parent = cur.parentElement;
      if (parent.children && parent.children.length >= 2) {
        for (let i = 0; i < parent.children.length; i++) {
          const sibling = parent.children[i];
          if (sibling === cur) continue;
          const host =
            sibling.querySelector('.grow.w-full') ||
            sibling.querySelector('[data-split-fill-edge] .grow');
          if (host) {
            rightContentHost = host;
            break;
          }
        }
        if (rightContentHost) break;
      }
      cur = parent;
    }

    return { sidebar, browserWrap, navGroup, rightContentHost };
  }

  function syncNativeSettingsActiveAttrs(dom, active) {
    if (!dom) return;
    if (dom.sidebar) {
      if (active) dom.sidebar.setAttribute('data-agy-zh-nav-active', 'true');
      else dom.sidebar.removeAttribute('data-agy-zh-nav-active');
    }
    if (dom.rightContentHost) {
      if (active) dom.rightContentHost.setAttribute('data-agy-zh-settings-active', 'true');
      else dom.rightContentHost.removeAttribute('data-agy-zh-settings-active');
    }
  }

  function setNavItemActiveVisual(active) {
    const btn = document.getElementById(SETTINGS_NAV_BTN_ID);
    if (!btn) return;
    btn.className = active ? NAV_BTN_ACTIVE_CLASS : NAV_BTN_INACTIVE_CLASS;
    const iconEl = btn.querySelector('.agy-zh-settings-nav-icon');
    if (iconEl) {
      iconEl.setAttribute(
        'class',
        'agy-zh-settings-nav-icon ' + (active ? NAV_ICON_ACTIVE_CLASS : NAV_ICON_INACTIVE_CLASS)
      );
    }
    const labelEl = btn.querySelector('.agy-zh-settings-nav-label');
    if (labelEl) {
      labelEl.className = 'agy-zh-settings-nav-label ' + (active ? NAV_SPAN_ACTIVE_CLASS : NAV_SPAN_INACTIVE_CLASS);
    }
  }

  function deactivateLanguageSettings() {
    if (!isLanguageTabActive) return;
    isLanguageTabActive = false;
    const panel = document.getElementById(SETTINGS_PANEL_ID);
    if (panel) {
      panel.style.display = 'none';
    }
    syncNativeSettingsActiveAttrs(resolveSettingsDom(), false);
    setNavItemActiveVisual(false);
  }

  function renderLanguageSettingsPanel() {
    const dom = resolveSettingsDom();
    if (!dom || !dom.rightContentHost) return;
    ensureZhCnStyles();

    let panel = document.getElementById(SETTINGS_PANEL_ID);
    if (!panel) {
      panel = document.createElement('div');
      panel.id = SETTINGS_PANEL_ID;
      panel.setAttribute('translate', 'no');
      panel.setAttribute('data-plugin-id', 'zh-cn-ui');
      panel.setAttribute('data-external-plugin', 'true');
      panel.setAttribute('data-agy-zh-settings-panel', 'true');
      dom.rightContentHost.appendChild(panel);
    } else {
      panel.setAttribute('data-agy-zh-settings-panel', 'true');
      if (panel.parentElement !== dom.rightContentHost) {
        dom.rightContentHost.appendChild(panel);
      }
    }

    const isZh = currentLang === 'zh-CN';
    const isTitleTrans = isTitleTranslationEnabled();
    const isThinkingEffortTrans = isThinkingEffortTranslationEnabled();
    const isBusy = updateState.status === 'checking' || updateState.status === 'updating';

    const copy = isZh
      ? {
          title: '语言',
          subtitle: '配置界面显示语言、会话标题翻译与语言包更新。',
          sectionGeneral: '界面与翻译',
          langLabel: '界面语言',
          langDesc: '在简体中文与 English 之间即时切换，无需重启应用。',
          titleTransLabel: '联网翻译会话标题',
          titleTransDesc: '开启后自动翻译侧边栏英文会话标题，并在本地缓存翻译结果。',
          thinkingEffortLabel: '翻译模型思考强度',
          thinkingEffortDesc: '开启后将模型名称及选项中的思考强度（如 Low / Medium / High / Extra High）译为低、中、高、极高。',
          sectionUpdate: '语言包更新',
          packLabel: '简体中文语言包',
          packDescIdle: updateState.currentHash
            ? `当前版本 #${updateState.currentHash}，可检查并获取最新社区翻译更新。`
            : '检查并获取最新社区简体中文翻译更新。',
          statusChecking: '正在检查远程更新...',
          statusLatest: updateState.currentHash
            ? `当前已是最新版本 (#${updateState.currentHash})`
            : '当前已是最新版本',
          statusAvailable: updateState.latestHash ? `发现可用更新 #${updateState.latestHash}` : '发现可用更新',
          statusUpdating: '正在拉取并应用更新...',
          statusUpdatedRestart: '更新完成，请重启 Antigravity 生效',
          statusUpdatedHot: '界面翻译已热更新生效',
          statusErrorFallback: '检查更新失败，请重试',
          btnCheck: '检查更新',
          btnBusy: '处理中...',
          btnUpdate: '立即更新',
          btnRestart: '立即重启',
          btnRestarting: '正在重启...',
          restartFallback: '未能自动重启（主进程 Hook 尚未重载），请手动重启 Antigravity'
        }
      : {
          title: 'Language',
          subtitle: 'Configure interface language, conversation title translation, and language pack updates.',
          sectionGeneral: 'Interface & Translation',
          langLabel: 'Interface Language',
          langDesc: 'Switch between Simplified Chinese and English immediately without restarting.',
          titleTransLabel: 'Translate Conversation Titles',
          titleTransDesc: 'Automatically translate English conversation titles in the sidebar and cache them locally.',
          thinkingEffortLabel: 'Translate Thinking Effort',
          thinkingEffortDesc: 'Translate model thinking effort levels (e.g. Low, Medium, High, Extra High) into Chinese.',
          sectionUpdate: 'Language Pack Updates',
          packLabel: 'Simplified Chinese Language Pack',
          packDescIdle: updateState.currentHash
            ? `Current build #${updateState.currentHash}. Check for the latest community translation updates.`
            : 'Check for and install the latest community Chinese localization updates.',
          statusChecking: 'Checking for updates...',
          statusLatest: updateState.currentHash
            ? `You are up to date (#${updateState.currentHash})`
            : 'You are up to date.',
          statusAvailable: updateState.latestHash
            ? `Update available (#${updateState.latestHash})`
            : 'Update available',
          statusUpdating: 'Downloading and applying update...',
          statusUpdatedRestart: 'Update installed. Restart Antigravity to apply.',
          statusUpdatedHot: 'Localization updated and applied.',
          statusErrorFallback: 'Update check failed. Please try again.',
          btnCheck: 'Check for Updates',
          btnBusy: 'Working...',
          btnUpdate: 'Update Now',
          btnRestart: 'Restart Now',
          btnRestarting: 'Restarting...',
          restartFallback: 'Auto-restart unavailable. Please restart Antigravity manually.'
        };

    panel.innerHTML = '';
    panel.style.display = isLanguageTabActive ? '' : 'none';

    const scrollWrap = document.createElement('div');
    scrollWrap.className = 'w-full bg-transparent h-full overflow-y-auto';

    const container = document.createElement('div');
    container.className = 'p-6 flex flex-col gap-4 w-full max-w-2xl mx-auto';

    // 页头
    const headerWrap = document.createElement('div');
    headerWrap.className = 'flex flex-col gap-2 w-full mb-2 bg-transparent';
    const headerRow = document.createElement('div');
    headerRow.className = 'flex justify-between items-start gap-4 w-full bg-transparent pr-8 lg:pr-0';
    const headerText = document.createElement('div');
    headerText.className = 'flex-1 flex flex-col gap-1 min-w-0 bg-transparent';

    const h2 = document.createElement('h2');
    h2.className = 'text-2xl m-0 font-medium truncate flex-1 text-foreground';
    h2.textContent = copy.title;

    const sub = document.createElement('div');
    sub.className = 'text-muted-foreground bg-transparent';
    sub.textContent = copy.subtitle;

    headerText.appendChild(h2);
    headerText.appendChild(sub);
    headerRow.appendChild(headerText);
    headerWrap.appendChild(headerRow);
    container.appendChild(headerWrap);

    const sectionsWrap = document.createElement('div');
    sectionsWrap.className = 'flex flex-col gap-8 w-full';

    const createSection = (sectionTitle, rows) => {
      const sec = document.createElement('div');
      sec.className = 'space-y-2';

      const secHeader = document.createElement('div');
      secHeader.className = 'flex flex-col gap-1';
      const secTitleRow = document.createElement('div');
      secTitleRow.className = 'flex items-center justify-between';
      const h3 = document.createElement('h3');
      h3.className = 'm-0 font-medium text-foreground';
      h3.textContent = sectionTitle;
      secTitleRow.appendChild(h3);
      secHeader.appendChild(secTitleRow);
      sec.appendChild(secHeader);

      const card = document.createElement('div');
      card.className = 'agy-card bg-transparent rounded-xl border border-border overflow-hidden divide-y divide-border';
      for (let i = 0; i < rows.length; i++) {
        card.appendChild(rows[i]);
      }
      sec.appendChild(card);
      return sec;
    };

    const createRow = (labelText, descText, controlEl, extraEl) => {
      const row = document.createElement('div');
      row.className = 'py-3 px-4 w-full bg-transparent flex justify-between gap-4 items-center';

      const left = document.createElement('div');
      left.className = 'flex-1 flex flex-col gap-0.5 min-w-0';

      const titleDiv = document.createElement('div');
      titleDiv.className = 'flex items-center gap-1.5 text-foreground font-medium';
      titleDiv.textContent = labelText;
      left.appendChild(titleDiv);

      if (descText) {
        const descSpan = document.createElement('span');
        descSpan.className = 'text-sm text-muted-foreground whitespace-pre-wrap';
        descSpan.textContent = descText;
        left.appendChild(descSpan);
      }

      if (extraEl) {
        left.appendChild(extraEl);
      }

      const right = document.createElement('div');
      right.className = 'shrink-0';
      if (controlEl) right.appendChild(controlEl);

      row.appendChild(left);
      row.appendChild(right);
      return row;
    };

    // 行 1：界面语言分段切换
    const seg = document.createElement('div');
    seg.className = 'agy-zh-seg';

    const zhBtn = document.createElement('button');
    zhBtn.type = 'button';
    zhBtn.className = `agy-zh-seg-btn${isZh ? ' active' : ''}`;
    zhBtn.textContent = '简体中文';
    zhBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (currentLang === 'zh-CN') return;
      const i18n = window.__AGY_I18N__;
      if (i18n) i18n.setLanguage('zh-CN');
      else setLanguage('zh-CN');
    });

    const enBtn = document.createElement('button');
    enBtn.type = 'button';
    enBtn.className = `agy-zh-seg-btn${!isZh ? ' active' : ''}`;
    enBtn.textContent = 'English';
    enBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (currentLang === 'en-US') return;
      const i18n = window.__AGY_I18N__;
      if (i18n) i18n.setLanguage('en-US');
      else setLanguage('en-US');
    });

    seg.appendChild(zhBtn);
    seg.appendChild(enBtn);
    const langRow = createRow(copy.langLabel, copy.langDesc, seg);

    const createSwitchRow = (labelText, descText, initialChecked, getChecked, setChecked) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.setAttribute('role', 'switch');
      sw.setAttribute('aria-checked', initialChecked ? 'true' : 'false');
      sw.className = `agy-zh-switch${initialChecked ? ' on' : ''}`;
      const knob = document.createElement('span');
      knob.className = 'agy-zh-switch-knob';
      sw.appendChild(knob);
      sw.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = !getChecked();
        setChecked(next);
        sw.className = `agy-zh-switch${next ? ' on' : ''}`;
        sw.setAttribute('aria-checked', next ? 'true' : 'false');
      });
      return createRow(labelText, descText, sw);
    };

    // 行 2：联网翻译会话标题开关
    const titleTransRow = createSwitchRow(
      copy.titleTransLabel,
      copy.titleTransDesc,
      isTitleTrans,
      isTitleTranslationEnabled,
      setTitleTranslationEnabled
    );

    // 行 3：翻译模型思考强度开关
    const thinkingEffortRow = createSwitchRow(
      copy.thinkingEffortLabel,
      copy.thinkingEffortDesc,
      isThinkingEffortTrans,
      isThinkingEffortTranslationEnabled,
      setThinkingEffortTranslationEnabled
    );

    sectionsWrap.appendChild(createSection(copy.sectionGeneral, [langRow, titleTransRow, thinkingEffortRow]));

    // 分组 2：语言包更新
    let statusEl = null;
    if (updateState.status !== 'idle') {
      const statusTextMap = {
        checking: copy.statusChecking,
        latest: copy.statusLatest,
        available: copy.statusAvailable,
        updating: copy.statusUpdating,
        updated: updateState.restartRequired ? copy.statusUpdatedRestart : copy.statusUpdatedHot,
        error: updateState.error || copy.statusErrorFallback
      };
      statusEl = document.createElement('div');
      statusEl.className = 'agy-zh-update-status-inline';
      if (updateState.status === 'available') {
        statusEl.style.borderLeftColor = 'var(--primary, #2563eb)';
      } else if (updateState.status === 'updated') {
        statusEl.style.borderLeftColor = '#16a34a';
      } else if (updateState.status === 'error') {
        statusEl.style.borderLeftColor = '#dc2626';
      }
      statusEl.textContent = statusTextMap[updateState.status] || '';
    }

    let actionBtn = null;
    if (updateState.status === 'available') {
      actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'agy-zh-primary-btn';
      actionBtn.textContent = copy.btnUpdate;
      actionBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sendUpdateAction('update');
      });
    } else if (updateState.status === 'updated' && updateState.restartRequired) {
      actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'agy-zh-primary-btn';
      actionBtn.textContent = copy.btnRestart;
      actionBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (actionBtn.disabled) return;
        actionBtn.disabled = true;
        actionBtn.textContent = copy.btnRestarting;
        sendUpdateAction('restart');
        setTimeout(() => {
          if (state.instanceId !== instanceId) return;
          actionBtn.disabled = false;
          actionBtn.textContent = copy.btnRestart;
          if (statusEl && statusEl.isConnected) {
            statusEl.style.borderLeftColor = '#d97706';
            statusEl.textContent = copy.restartFallback;
          }
        }, 3000);
      });
    } else {
      actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'agy-zh-btn';
      actionBtn.disabled = isBusy;
      actionBtn.textContent = isBusy ? copy.btnBusy : copy.btnCheck;
      actionBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sendUpdateAction('check');
      });
    }

    const updateRow = createRow(copy.packLabel, copy.packDescIdle, actionBtn, statusEl);
    sectionsWrap.appendChild(createSection(copy.sectionUpdate, [updateRow]));

    container.appendChild(sectionsWrap);
    scrollWrap.appendChild(container);
    panel.appendChild(scrollWrap);
  }

  function activateLanguageSettings() {
    const dom = resolveSettingsDom();
    if (!dom || !dom.rightContentHost) return;

    isLanguageTabActive = true;
    syncNativeSettingsActiveAttrs(dom, true);
    setNavItemActiveVisual(true);
    renderLanguageSettingsPanel();
  }

  function openLanguageSettings() {
    const dom = resolveSettingsDom();
    if (dom) {
      mountToggleBadge();
      activateLanguageSettings();
      return;
    }
    const settingsBtn = document.querySelector('button[data-testid="settings-button"]');
    if (!settingsBtn) return;
    settingsBtn.click();
    let tries = 0;
    const timer = setInterval(() => {
      tries++;
      const ready = resolveSettingsDom();
      if (ready) {
        clearInterval(timer);
        mountToggleBadge();
        activateLanguageSettings();
      } else if (tries > 20) {
        clearInterval(timer);
      }
    }, 50);
  }

  function showContextMenu() {
    openLanguageSettings();
  }

  let cachedSettingsBtn = null;

  function getCachedSettingsBtn() {
    if (cachedSettingsBtn && cachedSettingsBtn.isConnected) return cachedSettingsBtn;
    cachedSettingsBtn = document.querySelector('button[data-testid="settings-button"]');
    return cachedSettingsBtn;
  }

  function updateToggleBadge() {
    const hasUpdate = updateState.status === 'available';
    const nextDotDisplay = hasUpdate ? 'inline-block' : 'none';

    let settingsDot = document.getElementById(SETTINGS_BTN_DOT_ID);
    if (hasUpdate) {
      const settingsBtn = getCachedSettingsBtn();
      if (settingsBtn) {
        if (!settingsDot) {
          settingsDot = document.createElement('span');
          settingsDot.id = SETTINGS_BTN_DOT_ID;
          settingsDot.className = 'agy-zh-update-dot ml-auto';
          settingsDot.setAttribute('aria-hidden', 'true');
          settingsDot.setAttribute('translate', 'no');
          settingsDot.setAttribute('data-plugin-id', 'zh-cn-ui');
          settingsBtn.appendChild(settingsDot);
        } else if (settingsDot.parentElement !== settingsBtn) {
          settingsBtn.appendChild(settingsDot);
        }
        settingsDot.style.display = 'inline-block';
      }
    } else if (settingsDot && settingsDot.parentNode) {
      settingsDot.parentNode.removeChild(settingsDot);
    }

    const navBtn = document.getElementById(SETTINGS_NAV_BTN_ID);
    if (navBtn) {
      const labelEl = navBtn.querySelector('.agy-zh-settings-nav-label');
      const nextLabel = currentLang === 'zh-CN' ? '语言' : 'Language';
      if (labelEl && labelEl.textContent !== nextLabel) {
        labelEl.textContent = nextLabel;
      }
      const navDot = navBtn.querySelector('.agy-zh-update-dot');
      if (navDot && navDot.style.display !== nextDotDisplay) {
        navDot.style.display = nextDotDisplay;
      }
    }
  }

  function mountToggleBadge() {
    ensureZhCnStyles();
    try {
      if (window.self !== window.top) return;
    } catch (_) {
      return;
    }
    if (!document.body) return;

    cleanupLegacySidebarUi();

    const dom = resolveSettingsDom();
    if (!dom) {
      updateToggleBadge();
      return;
    }

    // 监听侧边栏中其他原生设置项的点击，点击时自动退出“语言”面板
    if (dom.sidebar.getAttribute('data-agy-settings-bound') !== SETTINGS_UI_VERSION) {
      dom.sidebar.setAttribute('data-agy-settings-bound', SETTINGS_UI_VERSION);
      dom.sidebar.addEventListener(
        'click',
        (e) => {
          const target = e.target;
          if (!target || typeof target.closest !== 'function') return;
          if (target.closest('#' + SETTINGS_NAV_BTN_ID)) return;
          if (target.closest('button[data-testid^="settings-nav-item-"]')) {
            deactivateLanguageSettings();
          }
        },
        true
      );
    }

    let navWrap = document.getElementById(SETTINGS_NAV_ITEM_ID);
    if (navWrap && navWrap.getAttribute('data-agy-ui-ver') !== SETTINGS_UI_VERSION) {
      if (navWrap.parentNode) navWrap.parentNode.removeChild(navWrap);
      navWrap = null;
    }

    if (!navWrap) {
      navWrap = document.createElement('div');
      navWrap.id = SETTINGS_NAV_ITEM_ID;
      navWrap.className = 'relative group/nav-item mx-2';
      navWrap.setAttribute('data-agy-ui-ver', SETTINGS_UI_VERSION);
      navWrap.setAttribute('translate', 'no');
      navWrap.setAttribute('data-plugin-id', 'zh-cn-ui');
      navWrap.setAttribute('data-external-plugin', 'true');

      const navBtn = document.createElement('button');
      navBtn.id = SETTINGS_NAV_BTN_ID;
      navBtn.type = 'button';
      navBtn.setAttribute('data-testid', 'settings-nav-item-Language');
      navBtn.className = isLanguageTabActive ? NAV_BTN_ACTIVE_CLASS : NAV_BTN_INACTIVE_CLASS;

      const iconEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      iconEl.setAttribute(
        'class',
        'agy-zh-settings-nav-icon ' + (isLanguageTabActive ? NAV_ICON_ACTIVE_CLASS : NAV_ICON_INACTIVE_CLASS)
      );
      iconEl.setAttribute('viewBox', '0 0 24 24');
      iconEl.setAttribute('width', '16');
      iconEl.setAttribute('height', '16');
      iconEl.setAttribute('fill', 'none');
      iconEl.setAttribute('stroke', 'currentColor');
      iconEl.setAttribute('stroke-width', '1.8');
      iconEl.setAttribute('stroke-linecap', 'round');
      iconEl.setAttribute('stroke-linejoin', 'round');
      iconEl.setAttribute('aria-hidden', 'true');
      iconEl.innerHTML =
        '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>';

      const labelEl = document.createElement('span');
      labelEl.className =
        'agy-zh-settings-nav-label ' + (isLanguageTabActive ? NAV_SPAN_ACTIVE_CLASS : NAV_SPAN_INACTIVE_CLASS);
      labelEl.textContent = currentLang === 'zh-CN' ? '语言' : 'Language';

      const dotEl = document.createElement('span');
      dotEl.className = 'agy-zh-update-dot';
      dotEl.setAttribute('aria-hidden', 'true');

      navBtn.appendChild(iconEl);
      navBtn.appendChild(labelEl);
      navBtn.appendChild(dotEl);
      navBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        activateLanguageSettings();
      });

      navWrap.appendChild(navBtn);
    }

    // 紧跟在“浏览器 / Browser”导航项之后（“设置”分组最后一项）
    if (navWrap.parentElement !== dom.navGroup || navWrap.previousElementSibling !== dom.browserWrap) {
      dom.navGroup.insertBefore(navWrap, dom.browserWrap.nextSibling);
    }

    if (isLanguageTabActive) {
      syncNativeSettingsActiveAttrs(dom, true);
      renderLanguageSettingsPanel();
    }
    updateToggleBadge();
  }

  function restoreNativeArrayMap() {
    if (state.contextMenuRestoreTimer) {
      clearTimeout(state.contextMenuRestoreTimer);
      state.contextMenuRestoreTimer = null;
    }
    if (window.__AGY_ORIG_ARRAY_MAP__ && Array.prototype.map !== window.__AGY_ORIG_ARRAY_MAP__) {
      Array.prototype.map = window.__AGY_ORIG_ARRAY_MAP__;
    }
  }

  function setLanguage(lang, options) {
    const nextLang = lang === 'en-US' ? 'en-US' : 'zh-CN';
    const isSilent = Boolean(options && options.silent);
    currentLang = nextLang;
    try {
      window.localStorage.setItem(STORAGE_KEY, currentLang);
    } catch (_) {}
    if (!isSilent && !isSubframeContext) {
      try {
        console.log('__AGY_CONFIG_SYNC__:' + JSON.stringify({ language: currentLang }));
      } catch (_) {}
    }
    document.documentElement.lang = currentLang;
    cancelScheduledFlush();
    clearPendingQueues();
    if (currentLang === 'zh-CN') {
      customDict = getCustomDict();
      refreshLanguageSettingsPanelIfOpen();
      syncObserverMode();
      // 让出当前点击事件帧，保证滑块动画零卡顿；先 O(1) 秒级还原已缓存节点，再按 6ms 时间片分帧补扫全页
      let switchRan = false;
      const runAsyncSwitch = () => {
        if (switchRan) return;
        switchRan = true;
        if (state.instanceId !== instanceId || currentLang !== 'zh-CN') return;
        fastRestoreCachedChinese();
        scheduleChunkedBodyWalk();
      };
      if (!isSubframeContext && !document.hidden && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(runAsyncSwitch);
        setTimeout(runAsyncSwitch, 32);
      } else {
        setTimeout(runAsyncSwitch, 0);
      }
      return;
    } else {
      if (state.pruneTimer) {
        clearTimeout(state.pruneTimer);
        state.pruneTimer = null;
      }
      restoreNativeArrayMap();
      restoreAllToEnglish();
      state.translatedNodes.clear();
      state.translatedAttrElements.clear();
      syncObserverMode();
    }
    refreshLanguageSettingsPanelIfOpen();
  }

  window.__AGY_I18N__ = {

    handleUpdateEvent,
    checkForUpdates: () => sendUpdateAction('check'),
    isTitleTranslationEnabled,
    openLanguageSettings,
    showContextMenu,
    hideContextMenu,
    setTitleTranslationEnabled,
    syncConfigFromMain: (enabled) => {
      if (typeof enabled === 'boolean') {
        const prev = isTitleTranslationEnabled();
        try {
          window.localStorage.setItem(TITLE_TRANS_STORAGE_KEY, enabled ? '1' : '0');
        } catch (_) {}
        if (prev !== enabled && currentLang === 'zh-CN') {
          translateCache.clear();
          restoreAllToEnglish();
          state.nodeMap = new WeakMap();
          state.translatedNodes.clear();
          walkAndTranslate(document.body);
        }
      }
    },
    updateTitleCache: (entries) => {
      if (!entries || typeof entries !== 'object') return;
      const existing = window.__AGY_TITLE_CACHE__ || {};
      let hasDiff = false;
      const keys = Object.keys(entries);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (existing[k] !== entries[k]) {
          hasDiff = true;
          break;
        }
      }
      if (!hasDiff) return;
      window.__AGY_TITLE_CACHE__ = Object.assign(existing, entries);
      try {
        window.localStorage.setItem(TITLE_CACHE_STORAGE_KEY, JSON.stringify(window.__AGY_TITLE_CACHE__));
      } catch (_) {}
      if (currentLang === 'zh-CN' && isTitleTranslationEnabled()) {
        translateCache.clear();
        const sidebarList = document.querySelector('[data-testid="conversation-list-sidebar"]');
        if (sidebarList) {
          walkAndTranslate(sidebarList);
        } else {
          restoreAllToEnglish();
          state.nodeMap = new WeakMap();
          state.translatedNodes.clear();
          walkAndTranslate(document.body);
        }
      }
    },
    getLanguage: () => currentLang,
    setLanguage,
    isThinkingEffortTranslationEnabled,
    setThinkingEffortTranslationEnabled,
    toggle: () => setLanguage(currentLang === 'zh-CN' ? 'en-US' : 'zh-CN'),
    translate: (text) => translateText(text),
    formatPangu: (text) => formatPangu(text),
    apply: () => {
      cancelScheduledFlush();
      clearPendingQueues();
      customDict = getCustomDict();
      translateCache.clear();
      restoreAllToEnglish();
      state.nodeMap = new WeakMap();
      state.attrMap = new WeakMap();
      state.translatedNodes.clear();
      state.translatedAttrElements.clear();
      syncObserverMode();
      if (currentLang === 'zh-CN') {
        walkAndTranslate(document.body);
      } else {
        restoreNativeArrayMap();
      }
      mountToggleBadge();
      updateToggleBadge();
      if (currentLang === 'zh-CN') {
        sanitizeBrandAndWorkspaceHeaders();
      }
    },
    addCustomEntries: (entries) => {
      if (!entries || typeof entries !== 'object') return;
      const merged = Object.assign({}, getCustomDict(), entries);
      try {
        window.localStorage.setItem('antigravity.ui.customDict', JSON.stringify(merged));
      } catch (_) {}
      customDict = merged;
      translateCache.clear();
      if (currentLang === 'zh-CN') {
        walkAndTranslate(document.body);
      }
    },
    getStats: () => ({
      language: currentLang,
      builtInEntries: BUILT_IN_ENTRY_COUNT,
      regexRules: REGEX_RULES.length,
      customEntries: Object.keys(customDict).length,
      translatedTextNodes: state.translatedNodes.size
    }),
    teardown: () => {
      state.instanceId = -1;
      clearUpdateTimer();
      cancelScheduledFlush();
      clearPendingQueues();
      if (state.sidebarEnsureTimer) {
        clearTimeout(state.sidebarEnsureTimer);
        state.sidebarEnsureTimer = null;
      }
      if (state.pruneTimer) {
        clearTimeout(state.pruneTimer);
        state.pruneTimer = null;
      }
      if (state.observer) {
        try {
          state.observer.disconnect();
        } catch (_) {}
        state.observer = null;
      }
      try {
        deactivateLanguageSettings();
      } catch (_) {}
      restoreNativeArrayMap();
      restoreAllToEnglish();
      state.translatedNodes.clear();
      state.translatedAttrElements.clear();
      cleanupLegacySidebarUi();
      const removeIds = [
        SETTINGS_NAV_ITEM_ID,
        SETTINGS_PANEL_ID,
        SETTINGS_BTN_DOT_ID,
        'agy-zh-cn-style'
      ];
      for (let i = 0; i < removeIds.length; i++) {
        const el = document.getElementById(removeIds[i]);
        if (el && el.parentNode) {
          el.parentNode.removeChild(el);
        }
      }
      try {
        delete window.__AGY_I18N__;
      } catch (_) {
        window.__AGY_I18N__ = undefined;
      }
    }
  };

  function cleanupRemovedNode(node) {
    if (!node || (state.translatedNodes.size === 0 && state.translatedAttrElements.size === 0)) return;
    state.translatedNodes.delete(node);
    state.translatedAttrElements.delete(node);
  }

  function schedulePruneDisconnected() {
    if (state.translatedNodes.size === 0 && state.translatedAttrElements.size === 0) return;
    if (state.pruneTimer) return;
    state.pruneTimer = setTimeout(() => {
      state.pruneTimer = null;
      if (state.instanceId !== instanceId) return;
      state.translatedNodes.forEach((node) => {
        if (!node || !node.isConnected) {
          state.translatedNodes.delete(node);
        }
      });
      state.translatedAttrElements.forEach((el) => {
        if (!el || !el.isConnected) {
          state.translatedAttrElements.delete(el);
        }
      });
    }, 5000);
  }

  function scheduleEnsureSidebarButton() {
    if (state.sidebarEnsureTimer) return;
    state.sidebarEnsureTimer = setTimeout(() => {
      state.sidebarEnsureTimer = null;
      if (state.instanceId !== instanceId) return;
      if (document.getElementById('agy-zh-cn-sidebar-btn') || document.getElementById('agy-zh-cn-context-menu')) {
        cleanupLegacySidebarUi();
      }
      const dom = resolveSettingsDom();
      if (dom) {
        const navWrap = document.getElementById(SETTINGS_NAV_ITEM_ID);
        if (
          !navWrap ||
          navWrap.getAttribute('data-agy-ui-ver') !== SETTINGS_UI_VERSION ||
          navWrap.parentElement !== dom.navGroup ||
          navWrap.previousElementSibling !== dom.browserWrap
        ) {
          mountToggleBadge();
          return;
        }
        updateToggleBadge();
        return;
      }
      if (updateState.status === 'available' || document.getElementById(SETTINGS_BTN_DOT_ID)) {
        updateToggleBadge();
      }
    }, 250);
  }

  function syncObserverMode() {
    if (!document.body) return;
    if (state.observer) {
      try {
        state.observer.disconnect();
      } catch (_) {}
      state.observer = null;
    }

    if (currentLang === 'en-US') {
      if (isSubframeContext) {
        return;
      }
      const lightObserver = new MutationObserver((mutations) => {
        if (state.sidebarEnsureTimer) return;
        for (let i = 0; i < mutations.length; i++) {
          if (mutations[i].type === 'childList') {
            scheduleEnsureSidebarButton();
            return;
          }
        }
      });
      lightObserver.observe(document.body, {
        childList: true,
        subtree: true
      });
      state.observer = lightObserver;
      return;
    }

    const observer = new MutationObserver((mutations) => {
      let hasChildChange = false;
      let hasRemovals = false;
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        const target = m.target;
        if (
          target &&
          (isOwnPluginUiElement(target) ||
            (typeof target.closest === 'function' &&
              (target.closest('#' + SETTINGS_PANEL_ID) || target.closest('#' + SETTINGS_NAV_ITEM_ID))))
        ) {
          continue;
        }
        if (m.type === 'childList') {
          hasChildChange = true;
          if (m.removedNodes && m.removedNodes.length > 0) {
            hasRemovals = true;
            for (let r = 0; r < m.removedNodes.length; r++) {
              cleanupRemovedNode(m.removedNodes[r]);
            }
          }
          for (let j = 0; j < m.addedNodes.length; j++) {
            const added = m.addedNodes[j];
            if (!added) continue;
            const nt = added.nodeType;
            if (nt === 3) {
              const v = added.nodeValue;
              if (!state.nodeMap.has(added) && (!v || (!/[A-Za-z\uFFFD]/.test(v) && !customDict[v.trim()]))) {
                continue;
              }
              scheduleWalk(added);
              continue;
            }
            if (nt !== 1 && nt !== 11) continue;
            if (nt === 1) {
              if (
                SKIP_TAGS.has(added.tagName) ||
                isOwnPluginUiElement(added) ||
                added.id === 'ag-pulse-status-bar' ||
                added.hasAttribute('data-ag-pulse-bar')
              ) {
                continue;
              }
              if (
                added.hasAttribute('data-index') &&
                added.firstElementChild &&
                added.firstElementChild.classList &&
                added.firstElementChild.classList.contains('code-line')
              ) {
                const gutterBtn = added.querySelector('[data-testid="gutter-comment-button"]');
                if (gutterBtn) {
                  pendingAttrElements.add(gutterBtn);
                  scheduleRafFlush();
                }
                continue;
              }
            }
            scheduleWalk(added);
          }
        } else if (m.type === 'characterData') {
          if (target) {
            const rec = state.nodeMap.get(target);
            const v = target.nodeValue;
            if (rec) {
              if (v === rec.translated) continue;
            } else if (!v || (!/[A-Za-z\uFFFD]/.test(v) && !customDict[v.trim()])) {
              continue;
            }
          }
          scheduleWalk(target);
        } else if (m.type === 'attributes') {
          if (target && target.nodeType === 1 && !SKIP_TAGS.has(target.tagName) && !isOwnPluginUiElement(target)) {
            const attrRec = state.attrMap.get(target);
            const attrName = m.attributeName;
            if (
              attrRec &&
              attrName &&
              attrRec[attrName] &&
              target.getAttribute(attrName) === attrRec[attrName].translated
            ) {
              continue;
            }
            pendingAttrElements.add(target);
            scheduleRafFlush();
          }
        }
      }
      if (hasRemovals) {
        schedulePruneDisconnected();
      }
      if (hasChildChange) {
        scheduleEnsureSidebarButton();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTR_LIST
    });
    state.observer = observer;
  }

  function startObserver() {
    if (!document.body) {
      window.addEventListener(
        'DOMContentLoaded',
        () => {
          if (state.instanceId !== instanceId) return;
          startObserver();
        },
        { once: true }
      );
      return;
    }
    document.documentElement.lang = currentLang;
    mountToggleBadge();
    if (currentLang === 'zh-CN' && !deferInitWalk) {
      walkAndTranslate(document.body);
    }
    syncObserverMode();
  }

  const NOTIFICATION_MAP = {
    'Agent finished': 'Agent 已完成',
    'Subagent finished': '子 Agent 已完成',
    'Task finished': '任务已完成',
    'Finished': '已完成',
    'Agent finished.': 'Agent 已完成。',
    'Subagent finished.': '子 Agent 已完成。',
    'Task finished.': '任务已完成。',
    'Finished.': '已完成。',
    'Agent has finished': 'Agent 已完成',
    'Agent has finished.': 'Agent 已完成。',
    'The agent has finished': 'Agent 已完成',
    'The agent has finished.': 'Agent 已完成。',
    'The agent has questions for you:': 'Agent 提问：',
    'The agent has a question for you:': 'Agent 提问：',
    'Click to respond to the questions.': '点击回复',
    'Click to respond to the question.': '点击回复',
    'Requesting your permission:': '请求权限：',
    'Action requires your attention': '需要确认',
    'The agent is waiting for your input.': 'Agent 等待输入'
  };

  function translateNotificationText(text) {
    if (currentLang !== 'zh-CN') return text;
    if (!text || typeof text !== "string") return text;
    const s = text.trim();
    if (!s) return text;

    if (NOTIFICATION_MAP[s]) return NOTIFICATION_MAP[s];

    if (/^(?:The\s+)?Agent finished:\s*/i.test(s)) {
      const rest = s.replace(/^(?:The\s+)?Agent finished:\s*/i, "").trim();
      const titleCache = (currentLang === 'zh-CN' && isTitleTranslationEnabled()) ? (window.__AGY_TITLE_CACHE__ || {}) : {};
      const transRest = titleCache[rest] || translateText(rest) || rest;
      return `Agent 已完成：${transRest}`;
    }
    if (/^(?:The\s+)?Subagent finished:\s*/i.test(s)) {
      const rest = s.replace(/^(?:The\s+)?Subagent finished:\s*/i, "").trim();
      const titleCache = (currentLang === 'zh-CN' && isTitleTranslationEnabled()) ? (window.__AGY_TITLE_CACHE__ || {}) : {};
      const transRest = titleCache[rest] || translateText(rest) || rest;
      return `子 Agent 已完成：${transRest}`;
    }
    if (/^(?:The\s+)?Task finished:\s*/i.test(s)) {
      const rest = s.replace(/^(?:The\s+)?Task finished:\s*/i, "").trim();
      return `任务已完成：${rest}`;
    }
    if (/^Finished:\s*/i.test(s)) {
      const rest = s.replace(/^Finished:\s*/i, "").trim();
      return `已完成：${rest}`;
    }
    if (/^(?:The\s+)?Agent finished\s*(?:\.|$)/i.test(s)) {
      return s.endsWith(".") ? "Agent 已完成。" : "Agent 已完成";
    }
    if (/^(?:The\s+)?Subagent finished\s*(?:\.|$)/i.test(s)) {
      return s.endsWith(".") ? "子 Agent 已完成。" : "子 Agent 已完成";
    }
    if (/^(?:The\s+)?Task finished\s*(?:\.|$)/i.test(s)) {
      return s.endsWith(".") ? "任务已完成。" : "任务已完成";
    }
    if (/^Finished\s*(?:\.|$)/i.test(s)) {
      return s.endsWith(".") ? "已完成。" : "已完成";
    }
    if (/^Agent finished in\s*(.+?)\.?$/i.test(s)) {
      const m = s.match(/^Agent finished in\s*(.+?)\.?$/i);
      const dur = translateDuration(m[1]);
      return `Agent 已完成，耗时 ${dur}`;
    }
    if (/^Subagent finished in\s*(.+?)\.?$/i.test(s)) {
      const m = s.match(/^Subagent finished in\s*(.+?)\.?$/i);
      const dur = translateDuration(m[1]);
      return `子 Agent 已完成，耗时 ${dur}`;
    }

    return translateText(s) || text;
  }

  window.__AGY_TRANSLATE_NOTIFICATION__ = translateNotificationText;

  function hookNotification() {
    if (typeof window === "undefined" || isSubframeContext) return;

    // 1. Hook window.nativeNotifications (Antigravity 专有系统桌面通知 API)
    function setupNativeNotificationsHook() {
      try {
        if (!window.nativeNotifications || typeof window.nativeNotifications.send !== "function") return false;
        if (window.nativeNotifications.__agySendHooked) return true;

        const origNativeSend = window.nativeNotifications.send;
        window.nativeNotifications.send = function (options) {
          const i18n = window.__AGY_I18N__;
          const activeLang = i18n && typeof i18n.getLanguage === "function" ? i18n.getLanguage() : currentLang;
          const translator = window.__AGY_TRANSLATE_NOTIFICATION__ || translateNotificationText;
          if (activeLang === "zh-CN" && options && typeof options === "object") {
            const copy = Object.assign({}, options);
            if (typeof copy.title === "string") {
              copy.title = translator(copy.title);
            }
            if (typeof copy.body === "string") {
              copy.body = translator(copy.body);
            }
            return origNativeSend.call(this, copy);
          }
          return origNativeSend.apply(this, arguments);
        };
        window.nativeNotifications.__agySendHooked = true;
        return true;
      } catch (_) {
        return false;
      }
    }

    if (!setupNativeNotificationsHook()) {
      let tries = 0;
      const interval = setInterval(() => {
        if (state.instanceId !== instanceId) {
          clearInterval(interval);
          return;
        }
        tries++;
        if (setupNativeNotificationsHook() || tries > 60) {
          clearInterval(interval);
        }
      }, 300);
    }

    // 2. Hook 标准 window.Notification
    let nativeNotif = window.__AGY_REAL_NATIVE_NOTIF__;
    if (!nativeNotif && window.Notification && !window.Notification.__agyProxyHooked) {
      nativeNotif = window.Notification;
      window.__AGY_REAL_NATIVE_NOTIF__ = nativeNotif;
    }

    if (window.Notification && nativeNotif && !window.Notification.__agyProxyHooked) {
      try {
        const proxy = new Proxy(nativeNotif, {
          construct(target, [title, options]) {
            const i18n = window.__AGY_I18N__;
            const activeLang = i18n && typeof i18n.getLanguage === "function" ? i18n.getLanguage() : currentLang;
            const translator = window.__AGY_TRANSLATE_NOTIFICATION__ || translateNotificationText;
            if (activeLang === "zh-CN") {
              const transTitle = translator(title);
              const transOpts = options && typeof options === "object" ? Object.assign({}, options) : options;
              if (transOpts && typeof transOpts.body === "string") {
                transOpts.body = translator(transOpts.body);
              }
              return Reflect.construct(target, [transTitle, transOpts]);
            }
            return Reflect.construct(target, [title, options]);
          }
        });

        proxy.__agyProxyHooked = true;
        window.Notification = proxy;
      } catch (_) {}
    }
  }

  function hookNativeContextMenuInRenderer() {
    if (!window.__AGY_ORIG_ARRAY_MAP__) {
      window.__AGY_ORIG_ARRAY_MAP__ = Array.prototype.map;
    }
    const origArrayMap = window.__AGY_ORIG_ARRAY_MAP__;
    restoreNativeArrayMap();

    if (state.contextMenuHandler) {
      try {
        window.removeEventListener('contextmenu', state.contextMenuHandler, true);
      } catch (_) {}
      state.contextMenuHandler = null;
    }

    function wrappedArrayMap(callback, thisArg) {
      const result = origArrayMap.call(this, callback, thisArg);
      const i18n = window.__AGY_I18N__;
      if (
        i18n &&
        typeof i18n.getLanguage === 'function' &&
        i18n.getLanguage() === 'zh-CN' &&
        Array.isArray(result) &&
        result.length > 0 &&
        result.length <= 50
      ) {
        for (let i = 0; i < result.length; i++) {
          const item = result[i];
          if (
            item &&
            typeof item === 'object' &&
            typeof item.label === 'string' &&
            item.label.trim() &&
            ('id' in item || 'type' in item || 'accelerator' in item || 'enabled' in item || 'disabled' in item)
          ) {
            const trans = i18n.translate(item.label);
            if (trans) {
              item.label = trans;
            }
          }
        }
      }
      return result;
    }

    const onContextMenu = () => {
      if (currentLang !== 'zh-CN') return;
      Array.prototype.map = wrappedArrayMap;
      if (state.contextMenuRestoreTimer) {
        clearTimeout(state.contextMenuRestoreTimer);
      }
      state.contextMenuRestoreTimer = setTimeout(() => {
        state.contextMenuRestoreTimer = null;
        if (Array.prototype.map === wrappedArrayMap) {
          Array.prototype.map = origArrayMap;
        }
      }, 80);
    };

    state.contextMenuHandler = onContextMenu;
    window.addEventListener('contextmenu', onContextMenu, true);
  }

  hookNotification();
  hookNativeContextMenuInRenderer();
  startObserver();
})();
