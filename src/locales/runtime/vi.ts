import type { RuntimeTranslationDict } from "./en"

export const viRuntime: RuntimeTranslationDict = {
  common: {
    appName: "Browse Assist"
  },
  content: {
    copied: {
      linkText: "Đã sao chép chữ liên kết",
      cleanLink: "Đã sao chép liên kết sạch",
      markdown: "Đã sao chép Markdown",
      cleanPageUrl: "Đã sao chép URL trang sạch",
      pageMarkdown: "Đã sao chép trang Markdown",
      quote: "Đã sao chép trích dẫn",
      text: "Đã sao chép văn bản",
      imageLink: "Đã sao chép liên kết ảnh",
      linkUrl: "Đã sao chép URL liên kết"
    },
    fabMenu: {
      movePosition: "Di chuyển vị trí",
      openSettings: "Mở cài đặt",
      hideOnTab: "Ẩn trên tab này",
      disableFeature: "Tắt {{feature}}",
      disablePipHoverButton: "Tắt nút PiP khi di chuột",
      dragHint: "Di chuyển chuột tới cạnh & nhấp để đặt • Esc để hủy",
      quickDragHint: "Kéo tới cạnh & thả chuột phải để đặt • Esc để hủy",
      positionSaved: "Đã lưu vị trí",
      hiddenOnTab: "Đã ẩn {{feature}} trên tab này"
    }
  },
  siteRules: {
    siteOffBadge: "Tắt trên trang",
    siteOffQuickHubTip: "Đang bị tắt trên trang này bởi Quy tắc trang web"
  },
  features: {
    allowRightClick: {
      toastEnabled: "Đã bật Chuột phải",
      toastDisabled: "Đã tắt Chuột phải",
      currentTab: "Tab hiện tại"
    },
    contextMenuActions: {
      copyLinkText: "Sao chép chữ liên kết",
      cleanLinkCopy: "Sao chép liên kết sạch",
      markdownLinkCopy: "Sao chép liên kết Markdown",
      copyCleanPageUrl: "Sao chép URL trang sạch",
      copyPageMarkdown: "Sao chép trang dạng Markdown",
      copySelectionQuote: "Sao chép đoạn chọn dạng Trích dẫn"
    },
    superDrag: {
      logic: {
        types: {
          search: "Tìm kiếm",
          image: "Hình ảnh",
          link: "Liên kết"
        },
        dropOpenBackground: "Thả để mở {{type}} (Tab nền)",
        shortOpenBackground: "{{type}} (Tab nền)",
        dropOpenActive: "Thả để mở {{type}} (Tab mới)",
        shortOpenActive: "{{type}} (Tab mới)",
        dropOpenWindow: "Thả để mở {{type}} (Cửa sổ mới)",
        shortOpenWindow: "{{type}} (Cửa sổ mới)",
        dropOpenIncognito: "Thả để mở {{type}} (Ẩn danh)",
        shortOpenIncognito: "{{type}} (Ẩn danh)",
        dropCopyLinkText: "Thả để sao chép chữ liên kết",
        shortCopyLinkText: "Sao chép chữ liên kết",
        dropCopyMarkdown: "Thả để sao chép Markdown",
        shortCopyMarkdown: "Sao chép Markdown",
        dropSearchImage: "Thả để tìm kiếm hình ảnh",
        shortSearchImage: "Tìm kiếm hình ảnh",
        dropCopyText: "Thả để sao chép văn bản",
        shortCopyText: "Sao chép văn bản",
        dropCopyImageLink: "Thả để sao chép liên kết ảnh",
        shortCopyImageLink: "Sao chép liên kết ảnh",
        dropCopyLinkUrl: "Thả để sao chép URL liên kết",
        shortCopyLinkUrl: "Sao chép URL liên kết",
        noAction: "Không có hành động",
        releaseToCancel: "Thả ra để hủy",
        exceededMax: "Vượt quá khoảng cách tối đa (Thả để hủy)"
      }
    },
    quickScroll: {
      title: "Nút cuộn nhanh",
      logic: {
        scrollToTop: "Cuộn lên đầu trang",
        scrollToBottom: "Cuộn xuống cuối trang",
        returnToPrevious: "Quay lại vị trí trước đó",
        panScrollZone: "Vùng điều khiển cuộn liên tục"
      }
    },
    mouseZoom: {
      logic: {
        pageZoom: "Thu phóng trang"
      }
    },
    pictureInPicture: {
      title: "Hình trong hình (PiP)",
      logic: {
        watchInPip: "Xem ở chế độ Picture-in-Picture",
        exitedPip: "Đã thoát Picture-in-Picture",
        enteredPip: "Đã bật Picture-in-Picture",
        notSupported: "Trình duyệt này không hỗ trợ PiP",
        cannotEnter: "Không thể bật Picture-in-Picture",
        noVideoFound: "Không tìm thấy video trên trang"
      },
      background: {
        playing: "Đang phát trong PiP: {{title}}",
        untitledVideo: "Video"
      }
    },
    videoWheelControl: {
      logic: {
        muted: "Đã tắt tiếng",
        fullscreen: "Toàn màn hình",
        exitFullscreen: "Thoát toàn màn hình",
        frameCopied: "Đã sao chép khung hình!",
        captureFailed: "Chụp ảnh thất bại",
        clipboardDenied: "Clipboard bị từ chối",
        corsProtected: "Bị chặn bởi CORS",
        frameStep: "Khung {{sign}} ({{time}})",
        boost: "⚡ Tăng tốc {{rate}}x"
      }
    },
    colorPicker: {
      logic: {
        copiedColor: "Đã sao chép mã màu",
        notSupported: "Trang hoặc trình duyệt này không hỗ trợ EyeDropper",
        pickedAndCopied: "Đã chấm & sao chép màu",
        picked: "Đã chấm màu",
        couldNotOpen: "Không thể mở công cụ chấm màu",
        permissionRequired: "Cần tương tác người dùng hoặc không được cấp phép",
        palette: {
          pickedColor: "Màu đã chấm",
          close: "Đóng",
          copyHex: "Sao chép HEX",
          copyRgb: "Sao chép RGB",
          copyHsl: "Sao chép HSL"
        }
      }
    },
    elementToys: {
      toolbar: {
        title: "Công cụ phần tử",
        zap: "Loại bỏ",
        zapTip: "Xóa: Nhấp để loại bỏ phần tử khỏi DOM",
        edit: "Sửa chữ",
        editTip: "Sửa chữ: Nhấp vào văn bản bất kỳ để sửa trực tiếp",
        move: "Di chuyển",
        moveActiveTip: "Đang bật Di chuyển (Nhấn +/- để đổi vùng chọn cha)",
        moveTip: "Di chuyển: Nhấp để bật chế độ Di chuyển (Flow / Free)",
        moveLabel: "Di chuyển ({{mode}})",
        flow: "Flow",
        flowTip: "Chế độ Flow: Sắp xếp lại trong bố cục DOM và đẩy các phần tử khác",
        free: "Free",
        freeTip: "Chế độ Free: Dịch chuyển tự do mà không làm thay đổi bố cục",
        hide: "Ẩn",
        hideTip: "Ẩn: Nhấp để ẩn phần tử mà không làm xô lệch trang",
        undo: "Hoàn tác",
        undoTip: "Hoàn tác thao tác cuối (Ctrl+Z)",
        settings: "Cài đặt",
        settingsTip: "Mở cài đặt Công cụ phần tử",
        exit: "Thoát",
        exitTip: "Thoát Công cụ phần tử (Esc)"
      },
      overlay: {
        clickToZap: "Nhấp để xóa",
        clickToEdit: "Nhấp để sửa chữ",
        dragBody: "Kéo thân để {{type}} • Kéo góc để đổi kích thước",
        clickToHide: "Nhấp để ẩn"
      },
      logic: {
        zapped: "Đã xóa phần tử!",
        hidden: "Đã ẩn phần tử",
        resized: "Đã đổi kích thước phần tử",
        textUpdated: "Đã cập nhật văn bản",
        undone: "Đã hoàn tác",
        undoneDetail: "Đã hoàn tác {{action}}",
        closed: "Đã đóng Công cụ phần tử",
        active: "Công cụ phần tử đang bật",
        activeDetail: "Chọn công cụ trên thanh công cụ • Esc để thoát",
        scope: "Phạm vi: <{{tag}}>",
        scopeDetail: "Cấp +{{depth}} (Nhấn - để thu hẹp)",
        scrollUnfrozen: "Đã mở khóa cuộn trang",
        scrollUnfrozenDetail: "Đã khôi phục overflow: auto"
      }
    },
    quickHub: {
      title: "Trung tâm nhanh",
      settings: {
        actions: {
          pipTitle: "Xem Video ở chế độ PiP",
          colorPickerTitle: "Chấm màu màn hình",
          elementToysTitle: "Công cụ phần tử",
          scrollTopTitle: "Cuộn lên đầu trang",
          scrollBottomTitle: "Cuộn xuống cuối trang",
          resetZoomTitle: "Đặt lại thu phóng trang",
          cleanUrlTitle: "Sao chép URL sạch",
          allowRightClickTitle: "Cho phép chuột phải",
          copyMarkdownTitle: "Sao chép trang Markdown",
          videoScreenshotTitle: "Chụp khung hình video"
        }
      },
      logic: {
        noToolsActive: "Chưa có công cụ nào bật. Hãy bật tính năng trong popup Browse Assist.",
        triggerTooltip: "Trung tâm nhanh (Công cụ tức thì)",
        triggerAria: "Trung tâm nhanh",
        cleanUrlCopied: "Đã sao chép URL sạch",
        markdownCopied: "Đã sao chép trang Markdown",
        noVideoFound: "Không tìm thấy video đang phát trên trang này",
        siteRulesAdd: "Gặp lỗi? Thêm quy tắc",
        siteRulesAddTip: "Có công cụ làm phiền trên trang này? Thêm quy tắc trang.",
        siteRulesActive: "Đang có quy tắc ({{count}})",
        siteRulesActiveTip: "Xem hoặc chỉnh sửa quy tắc áp dụng trên trang này."
      }
    }
  }
}
