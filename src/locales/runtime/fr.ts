import type { RuntimeTranslationDict } from "./en"

export const frRuntime: RuntimeTranslationDict = {
  common: {
    appName: "Browse Assist"
  },
  content: {
    copied: {
      linkText: "Texte du lien copié",
      cleanLink: "Lien propre copié",
      markdown: "Markdown copié",
      cleanPageUrl: "URL propre copiée",
      pageMarkdown: "Page Markdown copiée",
      quote: "Citation copiée",
      text: "Texte copié",
      imageLink: "Lien d'image copié",
      linkUrl: "URL du lien copiée"
    },
    fabMenu: {
      movePosition: "Déplacer la position",
      openSettings: "Ouvrir les paramètres",
      hideOnTab: "Masquer sur cet onglet",
      disableFeature: "Désactiver {{feature}}",
      disablePipHoverButton: "Désactiver le bouton PiP au survol",
      dragHint: "Déplacez vers un bord et cliquez • Échap pour annuler",
      quickDragHint: "Glissez vers un bord et relâchez le clic droit • Échap pour annuler",
      positionSaved: "Position enregistrée",
      hiddenOnTab: "{{feature}} masqué sur cet onglet"
    }
  },
  siteRules: {
    siteOffBadge: "Désact. ici",
    siteOffQuickHubTip: "Désactivé sur ce site par les règles de site"
  },
  features: {
    allowRightClick: {
      toastEnabled: "Clic droit activé",
      toastDisabled: "Clic droit désactivé",
      currentTab: "Onglet actuel"
    },
    contextMenuActions: {
      copyLinkText: "Copier le texte du lien",
      cleanLinkCopy: "Copier le lien propre",
      markdownLinkCopy: "Copier le lien en Markdown",
      copyCleanPageUrl: "Copier l'URL propre de la page",
      copyPageMarkdown: "Copier la page en Markdown",
      copySelectionQuote: "Copier la sélection en citation"
    },
    superDrag: {
      logic: {
        types: {
          search: "Recherche",
          image: "Image",
          link: "Lien"
        },
        dropOpenBackground: "Déposer : Ouvrir {{type}} (Arrière-plan)",
        shortOpenBackground: "{{type}} (Arrière-plan)",
        dropOpenActive: "Déposer : Ouvrir {{type}} (Nouvel onglet)",
        shortOpenActive: "{{type}} (Nouvel onglet)",
        dropOpenWindow: "Déposer : Ouvrir {{type}} (Nouvelle fenêtre)",
        shortOpenWindow: "{{type}} (Nouvelle fenêtre)",
        dropOpenIncognito: "Déposer : Ouvrir {{type}} (Privée)",
        shortOpenIncognito: "{{type}} (Privée)",
        dropCopyLinkText: "Déposer : Copier le texte du lien",
        shortCopyLinkText: "Copier le texte",
        dropCopyMarkdown: "Déposer : Copier en Markdown",
        shortCopyMarkdown: "Copier Markdown",
        dropSearchImage: "Déposer : Rechercher l'image",
        shortSearchImage: "Rechercher l'image",
        dropCopyText: "Déposer : Copier le texte",
        shortCopyText: "Copier le texte",
        dropCopyImageLink: "Déposer : Copier le lien de l'image",
        shortCopyImageLink: "Copier le lien",
        dropCopyLinkUrl: "Déposer : Copier l'URL du lien",
        shortCopyLinkUrl: "Copier l'URL",
        noAction: "Aucune action",
        releaseToCancel: "Relâcher pour annuler",
        exceededMax: "Distance max dépassée (Relâcher pour annuler)"
      }
    },
    quickScroll: {
      title: "Boutons de défilement rapide",
      logic: {
        scrollToTop: "Haut de page",
        scrollToBottom: "Bas de page",
        returnToPrevious: "Revenir à la position précédente",
        panScrollZone: "Zone de défilement continu"
      }
    },
    mouseZoom: {
      logic: {
        pageZoom: "Zoom de la page"
      }
    },
    pictureInPicture: {
      title: "Incrustation vidéo (PiP)",
      logic: {
        watchInPip: "Regarder en Picture-in-Picture",
        exitedPip: "Mode Picture-in-Picture quitté",
        enteredPip: "Mode Picture-in-Picture activé",
        notSupported: "PiP non pris en charge par ce navigateur",
        cannotEnter: "Impossible de lancer Picture-in-Picture",
        noVideoFound: "Aucune vidéo trouvée sur la page"
      },
      background: {
        playing: "Lecture en PiP : {{title}}",
        untitledVideo: "Vidéo"
      }
    },
    videoWheelControl: {
      logic: {
        muted: "Son coupé",
        fullscreen: "Plein écran",
        exitFullscreen: "Quitter le plein écran",
        frameCopied: "Image copiée !",
        captureFailed: "Échec de la capture",
        clipboardDenied: "Presse-papiers refusé",
        corsProtected: "Protégé par CORS",
        frameStep: "Image {{sign}} ({{time}})",
        boost: "⚡ Boost {{rate}}x"
      }
    },
    colorPicker: {
      logic: {
        copiedColor: "Couleur copiée",
        notSupported: "EyeDropper non pris en charge sur cette page/navigateur",
        pickedAndCopied: "Couleur capturée & copiée",
        picked: "Couleur capturée",
        couldNotOpen: "Impossible d'ouvrir la Pipette à couleurs",
        permissionRequired: "Interaction utilisateur requise ou non autorisée",
        palette: {
          pickedColor: "Couleur capturée",
          close: "Fermer",
          copyHex: "Copier HEX",
          copyRgb: "Copier RGB",
          copyHsl: "Copier HSL"
        }
      }
    },
    elementToys: {
      toolbar: {
        title: "Outils d'éléments",
        zap: "Supprimer",
        zapTip: "Supprimer : Cliquer pour retirer l'élément du DOM",
        edit: "Éditer",
        editTip: "Éditer : Cliquer sur un texte pour le modifier en direct",
        move: "Déplacer",
        moveActiveTip: "Déplacement actif (+/- pour ajuster la portée)",
        moveTip: "Déplacer : Cliquer pour activer le mode Déplacer (Flow / Free)",
        moveLabel: "Déplacer ({{mode}})",
        flow: "Flow",
        flowTip: "Mode Flow : Réorganise dans le DOM et décale les autres éléments",
        free: "Free",
        freeTip: "Mode Free : Déplacement libre sans modifier la mise en page",
        hide: "Masquer",
        hideTip: "Masquer : Cliquer pour cacher sans casser la mise en page",
        undo: "Annuler",
        undoTip: "Annuler la dernière action (Ctrl+Z)",
        settings: "Paramètres",
        settingsTip: "Ouvrir les paramètres Outils d'éléments",
        exit: "Quitter",
        exitTip: "Quitter Outils d'éléments (Échap)"
      },
      overlay: {
        clickToZap: "Cliquer pour supprimer",
        clickToEdit: "Cliquer pour éditer",
        dragBody: "Glisser pour {{type}} • Glisser les coins pour redimensionner",
        clickToHide: "Cliquer pour masquer"
      },
      logic: {
        zapped: "Élément supprimé !",
        hidden: "Élément masqué",
        resized: "Élément redimensionné",
        textUpdated: "Texte mis à jour",
        undone: "Action annulée",
        undoneDetail: "Annulé : {{action}}",
        closed: "Outils d'éléments fermé",
        active: "Outils d'éléments actif",
        activeDetail: "Choisissez un outil ci-dessus • Échap pour quitter",
        scope: "Portée : <{{tag}}>",
        scopeDetail: "Niveau +{{depth}} (- pour réduire)",
        scrollUnfrozen: "Défilement débloqué",
        scrollUnfrozenDetail: "overflow: auto restauré"
      }
    },
    quickHub: {
      title: "Menu rapide",
      settings: {
        actions: {
          pipTitle: "Voir la vidéo en PiP",
          colorPickerTitle: "Capturer une couleur",
          elementToysTitle: "Outils d'éléments",
          scrollTopTitle: "Haut de page",
          scrollBottomTitle: "Bas de page",
          resetZoomTitle: "Réinitialiser le zoom",
          cleanUrlTitle: "Copier l'URL propre",
          allowRightClickTitle: "Autoriser le clic droit",
          copyMarkdownTitle: "Copier la page en Markdown",
          videoScreenshotTitle: "Capturer une image vidéo"
        }
      },
      logic: {
        noToolsActive: "Aucun outil actif. Activez des fonctions dans le popup Browse Assist.",
        triggerTooltip: "Menu rapide (Outils rapides)",
        triggerAria: "Menu rapide",
        cleanUrlCopied: "URL propre copiée",
        markdownCopied: "Page Markdown copiée",
        noVideoFound: "Aucune vidéo active trouvée sur cette page",
        siteRulesAdd: "Un souci ? Ajouter règle",
        siteRulesAddTip: "Une fonction gêne sur cette page ? Ajoutez une règle de site.",
        siteRulesActive: "Règles actives ({{count}})",
        siteRulesActiveTip: "Voir ou modifier les règles actives sur ce site."
      }
    }
  }
}
