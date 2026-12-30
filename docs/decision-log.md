# Saatli Maarif Takvimi — Karar ve İterasyon Günlüğü

Bu dosya, proje boyunca alınan tüm önemli kararları, araştırma bulgularını, yapılan hataları, görsel öz-denetim notlarını ve iyileştirme turlarını tarih sırasıyla kaydeder.

---

## Kayıt 1 — 30 Aralık 2026: Beyin Fırtınası ve Araştırma

### Bağlam ve Hedef
Kullanıcının İzmir'de kendi kişisel kullanımı için çocukluğundaki **Saatli Maarif Takvimi** nostaljisini yaşatacak, bilgisayar tarihini otomatik alan, önlü arkalı, gerçek gökyüzü ve doğru namaz vakitlerine sahip bir dijital takvim.

### Araştırma Bulguları
1. **Klasik Saatli Maarif Takvimi Anatomisi:**
   - Ön yüzde kırmızı-siyah matbaa baskısı, bordo mukavva başlık/saat amblemi, üstten tırtıllı koparma çizgisi, ortada iri rakamla Miladi tarih, üstte Hicri/Rumi karşılıkları ve halk takvimi notları, yanlarda vakit/güneş/ay cetvelleri, altta bebek isimleri ve kısa söz.
   - Arka yüzde tek renk siyah/kömür baskıyla tarihte bugün, yemek/pratik bilgiler, edebi metinler ve alıntılar.
2. **İzmir Namaz Vakitleri Doğruluğu:**
   - `adhan` kütüphanesindeki `CalculationMethod.Turkey()` parametreleri: Fecr `18°`, Yatsı `17°`, dakika ayarlamaları (`sunrise: -7`, `dhuhr: +5`, `asr: +4`, `maghrib: +7`). Diyanet'in resmi tablolarına çok yakın (~1–2 dk sapma olasılığı) ama resmi tablolar yerelleştirilmiş kapalı tablolar olduğu için mutlak doğruluk için **hibrit yaklaşım** seçildi: internet varken Diyanet İzmir resmi verisi önbelleğe alınır; çevrimdışı kalınırsa Diyanet açılı astronomik hesap devreye girer ve kaynak yaprakta şeffafça belirtilir.
   - Diyanet ikindi vakti için standart/Şafii `1x` gölge boyu esas alınır (Hanefi `2x` değil).
3. **Font Türkçe Karakter Desteği:**
   - **Space Grotesk:** Google Fonts üzerinden WOFF2 formatında tam Türkçe karakter (`ÇĞIİÖŞÜçğıiöşü`) ve değişken ağırlık (300–700) desteği doğrulanmış.
   - **Excalifont:** OFL-1.1 lisanslı, yerel olarak paketlenebilen el yazısı fontu; geçmişte bazı Latin Extended karakterlerde eksiklik tartışmaları olduğundan uygulama aşamasında otomatik Türkçe glif testi yapılacak ve eksik karakter çıkarsa yerel Türkçe uyumlu el yazısı yedek font eklenecek.

### Alınan Kararlar
- **Yaklaşım:** **Yaklaşım 1** — Yerel web uygulaması + Chromium `--app` bağımsız pencere kısayolu seçildi.
  - *Neden:* En yüksek kağıt/tipografi/SFX işçiliği ve Playwright ile ekran görüntülü görsel öz-denetim avantajı.
  - *Gelecek Notu:* Kullanıcı ileride **masaüstü widget'ı** olarak da kullanmak istiyor; `src/core/` tamamen arayüzden bağımsız kurulacak ve `?mode=widget` kompakt görünümü eklenecek.
