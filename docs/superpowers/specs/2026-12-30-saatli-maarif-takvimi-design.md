# Saatli Maarif Takvimi — Tasarım Dokümanı

**Tarih:** 30 Aralık 2026  
**Durum:** Taslak — Gözden geçirme ve onay bekleniyor  
**Konum Varsayılanı:** İzmir, Türkiye (`38.4237° K, 27.1428° D`, zaman dilimi `Europe/Istanbul` / TRT UTC+3, yaz saati yok)

---

## 1. Amaç ve Ruh

Bu proje, tamamen kişisel kullanım için geliştirilen dijital bir **Saatli Maarif Takvimi**dir. Amaç; yalnızca bugünün tarihini göstermek değil, çocukluk yıllarında evlerin duvarında asılı duran o takvimlerin sıcaklığını, şaşkınlığını ve günlük ritüelini İzmir'deki günlük hayata geri getirmektir:

- Sabah kalkınca dünün yaprağını koparıp **saklama kutusuna** kaldırmak,
- *"Bugün hünkar beğendi önermişler!"* diye günün yemeğine ve basit tarifine bakmak,
- *"Kız olursa Ece, erkek olursa Yiğit..."* gibi bebek ismi önerilerini ve anlamlarını okumak,
- Gece dışarı çıkıp gökyüzüne baktığında yapraktaki **hilal, yarım ay veya dolunay** çiziminin ve doğuş-batış saatlerinin gerçek gökyüzüyle birebir örtüştüğünü görmek,
- Kitaplardan alıntıları ve tarihte bugün olaylarını okuyup, isterse yaprağın arkasına **kurşun kalemle** küçük bir anı notu düşmek.

## 2. Hedefler, Kapsam Dışı ve Kaçınılacaklar

### Hedefler
- Bilgisayarın yerel tarihini otomatik okumak ve gece yarısı geçişini uygulama açıkken de sorunsuz yakalamak.
- İzmir koordinatları için çevrimdışı, yüksek hassasiyetli **güneş ve ay hareketleri** ile **güneş doğuş-batış** hesaplaması sunmak.
- **İzmir namaz vakitlerini** uydurma/kabaca tahmin olmadan doğru göstermek (internet varken Diyanet kaynaklı resmi vakitleri önbelleğe alma, çevrimdışıyken Diyanet açılarıyla astronomik hesaplama ve şeffaf kaynak etiketi).
- Ön yüz ve arka yüzü olan, **samanlı kağıt** dokulu, üstten tırtıllı koparma çizgili ve bordo mukavva başlık destekli gerçekçi bir takvim yaprağı tasarlamak.
- Gerçek kaydedilmiş **kağıt koparma** ve **sayfa çevirme** ses efektleri (SFX) ile dokunsal bir deneyim sunmak (kapatılabilir).
- Arka yüzde **Excalifont** ve **kurşun kalem efekti** ile tarihe bağlı kişisel notlar alabilmek.
- **366 günlük** (`01-01` – `12-31`, `29 Şubat` dahil) özgün, doğrulanmış, tekrarsız Türkçe içerik havuzu (tarihte bugün, kız/erkek bebek isimleri, yemek önerisi ve basit tarifi, kitaplardan alıntı, halk takvimi notları).
- Linux masaüstünde tarayıcı çubuğu olmadan bağımsız pencere gibi açılan kısayol (`chromium --app`) sağlamak.
- Çekirdek hesaplama/veri katmanını arayüzden temizce ayırarak ileride **masaüstü widget'ı** eklemeye hazır mimari kurmak.
- Tüm özellikler için **kırmızı → yeşil TDD** testleri, gerçek tarayıcı ekran görüntüleriyle **görsel öz-denetim** ve yaşayan **karar/iterasyon günlüğü** (`docs/decision-log.md`) sürdürmek.

### Kapsam Dışı (İlk Sürümde Yok)
- Çok kullanıcılı hesap sistemi, bulut senkronizasyonu veya sosyal paylaşım özellikleri.
- Genel amaçlı yapılacaklar listesi, hatırlatıcı veya Google Calendar entegrasyonu.
- İlk sürümde yerel masaüstü duvar kağıdı widget'ı (Conky / Eww / masaüstü ortamı eklentisi) — **gelecek aşama olarak not edilmiştir**; mimari bu genişlemeye hazır kurulacaktır.
- Mobil uygulama mağazası paketlemesi.

