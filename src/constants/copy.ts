export const BRAND = {
  NAME_JA: "民泊",
  NAME_EN: "minpaku",
  TAGLINE: "日本の、余白を旅する。",
} as const;

export const SECTION_LABELS = {
  MA: "間",
  NIWA: "庭",
  KURASHI: "暮",
  IRI: "入",
  CHIKU: "築",
  TOTONOERU: "整",
} as const;

export const HERO_COPY = {
  guest: {
    eyebrow: "minpaku",
    headline: "静けさに、泊まる。",
    body: "数日だけ、その町に住む。",
    ctaPrimary: "宿を探す",
    ctaSecondary: "コンセプト",
  },
  loggedIn: {
    eyebrowPrefix: "",
    eyebrowSuffix: "さん",
    headline: "おかえりなさい。",
    body: "予約中の宿と、訪れた町の記録。",
    ctaPrimary: "宿を探す",
    ctaSecondary: "マイページ",
  },
} as const;

export const LISTINGS_SECTION_COPY = {
  label: SECTION_LABELS.MA,
  headlineSegments: ["一軒家、", "マンション、", "個室、", "シェアルーム。"],
  body: "どれも、誰かが暮らしていた家。",
  allListingsCta: "すべての宿を見る",
} as const;

export const NIWA_SECTION_COPY = {
  label: SECTION_LABELS.NIWA,
  headline: "静かな町、静かな宿。",
  body: "観光地の喧騒から、少し離れたところに。",
} as const;

export const CONCEPT_SECTION_COPY = {
  label: SECTION_LABELS.KURASHI,
  headline: "暮らす。",
  body: "ホテルではない、家でもない。数日だけ、その町の誰かの家に泊まる。",
  essays: [
    {
      label: "静",
      headline: "静けさは、音がないことではない。",
      paragraphs: [
        "町の朝のささやきが聞こえる場所。",
        "自分の足音に気づく廊下。",
        "風が木と話している窓の外。",
        "それを静けさと呼ぶ。",
      ],
    },
    {
      label: "間",
      headline: "ホテルでもなく、家でもない。",
      paragraphs: [
        "ロビーはない。フロントも、朝食会場のざわめきも。",
        "かといって自分の家でもない。見知らぬ天井を見上げ、誰かの本棚を眺める。",
        "その「間（あわい）」に minpaku はある。",
      ],
    },
    {
      label: "余",
      headline: "余白のなかに旅は戻ってくる。",
      paragraphs: [
        "観光でなく、訪問でもない。数日だけその町に住む。",
        "コンビニの場所を覚え、朝食のパンを選ぶ。夕暮れの光を窓から眺める。",
        "予定も装飾も、詰め込みすぎない。",
        "余白のなかで旅人は自分に戻る。",
      ],
    },
  ],
  closingLines: [
    "ホテルでもない、家でもない。",
    "数日だけその町の誰かの家に泊まる。",
    "それを minpaku と呼ぶ。",
  ],
} as const;

export const FOOTER_COPY = {
  claim: BRAND.TAGLINE,
  copyrightPrefix: "© ",
  copyrightSuffix: ` ${BRAND.NAME_JA} / ${BRAND.NAME_EN}`,
  navLabel: "サイトマップ",
} as const;

export const NAV_COPY = {
  home: "ホーム",
  listings: "物件一覧",
  dashboard: "マイページ",
  hostDashboard: "ホストダッシュボード",
  login: "ログイン",
  register: "無料ではじめる",
  logout: "ログアウト",
  menuOpen: "メニューを開く",
  menuClose: "メニューを閉じる",
} as const;

export const SITE_META = {
  title: `${BRAND.NAME_JA} / ${BRAND.NAME_EN} ── ${BRAND.TAGLINE}`,
  description: "静けさに、泊まる。日本の風情と余白を旅する、民泊プラットフォーム。",
} as const;

export const IMAGE_FALLBACK_COPY = {
  altSuffix: "の宿",
  placeholderLetter: "宿",
} as const;

export const LOGIN_COPY = {
  sectionLabel: SECTION_LABELS.IRI,
  eyebrow: "minpaku",
  headline: "この町に、泊まる。",
  subHeadline: "ログイン",
  body: "Google でサインインすると、予約の確認とホスト機能が使えるようになります。",
  googleCta: "Google でログイン",
  imageAltFallback: "静かな宿の景色",
} as const;

export const LISTINGS_PAGE_COPY = {
  sectionLabel: SECTION_LABELS.MA,
  headline: "宿を、一軒ずつ。",
  body: "地名とカテゴリ、人数と価格から、静かに絞り込んでいく。",
  emptyTitle: "該当する宿は、いまは見当たりません。",
  emptyBody: "条件を少し広げて、もう一度探してみてください。",
  filterHeading: "絞り込み",
  categoryLabel: "カテゴリ",
  locationLabel: "地名",
  priceMinLabel: "下限価格",
  priceMaxLabel: "上限価格",
  guestCountLabel: "人数",
  applyCta: "この条件で探す",
  clearCta: "条件をクリア",
  resultsLabel: "件の宿が見つかりました",
  anyCategoryOption: "すべて",
} as const;

export const PRICE_PARTS = {
  currency: "￥",
  perNightSuffix: "（1泊）",
  perNightShort: " / 泊",
  nightsUnit: "泊",
} as const;

export const RESERVATION_MESSAGES = {
  errorDatesRequired: "宿泊日をお選びください。",
  errorMinNightsPrefix: "最低",
  errorMinNightsSuffix: "泊以上で予約してください。",
  errorGeneric: "予約に失敗しました。",
  inProgress: "予約を送っています…",
  successRedirect: "予約が完了しました。",
  resumeTitle: "予約内容を復元しました。",
  resumeBody: "内容をご確認のうえ、もう一度「予約を申し込む」を押してください。",
} as const;

