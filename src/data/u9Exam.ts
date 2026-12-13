import { Article, WordType } from '../core/types';

export interface U9Fact {
  id: string;
  label: string;
  value: string;
}

export interface U9ChecklistItem {
  id: string;
  titleTr: string;
  titleDe: string;
  descTr: string;
}

export interface U9Stage {
  id: string;
  step: number;
  titleDe: string;
  titleTr: string;
  summaryTr: string;
  tasksTr: string[];
}

export type U9QuestionCategory = 'child_intro' | 'motorik' | 'language_logic' | 'parent';

export interface U9Question {
  id: string;
  category: U9QuestionCategory;
  target: 'Kind' | 'Eltern';
  de: string;
  tr: string;
  sampleAnswerDe: string;
  sampleAnswerTr: string;
  tipTr: string;
}

export interface U9DialogueLine {
  speaker: 'Arzt' | 'Kind' | 'Eltern';
  de: string;
  tr: string;
}

export interface U9VocabRef {
  german: string;
  article: Article | null;
  type: WordType;
  tr: string;
  note: string;
}

export interface U9DialogueQuiz {
  id: string;
  kind: 'comprehension' | 'prep';
  question: string;
  options: string[];
  correctIndex: number;
  explanationTr: string;
}

export interface U9Dialogue {
  id: string;
  title: string;
  titleTr: string;
  category: string;
  level: 'A2' | 'B1';
  summaryTr: string;
  lines: U9DialogueLine[];
  vocab: U9VocabRef[];
  quizzes: U9DialogueQuiz[];
}

export const U9_FACTS: U9Fact[] = [
  { id: 'age', label: 'Zaman Penceresi', value: '60.–64. Ay (~5 Yaş)' },
  { id: 'duration', label: 'Süre', value: '30–45 Dakika' },
  { id: 'book', label: 'Ana Belge', value: 'Gelbes U-Heft' },
];

export const U9_CHECKLIST: U9ChecklistItem[] = [
  {
    id: 'u-heft',
    titleDe: 'Gelbes Untersuchungsheft (U-Heft)',
    titleTr: 'Sarı Muayene Defteri',
    descTr: 'Tüm ölçüm ve gelişim sonuçları çocuk doktoru tarafından bu deftere işlenir.',
  },
  {
    id: 'impfpass',
    titleDe: 'Impfpass / Impfausweis',
    titleTr: 'Aşı Karnesi (Kızamık & Rapel)',
    descTr: 'İlkokul öncesi özellikle 2 doz Kızamık (Masern) ve 5-6 yaş Tetanoz/Difteri/Boğmaca hatırlatma dozu kontrol edilir.',
  },
  {
    id: 'egk',
    titleDe: 'Elektronische Gesundheitskarte (eGK)',
    titleTr: 'Elektronik Sağlık Sigorta Kartı',
    descTr: 'U9 muayenesi Almanya’daki tüm yasal (GKV) ve özel sağlık sigortaları tarafından ücretsiz karşılanır.',
  },
  {
    id: 'fragebogen',
    titleDe: 'Elternfragebogen (Ön Anket)',
    titleTr: 'Ebeveyn Gelişim Anketi',
    descTr: 'Bekleme odasında veya önceden verilen; uyku, tuvalet, arkadaşlık ve ekran süresini soran form.',
  },
  {
    id: 'urin-clothes',
    titleDe: 'Urinprobe & Bequeme Kleidung',
    titleTr: 'İdrar Örneği & Rahat Kıyafet',
    descTr: 'Muayenehanede idrar örneği istenir; zıplama ve muayene için çocuğa rahat kıyafet giydirin.',
  },
  {
    id: 'prep-mind',
    titleDe: 'Spielerische Vorbereitung',
    titleTr: 'Baskısız ve Pozitif Ön Hazırlık',
    descTr: 'Çocuğa bunu bir sınav gibi değil, "Artık büyük okul öncesi çocuğu oluyorsun, oyunlar oynayacağız" şeklinde anlatın.',
  },
];

