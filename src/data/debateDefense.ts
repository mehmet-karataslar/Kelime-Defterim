export type PhraseCategory = 'opinion' | 'disagree' | 'interrupt' | 'defend' | 'persuade' | 'legal';

export interface DefenseStep {
  num: number;
  title: string;
  goal: string;
  anchorDe: string;
  anchorTr: string;
  adviceTr: string;
}

export interface DebateRule {
  id: string;
  title: string;
  tag: string;
  dontDe: string;
  dontTr: string;
  doDe: string;
  doTr: string;
  whyTr: string;
}

export interface DebatePhrase {
  id: string;
  category: PhraseCategory;
  de: string;
  tr: string;
  level: 'A2' | 'B1.1' | 'B1.2' | 'B2';
  tone: 'Nazik' | 'Net' | 'Resmî' | 'Sakin';
  tip: string;
}

export interface DialogueLine {
  speaker: string;
  role: 'self' | 'other' | 'advisor';
  de: string;
  tr: string;
  tactic?: string;
}

export interface DialogueQuiz {
  question: string;
  options: string[];
  correctIdx: number;
  explain: string;
}

export interface DebateVocabRef {
  german: string;
  article?: 'der' | 'die' | 'das' | null;
  type: 'noun' | 'verb' | 'adjective' | 'phrase';
  tr: string;
}

export interface DebateDialogue {
  id: string;
  title: string;
  context: string;
  level: 'B1.1' | 'B1.2' | 'B2';
  tag: string;
  summary: string;
  lines: DialogueLine[];
  keyVocab: DebateVocabRef[];
  quiz: DialogueQuiz[];
}

export interface RehearsalChoice {
  id: string;
  de: string;
  tr: string;
  quality: 'best' | 'weak' | 'aggressive';
  points: number;
  feedbackTr: string;
  grammarTip?: string;
}

export interface RehearsalRound {
  id: string;
  stageLabel: string;
  opponentName: string;
  opponentDe: string;
  opponentTr: string;
  choices: RehearsalChoice[];
}

export interface RehearsalCase {
  id: string;
  title: string;
  subtitle: string;
  level: 'B1.2' | 'B2';
  roleDesc: string;
  rounds: RehearsalRound[];
}

export const PHRASE_CATEGORIES: { id: 'all' | PhraseCategory; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'opinion', label: 'Fikir Beyanı' },
  { id: 'disagree', label: 'Nazik İtiraz' },
  { id: 'interrupt', label: 'Söz Kesilince' },
  { id: 'defend', label: 'Kendini Savunma' },
  { id: 'persuade', label: 'İkna & Uzlaşı' },
  { id: 'legal', label: 'Doktor / Avukat / Mahkeme' },
];

export const DEFENSE_STEPS: DefenseStep[] = [
  {
    num: 1,
    title: 'Sakin Kal & Zaman Kazan',
    goal: 'Hemen tepki verme; 2 saniye nefes al ve tonunu düşür.',
    anchorDe: 'Einen Moment bitte, ich möchte das kurz in Ruhe sortieren.',
    anchorTr: 'Bir dakika lütfen, bunu kısaca sakince toparlamak istiyorum.',
    adviceTr: 'Almanca konuşurken baskı altında acele etmek hata yaptırır. Kısa bir duraklama ve yavaş konuşma karşı tarafa özgüven verir.',
  },
  {
    num: 2,
    title: 'Söz Hakkını Koru',
    goal: 'Sözün kesilirse bağırmadan ama net şekilde durdur.',
    anchorDe: 'Darf ich bitte kurz ausreden? Danach höre ich Ihnen genau zu.',
    anchorTr: 'Lütfen kısaca sözümü bitirebilir miyim? Sonra sizi dikkatle dinleyeceğim.',
    adviceTr: 'Önce kendi cümleni bitirme hakkı iste, hemen ardından karşı tarafı da dinleyeceğini söyle. Bu Almancada çok medeni ve güçlü durur.',
  },
  {
    num: 3,
    title: 'Suçlama Değil, Olgu & “Ben Dili”',
    goal: '“Sen hep böyle yapıyorsun” yerine kendi gördüğün gerçeği söyle.',
    anchorDe: 'Aus meiner Sicht stimmt das so nicht. Ich habe es anders erlebt.',
    anchorTr: 'Benim açımdan bu böyle doğru değil. Ben farklı yaşadım.',
    adviceTr: '“Du machst immer…” karşıyı savunmaya ve kavgaya iter. “Ich sehe… / Meiner Erfahrung nach…” tartışmayı olgunlaştırır.',
  },
  {
    num: 4,
    title: 'Kanıt & Somut Örnek Sun',
    goal: 'Duygu yerine tarih, saat, belge, fotoğraf veya kısa örnek ver.',
    anchorDe: 'Ich kann das mit der E-Mail vom Dienstag belegen.',
    anchorTr: 'Bunu salı günkü e-posta ile belgeleyebilirim.',
    adviceTr: 'Alman kültüründe (iş, doktor, ev sahibi, mahkeme) en güçlü savunma net tarih, sayı ve yazılı belgedir.',
  },
  {
    num: 5,
    title: 'Karşı Argümanı Yumuşatıp Çevir',
    goal: 'Önce karşıyı anladığını göster, sonra “aber / trotzdem” ile kendi tezine dön.',
    anchorDe: 'Ich verstehe Ihren Punkt, aber für mich ist die Lösung nicht fair.',
    anchorTr: 'Noktanızı anlıyorum ama benim için bu çözüm adil değil.',
    adviceTr: 'Tamamen reddetmek yerine “Einerseits… andererseits…” veya “Zwar… aber…” yapısı seni hem olgun hem ikna edici gösterir.',
  },
  {
    num: 6,
    title: 'Net Talep & Yazılı Teyit İste',
    goal: 'Konuşmayı havada bırakma; somut sonraki adım ve tarih belirle.',
    anchorDe: 'Können wir das bitte schriftlich festhalten und bis Freitag klären?',
    anchorTr: 'Bunu lütfen yazılı olarak kaydedip cumaya kadar netleştirebilir miyiz?',
    adviceTr: 'Doktor sevki, depozito, iş uyarısı veya resmî itirazlarda sözlü söz yetmez: her zaman “schriftlich per E-Mail” veya “Kopie” iste.',
  },
];

export const GERMAN_DEBATE_RULES: DebateRule[] = [
  {
    id: 'rule-konj2',
    title: '1. Konjunktiv II ile Medeni Ama Kesin Sınır',
    tag: 'Gramer',
    dontDe: 'Geben Sie mir sofort eine Kopie! Das ist zu teuer!',
    dontTr: 'Bana hemen bir kopya verin! Bu çok pahalı!',
    doDe: 'Ich hätte gern eine Kopie für meine Unterlagen. Das wäre mir zu teuer.',
    doTr: 'Evraklarım için bir kopya almak isterim. Bu bana fazla pahalı olurdu.',
    whyTr: 'Emir kipi Almanya’da sert ve saldırgan duyulur. “würde / hätte / könnte” ile kurulan cümleler hem kibar hem de tartışmasız ciddiye alınır.',
  },
  {
    id: 'rule-sachlich',
    title: '2. “Sachlichkeit” — Kişiye Değil, Soruna Odaklan',
    tag: 'Kültür',
    dontDe: 'Sie haben keine Ahnung und lügen!',
    dontTr: 'Hiçbir şey bilmiyorsunuz ve yalan söylüyorsunuz!',
    doDe: 'Das stimmt so nicht. Schauen wir uns bitte die Zahlen gemeinsam an.',
    doTr: 'Bu bu şekilde doğru değil. Lütfen rakamlara birlikte bakalım.',
    whyTr: 'Almanya’da bağıran veya hakaret eden kişi haklı bile olsa anında haksız duruma düşer. Soğukkanlı ve kısa cümle en yüksek otoriteyi kurar.',
  },
  {
    id: 'rule-wordorder',
    title: '3. Bağlaçlarda Fiil Sırası (weil, obwohl ↔ trotzdem, deshalb)',
    tag: 'Gramer',
    dontDe: 'Weil ich habe den Beleg. Trotzdem du sagst nein.',
    dontTr: 'Çünkü bende dekont var. Yine de hayır diyorsun.',
    doDe: 'Ich bin ruhig, weil ich den Beleg habe. Trotzdem prüfe ich alles genau.',
    doTr: 'Sakinim çünkü dekont bende. Yine de her şeyi dikkatle kontrol ediyorum.',
    whyTr: '“weil / dass / obwohl” fiili sona atar. “trotzdem / deshalb / jedoch” ise 2. sıraya fiili getirir (Trotzdem + Fiil + Özne). Doğru sıra konuşmana B2 gücü katar.',
  },
  {
    id: 'rule-interrupt',
    title: '4. Söz Kesilince Kısa & Net Müdahale',
    tag: 'Strateji',
    dontDe: 'Stopp, sei leise! Ich rede jetzt!',
    dontTr: 'Dur, sus! Şimdi ben konuşuyorum!',
    doDe: 'Entschuldigung, lassen Sie mich bitte diesen Gedanken zu Ende bringen.',
    doTr: 'Afedersiniz, lütfen bu düşüncemi bitirmeme izin verin.',
    whyTr: 'Tartışmada kontrolü kaybetmeden sözünü geri almak için “Lassen Sie mich kurz ausreden” en etkili anahtar cümledir.',
  },
  {
    id: 'rule-doctor',
    title: '5. Doktorda & Kurumda Ciddiye Alınma Dili',
    tag: 'Sağlık / Kurum',
    dontDe: 'Es tut ein bisschen weh, vielleicht nichts Schlimmes.',
    dontTr: 'Biraz ağrıyor, belki önemli bir şey değildir.',
    doDe: 'Die Schmerzen dauern seit drei Wochen an und stören meinen Alltag. Ich bitte um eine genauere Abklärung.',
    doTr: 'Ağrılar üç haftadır sürüyor ve günlük hayatımı etkiliyor. Daha ayrıntılı bir inceleme rica ediyorum.',
    whyTr: 'Süre, şiddet ve günlük hayata etkisini net söylersen doktor veya memur seni geçiştiremez. Gerekirse “Zweitmeinung” veya “Überweisung” iste.',
  },
  {
    id: 'rule-court',
    title: '6. Avukat ve Mahkemede İfade Disiplini',
    tag: 'Hukuk',
    dontDe: 'Ich glaube, er hat das gemacht, weil er mich nicht mag…',
    dontTr: 'Sanırım bunu beni sevmediği için yaptı…',
    doDe: 'Ich schildere nur, was ich sicher gesehen habe. Zu dieser Frage möchte ich erst mit meinem Anwalt sprechen.',
    doTr: 'Yalnızca kesin gördüğümü anlatıyorum. Bu konuda önce avukatımla konuşmak istiyorum.',
    whyTr: 'Tahmin ve yorum mahkemede aleyhine kullanılabilir. Bilmiyorsan “Das weiß ich nicht genau” de; hazır değilsen susma hakkını kullan.',
  },
];