export const RESERVATION_CELEBRATION_COPY = {
  stampLabel: "結",
  headline: "静けさに、送りました。",
} as const;

export const RESERVATION_CANCEL_COPY = {
  stampLabel: "解",
} as const;

export const HOST_LISTING_ACTIONS_COPY = {
  eyebrow: "あなたの宿",
  headline: "この宿はあなたが掲載しています。",
  body: "掲載内容の確認・変更・取り下げは管理画面から行えます。",
  editCta: "掲載を整える",
  dashboardCta: "ホストダッシュボードへ",
} as const;

export const LISTING_BADGE_COPY = {
  ownListing: "あなたの宿",
} as const;

export const FILTER_SENTINEL = {
  anyCategory: "__any_category__",
} as const;

export const LISTING_DETAIL_COPY = {
  galleryLabel: "写真",
  descriptionLabel: "この宿について",
  specRoomsLabel: "寝室",
  specBathsLabel: "浴室",
  specGuestsLabel: "定員",
  specRoomsUnit: "室",
  specBathsUnit: "室",
  specGuestsUnit: "名",
  hostLabel: "ホスト",
  locationLabel: "所在",
  reserveLabel: "予約する",
  pricePerNight: "（1泊）",
  reserveHeadline: "この宿に泊まる",
  reserveCta: "予約を申し込む",
  reserveReadingDates: "宿泊日を選んでください",
  reserveGuestCount: "宿泊人数",
  reserveDurationLabel: "宿泊日",
  reserveTotalLabel: "合計",
  reserveNightsUnit: "泊",
  reserveGuestUnit: "名",
  reserveAuthRequired: "予約にはログインが必要です。",
} as const;

export const DASHBOARD_COPY = {
  sectionLabel: SECTION_LABELS.KURASHI,
  headline: "旅のしるべ。",
  body: "これまでと、これからの宿。",
  tabUpcoming: "これからの宿",
  tabPast: "過ぎた宿",
  emptyUpcomingTitle: "予約はまだありません。",
  emptyUpcomingBody: "旅の予定を、ここに書き留めていきましょう。",
  emptyUpcomingCta: "宿を探す",
  emptyPastTitle: "過ぎた宿は、まだ記されていません。",
  emptyPastBody: "最初の一泊が、この場所の最初の記憶になります。",
  reservationCheckIn: "チェックイン",
  reservationCheckOut: "チェックアウト",
  reservationGuests: "名",
  reservationTotal: "合計",
  profileGuestLabel: "ゲスト",
  profileEmailLabel: "メール",
  hostDashboardLink: "ホストダッシュボードへ",
  detailCta: "詳細を見る",
  cancelCta: "キャンセル",
} as const;

export const HOST_DASHBOARD_COPY = {
  sectionLabel: SECTION_LABELS.NIWA,
  headline: "宿の、裏側。",
  body: "掲載中の物件と、訪れる人の気配。",
  newListingCta: "新しい宿を掲載",
  emptyTitle: "まだ掲載している宿はありません。",
  emptyBody: "最初の一軒を、ここから始めましょう。",
  editCta: "編集",
  deleteCta: "削除",
  deleteConfirm: "この宿の掲載を取り下げますか？",
  listingsHeadline: "掲載中の宿",
  imagesCountLabel: "枚",
  reservationsCountLabel: "件の予約",
} as const;

export const ERROR_MESSAGES = {
  uploadImageFailed: "画像のアップロードに失敗しました。",
  createListingFailed: "物件の登録に失敗しました。",
  updateListingFailed: "物件の更新に失敗しました。",
  deleteListingFailed: "物件の削除に失敗しました。",
  createReservationFailed: "予約の作成に失敗しました。",
  cancelReservationFailed: "予約のキャンセルに失敗しました。",
  requiresAuth: "ログインが必要です。",
  forbidden: "この操作は許可されていません。",
  invalidInput: "入力内容を確認してください。",
  listingNotFound: "宿情報が取得できませんでした。",
} as const;

export const HOST_FORM_COPY = {
  sectionLabelNew: SECTION_LABELS.CHIKU,
  sectionLabelEdit: SECTION_LABELS.TOTONOERU,
  eyebrowNew: "新しい宿",
  eyebrowEdit: "掲載の見直し",
  newHeadline: "宿を、ひとつ掲載する。",
  editHeadline: "掲載内容を、整える。",
  fieldTitleLabel: "宿の名前",
  fieldTitlePlaceholder: "例：京都東山の町家",
  fieldCategoryLabel: "カテゴリ",
  fieldDescriptionLabel: "宿について",
  fieldDescriptionPlaceholder: "佇まい、周辺、泊まる人へのひとこと。",
  fieldPriceLabel: "1泊あたりの価格（円）",
  fieldLocationLabel: "所在地",
  fieldLocationPlaceholder: "例：京都市東山区",
  fieldRoomsLabel: "寝室数",
  fieldBathroomsLabel: "浴室数",
  fieldGuestsLabel: "最大宿泊人数",
  fieldImagesLabel: "写真",
  fieldImagesHint: "JPEG / PNG / WebP（1枚あたり最大 5MB）",
  submitNewCta: "この内容で掲載する",
  submitEditCta: "変更を保存する",
  cancelCta: "やめる",
  deleteCta: "この宿を削除する",
  uploadingLabel: "アップロード中…",
  savingLabel: "保存中…",
  addImageCta: "追加",
  imageRemoveLabel: "削除",
  imagePreviewAltPrefix: "プレビュー ",
} as const;
