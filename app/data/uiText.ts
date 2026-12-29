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
    en: "A word counts once you answer it right in the quiz, or mark it as learned.",
    ja: "クイズで正解した単語と、「覚えた」にした単語を数えます。",
    my: "စာမေးပွဲမှာ မှန်အောင်ဖြေနိုင်တဲ့ စကားလုံးနဲ့ သိပြီးလို့ မှတ်ထားတဲ့ စကားလုံးတွေကို ရေတွက်ပါတယ်။",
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
    en: "{n} of {total} right today",
    ja: "今日の正解 {n} / {total}",
    my: "ဒီနေ့ {total} ခုမှာ {n} ခု မှန်ပြီး",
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
  quizMore: {
    en: "Learn a few more",
    ja: "もう少し学ぶ",
    my: "နောက်ထပ် နည်းနည်း လေ့လာမယ်",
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
} satisfies Record<string, Record<AppLanguage, string>>;

export type UiKey = keyof typeof uiText;