export const KEY_PHRASES: DebatePhrase[] = [
  // Opinion (6)
  { id: 'op-1', category: 'opinion', de: 'Meiner Meinung nach sollten wir das Problem sachlich lösen.', tr: 'Benim fikrime göre sorunu nesnel şekilde çözmeliyiz.', level: 'B1.1', tone: 'Sakin', tip: 'Sözün başında net yön belirler.' },
  { id: 'op-2', category: 'opinion', de: 'Aus meiner Sicht gibt es hier zwei wichtige Punkte.', tr: 'Benim açımdan burada iki önemli nokta var.', level: 'B1.2', tone: 'Net', tip: '“zwei Punkte” demek dinleyicinin dikkatini toplar.' },
  { id: 'op-3', category: 'opinion', de: 'Ich bin überzeugt davon, dass diese Regel nicht fair ist.', tr: 'Bu kuralın adil olmadığına ikna olmuş durumdayım.', level: 'B1.2', tone: 'Net', tip: 'überzeugt sein + von + Dativ; dass fiili sona atar.' },
  { id: 'op-4', category: 'opinion', de: 'Einerseits verstehe ich das Ziel, andererseits sind die Kosten zu hoch.', tr: 'Bir yandan hedefi anlıyorum, diğer yandan masraflar çok yüksek.', level: 'B1.2', tone: 'Sakin', tip: 'Dengeli ve olgun bir B1.2–B2 kalıbıdır.' },
  { id: 'op-5', category: 'opinion', de: 'Im Gegensatz zu vielen anderen sehe ich das anders.', tr: 'Birçok kişinin aksine ben bunu farklı görüyorum.', level: 'B2', tone: 'Net', tip: 'im Gegensatz zu + Dativ kalıbı.' },
  { id: 'op-6', category: 'opinion', de: 'Ich möchte meinen Standpunkt kurz begründen.', tr: 'Duruşumu kısaca gerekçelendirmek istiyorum.', level: 'B2', tone: 'Resmî', tip: 'Tartışma başlatırken söz hakkını alır.' },

  // Disagree (6)
  { id: 'di-1', category: 'disagree', de: 'In diesem Punkt bin ich anderer Meinung.', tr: 'Bu noktada farklı fikirdeyim.', level: 'A2', tone: 'Nazik', tip: 'Kısa, temiz ve çatışma çıkarmayan itiraz.' },
  { id: 'di-2', category: 'disagree', de: 'Entschuldigung, aber das stimmt so nicht.', tr: 'Afedersiniz ama bu bu şekilde doğru değil.', level: 'A2', tone: 'Net', tip: 'Yanlış bilgi söylendiğinde hemen düzeltmek için.' },
  { id: 'di-3', category: 'disagree', de: 'Ich sehe das etwas anders, weil die Fakten etwas anderes zeigen.', tr: 'Bunu biraz farklı görüyorum çünkü olgular başka bir şey gösteriyor.', level: 'B1.2', tone: 'Sakin', tip: 'İtirazını hemen gerekçeye bağlar.' },
  { id: 'di-4', category: 'disagree', de: 'Da muss ich Ihnen leider widersprechen.', tr: 'Bu konuda size maalesef itiraz etmek zorundayım.', level: 'B1.2', tone: 'Resmî', tip: 'widersprechen + Dativ (Ihnen).' },
  { id: 'di-5', category: 'disagree', de: 'Ich habe da meine Zweifel. Haben Sie dafür konkrete Zahlen?', tr: 'Bu konuda şüphelerim var. Bunun için somut rakamlarınız var mı?', level: 'B2', tone: 'Net', tip: 'Genel iddiaları somut veri istemeye çevirir.' },
  { id: 'di-6', category: 'disagree', de: 'Das klingt zwar gut, aber im Alltag funktioniert es nicht.', tr: 'Kulağa hoş gelse de günlük hayatta işe yaramıyor.', level: 'B2', tone: 'Sakin', tip: 'zwar… aber… yapısı çok etkili bir çürütme kalıbıdır.' },

  // Interrupt (6)
  { id: 'in-1', category: 'interrupt', de: 'Darf ich bitte kurz ausreden?', tr: 'Lütfen kısaca sözümü bitirebilir miyim?', level: 'B1.1', tone: 'Nazik', tip: 'En temel ve etkili söz koruma cümlesi.' },
  { id: 'in-2', category: 'interrupt', de: 'Lassen Sie mich bitte zuerst meinen Satz beenden.', tr: 'Lütfen önce cümlemi bitirmeme izin verin.', level: 'B1.2', tone: 'Net', tip: 'Resmî toplantı ve tartışmalarda idealdir.' },
  { id: 'in-3', category: 'interrupt', de: 'Ich höre Ihnen gleich zu, aber jetzt bin ich kurz dran.', tr: 'Hemen sizi dinleyeceğim ama şimdi kısaca sıra bende.', level: 'B1.2', tone: 'Net', tip: 'Sertleşmeden sıranı korur.' },
  { id: 'in-4', category: 'interrupt', de: 'Bitte bleiben wir beim Thema.', tr: 'Lütfen konuda kalalım.', level: 'A2', tone: 'Sakin', tip: 'Karşı taraf konuyu dağıtınca geri çağırır.' },
  { id: 'in-5', category: 'interrupt', de: 'In diesem Tonfall möchte ich das Gespräch nicht weiterführen.', tr: 'Bu ses tonuyla konuşmaya devam etmek istemiyorum.', level: 'B2', tone: 'Net', tip: 'Ses yükselirse net ve saygın sınır çizer.' },
  { id: 'in-6', category: 'interrupt', de: 'Können wir das kurz Schritt für Schritt besprechen?', tr: 'Bunu kısaca adım adım konuşabilir miyiz?', level: 'B1.1', tone: 'Sakin', tip: 'Hızlı/agresif konuşmayı yavaşlatır.' },

  // Defend (6)
  { id: 'de-1', category: 'defend', de: 'Ich glaube, hier liegt ein Missverständnis vor.', tr: 'Sanırım burada bir yanlış anlaşılma var.', level: 'B1.2', tone: 'Nazik', tip: 'Ortamı yumuşatıp yeniden açıklama şansı verir.' },
  { id: 'de-2', category: 'defend', de: 'Ich weise diesen Vorwurf klar zurück.', tr: 'Bu suçlamayı açıkça reddediyorum.', level: 'B2', tone: 'Resmî', tip: 'Haksız suçlamada duruşunu netleştirir.' },
  { id: 'de-3', category: 'defend', de: 'Ich habe alle Regeln und Fristen eingehalten.', tr: 'Tüm kurallara ve sürelere uydum.', level: 'B2', tone: 'Net', tip: 'İş, ev sahibi ve kurum savunmalarında kilit cümle.' },
  { id: 'de-4', category: 'defend', de: 'Das kann ich mit Fotos und E-Mails nachweisen.', tr: 'Bunu fotoğraflar ve e-postalarla belgeleyebilirim.', level: 'B2', tone: 'Resmî', tip: 'Hemen kanıta dayanarak eli güçlendirir.' },
  { id: 'de-5', category: 'defend', de: 'Ich gebe meinen Teil zu, aber allein trage ich nicht die Schuld.', tr: 'Kendi payımı kabul ediyorum ama tek suçlu ben değilim.', level: 'B1.2', tone: 'Sakin', tip: 'Adil ve güvenilir görünmeyi sağlar.' },
  { id: 'de-6', category: 'defend', de: 'Bitte geben Sie mir eine genaue Erklärung, was Sie meinen.', tr: 'Lütfen neyi kastettiğinize dair net bir açıklama verin.', level: 'B1.2', tone: 'Net', tip: 'Belirsiz suçlamayı somutlaştırmaya zorlar.' },

  // Persuade (6)
  { id: 'pe-1', category: 'persuade', de: 'Schauen wir doch mal, was für beide Seiten fair ist.', tr: 'Her iki taraf için de neyin adil olduğuna bir bakalım.', level: 'B1.2', tone: 'Sakin', tip: 'Karşı tarafı ortak çözüm masasına çeker.' },
  { id: 'pe-2', category: 'persuade', de: 'Mein Vorschlag wäre ein einfacher Kompromiss.', tr: 'Önerim basit bir orta yol olurdu.', level: 'B1.2', tone: 'Nazik', tip: 'Konjunktiv II (wäre) ile direnci azaltır.' },
  { id: 'pe-3', category: 'persuade', de: 'Stellen Sie sich vor, wie das in der Praxis aussieht.', tr: 'Bunun pratikte nasıl göründüğünü bir düşünün.', level: 'B2', tone: 'Sakin', tip: 'Karşıyı senin bakış açına davet eder.' },
  { id: 'pe-4', category: 'persuade', de: 'Ein großer Vorteil meiner Lösung ist, dass wir Zeit sparen.', tr: 'Çözümümün büyük avantajı zaman kazanmamızdır.', level: 'B1.1', tone: 'Net', tip: 'İkna için karşı tarafın çıkarını öne koy.' },
  { id: 'pe-5', category: 'persuade', de: 'Können wir uns auf diesen Punkt schon einmal einigen?', tr: 'Bu noktada şimdiden anlaşabilir miyiz?', level: 'B2', tone: 'Nazik', tip: 'Küçük “evet”lerle büyük uzlaşıya götürür.' },
  { id: 'pe-6', category: 'persuade', de: 'Dann fasse ich kurz zusammen, was wir vereinbart haben.', tr: 'O hâlde anlaştığımızı kısaca özetleyeyim.', level: 'B2', tone: 'Resmî', tip: 'Konuşmayı kendi lehine net bir çerçeveyle kapatır.' },

  // Legal / Doctor / Court (6)
  { id: 'le-1', category: 'legal', de: 'Bitte nehmen Sie meine Beschwerden ernst und prüfen Sie das genauer.', tr: 'Lütfen şikâyetlerimi ciddiye alın ve daha ayrıntılı inceleyin.', level: 'B1.2', tone: 'Resmî', tip: 'Doktor muayenesinde sınır çizme.' },
  { id: 'le-2', category: 'legal', de: 'Ich möchte eine Überweisung und eine Zweitmeinung einholen.', tr: 'Bir sevk ve ikinci doktor görüşü almak istiyorum.', level: 'B2', tone: 'Resmî', tip: 'Almanya’da hastanın yasal hakkıdır.' },
  { id: 'le-3', category: 'legal', de: 'Ich unterschreibe nichts, bevor ich es in Ruhe geprüft habe.', tr: 'Sakince incelemeden hiçbir şeyi imzalamam.', level: 'B1.2', tone: 'Net', tip: 'İş yeri, kira veya karakolda altın kural.' },
  { id: 'le-4', category: 'legal', de: 'Bitte bestätigen Sie mir das schriftlich per E-Mail.', tr: 'Lütfen bunu bana e-posta ile yazılı teyit edin.', level: 'B1.2', tone: 'Resmî', tip: 'Sözlü sözleri kanıta dönüştürür.' },
  { id: 'le-5', category: 'legal', de: 'Zu dieser Frage möchte ich erst nach Rücksprache mit meinem Anwalt antworten.', tr: 'Bu soruya ancak avukatımla görüştükten sonra cevap vermek istiyorum.', level: 'B2', tone: 'Resmî', tip: 'Polis veya hukuki baskıda güvenli fren.' },
  { id: 'le-6', category: 'legal', de: 'Herr Richter, darf ich den zeitlichen Ablauf kurz schildern?', tr: 'Sayın hâkim, zaman akışını kısaca anlatabilir miyim?', level: 'B2', tone: 'Resmî', tip: 'Mahkemede kısa, kronolojik ve saygılı giriş.' },
];

