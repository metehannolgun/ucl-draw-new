# UCL Tahmin Odası Tasarımı

## Amaç

Mevcut 2026/27 UCL kura simülatörünü, dört kişilik özel WhatsApp grubu için ortak bir tahmin odasına dönüştürmek. Her kullanıcı Galatasaray ve arayüzde “Eşşekbahçe” adıyla gösterilen Fenerbahçe'nin toplam 16 lig aşaması maçı için beklediği puanı seçer, tahminlerini tek seferde kesinleştirir ve maçlar oynandıkça grup sıralamasını görür.

## Kaynak ve eşleşmeler

Başlangıç verisi UEFA'nın 27 Ağustos 2026 tarihli resmî lig aşaması kura sonuçlarına dayanır.

### Galatasaray

- İç saha: Barcelona, Aston Villa, Feyenoord, Stuttgart
- Deplasman: Paris, Sporting CP, Lille, AEK Athens

### Fenerbahçe / “Eşşekbahçe”

- İç saha: Liverpool, Roma, Villarreal, Slavia Praha
- Deplasman: Atlético Madrid, Aston Villa, Shakhtar Donetsk, LASK

UEFA maç tarihlerini yayımladığında maç kayıtlarına ayrıca tarih ve saat eklenebilir; ilk sürüm rakip ve saha bilgisiyle çalışır.

## Kullanıcı deneyimi

### Odaya katılma

- WhatsApp grubunda tahmin edilmesi zor, oda kodu içeren tek bağlantı paylaşılır.
- Kullanıcı ilk girişte görünen adını yazar.
- Supabase Auth tarayıcıda görünmez bir anonim oturum oluşturur; kullanıcı şifre, PIN veya üyelik ekranı görmez.
- Odaya en fazla dört farklı anonim kullanıcı katılabilir.
- Aynı tarayıcı sonraki ziyaretlerde aynı üyeyi hatırlar.
- Oda doluysa beşinci kullanıcıya açık bir hata ve grup yöneticisine başvurma yönlendirmesi gösterilir.

### Tahmin oluşturma

- Galatasaray ve “Eşşekbahçe” sekmelerinde sekizer gerçek maç gösterilir.
- Her maçta rakip logosu, rakip adı, iç saha/deplasman ve `0`, `1`, `3` seçenekleri bulunur.
- Kullanıcı 16 seçimin tamamını yapmadan kesinleştirme düğmesi etkinleşmez.
- Seçimler kesinleştirmeden önce yalnızca aynı cihazın `localStorage` alanında taslak olarak tutulur. Sayfa yenilenirse taslak korunur.
- Özet ekranı iki takımın tahminlerini ve beklenen toplam puanlarını gösterir.
- “Tahminleri kesinleştir” eylemi ikinci bir onay ister ve 16 tahmini tek bir atomik işlemle Supabase'e kaydeder.
- Başarılı kayıt sonrasında tahminler kalıcı olarak kilitlenir; kullanıcı veya oda üyesi bunları düzenleyemez.
- Kayıt başarısız olursa tahminler kilitlenmez, yerel taslak korunur ve tekrar deneme sunulur.

### Tahmin gizliliği

- Kullanıcı kendi 16 tahminini kesinleştirene kadar diğer üyelerin maç seçimlerini ve toplam tahminlerini göremez.
- Kesinleştirdikten sonra dört kişinin tahmin karşılaştırmasına erişebilir.
- Henüz göndermeyen üyeler yalnızca “Tahmin bekleniyor” durumuyla görünür.

### Gerçek sonuç ve liderlik

- Oda üyesi oynanan maç için Galatasaray/Fenerbahçe'nin aldığı gerçek puanı `0`, `1` veya `3` olarak manuel girer.
- Gerçek sonuç değişikliği, yanlış girişleri azaltmak için onay penceresi gerektirir.
- Girilen veya değiştirilen gerçek sonuç tüm oda üyelerine anlık yansır.
- Kullanıcı tahmini gerçek puanla aynıysa bir doğru tahmin kazanır.
- Liderlik önce doğru tahmin sayısına göre sıralanır.
- Eşitlikte, sonuçlanmış maçlarda kullanıcının tahmini toplam puanı ile gerçek toplam puan arasındaki mutlak farkı küçük olan öne geçer.
- Bu değerler de eşitse daha erken kesinleştiren kullanıcı üstte gösterilir.
- Henüz sonucu girilmeyen maçlar doğruluk ve eşitlik hesabına katılmaz.

## Ekran yapısı

### 1. Katılım ekranı

Oda başlığı, dört kişilik doluluk göstergesi, isim alanı ve “Odaya katıl” eylemi.

### 2. Tahmin ekranı

Takım sekmeleri, maç kartları, tamamlanma göstergesi, iki takım için beklenen toplam ve özet adımına geçiş.

### 3. Kesinleştirme özeti

On altı seçimin salt okunur özeti, takım toplamları, geri dönme ve geri alınamaz “Tahminleri kesinleştir” eylemi.

### 4. Grup karşılaştırması

Mobilde kullanıcı kartları; masaüstünde maç bazlı karşılaştırma tablosu. Kullanıcının kendi tahminleri kesinleşmeden seçim değerleri gösterilmez.

### 5. Gerçek sonuçlar ve liderlik

Oynanan maçlar için manuel puan seçimi, sonuçlanmış maç sayısı, doğru tahmin sayıları ve eşitlik bozucu farklar.

## Görsel yön

