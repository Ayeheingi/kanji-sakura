import type { AppLanguage } from "../components/PreferencesProvider";

// Words in {braces} are filled in by the page.
export const uiText = {
  levelWord: {
    en: "{level} words",
    ja: "{level} の単語",
    my: "{level} စကားလုံးများ",
  },
  wordBook: {
    en: "Word book",
    ja: "単語帳",
    my: "စကားလုံးစာအုပ်",
  },
  chooseWordBook: {
    en: "Choose your word book",
    ja: "単語帳を選ぶ",
    my: "စကားလုံးစာအုပ် ရွေးပါ",
  },
  studyBook: {
    en: "Study book",
    ja: "漢字の本",
    my: "လေ့လာရေးစာအုပ်",
  },
  chooseStudyBook: {
    en: "Choose your JLPT book",
    ja: "JLPTの本を選ぶ",
    my: "JLPT စာအုပ် ရွေးပါ",
  },
  kanjiBook: {
    en: "{level} Kanji Book",
    ja: "{level} 漢字の本",
    my: "{level} Kanji စာအုပ်",
  },
  pickLevelFirst: {
    en: "Choose a level, then open a chapter.",
    ja: "レベルを選んで、章を開いてください。",
    my: "Level ရွေးပြီး အခန်းတစ်ခန်း ဖွင့်ပါ။",
  },
  pickChapter: {
    en: "Choose a chapter to begin.",
    ja: "章を選んで始めましょう。",
    my: "အခန်းတစ်ခန်းရွေးပြီး စလိုက်ပါ။",
  },
  nWords: {
    en: "{n} words",
    ja: "{n} 語",
    my: "စကားလုံး {n} လုံး",
  },
  nKanji: {
    en: "{n} kanji",
    ja: "{n} 字",
    my: "Kanji {n} လုံး",
  },
  open: {
    en: "Open",
    ja: "開く",
    my: "ဖွင့်မယ်",
  },
  contents: {
    en: "Contents",
    ja: "目次",
    my: "မာတိကာ",
  },
  changeLevel: {
    en: "Change level",
    ja: "レベルを変える",
    my: "Level ပြောင်းမယ်",
  },
  chapterN: {
    en: "Chapter {n}",
    ja: "第{n}章",
    my: "အခန်း {n}",
  },
  backToChapters: {
    en: "Back to chapters",
    ja: "章の一覧に戻る",
    my: "အခန်းများသို့ ပြန်သွားမယ်",
  },
  searchInChapter: {
    en: "Search in this chapter",
    ja: "この章の中を探す",
    my: "ဒီအခန်းထဲမှာ ရှာမယ်",
  },
  searchHint: {
    en: "Kanji, reading or meaning",
    ja: "漢字、読み方、意味",
    my: "Kanji၊ အသံထွက်၊ အဓိပ္ပာယ်",
  },
  noResult: {
    en: "Nothing found. Try another word.",
    ja: "見つかりませんでした。別の言葉で試してください。",
    my: "ရှာမတွေ့ပါ။ တခြားစကားလုံးနဲ့ ထပ်ရှာကြည့်ပါ။",
  },
  backToWords: {
    en: "Back to words",
    ja: "単語に戻る",
    my: "စကားလုံးများသို့ ပြန်သွားမယ်",
  },
  on: {
    en: "On reading",
    ja: "音読み",
    my: "အွန်းဖတ်သံ",
  },
  kun: {
    en: "Kun reading",
    ja: "訓読み",
    my: "ခွန်းဖတ်သံ",
  },
  none: {
    en: "none",
    ja: "なし",
    my: "မရှိပါ",
  },
  meaning: {
    en: "Meaning",
    ja: "意味",
    my: "အဓိပ္ပာယ်",
  },
  mainWords: {
    en: "Example words",
    ja: "例の言葉",
    my: "ဥပမာ စကားလုံးများ",
  },
  kanjiInWord: {
    en: "Kanji in this word",
    ja: "この言葉の漢字",
    my: "ဒီစကားလုံးထဲက Kanji",
  },
  relatedWords: {
    en: "Related words",
    ja: "関連する言葉",
    my: "ဆက်စပ်စကားလုံးများ",
  },
  previous: {
    en: "Previous",
    ja: "前へ",
    my: "ရှေ့တစ်ခု",
  },
  next: {
    en: "Next",
    ja: "次へ",
    my: "နောက်တစ်ခု",
  },
  practiceTitle: {
    en: "{level} Kanji Practice",
    ja: "{level} 漢字の練習",
    my: "{level} Kanji လေ့ကျင့်ခန်း",
  },
  practiceIntro: {
    en: "Look at the card first, then type what you remember.",
    ja: "カードを見てから、覚えたことを入力しましょう。",
    my: "ကတ်ကို အရင်ကြည့်ပြီး မှတ်မိတာကို ရိုက်ထည့်ပါ။",
  },
  chooseLevel: {
    en: "Choose level",
    ja: "レベルを選ぶ",
    my: "Level ရွေးပါ",
  },
  chooseChapter: {
    en: "Choose chapter",
    ja: "章を選ぶ",
    my: "အခန်း ရွေးပါ",
  },
  allChapters: {
    en: "All chapters",
    ja: "すべての章",
    my: "အခန်းအားလုံး",
  },
  tapToShow: {
    en: "Tap to show the answer",
    ja: "タップして答えを見る",
    my: "နှိပ်ပြီး အဖြေကြည့်ပါ",
  },
  hideAnswer: {
    en: "Hide the answer",
    ja: "答えを隠す",
    my: "အဖြေကို ဖုံးမယ်",
  },
  typeAndCheck: {
    en: "Type and check",
    ja: "入力して確認",
    my: "ရိုက်ထည့်ပြီး စစ်မယ်",
  },
  score: {
    en: "Score {right}/{total}",
    ja: "正解 {right}/{total}",
    my: "ရမှတ် {right}/{total}",
  },
  typeMeaning: {
    en: "Type the meaning in English or Myanmar",
    ja: "意味を英語かミャンマー語で入力",
    my: "အဓိပ္ပာယ်ကို မြန်မာလို (သို့) အင်္ဂလိပ်လို ရိုက်ပါ",
  },
  typeReading: {
    en: "Type the reading in hiragana or katakana",
    ja: "読み方をひらがなかカタカナで入力",
    my: "အသံထွက်ကို hiragana (သို့) katakana နဲ့ ရိုက်ပါ",
  },
  check: {
    en: "Check",
    ja: "確認する",
    my: "စစ်မယ်",
  },
  correct: {
    en: "Correct",
    ja: "正解",
    my: "မှန်ပါတယ်",
  },
  answerIs: {
    en: "Answer: {answer}",
    ja: "答え：{answer}",
    my: "အဖြေ - {answer}",
  },
  quizTitle: {
    en: "{level} Quiz",
    ja: "{level} クイズ",
    my: "{level} စာမေးပွဲ",
  },
  quizType: {
    en: "Quiz type",
    ja: "クイズの種類",
    my: "မေးခွန်းအမျိုးအစား",
  },
  modeReading: {
    en: "Word reading",
    ja: "単語の読み方",
    my: "စကားလုံး အသံထွက်",
  },
  modeMeaning: {
    en: "Word meaning",
    ja: "単語の意味",
    my: "စကားလုံး အဓိပ္ပာယ်",
  },
  modeKanji: {
    en: "Kanji meaning",
    ja: "漢字の意味",
    my: "Kanji အဓိပ္ပာယ်",
  },
  order: {
    en: "Order",
    ja: "出題順",
    my: "မေးမယ့်အစဉ်",
  },
  shuffled: {
    en: "Mixed",
    ja: "ランダム",
    my: "ရောမေး",
  },
  inOrder: {
    en: "In order",
    ja: "順番どおり",
    my: "အစဉ်လိုက်",
  },
  questions: {
    en: "Questions",
    ja: "出題する問題",
    my: "မေးမယ့်မေးခွန်း",
  },
  allQuestions: {
    en: "All",
    ja: "すべて",
    my: "အားလုံး",
  },
  mistakesOnly: {
    en: "My mistakes ({n})",
    ja: "間違えた問題（{n}）",
    my: "မှားခဲ့တာများ ({n})",
  },
  nOfTotal: {
    en: "{n} of {total}",
    ja: "{n} / {total}",
    my: "{total} ခုမှာ {n} ခုမြောက်",
  },
  yourAnswer: {
    en: "Your answer",
    ja: "あなたの答え",
    my: "သင့်အဖြေ",
  },
  skip: {
    en: "Skip",
    ja: "とばす",
    my: "ကျော်မယ်",
  },
  wordDetail: {
    en: "About this word",
    ja: "この言葉を見る",
    my: "ဒီစကားလုံးကို ကြည့်မယ်",
  },
  kanjiDetail: {
    en: "About this kanji",
    ja: "この漢字を見る",
    my: "ဒီ Kanji ကို ကြည့်မယ်",
  },
  finished: {
    en: "All done!",
    ja: "おつかれさまでした！",
    my: "ပြီးပါပြီ!",
  },
  noMistakes: {
    en: "No mistakes to review here.",
    ja: "復習する問題はありません。",
    my: "ဒီမှာ ပြန်လေ့ကျင့်စရာ အမှား မရှိပါ။",
  },
  again: {
    en: "Start again",
    ja: "もう一度",
    my: "နောက်တစ်ခေါက် စမယ်",
  },
  reviewMistakes: {
    en: "Practise mistakes ({n})",
    ja: "間違いを復習（{n}）",
    my: "မှားတာတွေ ပြန်လေ့ကျင့်မယ် ({n})",
  },
  loading: {
    en: "Loading...",
    ja: "読み込み中...",
    my: "ဖွင့်နေပါတယ်...",
  },
  searchTitle: {
    en: "Find kanji and words",
    ja: "漢字と言葉を探す",
    my: "Kanji နဲ့ စကားလုံး ရှာမယ်",
  },
  searchLibrary: {
    en: "{kanji} kanji and {words} words, from N5 to N1.",
    ja: "N5からN1まで、漢字{kanji}字、単語{words}語。",
    my: "N5 ကနေ N1 အထိ Kanji {kanji} လုံး၊ စကားလုံး {words} လုံး။",
  },
  kanji: {
    en: "Kanji",
    ja: "漢字",
    my: "Kanji",
  },
  wordsHeading: {
    en: "Words",
    ja: "単語",
    my: "စကားလုံးများ",
  },
  resultCount: {
    en: "{n} of {total}",
    ja: "{total}件中{n}件",
    my: "{total} ခုမှာ {n} ခု",
  },
  progressTitle: {
    en: "Your progress",
    ja: "学習の記録",
    my: "သင့်တိုးတက်မှု",
  },
  progressIntro: {
    en: "A word counts after its lesson, after one right answer, or when you mark it.",
    ja: "レッスンで学んだ単語、正解した単語、「覚えた」にした単語を数えます。",
    my: "သင်ခန်းစာမှာ လေ့လာပြီးတဲ့ စကားလုံး၊ မှန်အောင်ဖြေနိုင်တဲ့ စကားလုံးနဲ့ သိပြီးလို့ မှတ်ထားတဲ့ စကားလုံးတွေကို ရေတွက်ပါတယ်။",
  },
  learnedOf: {
    en: "{n} of {total} words",
    ja: "{total}語中{n}語",
    my: "စကားလုံး {total} လုံးမှာ {n} လုံး",
  },
  takeQuiz: {
    en: "Take a quiz",
    ja: "クイズをする",
    my: "စာမေးပွဲ ဖြေမယ်",
  },
  clearProgress: {
    en: "Clear my progress",
    ja: "記録を消す",
    my: "မှတ်တမ်းကို ဖျက်မယ်",
  },
  clearSure: {
    en: "Clear everything? This cannot be undone.",
    ja: "すべて消しますか？元に戻せません。",
    my: "အားလုံးဖျက်မှာလား။ ပြန်ယူလို့ မရပါ။",
  },
  yesClear: {
    en: "Yes, clear",
    ja: "はい、消す",
    my: "ဖျက်မယ်",
  },
  cancel: {
    en: "Cancel",
    ja: "やめる",
    my: "မဖျက်တော့ပါ",
  },
  levelN5: {
    en: "First kanji for numbers, days, people and simple nouns.",
    ja: "数字、曜日、人、身近な名詞のはじめての漢字。",
    my: "ဂဏန်း၊ နေ့ရက်၊ လူနဲ့ လွယ်ကူတဲ့ နာမ်တွေအတွက် ပထမဆုံး Kanji များ။",
  },
  levelN4: {
    en: "Daily-life kanji for nature, actions, feelings and school.",
    ja: "自然、動作、気持ち、学校など、日常生活の漢字。",
    my: "သဘာဝ၊ လုပ်ဆောင်ချက်၊ ခံစားချက်၊ ကျောင်းအကြောင်း နေ့စဉ်သုံး Kanji များ။",
  },
  levelN3: {
    en: "Intermediate kanji for work, society and description.",
    ja: "仕事、社会、説明に使う中級の漢字。",
    my: "အလုပ်၊ လူမှုရေးနဲ့ ဖော်ပြချက်တွေအတွက် အလယ်အလတ်အဆင့် Kanji များ။",
  },
  levelN2: {
    en: "Upper-intermediate kanji for news, essays and abstract ideas.",
    ja: "ニュース、文章、抽象的な話題の中上級の漢字。",
    my: "သတင်း၊ စာစီစာကုံးနဲ့ အတွေးအခေါ်တွေအတွက် အထက်အလတ်အဆင့် Kanji များ။",
  },
  levelN1: {
    en: "Advanced kanji for formal writing and literature.",
    ja: "論文や文学に出てくる上級の漢字。",
    my: "တရားဝင်စာနဲ့ စာပေတွေမှာ သုံးတဲ့ အဆင့်မြင့် Kanji များ။",
  },
  countAsRight: {
    en: "My answer means the same",
    ja: "同じ意味なので正解にする",
    my: "ကိုယ့်အဖြေလည်း အဓိပ္ပာယ်တူပါတယ်",
  },
  notFoundTitle: {
    en: "This page does not exist",
    ja: "ページが見つかりません",
    my: "ဒီစာမျက်နှာ မရှိပါ",
  },
  goHome: {
    en: "Go to the home page",
    ja: "ホームに戻る",
    my: "ပင်မစာမျက်နှာသို့ သွားမယ်",
  },
  profileTitle: {
    en: "My page",
    ja: "マイページ",
    my: "ကိုယ့်စာမျက်နှာ",
  },
  guest: {
    en: "Guest",
    ja: "ゲスト",
    my: "ဧည့်သည် (Guest)",
  },
  guestNote: {
    en: "You are using the app as a guest. Your name and progress are saved on this device only.",
    ja: "ゲストとして使っています。名前と記録はこの端末だけに保存されます。",
    my: "Guest အဖြစ် သုံးနေပါတယ်။ နာမည်နဲ့ မှတ်တမ်းကို ဒီဖုန်း (သို့) ကွန်ပျူတာထဲမှာပဲ သိမ်းထားပါတယ်။",
  },
  hello: {
    en: "Hello, {name}!",
    ja: "{name}さん、こんにちは！",
    my: "မင်္ဂလာပါ {name}!",
  },
  editProfile: {
    en: "Change name and picture",
    ja: "名前と画像を変える",
    my: "နာမည်နဲ့ ပုံ ပြောင်းမယ်",
  },
  yourName: {
    en: "Your name",
    ja: "名前",
    my: "သင့်နာမည်",
  },
  chooseAvatar: {
    en: "Choose a friend",
    ja: "キャラクターを選ぶ",
    my: "အဖော်လေး ရွေးပါ",
  },
  done: {
    en: "Done",
    ja: "完了",
    my: "ပြီးပြီ",
  },
  planTitle: {
    en: "Study plan",
    ja: "学習プラン",
    my: "လေ့လာရေးအစီအစဉ်",
  },
  planIntro: {
    en: "Choose a small goal. The app shares the words over your study days.",
    ja: "小さな目標を決めましょう。学習する日に単語を割り当てます。",
    my: "ပန်းတိုင်သေးသေးလေး ရွေးပါ။ App က စကားလုံးတွေကို လေ့လာမယ့်ရက်တွေအလိုက် ခွဲပေးပါမယ်။",
  },
  goalLevel: {
    en: "Level to finish",
    ja: "目標レベル",
    my: "ပြီးအောင်လုပ်မယ့် Level",
  },
  perDay: {
    en: "New words a day",
    ja: "1日の新しい単語",
    my: "တစ်ရက်ကို စကားလုံးအသစ်",
  },
  studyDays: {
    en: "Study days",
    ja: "学習する曜日",
    my: "လေ့လာမယ့်နေ့များ",
  },
  savePlan: {
    en: "Start this plan",
    ja: "このプランで始める",
    my: "ဒီအစီအစဉ်နဲ့ စမယ်",
  },
  changePlan: {
    en: "Change the plan",
    ja: "プランを変える",
    my: "အစီအစဉ် ပြောင်းမယ်",
  },
  today: {
    en: "Today",
    ja: "今日",
    my: "ဒီနေ့",
  },
  todayGoal: {
    en: "{n} of {total} new words today",
    ja: "今日の新しい単語 {n} / {total}",
    my: "ဒီနေ့ စကားလုံးအသစ် {total} လုံးမှာ {n} လုံး ပြီး",
  },
  reviewsToday: {
    en: "Reviews right today: {n}",
    ja: "今日の復習の正解: {n}",
    my: "ဒီနေ့ ပြန်နွှေးပြီး မှန်တာ: {n}",
  },
  kanjiKnown: {
    en: "Kanji meanings answered right: {n} of {total}",
    ja: "意味が正解だった漢字: {total}字中{n}字",
    my: "အဓိပ္ပာယ် မှန်အောင်ဖြေပြီး Kanji: {total} လုံးမှာ {n} လုံး",
  },
  profileTab: {
    en: "My page",
    ja: "マイページ",
    my: "ကိုယ်ပိုင်",
  },
  viewSwitch: {
    en: "How to see this chapter",
    ja: "この章の見方",
    my: "ဒီအခန်းကို ကြည့်မယ့်ပုံစံ",
  },
  view_focus: {
    en: "One by one",
    ja: "1字ずつ",
    my: "တစ်လုံးချင်း",
  },
  view_book: {
    en: "Book",
    ja: "本",
    my: "စာအုပ်",
  },
  view_cards: {
    en: "Cards",
    ja: "カード",
    my: "ကတ်",
  },
  show: {
    en: "Show",
    ja: "見る",
    my: "ပြမယ်",
  },
  hideReadings: {
    en: "Hide readings",
    ja: "読み方をかくす",
    my: "အသံထွက် ဖျောက်",
  },
  hideMeanings: {
    en: "Hide meanings",
    ja: "意味をかくす",
    my: "အဓိပ္ပာယ် ဖျောက်",
  },
  studiedKanji: {
    en: "{n} of {total} kanji studied",
    ja: "{total}字中{n}字を学習済み",
    my: "Kanji {total} လုံးမှာ {n} လုံး လေ့လာပြီး",
  },
  studiedNext: {
    en: "I studied this, next",
    ja: "学習した、次へ",
    my: "လေ့လာပြီးပြီ၊ ရှေ့ဆက်မယ်",
  },
  studiedNote: {
    en: "Previous and Next only turn the page. They do not count as studied.",
    ja: "「前へ」と「次へ」は見るだけで、学習済みにはなりません。",
    my: "ရှေ့/နောက် ခလုတ်တွေက ကြည့်ရုံပါ၊ လေ့လာပြီးအဖြစ် မရေတွက်ပါဘူး။",
  },
  chapterStudied: {
    en: "You reached the end of this chapter!",
    ja: "この章の最後まで来ました！",
    my: "ဒီအခန်း အဆုံးကို ရောက်ပါပြီ!",
  },
  nowRecall: {
    en: "Now try to remember what you studied today.",
    ja: "今日学んだことを思い出してみましょう。",
    my: "ဒီနေ့ လေ့လာခဲ့တာတွေကို ပြန်မှတ်မိလား စမ်းကြည့်ပါ။",
  },
  keepLearning: {
    en: "Keep learning",
    ja: "学習を続ける",
    my: "ဆက်လေ့လာမယ်",
  },
  startLesson: {
    en: "Start the lesson",
    ja: "レッスンを始める",
    my: "သင်ခန်းစာ စမယ်",
  },
  reviewTitle: {
    en: "Review",
    ja: "復習",
    my: "ပြန်နွှေး",
  },
  dueHow: {
    en: "Words you study come back here after 1, 3, 7 days and more.",
    ja: "学習した単語は、1日、3日、7日後と、ここに戻ってきます。",
    my: "လေ့လာပြီးတဲ့ စကားလုံးတွေက ၁ ရက်၊ ၃ ရက်၊ ၇ ရက် စသဖြင့် ကြာရင် ဒီမှာ ပြန်ပေါ်လာပါမယ်။",
  },
  todayStudied: {
    en: "Studied today: {n} words",
    ja: "今日学んだ単語: {n}語",
    my: "ဒီနေ့ လေ့လာပြီး စကားလုံး: {n} လုံး",
  },
  mistakesTitle: {
    en: "{level} mistakes to try again",
    ja: "{level} 間違えた問題",
    my: "{level} ပြန်လေ့ကျင့်ရန် အမှားများ",
  },
  waysToStudy: {
    en: "Ways to study",
    ja: "学び方",
    my: "လေ့လာနည်းများ",
  },
  textSize: {
    en: "Text size",
    ja: "文字の大きさ",
    my: "စာလုံးအရွယ်အစား",
  },
  size_normal: {
    en: "Normal",
    ja: "標準",
    my: "ပုံမှန်",
  },
  size_large: {
    en: "Large",
    ja: "大",
    my: "ကြီး",
  },
  size_largest: {
    en: "Largest",
    ja: "特大",
    my: "အကြီးဆုံး",
  },
  continueLevel: {
    en: "Continue {level}",
    ja: "{level}の続き",
    my: "{level} ဆက်လေ့လာမယ်",
  },
  roundSize: {
    en: "Questions in one round",
    ja: "1回の問題数",
    my: "တစ်ကြိမ်မှာ မေးခွန်းဘယ်နှစ်ခု",
  },
  nextRound: {
    en: "Next {n} questions",
    ja: "次の{n}問",
    my: "နောက်ထပ် မေးခွန်း {n} ခု",
  },
  goalReached: {
    en: "Goal reached! Well done.",
    ja: "目標達成！よくできました。",
    my: "ဒီနေ့ပန်းတိုင် ပြည့်ပါပြီ! တော်လိုက်တာ။",
  },
  restDay: {
    en: "No study planned today. Rest well!",
    ja: "今日はお休みの日です。ゆっくりしてね。",
    my: "ဒီနေ့ နားရက်ပါ။ ကောင်းကောင်းနားပါ!",
  },
  todayWords: {
    en: "Words for today",
    ja: "今日の単語",
    my: "ဒီနေ့ လေ့လာမယ့် စကားလုံးများ",
  },
  readThenQuiz: {
    en: "Read them first, then take the quiz.",
    ja: "まず読んで、それからクイズをしましょう。",
    my: "အရင်ဖတ်ကြည့်ပြီးမှ စာမေးပွဲ ဖြေပါ။",
  },
  quizToday: {
    en: "Quiz on today's words",
    ja: "今日の単語をクイズ",
    my: "ဒီနေ့စကားလုံးတွေ ဖြေမယ်",
  },
  schedule: {
    en: "Coming days",
    ja: "これからの予定",
    my: "ရှေ့ရက်များ",
  },
  finishDate: {
    en: "At this pace you finish {level} around {date}.",
    ja: "このペースなら、{date}ごろに{level}が終わります。",
    my: "ဒီအတိုင်းဆိုရင် {level} ကို {date} ဝန်းကျင်မှာ ပြီးပါမယ်။",
  },
  levelDone: {
    en: "You have learned every word of {level}!",
    ja: "{level}の単語をすべて覚えました！",
    my: "{level} စကားလုံးအားလုံး သိပြီးပါပြီ!",
  },
  setGoal: {
    en: "Set a daily goal",
    ja: "1日の目標を決める",
    my: "နေ့စဉ်ပန်းတိုင် သတ်မှတ်မယ်",
  },
  setGoalText: {
    en: "A few words every day is enough to begin.",
    ja: "毎日少しずつで大丈夫です。",
    my: "တစ်ရက်ကို စကားလုံးနည်းနည်းနဲ့ စလို့ရပါတယ်။",
  },
  openPlan: {
    en: "See the plan",
    ja: "プランを見る",
    my: "အစီအစဉ် ကြည့်မယ်",
  },
  thisWeek: {
    en: "The last 7 days",
    ja: "この7日間",
    my: "ပြီးခဲ့တဲ့ ၇ ရက်",
  },
  rightAnswers: {
    en: "{n} right",
    ja: "正解{n}",
    my: "{n} ခုမှန်",
  },
  learned: {
    en: "Learned",
    ja: "覚えた",
    my: "သိပြီး",
  },
  markLearned: {
    en: "Mark as learned",
    ja: "覚えた単語にする",
    my: "သိပြီးလို့ မှတ်မယ်",
  },
  unmarkLearned: {
    en: "Not learned yet",
    ja: "まだ覚えていない",
    my: "မသိသေးဘူးလို့ ပြောင်းမယ်",
  },
  learnedShort: {
    en: "{n} of {total} learned",
    ja: "{total}語中{n}語 覚えた",
    my: "{total} မှာ {n} သိပြီး",
  },
  todaysRound: {
    en: "Today's words",
    ja: "今日の単語",
    my: "ဒီနေ့စကားလုံးများ",
  },
  guideTitle: {
    en: "How to study",
    ja: "学び方ガイド",
    my: "လေ့လာနည်းလမ်းညွှန်",
  },
  modeChoice: {
    en: "Pick the kanji",
    ja: "漢字を選ぶ",
    my: "Kanji ရွေးရန်",
  },
  pickKanji: {
    en: "Which kanji is right?",
    ja: "正しい漢字はどれですか。",
    my: "မှန်တဲ့ kanji က ဘယ်ဟာလဲ",
  },
  dueToday: {
    en: "Time to review ({n})",
    ja: "復習の時間（{n}）",
    my: "ပြန်နွှေးရန် ({n})",
  },
  dueTitle: {
    en: "{n} words are ready to review",
    ja: "復習する単語が {n} 語あります",
    my: "ပြန်နွှေးဖို့ စကားလုံး {n} လုံး ရှိပါတယ်",
  },
  dueText: {
    en: "Reviewing just before you forget helps you remember for longer.",
    ja: "忘れる前に復習すると、長く覚えていられます。",
    my: "မေ့ခါနီးမှာ ပြန်နွှေးရင် ပိုကြာကြာ မှတ်မိပါတယ်။",
  },
  reviewNow: {
    en: "Review now",
    ja: "復習する",
    my: "အခု ပြန်နွှေးမယ်",
  },
  noDue: {
    en: "Nothing to review right now.",
    ja: "今は復習する単語がありません。",
    my: "အခု ပြန်နွှေးစရာ မရှိသေးပါ။",
  },
  streakDays: {
    en: "{n}-day study streak",
    ja: "{n}日連続で学習中",
    my: "{n} ရက် ဆက်တိုက် လေ့လာပြီး",
  },
  streakStart: {
    en: "Answer one word today and the first petal opens.",
    ja: "今日1問正解すると、花びらが開きます。",
    my: "ဒီနေ့ တစ်ခုမှန်ရင် ပထမဆုံး ပွင့်ချပ်လေး ပွင့်ပါမယ်။",
  },
  streakNext: {
    en: "A petal opens every study day. Five petals make a flower.",
    ja: "1日学習するごとに花びらが1枚開き、5枚で花になります。",
    my: "လေ့လာတဲ့ရက်တိုင်း ပွင့်ချပ်တစ်ချပ် ပွင့်ပြီး ၅ ချပ်ပြည့်ရင် ပန်းတစ်ပွင့် ဖြစ်ပါတယ်။",
  },
  flowers: {
    en: "Flowers: {n}",
    ja: "咲いた花：{n}",
    my: "ပွင့်ပြီးပန်း - {n} ပွင့်",
  },
  exam: {
    en: "JLPT exam",
    ja: "JLPT試験日",
    my: "JLPT စာမေးပွဲ",
  },
  noExam: {
    en: "No exam yet",
    ja: "まだ決めていない",
    my: "မဖြေသေးပါ",
  },
  examNote: {
    en: "JLPT is normally on the first Sunday of July and December. Check the date and place on the official site before you apply.",
    ja: "JLPTはふつう7月と12月の第1日曜日です。申し込む前に公式サイトで確認してください。",
    my: "JLPT ကို များသောအားဖြင့် ဇူလိုင်နဲ့ ဒီဇင်ဘာလရဲ့ ပထမ တနင်္ဂနွေနေ့မှာ ကျင်းပပါတယ်။ မလျှောက်ခင် တရားဝင် website မှာ ရက်ကို ပြန်စစ်ပါ။",
  },
  examIn: {
    en: "{n} days to the JLPT",
    ja: "JLPTまであと{n}日",
    my: "JLPT စာမေးပွဲအထိ {n} ရက် လိုပါတယ်",
  },
  examToday: {
    en: "The JLPT is today. Good luck!",
    ja: "今日はJLPTの日です。がんばって！",
    my: "ဒီနေ့ JLPT ဖြေရမယ့်နေ့ပါ။ အောင်မြင်ပါစေ!",
  },
  examPace: {
    en: "To finish {level} before the exam: {n} words each study day.",
    ja: "試験までに{level}を終えるには、1日{n}語です。",
    my: "စာမေးပွဲမတိုင်ခင် {level} ပြီးချင်ရင် လေ့လာတဲ့ရက်တိုင်း စကားလုံး {n} လုံး လိုပါတယ်။",
  },
  strokes: {
    en: "Stroke order",
    ja: "書き順",
    my: "ရေးနည်း အစဉ်",
  },
  strokeCount: {
    en: "{n} strokes",
    ja: "{n}画",
    my: "{n} ချက်",
  },
  playAgain: {
    en: "Play again",
    ja: "もう一度見る",
    my: "ပြန်ကြည့်မယ်",
  },
  close: {
    en: "Close",
    ja: "閉じる",
    my: "ပိတ်မယ်",
  },
  strokesOffline: {
    en: "Stroke order needs internet the first time.",
    ja: "初めて見るときはインターネットが必要です。",
    my: "ပထမဆုံးအကြိမ် ကြည့်ဖို့ internet လိုပါတယ်။",
  },
  strokeCredit: {
    en: "Stroke data: KanjiVG, CC BY-SA 3.0",
    ja: "書き順データ：KanjiVG（CC BY-SA 3.0）",
    my: "ရေးနည်းအချက်အလက် - KanjiVG (CC BY-SA 3.0)",
  },
  account: {
    en: "Account",
    ja: "アカウント",
    my: "အကောင့်",
  },
  signIn: {
    en: "Sign in",
    ja: "ログイン",
    my: "Sign in ဝင်မယ်",
  },
  signUp: {
    en: "Sign up",
    ja: "新規登録",
    my: "Sign up အကောင့်ဖွင့်မယ်",
  },
  signOut: {
    en: "Sign out",
    ja: "ログアウト",
    my: "Sign out ထွက်မယ်",
  },
  accountWhy: {
    en: "Keep your words, plan and flowers, and use them on your phone and computer.",
    ja: "覚えた単語、プラン、花を保存して、スマホでもパソコンでも使えます。",
    my: "သိပြီးသားစကားလုံး၊ အစီအစဉ်နဲ့ ပန်းတွေကို သိမ်းထားပြီး ဖုန်းရော ကွန်ပျူတာမှာပါ ဆက်သုံးလို့ရပါတယ်။",
  },
  guestKeeps: {
    en: "What you did as a guest is added to your account.",
    ja: "ゲストの記録はアカウントに追加されます。",
    my: "Guest အဖြစ် လေ့လာထားတာတွေကို အကောင့်ထဲ ထည့်ပေးပါမယ်။",
  },
  accountData: {
    en: "Your email, name, picture and study progress are kept in Google Firebase. You can delete the account at any time.",
    ja: "メールアドレス、名前、キャラクター、学習の記録は Google Firebase に保存されます。アカウントはいつでも削除できます。",
    my: "Email၊ နာမည်၊ ပုံနဲ့ လေ့လာမှုမှတ်တမ်းကို Google Firebase မှာ သိမ်းပါတယ်။ အကောင့်ကို အချိန်မရွေး ဖျက်လို့ရပါတယ်။",
  },
  withGoogle: {
    en: "Continue with Google",
    ja: "Googleで続ける",
    my: "Google နဲ့ ဆက်သွားမယ်",
  },
  orEmail: {
    en: "or use your email",
    ja: "またはメールアドレスで",
    my: "ဒါမှမဟုတ် email နဲ့",
  },
  email: {
    en: "Email",
    ja: "メールアドレス",
    my: "Email",
  },
  password: {
    en: "Password",
    ja: "パスワード",
    my: "Password",
  },
  passwordRule: {
    en: "At least 8 characters",
    ja: "8文字以上",
    my: "အနည်းဆုံး စာလုံး ၈ လုံး",
  },
  forgot: {
    en: "Forgot your password?",
    ja: "パスワードを忘れましたか？",
    my: "Password မေ့နေလား",
  },
  sendReset: {
    en: "Send the reset email",
    ja: "再設定メールを送る",
    my: "Password အသစ်လုပ်ဖို့ email ပို့မယ်",
  },
  resetSent: {
    en: "If this email has an account, a reset link is on its way. Check the spam folder too.",
    ja: "このメールアドレスのアカウントがあれば、再設定のリンクが届きます。迷惑メールも確認してください。",
    my: "ဒီ email နဲ့ အကောင့်ရှိရင် password အသစ်လုပ်ဖို့ link ရောက်လာပါမယ်။ Spam ထဲမှာလည်း ကြည့်ပါ။",
  },
  backToSignIn: {
    en: "Back to sign in",
    ja: "ログインに戻る",
    my: "Sign in ကို ပြန်သွားမယ်",
  },
  pleaseWait: {
    en: "One moment…",
    ja: "少しお待ちください…",
    my: "ခဏစောင့်ပါ…",
  },
  stayGuest: {
    en: "Keep using it as a guest",
    ja: "ゲストのまま使う",
    my: "Guest အဖြစ် ဆက်သုံးမယ်",
  },
  syncSaved: {
    en: "Saved in your account",
    ja: "アカウントに保存しました",
    my: "အကောင့်ထဲ သိမ်းပြီးပါပြီ",
  },
  syncSaving: {
    en: "Saving…",
    ja: "保存しています…",
    my: "သိမ်းနေပါတယ်…",
  },
  syncFailed: {
    en: "Saved on this device. It goes to your account when you are online.",
    ja: "この端末に保存しました。オンラインになるとアカウントに保存されます。",
    my: "ဒီဖုန်း (သို့) ကွန်ပျူတာထဲ သိမ်းထားပါတယ်။ Internet ရတဲ့အခါ အကောင့်ထဲ သိမ်းပါမယ်။",
  },
  signOutNote: {
    en: "Signing out removes your progress from this device. It stays in your account.",
    ja: "ログアウトすると、この端末から記録が消えます。アカウントには残ります。",
    my: "Sign out ထွက်ရင် ဒီဖုန်း (သို့) ကွန်ပျူတာထဲက မှတ်တမ်းကို ဖယ်ပါမယ်။ အကောင့်ထဲမှာတော့ ကျန်ပါတယ်။",
  },
  deleteAccount: {
    en: "Delete my account",
    ja: "アカウントを削除する",
    my: "အကောင့်ကို ဖျက်မယ်",
  },
  deleteSure: {
    en: "Delete the account and its saved data? The progress on this device stays.",
    ja: "アカウントと保存データを削除しますか？この端末の記録は残ります。",
    my: "အကောင့်နဲ့ သိမ်းထားတဲ့ မှတ်တမ်းကို ဖျက်မှာလား။ ဒီဖုန်း (သို့) ကွန်ပျူတာထဲက မှတ်တမ်းတော့ ကျန်ပါမယ်။",
  },
  yesDelete: {
    en: "Yes, delete",
    ja: "はい、削除する",
    my: "ဖျက်မယ်",
  },
  errorLogin: {
    en: "The email or password is not right.",
    ja: "メールアドレスかパスワードが違います。",
    my: "Email ဒါမှမဟုတ် password မမှန်ပါ။",
  },
  errorInUse: {
    en: "This email already has an account. Sign in instead.",
    ja: "このメールアドレスは登録済みです。ログインしてください。",
    my: "ဒီ email နဲ့ အကောင့်ရှိပြီးသားပါ။ Sign in ဝင်ပါ။",
  },
  errorWeak: {
    en: "Choose a longer password that is hard to guess.",
    ja: "もっと長く、推測されにくいパスワードにしてください。",
    my: "ပိုရှည်ပြီး ခန့်မှန်းရခက်တဲ့ password ကို ရွေးပါ။",
  },
  errorMany: {
    en: "Too many tries. Wait a little and try again.",
    ja: "回数が多すぎます。少し待ってからもう一度お試しください。",
    my: "အကြိမ်များသွားလို့ ခဏစောင့်ပြီး ပြန်စမ်းပါ။",
  },
  errorPopup: {
    en: "The Google window was closed or blocked. Allow pop-ups and try again.",
    ja: "Googleの画面が閉じられたか、ブロックされました。ポップアップを許可してもう一度お試しください。",
    my: "Google window ပိတ်သွားတယ် (သို့) ပွင့်ခွင့်မရပါ။ Pop-up ကို ခွင့်ပြုပြီး ပြန်စမ်းပါ။",
  },
  errorOffline: {
    en: "No connection. Try again when you are online.",
    ja: "接続できません。オンラインになってからお試しください。",
    my: "Internet မရပါ။ ရတဲ့အခါ ပြန်စမ်းပါ။",
  },
  errorRecent: {
    en: "For safety, sign out, sign in again, and then delete the account.",
    ja: "安全のため、一度ログアウトしてログインし直してから削除してください。",
    my: "လုံခြုံရေးအတွက် sign out ထွက်၊ ပြန်ဝင်ပြီးမှ အကောင့်ကို ဖျက်ပါ။",
  },
  errorOther: {
    en: "Something went wrong. Please try again.",
    ja: "うまくいきませんでした。もう一度お試しください。",
    my: "တစ်ခုခု မှားသွားပါတယ်။ ပြန်စမ်းပါ။",
  },
  newVersion: {
    en: "A new version is ready",
    ja: "新しいバージョンがあります",
    my: "Version အသစ် ရောက်ပါပြီ",
  },
  updateNow: {
    en: "Update",
    ja: "更新する",
    my: "Update လုပ်မယ်",
  },
  bookmark: {
    en: "Save for later",
    ja: "あとで見る",
    my: "မှတ်သားမယ်",
  },
  bookmarked: {
    en: "Saved",
    ja: "保存済み",
    my: "မှတ်သားပြီး",
  },
  bookmarkRemove: {
    en: "Remove from saved",
    ja: "保存を外す",
    my: "မှတ်သားထားတာ ဖြုတ်မယ်",
  },
  savedTitle: {
    en: "Saved",
    ja: "保存したもの",
    my: "မှတ်သားထားတာများ",
  },
  savedEmpty: {
    en: "Nothing saved yet. Tap the ribbon next to a kanji or a word to keep it here. Saving does not count as studying.",
    ja: "まだありません。漢字や単語の横のしおりを押すと、ここに残ります。保存しても学習した数には入りません。",
    my: "ဘာမှ မမှတ်သားရသေးပါ။ Kanji ဒါမှမဟုတ် စကားလုံးဘေးက ဖဲကြိုးပုံလေးကို နှိပ်ရင် ဒီမှာ သိမ်းထားပါမယ်။ မှတ်သားရုံနဲ့ လေ့လာပြီးအဖြစ် မရေတွက်ပါ။",
  },
  meaningLanguage: {
    en: "Show meanings in",
    ja: "意味の言語",
    my: "အဓိပ္ပာယ်ကို ပြမယ့် ဘာသာစကား",
  },
  meaning_both: {
    en: "Both",
    ja: "両方",
    my: "နှစ်မျိုးလုံး",
  },
  meaning_my: {
    en: "Myanmar",
    ja: "ミャンマー語",
    my: "မြန်မာ",
  },
  meaning_en: {
    en: "English",
    ja: "英語",
    my: "အင်္ဂလိပ်",
  },
  rememberedN: {
    en: "{n} words remembered well",
    ja: "よく覚えている単語: {n}",
    my: "ကောင်းကောင်းမှတ်မိတဲ့ စကားလုံး {n} လုံး",
  },
  state_studied: {
    en: "Studied",
    ja: "学習した",
    my: "လေ့လာပြီး",
  },
  state_due: {
    en: "Review today",
    ja: "今日復習",
    my: "ဒီနေ့ ပြန်နွှေးရန်",
  },
  state_remembered: {
    en: "Remembered",
    ja: "覚えた",
    my: "မှတ်မိပြီ",
  },
  report: {
    en: "Report a mistake in {item}",
    ja: "「{item}」の間違いを知らせる",
    my: "{item} မှာ အမှားတွေ့ရင် ပြောပါ",
  },
  reportWhat: {
    en: "What is wrong?",
    ja: "どこが違いますか。",
    my: "ဘယ်အပိုင်း မှားနေလဲ။",
  },
  report_reading: {
    en: "Reading",
    ja: "読み方",
    my: "အသံထွက်",
  },
  report_meaning: {
    en: "Meaning",
    ja: "意味",
    my: "အဓိပ္ပာယ်",
  },
  report_sentence: {
    en: "Example sentence",
    ja: "例文",
    my: "ဥပမာဝါကျ",
  },
  report_strokes: {
    en: "Stroke order",
    ja: "書き順",
    my: "ရေးပုံအစဉ်",
  },
  report_other: {
    en: "Something else",
    ja: "その他",
    my: "အခြား",
  },
  reportNote: {
    en: "What should it be?",
    ja: "正しい内容を教えてください。",
    my: "ဘယ်လို ဖြစ်သင့်လဲ။",
  },
  reportPrivacy: {
    en: "Only the person who runs this app reads this. Please do not write personal details.",
    ja: "このアプリの管理者だけが読みます。個人情報は書かないでください。",
    my: "ဒီ app ကို စီမံသူပဲ ဖတ်ပါမယ်။ ကိုယ်ရေးအချက်အလက် မရေးပါနဲ့။",
  },
  reportSend: {
    en: "Send",
    ja: "送る",
    my: "ပို့မယ်",
  },
  reportSent: {
    en: "Thank you. Your report was sent.",
    ja: "ありがとうございます。送信しました。",
    my: "ကျေးဇူးတင်ပါတယ်။ ပို့ပြီးပါပြီ။",
  },
  reportFailed: {
    en: "It was not sent. Check your connection and try again. Your text is still here.",
    ja: "送信できませんでした。接続を確認してもう一度お試しください。入力した文は残っています。",
    my: "မပို့နိုင်ပါ။ Internet ကို စစ်ပြီး ပြန်စမ်းပါ။ ရေးထားတာ ကျန်ပါတယ်။",
  },
  reportSignIn: {
    en: "Sign in to send a report.",
    ja: "知らせるにはログインしてください。",
    my: "ပို့ဖို့ အကောင့်ဝင်ပါ။",
  },
  modeMixed: {
    en: "Mixed",
    ja: "いろいろ",
    my: "အစုံ",
  },
  modeReadingChoice: {
    en: "Pick the reading",
    ja: "読み方を選ぶ",
    my: "အသံထွက် ရွေးရန်",
  },
  modeMeaningChoice: {
    en: "Pick the meaning",
    ja: "意味を選ぶ",
    my: "အဓိပ္ပာယ် ရွေးရန်",
  },
  modeSentence: {
    en: "Fill the sentence",
    ja: "文を完成させる",
    my: "ဝါကျ ဖြည့်ရန်",
  },
  pickReading: {
    en: "Which reading is right?",
    ja: "正しい読み方はどれですか。",
    my: "ဘယ်အသံထွက် မှန်လဲ။",
  },
  pickMeaning: {
    en: "What does it mean?",
    ja: "どんな意味ですか。",
    my: "ဘာအဓိပ္ပာယ်လဲ။",
  },
  pickWord: {
    en: "Which word fits?",
    ja: "どの言葉が入りますか。",
    my: "ဘယ်စကားလုံး ဝင်မလဲ။",
  },
  source_studied: {
    en: "Studied words",
    ja: "学習した単語",
    my: "လေ့လာပြီး စကားလုံးများ",
  },
  source_difficult: {
    en: "Difficult words",
    ja: "難しい単語",
    my: "ခက်တဲ့ စကားလုံးများ",
  },
  source_saved: {
    en: "Saved words",
    ja: "保存した単語",
    my: "မှတ်သားထားတဲ့ စကားလုံးများ",
  },
  source_picked: {
    en: "Chosen kanji",
    ja: "選んだ漢字",
    my: "ရွေးထားတဲ့ Kanji များ",
  },
  source_test: {
    en: "Chapter test",
    ja: "章のテスト",
    my: "အခန်းပြီး စာမေးပွဲ",
  },
  nothingToAsk: {
    en: "Nothing to practise here yet. Study a kanji first.",
    ja: "まだ練習するものがありません。先に漢字を学習しましょう。",
    my: "လေ့ကျင့်စရာ မရှိသေးပါ။ Kanji တစ်လုံး အရင် လေ့လာပါ။",
  },
  testRules: {
    en: "Chapter test. 80% or more is a pass. A skipped question counts as wrong.",
    ja: "章のテストです。80％以上で合格です。とばした問題は間違いになります。",
    my: "အခန်းပြီး စာမေးပွဲပါ။ ၈၀% နဲ့ အထက်ရရင် အောင်ပါတယ်။ ကျော်လိုက်တဲ့မေးခွန်းကို အမှားလို့ ရေတွက်ပါတယ်။",
  },
  testPassed: {
    en: "You passed the chapter test!",
    ja: "章のテストに合格しました！",
    my: "အခန်းပြီး စာမေးပွဲ အောင်ပါပြီ!",
  },
  testAgain: {
    en: "Not yet. Practise and try again.",
    ja: "まだ合格ではありません。練習してからまた挑戦しましょう。",
    my: "မအောင်သေးပါ။ လေ့ကျင့်ပြီး ထပ်ဖြေကြည့်ပါ။",
  },
  testNote: {
    en: "Best result: {n}%. Keep doing your reviews: they are what makes the words stay.",
    ja: "最高記録：{n}％。復習を続けると、言葉が長く記憶に残ります。",
    my: "အကောင်းဆုံးရလဒ် {n}%။ ပြန်နွှေးတာကို ဆက်လုပ်ပါ။ အဲဒါမှ ကြာကြာ မှတ်မိမှာပါ။",
  },
  wrongList: {
    en: "To look at again ({n})",
    ja: "もう一度見るもの（{n}）",
    my: "ပြန်ကြည့်ရန် ({n})",
  },
  retryWrong: {
    en: "Try the wrong ones again",
    ja: "間違えた問題をもう一度",
    my: "မှားတာတွေ ပြန်ဖြေမယ်",
  },
  chapterPractice: {
    en: "Chapter practice",
    ja: "章の練習",
    my: "အခန်း လေ့ကျင့်ခန်း",
  },
  listen: {
    en: "Listen (computer voice)",
    ja: "聞く（合成音声）",
    my: "နားထောင်မယ် (ကွန်ပျူတာအသံ)",
  },
  summaryTitle: {
    en: "Today's summary",
    ja: "今日のまとめ",
    my: "ဒီနေ့ အနှစ်ချုပ်",
  },
  summaryIntro: {
    en: "Try to remember first, then tap to check.",
    ja: "まず思い出してから、押して確かめましょう。",
    my: "အရင် ပြန်စဉ်းစားပြီးမှ နှိပ်ပြီး စစ်ကြည့်ပါ။",
  },
  summaryEmpty: {
    en: "Nothing studied today yet. What you study today will wait here.",
    ja: "今日はまだ学習していません。学習したものがここに並びます。",
    my: "ဒီနေ့ မလေ့လာရသေးပါ။ လေ့လာပြီးတာတွေ ဒီမှာ ပေါ်လာပါမယ်။",
  },
  showAll: {
    en: "Show all",
    ja: "全部見る",
    my: "အကုန် ပြမယ်",
  },
  hideAll: {
    en: "Hide all",
    ja: "全部かくす",
    my: "အကုန် ဖျောက်မယ်",
  },
  onlyHard: {
    en: "Only difficult ({n})",
    ja: "難しいものだけ（{n}）",
    my: "ခက်တာပဲ ({n})",
  },
  markGood: {
    en: "Remembered",
    ja: "覚えていた",
    my: "မှတ်မိတယ်",
  },
  markHard: {
    en: "Difficult",
    ja: "難しい",
    my: "ခက်တယ်",
  },
  summaryDone: {
    en: "{n} remembered, {total} difficult",
    ja: "覚えていた：{n}、難しい：{total}",
    my: "မှတ်မိတာ {n} ခု၊ ခက်တာ {total} ခု",
  },
  reviewHard: {
    en: "Go over the difficult ones",
    ja: "難しいものを復習する",
    my: "ခက်တာတွေ ပြန်ကြည့်မယ်",
  },
  startExercises: {
    en: "Start today's exercises",
    ja: "今日の練習を始める",
    my: "ဒီနေ့ လေ့ကျင့်ခန်း စမယ်",
  },
  repeatSummary: {
    en: "Start this list again",
    ja: "もう一度最初から",
    my: "ဒီစာရင်း ပြန်စမယ်",
  },
  chapterStudiedOf: {
    en: "{n} of {total} kanji studied",
    ja: "{total}字のうち{n}字を学習",
    my: "Kanji {total} လုံးမှာ {n} လုံး လေ့လာပြီး",
  },
  chapterWordsOf: {
    en: "{n} of {total} words studied",
    ja: "{total}語のうち{n}語を学習",
    my: "စကားလုံး {total} လုံးမှာ {n} လုံး လေ့လာပြီး",
  },
  practiceStudied: {
    en: "Practise studied words ({n})",
    ja: "学習した単語を練習（{n}）",
    my: "လေ့လာပြီးတာတွေ လေ့ကျင့်မယ် ({n})",
  },
  practiceDifficult: {
    en: "Difficult ({n})",
    ja: "難しい（{n}）",
    my: "ခက်တာများ ({n})",
  },
  practiceSaved: {
    en: "Saved ({n})",
    ja: "保存した（{n}）",
    my: "မှတ်သားထားတာများ ({n})",
  },
  practiceAll: {
    en: "The whole chapter ({n})",
    ja: "章のすべて（{n}）",
    my: "တစ်ခန်းလုံး ({n})",
  },
  practicePicked: {
    en: "Practise chosen kanji ({n})",
    ja: "選んだ漢字を練習（{n}）",
    my: "ရွေးထားတဲ့ Kanji လေ့ကျင့်မယ် ({n})",
  },
  pickKanjiHere: {
    en: "Or choose kanji yourself",
    ja: "自分で漢字を選ぶ",
    my: "ကိုယ်တိုင် Kanji ရွေးမယ်",
  },
  testReady: {
    en: "You studied the whole chapter. Take the chapter test.",
    ja: "この章を全部学習しました。テストを受けましょう。",
    my: "ဒီအခန်း အကုန် လေ့လာပြီးပါပြီ။ စာမေးပွဲ ဖြေကြည့်ပါ။",
  },
  testLater: {
    en: "The chapter test opens when all kanji are studied. {n} left.",
    ja: "全部学習するとテストが受けられます。あと{n}字です。",
    my: "Kanji အကုန် လေ့လာပြီးရင် စာမေးပွဲ ဖြေလို့ရပါမယ်။ {n} လုံး ကျန်ပါတယ်။",
  },
  testBest: {
    en: "Chapter test: best {n}%",
    ja: "章のテスト：最高{n}％",
    my: "အခန်းပြီး စာမေးပွဲ အကောင်းဆုံး {n}%",
  },
  takeTest: {
    en: "Take the chapter test",
    ja: "章のテストを受ける",
    my: "အခန်းပြီး စာမေးပွဲ ဖြေမယ်",
  },
  dueInChapter: {
    en: "To review today: {n}",
    ja: "今日の復習：{n}",
    my: "ဒီနေ့ ပြန်နွှေးရန် {n} လုံး",
  },
  previousChapter: {
    en: "Previous chapter",
    ja: "前の章",
    my: "ရှေ့အခန်း",
  },
  nextChapter: {
    en: "Next chapter",
    ja: "次の章",
    my: "နောက်အခန်း",
  },
  viewAll: {
    en: "View all ({n})",
    ja: "すべて見る（{n}）",
    my: "အကုန် ကြည့်မယ် ({n})",
  },
  sameReading: {
    en: "Same reading: {reading}",
    ja: "同じ読み：{reading}",
    my: "အသံထွက်တူ - {reading}",
  },
  placeLeft: {
    en: "On the left (へん).",
    ja: "左側（へん）。",
    my: "ဘယ်ဘက်မှာ ပါတယ် (へん)။",
  },
  placeRight: {
    en: "On the right (つくり).",
    ja: "右側（つくり）。",
    my: "ညာဘက်မှာ ပါတယ် (つくり)။",
  },
  placeTop: {
    en: "On top (かんむり).",
    ja: "上（かんむり）。",
    my: "အပေါ်မှာ ပါတယ် (かんむり)။",
  },
  placeBottom: {
    en: "At the bottom (あし).",
    ja: "下（あし）。",
    my: "အောက်မှာ ပါတယ် (あし)။",
  },
  placeOver: {
    en: "From the top to the lower left (たれ).",
    ja: "上から左下（たれ）。",
    my: "အပေါ်ကနေ ဘယ်ဘက်အောက်အထိ ပါတယ် (たれ)။",
  },
  placeUnder: {
    en: "From the left along the bottom (にょう).",
    ja: "左から下（にょう）。",
    my: "ဘယ်ဘက်ကနေ အောက်ခြေအထိ ပါတယ် (にょう)။",
  },
  placeAround: {
    en: "Around the other parts (かまえ).",
    ja: "外側を囲む（かまえ）。",
    my: "တခြားအပိုင်းကို ဝိုင်းထားတယ် (かまえ)။",
  },
  differentPart: {
    en: "The different part: {own} and {other}.",
    ja: "違う部分：「{own}」と「{other}」。",
    my: "မတူတဲ့အပိုင်း - {own} နဲ့ {other}",
  },
  radical: {
    en: "radical",
    ja: "部首",
    my: "部首",
  },
  soundPart: {
    en: "sound part",
    ja: "音を表す部分",
    my: "အသံပြ အပိုင်း",
  },
  otherPart: {
    en: "other part",
    ja: "ほかの部分",
    my: "တခြားအပိုင်း",
  },
  lookAt: {
    en: "Look at {kanji}",
    ja: "「{kanji}」を見る",
    my: "{kanji} ကို ကြည့်မယ်",
  },
  noParts: {
    en: "This kanji is best learned as one shape.",
    ja: "この漢字は、一つの形として覚えましょう。",
    my: "ဒီ Kanji ကို ပုံသဏ္ဌာန်တစ်ခုတည်းအနေနဲ့ မှတ်တာ ကောင်းပါတယ်။",
  },
  radicalNote: {
    en: "Dictionaries sort kanji by their radical. It can hint at the meaning, but not always.",
    ja: "部首は辞書で漢字を分けるためのもの。意味のヒントになることもありますが、いつもではありません。",
    my: "部首 က အဘိဓာန်မှာ Kanji ခွဲဖို့ သုံးတာပါ။ အဓိပ္ပာယ်ကို ခန့်မှန်းဖို့ ကူညီနိုင်ပေမဲ့ အမြဲတော့ မဟုတ်ပါ။",
  },
  sameRadical: {
    en: "Kanji with the same radical",
    ja: "同じ部首の漢字",
    my: "部首 တူတဲ့ Kanji",
  },
  dataFrom: {
    en: "Data:",
    ja: "データ：",
    my: "အချက်အလက် -",
  },
  sameSoundWords: {
    en: "Words that sound the same: {reading}",
    ja: "同じ読みの言葉：{reading}",
    my: "အသံထွက်တူ စကားလုံး - {reading}",
  },
  partsTitle: {
    en: "Parts and radical",
    ja: "部首と部分",
    my: "部首 နဲ့ အစိတ်အပိုင်း",
  },
  similarTitle: {
    en: "Kanji that look alike",
    ja: "形が似ている漢字",
    my: "ပုံဆင်တူ Kanji",
  },
  familyTitle: {
    en: "Kanji with a shared part",
    ja: "同じ部分を持つ漢字",
    my: "အစိတ်အပိုင်းတူ Kanji",
  },
  familyNote: {
    en: "A shared part often brings a shared reading, but check each one.",
    ja: "部分が同じだと読みも同じことが多いですが、いつもではありません。",
    my: "အပိုင်းတူရင် အသံထွက်လည်း တူတတ်ပေမဲ့ အမြဲတော့ မဟုတ်ပါ။",
  },
  withPart: {
    en: "With {part}",
    ja: "「{part}」がある漢字",
    my: "{part} ပါတဲ့ Kanji",
  },
  sameReadingTitle: {
    en: "Kanji with the same on reading",
    ja: "同じ音読みの漢字",
    my: "အွန်းဖတ်သံတူ Kanji",
  },
  sameReadingNote: {
    en: "The same sound does not mean the same meaning.",
    ja: "読みが同じでも、意味は違います。",
    my: "အသံထွက်တူပေမဲ့ အဓိပ္ပာယ် မတူပါ။",
  },
  relatedKanji: {
    en: "Related kanji",
    ja: "関連する漢字",
    my: "ဆက်စပ် Kanji",
  },
  openInBook: {
    en: "Open in the chapter",
    ja: "章のページで開く",
    my: "အခန်းထဲမှာ ဖွင့်မယ်",
  },
  openWordPage: {
    en: "Open the page of this word",
    ja: "この言葉のページを開く",
    my: "ဒီစကားလုံးရဲ့ စာမျက်နှာကို ဖွင့်မယ်",
  },
  returnToLesson: {
    en: "Return to the lesson",
    ja: "レッスンに戻る",
    my: "သင်ခန်းစာကို ပြန်သွားမယ်",
  },
  exploreTitle: {
    en: "Look around",
    ja: "漢字を見て回る",
    my: "Kanji လိုက်ကြည့်ခြင်း",
  },
  exploreNote: {
    en: "Just looking: nothing here counts as studied.",
    ja: "見るだけです。学習した数には入りません。",
    my: "ကြည့်ရုံပဲမို့ လေ့လာပြီးအဖြစ် မရေတွက်ပါ။",
  },
  explorePath: {
    en: "Path so far",
    ja: "ここまでの道",
    my: "ကြည့်ခဲ့တဲ့ လမ်းကြောင်း",
  },
  back: {
    en: "Back",
    ja: "戻る",
    my: "နောက်သို့",
  },
  manyExplored: {
    en: "You have looked at {n} things. Ready to go back?",
    ja: "{n}件見ました。そろそろ戻りますか？",
    my: "{n} ခု ကြည့်ပြီးပါပြီ။ ပြန်သွားမလား။",
  },
  keepExploring: {
    en: "Keep looking",
    ja: "もっと見る",
    my: "ဆက်ကြည့်မယ်",
  },
  exploredTitle: {
    en: "Looked at lately",
    ja: "最近見たもの",
    my: "မကြာခင်က ကြည့်ခဲ့တာများ",
  },
  clearList: {
    en: "Clear the list",
    ja: "リストを消す",
    my: "စာရင်းကို ရှင်းမယ်",
  },
  allLevels: {
    en: "All levels",
    ja: "すべてのレベル",
    my: "Level အားလုံး",
  },
  anyRadical: {
    en: "Any radical",
    ja: "すべての部首",
    my: "部首 အားလုံး",
  },
  showMore: {
    en: "Show more",
    ja: "もっと見る",
    my: "ထပ်ပြမယ်",
  },
  state_mastered: {
    en: "Mastered",
    ja: "習得",
    my: "ကျွမ်းကျင်ပြီ",
  },
  notebookTitle: {
    en: "My Notebook",
    ja: "マイノート",
    my: "ကိုယ်ပိုင် မှတ်စုစာအုပ်",
  },
  notebookIntro: {
    en: "Only you can see this. Saving something or writing a note does not count as studying.",
    ja: "見られるのはあなただけです。保存やメモは学習した数に入りません。",
    my: "ဒါကို ကိုယ်တစ်ယောက်တည်းပဲ မြင်ရပါတယ်။ မှတ်သားတာ၊ မှတ်စုရေးတာကို လေ့လာပြီးအဖြစ် မရေတွက်ပါ။",
  },
  list_saved: {
    en: "All saved",
    ja: "保存したもの",
    my: "မှတ်သားထားတာ အားလုံး",
  },
  list_notes: {
    en: "My notes",
    ja: "自分のメモ",
    my: "ကိုယ့်မှတ်စုများ",
  },
  list_difficult: {
    en: "Difficult",
    ja: "難しいもの",
    my: "ခက်တာများ",
  },
  list_mistakes: {
    en: "Mistakes",
    ja: "まちがい",
    my: "အမှားများ",
  },
  list_found: {
    en: "Found while looking around",
    ja: "見て回って保存",
    my: "လိုက်ကြည့်ရင်း တွေ့ခဲ့တာ",
  },
  listEmpty_notes: {
    en: "No notes yet. Tap \"Add a note\" under any kanji or word.",
    ja: "まだメモがありません。漢字や単語の「メモを書く」を押してください。",
    my: "မှတ်စု မရှိသေးပါ။ Kanji ဒါမှမဟုတ် စကားလုံးအောက်က \"မှတ်စုရေးမယ်\" ကို နှိပ်ပါ။",
  },
  listEmpty_difficult: {
    en: "Nothing difficult right now.",
    ja: "今は難しいものがありません。",
    my: "အခု ခက်တာ မရှိပါ။",
  },
  listEmpty_mistakes: {
    en: "No open mistakes.",
    ja: "残っているまちがいはありません。",
    my: "ကျန်နေတဲ့ အမှား မရှိပါ။",
  },
  listEmpty: {
    en: "This list is empty.",
    ja: "このリストは空です。",
    my: "ဒီစာရင်းထဲမှာ ဘာမှ မရှိသေးပါ။",
  },
  newList: {
    en: "New list",
    ja: "新しいリスト",
    my: "စာရင်းအသစ်",
  },
  listName: {
    en: "Name of the list",
    ja: "リストの名前",
    my: "စာရင်းနာမည်",
  },
  listExample: {
    en: "N1 study, exam...",
    ja: "N1の勉強、試験…",
    my: "N1 လေ့လာရန်၊ စာမေးပွဲ...",
  },
  saveIt: {
    en: "Save",
    ja: "保存",
    my: "သိမ်းမယ်",
  },
  rename: {
    en: "Rename",
    ja: "名前を変える",
    my: "နာမည်ပြောင်းမယ်",
  },
  removeList: {
    en: "Delete this list",
    ja: "このリストを消す",
    my: "ဒီစာရင်းကို ဖျက်မယ်",
  },
  removeListSure: {
    en: "Delete the list? The saved items stay in \"All saved\".",
    ja: "リストを消しますか？保存したものは残ります。",
    my: "စာရင်းကို ဖျက်မလား။ မှတ်သားထားတာတွေက \"မှတ်သားထားတာ အားလုံး\" ထဲမှာ ကျန်ပါမယ်။",
  },
  inLists: {
    en: "Lists",
    ja: "リスト",
    my: "စာရင်းများ",
  },
  putInList: {
    en: "Put in a list",
    ja: "リストに入れる",
    my: "စာရင်းထဲ ထည့်မယ်",
  },
  findInList: {
    en: "Search in this list",
    ja: "このリストの中を探す",
    my: "ဒီစာရင်းထဲမှာ ရှာမယ်",
  },
  sortNewest: {
    en: "Newest first",
    ja: "新しい順",
    my: "အသစ်ဆုံး အရင်",
  },
  sortLevel: {
    en: "By level",
    ja: "レベル順",
    my: "Level အလိုက်",
  },
  sortReading: {
    en: "By reading",
    ja: "読み順",
    my: "အသံထွက် အလိုက်",
  },
  kindAll: {
    en: "All",
    ja: "すべて",
    my: "အားလုံး",
  },
  practiseList: {
    en: "Questions about these ({n})",
    ja: "問題で練習（{n}）",
    my: "ဒါတွေကို မေးခွန်းနဲ့ လေ့ကျင့်မယ် ({n})",
  },
  writeList: {
    en: "Write by hand",
    ja: "手で書く",
    my: "လက်နဲ့ ရေးမယ်",
  },
  addNote: {
    en: "Add a note",
    ja: "メモを書く",
    my: "မှတ်စုရေးမယ်",
  },
  myNote: {
    en: "My note",
    ja: "自分のメモ",
    my: "ကိုယ့်မှတ်စု",
  },
  noteHint: {
    en: "A story to remember it by, a comparison, a reminder...",
    ja: "覚え方、ほかの漢字との違いなど",
    my: "မှတ်မိအောင် ပုံပြင်၊ တခြား Kanji နဲ့ နှိုင်းယှဉ်ချက်၊ သတိပေးချက်...",
  },
  noteSaved: {
    en: "Saved on this device",
    ja: "この端末に保存しました",
    my: "ဒီဖုန်း/ကွန်ပျူတာမှာ သိမ်းပြီးပါပြီ",
  },
  noteSaving: {
    en: "Saving...",
    ja: "保存中…",
    my: "သိမ်းနေတယ်...",
  },
  noteFull: {
    en: "Not saved: the notebook is full. Shorten or remove some notes.",
    ja: "保存できません。ノートがいっぱいです。メモを減らしてください。",
    my: "မသိမ်းနိုင်ပါ။ မှတ်စုစာအုပ် ပြည့်နေပါပြီ။ မှတ်စုတချို့ကို လျှော့ပါ။",
  },
  noteDone: {
    en: "Done",
    ja: "完了",
    my: "ပြီးပြီ",
  },
  savedNow: {
    en: "Saved: {item}",
    ja: "保存しました：{item}",
    my: "မှတ်သားပြီး - {item}",
  },
  removedNow: {
    en: "Removed: {item}",
    ja: "外しました：{item}",
    my: "ဖြုတ်ပြီး - {item}",
  },
  undo: {
    en: "Undo",
    ja: "元に戻す",
    my: "နောက်ပြန်ဆုတ်မယ်",
  },
  kind_reading: {
    en: "Reading",
    ja: "読み",
    my: "အသံထွက်",
  },
  kind_meaning: {
    en: "Meaning",
    ja: "意味",
    my: "အဓိပ္ပာယ်",
  },
  kind_similar: {
    en: "Look-alike kanji",
    ja: "似た漢字",
    my: "ပုံဆင်တူ Kanji",
  },
  kind_homophone: {
    en: "Same sound",
    ja: "同じ読み",
    my: "အသံထွက်တူ",
  },
  kind_context: {
    en: "In a sentence",
    ja: "文の中",
    my: "ဝါကျထဲ",
  },
  kind_writing: {
    en: "Writing",
    ja: "書き方",
    my: "ရေးနည်း",
  },
  yourLast: {
    en: "You answered: {answer}",
    ja: "あなたの答え：{answer}",
    my: "ဖြေခဲ့တာ - {answer}",
  },
  timesWrong: {
    en: "Wrong {n} times",
    ja: "{n}回まちがい",
    my: "{n} ခါ မှား",
  },
  rightSince: {
    en: "Right on {n} of 2 days since",
    ja: "その後{n}/2日正解",
    my: "နောက်ပိုင်း ၂ ရက်မှာ {n} ရက် မှန်",
  },
  mistakesHow: {
    en: "A mistake leaves this list after two right answers on different days.",
    ja: "別の日に二回正解すると、ここから消えます。",
    my: "ရက်မတူဘဲ ၂ ခါ မှန်ရင် ဒီစာရင်းကနေ ထွက်သွားပါမယ်။",
  },
  skillsTitle: {
    en: "What your answers show",
    ja: "答えからわかること",
    my: "ဖြေခဲ့တာတွေအရ",
  },
  skill_shape: {
    en: "Kanji",
    ja: "漢字",
    my: "Kanji ပုံ",
  },
  skill_reading: {
    en: "Reading",
    ja: "読み",
    my: "အသံထွက်",
  },
  skill_meaning: {
    en: "Meaning",
    ja: "意味",
    my: "အဓိပ္ပာယ်",
  },
  skill_context: {
    en: "Sentence",
    ja: "文",
    my: "ဝါကျ",
  },
  skill_writing: {
    en: "Writing",
    ja: "書く",
    my: "ရေးခြင်း",
  },
  skillState_none: {
    en: "not asked yet",
    ja: "まだ",
    my: "မမေးရသေး",
  },
  skillState_weak: {
    en: "needs work",
    ja: "要練習",
    my: "လေ့ကျင့်ရန်",
  },
  skillState_growing: {
    en: "going well",
    ja: "順調",
    my: "ကောင်းနေပြီ",
  },
  skillState_strong: {
    en: "strong",
    ja: "得意",
    my: "ကျွမ်းကျင်",
  },
  weakTitle: {
    en: "Worth practising: {skill}",
    ja: "練習したい：{skill}",
    my: "လေ့ကျင့်သင့်တာ - {skill}",
  },
  weakText: {
    en: "{n} of {total} words were wrong the last time you were asked.",
    ja: "最後に聞かれたとき、{total}語のうち{n}語がまちがいでした。",
    my: "နောက်ဆုံးမေးတုန်းက စကားလုံး {total} လုံးမှာ {n} လုံး မှားခဲ့ပါတယ်။",
  },
  practiseNow: {
    en: "Practise now",
    ja: "練習する",
    my: "အခု လေ့ကျင့်မယ်",
  },
  dueCalm: {
    en: "The most important ones come first. A round or two a day is enough.",
    ja: "大事なものから出ます。一日一、二回で十分です。",
    my: "အရေးကြီးဆုံးတာတွေ အရင်လာပါမယ်။ တစ်ရက်ကို တစ်ကြိမ်နှစ်ကြိမ်ဆို လုံလောက်ပါတယ်။",
  },
  writeTitle: {
    en: "Write by hand",
    ja: "手で書く",
    my: "လက်နဲ့ ရေးကြည့်မယ်",
  },
  watchStrokes: {
    en: "Watch",
    ja: "見る",
    my: "ကြည့်မယ်",
  },
  writeStrokes: {
    en: "Write",
    ja: "書く",
    my: "ရေးမယ်",
  },
  strokeOf: {
    en: "Stroke {n} of {total}",
    ja: "{total}画中{n}画目",
    my: "{total} ချက်မှာ {n} ချက်မြောက်",
  },
  write_right: {
    en: "Good.",
    ja: "いいですね。",
    my: "ကောင်းတယ်။",
  },
  write_order: {
    en: "That stroke comes later.",
    ja: "その線はあとで書きます。",
    my: "အဲဒီမျဉ်းက နောက်မှ ရေးရမှာပါ။",
  },
  write_backwards: {
    en: "Right place, but from the other end.",
    ja: "場所は合っていますが、反対側から書きます。",
    my: "နေရာမှန်တယ်၊ ဒါပေမဲ့ တခြားဘက်ကနေ စရေးပါ။",
  },
  write_shape: {
    en: "Not quite. Try that stroke again.",
    ja: "もう少しです。その線をもう一度。",
    my: "မကိုက်သေးဘူး။ အဲဒီမျဉ်းကို ထပ်ရေးကြည့်ပါ။",
  },
  write_done: {
    en: "Written! Strokes to try again: {n}",
    ja: "書けました！まちがえた線：{n}",
    my: "ရေးပြီးပါပြီ။ မှားခဲ့တဲ့ မျဉ်း - {n}",
  },
  writeCounts: {
    en: "Without the guide this counts as writing practice.",
    ja: "お手本なしで書くと、書く練習に数えます。",
    my: "ပုံစံမပါဘဲ ရေးရင် ရေးနည်းလေ့ကျင့်မှုအဖြစ် မှတ်တမ်းတင်ပါတယ်။",
  },
  writeCheck: {
    en: "The app checks the order, the direction and the place of each stroke, not how beautiful it is.",
    ja: "書き順、向き、場所を確かめます。字のきれいさは見ません。",
    my: "အစဉ်၊ ဦးတည်ရာ၊ နေရာ ကိုပဲ စစ်ပေးပါတယ်။ လှ၊ မလှ မစစ်ပါ။",
  },
  guideOn: {
    en: "Guide",
    ja: "お手本",
    my: "ပုံစံပြမယ်",
  },
  hintStroke: {
    en: "Show the next stroke",
    ja: "次の線を見る",
    my: "နောက်မျဉ်းကို ပြပါ",
  },
  startOver: {
    en: "Start over",
    ja: "書き直す",
    my: "အစကနေ ပြန်ရေးမယ်",
  },
  drawHere: {
    en: "Draw here",
    ja: "ここに書く",
    my: "ဒီမှာ ရေးပါ",
  },
  nextKanji: {
    en: "Next kanji",
    ja: "次の漢字",
    my: "နောက် Kanji",
  },
  writeEmpty: {
    en: "No kanji to write here yet.",
    ja: "ここには書く漢字がまだありません。",
    my: "ဒီမှာ ရေးစရာ Kanji မရှိသေးပါ။",
  },
  slowly: {
    en: "Slowly",
    ja: "ゆっくり",
    my: "ဖြည်းဖြည်း",
  },
  numbers: {
    en: "Numbers",
    ja: "番号",
    my: "နံပါတ်",
  },
  stepBack: {
    en: "One stroke back",
    ja: "一画戻る",
    my: "တစ်ချက် နောက်ဆုတ်",
  },
  stepOn: {
    en: "One stroke on",
    ja: "一画進む",
    my: "တစ်ချက် ရှေ့တိုး",
  },
  hideNotes: {
    en: "Hide notes",
    ja: "メモを隠す",
    my: "မှတ်စု ဖျောက်",
  },
  source_notebook: {
    en: "From my notebook",
    ja: "マイノートから",
    my: "မှတ်စုစာအုပ်ထဲက",
  },
  modeDue: {
    en: "Reading and meaning",
    ja: "読みと意味",
    my: "အသံထွက်နဲ့ အဓိပ္ပာယ်",
  },
  edit: {
    en: "Edit",
    ja: "編集",
    my: "ပြင်မယ်",
  },
  cards: {
    en: "Cards",
    ja: "カード",
    my: "ကတ်",
  },
  cardOf: {
    en: "{n} of {total}",
    ja: "{total}枚中{n}枚目",
    my: "{total} ခုမှာ {n} ခုမြောက်",
  },
  showAnswer: {
    en: "Show the answer",
    ja: "答えを見る",
    my: "အဖြေ ကြည့်မယ်",
  },
  showNote: {
    en: "Show my note",
    ja: "メモを見る",
    my: "ကိုယ့်မှတ်စု ကြည့်မယ်",
  },
  asList: {
    en: "List",
    ja: "一覧",
    my: "စာရင်း",
  },
  oldMistake: {
    en: "The last answer was wrong",
    ja: "最後の答えがまちがい",
    my: "နောက်ဆုံးဖြေတာ မှားခဲ့တယ်",
  },
  sortBy: {
    en: "Order",
    ja: "並び順",
    my: "အစဉ်လိုက်ပုံ",
  },
  kindOf: {
    en: "Show",
    ja: "表示",
    my: "ပြမယ့်အမျိုးအစား",
  },
  openLists: {
    en: "Open the notebook",
    ja: "ノートを開く",
    my: "မှတ်စုစာအုပ် ဖွင့်မယ်",
  },
  writeAsk: {
    en: "Write the kanji",
    ja: "漢字を書いてください",
    my: "Kanji ကို ရေးပါ",
  },
  writeWord: {
    en: "Used in: {word}",
    ja: "使う言葉：{word}",
    my: "သုံးတဲ့ စကားလုံး - {word}",
  },
  writeAllDone: {
    en: "You wrote everything here.",
    ja: "全部書きました。",
    my: "ဒီမှာရှိတာ အကုန် ရေးပြီးပါပြီ။",
  },
  mastered: {
    en: "{n} mastered",
    ja: "{n}語を習得",
    my: "{n} လုံး ကျွမ်းကျင်ပြီ",
  },
  nextTitle: {
    en: "What to study next",
    ja: "次にすること",
    my: "နောက်ထပ် ဘာလေ့လာမလဲ",
  },
  nextDone: {
    en: "Today is done. Rest well!",
    ja: "今日の分は終わりです。ゆっくり休んでね。",
    my: "ဒီနေ့အတွက် ပြီးပါပြီ။ ကောင်းကောင်းနားပါ!",
  },
  nextNothing: {
    en: "Nothing to review now. New words are waiting whenever you like.",
    ja: "今は復習がありません。好きなときに新しい単語をどうぞ。",
    my: "အခု ပြန်နွှေးစရာ မရှိပါ။ စိတ်ပါတဲ့အချိန် စကားလုံးအသစ် လေ့လာနိုင်ပါတယ်။",
  },
  sessionTitle: {
    en: "How much today?",
    ja: "今日はどのくらい？",
    my: "ဒီနေ့ ဘယ်လောက် လေ့လာမလဲ",
  },
  session_quick: {
    en: "Quick",
    ja: "さっと",
    my: "ခဏလေး",
  },
  session_normal: {
    en: "Normal",
    ja: "ふつう",
    my: "ပုံမှန်",
  },
  session_deep: {
    en: "Deep",
    ja: "じっくり",
    my: "အသေးစိတ်",
  },
  sessionText_quick: {
    en: "Only a short review of what you know.",
    ja: "習ったことの短い復習だけ。",
    my: "သိပြီးသားတွေကို ခဏ ပြန်နွှေးမယ်။",
  },
  sessionText_normal: {
    en: "Review, new words, summary and a few questions.",
    ja: "復習、新しい単語、まとめ、少しの問題。",
    my: "ပြန်နွှေး၊ စကားလုံးအသစ်၊ အနှစ်ချုပ်၊ မေးခွန်းအနည်းငယ်။",
  },
  sessionText_deep: {
    en: "Also mistakes, writing by hand and related kanji.",
    ja: "まちがい、手書き、関係のある漢字まで。",
    my: "အမှားတွေ၊ လက်ရေးနဲ့ ဆက်စပ် Kanji တွေပါ ပါမယ်။",
  },
  sessionPause: {
    en: "You can stop at any time. The steps stay as they are.",
    ja: "いつでもやめられます。続きから始められます。",
    my: "ကြိုက်တဲ့အချိန် ရပ်လို့ရပါတယ်။ ရောက်တဲ့နေရာက ပြန်ဆက်နိုင်ပါတယ်။",
  },
  step_review: {
    en: "Review",
    ja: "復習",
    my: "ပြန်နွှေးမယ်",
  },
  step_recall: {
    en: "Questions about words you know",
    ja: "習った単語の問題",
    my: "သိပြီးသား စကားလုံး မေးခွန်းများ",
  },
  step_lesson: {
    en: "New words",
    ja: "新しい単語",
    my: "စကားလုံးအသစ်",
  },
  step_summary: {
    en: "Today's summary",
    ja: "今日のまとめ",
    my: "ဒီနေ့ အနှစ်ချုပ်",
  },
  step_exercises: {
    en: "Today's exercises",
    ja: "今日の練習",
    my: "ဒီနေ့ လေ့ကျင့်ခန်း",
  },
  step_mistakes: {
    en: "Mistakes again",
    ja: "まちがいをもう一度",
    my: "အမှားတွေ ပြန်ဖြေမယ်",
  },
  step_writing: {
    en: "Write by hand",
    ja: "手で書く",
    my: "လက်နဲ့ ရေးမယ်",
  },
  step_relations: {
    en: "Look at related kanji",
    ja: "関係のある漢字を見る",
    my: "ဆက်စပ် Kanji ကြည့်မယ်",
  },
  step_test: {
    en: "Chapter test",
    ja: "章のテスト",
    my: "အခန်း စစ်ဆေးမှု",
  },
  stepOf: {
    en: "{n} of {total}",
    ja: "{n} / {total}",
    my: "{n} / {total}",
  },
  stepGoing: {
    en: "{n} of {total}, in progress",
    ja: "{n} / {total} 進行中",
    my: "{n} / {total} လုပ်နေဆဲ",
  },
  stepDone: {
    en: "Done",
    ja: "完了",
    my: "ပြီးပြီ",
  },
  allLevelsPick: {
    en: "Change the level",
    ja: "レベルを変える",
    my: "Level ပြောင်းမယ်",
  },
  manyDue: {
    en: "{n} words are waiting for review. Fewer new words today makes it easier.",
    ja: "復習が{n}語あります。今日は新しい単語を減らすと楽です。",
    my: "ပြန်နွှေးစရာ {n} လုံး ရှိနေပါတယ်။ ဒီနေ့ စကားလုံးအသစ် လျှော့ရင် ပိုသက်သာပါတယ်။",
  },
  onlyToday: {
    en: "Only today",
    ja: "今日だけ",
    my: "ဒီနေ့ တစ်ရက်တည်း",
  },
  restToday: {
    en: "Rest today",
    ja: "今日は休む",
    my: "ဒီနေ့ နားမယ်",
  },
  nNew: {
    en: "{n} new",
    ja: "新しい{n}語",
    my: "အသစ် {n} လုံး",
  },
  asUsual: {
    en: "As usual ({n})",
    ja: "いつも通り（{n}）",
    my: "ပုံမှန်အတိုင်း ({n})",
  },
  eachDay: {
    en: "Different for each day",
    ja: "曜日ごとに変える",
    my: "ရက်အလိုက် သတ်မှတ်မယ်",
  },
  eachDayHelp: {
    en: "0 is a rest day.",
    ja: "0は休みの日です。",
    my: "0 ဆိုရင် နားရက်ပါ။",
  },
  sameEveryDay: {
    en: "The same every day",
    ja: "毎日同じ",
    my: "နေ့တိုင်း အတူတူ",
  },
  ownDate: {
    en: "Another date",
    ja: "ほかの日",
    my: "တခြားရက်",
  },
  ownDateNote: {
    en: "The date you chose yourself.",
    ja: "自分で決めた日です。",
    my: "ကိုယ်တိုင် ရွေးထားတဲ့ ရက်ပါ။",
  },
  noCatchUp: {
    en: "Words from a missed day are not piled onto the next one. Only the last day moves.",
    ja: "休んだ日の単語は次の日に重なりません。終わる日が動くだけです。",
    my: "လွတ်သွားတဲ့ရက်က စကားလုံးတွေကို နောက်ရက်မှာ ထပ်မပေါင်းပါ။ ပြီးမယ့်ရက်ပဲ ရွှေ့သွားပါတယ်။",
  },
  realPace: {
    en: "In the last two weeks you learned about {n} words a day. At that pace: around {date}.",
    ja: "この二週間は1日約{n}語です。このペースなら{date}ごろです。",
    my: "ပြီးခဲ့တဲ့ ၂ ပတ်မှာ တစ်ရက် {n} လုံးလောက် လေ့လာခဲ့ပါတယ်။ ဒီအတိုင်းဆိုရင် {date} ဝန်းကျင်ပါ။",
  },
  paceNote: {
    en: "This is an estimate and says nothing about passing an exam.",
    ja: "これは目安で、試験の合格を約束するものではありません。",
    my: "ဒါက ခန့်မှန်းချက်ပါ။ စာမေးပွဲအောင်မယ်လို့ အာမခံတာ မဟုတ်ပါ။",
  },
  statsTitle: {
    en: "My learning in numbers",
    ja: "学習の記録",
    my: "ကိုယ့်လေ့လာမှု မှတ်တမ်း",
  },
  statsIntro: {
    en: "Each number counts one thing only.",
    ja: "それぞれの数字は一つのことだけを数えます。",
    my: "ဂဏန်းတစ်ခုစီက တစ်မျိုးတည်းကိုပဲ ရေတွက်ပါတယ်။",
  },
  stat_words: {
    en: "Words studied",
    ja: "学習した単語",
    my: "လေ့လာပြီး စကားလုံး",
  },
  stat_kanji: {
    en: "Kanji studied",
    ja: "学習した漢字",
    my: "လေ့လာပြီး Kanji",
  },
  stat_reviews: {
    en: "Reviews answered right on time",
    ja: "復習の正解",
    my: "အချိန်မှန် ပြန်နွှေးပြီး မှန်ခဲ့တာ",
  },
  stat_recalls: {
    en: "Right answers, one a day for each skill",
    ja: "正解（力ごとに1日1回）",
    my: "မှန်ခဲ့တဲ့ အဖြေ (တစ်မျိုးကို တစ်ရက်တစ်ခါပဲ ရေတွက်)",
  },
  stat_remembered: {
    en: "Still right after two weeks or more",
    ja: "二週間以上あとも正解",
    my: "၂ ပတ်နဲ့အထက် ကြာလည်း မှတ်မိနေတာ",
  },
  stat_mastered: {
    en: "Mastered",
    ja: "習得",
    my: "ကျွမ်းကျင်ပြီ",
  },
  last14: {
    en: "The last 14 days",
    ja: "この14日間",
    my: "ပြီးခဲ့တဲ့ ၁၄ ရက်",
  },
  newWordsDay: {
    en: "New words",
    ja: "新しい単語",
    my: "စကားလုံးအသစ်",
  },
  reviewsDay: {
    en: "Reviews",
    ja: "復習",
    my: "ပြန်နွှေးတာ",
  },
  bySkill: {
    en: "How each skill stands",
    ja: "力ごとの様子",
    my: "ကျွမ်းကျင်မှု တစ်ခုစီရဲ့ အခြေအနေ",
  },
  skillCounts: {
    en: "{strong} strong, {growing} going well, {weak} to practise",
    ja: "得意{strong}、順調{growing}、要練習{weak}",
    my: "ကျွမ်းကျင် {strong}၊ ကောင်းနေ {growing}၊ လေ့ကျင့်ရန် {weak}",
  },
  notAsked: {
    en: "Not asked yet",
    ja: "まだ聞かれていません",
    my: "မမေးရသေးပါ",
  },
  chaptersOf: {
    en: "{level}: chapters",
    ja: "{level} の章",
    my: "{level} အခန်းများ",
  },
  openStats: {
    en: "See my numbers",
    ja: "記録を見る",
    my: "မှတ်တမ်း ကြည့်မယ်",
  },
  flowersTitle: {
    en: "My sakura",
    ja: "わたしの桜",
    my: "ကိုယ့် ဆာကူရာပန်းများ",
  },
  flowersIntro: {
    en: "Petals open from what you learned. Resting never closes them.",
    ja: "学んだことで花びらが開きます。休んでも閉じません。",
    my: "လေ့လာခဲ့တာတွေနဲ့ ပွင့်ချပ်တွေ ပွင့်ပါတယ်။ နားလည်း ပြန်မပိတ်ပါ။",
  },
  flower_days: {
    en: "Study days",
    ja: "学習した日",
    my: "လေ့လာခဲ့တဲ့ ရက်",
  },
  flower_reviews: {
    en: "Reviews",
    ja: "復習",
    my: "ပြန်နွှေးမှု",
  },
  flower_chapters: {
    en: "Chapters studied",
    ja: "学習した章",
    my: "လေ့လာပြီး အခန်း",
  },
  flower_tests: {
    en: "Chapter tests passed",
    ja: "合格した章のテスト",
    my: "အောင်ပြီး အခန်းစစ်ဆေးမှု",
  },
  flower_fixed: {
    en: "Mistakes put right",
    ja: "直したまちがい",
    my: "ပြင်နိုင်ခဲ့တဲ့ အမှား",
  },
  flower_recall: {
    en: "Remembered for weeks",
    ja: "何週間も覚えている",
    my: "ရက်သတ္တပတ်ချီ မှတ်မိနေတာ",
  },
  flowerNext: {
    en: "{n}, next petal at {total}",
    ja: "{n}、次の花びらは{total}",
    my: "{n} - နောက်ပွင့်ချပ်က {total} မှာ",
  },
  flowerFull: {
    en: "{n}, in full bloom",
    ja: "{n}、満開",
    my: "{n} - အပြည့်ပွင့်ပြီ",
  },
  petalsOpen: {
    en: "{n} of 5 petals open",
    ja: "5枚のうち{n}枚",
    my: "ပွင့်ချပ် ၅ ချပ်မှာ {n} ချပ် ပွင့်",
  },
} satisfies Record<string, Record<AppLanguage, string>>;

export type UiKey = keyof typeof uiText;