export const DEBATE_DIALOGUES: DebateDialogue[] = [
  {
    id: 'dia-politics',
    title: 'Günlük / Siyaset: Vergiler & Hayat Pahalılığı',
    context: 'İş çıkışı bir tanıdıkla güncel ekonomik ve siyasi konuda fikir tartışması',
    level: 'B2',
    tag: 'Siyaset / Günlük',
    summary: 'Genelleme ve ön yargılara karşı sakin kalıp somut gerekçeyle kendi fikrini savunma.',
    lines: [
      { speaker: 'Bekannte', role: 'other', de: 'Die Politik macht sowieso alles falsch. Die neuen Steuern sind nur für reiche Leute gut.', tr: 'Siyaset zaten her şeyi yanlış yapıyor. Yeni vergiler sadece zenginlere yarıyor.' },
      { speaker: 'Du', role: 'self', de: 'Einerseits verstehe ich deinen Ärger, weil im Alltag vieles teurer geworden ist.', tr: 'Bir yandan kızgınlığını anlıyorum çünkü günlük hayatta birçok şey pahalılaştı.', tactic: 'Önce Yumuşat' },
      { speaker: 'Bekannte', role: 'other', de: 'Na also! Dann bist du ja auch gegen diese ganze Regierung, oder?', tr: 'Hah işte! O zaman sen de tüm bu hükümete karşısın, değil mi?' },
      { speaker: 'Du', role: 'self', de: 'Moment, so einfach ist es nicht. Ich kritisiere einzelne Entscheidungen, nicht alles pauschal.', tr: 'Bir dakika, bu kadar basit değil. Her şeyi toptan değil, tekil kararları eleştiriyorum.', tactic: 'Çerçeveyi Düzelt' },
      { speaker: 'Bekannte', role: 'other', de: 'Ach, reden bringt doch eh nichts —', tr: 'Ah, konuşmak zaten bir işe yaramıyor —' },
      { speaker: 'Du', role: 'self', de: 'Darf ich bitte kurz ausreden? Wenn wir konkret über Mieten und Energie sprechen, finden wir viel bessere Lösungen.', tr: 'Lütfen kısaca sözümü bitirebilir miyim? Kira ve enerji hakkında somut konuşursak çok daha iyi çözümler buluruz.', tactic: 'Söz Hakkı & Konu' },
      { speaker: 'Bekannte', role: 'other', de: 'Okay, da hast du vielleicht recht. Bei den Mieten muss wirklich etwas passieren.', tr: 'Tamam, belki burada haklısın. Kiralar konusunda gerçekten bir şey olmalı.' },
      { speaker: 'Du', role: 'self', de: 'Genau. Man kann verschiedene Meinungen haben, solange wir sachlich und respektvoll bleiben.', tr: 'Aynen öyle. Nesnel ve saygılı kaldığımız sürece farklı görüşlere sahip olabiliriz.', tactic: 'Uzlaşı ile Kapat' },
    ],
    keyVocab: [
      { german: 'Meinung', article: 'die', type: 'noun', tr: 'görüş' },
      { german: 'Steuer', article: 'die', type: 'noun', tr: 'vergi' },
      { german: 'sachlich', article: null, type: 'adjective', tr: 'nesnel' },
      { german: 'ausreden', article: null, type: 'verb', tr: 'sözünü bitirmek' },
    ],
    quiz: [
      {
        question: 'Karşı taraf "O zaman sen de her şeye karşısın!" diye genelleme yaptığında en iyi hamle hangisidir?',
        options: ['“Ja, genau!” deyip konuyu uzatmak', '“Moment, so einfach ist es nicht” diyerek kendi sınırını netleştirmek', 'Konuşmayı bırakıp sert tepki vermek'],
        correctIdx: 1,
        explain: 'Etiketlemeyi ve genellemeyi sakin bir cümleyle reddedip konuyu somutlaştırmak kontrolü sende tutar.',
      },
      {
        question: '“weil im Alltag vieles teurer geworden ist” cümlesinde fiil neden sondadır?',
        options: ['“weil” yan cümle bağlacıdır', 'Sadece geçmiş zamanda öyle olur', 'Vurgu yapmak için rastgele konmuştur'],
        correctIdx: 0,
        explain: 'Almancada weil / dass / obwohl bağlaçları çekimli fiili cümlenin sonuna gönderir.',
      },
    ],
  },
  {
    id: 'dia-doctor',
    title: 'Doktorda Hak Arama: Ağrı & Sevk Talebi',
    context: 'Doktor seni ağrı kesiciyle göndermek istiyor ama sorun haftalardır devam ediyor',
    level: 'B1.2',
    tag: 'Doktor',
    summary: 'Kibar ama kararlı biçimde ciddiye alınmayı, tetkik sonucunu ve uzman sevkini isteme.',
    lines: [
      { speaker: 'Arzt', role: 'other', de: 'Das ist sicher nur Stress. Nehmen Sie ein paar Tage Schmerztabletten und ruhen Sie sich aus.', tr: 'Bu kesin sadece strestir. Birkaç gün ağrı kesici alın ve dinlenin.' },
      { speaker: 'Du', role: 'self', de: 'Vielen Dank für Ihre Einschätzung. Aber die Schmerzen dauern schon drei Wochen an und stören meinen Schlaf.', tr: 'Değerlendirmeniz için teşekkürler. Ancak ağrılar üç haftadır sürüyor ve uykumu bozuyor.', tactic: 'Somut Süre & Etki' },
      { speaker: 'Arzt', role: 'other', de: 'Das geht meistens von allein wieder weg.', tr: 'Bu genelde kendiliğinden geçer.' },
      { speaker: 'Du', role: 'self', de: 'Ich habe leider das Gefühl, dass es schlimmer wird. Bitte nehmen Sie meine Beschwerden ernst.', tr: 'Maalesef kötüleştiğini hissediyorum. Lütfen şikâyetlerimi ciddiye alın.', tactic: 'Net Sınır' },
      { speaker: 'Arzt', role: 'other', de: 'Was genau möchten Sie denn?', tr: 'Tam olarak ne istiyorsunuz peki?' },
      { speaker: 'Du', role: 'self', de: 'Ich hätte gern eine Überweisung zum Facharzt, um eine klare Ursache auszuschließen. Außerdem hätte ich gern eine Kopie vom Befund.', tr: 'Net bir nedeni elemek için uzman doktora sevk rica ediyorum. Ayrıca bulgunun bir kopyasını da almak isterim.', tactic: 'Somut Talep + Belge' },
      { speaker: 'Arzt', role: 'other', de: 'In Ordnung, ich stelle Ihnen die Überweisung aus. Wenn es nicht besser wird, kommen Sie wieder.', tr: 'Peki, sevkinizi hazırlıyorum. İyileşmezse tekrar gelin.' },
      { speaker: 'Du', role: 'self', de: 'Danke schön. Ich schreibe mir kurz auf, wann ich zur Kontrolle kommen soll.', tr: 'Teşekkür ederim. Kontrole ne zaman gelmem gerektiğini kısaca not alıyorum.', tactic: 'Not Al & Kapat' },
    ],
    keyVocab: [
      { german: 'Überweisung', article: 'die', type: 'noun', tr: 'uzman doktor sevki' },
      { german: 'Befund', article: 'der', type: 'noun', tr: 'tetkik sonucu' },
      { german: 'ernst nehmen', article: null, type: 'phrase', tr: 'ciddiye almak' },
      { german: 'Zweitmeinung', article: 'die', type: 'noun', tr: 'ikinci doktor görüşü' },
    ],
    quiz: [
      {
        question: 'Doktorun seni geçiştirmemesi için hangi bilgiyi mutlaka söylemelisin?',
        options: ['Sadece “es tut weh” demek', 'Ağrının süresini ve günlük hayata etkisini (ör. uyku/iş)', 'Hiçbir şey sormadan reçeteyi alıp çıkmak'],
        correctIdx: 1,
        explain: 'Somut süre (“seit drei Wochen”) ve işlev kaybı (“stört meinen Schlaf”) tıbbi değerlendirmeyi ciddileştirir.',
      },
      {
        question: 'Sevk isterken hangi yapı hem kibar hem kararlıdır?',
        options: ['“Ich hätte gern eine Überweisung…”', '“Geben Sie mir sofort eine Überweisung!”', '“Vielleicht brauche ich nichts…”'],
        correctIdx: 0,
        explain: 'Konjunktiv II (“hätte gern”) Almancada hak aramanın en etkili ve saygın yoludur.',
      },
    ],
  },
  {
    id: 'dia-lawyer',
    title: 'Avukatla İlk Görüşme: Savunma Hazırlığı',
    context: 'Haksız bir ceza veya ihtar sonrası avukata dosyayı anlatma ve yol haritası çıkarma',
    level: 'B2',
    tag: 'Avukat',
    summary: 'Olayı kronolojik anlatma, kanıtları sunma, masraf ve riskleri net sorma.',
    lines: [
      { speaker: 'Anwalt', role: 'advisor', de: 'Guten Tag. Bitte schildern Sie mir den Vorfall kurz in der richtigen Reihenfolge.', tr: 'İyi günler. Lütfen olayı bana doğru sırayla kısaca anlatın.' },
      { speaker: 'Du', role: 'self', de: 'Guten Tag. Ich habe alle Unterlagen und den zeitlichen Verlauf hier geordnet mitgebracht.', tr: 'İyi günler. Tüm belgeleri ve zaman çizelgesini burada düzenli olarak getirdim.', tactic: 'Hazırlıklı Başla' },
      { speaker: 'Anwalt', role: 'advisor', de: 'Sehr gut. Was wird Ihnen genau vorgeworfen?', tr: 'Çok iyi. Size tam olarak ne suçlaması yapılıyor?' },
      { speaker: 'Du', role: 'self', de: 'Im Schreiben behauptet man, ich hätte den Termin versäumt. Das stimmt aber nicht: Hier ist die E-Mail mit meiner Absage.', tr: 'Yazıda randevuyu kaçırdığım iddia ediliyor. Ama bu doğru değil: İptal e-postam burada.', tactic: 'Kanıtla Çürüt' },
      { speaker: 'Anwalt', role: 'advisor', de: 'Das ist ein starker Nachweis. Wie sieht die Frist aus?', tr: 'Bu güçlü bir belge. Süre ne durumda?' },
      { speaker: 'Du', role: 'self', de: 'Der Bescheid kam gestern, die Frist läuft in zwei Wochen ab. Bevor wir etwas entscheiden: Welche Kosten kommen auf mich zu und übernimmt das meine Versicherung?', tr: 'Karar dün geldi, süre iki hafta içinde doluyor. Karar vermeden önce: Masrafım ne olur ve sigortam bunu karşılar mı?', tactic: 'Süre + Masraf Sor' },
      { speaker: 'Anwalt', role: 'advisor', de: 'Wir reichen zuerst fristgerecht Widerspruch ein. Ich prüfe auch die Deckung Ihrer Rechtsschutzversicherung.', tr: 'Önce süresinde itirazı sunuyoruz. Hukuk koruma sigortanızın kapsamını da kontrol ediyorum.' },
      { speaker: 'Du', role: 'self', de: 'Vielen Dank. Bitte schicken Sie mir den Entwurf vorher kurz per E-Mail zur Prüfung.', tr: 'Çok teşekkürler. Lütfen taslağı önceden incelemem için e-posta ile bana kısaca gönderin.', tactic: 'Yazılı Onay' },
    ],
    keyVocab: [
      { german: 'Anwalt', article: 'der', type: 'noun', tr: 'avukat' },
      { german: 'Nachweis', article: 'der', type: 'noun', tr: 'kanıtlayıcı belge' },
      { german: 'Frist', article: 'die', type: 'noun', tr: 'süre / son tarih' },
      { german: 'Widerspruch', article: 'der', type: 'noun', tr: 'resmî itiraz' },
    ],
    quiz: [
      {
        question: 'Avukatla ilk görüşmeden önce ne yapmak en çok zaman ve para kazandırır?',
        options: ['Sadece sözlü ve duygusal anlatmak', 'Tarih sırasıyla kısa not + tüm belgeleri düzenli getirmek', 'Süre dolana kadar beklemek'],
        correctIdx: 1,
        explain: 'Kronolojik özet ve belgeler avukatın hemen güçlü bir itiraz yazmasını sağlar.',
      },
      {
        question: 'Süreyi kaçırmamak için en doğru hukuki ifade hangisidir?',
        options: ['“fristgerecht Widerspruch einreichen”', '“später einmal anrufen”', '“alles einfach ignorieren”'],
        correctIdx: 0,
        explain: '“fristgerecht” süresi içinde demektir; Almanya’da en kritik kurallardan biridir.',
      },
    ],
  },
  {
    id: 'dia-court',
    title: 'Mahkemede / Hâkim Önünde Kendini Savunma',
    context: 'Duruşmada hâkimin sorusuna kısa, tutarlı ve kanıta dayalı ifade verme',
    level: 'B2',
    tag: 'Mahkeme',
    summary: 'Tahmin yapmadan, duyguya kapılmadan ve tutanağı kontrol ederek kendini savunma.',
    lines: [
      { speaker: 'Richter', role: 'other', de: 'Bitte stehen Sie auf. Wie erklären Sie sich den Vorfall vom 12. Mai?', tr: 'Lütfen ayağa kalkın. 12 Mayıs’taki olayı nasıl açıklıyorsunuz?' },
      { speaker: 'Du', role: 'self', de: 'Herr Richter, ich möchte den Ablauf ganz ruhig und Schritt für Schritt schildern.', tr: 'Sayın hâkim, süreci çok sakince ve adım adım anlatmak istiyorum.', tactic: 'Saygılı & Kronolojik' },
      { speaker: 'Richter', role: 'other', de: 'Die Gegenseite behauptet, Sie hätten zu spät reagiert.', tr: 'Karşı taraf geç tepki verdiğinizi iddia ediyor.' },
      { speaker: 'Du', role: 'self', de: 'Das stimmt so nicht. Ich habe das Problem noch am selben Tag um 14 Uhr per E-Mail gemeldet. Der Beleg liegt den Unterlagen bei.', tr: 'Bu bu şekilde doğru değil. Sorunu aynı gün saat 14’te e-posta ile bildirdim. Belgesi dosyada mevcut.', tactic: 'Tarih + Saat + Belge' },
      { speaker: 'Richter', role: 'other', de: 'Und was denken Sie, warum die Gegenseite das bestreitet?', tr: 'Peki sizce karşı taraf bunu neden inkâr ediyor?' },
      { speaker: 'Du', role: 'self', de: 'Dazu kann ich keine Vermutung äußern. Ich kann nur über die Tatsachen sprechen, die ich selbst gesehen und dokumentiert habe.', tr: 'Bu konuda tahmin yürütmek istemiyorum. Yalnızca bizzat gördüğüm ve belgelediğim olgular hakkında konuşabilirim.', tactic: 'Tahmin Tuzağından Kaç' },
      { speaker: 'Richter', role: 'other', de: 'Haben Sie noch eine letzte Ergänzung?', tr: 'Son bir eklemeniz var mı?' },
      { speaker: 'Du', role: 'self', de: 'Ja, ich bitte darum, dass die E-Mail vom 12. Mai ins Protokoll aufgenommen wird. Vielen Dank.', tr: 'Evet, 12 Mayıs tarihli e-postanın tutanağa alınmasını rica ediyorum. Çok teşekkürler.', tactic: 'Tutanak Talebi' },
    ],
    keyVocab: [
      { german: 'Richter', article: 'der', type: 'noun', tr: 'hâkim' },
      { german: 'Protokoll', article: 'das', type: 'noun', tr: 'tutanak' },
      { german: 'schildern', article: null, type: 'verb', tr: 'olayı anlatmak' },
      { german: 'dokumentieren', article: null, type: 'verb', tr: 'belgelemek' },
    ],
    quiz: [
      {
        question: 'Hâkim “Sizce karşı taraf neden böyle yaptı?” diye sorarsa nasıl cevap vermelisin?',
        options: ['Kişisel tahmin ve suçlama yapmak', 'Sadece bildiğin ve belgelediğin olgulara bağlı kalmak', 'Öfkeyle karşı tarafa dönüp bağırmak'],
        correctIdx: 1,
        explain: 'Mahkemede spekülasyon (“Ich denke, er hasst mich”) inandırıcılığı düşürür; sadece olgu konuş.',
      },
      {
        question: 'Önemli bir kanıtın resmi kayda girmesi için ne istenir?',
        options: ['“…ins Protokoll aufnehmen”', '“…vergessen”', '“…mündlich bleiben”'],
        correctIdx: 0,
        explain: 'Tutanak (“Protokoll”) ilerideki tüm kararlarda esas alınan yazılı kayıttır.',
      },
    ],
  },
  {
    id: 'dia-work',
    title: 'İş Yerinde Haksız Suçlamaya Karşı Savunma',
    context: 'Şefin geciken bir iş yüzünden seni herkesin önünde suçlaması',
    level: 'B1.2',
    tag: 'İş Yeri',
    summary: 'Savunmaya geçip paniklemeden sorumluluk sınırını net çizme ve çözüm önerme.',
    lines: [
      { speaker: 'Chef', role: 'other', de: 'Wegen Ihnen ist der Auftrag heute nicht fertig geworden! Das geht so nicht.', tr: 'Sizin yüzünüzden sipariş bugün bitmedi! Bu böyle olmaz.' },
      { speaker: 'Du', role: 'self', de: 'Ich möchte das gerne klären, aber bitte lassen Sie uns kurz unter vier Augen sprechen.', tr: 'Bunu memnuniyetle netleştirmek istiyorum ama lütfen kısaca baş başa konuşalım.', tactic: 'Ortamı Kontrol Et' },
      { speaker: 'Chef', role: 'other', de: 'Gut. Warum fehlen die Teile noch?', tr: 'Tamam. Parçalar hâlâ neden eksik?' },
      { speaker: 'Du', role: 'self', de: 'Ich verstehe, dass Sie unter Druck stehen. Trotzdem weise ich den Vorwurf zurück: Ich habe das Material am Mittwoch bestellt und sofort Bescheid gegeben, dass die Lieferung verspätet ist.', tr: 'Baskı altında olduğunuzu anlıyorum. Yine de suçlamayı reddediyorum: Malzemeyi çarşamba sipariş ettim ve teslimatın geciktiğini hemen bildirdim.', tactic: 'Anlayış + Net Red' },
      { speaker: 'Chef', role: 'other', de: 'Das wusste ich nicht.', tr: 'Bunu bilmiyordum.' },
      { speaker: 'Du', role: 'self', de: 'Hier ist die Nachricht dazu. Ich schlage vor, dass wir den Kunden heute noch ehrlich informieren — ich bereite den Termin für morgen vor.', tr: 'Bununla ilgili mesaj burada. Müşteriyi bugün dürüstçe bilgilendirmemizi öneriyorum — ben de yarınki randevuyu hazırlıyorum.', tactic: 'Kanıt + Çözüm Sun' },
    ],
    keyVocab: [
      { german: 'Vorwurf', article: 'der', type: 'noun', tr: 'suçlama' },
      { german: 'zurückweisen', article: null, type: 'verb', tr: 'reddetmek / geri çevirmek' },
      { german: 'klären', article: null, type: 'verb', tr: 'açıklığa kavuşturmak' },
      { german: 'Verantwortung', article: 'die', type: 'noun', tr: 'sorumluluk' },
    ],
    quiz: [
      {
        question: 'Herkesin önünde suçlandığında ilk güçlü hamle nedir?',
        options: ['Aynı sesle herkesin önünde tartışmak', '“unter vier Augen sprechen” diyerek baş başa görüşme istemek', 'Suçu kabul edip sessiz kalmak'],
        correctIdx: 1,
        explain: 'Baş başa konuşma istemek hem profesyonellik gösterir hem karşı tarafın gösteri yapma baskısını azaltır.',
      },
      {
        question: 'Savunmayı bitirirken neden çözüm önermek etkilidir?',
        options: ['Konuyu dağıtır', 'Sadece haklı değil, sorumlu ve yapıcı görünmeni sağlar', 'İşin daha çok uzamasına yol açar'],
        correctIdx: 1,
        explain: 'Sorun + kanıt + çözüm üçlüsü iş yerinde en yüksek saygınlığı kazandırır.',
      },
    ],
  },
  {
    id: 'dia-landlord',
    title: 'Ev Sahibi & Depozito Kesintisine İtiraz',
    context: 'Taşındıktan sonra ev sahibi haksız yere depozitodan kesinti yapmak istiyor',
    level: 'B2',
    tag: 'Kira / Hak Arama',
    summary: 'Teslim tutanağına dayanarak kesintiyi reddetme ve yazılı süre koyma.',
    lines: [
      { speaker: 'Vermieter', role: 'other', de: 'Ich behalte 600 Euro von Ihrer Kaution für den Kratzer im Boden.', tr: 'Zemindeki çizik için depozitonuzdan 600 Euro kesiyorum.' },
      { speaker: 'Du', role: 'self', de: 'Mit diesem Abzug bin ich nicht einverstanden. Schauen wir bitte gemeinsam ins Übergabeprotokoll.', tr: 'Bu kesintiye katılmıyorum. Lütfen teslim tutanağına birlikte bakalım.', tactic: 'Belgeye Dayandır' },
      { speaker: 'Vermieter', role: 'other', de: 'Trotzdem muss ich das neu machen lassen!', tr: 'Yine de bunu yeniden yaptırmam lazım!' },
      { speaker: 'Du', role: 'self', de: 'Der Mangel war schon beim Einzug vorhanden und wurde im Protokoll vermerkt. Außerdem gibt es Fotos mit Datum.', tr: 'Bu kusur taşınırken zaten vardı ve tutanağa işlendi. Ayrıca tarihli fotoğraflar da var.', tactic: 'Tarihli Kanıt' },
      { speaker: 'Vermieter', role: 'other', de: 'Dann reden wir nächsten Monat noch einmal.', tr: 'O zaman gelecek ay tekrar konuşuruz.' },
      { speaker: 'Du', role: 'self', de: 'Ich möchte eine gütliche Lösung, aber ich brauche Klarheit. Ich schicke Ihnen das heute noch schriftlich mit einer Frist von 14 Tagen.', tr: 'Dostane bir çözüm istiyorum ama netliğe ihtiyacım var. Bunu bugün size 14 günlük süreyle yazılı olarak göndereceğim.', tactic: 'Dostane Ama Süreli' },
    ],
    keyVocab: [
      { german: 'Kaution', article: 'die', type: 'noun', tr: 'depozito' },
      { german: 'Abzug', article: 'der', type: 'noun', tr: 'kesinti' },
      { german: 'Mangel', article: 'der', type: 'noun', tr: 'kusur / eksiklik' },
      { german: 'gütlich', article: null, type: 'adjective', tr: 'dostane (mahkemesiz)' },
    ],
    quiz: [
      {
        question: '“Gelecek ay konuşuruz” diye ertelemeye çalışıldığında ne yapılmalıdır?',
        options: ['Bekleyip unutmak', 'Kibar ama net bir yazılı süre (“Frist von 14 Tagen”) vermek', 'Telefonu kapatıp engellemek'],
        correctIdx: 1,
        explain: 'Almanya’da yazılı tarihli süre koymak (E-Mail + gerekirse Einschreiben) seni hukuken korur.',
      },
      {
        question: 'Depozito itirazında en güçlü belge hangisidir?',
        options: ['Sözlü söz', 'Tarihli teslim tutanağı ve fotoğraflar', 'Komşunun tahmini'],
        correctIdx: 1,
        explain: 'Übergabeprotokoll + tarihli fotoğraflar haksız kesintiyi anında çürütür.',
      },
    ],
  },
];