export const U9_STAGES: U9Stage[] = [
  {
    id: 'st-1',
    step: 1,
    titleDe: 'Größe, Gewicht & Urinprobe',
    titleTr: 'Ölçümler & İdrar Kontrolü',
    summaryTr: 'Muayene öncesi asistan boy, kilo, baş çevresi ölçer ve idrar örneği alır.',
    tasksTr: [
      'Ayakkabısız boy (Körpergröße) ve kilo (Gewicht) ölçümü',
      'Baş çevresi (Kopfumfang) kontrolü ve büyüme eğrisi karşılaştırması',
      'İdrar örneği (Urinprobe) ile böbrek ve idrar yolu kontrolü',
    ],
  },
  {
    id: 'st-2',
    step: 2,
    titleDe: 'Körperliche Untersuchung',
    titleTr: 'Fiziksel Muayene',
    summaryTr: 'Doktor baştan ayağa genel organ, duruş, eklem ve diş kontrolünü yapar.',
    tasksTr: [
      'Kalp ve akciğerin stetoskopla dinlenmesi (abhören)',
      'Karın bölgesinin elle muayenesi (abtasten) ve refleks kontrolü',
      'Omurga (Wirbelsäule), duruş, eklemler, kulaklar, boğaz ve diş kontrolü (Z6 hatırlatması)',
    ],
  },
  {
    id: 'st-3',
    step: 3,
    titleDe: 'Sehtest & Hörtest',
    titleTr: 'Görme & İşitme Testleri',
    summaryTr: 'Okul öncesi duyu keskinliği oyunlu testlerle kontrol edilir.',
    tasksTr: [
      'Tek gözü kapatarak şekil veya E-yönü okuma (Sehtest) ve 3 boyutlu görme',
      'Kulaklıkla ses tonlarına el kaldırma (Hörtest / Audiometrie)',
      'Alçak sesle söylenen kelimeleri tekrarlama (Flüstertest)',
    ],
  },
  {
    id: 'st-4',
    step: 4,
    titleDe: 'Grob- & Feinmotorik',
    titleTr: 'Kaba & İnce Motorik Görevleri',
    summaryTr: 'Denge, koordinasyon, kalem tutuşu ve makas kullanımı gözlemlenir.',
    tasksTr: [
      'Tek ayak üzerinde durma (~10 sn) ve sağ/sol tek ayakla zıplama',
      'Çizgi üzerinde geri geri yürüme, top atıp tutma, merdiveni değişmeli adımla çıkma',
      'Üç parmak kalem tutuşu (Dreipunktgriff) ile daire, kare, üçgen, insan çizme & çizgi boyunca makasla kesme',
    ],
  },
  {
    id: 'st-5',
    step: 5,
    titleDe: 'Sprache & Kognition',
    titleTr: 'Dil Gelişimi & Bilişsel Beceriler',
    summaryTr: 'Kelime hazinesi, cümle kurma, hikâye anlatma, renk ve sayı algısı değerlendirilir.',
    tasksTr: [
      'Resimli kitaptan olayları mantıksal sırayla anlatma ve tam cümle kurma',
      'Nesne açıklama ("Buzdolabı nedir?"), zıt anlamlılar ve temel renkleri sayma',
      '10’a kadar sayma, küçük miktarları bir bakışta tanıma, kendi adı, yaşı ve doğum günü',
    ],
  },
  {
    id: 'st-6',
    step: 6,
    titleDe: 'Elterngespräch & Impfstatus',
    titleTr: 'Ebeveyn Görüşmesi & Aşılar',
    summaryTr: 'Günlük yaşam, kreş uyumu ve yaklaşan okul süreci ebeveynle değerlendirilir.',
    tasksTr: [
      'Anaokulunda sosyal davranış (paylaşma, sıra bekleme, oyun kuralları)',
      'Kendi kendine giyinme (düğme, fermuar), tuvalet alışkanlığı, uyku ve ekran süresi',
      'Aşı karnesi kontrolü (Masern & rapel) ve gerekirse Logopädie / Ergotherapie / Göz doktoru yönlendirmesi',
    ],
  },
];

export const U9_PARENT_TIPS: string[] = [
  'Çocuğunuz muayenehanede utangaç (schüchtern) davranıp konuşmak istemezse endişelenmeyin; doktor günlük hayattaki durumunu sizin gözlemlerinize göre değerlendirir.',
  'Çok dilli (iki dilli) büyüyen çocuklarda doktor Türkçe ve Almanca toplam iletişim becerisini dikkate alır; çocuğun ev dilini de doğal şekilde belirtin.',
  'Muayeneden önce evde kısa bir "doktorculuk" (Rollenspiel) oynamak veya boya kalemiyle daire-kare-üçgen çizmek çocuğun kendini çok rahat hissetmesini sağlar.',
  'Uyku, beslenme, dikkat süresi veya konuşmayla ilgili kendi sorularınızı randevudan bir gün önce not alın ki görüşmede unutmayın.',
];

