---
name: ketket-blog-translate
description: "Efe’nin ketket.dev blogunda Türkçe bir Obsidian yazısının İngilizce sürümünü hazırla veya güncelle. 'Son blog yazımı İngilizceye hazırla' gibi isteklerde, adı verilen blog dosyalarında ve sohbette paylaşılan blog metinlerinde kullan."
---

# Ketket blog çevirisi

## Kaynağı bul

Kullanıcının verdiği metni veya dosyayı esas al. “Son yazım” için `wiki/blog/published/*/index.md` içindeki Türkçe asılları yayın tarihine göre sırala. İlgili kaynağı `wiki/blog/blog-yazılarım/` altında dosya adı veya `slug` üzerinden eşleştir. Aynı tarihteki adaylar ayırt edilemiyorsa başlıklarını sor. Özel klasörleri tarama. Üretilen dosyaya veya Türkçe asla yazma.

Kullanıcı metni doğrudan sohbette verdiyse mevcut yazıyla eşleştirmeye çalış. Karşılığı yoksa İngilizce taslağı sohbette ver. Dosyaya bağlamak için eksik başlık veya kategoriyi belirt. Yayınlanmamış aslı kendiliğinden yayına açma.

## Efe’nin sesini koru

Önce yazının tamamını oku. Anlatıcının nerede okurla konuştuğunu, şaka yaptığını, tereddüt ettiğini ve kendine döndüğünü belirle. Sade, doğal İngilizce kullan. Birinci tekil şahsı, mütevazı tonu ve kısa cümlelerle gelen vurguyu koru. Örneğin “Üstelik halen daha yok.” kendi başına “I still don’t.” olabilir. Yazı boyunca tekrar eden bir imgeyi her geçtiği yerde tanınabilir kıl. “Masadan kalkmak” için “get up from your desk” kapanışa kadar taşınabilir.

Kişisel tahminleri kesin verilere dönüştürme. Yeni başarılar, çıkarımlar, iddialar veya pazarlama dili ekleme. Ürün adlarını, sayıları, bağlantı hedeflerini, kodu, bölüm sırasını, paragraf ayrımlarını ve Markdown vurgularını koru. İfadede anlamı değiştirecek bir belirsizlik varsa teslim mesajında Türkçe ifadeyi ve seçtiğin yorumu belirt. Özel Obsidian yorumlarını çeviriye taşıma.

## İngilizce kopyayı hazırla

Aslın yanına İngilizce başlıklı bir Markdown dosyası yaz. Önce aynı `translationOf` değerine sahip sürümü ara. Varsa o dosyayı güncelle, elle yapılan düzeltmeleri ve kalıcı adresini koru. Yayındaki çeviriyi revize ederken kullanıcı yayına almayı istemediyse mevcut sürüme dokunmadan ayrı bir taslak hazırla.

```yaml
---
publish: false
lang: en
translationOf: ilk-urunum
description: How I found my first customer and what I learned from that conversation.
topicLabels:
  yazilim: Software
  girisimcilik: Entrepreneurship
---
```

`translationOf` için asıl yazının üretilen `slug` değerini kullan. `topicLabels` anahtarlarını asıl yazının etiket adreslerinden baştaki eğik çizgiyi çıkararak al. Önceki çevirilerde aynı kategori için kullanılan İngilizce adı tercih et. Açıklamayı metne özgü yaz. Kapak varsa dosya adını koruyup alternatif metni çevir. Tarih otomatik gelir. Yeni taslağı kullanıcı açıkça yayınlamanı istemedikçe `publish: false` bırak.

## Kontrol et

Türkçe ve İngilizce metni bölüm bölüm karşılaştır. Ürün adlarını, rakamları, paragrafları, anlamı ve vurguları denetle. Aslı yayındaysa `wiki` dizininde `npm run preview-blog -- "İngilizce dosya adı"` ile yerelde dene. Normal sunucu açıksa önizleme için boş bir port kullan. Tek kartı, iki yönde dil geçişini ve taslak durumunu doğrula. Önizleme eşitleme de yapar, diğer yazıların yayın ayarlarını değiştirme. Sonuçta dosyayı, varsa önizleme adresini ve inceleme gerektiren noktaları paylaş.
