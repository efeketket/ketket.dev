# Obsidian ile blog yönetimi

Obsidian'da `wiki/blog/blog-yazılarım` klasörünü kasa olarak aç. Komutları `wiki` dizininde çalıştır.

## Yaz ve önizle

Dosya adını başlık olarak kullan. Klasörlerdeki her seviye ve virgülle ayrılmış her ad bir kategori olur. Örneğin `Yazılım, Girişimcilik/İlk Ürünüm.md` iki kategoride listelenir. Yazıya doğrudan paragraf veya `##` ile başlayabilirsin. Başlığı metinde tekrar yazmana gerek yok.

```powershell
npm run preview-blog -- "İlk Ürünüm"
```

Komut, seçilen yazı henüz yayınlanmamış olsa bile onu yerel blog listesine ekler ve terminalde bağlantı yolunu gösterir. Aynı adlı dosyalar için kasaya göre tam yolu kullan. Dosyayı kaydettiğinde önizleme yenilenir. Önizlemeyi kapatmak için Ctrl+C kullan.

## Yayınla

1. Obsidian'ın Özellikler alanında `publish` adlı bir onay kutusu oluştur ve işaretle. Markdown kaynak görünümünde dosyanın en üstüne aşağıdaki bloğu eklemek de aynı işi yapar.

   ```yaml
   ---
   publish: true
   ---
   ```

2. Yerelde kontrol etmek için `npm start` çalıştır ve [blogu aç](http://localhost:3000/blog). Sunucu zaten çalışıyorsa Obsidian'da kaydetmen yeterli. Terminaldeki yayın sayısını kontrol et. Sunucuyu açmadan eşitlemek için `npm run sync-blog` kullan. `npm run build` da eşitleme yapar.
3. `blog/published/` altındaki değişiklikleri gözden geçir. Siteye göndermek istediğin güncellemeleri, görselleri ve varsa silinen dosyaları Git'e dahil et. Canlı site normal dağıtım süreciyle güncellenir.

**Obsidian kasası ve yerel önizlemeler Git dışında kalır.** Kasayı ayrıca yedekle. Kasanın bulunmadığı temiz kurulumlarda site depodaki yayın kopyalarını kullanır. Eşitlemeyi tüm yazıların bulunduğu asıl kasada yap. Eksik bir kasayla eşitleme yaparsan bulunamayan yazıların yayın kopyaları kaldırılır.

Yayından kaldırmak için `publish` işaretini kaldır veya `draft: true` ekle. Yeniden eşitle ve silinen kopyaları dağıtıma dahil et. Daha önce paylaşılan içerikler Git geçmişinde kalabilir.

## İsteğe bağlı özellikler

```yaml
---
publish: true
lang: tr
date: 2026-12-25
slug: ilk-urunum
description: İlk müşterimle görüşürken neler öğrendim?
cover: urun.png
coverAlt: Ürünün ilk sürümünden bir ekran görüntüsü
featured: true
tags: [Deneyim]
---
```

- Varsayılan dil Türkçe. İngilizce yazılar için `lang: en` kullan.
- `date` belirtilmezse yayına açık yazının ilk eşitlendiği İstanbul tarihi saklanır. Tarih zamanlama yapmaz.
- `slug` yoksa bağlantı dosya adından türetilir. Kategori değişiklikleri adresi etkilemez. Dosyayı yeniden adlandırırken eski adresi korumak için önce eski kısa adı `slug` olarak belirt. Başlığı dosyayı taşımadan `title` ile de değiştirebilirsin.
- `description` yoksa ilk paragraftan özet çıkar. Arama başlığı, özeti ve kategorileri tarar. `featured: true` yazıyı listede öne taşır.
- `tags` klasör kategorilerine ek konular tanımlar.

## İngilizce sürüm

Codex'e “Son blog yazımı İngilizceye hazırla” yazabilir veya `$ketket-blog-translate` becerisini çağırabilirsin. Çeviriyi Obsidian'da asıl yazının yanında bulacaksın. Türkçe dosyanın özelliklerini değiştirmen gerekmez.

İngilizce taslak için örnek özellikler

```yaml
---
publish: false
lang: en
translationOf: ilk-urunum
topicLabels:
  yazilim: Software
  girisimcilik: Entrepreneurship
---
```

`translationOf` Türkçe yazının `/blog/` sonrasındaki kısa adıdır. Çeviri kendi dosya adından ayrı bir bağlantı alır. Kategoriler ve varsayılan tarih asıl yazıdan gelir. `topicLabels` anahtarları kategori bağlantılarının son kısmıdır. Böylece iki dil aynı konu altında toplanır.

Türkçe yazı yayın listesindeyken İngilizce taslağı kontrol etmek için dosya adını kullan.

```powershell
npm run preview-blog -- "Being an Entrepreneur in the Age of AI" --port 3467
```

Önizlemede yazı başlığının sağ üstünden dili değiştirebilirsin. Normal sitede yalnızca yayındaki sürümler görünür. Kontrolün bitince İngilizce dosyadaki `publish` kutusunu işaretle ve `npm run sync-blog` çalıştır. İki sürümde birden değişiklik yaparsan ikisini birlikte eşitle. Asıl yazıyı yayından kaldıracaksan önce çeviriyi de yayından kaldır veya bağımsız bir yazı olması için `translationOf` alanını sil.

Blogdaki Tümü seçeneği tarayıcının diline öncelik verir. Çevirisi olmayan yazılar kendi dilinde kalır. TR ve EN filtreleri yalnızca seçilen dildeki yazıları gösterir. Dil tercihi bu tarayıcıda saklanır.

## Notlar, bağlantılar ve görseller

| Obsidian'da yazdığın | Blogda görünen |
| --- | --- |
| `## Bölüm` veya `### Alt bölüm` | İçindekiler bağlantısı |
| `[[Diğer Yazı]]` | Yayınlanmış bir yazıya bağlantı |
| `![[urun.png]]` | Yazı içi görsel |
| `==metin==` | Vurgu |
| `> [!NOTE]` veya `> [!TIP]` | Not veya ipucu kutusu. İçeriği alttaki satırlarda `>` ile yaz. |
| `%% kişisel not %%` | Metinden çıkarılan yorum |

Görselleri `_Görseller` klasörüne veya yazının yanına koy. PNG, JPG, JPEG, GIF, WebP ve AVIF desteklenir. Yalnızca kapak ve yazı içinde kullanılan yerel görseller kopyalanır. Dosya adları çakışırsa kasaya göre yolu belirt.

`_Özel`, `_Taslaklar`, `.obsidian` ve isimleri alt çizgi veya nokta ile başlayan diğer klasörlerdeki yazılar eşitleme ve önizleme dışında kalır. Önizlemek istediğin bir taslağı normal kategori klasörüne koy ve `publish` kutusunu boş bırak. Yayına açık bir yazının özel notlara bağlanması eşitlemeyi durdurur.

`blog/published` altındaki kopyaları elle düzenleme. Değişiklikleri Obsidian'daki asıl dosyada yap.