Mevcut koyu lacivert “kura gecesi” kimliği korunur. Kura topu ve rastgele seçim sahnesi kaldırılır; yerine kompakt maç listeleri, takım sekmeleri ve puan seçim kontrolleri gelir. Galatasaray güncel beş yıldızlı arma, Fenerbahçe ise kullanıcının istediği üç yıldızlı arma ve “Eşşekbahçe” görünen adıyla sunulur. Arayüz mobile-first, klavye erişilebilir ve azaltılmış hareket tercihiyle uyumludur.

## Teknik mimari

### İstemci

- Vite + React yapısı korunur.
- Sabit eşleşmeler `src/data/matches.js` içinde tutulur.
- Oda/üyelik akışı, tahmin formu, karşılaştırma ve liderlik ayrı bileşenlere bölünür.
- Puanlama ve sıralama saf fonksiyonlarla hesaplanır.
- Supabase istemcisi yalnızca anonim oturum, RPC çağrıları ve Realtime abonelikleri için kullanılır.

### Supabase tabloları

#### `rooms`

- `id uuid primary key`
- `join_code text unique not null`
- `title text not null`
- `max_members smallint not null default 4 check (max_members = 4)`
- `created_at timestamptz not null default now()`

#### `room_members`

- `room_id uuid references rooms(id)`
- `user_id uuid references auth.users(id)`
- `display_name text not null`
- `joined_at timestamptz not null default now()`
- Birleşik primary key: `(room_id, user_id)`
- Oda içinde büyük/küçük harf duyarsız görünen ad benzersizliği

#### `matches`

- `id text primary key`
- `team_id text not null check (team_id in ('galatasaray', 'fenerbahce'))`
- `opponent_id text not null`
- `venue text not null check (venue in ('home', 'away'))`
- `matchday smallint null`
- `kickoff_at timestamptz null`

#### `prediction_submissions`

- `room_id uuid references rooms(id)`
- `user_id uuid references auth.users(id)`
- `submitted_at timestamptz not null default now()`
- Birleşik primary key: `(room_id, user_id)`; ikinci gönderimi veritabanı seviyesinde engeller

#### `predictions`

- `room_id uuid references rooms(id)`
- `user_id uuid references auth.users(id)`
- `match_id text references matches(id)`
- `predicted_points smallint not null check (predicted_points in (0, 1, 3))`
- Birleşik primary key: `(room_id, user_id, match_id)`
- Update ve delete politikası bulunmaz

#### `match_results`

- `room_id uuid references rooms(id)`
- `match_id text references matches(id)`
- `actual_points smallint not null check (actual_points in (0, 1, 3))`
- `updated_by uuid references auth.users(id)`
- `updated_at timestamptz not null default now()`
- Birleşik primary key: `(room_id, match_id)`

## Sunucu işlemleri ve güvenlik

- `join_room(join_code, display_name)` RPC'si oda kodunu doğrular, anonim kullanıcıyı odaya ekler ve dört kişilik sınırı yarış koşullarına karşı transaction içinde uygular.
- `submit_predictions(room_id, predictions_json)` RPC'si kullanıcının oda üyesi olduğunu, tam 16 benzersiz maç bulunduğunu ve bütün değerlerin `0/1/3` olduğunu doğrular. Submission ve predictions kayıtlarını tek transaction içinde oluşturur; daha önce gönderim varsa reddeder.
- RLS, oda üyelerinin yalnızca üye oldukları odanın üyelerini, sonuçlarını ve gönderilmiş tahminlerini okumasına izin verir.
- Tahmin satırlarında doğrudan insert/update/delete kapalıdır; yalnızca `submit_predictions` RPC'si yazabilir.
- Sonuç upsert işlemi yalnızca ilgili odanın üyelerine açıktır.
- Oda kodu URL'de yer alır ancak doğrudan veritabanı kimliği olarak kullanılmaz.
- Supabase service-role anahtarı hiçbir zaman istemciye veya Vercel kaynaklarına eklenmez.

## Realtime ve hata durumları

- `room_members`, `prediction_submissions`, `predictions` ve `match_results` değişiklikleri Supabase Realtime ile dinlenir.
- Bağlantı yokken taslak seçim yerel olarak çalışır; kesinleştirme çevrimiçiyken yapılabilir.
- Kesinleştirme sırasında bağlantı kesilirse istemci sunucudan submission durumunu tekrar okuyarak çift gönderim yapmadan sonucu belirler.
- Realtime bağlantısı kesilirse kullanıcıya “Canlı güncelleme bekleniyor” durumu gösterilir ve periyodik yeniden okuma yapılır.
- Tanımsız/yanlış oda kodu ayrı bir “Oda bulunamadı” ekranına gider.

## Doğrulama

- Saf birim testleri: 16 seçimin tamamlanması, takım toplamları, doğru tahmin sayısı ve eşitlik sıralaması.
- Veritabanı testleri: beşinci üyeyi engelleme, ikinci submission'ı engelleme, eksik/tekrarlı maçları reddetme, tahmin update/delete reddi ve oda izolasyonu.
- Entegrasyon akışı: dört anonim kullanıcı katılır, tahminleri kesinleştirir, gizlilik açılır, gerçek sonuç girilir ve liderlik tüm istemcilerde güncellenir.
- Üretim kontrolü: mobil taşma, klavye odağı, yükleme/hata/boş durumları ve Vercel build.

## Kapsam dışı

- E-posta, parola, PIN veya sosyal giriş
- Otomatik skor sağlayıcısı
- Kesinleşen tahminleri yöneticiyle açma veya değiştirme
- WhatsApp Bot/Cloud API ile otomatik mesaj gönderme
- Genel kullanıcı kaydı, çoklu sezon veya herkese açık oda keşfi