### Kaçınılacaklar (Anti-Hedefler)
- Tahmini, uydurma veya gökyüzüyle çelişen ay/güneş/namaz vakitleri göstermek.
- `Evre`, `D/B` gibi soğuk ve teknik kısaltmalar kullanmak.
- Yapay, tekrar eden veya uydurulmuş kitap alıntıları ve tarihte bugün maddeleri kullanmak.
- Gerçek kağıt sesi yerine sentetik beyaz gürültüyle (Web Audio noise) yapay yırtılma sesi üretmek.
- Modern, bembeyaz, steril SaaS kart görünümüne kaymak; takvimin matbaa ve samanlı kağıt ruhunu kaybetmek.

## 3. Kısıtlar ve Çalışma Ortamı

- **İşletim Sistemi ve Araçlar:** Linux masaüstü; Node.js v26+, npm ve `/usr/bin/chromium` mevcuttur.
- **Çevrimdışı Öncelikli (Offline-First):** Tüm fontlar (`Space Grotesk`, `Excalifont` ve gerekirse eksik Türkçe glifleri tamamlayan yerel el yazısı yedek fontu), kağıt dokuları, ses dosyaları, 366 günlük Türkçe içerik ve astronomi motoru uygulama içinde yerel olarak paketlenecektir. İlk açılıştan ve ağ olmadan yapılan kullanımlardan tam verim alınır.
- **Kalıcı Yerel Depolama:** Koparılan yaprak durumu, saklanan/işaretlenen yapraklar, kurşun kalem notları, ses tercihi ve önbelleklenmiş Diyanet İzmir namaz vakitleri tarayıcının yerel depolamasında (`localStorage` / `IndexedDB`) tutulur. Kişisel notların kaybolmaması için tek tıkla **JSON yedek dışa aktar / içe aktar** özelliği sunulur.
- **Zaman Dilimi:** Kullanıcı İzmir'de yaşadığı ve Türkiye yaz saati uygulaması kullanmadığı için tüm güneş, ay ve namaz vakitleri `Europe/Istanbul` (UTC+3) olarak gösterilir.

## 4. Değerlendirilen Yaklaşımlar ve Seçilen Yaklaşım

| Yaklaşım | Artıları | Ödünleşimleri | Karar |
| --- | --- | --- | --- |
| **1. Yerel Web Uygulaması + Masaüstü Penceresi Kısayolu (`chromium --app` / PWA)** | Samanlı kağıt dokusu, tipografi, ön/arka çevirme, koparma animasyonu ve gerçek SFX için en yüksek görsel/işitsel incelik. Playwright ile ekran görüntüsü alıp görsel öz-denetim yapmaya çok elverişli. Sıfır Electron şişkinliği. | Masaüstü duvar kağıdına doğrudan yapışık değildir; kısayoldan kendi bağımsız penceresinde açılır. | **Seçildi** |
| **2. Tam Bağımsız Masaüstü Uygulaması (Electron / Tauri)** | Sistem tepsisi ve masaüstü bildirimi gibi işletim sistemi entegrasyonları kolaydır. | Electron yüksek boyut ve bellek tüketir; Tauri ek sistem bağımlılıkları gerektirir; geliştirme ve görsel test döngüsü daha ağırdır. | Elenmiştir |
| **3. Masaüstü Duvar Kağıdı Widget'ı (Conky / Eww vb.)** | Fiziksel duvar takvimine en yakın masaüstü konumu. | Ön/arka çevirme, gerçekçi koparma, arşiv kutusu ve zengin tipografi ciddi ölçüde kısıtlanır; masaüstü ortamına sıkı bağımlıdır. | Gelecek aşama (mimari hazır tutulacak) |

**Seçim Gerekçesi:** Kullanıcının onayıyla Yaklaşım 1 seçilmiştir. Çekirdek hesaplama ve veri katmanı arayüzden tamamen ayrı kurgulandığı ve kompakt `?mode=widget` görünümü desteklendiği için, ileride hafif bir masaüstü widget'ı eklemek çekirdeği yeniden yazmadan mümkün olacaktır.

