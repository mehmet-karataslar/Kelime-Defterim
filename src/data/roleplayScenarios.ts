import { Level } from '../core/types';

export interface RoleplayOption {
  id: string;
  de: string;
  tr: string;
  quality: 'best' | 'ok' | 'weak';
  feedbackTr: string;
  replyDe: string;
  replyTr: string;
}

export interface RoleplayTurn {
  id: string;
  npcSpeaker: string;
  npcDe: string;
  npcTr: string;
  options: RoleplayOption[];
}

export interface RoleplayScenario {
  id: string;
  title: string;
  titleTr: string;
  roleTr: string;
  level: Level;
  category: string;
  summaryTr: string;
  turns: RoleplayTurn[];
}

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'rp-shk-kunde',
    title: 'Wärmepumpe auf Störung — Kundengespräch',
    titleTr: 'Isı Pompası Arızası — Müşteri Görüşmesi',
    roleTr: 'Sen: SHK Teknisyeni · Karşı taraf: Ev Sahibi (Frau Becker)',
    level: 'B2',
    category: 'SHK Müşteri',
    summaryTr: 'Soğuk bir kış sabahında ısı pompası arızasını müşteriye sakin, profesyonel ve güven veren B2 Almancasıyla açıklama.',
    turns: [
      {
        id: 'rp1-t1',
        npcSpeaker: 'Frau Becker',
        npcDe: 'Guten Morgen! Endlich sind Sie da. Unsere Wärmepumpe zeigt seit gestern Abend einen Fehlercode an und das Haus kühlt langsam aus.',
        npcTr: 'Günaydın! Nihayet geldiniz. Isı pompamız dün akşamdan beri bir hata kodu gösteriyor ve ev yavaş yavaş soğuyor.',
        options: [
          {
            id: 'a',
            de: 'Guten Morgen, Frau Becker. Keine Sorge, ich schaue mir das Gerät direkt an und prüfe zuerst den Anlagendruck sowie den Fehlerspeicher.',
            tr: 'Günaydın Bayan Becker. Merak etmeyin, cihaza hemen bakıyorum; önce sistem basıncını ve arıza kaydını kontrol edeceğim.',
            quality: 'best',
            feedbackTr: 'Mükemmel B2 müşteri dili: sakinleştirici, net ve teknik adımı açıkça söylüyor.',
            replyDe: 'Das beruhigt mich sehr. Der Keller ist gleich hier links.',
            replyTr: 'Bu beni çok rahatlattı. Bodrum hemen şurada solda.',
          },
          {
            id: 'b',
            de: 'Guten Morgen. Ich gucke mal kurz im Keller, was kaputt ist.',
            tr: 'Günaydın. Bodrumda ne bozulmuş kısaca bir bakayım.',
            quality: 'ok',
            feedbackTr: 'Anlaşılır ama müşteri iletişiminde biraz fazla gündelik ("kaputt", "gucke mal").',
            replyDe: 'Okay, bitte folgen Sie mir nach unten.',
            replyTr: 'Tamam, lütfen beni aşağı takip edin.',
          },
          {
            id: 'c',
            de: 'Warum haben Sie die Anlage nicht selbst neu gestartet?',
            tr: 'Tesisatı neden kendiniz yeniden başlatmadınız?',
            quality: 'weak',
            feedbackTr: 'Suçlayıcı ton müşteriyi gerer; önce durumu incelemek gerekir.',
            replyDe: 'Ich wollte nichts falsch machen, deshalb habe ich Sie gerufen.',
            replyTr: 'Yanlış bir şey yapmak istemedim, o yüzden sizi çağırdım.',
          },
        ],
      },
      {
        id: 'rp1-t2',
        npcSpeaker: 'Frau Becker',
        npcDe: 'Wissen Sie schon, woran es liegt? Müssen wir ein teures Ersatzteil bestellen?',
        npcTr: 'Sorunun neden kaynaklandığını anladınız mı? Pahalı bir yedek parça mı sipariş etmemiz gerekecek?',
        options: [
          {
            id: 'a',
            de: 'Zum Glück ist nichts defekt: Der Volumenstrom war wegen eines verschmutzten Schlammabscheiders zu niedrig. Ich reinige ihn und entlüfte den Heizkreis.',
            tr: 'Neyse ki bozuk bir parça yok: Kirlenmiş bir çamur tutucu nedeniyle debi çok düşmüş. Onu temizleyip ısıtma devresinin havasını alacağım.',
            quality: 'best',
            feedbackTr: 'Harika teknik açıklama ("Volumenstrom", "Schlammabscheider", "entlüften") + müşteriye güven veriyor.',
            replyDe: 'Oh, da bin ich erleichtert! Wie lange wird das ungefähr dauern?',
            replyTr: 'Oh, çok rahatladım! Bu yaklaşık ne kadar sürecek?',
          },
          {
            id: 'b',
            de: 'Nein, nur ein Filter ist schmutzig. Ich mache ihn sauber.',
            tr: 'Hayır, sadece bir filtre kirli. Onu temizliyorum.',
            quality: 'ok',
            feedbackTr: 'Doğru ama teknik terimleri ("Schlammabscheider", "entlüften") kullanmak ustalığını gösterir.',
            replyDe: 'Gut, danke. Wie lange dauert die Reinigung?',
            replyTr: 'Güzel, teşekkürler. Temizlik ne kadar sürer?',
          },
          {
            id: 'c',
            de: 'Ich weiß nicht genau, vielleicht brauchen wir eine neue Pumpe.',
            tr: 'Tam bilmiyorum, belki yeni bir pompa gerekir.',
            quality: 'weak',
            feedbackTr: 'Kesin tanı koymadan gereksiz masraf endişesi yaratır.',
            replyDe: 'Wie bitte? Die Anlage ist doch erst drei Jahre alt!',
            replyTr: 'Nasıl yani? Sistem henüz sadece üç yaşında!',
          },
        ],
      },
      {
        id: 'rp1-t3',
        npcSpeaker: 'Frau Becker',
        npcDe: 'Kann ich in Zukunft etwas tun, damit diese Störung nicht wieder auftritt?',
        npcTr: 'Gelecekte bu arızanın tekrar yaşanmaması için benim yapabileceğim bir şey var mı?',
        options: [
          {
            id: 'a',
            de: 'Ja, ich empfehle Ihnen eine jährliche Wartung, bei der wir den Abscheider spülen und den Anlagendruck auf 1,5 bis 2 Bar kontrollieren.',
            tr: 'Evet, tutucuyu yıkadığımız ve tesisat basıncını 1,5–2 bar aralığında kontrol ettiğimiz yıllık bakımı öneririm.',
            quality: 'best',
            feedbackTr: 'Hem önleyici bakım önerisi hem de somut basınç değeri ile çok profesyonel.',
            replyDe: 'Das klingt sehr vernünftig. Schicken Sie mir bitte das Wartungsangebot mit dem Protokoll.',
            replyTr: 'Çok mantıklı geliyor. Lütfen tutanakla birlikte bakım teklifini bana gönderin.',
          },
          {
            id: 'b',
            de: 'Schauen Sie einfach ab und zu auf das Manometer im Keller.',
            tr: 'Ara sıra bodrumdaki manometreye bakmanız yeterli.',
            quality: 'ok',
            feedbackTr: 'İyi bir ipucu ama yıllık bakım (jährliche Wartung) vurgusu eksik.',
            replyDe: 'In Ordnung, darauf werde ich achten.',
            replyTr: 'Tamam, buna dikkat edeceğim.',
          },
          {
            id: 'c',
            de: 'Nein, das passiert bei solchen Geräten einfach manchmal.',
            tr: 'Hayır, bu tür cihazlarda bazen böyle olur.',
            quality: 'weak',
            feedbackTr: 'Çözüm sunmayan ve cihaz kalitesine güveni azaltan yanıt.',
            replyDe: 'Hmm, das ist aber schade bei so einer Investition.',
            replyTr: 'Hmm, bu kadar yatırım için bu üzücü.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-meister-baustelle',
    title: 'Absprache mit dem Meister auf der Baustelle',
    titleTr: 'Usta (Meister) ile Şantiye Planlaması',
    roleTr: 'Sen: SHK Çalışanı · Karşı taraf: Usta (Meister Weber)',
    level: 'B1.2',
    category: 'İş Hayatı',
    summaryTr: 'Şantiyede eksik malzeme bildirimi, basınç testi (Dichtheitsprüfung) ve iş güvenliği koordinasyonu.',
    turns: [
      {
        id: 'rp2-t1',
        npcSpeaker: 'Meister Weber',
        npcDe: 'Moin! Wie weit bist du im Bad im ersten Obergeschoss mit den Vorwandelementen?',
        npcTr: 'Günaydın! Birinci kattaki banyoda gömme rezervuar/duvar önü elemanlarıyla ne aşamadasın?',
        options: [
          {
            id: 'a',
            de: 'Morgen, Meister! Beide Elemente sind ausgerichtet und befestigt, aber für den Wasseranschluss fehlen mir noch zwei Pressfittings in 20 Millimeter.',
            tr: 'Günaydın usta! İki eleman da hizalandı ve sabitlendi, ancak su bağlantısı için 20 mm iki pres fitingim eksik.',
            quality: 'best',
            feedbackTr: 'Net durum raporu + tam ölçü ve eksik malzeme bilgisi!',
            replyDe: 'Super, danke für die klare Info. Ich bringe dir die Fittings gleich aus dem Transporter mit.',
            replyTr: 'Süper, net bilgi için teşekkürler. Fitingleri hemen araçtan getiriyorum.',
          },
          {
            id: 'b',
            de: 'Fast fertig, aber ich brauche noch Material.',
            tr: 'Neredeyse bitti ama hâlâ malzemeye ihtiyacım var.',
            quality: 'ok',
            feedbackTr: 'Doğru ama ustanın hangi parçayı ve hangi çapı getireceğini bilmesi gerekir.',
            replyDe: 'Welches Material genau fehlt dir denn?',
            replyTr: 'Tam olarak hangi malzeme eksik peki?',
          },
          {
            id: 'c',
            de: 'Ich konnte noch nicht anfangen, weil nichts da war.',
            tr: 'Hiçbir şey olmadığı için henüz başlayamadım.',
            quality: 'weak',
            feedbackTr: 'Durumu netleştirmiyor ve çözüm odaklı değil.',
            replyDe: 'Dann sag mir bitte früher Bescheid, damit wir keine Zeit verlieren.',
            replyTr: 'O zaman lütfen daha erken haber ver ki vakit kaybetmeyelim.',
          },
        ],
      },
      {
        id: 'rp2-t2',
        npcSpeaker: 'Meister Weber',
        npcDe: 'Hier sind die Fittings. Denkst du bitte daran, vor dem Schließen der Wand die Druckprüfung zu machen?',
        npcTr: 'Fitingler burada. Duvarı kapatmadan önce basınç testini yapmayı unutmuyorsun değil mi?',
        options: [
          {
            id: 'a',
            de: 'Selbstverständlich! Sobald ich verpresst habe, führe ich die Dichtheitsprüfung durch und trage die Werte direkt ins Prüfprotokoll ein.',
            tr: 'Elbette! Preslemeyi bitirir bitirmez sızdırmazlık testini yapıp değerleri doğrudan test tutanağına işleyeceğim.',
            quality: 'best',
            feedbackTr: 'Harika: "verpressen", "Dichtheitsprüfung durchführen", "Prüfprotokoll" tam Alman şantiye standardı.',
            replyDe: 'Sehr gut, genau so arbeiten wir sauber nach Vorschrift.',
            replyTr: 'Çok iyi, tam olarak kuralına uygun böyle temiz çalışıyoruz.',
          },
          {
            id: 'b',
            de: 'Ja, ich mache den Test danach.',
            tr: 'Evet, testi sonra yaparım.',
            quality: 'ok',
            feedbackTr: 'Yeterli ama protokol (Prüfprotokoll) detayını eklemek çok daha profesyoneldir.',
            replyDe: 'Okay, vergiss das Protokoll nicht.',
            replyTr: 'Tamam, tutanağı unutma.',
          },
          {
            id: 'c',
            de: 'Wenn alles dicht aussieht, brauchen wir doch keinen Test, oder?',
            tr: 'Her şey sağlam görünüyorsa teste gerek yok, değil mi?',
            quality: 'weak',
            feedbackTr: 'SHK kurallarına (DIN/DVGW) aykırı; duvar içi tesisatta basınç testi zorunludur.',
            replyDe: 'Auf keinen Fall! Ohne Druckprüfung darf keine Wand geschlossen werden.',
            replyTr: 'Kesinlikle hayır! Basınç testi olmadan hiçbir duvar kapatılamaz.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-behoerde',
    title: 'Bürgeramt — Anmeldung & Aufenthaltstitel',
    titleTr: 'Belediye / Yabancılar Dairesi İşlemleri',
    roleTr: 'Sen: Başvuru Sahibi · Karşı taraf: Memur (Sachbearbeiter)',
    level: 'B1.2',
    category: 'Resmî Kurum',
    summaryTr: 'Taşınma sonrası adres kaydı (Anmeldung) veya oturum uzatma belgesi tesliminde nazik ve eksiksiz resmî iletişim.',
    turns: [
      {
        id: 'rp3-t1',
        npcSpeaker: 'Sachbearbeiter',
        npcDe: 'Guten Tag, nehmen Sie bitte Platz. Worum geht es heute bei Ihrem Termin?',
        npcTr: 'İyi günler, lütfen oturun. Bugünkü randevunuz ne ile ilgili?',
        options: [
          {
            id: 'a',
            de: 'Guten Tag! Ich bin vor Kurzem umgezogen und möchte mich heute ummelden. Hier sind mein Reisepass und die Wohnungsgeberbestätigung.',
            tr: 'İyi günler! Yakın zamanda taşındım ve bugün adres kaydımı yenilemek istiyorum. İşte pasaportum ve ev sahibi onay belgem.',
            quality: 'best',
            feedbackTr: 'Mükemmel! "sich ummelden" ve "Wohnungsgeberbestätigung" tam doğru resmî terimlerdir.',
            replyDe: 'Vielen Dank, die Unterlagen sind vollständig. Ich gebe Ihre neue Adresse gleich ins System ein.',
            replyTr: 'Çok teşekkürler, belgeler eksiksiz. Yeni adresinizi hemen sisteme giriyorum.',
          },
          {
            id: 'b',
            de: 'Hallo, ich habe eine neue Wohnung und brauche ein Papier.',
            tr: 'Merhaba, yeni bir dairem var ve bir kağıt lazım.',
            quality: 'ok',
            feedbackTr: 'Resmî dairede "Guten Tag" ve "Anmeldung / Meldebestätigung" ifadeleri tercih edilmelidir.',
            replyDe: 'Sie meinen sicher die Anmeldung. Haben Sie die Bestätigung vom Vermieter dabei?',
            replyTr: 'Adres kaydını kastediyorsunuz sanırım. Ev sahibinden onay belgeniz yanınızda mı?',
          },
          {
            id: 'c',
            de: 'Ich will meinen Pass hier lassen, machen Sie schnell.',
            tr: 'Pasaportumu burada bırakacağım, çabuk yapın.',
            quality: 'weak',
            feedbackTr: 'Resmî dairede emir kipi yerine Konjunktiv II ("Ich möchte / Könnten Sie...") kullanılmalıdır.',
            replyDe: 'Bitte bleiben Sie höflich. Welche Unterlagen haben Sie mitgebracht?',
            replyTr: 'Lütfen nazik kalın. Yanınızda hangi belgeleri getirdiniz?',
          },
        ],
      },
      {
        id: 'rp3-t2',
        npcSpeaker: 'Sachbearbeiter',
        npcDe: 'Möchten Sie direkt eine aktuelle Meldebestätigung für Ihren Arbeitgeber oder die Bank mitnehmen?',
        npcTr: 'İşvereniniz veya bankanız için hemen güncel bir ikametgah belgesi almak ister misiniz?',
        options: [
          {
            id: 'a',
            de: 'Ja, sehr gerne! Falls möglich, hätte ich gerne eine Ausfertigung für meinen Arbeitgeber. Fallen dafür Gebühren an?',
            tr: 'Evet, memnuniyetle! Mümkünse işverenim için bir nüsha almak isterim. Bunun için harç ödeniyor mu?',
            quality: 'best',
            feedbackTr: 'Çok nazik ve doğal resmî dil ("hätte ich gerne", "Fallen dafür Gebühren an?").',
            replyDe: 'Die erste Meldebestätigung nach der Anmeldung ist selbstverständlich kostenlos. Hier bitte!',
            replyTr: 'Kayıttan sonraki ilk ikametgah belgesi elbette ücretsizdir. Buyurun!',
          },
          {
            id: 'b',
            de: 'Ja, geben Sie mir bitte eine Kopie.',
            tr: 'Evet, bana bir kopya verin lütfen.',
            quality: 'ok',
            feedbackTr: 'Doğru ama daha kibar ("Könnte ich bitte eine Meldebestätigung bekommen?") söylenebilir.',
            replyDe: 'Gerne, hier ist Ihre Bestätigung.',
            replyTr: 'Memnuniyetle, işte belgeniz.',
          },
          {
            id: 'c',
            de: 'Ich weiß nicht, was eine Meldebestätigung ist.',
            tr: 'İkametgah belgesinin ne olduğunu bilmiyorum.',
            quality: 'weak',
            feedbackTr: 'Bu kelime Almanya’da iş ve banka işlerinde çok kritiktir; almak her zaman avantajlıdır.',
            replyDe: 'Das ist der Nachweis über Ihre Adresse. Ich drucke sie Ihnen sicherheitshalber aus.',
            replyTr: 'Adresinizi gösteren belgedir. Ne olur ne olmaz diye size çıktısını veriyorum.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-arzt-au',
    title: 'Hausarzt — Beschwerden & Krankschreibung',
    titleTr: 'Aile Hekimi — Şikâyet & İş Göremezlik Raporu',
    roleTr: 'Sen: Hasta · Karşı taraf: Dr. Weber',
    level: 'B2',
    category: 'Sağlık / Doktor',
    summaryTr: 'İş kazası/zorlanma sonrası sırt şikâyetini tarif etme ve elektronik iş göremezlik raporu (eAU) talep etme.',
    turns: [
      {
        id: 'rp4-t1',
        npcSpeaker: 'Dr. Weber',
        npcDe: 'Guten Tag! Was führt Sie heute zu mir in die Sprechstunde?',
        npcTr: 'İyi günler! Bugün sizi muayene saatime getiren şikâyet nedir?',
        options: [
          {
            id: 'a',
            de: 'Guten Tag, Herr Doktor. Seit zwei Tagen habe ich einen stechenden Schmerz im unteren Rücken, der beim Bücken bis ins rechte Bein ausstrahlt.',
            tr: 'İyi günler Doktor Bey. İki gündür alt sırtımda eğilirken sağ bacağıma kadar yayılan batıcı bir ağrı var.',
            quality: 'best',
            feedbackTr: 'Kusursuz B2 semptom tarifi: süre ("seit zwei Tagen"), ağrı tipi ("stechend") ve yayılma ("ausstrahlt").',
            replyDe: 'Verstehe. Haben Sie auf der Arbeit schwer gehoben? Ich taste die Wirbelsäule gleich ab.',
            replyTr: 'Anlıyorum. İşte ağır mı kaldırdınız? Hemen omurganızı elle muayene edeceğim.',
          },
          {
            id: 'b',
            de: 'Mein Rücken tut weh und ich kann nicht arbeiten.',
            tr: 'Sırtım ağrıyor ve çalışamıyorum.',
            quality: 'ok',
            feedbackTr: 'Anlaşılır ama ağrının yerini, süresini ve nasıl hissettirdiğini eklemek muayeneyi hızlandırır.',
            replyDe: 'Seit wann haben Sie die Schmerzen genau?',
            replyTr: 'Ağrılarınız tam olarak ne zamandan beri var?',
          },
          {
            id: 'c',
            de: 'Ich brauche nur einen gelben Schein für drei Tage.',
            tr: 'Sadece üç günlük rapor kağıdı lazım.',
            quality: 'weak',
            feedbackTr: 'Doktorla önce şikâyetleri paylaşmadan doğrudan rapor istemek uygun karşılanmaz.',
            replyDe: 'Bevor ich eine Arbeitsunfähigkeit ausstelle, müssen wir die Ursache untersuchen.',
            replyTr: 'İş göremezlik raporu düzenlemeden önce sebebini muayene etmeliyiz.',
          },
        ],
      },
      {
        id: 'rp4-t2',
        npcSpeaker: 'Dr. Weber',
        npcDe: 'Es handelt sich zum Glück nur um eine starke Muskelverspannung, keinen Bandscheibenvorfall. Ich schreibe Sie bis Freitag krank.',
        npcTr: 'Neyse ki sadece güçlü bir kas spazmı, bel fıtığı değil. Sizi cumaya kadar raporlu yazıyorum.',
        options: [
          {
            id: 'a',
            de: 'Vielen Dank! Wird die Arbeitsunfähigkeitsbescheinigung elektronisch an meine Krankenkasse übermittelt, oder brauche ich noch etwas für den Arbeitgeber?',
            tr: 'Çok teşekkürler! İş göremezlik raporu sağlık sigortama elektronik olarak mı iletiliyor yoksa işverenim için başka bir şey gerekiyor mu?',
            quality: 'best',
            feedbackTr: 'Almanya’daki güncel eAU sistemini bilen harika bir resmî soru!',
            replyDe: 'Genau, das läuft über die eAU digital. Sie melden Ihrem Betrieb nur kurz den Zeitraum.',
            replyTr: 'Aynen öyle, eAU üzerinden dijital ilerliyor. İş yerinize sadece tarih aralığını bildirmeniz yeterli.',
          },
          {
            id: 'b',
            de: 'Danke! Darf ich am Wochenende wieder leichtes Training machen?',
            tr: 'Teşekkürler! Hafta sonu tekrar hafif antrenman yapabilir miyim?',
            quality: 'ok',
            feedbackTr: 'Güzel ve mantıklı bir takip sorusu.',
            replyDe: 'Lockere Spaziergänge ja, aber bitte noch nichts Schweres heben.',
            replyTr: 'Hafif yürüyüşler evet, ama lütfen henüz ağır kaldırmayın.',
          },
          {
            id: 'c',
            de: 'Okay, tschüss.',
            tr: 'Tamam, görüşürüz.',
            quality: 'weak',
            feedbackTr: 'Doktora teşekkür edip iyileşme/ilaç veya rapor sürecini teyit etmek daha doğrudur.',
            replyDe: 'Gute Besserung, Herr Karataş.',
            replyTr: 'Geçmiş olsun Bay Karataş.',
          },
        ],
      },
    ],
  },
];
