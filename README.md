# Saatli Maarif Takvimi — İzmir

Çocukluk evlerinin duvarındaki o sıcak **Saatli Maarif Takvimi** nostaljisini İzmir'deki günlük hayata geri getirmek için hazırlanmış, çevrimdışı öncelikli dijital takvim.

## Özellikler

- **Gerçek zaman ve gökyüzü:** Bilgisayarın yerel tarihini okur; İzmir (`38.4237° K, 27.1428° D`, UTC+3) için **güneş doğuş/batış**, gün uzunluğu farkı ve **ay evresi / doğuş-batış** hesaplamalarını çevrimdışı astronomi motoruyla (`astronomy-engine`) yapar.
- **Doğru namaz vakitleri:** İnternet varken Diyanet kaynaklı İzmir vakitlerini önbelleğe alır (`Diyanet · İzmir`); çevrimdışıyken Diyanet açılarıyla (`adhan`, Şafii `1x` gölge boyu) hesaplar (`Astronomik Hesap · İzmir`).
- **Sade Türkçe gökyüzü etiketleri:** Kısaltma yok (`Yeni Ay`, `Büyüyen Hilal`, `İlk Dördün (Yarım Ay)`, `Dolunay`, `Son Dördün (Yarım Ay)`, `Ay Doğuşu`, `Ay Batışı`, `Bugün doğmuyor`, `Bugün batmıyor`).
- **Ön yüz ve arka yüz:** Samanlı kağıt dokusu, bordo mukavva başlık, üstten tırtıllı koparma çizgisi, **Space Grotesk** ana dizgi, arka yüzde **Tarihte Bugün**, **Günün Yemeği ve Basit Tarifi**, **Kitaplardan Alıntı** ve **Excalifont** grafit **Kurşun Kalem Notu**.
- **Gerçek kağıt sesleri (SFX):** CC0 lisanslı gerçek kağıt koparma ve sayfa çevirme stüdyo kayıtları (`public/audio/ATTRIBUTION.md`).
- **Saklanan Yapraklar Kutusu:** Koparılan/işaretlenen yaprakları saklar; Türkçe duyarlı arama, filtreleme ve **JSON yedekle/geri yükle** sunar. Gelecek günler sürpriz bozulmasın diye mühürlüdür.
- **İleride masaüstü widget'ı için hazır:** Kompakt görünüm için `?mode=widget` (saydam zemin için `?mode=widget&bg=transparent`).

## Komutlar

```bash
npm install          # Bağımlılıkları kur
npm run dev          # Geliştirme sunucusu
npm run build        # Üretim derlemesi
npm test             # Birim, veri bütünlüğü ve arayüz testleri (Vitest)
npm run test:e2e     # Uçtan uca tarayıcı testleri (Playwright + Chromium)
npm run typecheck    # TypeScript tip kontrolü
```

## Masaüstü Penceresi Olarak Başlatma (Linux, macOS ve Windows)

Tüm işletim sistemlerinde çalışan tek ortak komut (yalnızca Node.js kurulu olması yeterlidir):

```bash
npm run desktop
```

### Linux
```bash
./scripts/launch-desktop.sh             # Masaüstü penceresinde başlat
./scripts/install-desktop-shortcut.sh   # Uygulama menüsüne kısayol ekle
```

### macOS
- Finder'dan [scripts/launch-macos.command](scripts/launch-macos.command) dosyasına çift tıklayın (Chrome, Edge, Brave veya Chromium varsa bağımsız pencere olarak, yoksa varsayılan tarayıcıda açılır).
- `~/Applications/Saatli Maarif Takvimi.app` kısayolu oluşturmak için:
```bash
./scripts/install-macos-app.sh
```

### Windows
- Dosya Gezgini'nden [scripts/launch-windows.bat](scripts/launch-windows.bat) dosyasına çift tıklayın (Edge, Chrome veya Brave varsa bağımsız pencere olarak açılır).
- Masaüstü ve Başlat Menüsü kısayolu oluşturmak için PowerShell'de çalıştırın:
```powershell
powershell -ExecutionPolicy Bypass -File scripts\install-windows-shortcut.ps1
```

## Karar ve İterasyon Günlüğü

Tasarım süreci, test sonuçları, görsel öz-denetim notları ve iyileştirmeler [docs/decision-log.md](docs/decision-log.md) dosyasında tutulmaktadır.
