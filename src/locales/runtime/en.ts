type DeepString<T> = {
  [K in keyof T]: T[K] extends string ? string : DeepString<T[K]>
}

export const enRuntime = {
  common: {
    appName: "Browse Assist"
  },
  content: {
    copied: {
      linkText: "Copied Link Text",
      cleanLink: "Copied Clean Link",
      markdown: "Copied Markdown",
      cleanPageUrl: "Copied Clean Page URL",
      pageMarkdown: "Copied Page Markdown",
      quote: "Copied Quote",
      text: "Copied Text",
      imageLink: "Copied Image Link",
      linkUrl: "Copied Link URL"
    },
    fabMenu: {
      movePosition: "Move position",
      openSettings: "Open settings",
      hideOnTab: "Hide on this tab",
      disableFeature: "Disable {{feature}}",
      disablePipHoverButton: "Disable PiP hover button",
      dragHint: "Move cursor to an edge & click to place • Esc to cancel",
      quickDragHint: "Drag to an edge & release right-click to place • Esc to cancel",
      positionSaved: "Position saved",
      hiddenOnTab: "{{feature}} hidden on this tab"
    }
  },
  siteRules: {
    siteOffBadge: "Site off",
    siteOffQuickHubTip: "Disabled on this site by Site Rules"
  },
  features: {
    allowRightClick: {
      toastEnabled: "Right Click Enabled",
      toastDisabled: "Right Click Disabled",
      currentTab: "Current Tab"
    },
    contextMenuActions: {
      copyLinkText: "Copy Link Text",
      cleanLinkCopy: "Copy Clean Link",
      markdownLinkCopy: "Copy Link as Markdown",
      copyCleanPageUrl: "Copy Clean Page URL",
      copyPageMarkdown: "Copy Page as Markdown",
      copySelectionQuote: "Copy Selection as Quote"
    },
    superDrag: {
      logic: {
        types: {
          search: "Search",
          image: "Image",
          link: "Link"
        },
        dropOpenBackground: "Drop to Open {{type}} (Background)",
        shortOpenBackground: "{{type}} (Background)",
        dropOpenActive: "Drop to Open {{type}} (New Tab)",
        shortOpenActive: "{{type}} (New Tab)",
        dropOpenWindow: "Drop to Open {{type}} (New Window)",
        shortOpenWindow: "{{type}} (New Window)",
        dropOpenIncognito: "Drop to Open {{type}} (Incognito)",
        shortOpenIncognito: "{{type}} (Incognito)",
        dropCopyLinkText: "Drop to Copy Link Text",
        shortCopyLinkText: "Copy Link Text",
        dropCopyMarkdown: "Drop to Copy Markdown",
        shortCopyMarkdown: "Copy Markdown",
        dropSearchImage: "Drop to Search Image",
        shortSearchImage: "Search Image",
        dropCopyText: "Drop to Copy Text",
        shortCopyText: "Copy Text",
        dropCopyImageLink: "Drop to Copy Image Link",
        shortCopyImageLink: "Copy Image Link",
        dropCopyLinkUrl: "Drop to Copy Link URL",
        shortCopyLinkUrl: "Copy Link URL",
        noAction: "No action",
        releaseToCancel: "Release to cancel",
        exceededMax: "Exceeded max distance (Release to cancel)"
      }
    },
    quickScroll: {
      title: "Quick Scroll Buttons",
      logic: {
        scrollToTop: "Scroll to top",
        scrollToBottom: "Scroll to bottom",
        returnToPrevious: "Return to previous position",
        panScrollZone: "Pan autoscroll zone"
      }
    },
    mouseZoom: {
      logic: {
        pageZoom: "Page Zoom"
      }
    },
    pictureInPicture: {
      title: "Universal Picture-in-Picture",
      logic: {
        watchInPip: "Watch in Picture-in-Picture",
        exitedPip: "Exited Picture-in-Picture",
        enteredPip: "Entered Picture-in-Picture",
        notSupported: "PiP is not supported in this browser",
        cannotEnter: "Cannot enter Picture-in-Picture",
        noVideoFound: "No video found on page"
      },
      background: {
        playing: "Playing in PiP: {{title}}",
        untitledVideo: "Video"
      }
    },
    videoWheelControl: {
      logic: {
        muted: "Muted",
        fullscreen: "Fullscreen",
        exitFullscreen: "Exit Fullscreen",
        frameCopied: "Frame Copied!",
        captureFailed: "Failed to capture",
        clipboardDenied: "Clipboard Denied",
        corsProtected: "CORS Protected",
        frameStep: "Frame {{sign}} ({{time}})",
        boost: "⚡ {{rate}}x Boost"
      }
    },
    colorPicker: {
      logic: {
        copiedColor: "Copied Color",
        notSupported: "EyeDropper not supported on this page/browser",
        pickedAndCopied: "Color Picked & Copied",
        picked: "Color Picked",
        couldNotOpen: "Could not open Color Picker",
        permissionRequired: "User interaction required or not permitted",
        palette: {
          pickedColor: "Picked Color",
          close: "Close",
          copyHex: "Copy HEX",
          copyRgb: "Copy RGB",
          copyHsl: "Copy HSL"
        }
      }
    },
    elementToys: {
      toolbar: {
        title: "Element Toys",
        zap: "Zap",
        zapTip: "Zap: Click to eliminate element from DOM",
        edit: "Edit",
        editTip: "Edit Text: Click any text to edit inline",
        move: "Move",
        moveActiveTip: "Move Tool Active (Press +/- to adjust parent scope)",
        moveTip: "Move: Click to activate Move mode (Flow / Free)",
        moveLabel: "Move ({{mode}})",
        flow: "Flow",
        flowTip: "Flow Mode: Reorders in DOM layout across containers & pushes other elements",
        free: "Free",
        freeTip: "Free Mode: Freeform transform without altering layout",
        hide: "Hide",
        hideTip: "Hide: Click to soft-hide without shifting layout",
        undo: "Undo",
        undoTip: "Undo Last Action (Ctrl+Z)",
        settings: "Settings",
        settingsTip: "Open Element Toys Settings",
        exit: "Exit",
        exitTip: "Exit Element Toys (Esc)"
      },
      overlay: {
        clickToZap: "Click to zap",
        clickToEdit: "Click to edit text",
        dragBody: "Drag body for {{type}} • Drag corners to resize",
        clickToHide: "Click to hide"
      },
      logic: {
        zapped: "Element Zapped!",
        hidden: "Element Hidden",
        resized: "Element Resized",
        textUpdated: "Text Updated",
        undone: "Action Undone",
        undoneDetail: "Reverted {{action}}",
        closed: "Element Toys Closed",
        active: "Element Toys Active",
        activeDetail: "Select tools from top toolbar • Esc to exit",
        scope: "Scope: <{{tag}}>",
        scopeDetail: "Level +{{depth}} (Press - to shrink)",
        scrollUnfrozen: "Page Scroll Unfrozen",
        scrollUnfrozenDetail: "overflow: auto restored"
      }
    },
    quickHub: {
      title: "Quick Hub",
      settings: {
        actions: {
          pipTitle: "Watch Video in PiP",
          colorPickerTitle: "Pick Color from Screen",
          elementToysTitle: "Element Toys",
          scrollTopTitle: "Scroll to Top",
          scrollBottomTitle: "Scroll to Bottom",
          resetZoomTitle: "Reset Page Zoom",
          cleanUrlTitle: "Copy Clean URL",
          allowRightClickTitle: "Allow Right Click",
          copyMarkdownTitle: "Copy Page as Markdown",
          videoScreenshotTitle: "Capture Video Frame"
        }
      },
      logic: {
        noToolsActive: "No tools active. Enable features in Browse Assist popup.",
        triggerTooltip: "Quick Hub (Instant Tools)",
        triggerAria: "Quick Hub",
        cleanUrlCopied: "Clean URL Copied",
        markdownCopied: "Page Markdown Copied",
        noVideoFound: "No active video found on this page",
        siteRulesAdd: "Site issue? Add rule",
        siteRulesAddTip: "A feature interfering with this page? Add a site rule.",
        siteRulesActive: "Site rules active ({{count}})",
        siteRulesActiveTip: "View or edit rules active on this site."
      }
    }
  }
} as const

export type RuntimeTranslationDict = DeepString<typeof enRuntime>
