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

export const DEBATE_DIALOGUES: DebateDialogue[] = [
  {
    id: 'dia-politics',
    title: 'Günlük / Siyaset: Vergiler, Kira & Hayat Pahalılığı',
    context: 'İş çıkışı bir tanıdıkla güncel ekonomik ve siyasi konuda uzun fikir tartışması',
    level: 'B2',
    tag: 'Siyaset / Günlük',
    summary: 'Genelleme, etiketleme ve söz kesilmeye karşı sakin kalıp kendi fikrini adım adım kabul ettirme.',
    lines: [
      { speaker: 'Bekannte', role: 'other', de: 'Die Politik macht sowieso alles falsch. Die neuen Steuern sind nur für reiche Leute gut.', tr: 'Siyaset zaten her şeyi yanlış yapıyor. Yeni vergiler sadece zenginlere yarıyor.' },
      { speaker: 'Du', role: 'self', de: 'Einerseits verstehe ich deinen Ärger, weil im Alltag vieles teurer geworden ist.', tr: 'Bir yandan kızgınlığını anlıyorum çünkü günlük hayatta birçok şey pahalılaştı.', tactic: 'Önce Yumuşat' },
      { speaker: 'Bekannte', role: 'other', de: 'Na also! Dann bist du ja auch komplett gegen diese ganze Regierung, oder?', tr: 'Hah işte! O zaman sen de tüm bu hükümete tamamen karşısın, değil mi?' },
      { speaker: 'Du', role: 'self', de: 'Moment, so pauschal stimmt das nicht. Ich kritisiere einzelne Entscheidungen, nicht alles zusammen.', tr: 'Bir dakika, bu kadar genel hâliyle doğru değil. Her şeyi toptan değil, tekil kararları eleştiriyorum.', tactic: 'Genellemeyi Kır' },
      { speaker: 'Bekannte', role: 'other', de: 'Ach, das sind doch alles nur Ausreden! Reden bringt doch eh nichts —', tr: 'Ah, bunların hepsi bahane! Konuşmak zaten bir işe yaramıyor —' },
      { speaker: 'Du', role: 'self', de: 'Darf ich bitte kurz ausreden? Danach höre ich dir gerne zu.', tr: 'Lütfen kısaca sözümü bitirebilir miyim? Sonra seni memnuniyetle dinlerim.', tactic: 'Söz Hakkını Koru' },
      { speaker: 'Bekannte', role: 'other', de: 'Gut, sag schon, was du meinst.', tr: 'Tamam, söyle bakalım ne demek istiyorsun.' },
      { speaker: 'Du', role: 'self', de: 'Schauen wir konkret auf die Mieten und Energiepreise. Mit klaren Regeln und mehr Wohnungsbau erreichen wir viel mehr als mit Wut.', tr: 'Somut olarak kiralar ve enerji fiyatlarına bakalım. Net kurallar ve daha fazla konut inşaatıyla öfkeden çok daha fazlasını başarırız.', tactic: 'Somut Örnek Sun' },
      { speaker: 'Bekannte', role: 'other', de: 'Okay, bei den Mieten hast du recht. Da muss wirklich etwas passieren.', tr: 'Tamam, kiralar konusunda haklısın. Orada gerçekten bir şey olmalı.' },
      { speaker: 'Du', role: 'self', de: 'Genau das meine ich. Man kann verschiedene Meinungen haben, solange wir sachlich und respektvoll bleiben.', tr: 'Tam olarak bunu kastediyorum. Nesnel ve saygılı kaldığımız sürece farklı görüşlere sahip olabiliriz.', tactic: 'Uzlaşı ile Kapat' },
    ],
    keyVocab: [
      { german: 'Meinung', article: 'die', type: 'noun', tr: 'görüş' },
      { german: 'Steuer', article: 'die', type: 'noun', tr: 'vergi' },
      { german: 'pauschal', article: null, type: 'adjective', tr: 'toptancı / genelleyici' },
      { german: 'sachlich', article: null, type: 'adjective', tr: 'nesnel' },
      { german: 'ausreden', article: null, type: 'verb', tr: 'sözünü bitirmek' },
    ],
    quiz: [
      {
        question: 'Karşı taraf "O zaman sen de her şeye karşısın!" diye genelleme yaptığında en iyi hamle hangisidir?',
        options: ['“Ja, genau!” deyip konuyu uzatmak', '“Moment, so pauschal stimmt das nicht” diyerek kendi sınırını netleştirmek', 'Konuşmayı bırakıp sert tepki vermek'],
        correctIdx: 1,
        explain: 'Etiketlemeyi ve genellemeyi sakin bir cümleyle reddedip konuyu somutlaştırmak kontrolü sende tutar.',
      },
      {
        question: '“weil im Alltag vieles teurer geworden ist” cümlesinde fiil neden sondadır?',
        options: ['“weil” yan cümle bağlacıdır', 'Sadece geçmiş zamanda öyle olur', 'Vurgu yapmak için rastgele konmuştur'],
        correctIdx: 0,
        explain: 'Almancada weil / dass / obwohl bağlaçları çekimli fiili cümlenin sonuna gönderir.',
      },
      {
        question: 'Tartışma hararetlendiğinde sözünü korumak için en dengeli cümle hangisidir?',
        options: ['“Hör auf zu reden!”', '“Darf ich bitte kurz ausreden? Danach höre ich dir gerne zu.”', '“Egal, vergiss es.”'],
        correctIdx: 1,
        explain: 'Kendi sıranı isterken ardından dinleyeceğini belirtmek Almancada güçlü ve saygın durur.',
      },
    ],
  },
  {
    id: 'dia-doctor',
    title: 'Doktorda Hak Arama: Ağrı, Tetkik & Uzman Sevk',
    context: 'Doktor seni ağrı kesiciyle göndermek istiyor ama sorun haftalardır devam ediyor',
    level: 'B1.2',
    tag: 'Doktor',
    summary: 'Süre ve günlük etkiyi anlatarak ciddiye alınmayı, uzman sevkini ve yazılı bulguyu alma.',
    lines: [
      { speaker: 'Arzt', role: 'other', de: 'Das ist sicher nur Stress. Nehmen Sie ein paar Tage Schmerztabletten und ruhen Sie sich aus.', tr: 'Bu kesin sadece strestir. Birkaç gün ağrı kesici alın ve dinlenin.' },
      { speaker: 'Du', role: 'self', de: 'Vielen Dank für Ihre Einschätzung. Allerdings dauern die Schmerzen schon drei Wochen an und wecken mich nachts auf.', tr: 'Değerlendirmeniz için teşekkürler. Ancak ağrılar üç haftadır sürüyor ve gece beni uyandırıyor.', tactic: 'Somut Süre & Etki' },
      { speaker: 'Arzt', role: 'other', de: 'Das geht meistens von allein wieder weg. Warten wir noch etwas ab.', tr: 'Bu genelde kendiliğinden geçer. Biraz daha bekleyelim.' },
      { speaker: 'Du', role: 'self', de: 'Ehrlich gesagt möchte ich nicht noch länger abwarten, weil es bei der Arbeit immer schwerer wird.', tr: 'Dürüst olmak gerekirse daha fazla beklemek istemiyorum çünkü işte giderek zorlaşıyor.', tactic: 'Gerekçeli Sınır' },
      { speaker: 'Arzt', role: 'other', de: 'Und was erwarten Sie genau von mir?', tr: 'Peki benden tam olarak ne bekliyorsunuz?' },
      { speaker: 'Du', role: 'self', de: 'Bitte nehmen Sie meine Beschwerden ernst. Ich hätte gern eine Überweisung zum Facharzt, um eine klare Ursache auszuschließen.', tr: 'Lütfen şikâyetlerimi ciddiye alın. Net bir nedeni elemek için uzman doktora sevk rica ediyorum.', tactic: 'Konjunktiv II Talep' },
      { speaker: 'Arzt', role: 'other', de: 'Einen Termin beim Facharzt zu bekommen dauert aber meistens lange.', tr: 'Ama uzman doktordan randevu almak genelde uzun sürer.' },
      { speaker: 'Du', role: 'self', de: 'Das ist mir bewusst. Trotzdem möchte ich eine Zweitmeinung einholen. Um den Termin kümmere ich mich selbst.', tr: 'Bunun farkındayım. Yine de ikinci bir görüş almak istiyorum. Randevuyu ben kendim hallederim.', tactic: 'Trotzdem + Kararlılık' },
      { speaker: 'Arzt', role: 'other', de: 'In Ordnung, ich stelle Ihnen die Überweisung aus. Wenn es schlimmer wird, melden Sie sich sofort.', tr: 'Peki, sevkinizi hazırlıyorum. Kötüleşirse hemen haber verin.' },
      { speaker: 'Du', role: 'self', de: 'Herzlichen Dank. Darf ich außerdem eine Kopie meines bisherigen Befundes mitnehmen und kurz mitschreiben, was ich beachten soll?', tr: 'Çok teşekkürler. Ayrıca mevcut tetkik sonucumun bir kopyasını alıp dikkat etmem gerekenleri kısaca not alabilir miyim?', tactic: 'Belge & Not Al' },
    ],
    keyVocab: [
      { german: 'Überweisung', article: 'die', type: 'noun', tr: 'uzman doktor sevki' },
      { german: 'Befund', article: 'der', type: 'noun', tr: 'tetkik sonucu' },
      { german: 'Zweitmeinung', article: 'die', type: 'noun', tr: 'ikinci doktor görüşü' },
      { german: 'ernst nehmen', article: null, type: 'phrase', tr: 'ciddiye almak' },
      { german: 'abwarten', article: null, type: 'verb', tr: 'bekleyip görmek' },
    ],
    quiz: [
      {
        question: 'Doktorun seni geçiştirmemesi için hangi bilgiyi mutlaka söylemelisin?',
        options: ['Sadece “es tut weh” demek', 'Ağrının süresini ve günlük hayata etkisini (uyku/iş)', 'Hiçbir şey sormadan reçeteyi alıp çıkmak'],
        correctIdx: 1,
        explain: 'Somut süre (“seit drei Wochen”) ve işlev kaybı tıbbi değerlendirmeyi ciddileştirir.',
      },
      {
        question: '“Trotzdem möchte ich eine Zweitmeinung einholen” cümlesinde “möchte” neden 2. sıradadır?',
        options: ['“Trotzdem” 1. pozisyonda olduğu için fiil hemen 2. sırada gelir', 'Sadece doktorla konuşurken böyle olur', 'Rastgele sıralamadır'],
        correctIdx: 0,
        explain: 'trotzdem / deshalb / jedoch bağlaç zarflarında devrik sıra (Zarf + Fiil + Özne) zorunludur.',
      },
      {
        question: 'Görüşme sonunda uzman doktor için ne istemek büyük avantaj sağlar?',
        options: ['Sadece sözlü veda', 'Mevcut tetkik sonucunun kopyasını (Kopie vom Befund)', 'Yeni bir ağrı kesici'],
        correctIdx: 1,
        explain: 'Yazılı bulgu kopyası ikinci doktorun aynı testleri baştan yapmasını engeller.',
      },
    ],
  },
  {
    id: 'dia-lawyer',
    title: 'Avukatla İlk Görüşme: Dosya & Savunma Planı',
    context: 'Haksız bir ihtar veya para cezası sonrası avukatla savunma stratejisi kurma',
    level: 'B2',
    tag: 'Avukat',
    summary: 'Olayı kronolojik aktarma, kanıt sunma, süre/masraf/sigorta sorma ve yazılı taslak onaylama.',
    lines: [
      { speaker: 'Anwalt', role: 'advisor', de: 'Guten Tag. Bitte schildern Sie mir den Vorfall kurz in der richtigen Reihenfolge.', tr: 'İyi günler. Lütfen olayı bana doğru sırayla kısaca anlatın.' },
      { speaker: 'Du', role: 'self', de: 'Guten Tag. Ich habe alle Unterlagen, E-Mails und den zeitlichen Verlauf hier geordnet mitgebracht.', tr: 'İyi günler. Tüm belgeleri, e-postaları ve zaman çizelgesini burada düzenli olarak getirdim.', tactic: 'Hazırlıklı Başla' },
      { speaker: 'Anwalt', role: 'advisor', de: 'Sehr gut, das spart uns Zeit. Was wird Ihnen genau vorgeworfen?', tr: 'Çok iyi, bu bize zaman kazandırır. Size tam olarak ne suçlaması yapılıyor?' },
      { speaker: 'Du', role: 'self', de: 'Im Schreiben behauptet man, ich hätte den Termin ohne Absage versäumt. Das stimmt aber nicht — hier ist die E-Mail mit meiner rechtzeitigen Absage.', tr: 'Yazıda randevuyu iptal etmeden kaçırdığım iddia ediliyor. Ama bu doğru değil — zamanında yaptığım iptalin e-postası burada.', tactic: 'Kanıtla Çürüt' },
      { speaker: 'Anwalt', role: 'advisor', de: 'Das ist ein sehr starker Nachweis. Wann haben Sie den Bescheid bekommen?', tr: 'Bu çok güçlü bir belge. Resmî kararı ne zaman aldınız?' },
      { speaker: 'Du', role: 'self', de: 'Am Montag per Post. Den Umschlag mit dem Datum habe ich auch aufgehoben. Die Frist läuft in zwei Wochen ab.', tr: 'Pazartesi posta ile. Tarihli zarfı da sakladım. Süre iki hafta içinde doluyor.', tactic: 'Zarf & Süre Koru' },
      { speaker: 'Anwalt', role: 'advisor', de: 'Perfekt. Dann sollten wir fristgerecht Widerspruch einlegen.', tr: 'Harika. O zaman süresinde itiraz etmeliyiz.' },
      { speaker: 'Du', role: 'self', de: 'Bevor wir starten: Welche Kosten kommen genau auf mich zu, und übernimmt das meine Rechtsschutzversicherung?', tr: 'Başlamadan önce: Tam olarak hangi masraflar çıkar ve hukuk koruma sigortam bunu karşılar mı?', tactic: 'Masraf & Sigorta Sor' },
      { speaker: 'Anwalt', role: 'advisor', de: 'Ich frage heute noch bei Ihrer Versicherung an und bereite den Brief vor.', tr: 'Bugün sigortanıza sorarım ve mektubu hazırlarım.' },
      { speaker: 'Du', role: 'self', de: 'Vielen Dank. Bitte schicken Sie mir den Entwurf vorher kurz per E-Mail, damit ich ihn in Ruhe prüfen kann.', tr: 'Çok teşekkürler. Lütfen taslağı sakince inceleyebilmem için önceden e-posta ile bana kısaca gönderin.', tactic: 'Taslağı Onayla' },
    ],
    keyVocab: [
      { german: 'Anwalt', article: 'der', type: 'noun', tr: 'avukat' },
      { german: 'Nachweis', article: 'der', type: 'noun', tr: 'kanıtlayıcı belge' },
      { german: 'Reihenfolge', article: 'die', type: 'noun', tr: 'sıra / kronoloji' },
      { german: 'Widerspruch', article: 'der', type: 'noun', tr: 'resmî itiraz' },
      { german: 'fristgerecht', article: null, type: 'adjective', tr: 'süresinde' },
    ],
    quiz: [
      {
        question: 'Almanya’da resmî mektubun zarfını neden saklamak gerekir?',
        options: ['Sadece anı için', 'Tebligat tarihini ve 14 günlük itiraz süresini kanıtlamak için', 'Posta pulunu kullanmak için'],
        correctIdx: 1,
        explain: 'İtiraz süresi çoğu zaman yazının tarihinden değil, eline ulaştığı tarihten başlar.',
      },
      {
        question: 'Avukatla masrafı ne zaman konuşmak en doğrusudur?',
        options: ['İş bittikten sonra fatura gelince', 'Adım atmadan önce açıkça sorarak', 'Hiç sormamak'],
        correctIdx: 1,
        explain: 'Ücret ve sigorta kapsamını baştan netleştirmek sürpriz masrafı önler.',
      },
      {
        question: '“Einschreiben” neden kullanılır?',
        options: ['Daha ucuz olduğu için', 'Mektubun teslim edildiğine dair yazılı kanıt verdiği için', 'Daha hızlı e-posta gitmesi için'],
        correctIdx: 1,
        explain: 'Önemli itirazlarda teslim belgesi hukuki güvence sağlar.',
      },
    ],
  },
  {
    id: 'dia-court',
    title: 'Mahkemede Hâkim & Karşı Avukat Önünde İfade',
    context: 'Duruşmada baskılı sorulara karşı kısa, tutarlı ve kanıtlı savunma',
    level: 'B2',
    tag: 'Mahkeme',
    summary: 'Kronolojik ifade, tahmin tuzağından kaçma, avukat hakkı ve tutanağa kayıt aldırma.',
    lines: [
      { speaker: 'Richter', role: 'other', de: 'Bitte nehmen Sie Platz. Wie erklären Sie sich den Vorfall vom 12. Mai?', tr: 'Lütfen oturun. 12 Mayıs’taki olayı nasıl açıklıyorsunuz?' },
      { speaker: 'Du', role: 'self', de: 'Herr Richter, ich möchte den Ablauf ganz ruhig und Schritt für Schritt schildern.', tr: 'Sayın hâkim, süreci çok sakince ve adım adım anlatmak istiyorum.', tactic: 'Saygılı & Kronolojik' },
      { speaker: 'Gegenanwalt', role: 'other', de: 'Die Unterlagen zeigen aber, dass erst am 15. Mai eine Antwort kam. Sie haben also zu spät reagiert!', tr: 'Ama belgeler ilk cevabın 15 Mayıs’ta geldiğini gösteriyor. Yani geç tepki verdiniz!', tactic: undefined },
      { speaker: 'Du', role: 'self', de: 'Entschuldigung, das stimmt so nicht. Ich habe das Problem bereits am 12. Mai um 14 Uhr per E-Mail gemeldet. Der Beleg liegt als Kopie vor.', tr: 'Afedersiniz, bu bu şekilde doğru değil. Sorunu daha 12 Mayıs saat 14’te e-posta ile bildirdim. Belgesi kopya olarak dosyada mevcut.', tactic: 'Tarih + Saat + Belge' },
      { speaker: 'Gegenanwalt', role: 'other', de: 'Antworten Sie bitte kurz mit Ja oder Nein: Haben Sie den Schaden damals bemerkt?', tr: 'Lütfen kısaca evet veya hayır deyin: Hasarı o gün fark ettiniz mi?', tactic: undefined },
      { speaker: 'Du', role: 'self', de: 'Einen Moment bitte. Den ersten Fleck habe ich am Nachmittag gesehen und sofort fotografiert.', tr: 'Bir dakika lütfen. İlk lekeyi öğleden sonra gördüm ve hemen fotoğrafladım.', tactic: 'Evet/Hayır Baskısını Kır' },
      { speaker: 'Richter', role: 'other', de: 'Was denken Sie, warum die Gegenseite behauptet, keine Nachricht erhalten zu haben?', tr: 'Sizce karşı taraf neden hiç mesaj almadığını iddia ediyor?' },
      { speaker: 'Du', role: 'self', de: 'Dazu kann ich keine Vermutung äußern, Herr Richter. Ich kann nur über die Tatsachen sprechen, die ich sicher weiß.', tr: 'Bu konuda tahmin yürütmem doğru olmaz sayın hâkim. Yalnızca kesin bildiğim olgular hakkında konuşabilirim.', tactic: 'Tahmin Tuzağından Kaç' },
      { speaker: 'Richter', role: 'other', de: 'Sind Sie mit einem gütlichen Vergleich einverstanden, wenn die Forderung halbiert wird?', tr: 'Talep yarıya indirilirse dostane bir uzlaşmaya razı mısınız?' },
      { speaker: 'Du', role: 'self', de: 'Zu dieser Frage möchte ich erst kurz mit meinem Anwalt sprechen, bevor ich antworte.', tr: 'Bu soruya cevap vermeden önce kısaca avukatımla konuşmak istiyorum.', tactic: 'Avukata Danış' },
      { speaker: 'Richter', role: 'other', de: 'Selbstverständlich. Haben Sie noch eine abschließende Bitte?', tr: 'Elbette. Son bir ricanız var mı?' },
      { speaker: 'Du', role: 'self', de: 'Ja, ich bitte darum, dass die E-Mail vom 12. Mai und die Fotos vollständig ins Protokoll aufgenommen werden. Vielen Dank.', tr: 'Evet, 12 Mayıs tarihli e-postanın ve fotoğrafların eksiksiz tutanağa alınmasını rica ediyorum. Çok teşekkürler.', tactic: 'Tutanağa İşlet' },
    ],
    keyVocab: [
      { german: 'Richter', article: 'der', type: 'noun', tr: 'hâkim' },
      { german: 'Protokoll', article: 'das', type: 'noun', tr: 'tutanak' },
      { german: 'Vermutung', article: 'die', type: 'noun', tr: 'tahmin / varsayım' },
      { german: 'schildern', article: null, type: 'verb', tr: 'olayı anlatmak' },
      { german: 'gütlich', article: null, type: 'adjective', tr: 'dostane' },
    ],
    quiz: [
      {
        question: 'Karşı avukat “Sadece Evet ya da Hayır deyin!” diye sıkıştırdığında ne yapılır?',
        options: ['Panikleyip yanlış bir Evet demek', 'Nefes alıp kendi kısa ve doğru olgu cümleni söylemek', 'Sesini yükseltip tartışmak'],
        correctIdx: 1,
        explain: 'Bağlamı silen tek kelimelik tuzak cevap yerine sakin ve kesin olgu cümlesi çok daha güvenlidir.',
      },
      {
        question: 'Uzlaşma teklifi aniden gelirse en güvenli hamle nedir?',
        options: ['Hemen imzalamak', '“Önce kısaca avukatımla konuşmak istiyorum” demek', 'Mahkemeyi terk etmek'],
        correctIdx: 1,
        explain: 'Hukuki sonuç doğuran tekliflerde daima avukatına danışma hakkın vardır.',
      },
      {
        question: 'Duruşma sonunda kanıtların resmi kayda girmesi için hangi kalıp kullanılır?',
        options: ['“…ins Protokoll aufnehmen”', '“…mündlich belassen”', '“…ignorieren”'],
        correctIdx: 0,
        explain: 'Tutanağa giren kanıt sonraki karar ve itirazlarda esas alınır.',
      },
    ],
  },
  {
    id: 'dia-work',
    title: 'İş Yerinde Haksız Suçlama & Fazla Mesai Sınırı',
    context: 'Şefin geciken iş için seni herkesin önünde suçlaması ve ücretsiz mesai istemesi',
    level: 'B1.2',
    tag: 'İş Yeri',
    summary: 'Baş başa konuşma isteme, kanıtla sorumluluk sınırını çizme ve fazla mesai şartını netleştirme.',
    lines: [
      { speaker: 'Chef', role: 'other', de: 'Wegen Ihnen ist der Auftrag heute nicht fertig geworden! Das geht so nicht weiter.', tr: 'Sizin yüzünüzden sipariş bugün bitmedi! Bu böyle devam edemez.' },
      { speaker: 'Du', role: 'self', de: 'Ich möchte das sofort klären, aber bitte lassen Sie uns kurz unter vier Augen sprechen.', tr: 'Bunu hemen netleştirmek istiyorum ama lütfen kısaca baş başa konuşalım.', tactic: 'Ortamı Kontrol Et' },
      { speaker: 'Chef', role: 'other', de: 'Gut, wir sind allein. Warum fehlen die Teile noch?', tr: 'Tamam, yalnızız. Parçalar hâlâ neden eksik?' },
      { speaker: 'Du', role: 'self', de: 'Ich verstehe, dass Sie unter Druck stehen. Trotzdem weise ich den Vorwurf zurück: Ich habe am Mittwoch bestellt und sofort Bescheid gegeben, dass sich die Lieferung verzögert.', tr: 'Baskı altında olduğunuzu anlıyorum. Yine de suçlamayı reddediyorum: Çarşamba sipariş ettim ve teslimatın geciktiğini hemen bildirdim.', tactic: 'Anlayış + Net Red' },
      { speaker: 'Chef', role: 'other', de: 'Davon habe ich nichts mitbekommen.', tr: 'Bundan haberim olmadı.' },
      { speaker: 'Du', role: 'self', de: 'Hier ist die E-Mail mit Datum und Uhrzeit. Außerdem habe ich den Kunden schon angerufen.', tr: 'Tarih ve saatli e-posta burada. Ayrıca müşteriyi de zaten aradım.', tactic: 'Kanıt + İnisiyatif' },
      { speaker: 'Chef', role: 'other', de: 'Na gut. Dann bleiben Sie heute Abend eben noch drei Stunden länger.', tr: 'Peki o zaman. Bu akşam üç saat daha fazla kalın.' },
      { speaker: 'Du', role: 'self', de: 'Ich helfe gerne, wenn es dringend ist. Allerdings habe ich diesen Monat schon zwanzig Überstunden gemacht.', tr: 'Acil olduğunda memnuniyetle yardım ederim. Ancak bu ay zaten yirmi saat fazla mesai yaptım.', tactic: 'Dengeli Sınır' },
      { speaker: 'Chef', role: 'other', de: 'Und was schlagen Sie vor?', tr: 'Peki ne öneriyorsunuz?' },
      { speaker: 'Du', role: 'self', de: 'Ich kann morgen früh eine Stunde eher anfangen, wenn wir die Überstunden schriftlich erfassen und ausgleichen. Einverstanden?', tr: 'Fazla mesaiyi yazılı kaydedip telafi edersek yarın sabah bir saat erken başlayabilirim. Mutabık mıyız?', tactic: 'Çözüm + Yazılı Teyit' },
    ],
    keyVocab: [
      { german: 'Vorwurf', article: 'der', type: 'noun', tr: 'suçlama' },
      { german: 'Überstunde', article: 'die', type: 'noun', tr: 'fazla mesai' },
      { german: 'Verzögerung', article: 'die', type: 'noun', tr: 'gecikme' },
      { german: 'unter vier Augen', article: null, type: 'phrase', tr: 'baş başa' },
      { german: 'zurückweisen', article: null, type: 'verb', tr: 'suçlamayı reddetmek' },
    ],
    quiz: [
      {
        question: 'Herkesin önünde azarlandığında neden “unter vier Augen” istenir?',
        options: ['Kaçmak için', 'Gerilimi düşürüp profesyonel ve eşit bir konuşma ortamı kurmak için', 'Sessiz kalmak için'],
        correctIdx: 1,
        explain: 'Özel görüşme gösteri baskısını kaldırır ve çözüm odaklı iletişimi sağlar.',
      },
      {
        question: 'Fazla mesai istendiğinde hangi yaklaşım hem işini korur hem hakkını?',
        options: ['“Nein, nie!” diye sert çıkmak', 'Mevcut mesaiyi hatırlatıp yazılı kayıt ve telafi şartıyla alternatif önermek', 'Hiçbir şey söylemeden kabul etmek'],
        correctIdx: 1,
        explain: 'Yapıcı alternatif + yazılı kayıt Almanya iş kültüründe en çok saygı gören yöntemdir.',
      },
      {
        question: '“Allerdings habe ich schon zwanzig Überstunden gemacht” cümlesinde neden fiil 2. sıradadır?',
        options: ['“allerdings” adverbial bir bağlayıcıdır', 'Soru cümlesi olduğu için', 'Fiil sondadır zaten'],
        correctIdx: 0,
        explain: 'trotzdem, deshalb, allerdings, jedoch sonrası fiil 2. sırada gelir.',
      },
    ],
  },
  {
    id: 'dia-landlord',
    title: 'Ev Sahibi, Komşu & Depozito Kesintisine İtiraz',
    context: 'Ev sahibi taşınma sonrası haksız depozito kesintisi istiyor',
    level: 'B2',
    tag: 'Kira / Hak Arama',
    summary: 'Teslim tutanağı ve tarihli fotoğrafla kesintiyi reddetme, 14 günlük yazılı süre koyma.',
    lines: [
      { speaker: 'Vermieter', role: 'other', de: 'Ich behalte 600 Euro von Ihrer Kaution für den Kratzer im Boden und die Wand.', tr: 'Zemindeki çizik ve duvar için depozitonuzdan 600 Euro kesiyorum.' },
      { speaker: 'Du', role: 'self', de: 'Mit diesem Abzug bin ich nicht einverstanden. Lassen Sie uns bitte gemeinsam ins Übergabeprotokoll schauen.', tr: 'Bu kesintiye katılmıyorum. Lütfen teslim tutanağına birlikte bakalım.', tactic: 'Belgeye Dayandır' },
      { speaker: 'Vermieter', role: 'other', de: 'Trotzdem muss ich das neu machen lassen, und das kostet Geld!', tr: 'Yine de bunu yeniden yaptırmam lazım ve bu para tutuyor!' },
      { speaker: 'Du', role: 'self', de: 'Der Mangel im Boden war schon beim Einzug vorhanden. Im Protokoll vom 1. Mai wurde das genau vermerkt.', tr: 'Zemindeki kusur taşınırken zaten vardı. 1 Mayıs tarihli tutanakta bu açıkça kayıtlı.', tactic: 'Tarihli Tutanağı Göster' },
      { speaker: 'Vermieter', role: 'other', de: 'Das glaube ich Ihnen nicht. Haben Sie überhaupt Fotos?', tr: 'Buna inanmıyorum. Fotoğraflarınız var mı ki?' },
      { speaker: 'Du', role: 'self', de: 'Ja, ich habe Fotos mit Datum vom Einzugstag und vom Auszugstag. Ich kann Ihnen beide sofort zeigen.', tr: 'Evet, taşınma ve çıkış gününden tarihli fotoğraflarım var. İkisini de hemen gösterebilirim.', tactic: 'Kanıtla Yanıtla' },
      { speaker: 'Vermieter', role: 'other', de: 'Okay, aber die Wand müssen wir noch einmal besprechen. Ich melde mich nächsten Monat.', tr: 'Tamam ama duvarı bir daha konuşmalıyız. Gelecek ay haber veririm.' },
      { speaker: 'Du', role: 'self', de: 'Ich bevorzuge eine gütliche Lösung, aber ich brauche Klarheit. Ich schicke Ihnen heute ein kurzes Schreiben mit einer Frist von 14 Tagen.', tr: 'Dostane bir çözüm tercih ediyorum ama netliğe ihtiyacım var. Size bugün 14 günlük süreyle kısa bir yazı göndereceğim.', tactic: 'Dostane + Süreli' },
      { speaker: 'Vermieter', role: 'other', de: 'Das ist doch übertrieben, wir müssen nicht gleich juristisch werden.', tr: 'Bu abartılı ama hemen hukuki sürece gerek yok.' },
      { speaker: 'Du', role: 'self', de: 'Genau deshalb mache ich es ordentlich und schriftlich — so wissen beide Seiten genau, was vereinbart ist.', tr: 'Tam da bu yüzden düzenli ve yazılı yapıyorum — böylece iki taraf da neyin kararlaştırıldığını net bilir.', tactic: 'Sakin Kapanış' },
    ],
    keyVocab: [
      { german: 'Kaution', article: 'die', type: 'noun', tr: 'depozito' },
      { german: 'Abzug', article: 'der', type: 'noun', tr: 'kesinti' },
      { german: 'Mangel', article: 'der', type: 'noun', tr: 'kusur / eksiklik' },
      { german: 'Einschreiben', article: 'das', type: 'noun', tr: 'taahhütlü mektup' },
      { german: 'gütlich', article: null, type: 'adjective', tr: 'dostane' },
    ],
    quiz: [
      {
        question: '“Gelecek ay haber veririm” dendiğinde neden yazılı süre koymalısın?',
        options: ['Kaba görünmek için', 'Açık uçlu erteleme hak kaybettirdiği için net tarih gerekir', 'Zaman kaybetmek için'],
        correctIdx: 1,
        explain: 'Yazılı 14 günlük süre (Frist) sonraki adımlar için yasal temel oluşturur.',
      },
      {
        question: '“yazılı ve düzenli” yapmak tartışmayı nasıl etkiler?',
        options: ['Kavgayı büyütür', 'İki taraf için de şeffaf ve güvenli bir zemin oluşturur', 'Hiçbir işe yaramaz'],
        correctIdx: 1,
        explain: 'Sözlü belirsizlik en büyük çatışma kaynağıdır.',
      },
      {
        question: 'Teslim tutanağına güvenmenin sebebi nedir?',
        options: ['İki tarafın imzalı tarihli belgesi olması', 'Sözlü söz olması', 'Ev sahibinin fikri olması'],
        correctIdx: 0,
        explain: 'Übergabeprotokoll taşınma anındaki durumu kesinleştirir.',
      },
    ],
  },
  {
    id: 'dia-office',
    title: 'Resmî Kurum: Memur Önünde Hak & Yazılı Karar Talebi',
    context: 'Bürgeramt / Jobcenter görevlisi eksik belge diyerek başvurunu sözlü geri çevirmeye çalışıyor',
    level: 'B2',
    tag: 'Resmî Kurum',
    summary: 'Sözlü ret yerine yazılı karar ve teslim teyidi isteme, sakin kalma.',
    lines: [
      { speaker: 'Sachbearbeiter', role: 'other', de: 'So kann ich Ihren Antrag nicht annehmen. Kommen Sie nächsten Monat noch einmal wieder.', tr: 'Başvurunuzu bu şekilde alamam. Gelecek ay tekrar gelin.' },
      { speaker: 'Du', role: 'self', de: 'Entschuldigung, können Sie mir bitte genau sagen, welches Dokument konkret fehlt?', tr: 'Afedersiniz, tam olarak hangi belgenin eksik olduğunu söyleyebilir misiniz?', tactic: 'Somutlaştır' },
      { speaker: 'Sachbearbeiter', role: 'other', de: 'Das steht alles im Internet. Ich habe heute keine Zeit dafür.', tr: 'Hepsi internette yazıyor. Bugün buna vaktim yok.' },
      { speaker: 'Du', role: 'self', de: 'Ich verstehe, dass viel los ist. Trotzdem habe ich diesen Termin vor vier Wochen vereinbart und möchte kurz wissen, was fehlt.', tr: 'Yoğun olduğunuzu anlıyorum. Yine de bu randevuyu dört hafta önce aldım ve neyin eksik olduğunu kısaca bilmek istiyorum.', tactic: 'Kibar Ama Kararlı' },
      { speaker: 'Sachbearbeiter', role: 'other', de: 'Na gut, der Nachweis über den Eingang Ihrer Zahlung fehlt.', tr: 'Pekâlâ, ödemenizin ulaştığına dair belge eksik.' },
      { speaker: 'Du', role: 'self', de: 'Hier ist die Quittung als Ausdruck. Die Frist endet diese Woche, deshalb ist mir die Abgabe heute sehr wichtig.', tr: 'Makbuzun çıktısı burada. Süre bu hafta bitiyor, bu yüzden bugün teslim etmem çok önemli.', tactic: 'Belge + Süre' },
      { speaker: 'Sachbearbeiter', role: 'other', de: 'Das reicht mir mündlich aber nicht zur Prüfung.', tr: 'Ama inceleme için bu şekilde yeterli değil.' },
      { speaker: 'Du', role: 'self', de: 'Dann nehmen Sie den Antrag bitte trotzdem an und geben Sie mir eine schriftliche Bestätigung über den Eingang — oder einen schriftlichen Bescheid mit Begründung.', tr: 'O hâlde lütfen başvuruyu yine de alıp bana teslim teyidi verin — ya da gerekçeli yazılı bir karar verin.', tactic: 'Yazılı Karar Hakkı' },
      { speaker: 'Sachbearbeiter', role: 'other', de: 'In Ordnung, ich stemple die Kopie und leite es an die zuständige Stelle weiter.', tr: 'Tamam, kopyayı kaşeleyip ilgili birime iletiyorum.' },
      { speaker: 'Du', role: 'self', de: 'Vielen Dank. Darf ich mir noch Ihren Namen und die Uhrzeit notieren? So kann ich später leicht nachfragen.', tr: 'Çok teşekkürler. Adınızı ve saati de not alabilir miyim? Böylece sonra kolayca takip edebilirim.', tactic: 'Kayıt Tut & Kapat' },
    ],
    keyVocab: [
      { german: 'Antrag', article: 'der', type: 'noun', tr: 'başvuru / dilekçe' },
      { german: 'Sachbearbeiter', article: 'der', type: 'noun', tr: 'dosya memuru' },
      { german: 'Bescheid', article: 'der', type: 'noun', tr: 'resmî karar yazısı' },
      { german: 'Eingang', article: 'der', type: 'noun', tr: 'teslim alma' },
      { german: 'zuständig', article: null, type: 'adjective', tr: 'yetkili / sorumlu' },
    ],
    quiz: [
      {
        question: 'Memur başvurunu sözlü reddedip “sonra gel” derse en güçlü cümle hangisidir?',
        options: ['Susup geri çıkmak', 'Gerekçeli yazılı karar (schriftlichen Bescheid mit Begründung) veya teslim teyidi istemek', 'Yüksek sesle tartışmak'],
        correctIdx: 1,
        explain: 'Almanya’da yazılı karar talep etmek en temel vatandaşlık hakkıdır ve itiraz yolunu açar.',
      },
      {
        question: 'Görüşme sonunda memurun adını ve saati not almak neden önemlidir?',
        options: ['Tehdit etmek için', 'Sonraki takip veya itirazda net kayıt olması için', 'Kişisel merak için'],
        correctIdx: 1,
        explain: 'Net tarih, saat ve isim sonraki yazışmalarda büyük kolaylık sağlar.',
      },
      {
        question: '“zuständige Stelle” ne anlama gelir?',
        options: ['Yetkili / ilgili birim', 'Kapalı gişe', 'Bekleme salonu'],
        correctIdx: 0,
        explain: 'Doğru birime ulaşmak için çok sık kullanılan bir resmî kalıptır.',
      },
    ],
  },
  {
    id: 'dia-consumer',
    title: 'Tüketici Hakkı: Garanti, Bozuk Ürün & Hatalı Fatura',
    context: 'Mağaza/müşteri hizmetleri bozuk cihazı iade almayı ve yanlış çekilen ücreti düzeltmeyi reddediyor',
    level: 'B1.2',
    tag: 'Tüketici / Fatura',
    summary: 'Fiş ve yasal garantiye dayanarak değişim/iade alma, üst yetkili ve tüketici merkezine başvurma.',
    lines: [
      { speaker: 'Mitarbeiter', role: 'other', de: 'Das Gerät war ausgepackt, deshalb können wir es nicht mehr zurücknehmen.', tr: 'Cihaz kutusundan çıkarıldığı için artık geri alamıyoruz.' },
      { speaker: 'Du', role: 'self', de: 'Ich verstehe Ihre Regel bei normalen Rückgaben. Hier geht es aber nicht um einen Wunsch, sondern um einen technischen Defekt.', tr: 'Normal iadelerdeki kuralınızı anlıyorum. Ama burada bir vazgeçme değil, teknik bir arıza söz konusu.', tactic: 'Kuralı Ayır' },
      { speaker: 'Mitarbeiter', role: 'other', de: 'Dann rufen Sie einfach selbst beim Hersteller an.', tr: 'O zaman üreticiyi kendiniz arayın.' },
      { speaker: 'Du', role: 'self', de: 'Ich habe den Vertrag mit Ihrem Geschäft geschlossen. Deshalb möchte ich das innerhalb der gesetzlichen Garantie hier klären.', tr: 'Sözleşmeyi mağazanızla yaptım. Bu nedenle yasal garanti kapsamında bunu burada çözmek istiyorum.', tactic: 'Yasal Sorumluluk' },
      { speaker: 'Mitarbeiter', role: 'other', de: 'Ohne Originalkarton geht da gar nichts.', tr: 'Orijinal kutu olmadan hiçbir şey yapılamaz.' },
      { speaker: 'Du', role: 'self', de: 'Hier ist der Kassenbon und ein Foto vom Schaden am dritten Tag. Zudem wurde der Betrag auf meinem Konto doppelt abgebucht.', tr: 'Kasa fişi ve üçüncü gündeki hasarın fotoğrafı burada. Ayrıca tutar hesabımdan iki kez çekildi.', tactic: 'Belge + Ek Hata' },
      { speaker: 'Mitarbeiter', role: 'other', de: 'Ich darf so etwas nicht entscheiden.', tr: 'Böyle bir şeye karar verme yetkim yok.' },
      { speaker: 'Du', role: 'self', de: 'Kein Problem. Können Sie bitte Ihren Vorgesetzten rufen, damit wir das schnell und fair klären?', tr: 'Sorun değil. Bunu hızlı ve adil şekilde çözmek için lütfen amirinizi çağırabilir misiniz?', tactic: 'Yetkiliye Çık' },
      { speaker: 'Mitarbeiter', role: 'other', de: 'Okay, ich hole die Filialleitung — und ich prüfe die doppelte Abbuchung.', tr: 'Tamam, şube müdürünü çağırıyorum — ve çift çekimi kontrol ediyorum.' },
      { speaker: 'Du', role: 'self', de: 'Vielen Dank. Bitte geben Sie mir eine kurze Bestätigung über die Erstattung und den Umtausch, sonst wende ich mich an die Verbraucherzentrale.', tr: 'Çok teşekkürler. Lütfen iade ve değişime dair kısa bir teyit verin, yoksa tüketici koruma merkezine başvuracağım.', tactic: 'Teyit + Hukuki Koz' },
    ],
    keyVocab: [
      { german: 'Garantie', article: 'die', type: 'noun', tr: 'garanti' },
      { german: 'Erstattung', article: 'die', type: 'noun', tr: 'para iadesi' },
      { german: 'Kassenbon', article: 'der', type: 'noun', tr: 'kasa fişi' },
      { german: 'abbuchen', article: null, type: 'verb', tr: 'hesaptan çekmek' },
      { german: 'Verbraucher', article: 'der', type: 'noun', tr: 'tüketici' },
    ],
    quiz: [
      {
        question: 'Mağaza “üreticiyi ara” deyip sorumluluğu atarsa nasıl karşılık verilir?',
        options: ['Kabul edip uğraşmak', 'Sözleşmeyi satıcıyla yaptığını hatırlatıp yasal garantiye dayanmak', 'Cihazı çöpe atmak'],
        correctIdx: 1,
        explain: 'Almanya’da yasal ayıplı mal sorumluluğu ilk olarak satıcıya (Verkäufer) aittir.',
      },
      {
        question: 'Çalışan “karar yetkim yok” derse en verimli sonraki adım nedir?',
        options: ['Aynı çalışanla 20 dakika tartışmak', 'Nazikçe amirini / yetkiliyi (Vorgesetzten) istemek', 'Bağırarak çıkmak'],
        correctIdx: 1,
        explain: 'Yetkisiz kişiyle tartışmak yerine karar verebilecek kişiyi çağırmak çözüm getirir.',
      },
      {
        question: '“doppelt abgebucht” ne anlama gelir?',
        options: ['İki kez indirim yapıldı', 'Hesaptan iki kez para çekildi', 'İki adet teslim edildi'],
        correctIdx: 1,
        explain: 'abbuchen hesaptan otomatik/kartla para çekilmesidir.',
      },
    ],
  },
];
