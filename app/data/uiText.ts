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
    en: "Words count once you answer them right in the quiz. This is saved on this device only.",
    ja: "クイズで正解した単語を数えます。記録はこの端末だけに保存されます。",
    my: "စာမေးပွဲမှာ မှန်အောင်ဖြေနိုင်တဲ့ စကားလုံးတွေကို ရေတွက်ပါတယ်။ ဒီဖုန်း (သို့) ကွန်ပျူတာထဲမှာပဲ သိမ်းထားပါတယ်။",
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
} satisfies Record<string, Record<AppLanguage, string>>;

export type UiKey = keyof typeof uiText;
