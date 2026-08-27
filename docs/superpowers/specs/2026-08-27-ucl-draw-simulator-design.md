# UCL Kura Simülasyonu Tasarımı

## Amaç

2026/27 UEFA Champions League lig aşaması kurallarını kullanarak Galatasaray ve Fenerbahçe için hızlı, mobil öncelikli ve bağımsız bir kura deneyimi sunmak.

## Kapsam

- Kullanıcı önce Galatasaray, sonra Fenerbahçe için tek düğmeyle kura çeker.
- Her takım dört torbanın her birinden iki rakip alır; biri iç saha, biri deplasman olur.
- Türk takımları birbirleriyle eşleşmez.
- Bir takımın rakipleri arasında aynı yabancı ülkeden en fazla iki kulüp bulunur.
- Simülasyon yalnızca seçili Türk takımının sekiz rakibini üretir; 36 takımlık küresel fikstür oluşturmaz.
- Veriler UEFA'nın 26 Ağustos 2026 tarihinde açıkladığı resmî 2026/27 torbalarına dayanır.

## Deneyim

Tek sayfa üç durumda çalışır: Galatasaray kurası, Fenerbahçe kurası ve iki sonuç özeti. “Kurayı çek” eylemi sekiz rakibi kısa ve sıralı bir açılış animasyonuyla gösterir. Kullanıcı animasyonu beklemeden sonuçların tamamına erişebilir; azaltılmış hareket tercihi animasyonları kapatır. Son durumda “Yeniden çek” ile akış sıfırlanır.

## Görsel yön

Koyu lacivert bir “kura gecesi” zemini, şampanya altını vurgular ve takım aşamasında Galatasaray/Fenerbahçe renkleri kullanılır. İmza öğesi, sekiz eşleşmeyi bir stadyum ışık panosu gibi düzenleyen sonuç kartıdır. Arayüz UEFA'nın resmî ürünü gibi görünmez ve bağımsız simülasyon ibaresi taşır.

## Mimari

- `src/data/teams.js`: 36 takım, ülke ve torba verisi.
- `src/lib/draw.js`: saf ve test edilebilir kura üretimi ile doğrulama.
- `src/App.jsx`: akış durumu ve sayfa kompozisyonu.
- `src/components/DrawBoard.jsx`: kura eylemi ve sekiz sonuç.
- `src/styles.css`: responsive tasarım, hareket ve erişilebilirlik.

## Doğrulama

Vitest ile torba dağılımı, iç/deplasman dengesi, aynı ülke yasağı ve iki-rakip ülke sınırı test edilir. Üretim derlemesi ve mobil/masaüstü tarayıcı görünümü ayrıca kontrol edilir.
