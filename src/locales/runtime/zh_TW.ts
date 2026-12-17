import type { RuntimeTranslationDict } from "./en"

export const zh_TWRuntime: RuntimeTranslationDict = {
  common: {
    appName: "Browse Assist"
  },
  content: {
    copied: {
      linkText: "已複製連結文字",
      cleanLink: "已複製純淨連結",
      markdown: "已複製 Markdown",
      cleanPageUrl: "已複製純淨頁面 URL",
      pageMarkdown: "已複製頁面 Markdown",
      quote: "已複製引言",
      text: "已複製文字",
      imageLink: "已複製圖片連結",
      linkUrl: "已複製連結 URL"
    },
    fabMenu: {
      movePosition: "移動位置",
      openSettings: "開啟設定",
      hideOnTab: "在目前分頁隱藏",
      disableFeature: "停用{{feature}}",
      disablePipHoverButton: "停用 PiP 懸浮按鈕",
      dragHint: "移至邊緣並點擊放置 • 按 Esc 取消",
      quickDragHint: "拖曳至邊緣並放開右鍵放置 • 按 Esc 取消",
      positionSaved: "位置已儲存",
      hiddenOnTab: "已在目前分頁隱藏{{feature}}"
    }
  },
  siteRules: {
    siteOffBadge: "目前網站已停用",
    siteOffQuickHubTip: "已在目前網站被網站規則停用"
  },
  features: {
    allowRightClick: {
      toastEnabled: "已啟用右鍵",
      toastDisabled: "已停用右鍵",
      currentTab: "目前分頁"
    },
    contextMenuActions: {
      copyLinkText: "複製連結文字",
      cleanLinkCopy: "複製純淨連結",
      markdownLinkCopy: "複製為 Markdown 連結",
      copyCleanPageUrl: "複製純淨頁面 URL",
      copyPageMarkdown: "複製頁面為 Markdown",
      copySelectionQuote: "複製選取內容為引言"
    },
    superDrag: {
      logic: {
        types: {
          search: "搜尋",
          image: "圖片",
          link: "連結"
        },
        dropOpenBackground: "放開以在背景開啟{{type}}",
        shortOpenBackground: "{{type}} (背景)",
        dropOpenActive: "放開以在新分頁開啟{{type}}",
        shortOpenActive: "{{type}} (新分頁)",
        dropOpenWindow: "放開以在新視窗開啟{{type}}",
        shortOpenWindow: "{{type}} (新視窗)",
        dropOpenIncognito: "放開以在無痕視窗開啟{{type}}",
        shortOpenIncognito: "{{type}} (無痕)",
        dropCopyLinkText: "放開以複製連結文字",
        shortCopyLinkText: "複製文字",
        dropCopyMarkdown: "放開以複製 Markdown",
        shortCopyMarkdown: "複製 Markdown",
        dropSearchImage: "放開以搜尋圖片",
        shortSearchImage: "搜尋圖片",
        dropCopyText: "放開以複製文字",
        shortCopyText: "複製文字",
        dropCopyImageLink: "放開以複製圖片連結",
        shortCopyImageLink: "複製圖片連結",
        dropCopyLinkUrl: "放開以複製連結 URL",
        shortCopyLinkUrl: "複製連結",
        noAction: "無動作",
        releaseToCancel: "放開取消",
        exceededMax: "超出最大距離 (放開取消)"
      }
    },
    quickScroll: {
      title: "快速捲動按鈕",
      logic: {
        scrollToTop: "捲動到頂部",
        scrollToBottom: "捲動到底部",
        returnToPrevious: "返回先前的位置",
        panScrollZone: "平移自動捲動區域"
      }
    },
    mouseZoom: {
      logic: {
        pageZoom: "頁面縮放"
      }
    },
    pictureInPicture: {
      title: "通用子母畫面 (PiP)",
      logic: {
        watchInPip: "在子母畫面中觀看",
        exitedPip: "已結束子母畫面",
        enteredPip: "已進入子母畫面",
        notSupported: "目前瀏覽器不支援子母畫面",
        cannotEnter: "無法進入子母畫面",
        noVideoFound: "頁面上找不到影片"
      },
      background: {
        playing: "子母畫面播放中: {{title}}",
        untitledVideo: "影片"
      }
    },
    videoWheelControl: {
      logic: {
        muted: "已靜音",
        fullscreen: "全螢幕",
        exitFullscreen: "結束全螢幕",
        frameCopied: "已複製影格畫面！",
        captureFailed: "截圖失敗",
        clipboardDenied: "剪貼簿權限被拒",
        corsProtected: "受 CORS 保護",
        frameStep: "影格 {{sign}} ({{time}})",
        boost: "⚡ {{rate}}x 加速"
      }
    },
    colorPicker: {
      logic: {
        copiedColor: "已複製色彩",
        notSupported: "目前頁面或瀏覽器不支援 EyeDropper",
        pickedAndCopied: "已擷取並複製色彩",
        picked: "已擷取色彩",
        couldNotOpen: "無法開啟取色器",
        permissionRequired: "需要使用者互動或未取得權限",
        palette: {
          pickedColor: "已擷取色彩",
          close: "關閉",
          copyHex: "複製 HEX",
          copyRgb: "複製 RGB",
          copyHsl: "複製 HSL"
        }
      }
    },
    elementToys: {
      toolbar: {
        title: "元素工具",
        zap: "移除",
        zapTip: "移除：點擊從 DOM 中刪除元素",
        edit: "編輯",
        editTip: "編輯文字：點擊任意文字即可內聯編輯",
        move: "移動",
        moveActiveTip: "移動工具已啟用 (按 +/- 調整父級範圍)",
        moveTip: "移動：點擊啟用移動模式 (Flow / Free)",
        moveLabel: "移動 ({{mode}})",
        flow: "Flow",
        flowTip: "Flow 模式：在 DOM 版面中重排並推動其他元素",
        free: "Free",
        freeTip: "Free 模式：自由變換位置，不改變原有版面",
        hide: "隱藏",
        hideTip: "隱藏：點擊軟隱藏元素，不影響頁面排版",
        undo: "復原",
        undoTip: "復原上一步操作 (Ctrl+Z)",
        settings: "設定",
        settingsTip: "開啟元素工具設定",
        exit: "離開",
        exitTip: "離開元素工具 (Esc)"
      },
      overlay: {
        clickToZap: "點擊移除",
        clickToEdit: "點擊編輯文字",
        dragBody: "拖曳主體以{{type}} • 拖曳邊角以調整大小",
        clickToHide: "點擊隱藏"
      },
      logic: {
        zapped: "已移除元素！",
        hidden: "已隱藏元素",
        resized: "已調整元素大小",
        textUpdated: "文字已更新",
        undone: "操作已復原",
        undoneDetail: "已復原 {{action}}",
        closed: "已關閉元素工具",
        active: "元素工具已啟用",
        activeDetail: "從頂部工具列選擇工具 • 按 Esc 離開",
        scope: "範圍: <{{tag}}>",
        scopeDetail: "層級 +{{depth}} (按 - 縮小)",
        scrollUnfrozen: "已解鎖頁面捲動",
        scrollUnfrozenDetail: "已恢復 overflow: auto"
      }
    },
    quickHub: {
      title: "快捷中心",
      settings: {
        actions: {
          pipTitle: "在子母畫面中觀看影片",
          colorPickerTitle: "從螢幕擷取色彩",
          elementToysTitle: "元素工具",
          scrollTopTitle: "捲動到頂部",
          scrollBottomTitle: "捲動到底部",
          resetZoomTitle: "重設頁面縮放",
          cleanUrlTitle: "複製純淨 URL",
          allowRightClickTitle: "允許右鍵",
          copyMarkdownTitle: "複製頁面 Markdown",
          videoScreenshotTitle: "擷取影片畫面"
        }
      },
      logic: {
        noToolsActive: "尚無可用工具，請在 Browse Assist 彈出視窗中啟用功能。",
        triggerTooltip: "快捷中心 (快捷工具)",
        triggerAria: "快捷中心",
        cleanUrlCopied: "已複製純淨 URL",
        markdownCopied: "已複製頁面 Markdown",
        noVideoFound: "目前頁面找不到可擷取的影片",
        siteRulesAdd: "有干擾？新增規則",
        siteRulesAddTip: "某項功能影響了目前頁面體驗？新增網站規則。",
        siteRulesActive: "已啟用規則 ({{count}})",
        siteRulesActiveTip: "檢視或編輯目前網站的規則。"
      }
    }
  }
}