- **Konum:** İzmir (`38.4237° K, 27.1428° D`, `Europe/Istanbul` / UTC+3, yaz saati yok).
- **Malzeme ve Renk:** Hafif grimtrak-sıcak **samanlı kağıt** dokusu (`#E4E0D5`–`#DAD6CA`), ön yüzde klasik kırmızı-siyah baskı, arka yüzde tek renk siyah/kömür baskı, üstte bordo mukavva başlık.
- **Tipografi:** Ana font **Space Grotesk**, kurşun kalem notu **Excalifont** + gerçek kuru grafit/kurşun kalem yazım dokusu.
- **Ses Efektleri (SFX):** Sentetik Web Audio gürültüsü yok; CC0/telifsiz SFX kütüphanelerinden **gerçek kağıt/takvim yaprağı koparma** ve **sayfa çevirme** kayıtları bulunup yerel paketlenecek.
- **Dil / Etiketleme:** `Evre`, `D/B` gibi kısaltmalar yok. Doğrudan `Yeni Ay`, `Büyüyen Hilal`, `İlk Dördün (Yarım Ay)`, `Büyüyen Şişkin Ay`, `Dolunay`, `Küçülen Şişkin Ay`, `Son Dördün (Yarım Ay)`, `Küçülen Hilal`, `Aydınlanma`, `Güneş Doğuşu`, `Güneş Batışı`, `Ay Doğuşu`, `Ay Batışı` kullanılacak.
- **Ritüel ve Kurallar:**
  - Koparılan/işaretlenen yapraklar **Saklanan Yapraklar Kutusu**'nda (arama ve filtreleme destekli) tutulur.
  - Sürpriz bozulmasın diye gelecek günler (`> bugün`) kilitli; geçmiş günler (`<= bugün`) açık.
  - Kişisel notlar ve arşiv için JSON yedek dışa/içe aktar özelliği eklenecek.
- **Eklenen Geleneksel Unsurlar:** Hicri ve Rumi tarih, Türk halk takvimi notları (cemre, Hıdırellez, fırtına günleri vb.) ve hibrit doğruluk garantili İzmir namaz vakitleri.
- **Çalışma Disiplini:** Kırmızı → yeşil TDD, Playwright görsel öz-denetim, çoklu ajan istişaresi ve bu günlükte kesintisiz kayıt tutma.

---

## Kayıt 2 — 30 Aralık 2026: Tasarım Dokümanı Bağımsız İncelemesi (Builder Check)

Bağımsız bir `Design Spec Reviewer` alt ajanı tasarım dokümanını inceledi ve planlama öncesinde netleştirilmesi gereken 5 kritik nokta bildirdi. Tümü aşağıdaki *Tasarımcı Kararları* ile dokümana işlendi (kullanıcı onay sırasında dilerse herhangi birini değiştirebilir):

1. **Diyanet `temkin` payı ve astronomik doğuş/batış farkı (~5–7 dk):** Sol sütun Diyanet vakitlerini, sağ sütun gerçek astronomik doğuş/batışı olduğu gibi koruyacak; sol sütun altında iki tanımı açıklayan kısa bir mikro not yer alacak.
2. **Ay evresi referans saati:** Her yaprağın arşivde de tutarlı kalması ve akşam sokağa çıkıp gökyüzüne bakma ritüeline uyması için varsayılan referans saati `21:00` TRT (`21:00 İzmir gökyüzü`) olarak belirlendi.
3. **366 günlük doğrulama ve telif/alıntı sınırı:** Kişisel yerel kullanım için Türk ve dünya edebiyatından kısa (1–3 cümle) yazar/kitap bilgili alıntılar serbest; doğrulanmamış alıntı/olay eklenmeyecek, isteğe bağlı kaynak referansı alanı desteklenecek.
4. **Tekrarsızlık ve arama kapsamı:** Yemekler (366), kitap alıntıları (366), ön yüz günün sözleri (366) ve kız/erkek bebek isimleri (366 + 366) yıl boyunca tekrarsız olacak; arama indeksi ön yüz günün sözünü, bebek isim anlamlarını ve halk takvimi notlarını da kapsayacak.
5. **`?mode=widget` biçimi:** İlk sürümde ~320×420 px kompakt kart (tarih + Hicri/Rumi, ay SVG + Türkçe adı + %, güneş doğuş/batış, sıradaki namaz vakti, tam yaprak bağlantısı); varsayılan opak samanlı kağıt, gelecekteki masaüstü bindirmeleri için `?bg=transparent` desteği.