## 5. Ürün, Görsel, Tipografi ve Ses Tasarımı

### 5.1 Malzeme ve Renk Paleti
- **Samanlı Kağıt (Ana Yaprak Zemini):** Hafif grimtrak-sıcak, ağartılmamış geleneksel takvim kağıdı tonları (`#E4E0D5` – `#DAD6CA`). Yalnızca düz renk değil; ince organik lifler, çok hafif benekler, ince hamur kâğıdı greni ve hafif kenar gölgesi içerir.
- **Tırtıllı Koparma Kenarı ve Alt Blok Kalınlığı:** Yaprağın üst kenarında gerçekçi perfore/tırtıllı koparma çizgisi; yaprağın altında bekleyen diğer günlerin katman kalınlığını hissettiren hafif kâğıt istifi gölgesi.
- **Bordo Mukavva Başlık / Taşıyıcı:** Klasik Saatli Maarif Takvimi duvar kartonunu çağrıştıran koyu bordo/vişne tonları (`#5E1418` – `#74191E`), "SAATLİ MAARİF TAKVİMİ" başlığı, sade nostaljik saat amblemi ve metal askı klipsi detayı.
- **Ön Yüz Mürekkep Renkleri:** Geleneksel matbaa kırmızısı (`#9E1B1B` / `#AE2222` — ay adı, özel gün vurguları, çizgi başlıkları, hafta sonu/bayram vurgusu) ve koyu kömür/matbaa siyahı (`#1E1D1B`).
- **Arka Yüz Mürekkep Renkleri:** Orijinal arka yüz geleneğine sadık kalarak tek renk koyu kömür/siyah matbaa baskısı (`#23221F`), ince samanlı kağıt dokusu ve ön yüzdeki baskının çok hafif, gözü yormayan ters geçiş hissi.
- **Kurşun Kalem Notu Rengi:** Doğal grafit tonu (`#3F3F3C` – `#4C4C48`).

### 5.2 Tipografi
- **Ana Yaprak Fontu — Space Grotesk:** Yerel olarak paketlenecek `.woff2` dosyası. Türkçe karakter desteği (`ÇĞIİÖŞÜçğıiöşü`) ve hizalı rakam (`tabular-nums`) desteği doğrulanmıştır; samanlı kağıt ve klasik kırmızı-siyah paletle birleşerek hem çağdaş hem sıcak bir karakter verir.
- **Kurşun Kalem Notu Fontu — Excalifont:** SIL OFL-1.1 lisanslı `Excalifont-Regular.woff2` dosyası yerel olarak paketlenecektir. Derleme/test aşamasında Türkçe karakter kapsamı (`ÇĞIİÖŞÜçğıiöşü`) otomatik doğrulanacaktır; eksik glif tespit edilirse **yalnızca eksik karakterler için** görsel dokusu uyumlu, yerel paketlenmiş Türkçe destekli bir el yazısı yedek fontu devreye girer.
- **Gerçek Kurşun Kalem Efekti:** Not alanı yalnızca el yazısı fontu kullanmakla kalmaz; SVG gürültü/gren maskesi veya dokulu arka planla hafif kuru grafit dokusu, kağıdın liflerine hafifçe sinen mürekkep opaklığı, çok doğal ve hafif bir el yazısı eğimi (`-0.6°` – `0.6°` aralığında deterministik hafif açı) ve ince satır/kenar çizgileriyle gerçekten kurşun kalemle yazılmış hissi verir.

### 5.3 Gerçek Ses Efektleri (SFX)
- Sentetik Web Audio gürültü üretimi **kesinlikle kullanılmayacaktır**.
- Açık lisanslı (CC0 / ticari-kişisel ücretsiz) SFX kütüphanelerinden (ör. Freesound CC0, Mixkit, Pixabay) **gerçek kağıt/takvim yaprağı koparma** ve **yumuşak sayfa çevirme** kayıtları bulunup kırpılacak, ses seviyesi dengelenecek ve yerel olarak paketlenecektir.
- Kullanılan ses dosyalarının kaynak ve lisans bilgileri depoda `docs/assets-attribution.md` (veya `public/audio/ATTRIBUTION.md`) dosyasında tutulacaktır.
- Arayüzde sade bir **ses aç/kapa** düğmesi yer alır; tercih yerel depolamada saklanır. Tarayıcı otomatik oynatma kısıtlarına uygun olarak ses yalnızca kullanıcı etkileşimleriyle tetiklenir.

