# Döngü Ömrü

![Benim çalışan Döngü Ömrü ekranım: eşyalarım, kalan süre, sayaç ve "biraz az kullansam" hesabı](ekran.png)

![Benim Döngü Ömrü ekranım telefonda](ekran-telefon.png)

Aklıma bu geldi: Bugün katlanabilir bir telefonun ekranının bir test makinesinde **75.001. katlamada** kırıldığını okudum. 75 bin çok gibi geliyor ama ben telefonumu günde kaç kere açıp kapatıyorum? Bazı eşyalar böyle belli bir kullanım sayısında biter: ekran katlaması, batarya şarjı, klavye tuşu, fare tıkı. Ben bu aracı bunun için yaptım. Sınırı ve günlük kullanımımı yazıyorum, eşyamın kaç yıl dayanacağını ve hangi gün biteceğini görüyorum. Bir sayaçla gerçekte günde kaç kere kullandığımı da ölçüyorum. Bu iki resim, benim çalıştırdığım uygulamanın gerçek ekranları.

## Ben nasıl kullanıyorum?

1. Ben `index.html` dosyasına çift tıklıyorum; sayfa tarayıcıda açılıyor, sunucu gerekmiyor.
2. Ben "+ Eşya ekle" ile bir eşya ekliyorum. Hazır örneklerden birini seçebiliyorum ya da kendim yazıyorum: adı, kaç kullanımda biteceği, birimi (katlama, şarj, tık…), günde kaç kere kullandığım ve ne zaman aldığım.
3. Ben solda her eşyanın yüzde kaçının kullanıldığını ve ne kadar kaldığını görüyorum. Çubuk yeşilden kırmızıya dönüyor.
4. Ben bir eşyaya tıklayınca sağda **kalan süreyi** ve **bitiş tahminini** görüyorum.
5. Ben gün içinde her katlamada (ya da şarjda) **+1**'e basıyorum. Çok olursa **+10**, yanlış basarsam **−1**. Son 7 günün çubuk grafiği çıkıyor.
6. Ben bir günden fazla saydıysam, araç son 7 günün ortalamasını gösteriyor. **"Bu ortalamayı günlük kullanımım yap"** deyince tahmin gerçek kullanımıma göre yenileniyor.
7. Ben "Biraz az kullansam?" kaydırıcısıyla günde %5'ten %75'e kadar daha az kullansam eşyamın ne kadar daha uzun dayanacağını görüyorum.
8. Ben "Yedeğimi indir" ile listemi JSON dosyasında saklıyorum. "Yedeğimi yükle" ile geri getiriyorum.

Ben "Örnek koy" ile hemen deneyebiliyorum. **Örnekteki eşyalar, tarihler ve sınır sayıları uydurma.** Örnekte katlanabilir telefonumu 1 Mart 2025'te almışım ve günde 60 kere katlıyorum. Bugüne kadar **36.300** katlama yapmışım (%48,4). Kalan süre **21 ay**, bitiş tahmini **2 Ağustos 2028**. Günde %25 daha az katlasam **7 ay** daha uzun dayanıyor.

## Ben içeride ne yaptım?

- **Tek dosya:** `index.html` her şeyin içine gömülü olduğu tek bir dosya, çift tıklayınca açılsın diye (tarayıcılar dosyadan açılan sayfada ayrı JavaScript modül dosyasını yüklemiyor). Sayfanın iskeleti `sayfa.html`'de, stiller `style.css`'te, kod `core.mjs` ve `app.mjs`'te; `node yap.mjs` bunları birleştirip `index.html`'i üretiyor. Kaynaklardan birini değiştirirsem `node yap.mjs`'i yeniden çalıştırıyorum.
Ben aldığım günden bugüne kaç gün geçtiğini buldum ve günlük kullanımla çarptım. Bu benim şimdiye kadarki kullanımım. Sınırdan çıkarınca kalan kullanımı buldum. Kalanı günlük kullanıma bölünce kaç gün kaldığı çıkıyor. Bugüne ekleyince bitiş günü çıkıyor. Kullanım sınırı geçerse eşyayı "ömrü doldu" sayıyorum.