export const U9_QUESTIONS: U9Question[] = [
  // child_intro
  {
    id: 'q-c1',
    category: 'child_intro',
    target: 'Kind',
    de: 'Hallo! Wie heißt du denn mit vollständigem Namen?',
    tr: 'Merhaba! Adın ve soyadınla tam adın nedir?',
    sampleAnswerDe: 'Ich heiße Emir Kaya.',
    sampleAnswerTr: 'Benim adım Emir Kaya.',
    tipTr: 'Doktor çocuğun iletişim kurmaya açıklığını, kendini tanıtıp tanıtamadığını ve telaffuzunu gözlemler.',
  },
  {
    id: 'q-c2',
    category: 'child_intro',
    target: 'Kind',
    de: 'Wie alt bist du und wann hast du Geburtstag?',
    tr: 'Kaç yaşındasın ve doğum günün ne zaman?',
    sampleAnswerDe: 'Ich bin fünf Jahre alt. Mein Geburtstag ist im Mai.',
    sampleAnswerTr: 'Beş yaşındayım. Doğum günüm mayıs ayında.',
    tipTr: '5 yaşındaki çocuğun yaşını parmakla ve sözlü söylemesi; mümkünse doğum ayı/gününü veya ev adresini bilmesi beklenir.',
  },
  {
    id: 'q-c3',
    category: 'child_intro',
    target: 'Kind',
    de: 'Gehst du in den Kindergarten? Wer sind deine Freunde dort?',
    tr: 'Anaokuluna gidiyor musun? Oradaki arkadaşların kimler?',
    sampleAnswerDe: 'Ja, ich gehe in die Sonnengruppe. Meine Freunde heißen Leo und Mia.',
    sampleAnswerTr: 'Evet, Güneş grubuna gidiyorum. Arkadaşlarım Leo ve Mia.',
    tipTr: 'Sosyal çevresini anlatabilmesi ve kısa sohbeti sürdürebilmesi değerlendirilir.',
  },
  {
    id: 'q-c4',
    category: 'child_intro',
    target: 'Kind',
    de: 'Erzähl mal, was hast du gestern Schönes erlebt?',
    tr: 'Anlat bakalım, dün güzel neler yaşadın?',
    sampleAnswerDe: 'Gestern waren wir auf dem Spielplatz und ich bin ganz hoch geschaukelt.',
    sampleAnswerTr: 'Dün oyun parkına gittik ve çok yükseğe salıncakta sallandım.',
    tipTr: 'Geçmiş zaman kullanımı, tam cümle yapısı (Satzbau) ve olay akışını anlatma becerisi ölçülür.',
  },
  {
    id: 'q-c5',
    category: 'child_intro',
    target: 'Kind',
    de: 'Kannst du dir deine Jacke und deine Schuhe schon allein anziehen?',
    tr: 'Ceketini ve ayakkabılarını şimdiden tek başına giyebiliyor musun?',
    sampleAnswerDe: 'Ja, den Reißverschluss und die Knöpfe schaffe ich schon ganz allein!',
    sampleAnswerTr: 'Evet, fermuarı ve düğmeleri şimdiden tek başıma yapabiliyorum!',
    tipTr: 'Günlük öz bakım ve bağımsızlık (Selbstständigkeit) düzeyi kontrol edilir.',
  },
  // motorik
  {
    id: 'q-m1',
    category: 'motorik',
    target: 'Kind',
    de: 'Kannst du wie ein Flamingo auf einem Bein stehen und dreimal hüpfen?',
    tr: 'Bir flamingo gibi tek ayak üzerinde durup üç kez zıplayabilir misin?',
    sampleAnswerDe: 'Ja, schau mal – rechts und links klappt es richtig gut!',
    sampleAnswerTr: 'Evet, bak – sağda da solda da çok iyi oluyor!',
    tipTr: 'Her iki bacakta ayrı ayrı yaklaşık 10 sn denge (Einbeinstand) ve ritmik zıplama (Grobmotorik) test edilir.',
  },
  {
    id: 'q-m2',
    category: 'motorik',
    target: 'Kind',
    de: 'Versuch bitte, auf dieser Linie langsam rückwärts zu gehen!',
    tr: 'Lütfen bu çizgi üzerinde yavaşça geri geri yürümeyi dene!',
    sampleAnswerDe: 'Ich strecke meine Arme aus, damit ich das Gleichgewicht halte.',
    sampleAnswerTr: 'Dengemi korumak için kollarımı yana açıyorum.',
    tipTr: 'Geri geri yürürken denge ve uzamsal vücut koordinasyonu gözlemlenir.',
  },
  {
    id: 'q-m3',
    category: 'motorik',
    target: 'Kind',
    de: 'Achtung, ich werfe dir jetzt den Ball zu – kannst du ihn fangen?',
    tr: 'Dikkat, şimdi sana topu atıyorum – onu yakalayabilir misin?',
    sampleAnswerDe: 'Ja, ich habe ihn mit beiden Händen gefangen!',
    sampleAnswerTr: 'Evet, onu iki elimle yakaladım!',
    tipTr: 'Yaklaşık 2 metreden atılan topu yakalama ve geri atma ile el-göz koordinasyonu (Hand-Auge-Koordination) test edilir.',
  },
  {
    id: 'q-m4',
    category: 'motorik',
    target: 'Kind',
    de: 'Nimm dir einen Buntstift und mal diesen Kreis, das Quadrat und das Dreieck nach!',
    tr: 'Bir boya kalemi al ve bu daireyi, kareyi ve üçgeni bakarak çiz!',
    sampleAnswerDe: 'Ich halte den Stift ganz ordentlich und zeichne erst den Kreis.',
    sampleAnswerTr: 'Kalemi düzgün tutuyorum ve önce daireyi çiziyorum.',
    tipTr: 'Üç parmak kalem tutuşu (Dreipunktgriff), köşelerin birleşimi ve şekil algısı kontrol edilir.',
  },
  {
    id: 'q-m5',
    category: 'motorik',
    target: 'Kind',
    de: 'Kannst du mit der Kinderschere genau entlang der Linie schneiden?',
    tr: 'Çocuk makasıyla tam çizgi boyunca kesebilir misin?',
    sampleAnswerDe: 'Ja, mein Daumen zeigt nach oben und ich schneide vorsichtig.',
    sampleAnswerTr: 'Evet, başparmağım yukarı bakıyor ve dikkatlice kesiyorum.',
    tipTr: 'Makas tutuşu ve çizgiyi takip eden ince el becerisi (Feinmotorik) ölçülür.',
  },
  {
    id: 'q-m6',
    category: 'motorik',
    target: 'Kind',
    de: 'Bau mir bitte diesen kleinen Turm aus Bauklötzen genau so nach!',
    tr: 'Lütfen bana yapı bloklarından bu küçük kuleyi aynen bakarak kur!',
    sampleAnswerDe: 'Unten kommen zwei blaue Steine und oben ein roter.',
    sampleAnswerTr: 'Alta iki mavi taş, üste de bir kırmızı taş geliyor.',
    tipTr: 'Görsel-uzamsal algı, sabır ve parmak hassasiyeti gözlemlenir.',
  },
  // language_logic
  {
    id: 'q-l1',
    category: 'language_logic',
    target: 'Kind',
    de: 'Schau dir die Bilder an: Was passiert hier zuerst und was zum Schluss?',
    tr: 'Resimlere bak: Burada önce ne oluyor ve en sonunda ne oluyor?',
    sampleAnswerDe: 'Zuerst kauft der Junge Äpfel, und am Ende backt er mit Oma einen Kuchen.',
    sampleAnswerTr: 'Önce çocuk elma alıyor, sonunda da anneannesiyle pasta pişiriyor.',
    tipTr: 'Olayları zaman sırasına (Reihenfolge) koyabilme ve bağlaçlarla anlatabilme ölçülür.',
  },
  {
    id: 'q-l2',
    category: 'language_logic',
    target: 'Kind',
    de: 'Was ist eigentlich ein Kühlschrank – und wozu braucht man einen Kamm?',
    tr: 'Buzdolabı aslında nedir – ve tarak ne işe yarar?',
    sampleAnswerDe: 'Im Kühlschrank bleibt das Essen kalt. Mit dem Kamm kämmt man die Haare.',
    sampleAnswerTr: 'Buzdolabında yiyecekler soğuk kalır. Tarakla saçlar taranır.',
    tipTr: 'Soyutlama ve nesnelerin işlevini kendi kelimeleriyle açıklayabilme becerisi kontrol edilir.',
  },
  {
    id: 'q-l3',
    category: 'language_logic',
    target: 'Kind',
    de: 'Ein Elefant ist groß, eine Maus ist ...? Und der Tag ist hell, die Nacht ist ...?',
    tr: 'Bir fil büyüktür, bir fare ...? Ve gündüz aydınlıktır, gece ...?',
    sampleAnswerDe: 'Die Maus ist klein! Und die Nacht ist dunkel.',
    sampleAnswerTr: 'Fare küçüktür! Ve gece karanlıktır.',
    tipTr: 'Zıt kavramları (Gegenteile) hızlı ve mantıklı tamamlama becerisine bakılır.',
  },
  {
    id: 'q-l4',
    category: 'language_logic',
    target: 'Kind',
    de: 'Welche Farben haben diese Stifte – und wie viele Klötze liegen hier?',
    tr: 'Bu kalemler hangi renklerde – ve burada kaç tane blok var?',
    sampleAnswerDe: 'Rot, Blau, Gelb und Grün! Und hier liegen eins, zwei, drei, vier, fünf Klötze.',
    sampleAnswerTr: 'Kırmızı, mavi, sarı ve yeşil! Ve burada bir, iki, üç, dört, beş blok var.',
    tipTr: 'Temel renkleri (Grundfarben) karıştırmadan bilme ve 10’a kadar sayma / miktar kavrama ölçülür.',
  },
  {
    id: 'q-l5',
    category: 'language_logic',
    target: 'Kind',
    de: 'Hör ganz genau zu und sprich meine leisen Flüsterwörter nach: „Schmetterling“, „Eisenbahn“!',
    tr: 'Çok dikkatli dinle ve alçak sesli fısıltı kelimelerimi tekrar et: "Kelebek", "Tren"!',
    sampleAnswerDe: 'Schmetterling! Eisenbahn!',
    sampleAnswerTr: 'Kelebek! Tren!',
    tipTr: 'Hem fısıltı işitme testi (Flüstertest) hem de çok heceli kelimelerin telaffuzu (Aussprache) kontrol edilir.',
  },
  // parent
  {
    id: 'q-p1',
    category: 'parent',
    target: 'Eltern',
    de: 'Wie kommt Ihr Kind im Kindergarten mit anderen Kindern zurecht? Kann es teilen und Spielregeln einhalten?',
    tr: 'Çocuğunuz anaokulunda diğer çocuklarla nasıl anlaşıyor? Paylaşabiliyor ve oyun kurallarına uyabiliyor mu?',
    sampleAnswerDe: 'Es spielt sehr gern im Rollenspiel mit Freunden, teilt seine Sachen und wartet meist geduldig.',
    sampleAnswerTr: 'Arkadaşlarıyla rol oyunları oynamayı çok seviyor, eşyalarını paylaşıyor ve çoğunlukla sabırla sırasını bekliyor.',
    tipTr: 'Okul olgunluğu için sosyal uyum, sıra bekleme (abwarten) ve dürtü kontrolü sorgulanır.',
  },
  {
    id: 'q-p2',
    category: 'parent',
    target: 'Eltern',
    de: 'Klappt der Gang zur Toilette tagsüber und nachts zuverlässig?',
    tr: 'Tuvalete gitme alışkanlığı gündüz ve gece güvenilir şekilde oturmuş durumda mı?',
    sampleAnswerDe: 'Ja, tagsüber und nachts klappt es schon seit längerer Zeit völlig problemlos.',
    sampleAnswerTr: 'Evet, gündüz ve gece uzun süredir tamamen sorunsuz şekilde hallediyor.',
    tipTr: '5 yaşta gündüz-gece tuvalet kontrolü ve olası tıbbi nedenler kontrol edilir.',
  },
  {
    id: 'q-p3',
    category: 'parent',
    target: 'Eltern',
    de: 'Wie sieht der tägliche Medienkonsum aus – und wie viel bewegt sich Ihr Kind an der frischen Luft?',
    tr: 'Günlük ekran/medya tüketimi nasıl – ve çocuğunuz açık havada ne kadar hareket ediyor?',
    sampleAnswerDe: 'Wir erlauben höchstens zwanzig bis dreißig Minuten am Tag und gehen jeden Nachmittag raus.',
    sampleAnswerTr: 'Günde en fazla yirmi-otuz dakikaya izin veriyoruz ve her öğleden sonra dışarı çıkıyoruz.',
    tipTr: 'Doktor ekran süresini sınırlamayı (<=30 dk/gün) ve günlük açık hava hareketini önerir.',
  },
  {
    id: 'q-p4',
    category: 'parent',
    target: 'Eltern',
    de: 'Wie schläft Ihr Kind nachts, und gibt es Besonderheiten bei der Ernährung oder Allergien?',
    tr: 'Çocuğunuz geceleri nasıl uyuyor ve beslenme ya da alerji konusunda özel bir durum var mı?',
    sampleAnswerDe: 'Es schläft ungefähr zehn bis elf Stunden durch, isst viel Obst und hat keine Allergien.',
    sampleAnswerTr: 'Yaklaşık on-on bir saat kesintisiz uyuyor, bol meyve yiyor ve alerjisi yok.',
    tipTr: 'Uyku düzeni (10–11 saat), diş sağlığı, beslenme ve alerji öyküsü gözden geçirilir.',
  },
  {
    id: 'q-p5',
    category: 'parent',
    target: 'Eltern',
    de: 'Haben Sie den Impfpass dabei? Wir prüfen kurz die Masern- und die Auffrischimpfung.',
    tr: 'Aşı karneniz yanınızda mı? Kızamık ve hatırlatma aşısını kısaca kontrol edeceğiz.',
    sampleAnswerDe: 'Ja, hier sind das gelbe Untersuchungsheft und der Impfpass.',
    sampleAnswerTr: 'Evet, işte sarı muayene defteri ve aşı karnesi.',
    tipTr: 'Okul kaydı için 2. Kızamık aşısı ve 5–6 yaş rapel aşıları (Tdap) kontrol edilir.',
  },
  {
    id: 'q-p6',
    category: 'parent',
    target: 'Eltern',
    de: 'Haben Sie selbst noch Sorgen oder Fragen zur Konzentration, Sprache oder Einschulung?',
    tr: 'Sizin konsantrasyon, konuşma veya okula başlama hakkında sormak istediğiniz ya da endişe ettiğiniz bir konu var mı?',
    sampleAnswerDe: 'Wir sprechen zu Hause Türkisch und in der Kita Deutsch – ist sein Wortschatz altersgerecht?',
    sampleAnswerTr: 'Evde Türkçe, kreşte Almanca konuşuyoruz – kelime hazinesi yaşına uygun mu?',
    tipTr: 'Çok dilli aileler için çekinmeden soru sorma ve gerekirse ücretsiz Sprachförderung / Logopädie desteği alma fırsatıdır.',
  },
];

