import type { AppLanguage } from "../components/PreferencesProvider";
import type { WordLevel } from "./levelWords";

// Themes of our own chapters, in chapter order.
export const chapterTitles: Partial<
  Record<WordLevel, Record<AppLanguage, string>[]>
> = {
  N5: [
    {"en":"Numbers","ja":"数字","my":"ဂဏန်းများ"},
    {"en":"Days and weeks","ja":"日と週","my":"နေ့ရက်များ"},
    {"en":"Time","ja":"時間","my":"အချိန်"},
    {"en":"People and family","ja":"人と家族","my":"လူနှင့် မိသားစု"},
    {"en":"Body and self","ja":"体と自分","my":"ခန္ဓာကိုယ်နှင့် ကိုယ်ရေး"},
    {"en":"Directions","ja":"位置と方角","my":"နေရာနှင့် အရပ်မျက်နှာ"},
    {"en":"Nature and colours","ja":"自然と色","my":"သဘာဝနှင့် အရောင်"},
    {"en":"Describing things","ja":"ようす","my":"ဖော်ပြခြင်း"},
    {"en":"School","ja":"学校","my":"ကျောင်း"},
    {"en":"Everyday actions","ja":"毎日の動作","my":"နေ့စဉ်လုပ်ဆောင်မှု"},
    {"en":"More actions and arts","ja":"動作と芸術","my":"လုပ်ဆောင်မှုနှင့် အနုပညာ"},
    {"en":"Places","ja":"場所","my":"နေရာများ"},
    {"en":"Home and work","ja":"家と仕事","my":"အိမ်နှင့် အလုပ်"},
  ],
  N4: [
    {"en":"Body and living things","ja":"体と生き物","my":"ခန္ဓာကိုယ်နှင့် သက်ရှိ"},
    {"en":"Nature and colour","ja":"自然と色","my":"သဘာဝနှင့် အရောင်"},
    {"en":"Describing","ja":"ようす","my":"ဖော်ပြခြင်း"},
    {"en":"Learning","ja":"学び","my":"သင်ယူခြင်း"},
    {"en":"Thinking and knowing","ja":"考えと知識","my":"တွေးခေါ်မှုနှင့် အသိပညာ"},
    {"en":"Moving","ja":"動き","my":"သွားလာလှုပ်ရှားမှု"},
    {"en":"Buying and using","ja":"買い物と物","my":"ဝယ်ယူခြင်းနှင့် ပစ္စည်းများ"},
    {"en":"Buildings and rooms","ja":"建物と部屋","my":"အဆောက်အအုံနှင့် အခန်း"},
    {"en":"Work and groups","ja":"仕事と活動","my":"အလုပ်နှင့် လှုပ်ရှားမှု"},
  ],
  N3: [
    {"en":"Daily routine","ja":"毎日の生活","my":"နေ့စဉ်ဘဝ"},
    {"en":"Days and plans","ja":"日にちと予定","my":"နေ့ရက်နှင့် အစီအစဉ်"},
    {"en":"House and building","ja":"家と建物","my":"အိမ်နှင့် အဆောက်အအုံ"},
    {"en":"Heat and cooking","ja":"熱と料理","my":"အပူနှင့် ချက်ပြုတ်ခြင်း"},
    {"en":"Counting and measuring","ja":"数と量","my":"အရေအတွက်နှင့် ပမာဏ"},
    {"en":"Head and health","ja":"頭と健康","my":"ခေါင်းနှင့် ကျန်းမာရေး"},
    {"en":"Sport and winning","ja":"スポーツと勝負","my":"အားကစားနှင့် ပြိုင်ပွဲ"},
    {"en":"Feelings","ja":"気持ち","my":"ခံစားချက်များ"},
    {"en":"Family and marriage","ja":"家族と結婚","my":"မိသားစုနှင့် အိမ်ထောင်ရေး"},
    {"en":"You and others","ja":"人と人","my":"လူအချင်းချင်း"},
    {"en":"Not and all","ja":"否定と範囲","my":"အငြင်းနှင့် အတိုင်းအတာ"},
    {"en":"School life","ja":"学校生活","my":"ကျောင်းသားဘဝ"},
    {"en":"Growing and choosing","ja":"成長と選択","my":"ကြီးထွားမှုနှင့် ရွေးချယ်မှု"},
    {"en":"Land and sea","ja":"大地と海","my":"မြေနှင့် ပင်လယ်"},
    {"en":"Travel","ja":"旅","my":"ခရီး"},
    {"en":"Finding the way","ja":"道案内","my":"လမ်းညွှန်ခြင်း"},
    {"en":"Work life","ja":"仕事","my":"အလုပ်ခွင်"},
    {"en":"Reports and contact","ja":"報告と連絡","my":"အစီရင်ခံခြင်းနှင့် ဆက်သွယ်ခြင်း"},
    {"en":"Money and industry","ja":"お金と産業","my":"ငွေကြေးနှင့် စက်မှုလုပ်ငန်း"},
    {"en":"Law and conflict","ja":"法律と争い","my":"ဥပဒေနှင့် ပဋိပက္ခ"},
  ],
};
