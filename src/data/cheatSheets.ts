export interface CheatLine {
  de: string;
  tr: string;
}

export interface CheatDeck {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  badge: string;
  lines: CheatLine[];
}

export const CHEAT_DECKS: CheatDeck[] = [
  {
    id: 'cs-emergency',
    title: 'Acil Servis & 112',
    subtitle: 'Ambulans, itfaiye ve acil durum ilk cümleler',
    color: '#E11D48',
    badge: 'ACİL',
    lines: [
      { de: 'Bitte schicken Sie sofort einen Krankenwagen!', tr: 'Lütfen hemen bir ambulans gönderin!' },
      { de: 'Die Adresse ist hier in der … Straße, Hausnummer …', tr: 'Adres buradaki … Caddesi, kapı numarası …' },
      { de: 'Jemand ist verletzt und braucht dringend Hilfe.', tr: 'Birisi yaralandı ve acil yardıma ihtiyacı var.' },
      { de: 'Die Person ist bei Bewusstsein, aber hat starke Schmerzen.', tr: 'Kişinin bilinci açık ama şiddetli ağrısı var.' },
      { de: 'Die Person atmet nicht normal.', tr: 'Kişi normal nefes almıyor.' },
      { de: 'Es gibt einen Brand im Erdgeschoss.', tr: 'Zemin katta yangın var.' },
      { de: 'Sprechen Sie bitte etwas langsamer.', tr: 'Lütfen biraz daha yavaş konuşun.' },
      { de: 'Ich bleibe am Telefon und warte hier.', tr: 'Telefonda kalıyorum ve burada bekliyorum.' },
    ],
  },
  {
    id: 'cs-traffic',
    title: 'Trafik Kazası & Polis',
    subtitle: 'Kaza yerinde ve kontrolde ilk 8 güvenli cümle',
    color: '#2563EB',
    badge: 'HUKUK',
    lines: [
      { de: 'Es gab einen Unfall, aber niemand ist verletzt.', tr: 'Bir kaza oldu ama kimse yaralanmadı.' },
      { de: 'Bitte rufen wir die Polizei für ein Protokoll.', tr: 'Lütfen tutanak için polisi arayalım.' },
      { de: 'Ich mache jetzt Fotos von beiden Fahrzeugen.', tr: 'Şimdi her iki aracın fotoğrafını çekiyorum.' },
      { de: 'Hier ist mein Führerschein, mein Ausweis und die Versicherung.', tr: 'Ehliyetim, kimliğim ve sigortam burada.' },
      { de: 'Bitte geben Sie mir Ihren Namen und Ihre Versicherungsnummer.', tr: 'Lütfen adınızı ve sigorta numaranızı verin.' },
      { de: 'Zur Schuldfrage möchte ich hier nichts unterschreiben.', tr: 'Suç konusuyla ilgili burada bir şey imzalamak istemiyorum.' },
      { de: 'Ich möchte zuerst mit meinem Anwalt sprechen.', tr: 'Önce avukatımla konuşmak istiyorum.' },
      { de: 'Können Sie mir bitte das Aktenzeichen notieren?', tr: 'Lütfen bana dosya numarasını not edebilir misiniz?' },
    ],
  },
  {
    id: 'cs-shk',
    title: 'SHK Şantiye & Müşteri',
    subtitle: 'Su/elektrik kesme, arıza ve iş onayı',
    color: '#059669',
    badge: 'İŞ',
    lines: [
      { de: 'Darf ich für etwa dreißig Minuten das Wasser abstellen?', tr: 'Yaklaşık otuz dakika suyu kesebilir miyim?' },
      { de: 'Wir schalten kurz den Strom für die Heizung aus.', tr: 'Kaloriferin elektriğini kısaca kapatıyoruz.' },
      { de: 'Dieses Teil ist defekt und muss ersetzt werden.', tr: 'Bu parça arızalı ve değiştirilmesi gerekiyor.' },
      { de: 'Die Anlage läuft jetzt wieder stabil und dicht.', tr: 'Sistem şimdi tekrar stabil ve sızdırmaz çalışıyor.' },
      { de: 'Ich prüfe noch den Wasserdruck und entlüfte die Heizkörper.', tr: 'Su basıncını kontrol edip peteklerin havasını alıyorum.' },
      { de: 'Wir brauchen ein Ersatzteil; ich melde mich mit dem neuen Termin.', tr: 'Yedek parça gerekiyor; yeni randevuyla haber vereceğim.' },
      { de: 'Bitte unterschreiben Sie hier kurz den Arbeitsbericht.', tr: 'Lütfen iş raporunu buradan kısaca imzalayın.' },
      { de: 'Haben Sie danach noch Fragen zur Bedienung?', tr: 'Bundan sonra kullanımla ilgili başka sorunuz var mı?' },
    ],
  },
  {
    id: 'cs-doctor',
    title: 'Doktor & Eczane',
    subtitle: 'Hızlı şikâyet anlatımı, rapor ve ilaç sorma',
    color: '#7C3AED',
    badge: 'SAĞLIK',
    lines: [
      { de: 'Ich habe seit drei Tagen Fieber und starke Schmerzen.', tr: 'Üç gündür ateşim ve şiddetli ağrım var.' },
      { de: 'Ich brauche eine Krankmeldung für meinen Arbeitgeber.', tr: 'İşverenim için hastalık raporu gerekiyor.' },
      { de: 'Ich bin gegen … allergisch.', tr: '… maddesine karşı alerjim var.' },
      { de: 'Wie oft am Tag muss ich dieses Medikament nehmen?', tr: 'Bu ilacı günde kaç kez almam gerekiyor?' },
      { de: 'Vor oder nach dem Essen?', tr: 'Yemekten önce mi sonra mı?' },
      { de: 'Gibt es ein günstigeres Medikament mit demselben Wirkstoff?', tr: 'Aynı etken maddeli daha uygun bir ilaç var mı?' },
      { de: 'Können Sie mir eine Überweisung zum Facharzt geben?', tr: 'Bana uzman doktora sevk verebilir misiniz?' },
      { de: 'Bitte schreiben Sie mir die Dosierung kurz auf.', tr: 'Lütfen kullanım dozunu kısaca yazabilir misiniz?' },
    ],
  },
  {
    id: 'cs-phone',
    title: 'Telefon & Randevu',
    subtitle: 'Arayıp randevu alma, erteleme ve bilgi sorma',
    color: '#D97706',
    badge: 'GÜNLÜK',
    lines: [
      { de: 'Guten Tag, mein Name ist … — ich habe eine kurze Frage.', tr: 'İyi günler, adım … — kısa bir sorum var.' },
      { de: 'Ich möchte meinen Termin leider verschieben.', tr: 'Randevumu maalesef ertelemek istiyorum.' },
      { de: 'Haben Sie nächste Woche vormittags etwas frei?', tr: 'Gelecek hafta öğleden önce boş yeriniz var mı?' },
      { de: 'Können Sie bitte etwas langsamer sprechen?', tr: 'Lütfen biraz daha yavaş konuşabilir misiniz?' },
      { de: 'Können Sie das bitte kurz buchstabieren?', tr: 'Bunu lütfen kısaca harf harf söyleyebilir misiniz?' },
      { de: 'Schicken Sie mir die Bestätigung bitte per E-Mail.', tr: 'Lütfen teyidi bana e-posta ile gönderin.' },
      { de: 'Ich rufe morgen noch einmal zurück.', tr: 'Yarın bir kez daha geri arayacağım.' },
      { de: 'Mit wem habe ich gesprochen? Vielen Dank!', tr: 'Kiminle görüştüm? Çok teşekkürler!' },
    ],
  },
  {
    id: 'cs-office',
    title: 'Kurum, Kargo & Fatura',
    subtitle: 'Gişede, teslimatta ve fatura itirazında hızlı kart',
    color: '#0369A1',
    badge: 'RESMÎ',
    lines: [
      { de: 'Ich möchte meinen Antrag heute hier abgeben.', tr: 'Başvurumu bugün burada teslim etmek istiyorum.' },
      { de: 'Bitte geben Sie mir eine Kopie mit Eingangsstempel.', tr: 'Lütfen bana teslim kaşeli bir kopya verin.' },
      { de: 'Welches Dokument fehlt genau?', tr: 'Tam olarak hangi belge eksik?' },
      { de: 'Ich bitte um einen schriftlichen Bescheid mit Begründung.', tr: 'Gerekçeli yazılı bir karar rica ediyorum.' },
      { de: 'Das Paket kam beschädigt an — bitte vermerken Sie das.', tr: 'Paket hasarlı geldi — lütfen bunu not edin.' },
      { de: 'Dieser Betrag wurde auf meinem Konto doppelt abgebucht.', tr: 'Bu tutar hesabımdan iki kez çekildi.' },
      { de: 'Ich brauche für diese Sache einen Dolmetscher.', tr: 'Bu iş için bir tercümana ihtiyacım var.' },
      { de: 'Darf ich mir bitte Ihren Namen und das Datum notieren?', tr: 'Adınızı ve tarihi not alabilir miyim?' },
    ],
  },
];