export const U9_DIALOGUES: U9Dialogue[] = [
  {
    id: 'u9-d1',
    title: 'Begrüßung, Größe & Kennenlernen',
    titleTr: 'Karşılama, Ölçümler & Tanışma',
    category: 'Başlangıç',
    level: 'A2',
    summaryTr: 'Muayenehaneye giriş, sarı defter ve aşı karnesi teslimi, tartılma ve doktorun çocukla sıcak tanışma sohbeti.',
    lines: [
      { speaker: 'Arzt', de: 'Guten Tag! Schön, dass ihr da seid. Habt ihr das gelbe Untersuchungsheft und den Impfpass mitgebracht?', tr: 'İyi günler! Geldiğinize sevindim. Sarı muayene defterini ve aşı karnesini yanınızda getirdiniz mi?' },
      { speaker: 'Eltern', de: 'Guten Tag, Frau Doktor. Ja, hier sind das U-Heft, der Impfpass und die Gesundheitskarte.', tr: 'İyi günler Doktor Hanım. Evet, işte U-Heft, aşı karnesi ve sağlık kartı.' },
      { speaker: 'Arzt', de: 'Prima! Und du bist heute die Hauptperson. Wie heißt du denn mit vollständigem Namen und wie alt bist du?', tr: 'Harika! Bugünün başrolü de sensin. Tam adın nedir ve kaç yaşındasın bakalım?' },
      { speaker: 'Kind', de: 'Ich heiße Zeynep Yılmaz und bin schon fünf Jahre alt!', tr: 'Adım Zeynep Yılmaz ve şimdiden beş yaşındayım!' },
      { speaker: 'Arzt', de: 'Toll, fast ein großes Vorschulkind! Zieh bitte kurz deine Schuhe aus und steig auf die Waage. Danach messen wir deine Körpergröße.', tr: 'Süper, neredeyse büyük bir okul öncesi çocuğu! Lütfen kısaca ayakkabılarını çıkar ve tartıya çık. Sonra da boyunu ölçeceğiz.' },
      { speaker: 'Kind', de: 'Schau Mama, ich bin ganz schön gewachsen!', tr: 'Bak anne, bayağı büyümüşüm!' },
      { speaker: 'Arzt', de: 'Stimmt genau: 112 Zentimeter und 19 Kilogramm – das entwickelt sich ganz gleichmäßig.', tr: 'Kesinlikle doğru: 112 santimetre ve 19 kilogram – gayet dengeli gelişiyor.' },
    ],
    vocab: [
      { german: 'Untersuchungsheft', article: 'das', type: 'noun', tr: 'Sarı muayene defteri', note: 'Kısaca U-Heft veya Gelbes Heft denir.' },
      { german: 'wiegen', article: null, type: 'verb', tr: 'Tartmak', note: 'wiegt – wog – hat gewogen.' },
      { german: 'Körpergröße', article: 'die', type: 'noun', tr: 'Boy uzunluğu', note: 'Ölçüm için "messen" fiiliyle kullanılır.' },
      { german: 'Vorschulkind', article: 'das', type: 'noun', tr: 'Okul öncesi çocuğu', note: 'Çocuğu motive etmek için kullanılır.' },
    ],
    quizzes: [
      {
        id: 'u9-d1-q1',
        kind: 'prep',
        question: 'Anne/baba muayeneye başlarken hangi üç belgeyi doktora uzatıyor?',
        options: [
          'Pasaport, kira sözleşmesi ve okul karnesi',
          'U-Heft (sarı defter), Impfpass (aşı karnesi) ve Gesundheitskarte',
          'Sadece kimlik ve sürücü belgesi',
          'Reçete ve fatura',
        ],
        correctIndex: 1,
        explanationTr: 'Almanya’da U9’da Gelbes Untersuchungsheft, Impfpass ve elektronische Gesundheitskarte mutlaka istenir.',
      },
      {
        id: 'u9-d1-q2',
        kind: 'comprehension',
        question: 'Tartıya çıkmadan önce doktor çocuktan ne yapmasını istiyor?',
        options: [
          'Ceketini iliklemesini',
          'Ayakkabılarını çıkarmasını',
          'Tek ayakla zıplamasını',
          'Gözlerini kapatmasını',
        ],
        correctIndex: 1,
        explanationTr: 'Doğru kilo ve boy ölçümü için "Zieh bitte kurz deine Schuhe aus" (ayakkabılarını çıkar) denir.',
      },
    ],
  },
  {
    id: 'u9-d2',
    title: 'Körperliche Untersuchung, Seh- & Hörtest',
    titleTr: 'Fiziksel Muayene, Görme & İşitme Testi',
    category: 'Muayene & Duyular',
    level: 'B1',
    summaryTr: 'Kalp-akciğer dinleme, karın muayenesi, refleks kontrolü ve oyunlu görme + kulaklık işitme testleri.',
    lines: [
      { speaker: 'Arzt', de: 'Jetzt höre ich mit dem Stethoskop kurz dein Herz und deine Lunge ab. Bitte einmal tief einatmen und langsam wieder aus!', tr: 'Şimdi stetoskopla kısaca kalbini ve akciğerini dinleyeceğim. Lütfen bir kez derin nefes al ve yavaşça tekrar ver!' },
      { speaker: 'Kind', de: 'Das Stethoskop kitzelt ein bisschen! Ist mein Herz stark?', tr: 'Stetoskop biraz gıdıklıyor! Kalbim güçlü mü?' },
      { speaker: 'Arzt', de: 'Ja, bärenstark! Jetzt leg dich kurz hin, ich taste deinen Bauch ab und schaue nach deinen Reflexen am Knie.', tr: 'Evet, ayı gibi güçlü! Şimdi kısaca uzan, karnını elle muayene edeyim ve dizindeki reflekslere bakayım.' },
      { speaker: 'Arzt', de: 'Alles unauffällig. Nun spielen wir das Sehspiel: Halt dir das linke Auge locker zu und zeig mir, in welche Richtung das große E zeigt.', tr: 'Her şey normal. Şimdi görme oyununu oynuyoruz: Sol gözünü hafifçe kapat ve büyük E harfinin hangi yöne baktığını bana göster.' },
      { speaker: 'Kind', de: 'Das zeigt nach rechts, und das kleine zeigt nach oben!', tr: 'Bu sağa bakıyor, küçük olan da yukarı bakıyor!' },
      { speaker: 'Arzt', de: 'Super! Zum Schluss setzt du kurz den Kopfhörer auf und hebst die Hand, sobald du einen leisen Piepton hörst.', tr: 'Süper! Son olarak kısaca kulaklığı tak ve hafif bir bip sesi duyar duymaz elini kaldır.' },
    ],
    vocab: [
      { german: 'abhören', article: null, type: 'verb', tr: 'Stetoskopla dinlemek', note: 'Ayrılabilir fiil: hört ab / hat abgehört.' },
      { german: 'unauffällig', article: null, type: 'adjective', tr: 'Normal, sorunsuz', note: 'Tıbbi bulgularda "her şey yolunda" demektir.' },
      { german: 'zuhalten', article: null, type: 'verb', tr: 'Eliyle kapatmak (göz)', note: 'Görme testinde bastırmadan kapatmak.' },
      { german: 'Kopfhörer', article: 'der', type: 'noun', tr: 'Kulaklık', note: 'İşitme testinde (Hörtest) kullanılır.' },
    ],
    quizzes: [
      {
        id: 'u9-d2-q1',
        kind: 'comprehension',
        question: 'Doktor muayene sonucunu özetlerken "Alles unauffällig" diyerek ne demek istiyor?',
        options: [
          'Daha fazla test yapılması gerektiğini',
          'Her şeyin normal ve sorunsuz olduğunu',
          'Çocuğun gözlük takması gerektiğini',
          'Muayenenin iptal edildiğini',
        ],
        correctIndex: 1,
        explanationTr: 'Tıbbi Almancada "unauffällig" patolojik bir sorun görülmediği, her şeyin normal olduğu anlamına gelir.',
      },
      {
        id: 'u9-d2-q2',
        kind: 'prep',
        question: 'İşitme testinde çocuktan ses duyduğunda ne yapması isteniyor?',
        options: [
          'Tek ayak üstünde zıplaması',
          'Elini kaldırması',
          'Gözlerini kapatması',
          'Makasla kesmesi',
        ],
        correctIndex: 1,
        explanationTr: 'Doktor "hebst die Hand, sobald du einen leisen Piepton hörst" diyerek el kaldırmasını istiyor.',
      },
    ],
  },
  {
    id: 'u9-d3',
    title: 'Motorik-Spiele: Hüpfen, Malen & Schneiden',
    titleTr: 'Motorik Oyunları: Zıplama, Çizme & Kesme',
    category: 'Motorik',
    level: 'A2',
    summaryTr: 'Kaba motorik (tek ayak duruş, geri yürüme, top yakalama) ve ince motorik (şekil çizme, üç parmak kalem tutuşu, makas) görevleri.',
    lines: [
      { speaker: 'Arzt', de: 'Jetzt machen wir ein bisschen Sport! Kannst du zuerst auf einem Bein hüpfen – dreimal rechts und dreimal links?', tr: 'Şimdi biraz spor yapıyoruz! Önce tek ayak üzerinde zıplayabilir misin – üç kez sağda ve üç kez solda?' },
      { speaker: 'Kind', de: 'Eins, zwei, drei – geschafft! Jetzt das andere Bein!', tr: 'Bir, iki, üç – başardım! Şimdi diğer bacak!' },
      { speaker: 'Arzt', de: 'Klasse! Und kannst du jetzt auf dieser Linie ganz langsam rückwärts gehen und danach den Ball fangen?', tr: 'Harika! Peki şimdi bu çizgi üzerinde çok yavaşça geri geri yürüyüp ardından topu yakalayabilir misin?' },
      { speaker: 'Kind', de: 'Ja, ich schaue nach hinten und fange mit beiden Händen.', tr: 'Evet, arkaya bakıp iki elimle yakalıyorum.' },
      { speaker: 'Arzt', de: 'Super Grobmotorik! Setz dich jetzt an den kleinen Tisch. Mal mir diesen Kreis, das Quadrat und das Dreieck ab – und schneid bitte mit der Kinderschere entlang der Linie.', tr: 'Süper kaba motorik! Şimdi küçük masaya otur. Bana bu daireyi, kareyi ve üçgeni bakarak çiz – ve lütfen çocuk makasıyla çizgi boyunca kes.' },
      { speaker: 'Eltern', de: 'Er hält den Stift zu Hause schon immer so im Dreipunktgriff.', tr: 'Evde kalemi zaten hep böyle üç parmak tutuşuyla tutuyor.' },
    ],
    vocab: [
      { german: 'auf einem Bein hüpfen', article: null, type: 'phrase', tr: 'Tek ayak üzerinde zıplamak', note: 'Grobmotorik temel testi.' },
      { german: 'rückwärts gehen', article: null, type: 'phrase', tr: 'Geri geri yürümek', note: 'Çizgi üzerinde denge kontrolü.' },
      { german: 'Dreipunktgriff', article: 'der', type: 'noun', tr: 'Üç parmak kalem tutuşu', note: 'Okul yazma hazırlığı için önemli.' },
      { german: 'Kinderschere', article: 'die', type: 'noun', tr: 'Çocuk makası', note: 'Çizgi boyunca kesme görevinde kullanılır.' },
    ],
    quizzes: [
      {
        id: 'u9-d3-q1',
        kind: 'prep',
        question: 'U9’da ince motorik (Feinmotorik) için çocuktan hangi geometrik şekilleri bakarak çizmesi istenir?',
        options: [
          'Yıldız ve altıgen',
          'Daire (Kreis), kare (Quadrat) ve üçgen (Dreieck)',
          'Karmaşık haritalar',
          'Yalnızca sayılar',
        ],
        correctIndex: 1,
        explanationTr: '5 yaş U9 muayenesinde daire, kare ve üçgen (ve çoğu zaman bir insan/ev figürü) çizdirilir.',
      },
      {
        id: 'u9-d3-q2',
        kind: 'comprehension',
        question: '"Dreipunktgriff" neyi ifade eder?',
        options: [
          'Üç adımda zıplamayı',
          'Kalemi başparmak, işaret ve orta parmakla doğru tutmayı',
          'Üçgen kesmeyi',
          'Üç tekerlekli bisikleti',
        ],
        correctIndex: 1,
        explanationTr: 'Kalemi avuç içi yerine üç parmakla tutmak okulda yorulmadan yazabilmek için incelenir.',
      },
    ],
  },
  {
    id: 'u9-d4',
    title: 'Sprachtest, Farben, Zahlen & Erzählen',
    titleTr: 'Dil Testi, Renkler, Sayılar & Hikâye Anlatma',
    category: 'Dil & Mantık',
    level: 'B1',
    summaryTr: 'Resimli kitaptan hikâye anlatma, nesneleri açıklama, zıt kavramlar, renkler ve sayma alıştırmaları.',
    lines: [
      { speaker: 'Arzt', de: 'Schau mal in dieses Bilderbuch: Was passiert auf den drei Bildern in der richtigen Reihenfolge?', tr: 'Şu resimli kitaba bak bakalım: Doğru sırayla bu üç resimde neler oluyor?' },
      { speaker: 'Kind', de: 'Zuerst gießt das Mädchen die Blume, dann scheint die Sonne, und zum Schluss blüht sie groß.', tr: 'Önce kız çiçeği suluyor, sonra güneş açıyor ve en sonunda çiçek kocaman açıyor.' },
      { speaker: 'Arzt', de: 'Sehr schöne ganze Sätze! Welche Farben haben deine Buntstifte und wie viele Bauklötze liegen hier?', tr: 'Çok güzel tam cümleler! Boya kalemlerin hangi renklerde ve burada kaç yapı bloğu var?' },
      { speaker: 'Kind', de: 'Rot, Gelb, Blau und Grün – und es sind genau sieben Bauklötze!', tr: 'Kırmızı, sarı, mavi ve yeşil – ve tam yedi tane yapı bloğu var!' },
      { speaker: 'Arzt', de: 'Jetzt noch ein kleines Rätsel: Was macht man mit einem Kamm – und was ist das Gegenteil von „groß“?', tr: 'Şimdi küçük bir bilmece daha: Tarakla ne yapılır – ve "büyük" kelimesinin zıttı nedir?' },
      { speaker: 'Kind', de: 'Mit einem Kamm kämmt man Haare, und das Gegenteil von groß ist klein!', tr: 'Tarakla saç taranır ve büyüğün zıttı küçüktür!' },
    ],
    vocab: [
      { german: 'Bilderbuch', article: 'das', type: 'noun', tr: 'Resimli kitap', note: 'Çoğulu: die Bilderbücher.' },
      { german: 'Reihenfolge', article: 'die', type: 'noun', tr: 'Sıralama', note: 'Olayları mantıksal sırayla anlatma.' },
      { german: 'Grundfarbe', article: 'die', type: 'noun', tr: 'Ana / temel renk', note: 'Rot, Blau, Gelb, Grün vb.' },
      { german: 'Gegenteil', article: 'das', type: 'noun', tr: 'Zıt, karşıt', note: 'Zıt kavramlar mantık testi için kullanılır.' },
    ],
    quizzes: [
      {
        id: 'u9-d4-q1',
        kind: 'comprehension',
        question: 'Doktor çocuğun resim anlatımında neyi özellikle övüyor?',
        options: [
          'Çok hızlı konuşmasını',
          'Güzel ve tam cümleler (ganze Sätze) kurmasını',
          'Yalnızca tek kelimeyle cevap vermesini',
          'Fısıldayarak konuşmasını',
        ],
        correctIndex: 1,
        explanationTr: '5 yaşında çocuğun "Zuerst..., dann..., zum Schluss..." gibi yapılarla tam cümle kurması beklenir.',
      },
      {
        id: 'u9-d4-q2',
        kind: 'prep',
        question: '"Was macht man mit einem Kamm?" sorusuyla doktor neyi kontrol etmektedir?',
        options: [
          'Çocuğun kavram bilgisini ve kelime açıklayabilme becerisini',
          'Saç rengini',
          'İşitme eşik seviyesini',
          'Denge becerisini',
        ],
        correctIndex: 0,
        explanationTr: 'Günlük nesnelerin ne işe yaradığını kendi cümleleriyle tarif edebilmek dil gelişiminin önemli bir parçasıdır.',
      },
    ],
  },
  {
    id: 'u9-d5',
    title: 'Elterngespräch, Alltag & Impfpass',
    titleTr: 'Ebeveyn Görüşmesi, Günlük Yaşam & Aşı Kontrolü',
    category: 'Ebeveyn Görüşmesi',
    level: 'B1',
    summaryTr: 'Günlük öz bakım, kreş uyumu, ekran süresi, aşı karnesi kontrolü ve doktorun okul öncesi geri bildirimi.',
    lines: [
      { speaker: 'Arzt', de: 'So, dein Kind hat toll mitgearbeitet! Jetzt noch kurz zu Ihnen: Wie klappt es im Kindergarten und mit der Selbstständigkeit?', tr: 'Evet, çocuğunuz harika iş birliği yaptı! Şimdi kısaca sizinle konuşalım: Anaokulunda ve kendi işini görmede durum nasıl?' },
      { speaker: 'Eltern', de: 'Im Kindergarten spielt er gern mit anderen Kindern, hält sich an Spielregeln und zieht sich morgens allein an.', tr: 'Anaokulunda diğer çocuklarla severek oynuyor, oyun kurallarına uyuyor ve sabahları kendi giyiniyor.' },
      { speaker: 'Arzt', de: 'Wunderbar. Wie sieht es mit dem Gang zur Toilette, dem Schlaf und dem Medienkonsum aus?', tr: 'Harika. Tuvalete gitme, uyku ve ekran süresi nasıl gidiyor?' },
      { speaker: 'Eltern', de: 'Nachts ist er längst trocken, schläft zehn Stunden und schaut höchstens zwanzig Minuten Kinderprogramm.', tr: 'Geceleri çoktan kuru kalıyor, on saat uyuyor ve en fazla yirmi dakika çocuk programı izliyor.' },
      { speaker: 'Arzt', de: 'Vorbildlich! Im Impfpass sind beide Masernimpfungen eingetragen; nur die Auffrischimpfung gegen Tetanus planen wir zwischen fünf und sechs Jahren ein.', tr: 'Örnek niteliğinde! Aşı karnesinde iki kızamık aşısı da işlenmiş; sadece tetanoz hatırlatma aşısını 5–6 yaş arasında planlayacağız.' },
      { speaker: 'Eltern', de: 'Vielen Dank! Können wir im Heft sehen, dass alles altersgerecht ist?', tr: 'Çok teşekkürler! Her şeyin yaşına uygun olduğunu defterde görebilir miyiz?' },
      { speaker: 'Arzt', de: 'Ja, ich trage alles ein: Ihr Kind ist kerngesund und völlig altersgerecht entwickelt!', tr: 'Evet, hepsini işliyorum: Çocuğunuz turp gibi sağlıklı ve tamamen yaşına uygun gelişmiş!' },
    ],
    vocab: [
      { german: 'Selbstständigkeit', article: 'die', type: 'noun', tr: 'Kendi işini kendi görebilme', note: 'Giyinme, düğme, tuvalet vb.' },
      { german: 'Medienkonsum', article: 'der', type: 'noun', tr: 'Ekran / medya tüketimi', note: 'Önerilen sınır günde en fazla ~30 dk.' },
      { german: 'Masernimpfung', article: 'die', type: 'noun', tr: 'Kızamık aşısı', note: 'Almanya’da okul girişi için yasal zorunluluktur.' },
      { german: 'altersgerecht', article: null, type: 'adjective', tr: 'Yaşına uygun', note: 'Gelişimin yaş beklentileriyle uyumlu olması.' },
    ],
    quizzes: [
      {
        id: 'u9-d5-q1',
        kind: 'prep',
        question: 'Almanya’da okul girişi (Einschulung) için aşı karnesinde hangisinin kanıtlanması özellikle zorunludur?',
        options: [
          'Grip aşısının',
          'Kızamık aşısının (Masernimpfung)',
          'Sadece vitamin takviyesinin',
          'Hiçbir aşının',
        ],
        correctIndex: 1,
        explanationTr: 'Masernschutzgesetz uyarınca kreş ve ilkokul girişi için iki doz kızamık aşısı belgesi zorunludur.',
      },
      {
        id: 'u9-d5-q2',
        kind: 'comprehension',
        question: 'Doktor muayenenin sonunda sarı deftere sonucu nasıl özetliyor?',
        options: [
          'Çocuğun tamamen yaşına uygun (altersgerecht) ve sağlıklı olduğunu yazıyor',
          'Acil ameliyat öneriyor',
          'Çocuğun okula gidemeyeceğini söylüyor',
          'Sadece göz doktoruna sevk ediyor',
        ],
        correctIndex: 0,
        explanationTr: '"Ihr Kind ist kerngesund und völlig altersgerecht entwickelt" diyerek olumlu gelişimi onaylıyor.',
      },
    ],
  },
];
