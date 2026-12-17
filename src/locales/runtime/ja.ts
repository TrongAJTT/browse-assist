import type { RuntimeTranslationDict } from "./en"

export const jaRuntime: RuntimeTranslationDict = {
  common: {
    appName: "Browse Assist"
  },
  content: {
    copied: {
      linkText: "リンクテキストをコピーしました",
      cleanLink: "クリーンリンクをコピーしました",
      markdown: "Markdown をコピーしました",
      cleanPageUrl: "クリーンなページ URL をコピーしました",
      pageMarkdown: "ページを Markdown でコピーしました",
      quote: "引用をコピーしました",
      text: "テキストをコピーしました",
      imageLink: "画像リンクをコピーしました",
      linkUrl: "リンク URL をコピーしました"
    },
    fabMenu: {
      movePosition: "位置を移動",
      openSettings: "設定を開く",
      hideOnTab: "このタブで非表示",
      disableFeature: "{{feature}}を無効化",
      disablePipHoverButton: "PiP ホバーボタンを無効化",
      dragHint: "端にカーソルを合わせてクリックで配置 • Esc でキャンセル",
      quickDragHint: "端へドラッグして右クリックを離すと配置 • Esc でキャンセル",
      positionSaved: "位置を保存しました",
      hiddenOnTab: "このタブで{{feature}}を非表示にしました"
    }
  },
  siteRules: {
    siteOffBadge: "このサイトで停止",
    siteOffQuickHubTip: "サイトルールによりこのサイトで無効化されています"
  },
  features: {
    allowRightClick: {
      toastEnabled: "右クリックを有効にしました",
      toastDisabled: "右クリックを無効にしました",
      currentTab: "現在のタブ"
    },
    contextMenuActions: {
      copyLinkText: "リンクテキストをコピー",
      cleanLinkCopy: "クリーンリンクをコピー",
      markdownLinkCopy: "Markdown 形式でリンクをコピー",
      copyCleanPageUrl: "クリーンなページ URL をコピー",
      copyPageMarkdown: "ページを Markdown でコピー",
      copySelectionQuote: "選択範囲を引用としてコピー"
    },
    superDrag: {
      logic: {
        types: {
          search: "検索",
          image: "画像",
          link: "リンク"
        },
        dropOpenBackground: "ドロップして {{type}} を背景で開く",
        shortOpenBackground: "{{type}} (背景タブ)",
        dropOpenActive: "ドロップして {{type}} を新しいタブで開く",
        shortOpenActive: "{{type}} (新しいタブ)",
        dropOpenWindow: "ドロップして {{type}} を新規ウィンドウで開く",
        shortOpenWindow: "{{type}} (新規ウィンドウ)",
        dropOpenIncognito: "ドロップして {{type}} をシークレットで開く",
        shortOpenIncognito: "{{type}} (シークレット)",
        dropCopyLinkText: "ドロップしてリンクテキストをコピー",
        shortCopyLinkText: "テキストコピー",
        dropCopyMarkdown: "ドロップして Markdown をコピー",
        shortCopyMarkdown: "Markdown コピー",
        dropSearchImage: "ドロップして画像を検索",
        shortSearchImage: "画像検索",
        dropCopyText: "ドロップしてテキストをコピー",
        shortCopyText: "テキストコピー",
        dropCopyImageLink: "ドロップして画像リンクをコピー",
        shortCopyImageLink: "画像リンクコピー",
        dropCopyLinkUrl: "ドロップしてリンク URL をコピー",
        shortCopyLinkUrl: "URL コピー",
        noAction: "操作なし",
        releaseToCancel: "離してキャンセル",
        exceededMax: "最大距離を超過 (離してキャンセル)"
      }
    },
    quickScroll: {
      title: "クイックスクロールボタン",
      logic: {
        scrollToTop: "先頭へスクロール",
        scrollToBottom: "末尾へスクロール",
        returnToPrevious: "前の位置に戻る",
        panScrollZone: "パンオートスクロール領域"
      }
    },
    mouseZoom: {
      logic: {
        pageZoom: "ページズーム"
      }
    },
    pictureInPicture: {
      title: "ピクチャーインピクチャー (PiP)",
      logic: {
        watchInPip: "Picture-in-Picture で視聴",
        exitedPip: "Picture-in-Picture を終了しました",
        enteredPip: "Picture-in-Picture を開始しました",
        notSupported: "このブラウザは PiP に対応していません",
        cannotEnter: "Picture-in-Picture を開始できません",
        noVideoFound: "ページ上に動画が見つかりません"
      },
      background: {
        playing: "PiP で再生中: {{title}}",
        untitledVideo: "動画"
      }
    },
    videoWheelControl: {
      logic: {
        muted: "ミュート",
        fullscreen: "全画面",
        exitFullscreen: "全画面を終了",
        frameCopied: "フレームをコピーしました！",
        captureFailed: "キャプチャ失敗",
        clipboardDenied: "クリップボード拒否",
        corsProtected: "CORS 保護されています",
        frameStep: "フレーム {{sign}} ({{time}})",
        boost: "⚡ {{rate}}x ブースト"
      }
    },
    colorPicker: {
      logic: {
        copiedColor: "色をコピーしました",
        notSupported: "このページ/ブラウザでは EyeDropper に対応していません",
        pickedAndCopied: "色を取得してコピーしました",
        picked: "色を取得しました",
        couldNotOpen: "カラーピッカーを開けませんでした",
        permissionRequired: "ユーザー操作が必要か許可されていません",
        palette: {
          pickedColor: "取得した色",
          close: "閉じる",
          copyHex: "HEX をコピー",
          copyRgb: "RGB をコピー",
          copyHsl: "HSL をコピー"
        }
      }
    },
    elementToys: {
      toolbar: {
        title: "要素ツール",
        zap: "削除",
        zapTip: "削除: クリックして要素を DOM から消去",
        edit: "編集",
        editTip: "テキスト編集: クリックしてその場でテキスト編集",
        move: "移動",
        moveActiveTip: "移動ツール有効 (+/- で親要素範囲を調整)",
        moveTip: "移動: クリックして移動モード (Flow / Free) を有効化",
        moveLabel: "移動 ({{mode}})",
        flow: "Flow",
        flowTip: "Flow モード: DOM レイアウト内で並べ替え、他の要素を押し出します",
        free: "Free",
        freeTip: "Free モード: レイアウトを変えずに自由配置します",
        hide: "非表示",
        hideTip: "非表示: クリックしてレイアウトを崩さず隠します",
        undo: "元に戻す",
        undoTip: "直前の操作を元に戻す (Ctrl+Z)",
        settings: "設定",
        settingsTip: "要素ツールの設定を開く",
        exit: "終了",
        exitTip: "要素ツールを終了 (Esc)"
      },
      overlay: {
        clickToZap: "クリックで削除",
        clickToEdit: "クリックでテキスト編集",
        dragBody: "本体ドラッグで{{type}} • 角ドラッグでサイズ変更",
        clickToHide: "クリックで非表示"
      },
      logic: {
        zapped: "要素を削除しました！",
        hidden: "要素を非表示にしました",
        resized: "サイズを変更しました",
        textUpdated: "テキストを更新しました",
        undone: "操作を元に戻しました",
        undoneDetail: "{{action}} を取り消しました",
        closed: "要素ツールを閉じました",
        active: "要素ツール有効",
        activeDetail: "上のツールバーから選択 • Esc で終了",
        scope: "対象: <{{tag}}>",
        scopeDetail: "階層 +{{depth}} (- で縮小)",
        scrollUnfrozen: "ページスクロールを解除しました",
        scrollUnfrozenDetail: "overflow: auto を復元しました"
      }
    },
    quickHub: {
      title: "クイックハブ",
      settings: {
        actions: {
          pipTitle: "動画を PiP で視聴",
          colorPickerTitle: "画面から色を取得",
          elementToysTitle: "要素ツール",
          scrollTopTitle: "先頭へスクロール",
          scrollBottomTitle: "末尾へスクロール",
          resetZoomTitle: "ページズームをリセット",
          cleanUrlTitle: "クリーン URL をコピー",
          allowRightClickTitle: "右クリック許可",
          copyMarkdownTitle: "ページを Markdown でコピー",
          videoScreenshotTitle: "動画フレームをキャプチャ"
        }
      },
      logic: {
        noToolsActive: "有効なツールがありません。Browse Assist ポップアップで有効にしてください。",
        triggerTooltip: "クイックハブ (クイックツール)",
        triggerAria: "クイックハブ",
        cleanUrlCopied: "クリーン URL をコピーしました",
        markdownCopied: "ページの Markdown をコピーしました",
        noVideoFound: "このページに再生可能な動画が見つかりません",
        siteRulesAdd: "不具合？ルールを追加",
        siteRulesAddTip: "このページで機能が干渉していますか？サイトルールを追加します。",
        siteRulesActive: "適用中のルール ({{count}})",
        siteRulesActiveTip: "このサイトに適用中のルールを表示・編集します。"
      }
    }
  }
}