"Biraz az kullansam" hesabında önce bir hata yaptım: geçmişteki kullanımı da azaltıyordum. Ama geçmişte yaptığım katlamalar değişmez. Düzelttim: şimdi sadece **bundan sonraki** günlük kullanım azalıyor. Örnekte bu yüzden sonuç 1.062 gün değil, **860 gün** çıkıyor.

Sayaçta bugünü ortalamaya katmadım, çünkü gün henüz bitmedi; yarım günü saymak ortalamayı düşürür. Son 7 günden kayıt olan günlerin ortalamasını aldım.

Ben `core.mjs` içinde hesapları, `app.mjs` içinde ekranı tuttum. Hiçbir şey sunucuya gitmiyor. Ben hesap ya da API anahtarı kullanmıyorum. Listem ve sayaçlarım sadece bu tarayıcıda duruyor.

## Ben neyi sınadım?

Ben `node test.mjs` komutunu çalıştırdım. **38 kontrol** geçti. 75.001 katlama, günde 60 katlamayla **1.250 gün**, yani yaklaşık **3,4 yıl** çıktı. Örnek telefonda kullanılan **36.300** katlama, kalan **645 gün** ve bitiş **2 Ağustos 2028** çıktı. Ömrü dolan bir eşya %100 ve "bitti" oldu. Hiç kullanılmayan bir eşyanın bitiş tarihi çıkmadı. Günde %25 az kullanınca kalan süre **860 gün** oldu; %100 az kullanınca hiç bitmedi. Sayaçta +1, +10, −1 doğru toplandı ve sayaç sıfırın altına inmedi. Örnek kayıtların ortalaması **64,33** çıktı. Bozuk kayıtlar temizlendi, yedeği indirip yükleyince aynı liste geldi.

Ben uygulamayı tarayıcıda da açtım. **+1**'e iki kere, **+10**'a bir kere bastım; bugünkü sayaç **12** oldu. "Bu ortalamayı günlük kullanımım yap" deyince günlük kullanım 60'tan **64,3**'e geçti ve kalan süre 21 aydan **18 aya** indi. Telefon bataryasına tıklayınca kalan süre **2 ay**, bitiş **28 Aralık 2026** göründü. Telefon boyutunda (375 piksel) sayfa yana taşmadı.

Benim sınırlarım var. Gerçek eşyalar bir sayıda birden bozulmaz; bazısı daha önce, bazısı çok sonra bozulur. Batarya şarj sayısının yanında sıcaklıkla ve bekleyerek de yıpranır. Kutudaki sayılar genelde laboratuvar testinden gelir. Bu araç sadece kabaca bir tahmin veriyor. İleride bir eşyanın "yarısında" bana hatırlatma göstermek isterim.

## Ben bugünün kaynaklarına nasıl baktım?

Ben 27 Ekim 2026 saat 10.16 Türkiye vaktinde [GitHub Trending günlük listesine](https://github.com/trending?since=daily) baktım. Gördüğüm 14 repo arasında ilk sırada [Nutlope/hallmark](https://github.com/Nutlope/hallmark) vardı ve "bugün 2.244 yıldız" yazıyordu. Küçük iki ayaklı ördek robotu [pollen-robotics/microduck](https://github.com/pollen-robotics/microduck) hâlâ listedeydi. Bu, bütün GitHub'ın kesin birincisi olduğu anlamına gelmez. Ben onların kodunu kopyalamadım.

Ben aynı anda [Trends24 dünya listesinde](https://trends24.in/) `ユナイト` sözcüğünü ilk sırada gördüm. Bu liste üçüncü taraf bir anlık görünümdür; bütün günün kesin en çok konuşulan konusu demem.

Ben [Reddit r/popular Top/Today listesinde](https://www.reddit.com/r/popular/top/?t=day) ilk sırada r/mildlyinfuriating'deki ["75.001 katlamada kırılan ekran"](https://www.reddit.com/r/mildlyinfuriating/comments/1xg1a61/the_iphone_duo_screen_breaks_after_75001_folds/) gönderisini gördüm. Benim fikrim buradan çıktı. Ben o testi kendim görmedim; sadece gönderinin başlığındaki sayıyı örnek olarak kullandım. Bu tek görünüm, bütün Reddit'in en çok konuşulan konusunu kanıtlamaz.

Ben bu projeyi MIT lisansı ile paylaşıyorum.
