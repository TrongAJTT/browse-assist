import type { RuntimeTranslationDict } from "./en"

export const koRuntime: RuntimeTranslationDict = {
  common: {
    appName: "Browse Assist"
  },
  content: {
    copied: {
      linkText: "링크 텍스트 복사됨",
      cleanLink: "깔끔한 링크 복사됨",
      markdown: "마크다운 복사됨",
      cleanPageUrl: "깔끔한 페이지 URL 복사됨",
      pageMarkdown: "페이지 마크다운 복사됨",
      quote: "인용구 복사됨",
      text: "텍스트 복사됨",
      imageLink: "이미지 링크 복사됨",
      linkUrl: "링크 URL 복사됨"
    },
    fabMenu: {
      movePosition: "위치 이동",
      openSettings: "설정 열기",
      hideOnTab: "이 탭에서 숨기기",
      disableFeature: "{{feature}} 끄기",
      disablePipHoverButton: "PiP 호버 버튼 끄기",
      dragHint: "가장자리로 이동 후 클릭하여 배치 • Esc로 취소",
      quickDragHint: "가장자리로 드래그 후 우클릭을 놓아 배치 • Esc로 취소",
      positionSaved: "위치가 저장되었습니다",
      hiddenOnTab: "이 탭에서 {{feature}} 숨김"
    }
  },
  siteRules: {
    siteOffBadge: "사이트 끔",
    siteOffQuickHubTip: "사이트 규칙에 의해 이 사이트에서 비활성화됨"
  },
  features: {
    allowRightClick: {
      toastEnabled: "우클릭 활성화됨",
      toastDisabled: "우클릭 비활성화됨",
      currentTab: "현재 탭"
    },
    contextMenuActions: {
      copyLinkText: "링크 텍스트 복사",
      cleanLinkCopy: "깔끔한 링크 복사",
      markdownLinkCopy: "마크다운으로 링크 복사",
      copyCleanPageUrl: "깔끔한 페이지 URL 복사",
      copyPageMarkdown: "페이지를 마크다운으로 복사",
      copySelectionQuote: "선택 영역을 인용구로 복사"
    },
    superDrag: {
      logic: {
        types: {
          search: "검색",
          image: "이미지",
          link: "링크"
        },
        dropOpenBackground: "놓아서 {{type}} 열기 (백그라운드)",
        shortOpenBackground: "{{type}} (백그라운드)",
        dropOpenActive: "놓아서 {{type}} 열기 (새 탭)",
        shortOpenActive: "{{type}} (새 탭)",
        dropOpenWindow: "놓아서 {{type}} 열기 (새 창)",
        shortOpenWindow: "{{type}} (새 창)",
        dropOpenIncognito: "놓아서 {{type}} 열기 (시크릿 창)",
        shortOpenIncognito: "{{type}} (시크릿 창)",
        dropCopyLinkText: "놓아서 링크 텍스트 복사",
        shortCopyLinkText: "텍스트 복사",
        dropCopyMarkdown: "놓아서 마크다운 복사",
        shortCopyMarkdown: "마크다운 복사",
        dropSearchImage: "놓아서 이미지 검색",
        shortSearchImage: "이미지 검색",
        dropCopyText: "놓아서 텍스트 복사",
        shortCopyText: "텍스트 복사",
        dropCopyImageLink: "놓아서 이미지 링크 복사",
        shortCopyImageLink: "이미지 링크 복사",
        dropCopyLinkUrl: "놓아서 링크 URL 복사",
        shortCopyLinkUrl: "URL 복사",
        noAction: "동작 없음",
        releaseToCancel: "놓아서 취소",
        exceededMax: "최대 거리 초과 (놓아서 취소)"
      }
    },
    quickScroll: {
      title: "빠른 스크롤 버튼",
      logic: {
        scrollToTop: "맨 위로 스크롤",
        scrollToBottom: "맨 아래로 스크롤",
        returnToPrevious: "이전 위치로 돌아가기",
        panScrollZone: "팬 자동 스크롤 영역"
      }
    },
    mouseZoom: {
      logic: {
        pageZoom: "페이지 확대/축소"
      }
    },
    pictureInPicture: {
      title: "화면 속 화면 (PiP)",
      logic: {
        watchInPip: "Picture-in-Picture로 보기",
        exitedPip: "Picture-in-Picture 종료됨",
        enteredPip: "Picture-in-Picture 시작됨",
        notSupported: "이 브라우저에서는 PiP가 지원되지 않습니다",
        cannotEnter: "Picture-in-Picture를 시작할 수 없습니다",
        noVideoFound: "페이지에서 동영상을 찾을 수 없습니다"
      },
      background: {
        playing: "PiP 재생 중: {{title}}",
        untitledVideo: "동영상"
      }
    },
    videoWheelControl: {
      logic: {
        muted: "음소거됨",
        fullscreen: "전체 화면",
        exitFullscreen: "전체 화면 종료",
        frameCopied: "프레임 복사됨!",
        captureFailed: "캡처 실패",
        clipboardDenied: "클립보드 거부됨",
        corsProtected: "CORS 보호됨",
        frameStep: "프레임 {{sign}} ({{time}})",
        boost: "⚡ {{rate}}x 부스트"
      }
    },
    colorPicker: {
      logic: {
        copiedColor: "색상 복사됨",
        notSupported: "이 페이지/브라우저에서는 EyeDropper가 지원되지 않습니다",
        pickedAndCopied: "색상 추출 및 복사됨",
        picked: "색상 추출됨",
        couldNotOpen: "색상 추출기를 열 수 없습니다",
        permissionRequired: "사용자 상호작용이 필요하거나 허용되지 않았습니다",
        palette: {
          pickedColor: "추출한 색상",
          close: "닫기",
          copyHex: "HEX 복사",
          copyRgb: "RGB 복사",
          copyHsl: "HSL 복사"
        }
      }
    },
    elementToys: {
      toolbar: {
        title: "요소 도구",
        zap: "제거",
        zapTip: "제거: 클릭하여 DOM에서 요소 삭제",
        edit: "편집",
        editTip: "텍스트 편집: 텍스트를 클릭해 인라인 편집",
        move: "이동",
        moveActiveTip: "이동 도구 활성 (+/- 로 상위 범위 조절)",
        moveTip: "이동: 클릭하여 이동 모드 활성화 (Flow / Free)",
        moveLabel: "이동 ({{mode}})",
        flow: "Flow",
        flowTip: "Flow 모드: DOM 레이아웃 내에서 재배치 및 다른 요소 밀어내기",
        free: "Free",
        freeTip: "Free 모드: 레이아웃을 바꾸지 않고 자유롭게 이동",
        hide: "숨기기",
        hideTip: "숨기기: 레이아웃을 깨지 않고 숨김",
        undo: "실행 취소",
        undoTip: "마지막 작업 실행 취소 (Ctrl+Z)",
        settings: "설정",
        settingsTip: "요소 도구 설정 열기",
        exit: "종료",
        exitTip: "요소 도구 종료 (Esc)"
      },
      overlay: {
        clickToZap: "클릭하여 제거",
        clickToEdit: "클릭하여 텍스트 편집",
        dragBody: "본문을 드래그하여 {{type}} • 모서리로 크기 조절",
        clickToHide: "클릭하여 숨기기"
      },
      logic: {
        zapped: "요소 제거됨!",
        hidden: "요소 숨김",
        resized: "크기 조절됨",
        textUpdated: "텍스트 업데이트됨",
        undone: "작업 실행 취소됨",
        undoneDetail: "{{action}} 되돌림",
        closed: "요소 도구 닫힘",
        active: "요소 도구 활성",
        activeDetail: "상단 도구 모음에서 선택 • Esc 로 종료",
        scope: "범위: <{{tag}}>",
        scopeDetail: "단계 +{{depth}} (- 로 축소)",
        scrollUnfrozen: "페이지 스크롤 잠금 해제됨",
        scrollUnfrozenDetail: "overflow: auto 복원됨"
      }
    },
    quickHub: {
      title: "빠른 허브",
      settings: {
        actions: {
          pipTitle: "PiP로 동영상 보기",
          colorPickerTitle: "화면에서 색상 추출",
          elementToysTitle: "요소 도구",
          scrollTopTitle: "맨 위로 스크롤",
          scrollBottomTitle: "맨 아래로 스크롤",
          resetZoomTitle: "페이지 확대/축소 초기화",
          cleanUrlTitle: "깔끔한 URL 복사",
          allowRightClickTitle: "우클릭 허용",
          copyMarkdownTitle: "페이지를 Markdown으로 복사",
          videoScreenshotTitle: "동영상 프레임 캡처"
        }
      },
      logic: {
        noToolsActive: "활성화된 도구가 없습니다. Browse Assist 팝업에서 기능을 켜세요.",
        triggerTooltip: "빠른 허브 (빠른 도구)",
        triggerAria: "빠른 허브",
        cleanUrlCopied: "깔끔한 URL 복사됨",
        markdownCopied: "페이지 Markdown 복사됨",
        noVideoFound: "이 페이지에서 활성 동영상을 찾을 수 없습니다",
        siteRulesAdd: "문제 시 규칙 추가",
        siteRulesAddTip: "이 페이지에서 기능이 방해되나요? 사이트 규칙을 추가하세요.",
        siteRulesActive: "적용 중인 규칙 ({{count}})",
        siteRulesActiveTip: "이 사이트에 적용 중인 규칙 보기 또는 편집."
      }
    }
  }
}