### 5.4 Ön Yüz Düzeni ve Sade Türkçe Etiketler
Ön yüz ferah, dengeli ve tek bakışta okunur olacak şekilde tasarlanır:

1. **Üst Bant:** Yıl, **Ay Adı** (büyük ve kırmızı), Haftanın Günü, **Hicri Tarih**, **Rumi Tarih** ve o güne denk gelen bir **Halk Takvimi** olayı varsa (cemre düşmesi, Hıdırellez, zemheri, erbaîn, hamsin, fırtına günleri, mevsim dönümleri, resmi/dini günler) onun kısa notu.
2. **Sol Sütun — İzmir Namaz Vakitleri:** İmsak, Güneş, Öğle, İkindi, Akşam, Yatsı. Altında küçük ve şeffaf bir kaynak göstergesi:
   - Çevrimiçi Diyanet verisi kullanılıyorsa: `Diyanet · İzmir`
   - Çevrimdışı astronomik hesaplama kullanılıyorsa: `Astronomik Hesap · İzmir`
3. **Orta Odak Alanı:** Çok büyük ve dengeli **Gün Rakamı** (`tabular-nums`), altında gün adı (ör. *Çarşamba*) ve o güne özgü kısa bir vecize/atasözü veya mevsim cümlesi.
4. **Sağ Sütun — Güneş ve Ay (İzmir):** Hiçbir teknik veya anlaşılmaz kısaltma (`Evre`, `D/B` vb.) **kullanılmaz**. Tüm başlıklar duru ve sıcak Türkçedir:
   - *Güneş Doğuşu* / *Güneş Batışı* (`SS:DD`)
   - *Gün Uzunluğu* (ör. `9 saat 33 dakika`) ve günlük değişim (`Dünden 1 dakika uzun`, `Dünden 1 dakika kısa` veya `Dünle aynı`)
   - Kuzey yarım küre / İzmir bakış açısına göre doğru çizilmiş astronomik **SVG Ay Evresi** görseli (doğru aydınlık/karanlık yarı yönü ve aydınlanma oranıyla)
   - Tam ve anlaşılır Türkçe ay evresi adı:
     - *Yeni Ay*
     - *Büyüyen Hilal*
     - *İlk Dördün (Yarım Ay)*
     - *Büyüyen Şişkin Ay*
     - *Dolunay*
     - *Küçülen Şişkin Ay*
     - *Son Dördün (Yarım Ay)*
     - *Küçülen Hilal*
   - *Aydınlanma*: `%62` gibi açık ifade
   - *Ay Doğuşu* / *Ay Batışı*: O takvim gününde doğmuyorsa veya batmıyorsa belirsiz tire yerine doğrudan `Bugün doğmuyor` / `Bugün batmıyor` yazısı
5. **Alt Şerit — Bebek İsmi Önerileri:** *Kız İsmi* ve *Erkek İsmi* önerisi (her biri kısa, doğru Türkçe anlamıyla).
6. **Etkileşim Düğmeleri:**
   - **Arka Yüzü Çevir** (klavye kısayolu: `F` veya `Boşluk`)
   - **Yaprağı Kopar** (günlük koparma ve saklama kutusuna gönderme; bugünün yaprağı için *Sakla / Kopar* durumu net gösterilir)
   - Üst/kenar sade kontroller: **Saklanan Yapraklar Kutusu**, **Ses Aç/Kapa**, **Yedekle / Geri Yükle**.

### 5.5 Arka Yüz Düzeni
Tek renk kömür/siyah klasik matbaa baskısıyla rahat okuma sunar:

