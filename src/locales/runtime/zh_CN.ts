import type { RuntimeTranslationDict } from "./en"

export const zh_CNRuntime: RuntimeTranslationDict = {
  common: {
    appName: "Browse Assist"
  },
  content: {
    copied: {
      linkText: "已复制链接文本",
      cleanLink: "已复制纯净链接",
      markdown: "已复制 Markdown",
      cleanPageUrl: "已复制纯净页面 URL",
      pageMarkdown: "已复制页面 Markdown",
      quote: "已复制引用",
      text: "已复制文本",
      imageLink: "已复制图片链接",
      linkUrl: "已复制链接 URL"
    },
    fabMenu: {
      movePosition: "移动位置",
      openSettings: "打开设置",
      hideOnTab: "在当前标签页隐藏",
      disableFeature: "关闭{{feature}}",
      disablePipHoverButton: "关闭 PiP 悬浮按钮",
      dragHint: "移动至边缘并点击放置 • 按 Esc 取消",
      quickDragHint: "拖至边缘并松开右键放置 • 按 Esc 取消",
      positionSaved: "位置已保存",
      hiddenOnTab: "已在当前标签页隐藏{{feature}}"
    }
  },
  siteRules: {
    siteOffBadge: "当前站点已禁用",
    siteOffQuickHubTip: "已在当前站点被站点规则禁用"
  },
  features: {
    allowRightClick: {
      toastEnabled: "已启用右键",
      toastDisabled: "已禁用右键",
      currentTab: "当前标签页"
    },
    contextMenuActions: {
      copyLinkText: "复制链接文本",
      cleanLinkCopy: "复制纯净链接",
      markdownLinkCopy: "复制为 Markdown 链接",
      copyCleanPageUrl: "复制纯净页面 URL",
      copyPageMarkdown: "复制页面为 Markdown",
      copySelectionQuote: "复制选中内容为引用"
    },
    superDrag: {
      logic: {
        types: {
          search: "搜索",
          image: "图片",
          link: "链接"
        },
        dropOpenBackground: "松开以在后台打开{{type}}",
        shortOpenBackground: "{{type}} (后台)",
        dropOpenActive: "松开以在新标签页打开{{type}}",
        shortOpenActive: "{{type}} (新标签页)",
        dropOpenWindow: "松开以在新窗口打开{{type}}",
        shortOpenWindow: "{{type}} (新窗口)",
        dropOpenIncognito: "松开以在无痕窗口打开{{type}}",
        shortOpenIncognito: "{{type}} (无痕)",
        dropCopyLinkText: "松开以复制链接文本",
        shortCopyLinkText: "复制文本",
        dropCopyMarkdown: "松开以复制 Markdown",
        shortCopyMarkdown: "复制 Markdown",
        dropSearchImage: "松开以搜索图片",
        shortSearchImage: "搜索图片",
        dropCopyText: "松开以复制文本",
        shortCopyText: "复制文本",
        dropCopyImageLink: "松开以复制图片链接",
        shortCopyImageLink: "复制图片链接",
        dropCopyLinkUrl: "松开以复制链接 URL",
        shortCopyLinkUrl: "复制链接",
        noAction: "无操作",
        releaseToCancel: "松开取消",
        exceededMax: "超出最大距离 (松开取消)"
      }
    },
    quickScroll: {
      title: "快速滚动按钮",
      logic: {
        scrollToTop: "滚动到顶部",
        scrollToBottom: "滚动到底部",
        returnToPrevious: "返回之前的位置",
        panScrollZone: "平移自动滚动区域"
      }
    },
    mouseZoom: {
      logic: {
        pageZoom: "页面缩放"
      }
    },
    pictureInPicture: {
      title: "通用画中画 (PiP)",
      logic: {
        watchInPip: "在画中画中观看",
        exitedPip: "已退出画中画",
        enteredPip: "已进入画中画",
        notSupported: "当前浏览器不支持画中画",
        cannotEnter: "无法进入画中画",
        noVideoFound: "页面上未找到视频"
      },
      background: {
        playing: "画中画播放中: {{title}}",
        untitledVideo: "视频"
      }
    },
    videoWheelControl: {
      logic: {
        muted: "已静音",
        fullscreen: "全屏",
        exitFullscreen: "退出全屏",
        frameCopied: "已复制帧画面！",
        captureFailed: "截图失败",
        clipboardDenied: "剪贴板权限被拒",
        corsProtected: "受 CORS 保护",
        frameStep: "帧 {{sign}} ({{time}})",
        boost: "⚡ {{rate}}x 加速"
      }
    },
    colorPicker: {
      logic: {
        copiedColor: "已复制颜色",
        notSupported: "当前页面或浏览器不支持 EyeDropper",
        pickedAndCopied: "已拾取并复制颜色",
        picked: "已拾取颜色",
        couldNotOpen: "无法打开取色器",
        permissionRequired: "需要用户交互或未获得权限",
        palette: {
          pickedColor: "已拾取颜色",
          close: "关闭",
          copyHex: "复制 HEX",
          copyRgb: "复制 RGB",
          copyHsl: "复制 HSL"
        }
      }
    },
    elementToys: {
      toolbar: {
        title: "元素工具",
        zap: "移除",
        zapTip: "移除：点击从 DOM 中删除元素",
        edit: "编辑",
        editTip: "编辑文本：点击任意文字即可内联编辑",
        move: "移动",
        moveActiveTip: "移动工具已激活 (按 +/- 调整父级范围)",
        moveTip: "移动：点击启用移动模式 (Flow / Free)",
        moveLabel: "移动 ({{mode}})",
        flow: "Flow",
        flowTip: "Flow 模式：在 DOM 布局中重排并推动其他元素",
        free: "Free",
        freeTip: "Free 模式：自由变换位置，不改变原有布局",
        hide: "隐藏",
        hideTip: "隐藏：点击软隐藏元素，不影响页面排版",
        undo: "撤销",
        undoTip: "撤销上一步操作 (Ctrl+Z)",
        settings: "设置",
        settingsTip: "打开元素工具设置",
        exit: "退出",
        exitTip: "退出元素工具 (Esc)"
      },
      overlay: {
        clickToZap: "点击移除",
        clickToEdit: "点击编辑文本",
        dragBody: "拖动主体以{{type}} • 拖动边角以调整大小",
        clickToHide: "点击隐藏"
      },
      logic: {
        zapped: "已移除元素！",
        hidden: "已隐藏元素",
        resized: "已调整元素大小",
        textUpdated: "文本已更新",
        undone: "操作已撤销",
        undoneDetail: "已撤销 {{action}}",
        closed: "已关闭元素工具",
        active: "元素工具已启用",
        activeDetail: "从顶部工具栏选择工具 • 按 Esc 退出",
        scope: "范围: <{{tag}}>",
        scopeDetail: "层级 +{{depth}} (按 - 缩小)",
        scrollUnfrozen: "已解锁页面滚动",
        scrollUnfrozenDetail: "已恢复 overflow: auto"
      }
    },
    quickHub: {
      title: "快捷中心",
      settings: {
        actions: {
          pipTitle: "在画中画中观看视频",
          colorPickerTitle: "从屏幕拾取颜色",
          elementToysTitle: "元素工具",
          scrollTopTitle: "滚动到顶部",
          scrollBottomTitle: "滚动到底部",
          resetZoomTitle: "重置页面缩放",
          cleanUrlTitle: "复制纯净 URL",
          allowRightClickTitle: "允许右键",
          copyMarkdownTitle: "复制页面 Markdown",
          videoScreenshotTitle: "截取视频画面"
        }
      },
      logic: {
        noToolsActive: "暂无可用工具，请在 Browse Assist 弹窗中启用功能。",
        triggerTooltip: "快捷中心 (快捷工具)",
        triggerAria: "快捷中心",
        cleanUrlCopied: "已复制纯净 URL",
        markdownCopied: "已复制页面 Markdown",
        noVideoFound: "当前页面未找到可截取的视频",
        siteRulesAdd: "有干扰？添加规则",
        siteRulesAddTip: "某项功能影响了当前页面体验？添加站点规则。",
        siteRulesActive: "已启用规则 ({{count}})",
        siteRulesActiveTip: "查看或编辑当前站点的规则。"
      }
    }
  }
}