export const REHEARSAL_CASES: RehearsalCase[] = [
  {
    id: 'reh-politics',
    title: 'Günlük Tartışma: Siyaset & Ön Yargı',
    subtitle: 'Söz kesilme ve genelleme karşısında soğukkanlı kal',
    level: 'B1.2',
    roleDesc: 'Arkadaş grubunda sıcak bir ekonomi ve siyaset tartışmasındasın.',
    rounds: [
      {
        id: 'rp-1',
        stageLabel: '1. Tur · Genelleme',
        opponentName: 'Gegenüber',
        opponentDe: 'Alle Politiker lügen doch sowieso. Es hat keinen Sinn, darüber zu reden!',
        opponentTr: 'Bütün politikacılar zaten yalan söylüyor. Bunu konuşmanın hiçbir anlamı yok!',
        choices: [
          { id: 'c1', de: 'Ich verstehe den Frust, aber so pauschal stimmt das nicht. Lass uns ein konkretes Beispiel ansehen.', tr: 'Öfkeyi anlıyorum ama bu kadar genel hâliyle doğru değil. Somut bir örneğe bakalım.', quality: 'best', points: 25, feedbackTr: 'Mükemmel! Duyguyu onaylayıp genellemeyi kırdın ve tartışmayı somut örneğe çektin.', grammarTip: '“aber” sonrası normal cümle sırası (so pauschal stimmt das nicht).' },
          { id: 'c2', de: 'Du hast keine Ahnung, das ist Quatsch!', tr: 'Hiçbir fikrin yok, bu saçmalık!', quality: 'aggressive', points: 5, feedbackTr: 'Çok sert. Karşı tarafı savunmaya iter ve tartışmayı kavgaya çevirir.' },
          { id: 'c3', de: 'Ja, vielleicht hast du recht…', tr: 'Evet, belki haklısın…', quality: 'weak', points: 10, feedbackTr: 'Çok pasif. Kendi fikrini hiç ifade etmeden tartışmadan çekildin.' },
        ],
      },
      {
        id: 'rp-2',
        stageLabel: '2. Tur · Söz Kesilme',
        opponentName: 'Gegenüber',
        opponentDe: 'Ja, aber — warte mal, ich erkläre dir jetzt, wie das wirklich läuft!',
        opponentTr: 'Evet ama — bir bekle, sana bunun gerçekte nasıl işlediğini ben anlatayım!',
        choices: [
          { id: 'c1', de: 'Okay, dann rede du weiter.', tr: 'Tamam, o zaman sen devam et.', quality: 'weak', points: 10, feedbackTr: 'Söz hakkını kolayca bıraktın.' },
          { id: 'c2', de: 'Darf ich bitte kurz ausreden? Danach höre ich dir gerne zu.', tr: 'Lütfen kısaca sözümü bitirebilir miyim? Sonra seni memnuniyetle dinlerim.', quality: 'best', points: 25, feedbackTr: 'Altın cümle! Hem kibar hem kararlı biçimde kontrolü geri aldın.', grammarTip: '“darf ich + mastar” (ausreden) söz hakkı istemenin en medeni biçimidir.' },
          { id: 'c3', de: 'Hör auf, mich ständig zu unterbrechen!', tr: 'Sürekli sözümü kesmeyi bırak!', quality: 'aggressive', points: 8, feedbackTr: 'Duruş gösteriyor ama ton biraz gergin; “Bitte unterbrechen Sie mich nicht” daha güçlüdür.' },
        ],
      },
      {
        id: 'rp-3',
        stageLabel: '3. Tur · Etiketleme',
        opponentName: 'Gegenüber',
        opponentDe: 'Aha, du bist also komplett dafür, dass wir noch mehr zahlen!',
        opponentTr: 'Aha, yani daha fazla ödememizden tamamen yanasın!',
        choices: [
          { id: 'c1', de: 'Das habe ich nicht gesagt. Einerseits brauchen wir gute Leistungen, andererseits müssen die Kosten fair bleiben.', tr: 'Bunu söylemedim. Bir yandan iyi hizmete ihtiyacımız var, diğer yandan masraflar adil kalmalı.', quality: 'best', points: 25, feedbackTr: 'Harika! Yanlış yorumu hemen düzeltip dengeli bir B1.2–B2 tez sundun.', grammarTip: '“einerseits … andererseits …” iki yönlü düşünmeyi gösterir.' },
          { id: 'c2', de: 'Nein, du verstehst mich absichtlich falsch!', tr: 'Hayır, beni bilerek yanlış anlıyorsun!', quality: 'aggressive', points: 7, feedbackTr: 'Niyet okumak (“absichtlich”) tartışmayı kişisel kavgaya taşır.' },
          { id: 'c3', de: 'Äh, egal, wechseln wir das Thema.', tr: 'Şey, boş ver, konuyu değiştirelim.', quality: 'weak', points: 10, feedbackTr: 'Yanlış anlaşılmayı düzeltmeden kapattın.' },
        ],
      },
      {
        id: 'rp-4',
        stageLabel: '4. Tur · Kapanış',
        opponentName: 'Gegenüber',
        opponentDe: 'Na gut, das klingt gar nicht so unvernünftig.',
        opponentTr: 'Peki tamam, o kadar da mantıksız gelmiyor.',
        choices: [
          { id: 'c1', de: 'Endlich gibst du mir recht!', tr: 'Sonunda bana hak verdin!', quality: 'aggressive', points: 8, feedbackTr: '“Ben kazandım” tavrı karşı tarafı soğutur.' },
          { id: 'c2', de: 'Schön, dass wir sachlich bleiben konnten. Jeder hat seine Perspektive, und so versteht man sich besser.', tr: 'Nesnel kalabilmemiz güzel. Herkesin kendi bakış açısı var, böyle daha iyi anlaşılıyor.', quality: 'best', points: 25, feedbackTr: 'Olgun ve saygın kapanış! Hem fikrini kabul ettirdin hem ilişkiyi korudun.' },
          { id: 'c3', de: 'Ja, vielleicht.', tr: 'Evet, belki.', quality: 'weak', points: 10, feedbackTr: 'Çok kısa; kazandığın zemini pekiştirmedin.' },
        ],
      },
    ],
  },
  {
    id: 'reh-doctor',
    title: 'Doktorda Kendini Savunma & Sevk',
    subtitle: 'Şikâyetinin ciddiye alınmasını ve tetkik belgesini sağla',
    level: 'B1.2',
    roleDesc: 'Haftalardır süren ağrın var; doktor seni hızlıca göndermek istiyor.',
    rounds: [
      {
        id: 'rd-1',
        stageLabel: '1. Tur · Geçiştirme',
        opponentName: 'Arzt',
        opponentDe: 'Das ist bestimmt nur vom Stress. Machen Sie mal mehr Sport.',
        opponentTr: 'Bu kesin strestendir. Biraz daha spor yapın.',
        choices: [
          { id: 'c1', de: 'Okay, dann versuche ich das.', tr: 'Tamam, o zaman onu deneyeyim.', quality: 'weak', points: 8, feedbackTr: 'Sorunun ciddiyeti aktarılmadan muayene bitiyor.' },
          { id: 'c2', de: 'Ich verstehe, dass Stress eine Rolle spielen kann. Die Schmerzen dauern aber seit drei Wochen an und wecken mich nachts auf.', tr: 'Stresin rol oynayabileceğini anlıyorum. Ama ağrılar üç haftadır sürüyor ve gece uyandırıyor.', quality: 'best', points: 25, feedbackTr: 'Çok profesyonel! Süre ve günlük etkiyi net verdin.', grammarTip: '“seit + Dativ” (seit drei Wochen) süren durum için zorunludur.' },
          { id: 'c3', de: 'Sie nehmen mich gar nicht ernst, das ist unverschämt!', tr: 'Beni hiç ciddiye almıyorsunuz, bu terbiyesizlik!', quality: 'aggressive', points: 5, feedbackTr: 'Hakaret ilişkide duvar örer; net ve sakin duruş daha çok sonuç verir.' },
        ],
      },
      {
        id: 'rd-2',
        stageLabel: '2. Tur · Belirsiz Yanıt',
        opponentName: 'Arzt',
        opponentDe: 'Wir warten einfach noch zwei Wochen ab.',
        opponentTr: 'İki hafta daha bekleyelim bakalım.',
        choices: [
          { id: 'c1', de: 'Warten kommt nicht infrage, ich will sofort ins Krankenhaus!', tr: 'Beklemek söz konusu değil, hemen hastaneye gitmek istiyorum!', quality: 'aggressive', points: 9, feedbackTr: 'Talep anlaşılır ama fazla çatışmacı.' },
          { id: 'c2', de: 'Ich möchte ungern weiter warten, weil die Beschwerden stärker werden. Können wir bitte eine genauere Untersuchung machen?', tr: 'Şikâyetler arttığı için daha fazla beklemek istemiyorum. Lütfen daha ayrıntılı bir inceleme yapabilir miyiz?', quality: 'best', points: 25, feedbackTr: 'Mükemmel denge: net gerekçe + somut inceleme talebi.', grammarTip: '“weil” ile gerekçe verip fiili sona attın.' },
          { id: 'c3', de: 'Hmm, na ja, wenn Sie meinen…', tr: 'Hmm, yani siz öyle diyorsanız…', quality: 'weak', points: 10, feedbackTr: 'Kendi sağlığın için net sınır koymadın.' },
        ],
      },
      {
        id: 'rd-3',
        stageLabel: '3. Tur · Uzman Sevk',
        opponentName: 'Arzt',
        opponentDe: 'Einen Termin beim Facharzt zu bekommen dauert sowieso lange.',
        opponentTr: 'Uzman doktordan randevu almak zaten uzun sürer.',
        choices: [
          { id: 'c1', de: 'Trotzdem hätte ich gern eine Überweisung und eine Zweitmeinung. Um den Termin kümmere ich mich selbst.', tr: 'Yine de bir sevk ve ikinci görüş almak isterim. Randevuyu ben kendim hallederim.', quality: 'best', points: 25, feedbackTr: 'Süper! “Trotzdem” + Konjunktiv II ile net kararlılık gösterdin.', grammarTip: '“Trotzdem” sonrası fiil hemen 2. sırada gelir (Trotzdem hätte ich…).' },
          { id: 'c2', de: 'Stimmt, dann lohnt es sich nicht.', tr: 'Doğru, o zaman uğraşmaya değmez.', quality: 'weak', points: 8, feedbackTr: 'Yasal hakkından vazgeçtin.' },
          { id: 'c3', de: 'Das ist Ihr Problem, besorgen Sie mir einen Termin!', tr: 'Bu sizin sorununuz, bana randevu bulun!', quality: 'aggressive', points: 6, feedbackTr: 'Gereksiz gerilim yaratıyor.' },
        ],
      },
      {
        id: 'rd-4',
        stageLabel: '4. Tur · Belge & Takip',
        opponentName: 'Arzt',
        opponentDe: 'Gut, ich gebe Ihnen die Überweisung mit.',
        opponentTr: 'Tamam, size sevki veriyorum.',
        choices: [
          { id: 'c1', de: 'Vielen Dank. Darf ich außerdem eine Kopie meines bisherigen Befunds für den Facharzt mitnehmen?', tr: 'Çok teşekkürler. Ayrıca uzman doktor için mevcut tetkik sonucumun bir kopyasını alabilir miyim?', quality: 'best', points: 25, feedbackTr: 'Eksiksiz kapanış! Belgeni de alarak süreci güvenceye aldın.' },
          { id: 'c2', de: 'Na endlich.', tr: 'Nihayet.', quality: 'aggressive', points: 7, feedbackTr: 'İğneleyici kapanış bir sonraki görüşmeyi zorlaştırır.' },
          { id: 'c3', de: 'Danke, tschüss!', tr: 'Teşekkürler, hoşça kalın!', quality: 'weak', points: 14, feedbackTr: 'Fena değil ama tetkik kopyasını almadın.' },
        ],
      },
    ],
  },
  {
    id: 'reh-landlord',
    title: 'Ev Sahibi & İş Yeri Sınır Çizme',
    subtitle: 'Haksız kesinti ve baskıya karşı yazılı güvence al',
    level: 'B2',
    roleDesc: 'Ev sahibi depozitodan haksız kesinti yapmak istiyor ve hemen imza bekliyor.',
    rounds: [
      {
        id: 'rl-1',
        stageLabel: '1. Tur · Haksız Kesinti',
        opponentName: 'Vermieter',
        opponentDe: 'Die Wand war schmutzig, deshalb ziehe ich 500 Euro von Ihrer Kaution ab.',
        opponentTr: 'Duvar kirliydi, bu yüzden depozitonuzdan 500 Euro kesiyorum.',
        choices: [
          { id: 'c1', de: 'Ich stimme diesem Abzug nicht zu. Bitte zeigen Sie mir genau, worauf sich dieser Betrag stützt.', tr: 'Bu kesintiye katılmıyorum. Lütfen bu tutarın tam olarak neye dayandığını gösterin.', quality: 'best', points: 25, feedbackTr: 'Çok net! İtiraz edip kanıt/hesap yükünü karşı tarafa verdin.' },
          { id: 'c2', de: 'Sie sind ein Betrüger!', tr: 'Siz bir dolandırıcısınız!', quality: 'aggressive', points: 4, feedbackTr: 'Hakaret Almanya’da hukuken senin aleyhine delil olur!' },
          { id: 'c3', de: 'Okay, wenn es sein muss…', tr: 'Tamam, madem gerekiyorsa…', quality: 'weak', points: 5, feedbackTr: '500 Euro’yu belgesiz kabul ettin.' },
        ],
      },
      {
        id: 'rl-2',
        stageLabel: '2. Tur · Hemen İmza Baskısı',
        opponentName: 'Vermieter',
        opponentDe: 'Unterschreiben Sie das hier jetzt schnell, dann ist die Sache erledigt.',
        opponentTr: 'Şunu şimdi hızlıca imzalayın, konu kapansın.',
        choices: [
          { id: 'c1', de: 'Na gut, ich habe gerade keine Zeit zum Lesen.', tr: 'Peki, şu an okumaya vaktim yok.', quality: 'weak', points: 4, feedbackTr: 'Okumadan imza atmak en pahalı hatadır.' },
          { id: 'c2', de: 'Ich unterschreibe nichts, bevor ich es in Ruhe geprüft habe. Ich bitte um Verständnis.', tr: 'Sakince incelemeden hiçbir şeyi imzalamam. Anlayışınızı rica ediyorum.', quality: 'best', points: 25, feedbackTr: 'Kusursuz sınır! Hem kararlı hem nazik.' },
          { id: 'c3', de: 'Lassen Sie mich in Ruhe, ich gehe!', tr: 'Beni rahat bırakın, gidiyorum!', quality: 'aggressive', points: 8, feedbackTr: 'Süreci netleştirmeden terk etmek belirsizlik bırakır.' },
        ],
      },
      {
        id: 'rl-3',
        stageLabel: '3. Tur · Kanıt Sunma',
        opponentName: 'Vermieter',
        opponentDe: 'Sie haben gar keinen Beweis, dass das vorher schon so war!',
        opponentTr: 'Bunun önceden böyle olduğuna dair hiçbir kanıtınız yok!',
        choices: [
          { id: 'c1', de: 'Doch, ich habe sowohl das Übergabeprotokoll als auch Fotos mit Datum vom Einzugstag.', tr: 'Hayır var; hem teslim tutanağı hem de taşınma gününden tarihli fotoğraflarım var.', quality: 'best', points: 25, feedbackTr: '“sowohl … als auch …” (hem… hem…) B2 kalıbıyla güçlü cevap!' },
          { id: 'c2', de: 'Glauben Sie mir doch einfach!', tr: 'Bana inanın işte!', quality: 'weak', points: 8, feedbackTr: 'Sözlü ısrar yerine belge gerekir.' },
          { id: 'c3', de: 'Sie lügen doch selbst!', tr: 'Asıl siz yalan söylüyorsunuz!', quality: 'aggressive', points: 5, feedbackTr: 'Kişisel suçlama kanıt değerini düşürür.' },
        ],
      },
      {
        id: 'rl-4',
        stageLabel: '4. Tur · Süre & Yazılı Teyit',
        opponentName: 'Vermieter',
        opponentDe: 'Na gut, ich melde mich irgendwann im nächsten Monat.',
        opponentTr: 'Peki, gelecek ay bir ara ararım.',
        choices: [
          { id: 'c1', de: 'Gut, ich warte einfach ab.', tr: 'İyi, ben sadece beklerim.', quality: 'weak', points: 9, feedbackTr: 'Açık uçlu bekleme hak kaybettirir.' },
          { id: 'c2', de: 'Vielen Dank. Ich schicke Ihnen das heute schriftlich und bitte um eine Antwort innerhalb von 14 Tagen.', tr: 'Teşekkürler. Bunu bugün yazılı gönderiyorum ve 14 gün içinde yanıt rica ediyorum.', quality: 'best', points: 25, feedbackTr: 'Kitap gibi kapanış: yazılı teyit + net süre!' },
          { id: 'c3', de: 'Wir sehen uns sofort vor Gericht!', tr: 'Hemen mahkemede görüşürüz!', quality: 'aggressive', points: 10, feedbackTr: 'Önce yazılı süre vermek her zaman daha akıllı ve ekonomiktir.' },
        ],
      },
    ],
  },
  {
    id: 'reh-court',
    title: 'Avukat & Mahkeme İfade Provası',
    subtitle: 'Baskı altında susma hakkını ve olgu disiplinini koru',
    level: 'B2',
    roleDesc: 'Hukuki bir anlaşmazlıkta doğru ifade verme provası yapıyorsun.',
    rounds: [
      {
        id: 'rc-1',
        stageLabel: '1. Tur · Hazırlıksız Soru',
        opponentName: 'Behörde / Gegenanwalt',
        opponentDe: 'Sie geben also zu, dass Sie die Frist vergessen haben?',
        opponentTr: 'Yani süreyi unuttuğunuzu kabul ediyorsunuz, değil mi?',
        choices: [
          { id: 'c1', de: 'Ja, irgendwie war ich gestresst.', tr: 'Evet, biraz stresliydim.', quality: 'weak', points: 5, feedbackTr: 'Gereksiz kabul; aleyhine kayıt altına alınır.' },
          { id: 'c2', de: 'Nein, das gebe ich nicht zu. Ich möchte den Vorgang erst anhand meiner Unterlagen prüfen.', tr: 'Hayır, bunu kabul etmiyorum. Süreci önce belgelerime bakarak kontrol etmek istiyorum.', quality: 'best', points: 25, feedbackTr: 'Çok güvenli ve profesyonel refleks!' },
          { id: 'c3', de: 'Stellen Sie mir keine dummen Fragen!', tr: 'Bana aptalca sorular sormayın!', quality: 'aggressive', points: 4, feedbackTr: 'Agresif ton hâkim/memur önünde ciddi puan kaybettirir.' },
        ],
      },
      {
        id: 'rc-2',
        stageLabel: '2. Tur · Avukat Hakkı',
        opponentName: 'Gegenanwalt',
        opponentDe: 'Beantworten Sie diese Frage bitte sofort mit Ja oder Nein.',
        opponentTr: 'Bu soruyu lütfen hemen evet veya hayır diye yanıtlayın.',
        choices: [
          { id: 'c1', de: 'Äh… okay, dann Ja.', tr: 'Şey… tamam, o zaman evet.', quality: 'weak', points: 5, feedbackTr: 'Baskı altında acele cevap en sık yapılan hatadır.' },
          { id: 'c2', de: 'Zu dieser Frage möchte ich erst nach Rücksprache mit meinem Anwalt Stellung nehmen.', tr: 'Bu soru hakkında ancak avukatımla görüştükten sonra görüş bildirmek istiyorum.', quality: 'best', points: 25, feedbackTr: 'En güvenli hukuki fren! Panik yok, haklarını koruyorsun.' },
          { id: 'c3', de: 'Sie zwingen mich zu gar nichts!', tr: 'Beni hiçbir şeye zorlayamazsınız!', quality: 'aggressive', points: 9, feedbackTr: 'Tepki anlaşılır ama resmî kalıp çok daha etkili.' },
        ],
      },
      {
        id: 'rc-3',
        stageLabel: '3. Tur · Tahmin Tuzağı',
        opponentName: 'Richter',
        opponentDe: 'Warum glauben Sie, hat die andere Partei das Protokoll nicht unterschrieben?',
        opponentTr: 'Sizce karşı taraf tutanağı neden imzalamadı?',
        choices: [
          { id: 'c1', de: 'Weil er alles manipulieren will!', tr: 'Çünkü her şeyi manipüle etmek istiyor!', quality: 'aggressive', points: 5, feedbackTr: 'Kanıtlanmamış suçlama inandırıcılığı zedeler.' },
          { id: 'c2', de: 'Ich kann darüber nur raten, das weiß ich nicht sicher.', tr: 'Bu konuda sadece tahmin yürütebilirim, kesin bilmiyorum.', quality: 'best', points: 25, feedbackTr: 'Dürüst, net ve risk almayan örnek mahkeme ifadesi!' },
          { id: 'c3', de: 'Vielleicht hatte er keine Lust.', tr: 'Belki canı istememiştir.', quality: 'weak', points: 11, feedbackTr: 'Ciddiyetsiz ve belirsiz duruyor.' },
        ],
      },
      {
        id: 'rc-4',
        stageLabel: '4. Tur · Tutanağa Geçirme',
        opponentName: 'Richter',
        opponentDe: 'Möchten Sie noch etwas abschließend sagen?',
        opponentTr: 'Son olarak eklemek istediğiniz bir şey var mı?',
        choices: [
          { id: 'c1', de: 'Nein, schon gut.', tr: 'Hayır, önemli değil.', quality: 'weak', points: 10, feedbackTr: 'Elindeki son fırsatı kullanmadın.' },
          { id: 'c2', de: 'Ja, Herr Richter. Ich bitte darum, dass meine Nachweise vom 12. Mai vollständig ins Protokoll aufgenommen werden.', tr: 'Evet, sayın hâkim. 12 Mayıs tarihli belgelerimin eksiksiz tutanağa alınmasını rica ediyorum.', quality: 'best', points: 25, feedbackTr: '100/100 profesyonel kapanış! Kanıtlarını resmî kayda bağladın.' },
          { id: 'c3', de: 'Bestrafen Sie bitte endlich die Gegenseite!', tr: 'Lütfen artık karşı tarafı cezalandırın!', quality: 'aggressive', points: 6, feedbackTr: 'Hâkime emir verir gibi konuşmak ters teper.' },
        ],
      },
    ],
  },
];
