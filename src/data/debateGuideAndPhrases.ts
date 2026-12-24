export type PhraseCategory =
  | 'opinion'
  | 'disagree'
  | 'interrupt'
  | 'defend'
  | 'persuade'
  | 'everyday'
  | 'work_service'
  | 'legal';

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

export const PHRASE_CATEGORIES: { id: 'all' | PhraseCategory; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'opinion', label: 'Fikir Beyanı' },
  { id: 'disagree', label: 'Nazik İtiraz' },
  { id: 'interrupt', label: 'Söz Kesilince' },
  { id: 'defend', label: 'Kendini Savunma' },
  { id: 'persuade', label: 'İkna & Uzlaşı' },
  { id: 'everyday', label: 'Günlük Yapılar' },
  { id: 'work_service', label: 'İş / Kira / Tüketici' },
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
  // 1. opinion (12)
  { id: 'op-1', category: 'opinion', de: 'Meiner Meinung nach sollten wir das Problem sachlich lösen.', tr: 'Benim fikrime göre sorunu nesnel şekilde çözmeliyiz.', level: 'B1.1', tone: 'Sakin', tip: 'Sözün başında net yön belirler.' },
  { id: 'op-2', category: 'opinion', de: 'Aus meiner Sicht gibt es hier zwei wichtige Punkte.', tr: 'Benim açımdan burada iki önemli nokta var.', level: 'B1.2', tone: 'Net', tip: '“zwei Punkte” demek dinleyicinin dikkatini toplar.' },
  { id: 'op-3', category: 'opinion', de: 'Ich bin überzeugt davon, dass diese Regel nicht fair ist.', tr: 'Bu kuralın adil olmadığına ikna olmuş durumdayım.', level: 'B1.2', tone: 'Net', tip: 'überzeugt sein + von + Dativ; dass fiili sona atar.' },
  { id: 'op-4', category: 'opinion', de: 'Einerseits verstehe ich das Ziel, andererseits sind die Kosten zu hoch.', tr: 'Bir yandan hedefi anlıyorum, diğer yandan masraflar çok yüksek.', level: 'B1.2', tone: 'Sakin', tip: 'Dengeli ve olgun bir B1.2–B2 kalıbıdır.' },
  { id: 'op-5', category: 'opinion', de: 'Im Gegensatz zu vielen anderen sehe ich das anders.', tr: 'Birçok kişinin aksine ben bunu farklı görüyorum.', level: 'B2', tone: 'Net', tip: 'im Gegensatz zu + Dativ kalıbı.' },
  { id: 'op-6', category: 'opinion', de: 'Ich möchte meinen Standpunkt kurz begründen.', tr: 'Duruşumu kısaca gerekçelendirmek istiyorum.', level: 'B2', tone: 'Resmî', tip: 'Tartışma başlatırken söz hakkını alır.' },
  { id: 'op-7', category: 'opinion', de: 'Meiner Erfahrung nach funktioniert das in der Praxis nicht.', tr: 'Deneyimime göre bu pratikte işe yaramıyor.', level: 'B1.2', tone: 'Sakin', tip: 'Kişisel tecrübeye dayalı sağlam giriş.' },
  { id: 'op-8', category: 'opinion', de: 'Ich finde es wichtig, dass wir beide Seiten anhören.', tr: 'Her iki tarafı da dinlememizi önemli buluyorum.', level: 'B1.1', tone: 'Nazik', tip: 'Adil ve tarafsız duruş kazandırır.' },
  { id: 'op-9', category: 'opinion', de: 'Für mich steht fest, dass wir jetzt handeln müssen.', tr: 'Benim için artık harekete geçmemiz gerektiği kesin.', level: 'B2', tone: 'Net', tip: 'Kararlı bir pozisyon bildirir.' },
  { id: 'op-10', category: 'opinion', de: 'Es kommt dabei vor allem auf die Details an.', tr: 'Bu konuda her şeyden önce ayrıntılara bakar.', level: 'B2', tone: 'Sakin', tip: 'ankommen auf + Akkusativ.' },
  { id: 'op-11', category: 'opinion', de: 'So wie ich die Lage sehe, brauchen wir eine klare Frist.', tr: 'Durumu gördüğüm kadarıyla net bir süreye ihtiyacımız var.', level: 'B2', tone: 'Resmî', tip: 'Toplantı ve müzakerede sık kullanılan kalıp.' },
  { id: 'op-12', category: 'opinion', de: 'Ich sehe darin eher ein Risiko als einen Vorteil.', tr: 'Bunda bir avantajdan çok bir risk görüyorum.', level: 'B2', tone: 'Net', tip: 'eher … als … kıyaslama yapısı.' },

  // 2. disagree (12)
  { id: 'di-1', category: 'disagree', de: 'In diesem Punkt bin ich anderer Meinung.', tr: 'Bu noktada farklı fikirdeyim.', level: 'A2', tone: 'Nazik', tip: 'Kısa, temiz ve çatışma çıkarmayan itiraz.' },
  { id: 'di-2', category: 'disagree', de: 'Entschuldigung, aber das stimmt so nicht.', tr: 'Afedersiniz ama bu bu şekilde doğru değil.', level: 'A2', tone: 'Net', tip: 'Yanlış bilgi söylendiğinde hemen düzeltmek için.' },
  { id: 'di-3', category: 'disagree', de: 'Ich sehe das etwas anders, weil die Fakten etwas anderes zeigen.', tr: 'Bunu biraz farklı görüyorum çünkü olgular başka bir şey gösteriyor.', level: 'B1.2', tone: 'Sakin', tip: 'İtirazını hemen gerekçeye bağlar.' },
  { id: 'di-4', category: 'disagree', de: 'Da muss ich Ihnen leider widersprechen.', tr: 'Bu konuda size maalesef itiraz etmek zorundayım.', level: 'B1.2', tone: 'Resmî', tip: 'widersprechen + Dativ (Ihnen).' },
  { id: 'di-5', category: 'disagree', de: 'Ich habe da meine Zweifel. Haben Sie dafür konkrete Zahlen?', tr: 'Bu konuda şüphelerim var. Bunun için somut rakamlarınız var mı?', level: 'B2', tone: 'Net', tip: 'Genel iddiaları somut veri istemeye çevirir.' },
  { id: 'di-6', category: 'disagree', de: 'Das klingt zwar gut, aber im Alltag funktioniert es nicht.', tr: 'Kulağa hoş gelse de günlük hayatta işe yaramıyor.', level: 'B2', tone: 'Sakin', tip: 'zwar… aber… yapısı çok etkili bir çürütme kalıbıdır.' },
  { id: 'di-7', category: 'disagree', de: 'So pauschal kann man das wirklich nicht sagen.', tr: 'Bunu gerçekten bu kadar genelleyerek söylemek mümkün değil.', level: 'B2', tone: 'Net', tip: 'Toptancı yargılara karşı sakin fren.' },
  { id: 'di-8', category: 'disagree', de: 'Das überzeugt mich noch nicht ganz.', tr: 'Bu beni henüz tam ikna etmedi.', level: 'B1.2', tone: 'Nazik', tip: 'Kırmadan daha fazla kanıt ister.' },
  { id: 'di-9', category: 'disagree', de: 'Da sehe ich einen klaren Widerspruch.', tr: 'Burada açık bir çelişki görüyorum.', level: 'B2', tone: 'Resmî', tip: 'Önceki ve şimdiki sözler çeliştiğinde kullan.' },
  { id: 'di-10', category: 'disagree', de: 'Das habe ich anders in Erinnerung.', tr: 'Bunu farklı hatırlıyorum.', level: 'B1.2', tone: 'Sakin', tip: '“Yalan söylüyorsun” demenin en kibar yolu.' },
  { id: 'di-11', category: 'disagree', de: 'Ich teile diese Einschätzung nicht.', tr: 'Bu değerlendirmeyi paylaşmıyorum.', level: 'B2', tone: 'Resmî', tip: 'Profesyonel ve soğukkanlı ret.' },
  { id: 'di-12', category: 'disagree', de: 'Bei aller Freundlichkeit — so einfach ist es nicht.', tr: 'Tüm nezaketimle söyleyeyim — bu kadar basit değil.', level: 'B2', tone: 'Net', tip: 'Kibar başlayıp kesin sınır çizer.' },

  // 3. interrupt (10)
  { id: 'in-1', category: 'interrupt', de: 'Darf ich bitte kurz ausreden?', tr: 'Lütfen kısaca sözümü bitirebilir miyim?', level: 'B1.1', tone: 'Nazik', tip: 'En temel ve etkili söz koruma cümlesi.' },
  { id: 'in-2', category: 'interrupt', de: 'Lassen Sie mich bitte zuerst meinen Satz beenden.', tr: 'Lütfen önce cümlemi bitirmeme izin verin.', level: 'B1.2', tone: 'Net', tip: 'Resmî toplantı ve tartışmalarda idealdir.' },
  { id: 'in-3', category: 'interrupt', de: 'Ich höre Ihnen gleich zu, aber jetzt bin ich kurz dran.', tr: 'Hemen sizi dinleyeceğim ama şimdi kısaca sıra bende.', level: 'B1.2', tone: 'Net', tip: 'Sertleşmeden sıranı korur.' },
  { id: 'in-4', category: 'interrupt', de: 'Bitte bleiben wir beim Thema.', tr: 'Lütfen konuda kalalım.', level: 'A2', tone: 'Sakin', tip: 'Karşı taraf konuyu dağıtınca geri çağırır.' },
  { id: 'in-5', category: 'interrupt', de: 'In diesem Tonfall möchte ich das Gespräch nicht weiterführen.', tr: 'Bu ses tonuyla konuşmaya devam etmek istemiyorum.', level: 'B2', tone: 'Net', tip: 'Ses yükselirse net ve saygın sınır çizer.' },
  { id: 'in-6', category: 'interrupt', de: 'Können wir das kurz Schritt für Schritt besprechen?', tr: 'Bunu kısaca adım adım konuşabilir miyiz?', level: 'B1.1', tone: 'Sakin', tip: 'Hızlı/agresif konuşmayı yavaşlatır.' },
  { id: 'in-7', category: 'interrupt', de: 'Einen Moment bitte, das habe ich so nicht gesagt.', tr: 'Bir dakika lütfen, ben bunu böyle söylemedim.', level: 'B1.1', tone: 'Net', tip: 'Sözün çarpıtıldığında anında düzeltme.' },
  { id: 'in-8', category: 'interrupt', de: 'Ich komme hier gar nicht zu Wort.', tr: 'Burada hiç söz hakkı bulamıyorum.', level: 'B2', tone: 'Sakin', tip: 'Kalabalık tartışmalarda denge kurar.' },
  { id: 'in-9', category: 'interrupt', de: 'Wenn wir durcheinanderreden, verstehen wir uns nicht.', tr: 'Birbirimizin sözünü kesersek anlaşamayız.', level: 'B1.2', tone: 'Sakin', tip: 'Herkesi sakinleştirip düzene sokar.' },
  { id: 'in-10', category: 'interrupt', de: 'Darf ich diesen einen Gedanken noch kurz zu Ende bringen?', tr: 'Bu tek düşüncemi kısaca bitirebilir miyim?', level: 'B1.2', tone: 'Nazik', tip: '“diesen einen Gedanken” sabrı artırır.' },

  // 4. defend (12)
  { id: 'de-1', category: 'defend', de: 'Ich glaube, hier liegt ein Missverständnis vor.', tr: 'Sanırım burada bir yanlış anlaşılma var.', level: 'B1.2', tone: 'Nazik', tip: 'Ortamı yumuşatıp yeniden açıklama şansı verir.' },
  { id: 'de-2', category: 'defend', de: 'Ich weise diesen Vorwurf klar zurück.', tr: 'Bu suçlamayı açıkça reddediyorum.', level: 'B2', tone: 'Resmî', tip: 'Haksız suçlamada duruşunu netleştirir.' },
  { id: 'de-3', category: 'defend', de: 'Ich habe alle Regeln und Fristen eingehalten.', tr: 'Tüm kurallara ve sürelere uydum.', level: 'B2', tone: 'Net', tip: 'İş, ev sahibi ve kurum savunmalarında kilit cümle.' },
  { id: 'de-4', category: 'defend', de: 'Das kann ich mit Fotos und E-Mails nachweisen.', tr: 'Bunu fotoğraflar ve e-postalarla belgeleyebilirim.', level: 'B2', tone: 'Resmî', tip: 'Hemen kanıta dayanarak eli güçlendirir.' },
  { id: 'de-5', category: 'defend', de: 'Ich gebe meinen Teil zu, aber allein trage ich nicht die Schuld.', tr: 'Kendi payımı kabul ediyorum ama tek suçlu ben değilim.', level: 'B1.2', tone: 'Sakin', tip: 'Adil ve güvenilir görünmeyi sağlar.' },
  { id: 'de-6', category: 'defend', de: 'Bitte geben Sie mir eine genaue Erklärung, was Sie meinen.', tr: 'Lütfen neyi kastettiğinize dair net bir açıklama verin.', level: 'B1.2', tone: 'Net', tip: 'Belirsiz suçlamayı somutlaştırmaya zorlar.' },
  { id: 'de-7', category: 'defend', de: 'Ich möchte das gerne in Ruhe unter vier Augen klären.', tr: 'Bunu sakince baş başa netleştirmek istiyorum.', level: 'B2', tone: 'Resmî', tip: 'Herkesin önünde hedef alınınca kalkan oluşturur.' },
  { id: 'de-8', category: 'defend', de: 'Bitte reißen Sie meinen Satz nicht aus dem Zusammenhang.', tr: 'Lütfen cümlemi bağlamından koparmayın.', level: 'B2', tone: 'Net', tip: 'Sözlerin seçilip çarpıtıldığı anlarda.' },
  { id: 'de-9', category: 'defend', de: 'Das war nicht meine Absicht — ich wollte nur helfen.', tr: 'Niyetim bu değildi — sadece yardım etmek istedim.', level: 'B1.2', tone: 'Nazik', tip: 'Gerginliği hemen düşürür.' },
  { id: 'de-10', category: 'defend', de: 'Ich habe sofort Bescheid gegeben, als der Fehler auftrat.', tr: 'Hata ortaya çıktığında hemen haber verdim.', level: 'B1.2', tone: 'Net', tip: 'Zamanlamayla sorumluluğu gösterir.' },
  { id: 'de-11', category: 'defend', de: 'Ich habe das Gefühl, dass mir hier nicht fair zugehört wird.', tr: 'Burada bana adil şekilde kulak verilmediğini hissediyorum.', level: 'B1.2', tone: 'Sakin', tip: '“Ben dili” ile saygısızlığı belirtir.' },
  { id: 'de-12', category: 'defend', de: 'Bevor Sie urteilen, prüfen Sie bitte auch meine Belege.', tr: 'Yargılamadan önce lütfen benim belgelerimi de inceleyin.', level: 'B2', tone: 'Resmî', tip: 'Hızlı suçlamayı kanıt incelemeye çevirir.' },

  // 5. persuade (12)
  { id: 'pe-1', category: 'persuade', de: 'Schauen wir doch mal, was für beide Seiten fair ist.', tr: 'Her iki taraf için de neyin adil olduğuna bir bakalım.', level: 'B1.2', tone: 'Sakin', tip: 'Karşı tarafı ortak çözüm masasına çeker.' },
  { id: 'pe-2', category: 'persuade', de: 'Mein Vorschlag wäre ein einfacher Kompromiss.', tr: 'Önerim basit bir orta yol olurdu.', level: 'B1.2', tone: 'Nazik', tip: 'Konjunktiv II (wäre) ile direnci azaltır.' },
  { id: 'pe-3', category: 'persuade', de: 'Stellen Sie sich vor, wie das in der Praxis aussieht.', tr: 'Bunun pratikte nasıl göründüğünü bir düşünün.', level: 'B2', tone: 'Sakin', tip: 'Karşıyı senin bakış açına davet eder.' },
  { id: 'pe-4', category: 'persuade', de: 'Ein großer Vorteil meiner Lösung ist, dass wir Zeit sparen.', tr: 'Çözümümün büyük avantajı zaman kazanmamızdır.', level: 'B1.1', tone: 'Net', tip: 'İkna için karşı tarafın çıkarını öne koy.' },
  { id: 'pe-5', category: 'persuade', de: 'Können wir uns auf diesen Punkt schon einmal einigen?', tr: 'Bu noktada şimdiden anlaşabilir miyiz?', level: 'B2', tone: 'Nazik', tip: 'Küçük “evet”lerle büyük uzlaşıya götürür.' },
  { id: 'pe-6', category: 'persuade', de: 'Dann fasse ich kurz zusammen, was wir vereinbart haben.', tr: 'O hâlde anlaştığımızı kısaca özetleyeyim.', level: 'B2', tone: 'Resmî', tip: 'Konuşmayı kendi lehine net bir çerçeveyle kapatır.' },
  { id: 'pe-7', category: 'persuade', de: 'Eine gütliche Lösung spart uns beiden Zeit und Geld.', tr: 'Dostane bir çözüm ikimize de zaman ve para kazandırır.', level: 'B2', tone: 'Resmî', tip: 'Mahkemeye gitmeden ikna cümlesi.' },
  { id: 'pe-8', category: 'persuade', de: 'Was wäre denn aus Ihrer Sicht ein fairer nächster Schritt?', tr: 'Sizin açınızdan adil bir sonraki adım ne olurdu?', level: 'B2', tone: 'Nazik', tip: 'Karşı tarafı çözüme ortak eder.' },
  { id: 'pe-9', category: 'persuade', de: 'Wenn wir das jetzt klären, haben wir später keinen Ärger.', tr: 'Bunu şimdi çözersek sonra başımız ağrımaz.', level: 'B1.1', tone: 'Sakin', tip: 'Sonuç odaklı pratik ikna.' },
  { id: 'pe-10', category: 'persuade', de: 'Ich komme Ihnen entgegen, wenn Sie diesen Punkt auch prüfen.', tr: 'Siz de bu noktayı incelerseniz ben size orta yol sunarım.', level: 'B2', tone: 'Net', tip: 'Karşılıklı adım mantığı (entgegenkommen).' },
  { id: 'pe-11', category: 'persuade', de: 'Das bringt doch für alle einen klaren Vorteil.', tr: 'Bu herkes için net bir avantaj sağlıyor.', level: 'B1.2', tone: 'Sakin', tip: 'Ortak faydaya vurgu yapar.' },
  { id: 'pe-12', category: 'persuade', de: 'Ich bin sicher, dass wir gemeinsam eine gute Lösung finden.', tr: 'Birlikte iyi bir çözüm bulacağımızdan eminim.', level: 'B1.1', tone: 'Nazik', tip: 'Olumlu ve yapıcı kapanış.' },

  // 6. everyday (12) — recurring daily structures
  { id: 'ev-1', category: 'everyday', de: 'Ehrlich gesagt habe ich damit nicht gerechnet.', tr: 'Dürüst olmak gerekirse bunu beklemiyordum.', level: 'B1.1', tone: 'Sakin', tip: 'rechnen mit + Dativ; çok sık kullanılan günlük tepki.' },
  { id: 'ev-2', category: 'everyday', de: 'So weit ich weiß, gilt diese Regel seit Januar.', tr: 'Bildiğim kadarıyla bu kural ocaktan beri geçerli.', level: 'B1.2', tone: 'Sakin', tip: 'Bilgiyi güvenli sınırla ifade eder.' },
  { id: 'ev-3', category: 'everyday', de: 'Mit anderen Worten: Wir brauchen eine klare Antwort.', tr: 'Başka bir deyişle: Net bir cevaba ihtiyacımız var.', level: 'B1.2', tone: 'Net', tip: 'Uzun ve karmaşık sözleri tek cümleye indirir.' },
  { id: 'ev-4', category: 'everyday', de: 'Auf den Punkt gebracht: So kann es nicht weitergehen.', tr: 'Sadede gelirsek: Bu şekilde devam edemez.', level: 'B2', tone: 'Net', tip: 'Konuşmayı özetleyip güçlendirir.' },
  { id: 'ev-5', category: 'everyday', de: 'Darf ich kurz nachfragen, wie Sie das genau meinen?', tr: 'Tam olarak ne demek istediğinizi kısaca sorabilir miyim?', level: 'B1.1', tone: 'Nazik', tip: 'Yanlış anlamayı önler ve zaman kazandırır.' },
  { id: 'ev-6', category: 'everyday', de: 'Das spielt hier keine Rolle.', tr: 'Bunun burada bir önemi yok.', level: 'B1.2', tone: 'Net', tip: 'Konu dışı bahaneleri kibarca kapatır.' },
  { id: 'ev-7', category: 'everyday', de: 'Diese Option kommt für mich nicht in Frage.', tr: 'Bu seçenek benim için söz konusu değil.', level: 'B2', tone: 'Net', tip: 'Net ve saygılı “hayır”.' },
  { id: 'ev-8', category: 'everyday', de: 'Können wir das bitte etwas langsamer wiederholen?', tr: 'Bunu lütfen biraz daha yavaş tekrar edebilir miyiz?', level: 'A2', tone: 'Nazik', tip: 'Hızlı Almanca konuşmada nefes alma cümlesi.' },
  { id: 'ev-9', category: 'everyday', de: 'Verstehe ich Sie richtig, dass Sie bis Freitag antworten?', tr: 'Cumaya kadar cevap vereceğinizi doğru mu anlıyorum?', level: 'B1.2', tone: 'Resmî', tip: 'Karşıyı kendi sözüyle teyit ettirir.' },
  { id: 'ev-10', category: 'everyday', de: 'Eigentlich wollte ich das anders lösen, aber trotzdem danke.', tr: 'Aslında bunu farklı çözmek istiyordum ama yine de teşekkürler.', level: 'B1.1', tone: 'Nazik', tip: 'Yumuşak kapanış ve sınır.' },
  { id: 'ev-11', category: 'everyday', de: 'Bitte geben Sie mir kurz Bescheid, sobald Sie mehr wissen.', tr: 'Daha fazla bilgi edinince lütfen bana kısaca haber verin.', level: 'B1.1', tone: 'Nazik', tip: 'Takibi açık tutar.' },
  { id: 'ev-12', category: 'everyday', de: 'Ich habe mir das Datum und Ihren Namen notiert.', tr: 'Tarihi ve adınızı not aldım.', level: 'A2', tone: 'Resmî', tip: 'Alman kurum ve servis görüşmelerinde ciddiyet katar.' },

  // 7. work_service (10) — workplace, landlord, consumer
  { id: 'ws-1', category: 'work_service', de: 'Ich möchte diesen Mangel hiermit schriftlich melden.', tr: 'Bu kusuru işbu mesajla yazılı olarak bildirmek istiyorum.', level: 'B2', tone: 'Resmî', tip: 'Ev sahibi/bina yönetimi için standart güçlü giriş.' },
  { id: 'ws-2', category: 'work_service', de: 'Dieser Betrag wurde ohne meine Erlaubnis abgebucht.', tr: 'Bu tutar iznim olmadan hesaptan çekildi.', level: 'B1.2', tone: 'Net', tip: 'Fatura ve banka itirazında.' },
  { id: 'ws-3', category: 'work_service', de: 'Die Ware war defekt, deshalb bitte ich um Umtausch oder Erstattung.', tr: 'Ürün bozuktu, bu yüzden değişim veya para iadesi rica ediyorum.', level: 'B1.2', tone: 'Resmî', tip: 'Tüketici hakkı talebinde temel cümle.' },
  { id: 'ws-4', category: 'work_service', de: 'Ich mache gerne meine Arbeit, aber Überstunden müssen abgesprochen werden.', tr: 'İşimi severek yapıyorum ama fazla mesai önceden konuşulmalı.', level: 'B2', tone: 'Sakin', tip: 'İş yerinde profesyonel sınır koyma.' },
  { id: 'ws-5', category: 'work_service', de: 'In meiner Abrechnung fehlt ein wichtiger Posten.', tr: 'Hesap dökümümde önemli bir kalem eksik.', level: 'B2', tone: 'Resmî', tip: 'Bordro veya yan gider kontrolünde.' },
  { id: 'ws-6', category: 'work_service', de: 'Bitte nehmen Sie Rücksicht auf die gesetzlichen Ruhezeiten.', tr: 'Lütfen yasal sessizlik saatlerine özen gösterin.', level: 'B1.2', tone: 'Resmî', tip: 'Komşu gürültüsünde kibar ama net uyarı.' },
  { id: 'ws-7', category: 'work_service', de: 'Wenn wir keine Lösung finden, wende ich mich an die Verbraucherzentrale.', tr: 'Çözüm bulamazsak tüketici koruma merkezine başvuracağım.', level: 'B2', tone: 'Net', tip: 'Almanya’da en etkili tüketici kozudur.' },
  { id: 'ws-8', category: 'work_service', de: 'Ich bin außerhalb der Arbeitszeit nicht ständig erreichbar.', tr: 'Çalışma saatleri dışında sürekli ulaşılabilir değilim.', level: 'B1.2', tone: 'Sakin', tip: 'Özel hayat sınırını netleştirir.' },
  { id: 'ws-9', category: 'work_service', de: 'Können Sie mir bitte den Namen Ihres Vorgesetzten nennen?', tr: 'Bana lütfen amirinizin adını söyleyebilir misiniz?', level: 'B2', tone: 'Resmî', tip: 'Müşteri hizmetleri tıkandığında bir üst düzeye çıkmak için.' },
  { id: 'ws-10', category: 'work_service', de: 'Ich setze Ihnen eine faire Frist von 14 Tagen.', tr: 'Size 14 günlük adil bir süre tanıyorum.', level: 'B2', tone: 'Resmî', tip: 'Sözlü değil yazılı olarak da gönderilmeli.' },

  // 8. legal (10) — doctor, lawyer, official, court
  { id: 'le-1', category: 'legal', de: 'Bitte nehmen Sie meine Beschwerden ernst und prüfen Sie das genauer.', tr: 'Lütfen şikâyetlerimi ciddiye alın ve daha ayrıntılı inceleyin.', level: 'B1.2', tone: 'Resmî', tip: 'Doktor muayenesinde sınır çizme.' },
  { id: 'le-2', category: 'legal', de: 'Ich möchte eine Überweisung und eine Zweitmeinung einholen.', tr: 'Bir sevk ve ikinci doktor görüşü almak istiyorum.', level: 'B2', tone: 'Resmî', tip: 'Almanya’da hastanın yasal hakkıdır.' },
  { id: 'le-3', category: 'legal', de: 'Ich unterschreibe nichts, bevor ich es in Ruhe geprüft habe.', tr: 'Sakince incelemeden hiçbir şeyi imzalamam.', level: 'B1.2', tone: 'Net', tip: 'İş yeri, kira veya karakolda altın kural.' },
  { id: 'le-4', category: 'legal', de: 'Bitte bestätigen Sie mir das schriftlich per E-Mail.', tr: 'Lütfen bunu bana e-posta ile yazılı teyit edin.', level: 'B1.2', tone: 'Resmî', tip: 'Sözlü sözleri kanıta dönüştürür.' },
  { id: 'le-5', category: 'legal', de: 'Zu dieser Frage möchte ich erst nach Rücksprache mit meinem Anwalt antworten.', tr: 'Bu soruya ancak avukatımla görüştükten sonra cevap vermek istiyorum.', level: 'B2', tone: 'Resmî', tip: 'Polis veya hukuki baskıda güvenli fren.' },
  { id: 'le-6', category: 'legal', de: 'Herr Richter, darf ich den zeitlichen Ablauf kurz schildern?', tr: 'Sayın hâkim, zaman akışını kısaca anlatabilir miyim?', level: 'B2', tone: 'Resmî', tip: 'Mahkemede kısa, kronolojik ve saygılı giriş.' },
  { id: 'le-7', category: 'legal', de: 'Ich bitte um einen rechtsmittelfähigen schriftlichen Bescheid.', tr: 'İtiraz edilebilir yazılı bir resmî karar rica ediyorum.', level: 'B2', tone: 'Resmî', tip: 'Kurum memuru sözlü reddettiğinde en güçlü cümle.' },
  { id: 'le-8', category: 'legal', de: 'Gegen diesen Bescheid lege ich fristgerecht Widerspruch ein.', tr: 'Bu karara karşı süresinde itiraz ediyorum.', level: 'B2', tone: 'Resmî', tip: '“fristgerecht” = yasal süre içinde.' },
  { id: 'le-9', category: 'legal', de: 'Ich bitte darum, dass dieser Punkt ins Protokoll aufgenommen wird.', tr: 'Bu noktanın tutanağa alınmasını rica ediyorum.', level: 'B2', tone: 'Resmî', tip: 'Mahkeme ve resmî görüşmelerde kayıt güvencesi.' },
  { id: 'le-10', category: 'legal', de: 'Für dieses wichtige Gespräch hätte ich gern einen Dolmetscher.', tr: 'Bu önemli görüşme için bir tercüman almak isterim.', level: 'B1.2', tone: 'Resmî', tip: 'Dil kaynaklı yanlış ifade riskini önler.' },
];
