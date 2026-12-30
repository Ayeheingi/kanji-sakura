// Short example sentences written for this app. `reading` is the whole
// sentence in kana, for learners who cannot read the other kanji yet.
export type Sentence = { ja: string; reading: string; my: string; en: string };

export const sentences: Record<string, Sentence> = {
  一人: { ja: "一人で日本へ行きます。", reading: "ひとりで にほんへ いきます。", my: "တစ်ယောက်တည်း ဂျပန်ကို သွားမယ်။", en: "I am going to Japan alone." },
  一番: { ja: "日本料理の中で、すしが一番好きです。", reading: "にほんりょうりの なかで、すしが いちばん すきです。", my: "ဂျပန်အစားအစာတွေထဲမှာ ဆူရှီကို အကြိုက်ဆုံးပါ။", en: "Of all Japanese food, I like sushi the most." },
  二つ: { ja: "りんごを二つください。", reading: "りんごを ふたつ ください。", my: "ပန်းသီးနှစ်လုံး ပေးပါ။", en: "Two apples, please." },
  二階: { ja: "トイレは二階にあります。", reading: "トイレは にかいに あります。", my: "အိမ်သာက ဒုတိယထပ်မှာ ရှိပါတယ်။", en: "The toilet is on the second floor." },
  三つ: { ja: "ケーキを三つ買いました。", reading: "ケーキを みっつ かいました。", my: "ကိတ်မုန့်သုံးခု ဝယ်ခဲ့တယ်။", en: "I bought three cakes." },
  三角: { ja: "おにぎりを三角に作ります。", reading: "おにぎりを さんかくに つくります。", my: "ထမင်းဆုပ်ကို တြိဂံပုံ လုပ်တယ်။", en: "I make rice balls in a triangle shape." },
  四つ: { ja: "部屋にいすが四つあります。", reading: "へやに いすが よっつ あります。", my: "အခန်းထဲမှာ ကုလားထိုင်လေးလုံး ရှိတယ်။", en: "There are four chairs in the room." },
  四月: { ja: "日本の学校は四月に始まります。", reading: "にほんの がっこうは しがつに はじまります。", my: "ဂျပန်က ကျောင်းတွေက ဧပြီလမှာ စပါတယ်။", en: "Schools in Japan start in April." },
  五つ: { ja: "卵が五つあります。", reading: "たまごが いつつ あります。", my: "ကြက်ဥငါးလုံး ရှိတယ်။", en: "There are five eggs." },
  五人: { ja: "私の家族は五人です。", reading: "わたしの かぞくは ごにんです。", my: "ကျွန်တော်တို့ မိသားစုက ငါးယောက်ပါ။", en: "There are five people in my family." },
  六つ: { ja: "箱の中にお菓子が六つあります。", reading: "はこの なかに おかしが むっつ あります。", my: "ဘူးထဲမှာ မုန့်ခြောက်ခု ရှိတယ်။", en: "There are six sweets in the box." },
  六時: { ja: "毎朝六時に起きます。", reading: "まいあさ ろくじに おきます。", my: "မနက်တိုင်း ခြောက်နာရီမှာ ထတယ်။", en: "I get up at six every morning." },
  七つ: { ja: "みかんを七つもらいました。", reading: "みかんを ななつ もらいました。", my: "လိမ္မော်သီးခုနစ်လုံး ရခဲ့တယ်။", en: "I was given seven mandarins." },
  七月: { ja: "七月はとても暑いです。", reading: "しちがつは とても あついです。", my: "ဇူလိုင်လက အရမ်းပူတယ်။", en: "July is very hot." },
  八つ: { ja: "ピザを八つに切りました。", reading: "ピザを やっつに きりました。", my: "ပီဇာကို ရှစ်စိတ် ဖြတ်လိုက်တယ်။", en: "I cut the pizza into eight pieces." },
  八百屋: { ja: "八百屋で野菜を買います。", reading: "やおやで やさいを かいます。", my: "ဟင်းသီးဟင်းရွက်ဆိုင်မှာ ဟင်းသီးဟင်းရွက် ဝယ်တယ်။", en: "I buy vegetables at the greengrocer." },
  九つ: { ja: "いちごが九つ残っています。", reading: "いちごが ここのつ のこっています。", my: "စတော်ဘယ်ရီသီးကိုးလုံး ကျန်သေးတယ်။", en: "There are nine strawberries left." },
  九時: { ja: "仕事は九時からです。", reading: "しごとは くじからです。", my: "အလုပ်က ကိုးနာရီက စပါတယ်။", en: "Work starts at nine." },
  十日: { ja: "五月十日に友だちに会います。", reading: "ごがつ とおかに ともだちに あいます。", my: "မေလ ၁၀ ရက်နေ့မှာ သူငယ်ချင်းနဲ့ တွေ့မယ်။", en: "I am meeting a friend on the tenth of May." },
  十分: { ja: "時間は十分あります。", reading: "じかんは じゅうぶん あります。", my: "အချိန် လုံလုံလောက်လောက် ရှိပါတယ်။", en: "We have enough time." },
  百円: { ja: "このペンは百円です。", reading: "この ペンは ひゃくえんです。", my: "ဒီဘောပင်က ယန်းတစ်ရာပါ။", en: "This pen is one hundred yen." },
  三百: { ja: "この学校には学生が三百人います。", reading: "この がっこうには がくせいが さんびゃくにん います。", my: "ဒီကျောင်းမှာ ကျောင်းသားသုံးရာ ရှိတယ်။", en: "There are three hundred students at this school." },
  千円: { ja: "昼ご飯は千円でした。", reading: "ひるごはんは せんえんでした。", my: "နေ့လယ်စာက ယန်းတစ်ထောင် ကျတယ်။", en: "Lunch was one thousand yen." },
  三千: { ja: "このかばんは三千円です。", reading: "この かばんは さんぜんえんです。", my: "ဒီအိတ်က ယန်းသုံးထောင်ပါ။", en: "This bag is three thousand yen." },
  一万円: { ja: "財布に一万円あります。", reading: "さいふに いちまんえん あります。", my: "ပိုက်ဆံအိတ်ထဲမှာ ယန်းတစ်သောင်း ရှိတယ်။", en: "I have ten thousand yen in my wallet." },
  百万: { ja: "この車は百万円です。", reading: "この くるまは ひゃくまんえんです。", my: "ဒီကားက ယန်းတစ်သန်းပါ။", en: "This car is one million yen." },
  五円: { ja: "五円だまには穴があります。", reading: "ごえんだまには あなが あります。", my: "ငါးယန်းအကြွေစေ့မှာ အပေါက် ရှိတယ်။", en: "A five-yen coin has a hole in it." },
  円い: { ja: "円いテーブルで食べます。", reading: "まるい テーブルで たべます。", my: "စားပွဲဝိုင်းမှာ စားတယ်။", en: "We eat at a round table." },
};