---

## Kayıt 3 — 30 Aralık 2026: İskelet, Gerçek CC0 SFX, Çekirdek Motor (Kırmızı→Yeşil TDD)

### Gerçekleştirilen Adımlar
- **Uygulama Planı:** `docs/superpowers/plans/2026-12-30-saatli-maarif-takvimi.md` oluşturuldu.
- **Canlı API Doğrulaması:** `https://ezanvakti.emushaf.net/vakitler/9560` (İzmir Merkez, Diyanet kaynaklı) uç noktasının `HTTP/2 200` ve `access-control-allow-origin: *` ile çalıştığı canlı doğrulandı.
- **Gerçek CC0 Ses Efektleri:** Sentetik beyaz gürültü yerine **BigSoundBank** stüdyo kayıtları indirildi ve `ffmpeg` ile `-55dB` sessizlik kırpma + loudness normalizasyonu yapılarak MP3 ve OGG olarak paketlendi:
  - `paper-tear.{mp3,ogg}` — *Torn paper #2* (Joseph Sardin & Axeline T., 0.57s, 48 kHz, CC0)
  - `page-flip.{mp3,ogg}` — *Turned Page* (David Greck, 0.41s, 48 kHz, CC0)
- **Kırmızı→Yeşil TDD Yakalaması (Rumi Yılbaşı):** İlk test çalıştırmasında `date.test.ts` içinde geleneksel Rumi yılının `1 Mart` (14 Mart Miladi) tarihinde döndüğü yakalandı (`2026-03-10` → `25 Şubat 1441`, `2026-03-14` → `1 Mart 1442`). Aynı anda `folkCalendar.ts` içinde `1 Kanunusani` tarihi `01-13` yerine doğru karşılığı olan `01-14`'e düzeltildi.
- **Test Durumu (Çekirdek + Varlıklar + Ses + Widget):** Tüm testler kırmızıdan yeşile geçti (`35/35` çekirdek + varlık testi, `6/6` ses ve widget testi).
- **366 Günlük Türkçe Veri Seti:** Çakışmaları önlemek için ayrık bebek ismi baş harf kovaları, ayrık bölgesel yemek temaları ve ayrık yazar havuzlarıyla **6 paralel alt ajan** (`Months 01-02` … `Months 11-12 Curator`) görevlendirildi. Bugünün (`12-30`) yaprağına kullanıcının çocukluk anıları özellikle yerleştirildi: *Hünkar Beğendi*, *Ece*, *Yiğit*. `09-09` gününe *İzmir'in Kurtuluşu (1922)* eklendi.

---

## Kayıt 4 — 30 Aralık 2026: 366 Günlük Veri Doğrulama ve İçerik Denetimi

