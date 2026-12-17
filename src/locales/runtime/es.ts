import type { RuntimeTranslationDict } from "./en"

export const esRuntime: RuntimeTranslationDict = {
  common: {
    appName: "Browse Assist"
  },
  content: {
    copied: {
      linkText: "Texto del enlace copiado",
      cleanLink: "Enlace limpio copiado",
      markdown: "Markdown copiado",
      cleanPageUrl: "URL limpia copiada",
      pageMarkdown: "Página Markdown copiada",
      quote: "Cita copiada",
      text: "Texto copiado",
      imageLink: "Enlace de imagen copiado",
      linkUrl: "URL del enlace copiada"
    },
    fabMenu: {
      movePosition: "Mover posición",
      openSettings: "Abrir ajustes",
      hideOnTab: "Ocultar en esta pestaña",
      disableFeature: "Desactivar {{feature}}",
      disablePipHoverButton: "Desactivar botón flotante de PiP",
      dragHint: "Mueve el cursor a un borde y haz clic • Esc para cancelar",
      quickDragHint: "Arrastra a un borde y suelta el clic derecho • Esc para cancelar",
      positionSaved: "Posición guardada",
      hiddenOnTab: "{{feature}} oculto en esta pestaña"
    }
  },
  siteRules: {
    siteOffBadge: "Desact. aquí",
    siteOffQuickHubTip: "Desactivado en este sitio por Reglas de sitio"
  },
  features: {
    allowRightClick: {
      toastEnabled: "Clic derecho activado",
      toastDisabled: "Clic derecho desactivado",
      currentTab: "Pestaña actual"
    },
    contextMenuActions: {
      copyLinkText: "Copiar texto del enlace",
      cleanLinkCopy: "Copiar enlace limpio",
      markdownLinkCopy: "Copiar enlace como Markdown",
      copyCleanPageUrl: "Copiar URL limpia de la página",
      copyPageMarkdown: "Copiar página como Markdown",
      copySelectionQuote: "Copiar selección como cita"
    },
    superDrag: {
      logic: {
        types: {
          search: "Búsqueda",
          image: "Imagen",
          link: "Enlace"
        },
        dropOpenBackground: "Soltar: Abrir {{type}} (2.º plano)",
        shortOpenBackground: "{{type}} (2.º plano)",
        dropOpenActive: "Soltar: Abrir {{type}} (Nueva pestaña)",
        shortOpenActive: "{{type}} (Nueva pestaña)",
        dropOpenWindow: "Soltar: Abrir {{type}} (Nueva ventana)",
        shortOpenWindow: "{{type}} (Nueva ventana)",
        dropOpenIncognito: "Soltar: Abrir {{type}} (Incógnito)",
        shortOpenIncognito: "{{type}} (Incógnito)",
        dropCopyLinkText: "Soltar: Copiar texto del enlace",
        shortCopyLinkText: "Copiar texto",
        dropCopyMarkdown: "Soltar: Copiar Markdown",
        shortCopyMarkdown: "Copiar Markdown",
        dropSearchImage: "Soltar: Buscar imagen",
        shortSearchImage: "Buscar imagen",
        dropCopyText: "Soltar: Copiar texto",
        shortCopyText: "Copiar texto",
        dropCopyImageLink: "Soltar: Copiar enlace de imagen",
        shortCopyImageLink: "Copiar enlace de imagen",
        dropCopyLinkUrl: "Soltar: Copiar URL del enlace",
        shortCopyLinkUrl: "Copiar URL",
        noAction: "Sin acción",
        releaseToCancel: "Suelta para cancelar",
        exceededMax: "Distancia máxima superada (Suelta para cancelar)"
      }
    },
    quickScroll: {
      title: "Botones de desplazamiento rápido",
      logic: {
        scrollToTop: "Ir arriba",
        scrollToBottom: "Ir abajo",
        returnToPrevious: "Volver a la posición anterior",
        panScrollZone: "Zona de desplazamiento continuo"
      }
    },
    mouseZoom: {
      logic: {
        pageZoom: "Zoom de página"
      }
    },
    pictureInPicture: {
      title: "Imagen en Imagen (PiP)",
      logic: {
        watchInPip: "Ver en Picture-in-Picture",
        exitedPip: "Saliste de Picture-in-Picture",
        enteredPip: "Entraste en Picture-in-Picture",
        notSupported: "PiP no es compatible en este navegador",
        cannotEnter: "No se pudo iniciar Picture-in-Picture",
        noVideoFound: "No se encontró ningún video en la página"
      },
      background: {
        playing: "Reproduciendo en PiP: {{title}}",
        untitledVideo: "Video"
      }
    },
    videoWheelControl: {
      logic: {
        muted: "Silenciado",
        fullscreen: "Pantalla completa",
        exitFullscreen: "Salir de pantalla completa",
        frameCopied: "¡Fotograma copiado!",
        captureFailed: "Error al capturar",
        clipboardDenied: "Portapapeles denegado",
        corsProtected: "Protegido por CORS",
        frameStep: "Fotograma {{sign}} ({{time}})",
        boost: "⚡ Aceleración {{rate}}x"
      }
    },
    colorPicker: {
      logic: {
        copiedColor: "Color copiado",
        notSupported: "EyeDropper no es compatible en esta página o navegador",
        pickedAndCopied: "Color capturado y copiado",
        picked: "Color capturado",
        couldNotOpen: "No se pudo abrir el Selector de color",
        permissionRequired: "Se requiere interacción del usuario o permiso",
        palette: {
          pickedColor: "Color capturado",
          close: "Cerrar",
          copyHex: "Copiar HEX",
          copyRgb: "Copiar RGB",
          copyHsl: "Copiar HSL"
        }
      }
    },
    elementToys: {
      toolbar: {
        title: "Herramientas de elementos",
        zap: "Eliminar",
        zapTip: "Eliminar: Haz clic para borrar el elemento del DOM",
        edit: "Editar",
        editTip: "Editar texto: Haz clic en cualquier texto para editarlo",
        move: "Mover",
        moveActiveTip: "Modo Mover activo (+/- para ajustar el alcance)",
        moveTip: "Mover: Haz clic para activar el modo Mover (Flow / Free)",
        moveLabel: "Mover ({{mode}})",
        flow: "Flow",
        flowTip: "Modo Flow: Reordena en el DOM y desplaza otros elementos",
        free: "Free",
        freeTip: "Modo Free: Transformación libre sin alterar el diseño",
        hide: "Ocultar",
        hideTip: "Ocultar: Haz clic para ocultar sin mover el diseño",
        undo: "Deshacer",
        undoTip: "Deshacer última acción (Ctrl+Z)",
        settings: "Ajustes",
        settingsTip: "Abrir ajustes de Herramientas de elementos",
        exit: "Salir",
        exitTip: "Salir de Herramientas de elementos (Esc)"
      },
      overlay: {
        clickToZap: "Clic para eliminar",
        clickToEdit: "Clic para editar texto",
        dragBody: "Arrastra para {{type}} • Arrastra esquinas para redimensionar",
        clickToHide: "Clic para ocultar"
      },
      logic: {
        zapped: "¡Elemento eliminado!",
        hidden: "Elemento oculto",
        resized: "Elemento redimensionado",
        textUpdated: "Texto actualizado",
        undone: "Acción deshecha",
        undoneDetail: "Revertido: {{action}}",
        closed: "Herramientas de elementos cerrado",
        active: "Herramientas de elementos activo",
        activeDetail: "Elige herramientas arriba • Esc para salir",
        scope: "Alcance: <{{tag}}>",
        scopeDetail: "Nivel +{{depth}} (Pulsa - para reducir)",
        scrollUnfrozen: "Scroll desbloqueado",
        scrollUnfrozenDetail: "overflow: auto restaurado"
      }
    },
    quickHub: {
      title: "Centro rápido",
      settings: {
        actions: {
          pipTitle: "Ver video en PiP",
          colorPickerTitle: "Capturar color de pantalla",
          elementToysTitle: "Herramientas de elementos",
          scrollTopTitle: "Subir al inicio",
          scrollBottomTitle: "Bajar al final",
          resetZoomTitle: "Restablecer zoom",
          cleanUrlTitle: "Copiar URL limpia",
          allowRightClickTitle: "Permitir clic derecho",
          copyMarkdownTitle: "Copiar página en Markdown",
          videoScreenshotTitle: "Capturar fotograma de video"
        }
      },
      logic: {
        noToolsActive: "Sin herramientas activas. Actívalas en el popup de Browse Assist.",
        triggerTooltip: "Centro rápido (Herramientas rápidas)",
        triggerAria: "Centro rápido",
        cleanUrlCopied: "URL limpia copiada",
        markdownCopied: "Markdown de la página copiado",
        noVideoFound: "No se encontró ningún video activo en esta página",
        siteRulesAdd: "¿Fallos? Añadir regla",
        siteRulesAddTip: "¿Alguna función interfiere en esta página? Añade una regla de sitio.",
        siteRulesActive: "Reglas activas ({{count}})",
        siteRulesActiveTip: "Ver o editar las reglas activas en este sitio."
      }
    }
  }
}
