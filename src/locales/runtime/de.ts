import type { RuntimeTranslationDict } from "./en"

export const deRuntime: RuntimeTranslationDict = {
  common: {
    appName: "Browse Assist"
  },
  content: {
    copied: {
      linkText: "Linktext kopiert",
      cleanLink: "Sauberen Link kopiert",
      markdown: "Markdown kopiert",
      cleanPageUrl: "Saubere Seiten-URL kopiert",
      pageMarkdown: "Seite als Markdown kopiert",
      quote: "Zitat kopiert",
      text: "Text kopiert",
      imageLink: "Bildlink kopiert",
      linkUrl: "Link-URL kopiert"
    },
    fabMenu: {
      movePosition: "Position verschieben",
      openSettings: "Einstellungen öffnen",
      hideOnTab: "In diesem Tab ausblenden",
      disableFeature: "{{feature}} deaktivieren",
      disablePipHoverButton: "PiP-Hover-Button deaktivieren",
      dragHint: "Maus an einen Rand bewegen & klicken • Esc zum Abbrechen",
      quickDragHint: "An einen Rand ziehen & Rechtsklick loslassen • Esc zum Abbrechen",
      positionSaved: "Position gespeichert",
      hiddenOnTab: "{{feature}} in diesem Tab ausgeblendet"
    }
  },
  siteRules: {
    siteOffBadge: "Auf Site aus",
    siteOffQuickHubTip: "Auf dieser Website durch Website-Regeln deaktiviert"
  },
  features: {
    allowRightClick: {
      toastEnabled: "Rechtsklick aktiviert",
      toastDisabled: "Rechtsklick deaktiviert",
      currentTab: "Aktueller Tab"
    },
    contextMenuActions: {
      copyLinkText: "Linktext kopieren",
      cleanLinkCopy: "Sauberen Link kopieren",
      markdownLinkCopy: "Link als Markdown kopieren",
      copyCleanPageUrl: "Saubere Seiten-URL kopieren",
      copyPageMarkdown: "Seite als Markdown kopieren",
      copySelectionQuote: "Auswahl als Zitat kopieren"
    },
    superDrag: {
      logic: {
        types: {
          search: "Suche",
          image: "Bild",
          link: "Link"
        },
        dropOpenBackground: "Ablegen: {{type}} im Hintergrund öffnen",
        shortOpenBackground: "{{type}} (Hintergrund)",
        dropOpenActive: "Ablegen: {{type}} in neuem Tab öffnen",
        shortOpenActive: "{{type}} (Neuer Tab)",
        dropOpenWindow: "Ablegen: {{type}} in neuem Fenster öffnen",
        shortOpenWindow: "{{type}} (Neues Fenster)",
        dropOpenIncognito: "Ablegen: {{type}} im Inkognito-Fenster öffnen",
        shortOpenIncognito: "{{type}} (Inkognito)",
        dropCopyLinkText: "Ablegen: Linktext kopieren",
        shortCopyLinkText: "Linktext kopieren",
        dropCopyMarkdown: "Ablegen: Markdown kopieren",
        shortCopyMarkdown: "Markdown kopieren",
        dropSearchImage: "Ablegen: Bild suchen",
        shortSearchImage: "Bild suchen",
        dropCopyText: "Ablegen: Text kopieren",
        shortCopyText: "Text kopieren",
        dropCopyImageLink: "Ablegen: Bildlink kopieren",
        shortCopyImageLink: "Bildlink kopieren",
        dropCopyLinkUrl: "Ablegen: Link-URL kopieren",
        shortCopyLinkUrl: "Link-URL kopieren",
        noAction: "Keine Aktion",
        releaseToCancel: "Loslassen zum Abbrechen",
        exceededMax: "Max. Abstand überschritten (Loslassen zum Abbrechen)"
      }
    },
    quickScroll: {
      title: "Schnellscroll-Buttons",
      logic: {
        scrollToTop: "Nach oben scrollen",
        scrollToBottom: "Nach unten scrollen",
        returnToPrevious: "Zur vorherigen Position zurückkehren",
        panScrollZone: "Pan-Autoscroll-Bereich"
      }
    },
    mouseZoom: {
      logic: {
        pageZoom: "Seitenzoom"
      }
    },
    pictureInPicture: {
      title: "Bild-im-Bild (PiP)",
      logic: {
        watchInPip: "Im Bild-im-Bild-Modus ansehen",
        exitedPip: "Bild-im-Bild beendet",
        enteredPip: "Bild-im-Bild gestartet",
        notSupported: "PiP wird in diesem Browser nicht unterstützt",
        cannotEnter: "Bild-im-Bild konnte nicht gestartet werden",
        noVideoFound: "Kein Video auf der Seite gefunden"
      },
      background: {
        playing: "Wiedergabe in PiP: {{title}}",
        untitledVideo: "Video"
      }
    },
    videoWheelControl: {
      logic: {
        muted: "Stumm",
        fullscreen: "Vollbild",
        exitFullscreen: "Vollbild beenden",
        frameCopied: "Bild kopiert!",
        captureFailed: "Aufnahme fehlgeschlagen",
        clipboardDenied: "Zwischenablage verweigert",
        corsProtected: "CORS-geschützt",
        frameStep: "Bild {{sign}} ({{time}})",
        boost: "⚡ {{rate}}x Boost"
      }
    },
    colorPicker: {
      logic: {
        copiedColor: "Farbe kopiert",
        notSupported: "EyeDropper wird auf dieser Seite/diesem Browser nicht unterstützt",
        pickedAndCopied: "Farbe aufgenommen & kopiert",
        picked: "Farbe aufgenommen",
        couldNotOpen: "Farbpipette konnte nicht geöffnet werden",
        permissionRequired: "Benutzerinteraktion erforderlich oder nicht erlaubt",
        palette: {
          pickedColor: "Aufgenommene Farbe",
          close: "Schließen",
          copyHex: "HEX kopieren",
          copyRgb: "RGB kopieren",
          copyHsl: "HSL kopieren"
        }
      }
    },
    elementToys: {
      toolbar: {
        title: "Element-Werkzeuge",
        zap: "Entfernen",
        zapTip: "Entfernen: Klicken, um Element aus dem DOM zu löschen",
        edit: "Bearbeiten",
        editTip: "Text bearbeiten: Klicken, um Text inline zu bearbeiten",
        move: "Bewegen",
        moveActiveTip: "Bewegen aktiv (+/- für übergeordneten Bereich)",
        moveTip: "Bewegen: Klicken für Bewegen-Modus (Flow / Free)",
        moveLabel: "Bewegen ({{mode}})",
        flow: "Flow",
        flowTip: "Flow-Modus: Ordnet im DOM-Layout neu an & verschiebt andere Elemente",
        free: "Free",
        freeTip: "Free-Modus: Freies Verschieben ohne Layout-Änderung",
        hide: "Ausblenden",
        hideTip: "Ausblenden: Klicken zum Verbergen ohne Layout-Verschiebung",
        undo: "Rückgängig",
        undoTip: "Letzte Aktion rückgängig (Strg+Z)",
        settings: "Einstellungen",
        settingsTip: "Element-Werkzeuge-Einstellungen öffnen",
        exit: "Beenden",
        exitTip: "Element-Werkzeuge beenden (Esc)"
      },
      overlay: {
        clickToZap: "Klicken zum Entfernen",
        clickToEdit: "Klicken zum Bearbeiten",
        dragBody: "Körper für {{type}} ziehen • Ecken zum Skalieren ziehen",
        clickToHide: "Klicken zum Ausblenden"
      },
      logic: {
        zapped: "Element entfernt!",
        hidden: "Element ausgeblendet",
        resized: "Größe geändert",
        textUpdated: "Text aktualisiert",
        undone: "Aktion rückgängig",
        undoneDetail: "{{action}} rückgängig gemacht",
        closed: "Element-Werkzeuge geschlossen",
        active: "Element-Werkzeuge aktiv",
        activeDetail: "Werkzeuge oben wählen • Esc zum Beenden",
        scope: "Bereich: <{{tag}}>",
        scopeDetail: "Ebene +{{depth}} (- zum Verkleinern)",
        scrollUnfrozen: "Seitenscroll entsperrt",
        scrollUnfrozenDetail: "overflow: auto wiederhergestellt"
      }
    },
    quickHub: {
      title: "Schnellmenü",
      settings: {
        actions: {
          pipTitle: "Video im PiP ansehen",
          colorPickerTitle: "Farbe vom Bildschirm aufnehmen",
          elementToysTitle: "Element-Werkzeuge",
          scrollTopTitle: "Nach oben scrollen",
          scrollBottomTitle: "Nach unten scrollen",
          resetZoomTitle: "Seitenzoom zurücksetzen",
          cleanUrlTitle: "Saubere URL kopieren",
          allowRightClickTitle: "Rechtsklick erlauben",
          copyMarkdownTitle: "Seite als Markdown kopieren",
          videoScreenshotTitle: "Videobild aufnehmen"
        }
      },
      logic: {
        noToolsActive: "Keine Werkzeuge aktiv. Funktionen im Browse-Assist-Popup aktivieren.",
        triggerTooltip: "Schnellmenü (Schnellwerkzeuge)",
        triggerAria: "Schnellmenü",
        cleanUrlCopied: "Saubere URL kopiert",
        markdownCopied: "Seiten-Markdown kopiert",
        noVideoFound: "Kein aktives Video auf dieser Seite gefunden",
        siteRulesAdd: "Problem? Regel erstellen",
        siteRulesAddTip: "Stört eine Funktion auf dieser Seite? Website-Regel hinzufügen.",
        siteRulesActive: "Website-Regeln aktiv ({{count}})",
        siteRulesActiveTip: "Aktive Regeln für diese Website anzeigen oder bearbeiten."
      }
    }
  }
}