1. **Başlık Şeridi:** Tam tarih (ör. *30 Aralık 2026, Çarşamba*) ve sade `SAATLİ MAARİF` ibaresi.
2. **Tarihte Bugün:** Yıl + kısa, canlı ve doğrulanmış 2–4 tarihsel olay (Türkiye, dünya ve özellikle ara ara İzmir'den köşe taşları).
3. **Günün Yemeği ve Basit Tarifi:** Mevsime uygun bir Türk/Ege ev yemeği (ör. Hünkar Beğendi, Zeytinyağlı Enginar, Tarhana Çorbası vb.), mevsim/hazırlama süresi bilgisi, kısa malzeme listesi ve 3–5 sade adım.
4. **Kitaplardan Alıntı:** Türk ve dünya edebiyatından doğrulanmış gerçek alıntı, altında yazar ve kitap adı.
5. **Kurşun Kalem Notu:** Excalifont ve grafit dokulu, o tarihe (`YYYY-AA-GG`) bağlı düzenlenebilir kişisel not alanı. Yazılan her şey otomatik olarak yerel depolamaya kaydedilir ve Saklanan Yapraklar Kutusu'nda o yaprağın üzerinde görünmeye devam eder.
6. **Alt Şerit:** *Ön Yüze Dön* düğmesi ve *Özel Olarak Sakla (Yıldızla/İşaretle)* seçeneği.

### 5.6 Tarih Akışı, Koparma Ritüeli ve Saklanan Yapraklar Kutusu
- **İlk Açılış:** Kullanıcı uygulamayı ilk kez açtığında doğrudan bilgisayarın tarihine göre **bugünün yaprağı** ile karşılaşır.
- **Sonraki Günler:** Kullanıcının bir önceki gün (veya birkaç gün) koparmadığı yapraklar varsa, açılışta en üstte duran koparılmamış yaprak görünür; kullanıcı ister tek tek koparıp bugüne gelir, ister birden fazla gün biriktiyse **"Bugüne Kadar Kopar ve Sakla"** kısayoluyla hepsini saklama kutusuna aktarıp bugüne ulaşır.
- **Gelecek Günler Kuralı:** Çocukluktaki sürpriz hissini korumak için `> bugün` tarihli gelecek yapraklar **kilitlidir** ve açılamaz. `<= bugün` tarihli tüm geçmiş yapraklar ise serbestçe gezilebilir (ön ve arka yüzüyle).
- **Bugünün Yaprağını Koparma / Saklama:** *(Tasarımcı kararı)* Bugünün yaprağı da istenirse koparılıp saklama kutusuna kaldırılabilir; bu durumda duvarda *"Bugünün yaprağını sakladınız — yarın yeni yaprak hazır olacak"* mesajı ve son saklanan yaprağa/kutuya hızlı dönüş bağlantısı görünür. Ayrıca istenirse bugünün yaprağı duvarda asılı kalırken de **Sakla** işaretiyle arşivde öne çıkarılabilir.
- **Saklanan Yapraklar Kutusu (Arşiv):**
  - Koparılmış ve özel olarak işaretlenmiş yaprakları tarih sırasıyla (en yeni üstte) sunar.
  - Filtreler: *Tümü*, *Yalnızca İşaretlediklerim*, *Notlu Yapraklar*.
  - Tam metin arama: yemek adı/malzeme, kız/erkek bebek ismi, kitap alıntısı/yazar, tarihte bugün olayları ve kişisel kurşun kalem notları içinde arama.
  - Herhangi bir yaprağa tıklandığında o günün gerçek astronomik ve takvim verisiyle **ön ve arka yüzü** eksiksiz görüntülenir ve kurşun kalem notu okunup güncellenebilir.
- **Gece Yarısı Geçişi:** Uygulama açıkken tarih değişirse, kullanıcı isterse o anki yaprağını bozmadan üstte nazik bir *"Yeni gün başladı — bugünün yaprağına geç"* uyarısı gösterilir.
- **Yıl / Artık Yıl Yönetimi:** Tüm yıllar desteklenir; astronomi, namaz vakitleri, Hicri ve Rumi tarihler doğrudan gerçek `YYYY-AA-GG` tarihinden hesaplanır. İçerik havuzu `AA-GG` anahtarıyla 366 gün (`02-29` dahil) olarak çalışır; artık olmayan yıllarda `02-29` atlanır.

## 6. Mimari ve Gelecekteki Widget'a Hazırlık

```text
src/
├── core/                  # DOM/arayüzden tamamen bağımsız saf TypeScript çekirdek
│   ├── date.ts            # Yerel tarih, YYYY-AA-GG, gelecek gün kilidi, Hicri & Rumi dönüşümleri
│   ├── folkCalendar.ts    # Türk halk takvimi (cemreler, Hıdırellez, zemheri, mevsim/bayramlar)
│   ├── astronomy.ts       # İzmir güneş doğuş/batış, gün uzunluğu farkı, ay evresi & doğuş/batış
│   ├── prayerTimes.ts     # Diyanet önbellek + çevrimdışı Diyanet-açılı astronomik hesap
│   ├── contentStore.ts    # 366 günlük içerik erişimi, doğrulama ve arama indeksi
│   ├── archiveStore.ts    # Koparma, saklama, kurşun kalem notu ve JSON yedekleme mantığı
│   └── types.ts           # Ortak veri tipleri
├── data/                  # Yerel, çevrimdışı 366 günlük doğrulanmış Türkçe veri modülleri
├── assets/                # Yerel Space Grotesk, Excalifont (+ yedek), kağıt dokuları, CC0 SFX
├── ui/                    # Ön/arka yaprak, koparma animasyonu, kurşun kalem notu, saklama kutusu
└── widget/                # ?mode=widget kompakt görünümü (gelecekteki Linux widget köprüsü için)
```

- **Gelecekteki Masaüstü Widget Notu:** `src/core/` modülleri tarayıcı veya React bağımlılığı içermez; ileride bir masaüstü widget'ı (ör. Electron/Tauri mini pencere, webview tabanlı masaüstü bileşeni veya CLI beslemeli Conky/Eww betiği) aynı çekirdeği ya da `?mode=widget` görünümünü doğrudan kullanabilir.
- **Masaüstü Başlatıcısı:** Depo içinde Linux için yerel sunucuyu ayağa kaldırıp `chromium --app=http://localhost:...` ile bağımsız pencere açan bir başlatma betiği ve isteğe bağlı `.desktop` kısayol şablonu yer alacaktır.

## 7. Veri Kaynakları ve Doğruluk Garantisi

- **Güneş ve Ay Astronomisi:** `astronomy-engine` kütüphanesi (NASA/JPL efemeris düzeyinde doğruluk, tamamen çevrimdışı, İzmir koordinatları: `38.4237° K, 27.1428° D`, rakım `25 m`).
- **Namaz Vakitleri:**
  - Çevrimiçi katman: CORS uyumlu, güvenilir ve ücretsiz bir **Diyanet kaynaklı İzmir namaz vakti API**si (uygulama planlaması sırasında canlı doğrulanarak seçilecek) aylık/yıllık olarak çekilir ve yerel depolamada önbelleklenir.
  - Çevrimdışı yedek katman: `adhan` kütüphanesi `CalculationMethod.Turkey()` parametreleriyle İzmir koordinatlarında çalıştırılır (**önemli not:** Diyanet ikindi vakti için standart/Şafii `1x` gölge boyunu esas alır, Hanefi `2x` değil). Her iki kaynak arasındaki sapma gerçek Diyanet İzmir tablolarına karşı testle doğrulanır.
  - Yaprakta hangi kaynağın aktif olduğu her zaman açıkça etiketlenir.
- **Hicri ve Rumi Takvim:** Bilgisayarın yerel tarihinden deterministik ve test edilmiş dönüşüm (İngiliz/Intl `islamic-umalqura` veya Diyanet'le uyumlu doğrulanmış kütüphane + standart 13 günlük Gregoryen-Rumi farkı kontrolü ve Türkiye özel gün/bayram eşleştirmesi).
- **366 Günlük Özgün Türkçe İçerik:** 12 aylık modüllere bölünmüş, `01-01` – `12-31` arası eksiksiz ve doğrulanmış veri:
  - Hiçbir gün boş alan içermez.
  - Günün yemekleri ve kitap alıntıları 366 gün boyunca **tekrarsız** olur; yemekler İzmir/Ege iklimine ve mevsimlere uygun seçilir.
  - Tarihte bugün ve kitap alıntıları gerçek ve doğrulanmış kaynaklardan derlenir; tereddüt edilen alıntı veya tarihler doğrulanmadan eklenmez.

## 8. Test Stratejisi (Kırmızı → Yeşil TDD), Görsel Öz-Denetim ve Karar Günlüğü

1. **Birim ve Entegrasyon Testleri (Vitest — Önce Kırmızı):**
   - İzmir güneş doğuş/batış, gün uzunluğu, günlük fark, ay evresi adlandırması, aydınlanma yüzdesi, kuzey yarım küre SVG yönü ve *"Bugün doğmuyor/batmıyor"* sınır durumları.
   - Diyanet İzmir namaz vakitleri sıralaması (`İmsak < Güneş < Öğle < İkindi < Akşam < Yatsı`), önbellek okuma/yazma, ağ hatasında çevrimdışı geri dönüş ve kaynak etiketi doğruluğu.
   - Hicri/Rumi dönüşüm doğruluğu ve halk takvimi tarihleri (cemreler, Hıdırellez, gündönümü/ekinoks).
   - 366 günlük veri bütünlüğü: tam 366 gün (`02-29` dahil), sıfır boş alan, sıfır yinelenen yemek veya kitap alıntısı, geçerli Türkçe UTF-8 karakterler ve kaynak/yazar alanlarının doluluğu.
   - Tarih ve arşiv kuralları: ilk açılış, koparılmamış geçmiş günlerin birikmesi, *"Bugüne Kadar Kopar ve Sakla"*, gelecek gün kilidi, kurşun kalem notu kalıcılığı, arama ve JSON yedek dışa/içe aktar.
   - Font Türkçe glif doğrulaması (`Space Grotesk` ve `Excalifont` içinde `ÇĞIİÖŞÜçğıiöşü` kontrolü).
   - Gerçek SFX ses dosyalarının varlığı ve yüklenebilirliği.
2. **Uçtan Uca ve Görsel Öz-Denetim (Playwright + Headless Chromium):**
   - Ön yüz, arka yüz, farklı ay evreleri (yeni ay, büyüyen hilal, ilk dördün, dolunay, son dördün), koparma/saklanmış durum, kurşun kalem notu, Saklanan Yapraklar Kutusu ve `?mode=widget` görünümü için otomatik ekran görüntüleri alınır.
   - Her iterasyondan sonra alınan ekran görüntüleri **kendi gözlerimizle incelenir**; *"burası iyi oldu, ama şurada tipografi/boşluk/kontrast/doku şu şekilde iyileşebilir"* notları `docs/decision-log.md` dosyasına dürüstçe yazılır ve kusursuza yakın hissedilene kadar düzeltme döngüsü sürdürülür.
3. **Yaşayan Karar Günlüğü (`docs/decision-log.md`):**
   - Alınan her önemli karar, reddedilen alternatifler, karşılaşılan hatalar, test sonuçları ve görsel eleştiri/iyileştirme turları tarih sırasıyla kaydedilir.
4. **Çoklu Ajan İstişaresi:**
   - Uygulama aşamasında bağımsız alt ajanlarla 366 günlük içerik doğrulaması, görsel tasarım/estetik eleştirisi ve kod kalitesi gözden geçirmesi yapılır.

## 9. Uygulayıcıya Bırakılan Teknik Kararlar

- Ön yüz araç zinciri seçimi (Vite + React + TypeScript veya Vite + saf TypeScript — test edilebilirlik ve dokunsal animasyon açısından en temiz olanı seçilecek).
- Çevrimiçi Diyanet İzmir namaz vakitleri için en güvenilir, ücretsiz ve CORS uyumlu uç noktanın canlı doğrulanarak seçilmesi ve yenileme süresi (aylık/yıllık önbellek).
- `Excalifont` Türkçe glif kontrolünde eksik harf çıkarsa kullanılacak yerel, ücretsiz/OFL lisanslı, el yazısı karakteri uyumlu yedek font seçimi.
- Gerçek CC0/telifsiz kağıt koparma ve sayfa çevirme SFX kayıtlarının seçilmesi, kırpılması ve ses seviyesi normalizasyonu.
- 366 günlük içeriğin 12 aylık modül yapısına bölünmesi ve arama indeksinin oluşturulması.
- Hicri ve Rumi dönüşümleri için kullanılan kesin yöntemin doğrulanması.
- `.desktop` kısayol şablonu ve yerel sunucu başlatma betiği ayrıntıları (Linux'ta hangi port ve arka plan yönetim şekli kullanılacağı).

---

*Bu doküman onaylandığında bir sonraki adım ayrıntılı uygulama planını (`writing-plans`) oluşturmaktır.*
