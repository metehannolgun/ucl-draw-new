# Supabase kurulumu

1. Supabase'de yeni proje açın ve **Authentication > Providers > Anonymous Sign-Ins** seçeneğini etkinleştirin.
2. SQL Editor'da `supabase/migrations/202608270001_prediction_room.sql` dosyasını çalıştırın.
3. Tahmin edilmesi zor bir oda koduyla odayı oluşturun:

```sql
insert into public.rooms (join_code) values ('BURAYA_UZUN_RASTGELE_KOD');
```

4. `.env.example` dosyasını `.env.local` olarak kopyalayıp proje URL'si, anon key ve aynı oda kodunu ekleyin.
5. Aynı üç değeri Vercel proje ayarlarında Production ve Preview ortamlarına ekleyin.

Service-role anahtarını hiçbir zaman istemciye veya Vercel değişkenlerine eklemeyin. WhatsApp grubunda yalnızca Vercel bağlantısını paylaşın.
