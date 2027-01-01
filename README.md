# KökDil

[KökDil’i aç](https://wsrakr.github.io/kokdil/) · [GitHub](https://github.com/wsrakr/kokdil)

KökDil, Türkçe konuşanların İngilizce kelimeleri Latince ve Yunanca kökler üzerinden öğrenmesine yardımcı olur. Örneğin **spect** «bakmak» köküdür: **in** + **spect** «içine bakmak» fikrini verir; *inspect* İngilizcede «incelemek, denetlemek» demektir.

## Özellikler

- **Ana sayfa:** Vadesi gelmiş tekrarlar, günlük seri ve en az bir kez yanıtlanan kelimelerin oranı.
- **Kök kütüphanesi:** 71 kök ailesi, 400 kelime, Türkçe ve İngilizce arama, etiketli ve tıklanabilir parçalar, örnek cümleler ve tarayıcı destekliyorsa telaffuz.
- **Çalış:** Önce kelime ve parçalar, ardından anlam ve örnekler. Yeni kart 1. kutudan başlar. Doğru yanıtta bir üst kutuya çıkar, yanlış yanıtta 1. kutuya döner. Kutuların tekrar aralıkları **1, 2, 4, 8 ve 16 gün**. Vadesi gelen kartlar önce gösterilir. Günde en çok 10 yeni kart açılır ve kota, kart ilk gösterildiğinde düşer. Gün sınırı cihazın yerel takvimine göre belirlenir.
- **Quiz:** Kök anlamı, parçalardan anlam çıkarma ve Türkçe anlama uyan kelimeyi seçme. Kelime soruları, yeterli sayıda kelime Çalış ekranında görüldükten sonra quiz’e eklenir. Yanlış yanıttan sonra parçalı açıklama gösterilir. Quiz yanıtları günlük seriye katkıda bulunur; kart kutularını değiştirmez.
- **Ayarlar:** Açık/koyu tema, JSON yedeği alma ve geri yükleme, onaylı ilerleme sıfırlama. İlerleme ve tema `localStorage` içinde kalır. Hesap, sunucu, veritabanı veya API anahtarı gerekmez.

## Yerel kurulum

Node.js 22.12 veya üzeri (CI: Node.js 24) ve npm gerekir.

```sh
git clone https://github.com/wsrakr/kokdil.git
cd kokdil
npm ci
npm run dev
```

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Vite geliştirme sunucusunu başlatır. |
| `npm run lint` | ESLint ve katı TypeScript denetimini çalıştırır. |
| `npm run test` | Vitest ve React Testing Library testlerini çalıştırır. |
| `npm run build` | Statik dosyaları `dist/` klasörüne derler. |
| `npm run preview` | Önceki üretim derlemesini önizler; yerel varsayılan yol `/kokdil/`dir. |

React Router `HashRouter` kullanır. Örneğin `/#/kokler/spect` adresindeki `#/kokler/spect` bölümü tarayıcıda işlenir; sunucu yönlendirmesi gerekmez.

## Yeni kök ekleme

1. `src/data/roots.json` dizisine yeni bir nesne ekle. Benzersiz, kalıcı bir `id` seç (`scrib-script` gibi); kök varyantlarını `root` içinde ` / ` ile ayır. `origin` alanına dili ve kaynak biçimi, `meaningTr` alanına doğal Türkçe karşılığı yaz.
2. `words` dizisine en az beş farklı İngilizce kelime ekle. Her kayıt `word`, `parts`, `meaningTr`, `hintTr`, `example` ve `exampleTr` alanlarını içerir. Kelime başka bir ailede zaten varsa aileler arasında yeniden kullanma.
3. Her parçada `text`, `type` (`prefix`, `root`, `suffix`) ve `meaningTr` alanlarını doldur. Parçaların yazımı sırayla birleştiğinde `word` ile birebir aynı olmalı. Örneğin `inspect` için `in` (ön ek, «içine») ve `spect` (kök, «bakmak»).
4. Kökeni etimoloji sözlüğünden kontrol et. Yazımı benzeyen ama başka köklerden gelen sözcükleri veya yazımda güvenle ayrıştıramadığın kelimeleri ekleme. `hintTr` ile parçalardan bugünkü anlama geçişi açıkla; değişime uğrayan biçimleri belirt. İngilizce örneğin Türkçe çevirisini de ekle.
5. `npm run test` çalıştır. Testler alanları, tekrarları, parça birleşimini ve kayıt sayılarını denetler; **etimolojiyi doğrulamaz**.

Parçalama, bugünkü İngilizce yazımı üzerinden hazırlanmış bir öğrenme yardımıdır. Örneğin *benefit* sözcüğünde görülen `fit`, modern İngilizce *fit* fiiliyle ilgili değildir. *Spectacle* ve *pedestrian* gibi örneklerde son parça birden fazla tarihsel unsurun İngilizce yazımdaki karşılığını birlikte gösterir. Kaynak örnekleri: [benefit](https://www.etymonline.com/word/benefit), [spectacle](https://www.etymonline.com/word/spectacle), [pedestrian](https://www.etymonline.com/word/pedestrian), [manumit](https://www.etymonline.com/word/manumit), [senescence](https://www.etymonline.com/word/senescence).

Yeni ailelerin araştırmasında Peter Smith’in [Latince](https://human.libretexts.org/Bookshelves/Languages/Book%3A_Greek_and_Latin_Roots%3A_Part_I_-_Latin_(Smith)) ve [Yunanca](https://human.libretexts.org/Bookshelves/Languages/Book%3A_Greek_and_Latin_Roots%3A_Part_II_-_Greek_(Smith)) kök kitapları ile Online Etymology Dictionary kullanıldı. Yazımı veya bugünkü anlamı yanıltıcı olabilen kayıtlardan bazıları: [accept](https://www.etymonline.com/word/accept), [proceed](https://www.etymonline.com/word/proceed), [equator](https://www.etymonline.com/word/equator), [photogenic](https://www.etymonline.com/word/photogenic), [empathy](https://www.etymonline.com/word/empathy) ve [monopoly](https://www.etymonline.com/word/monopoly). Örneğin *monopoly* içindeki `poly`, *polygon* içindeki «çok» anlamındaki `poly` ile aynı kökten gelmez.

## GitHub Pages yayını

Bu repo için **Settings → Pages → Build and deployment → Source → GitHub Actions** seçilidir. Bir çatala kurarken aynı ayarı kendi reponda bir kez yap.

`.github/workflows/pages.yml`, `main` dalına her gönderimde kurulum, lint, test ve derleme adımlarını çalıştırıp `dist/` klasörünü yayınlar. Akış elle de başlatılabilir. `vite.config.ts`, derleme `base` değerini GitHub’ın `GITHUB_REPOSITORY` ortam değişkenindeki repo adına göre belirler; yerel üretim derlemesinde varsayılan `/kokdil/` kullanılır. `<kullanıcı>.github.io` adlı site repoları için taban yol `/` olur.

## Lisans

[MIT](LICENSE)