- İlk tam birleştirme sonrasında benzersizlik testi (`contentIntegrity.test.ts`) **33 çapraz ay yemek adı çakışması** yakaladı; 33'ü de yöresel Anadolu/Ege mevsim yemekleriyle değiştirilerek 366/366 tekrarsız hale getirildi (`52/52` test yeşil).
- Bağımsız **Turkish Content & Fact Auditor** alt ajanı tüm 12 aydan seçilen 32 günü denetledi. Bulunan ve düzeltilen kritik maddeler:
  - **Tarih hassasiyeti:** `01-01` (Jül Sezar *diktatör*), `03-08` (Yıldırım Bayezid vefat zamanlaması), `03-27` (*Dünya Tiyatro Günü* tekil), `04-23` (Cervantes/Shakespeare Jülyen-Gregoryen farkı), `05-03` (Kolomb Jamaika'yı 3 Mayıs'ta gördü, 5 Mayıs'ta karaya çıktı), `06-21` (Zonguldak/Adapazarı & *Ankara Devlet Konservatuvarı Tatbikat Sahnesi*), `07-09` (Sicilya gece hava indirmesi), `10-29` (628 sayılı yasa **19 Nisan 1925**).
  - **Mutfak tutarlılığı:** `02-07` (*Suluköfte* eksik malzemeler), `07-24` (*Kabak Sinkonta* kışlık balkabağı olduğu için yazlık *Zeytinyağlı Kabak Çiçeği Kızartması* / sakız kabağı yemeğiyle güncellendi), `10-29` (*Fıstıklı Kuzu Kapama* + defne yaprağı), `12-05` (*Malatya Analı Kızlı* kıyma iç harcı adımı), `12-17` (*Fırında Ayvalı Kuzu İncik* tekrarı giderildi), `12-30` (*Hünkar Beğendi* kış mevsimi için közlenmiş kavanoz notu).
  - **Edebi atıflar:** `01-01` (Tanpınar *Saatleri Ayarlama Enstitüsü* gerçek cümlesi), `02-14` (*Kürk Mantolu Madonna* tam metin alıntı), `02-29` (Yahya Kemal *Deniz Türküsü*), `06-05` (*yaylaların esintisi*), `09-09` (*Attilâ İlhan*, *Ayrılık Sevdaya Dahil*), `12-11` (*Başıboş Kuşlar / Stray Birds*), `12-30` (*Küçük Prens* alıntısı).
  - **Yazım / isim anlamları:** `01-12` (*Âmine*), `04-11`/`04-23` (*blenderdan*), `05-19` (*Ilgar*), `11-10` (*Uygur*).

---

## Kayıt 5 — 30 Aralık 2026: Görsel Öz-Denetim (1. ve 2. İterasyon)

### 1. İterasyon Bulguları (Kendi Gözlerimiz + `Visual & Print Design Critic` Alt Ajanı)
- **İyi olanlar:** Bordo mukavva ve sıcak mürekkep paleti, arka yüzde ters geçen hayalet gün numarası (`30`), **Excalifont**'un tüm Türkçe karakterleri (`ÇĞIİÖŞÜçğıiöşüÂÎÛâîû`) yerel yedek bile gerekmeden kusursuz çizmesi, kuzey yarım küre ay evre geometrisi ve canlı Diyanet İzmir vakitleri (`21 Recep 1448`, `06:53–19:29`).
- **Düzeltilenler:**
  1. Düzensiz tekrarlayan nokta gradyanları kaldırıldı; yerine organik SVG samanlı kağıt lifleri + anizotropik `#samanli-grain` filtresi getirildi.
  2. Parlak mavi sistem emojileri (`🔊`) ve kırılgan Unicode simgeler (`✂`, `↻`, `☆`) tek renk çizgi **SVG ikonlarla** (`Icons.tsx`) değiştirildi.
  3. `MoonPhaseSvg` içindeki çift/kaymış krater hatası giderildi; tek hizalı ve aydınlık/karanlık yarım küreye ayrı kırpılmış yumuşak maria katmanı eklendi.
  4. Pirinç klipsin üstündeki yaldızlı çerçeve kesilmesi düzeltildi, klips altına **gerçekçi yarım daire tırtıllı koparma dişleri** açıldı, saat amblemine kurma kolu (crown stem) eklendi, alttaki kağıt bloğu yamuk görünümden kurtarılıp **kalan gün sayısına göre incelen düz kesilmiş istife** (`--stack-depth`) dönüştürüldü.
  5. SaaS tarzı baskın kırmızı butonlar **ıstampa mürekkepli çerçeveli düğmelere** çekildi; `Namaz Vakitleri` sütunundaki boşluk *Sıradaki vakit* satırıyla dengelendi; sağ sütundaki kutucuklar ve `Anlık bak` çerçevesi sade noktalı çizgilere çevrildi; `Bekleyen yaprak` uyarısı *"Geçmiş günlerden..."* olarak düzeltildi.
  6. Arka yüz kurşun kalem notunda tarayıcının `//` boyutlandırma tutamacı kapatıldı, çizgilerle metin kayması sıfırlandı, grafit yer değiştirme bulanıklığı azaltıldı (`scale: 0.34`).
  7. Saklanan Yapraklar Kutusu'nda `Koparık` etiketi `KOPARILMIŞ` oldu; rozetler **ıstampa damgalarına** dönüştürüldü; `(JSON)` teknik ifadesi sadeleştirildi.
  8. `04-narrow-window.png` gerçek dar ekran boyutunda (`440×920`) yeniden çekildi ve mobil başlık/düğme akışı düzeltildi.
  9. **Kullanıcı tercihi korundu:** Tüm tipografik iyileştirmeler kullanıcının seçtiği **Space Grotesk** fontu korunarak yapıldı.

### 2. İterasyon Bulguları (7 Güncel PNG İncelendi)
- **İyi olanlar:** Samanlı kağıt dokusu, tırtıllı koparma çizgisi, pirinç donanım, çizgi SVG ikonlar, hizalı ay mariaları, `ÂÎÛâîû` dahil eksiksiz Excalifont, çizgiye tam oturan kuru 2B grafit notu, ıstampa damgalı arşiv kartları, sade `320px` widget ve `440px` dar görünüm beklenen sıcak nostalji seviyesine ulaştı.
- **Son rötuşlar:** Tam sayfa ekran görüntüsünde alt şeritte dikiş oluşturmaması için `body` sabit arka plan ayarı kaldırılıp `.app-shell::before` katmanı `position: absolute` yapıldı; `12-30` tarihindeki düz tırnak (`"`) tipografik `”` ile değiştirildi.

---

## Kayıt 6 — 30 Aralık 2026: Son Bağımsız İnceleme ve Kapanış Doğrulaması

`Final Code & Spec Reviewer` alt ajanı tüm depoyu tasarım dokümanına karşı denetledi. Yakalanan ve kırmızı→yeşil regresyon testleriyle kapatılan hatalar:
1. **`PencilNote` yazarken boşluk/yeni satır yutulması:** `setLeafNote` her tuş vuruşunda `trim()` yaptığı için kontrollü `<textarea>` sondaki boşluğu/enter'ı siliyordu. Ham boşluk/satır sonu korunarak düzeltildi; yalnızca tamamen boş notlar siliniyor.
2. **`scripts/launch-desktop.sh` arka plan sunucusu sızıntısı:** `exec chromium` nedeniyle `EXIT` tuzağı çalışmıyordu; `exec` kaldırıldı.
3. **Bugünün yaprağı koparıldıktan sonra arşivden bugüne tıklanınca açılmaması:** `handleSelectDate` içine `!isTodayTorn(archive, today)` kontrolü eklendi.
4. **Geçersiz takvim tarihleri (`2026-02-30`, `2026-13-45`):** `isValidDateKey` ile `Date.UTC` gidiş-dönüş doğrulaması eklendi.
5. **Çevrilmiş yaprağın gizli yüzüne klavyeyle odaklanılması:** Aktif olmayan yüze `aria-hidden` ve `inert` eklendi.
6. **Eski arşiv tarihlerinde gereksiz Diyanet API isteği:** 2 günden eski tarihlerde ağ çağrısı atlanarak doğrudan çevrimdışı astronomik hesaba düşülüyor.
7. **Yaşam döngüsü & erişilebilirlik:** `DEFAULT_NOW_PROVIDER` sabitlendi, `WidgetBootstrap` 30 saniyelik yenileme zamanlayıcısı aldı, `MoonPhaseSvg` kimlikleri `useId()` oldu, `URL.revokeObjectURL` 1 sn ertelendi, koparma zamanlayıcısı unmount'ta temizlendi, `icon.svg` ölü elemanı temizlendi, `.pencil-note-wrap` bütünüyle `-0.25°` eğilerek satır çizgileriyle yazı hizası korundu.

Tüm kontroller (`typecheck`, `vitest`, `vite build`, `playwright test`, `bash -n`) sıfır hatayla geçti ve proje kullanıma hazır.

---

## Kayıt 7 — 30 Aralık 2026: Çoklu Platform Masaüstü Başlatıcıları (Linux, macOS, Windows)

### Karar
Kullanıcı isteğiyle **1. yol** (Node.js tabanlı ortak masaüstü başlatıcı + her işletim sistemi için yerel çift tıklanabilir betikler ve kısayol kurucular) seçildi.

### Yapılanlar
- **Ortak çekirdek (`scripts/desktop-launcher.mjs` + `.d.ts`):** Harici paket gerektirmeyen yerleşik Node `http` statik sunucusu (dizin dışına çıkış / path traversal korumalı, doğru MIME tipli), platforma göre Chromium ailesi algılama (Windows: Edge → Chrome → Brave → `cmd start`; macOS: Chrome → Edge → Brave → Chromium → `open`; Linux: `chromium` → `chromium-browser` → `google-chrome` → `microsoft-edge` → `brave-browser` → `xdg-open`), ve Playwright için platform bağımsız tarayıcı yolu algılama.
- **Ortak başlatıcı (`scripts/launch-desktop.mjs`, `npm run desktop`):** `dist/` yoksa otomatik derler, `127.0.0.1` üzerinde uygun portu açar (4173 doluysa boş porta geçer), pencereyi bağımsız modda (`--app=... --window-size=980,960`) açar ve Windows/macOS'ta tarayıcı devredip erken kapanırsa yerel sunucuyu `Ctrl+C`'ye kadar ayakta tutar.
- **Platform betikleri:**
  - Windows: `scripts/launch-windows.bat`, `scripts/install-windows-shortcut.ps1`
  - macOS: `scripts/launch-macos.command`, `scripts/install-macos-app.sh`
  - Linux: `scripts/launch-desktop.sh` ortak Node başlatıcıya bağlandı.
- **Test araçları:** `playwright.config.ts` ve `scripts/capture-screenshots.mjs` içindeki sabit `/usr/bin/chromium` yolu `resolvePlaywrightExecutablePath()` ile değiştirildi.
- **Kırmızı → Yeşil TDD:** `tests/scripts/desktopLauncher.test.ts` (7 test) önce kırmızıda doğrulandı, ardından yeşile döndürüldü.

---

## Kayıt 8 — 30 Aralık 2026: Kullanıcı Görsel ve Metin İnce Ayarları

1. Arayüzün dört noktasında (`WallBackboard`, `TopToolbar`, `BackLeaf`, `WidgetView`) `"Saatli Maarif"` ifadesi **`"Saatli Maarif Takvimi"`** olarak güncellendi; alt başlık tekrar olmaması için `"İzmir · Halk ve Gökyüzü"` yapıldı.
2. Sağ sütundaki süre alanının üstüne **`"GÜN UZUNLUĞU"`** başlığı eklendi.
3. Sol sütundaki `"Diyanet · İzmir"` / `"Astronomik Hesap · İzmir"` etiketi kaldırıldı; yalnızca açıklama cümlesi bırakıldı.
4. `scripts/capture-screenshots.mjs` başka bir yerel uygulamayla çakışmaması için `4179` portuna alındı.
5. Tüm değişiklikler kırmızı → yeşil TDD (`App.test.tsx`, `calendar.spec.ts`), `vite build`, 4/4 Playwright E2E ve 4 güncel Retina ekran görüntüsünün (`01`, `02`, `04`, `05`) tek satır sığma/düzen incelemesiyle doğrulandı.
