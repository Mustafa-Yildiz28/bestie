// Stoacı sözler: Türkçeleri bize ait serbest çevirilerdir.
// Kaynaklar (ABD'de kamu malı İngilizce çeviriler):
//  - Marcus Aurelius, Düşünceler — George Long çevirisi (Project Gutenberg)
//  - Epiktetos, El Kitabı ve Söylevler — T. W. Higginson çevirisi (Project Gutenberg)
//  - Seneca, Lucilius'a Mektuplar — R. M. Gummere çevirisi (Wikisource); diğer denemeleri
// m: hangi modda gösterileceği (safak, sis, yagmur, kar, gece)

export const QUOTES = [
  // Şafak: sabah, işe koyulmak, başlamak
  { m: 'safak', t: 'Sabah kalkmakta zorlandığında şunu hatırla: bir insanın işini yapmak için uyanıyorum.', a: 'Marcus Aurelius', s: 'Düşünceler 5.1' },
  { m: 'safak', t: 'Her işi, hayatının son işiymiş gibi yap.', a: 'Marcus Aurelius', s: 'Düşünceler 2.5' },
  { m: 'safak', t: 'İyi bir insanın nasıl olması gerektiğini tartışmayı bırak; öyle ol.', a: 'Marcus Aurelius', s: 'Düşünceler 10.16' },
  { m: 'safak', t: 'Kendine en iyisini layık görmeyi daha ne kadar erteleyeceksin?', a: 'Epiktetos', s: 'El Kitabı 51' },
  { m: 'safak', t: 'İlkelerinden söz etme; onlara göre yaşa.', a: 'Epiktetos', s: 'El Kitabı 46' },
  { m: 'safak', t: 'Hangi limana gideceğini bilmeyene hiçbir rüzgâr yardım etmez.', a: 'Seneca', s: 'Mektuplar 71' },
  { m: 'safak', t: 'Zamanına sahip çık; elinden alınan ya da kayıp giden zamanı topla ve koru.', a: 'Seneca', s: 'Mektuplar 1' },
  { m: 'safak', t: 'İnsan öğretirken öğrenir.', a: 'Seneca', s: 'Mektuplar 7' },
  { m: 'safak', t: 'Bugün olmasa bile, şu andan itibaren gelişmekte olan biri gibi yaşa.', a: 'Epiktetos', s: 'El Kitabı 51' },

  // Sis: kontrol edemediklerin, yargılar, belirsizlik
  { m: 'sis', t: 'Önündeki engel, yolun ta kendisi olur.', a: 'Marcus Aurelius', s: 'Düşünceler 5.20' },
  { m: 'sis', t: 'Bazı şeyler elimizdedir, bazıları değildir.', a: 'Epiktetos', s: 'El Kitabı 1' },
  { m: 'sis', t: 'İnsanları rahatsız eden şeyler değil, şeyler hakkındaki yargılarıdır.', a: 'Epiktetos', s: 'El Kitabı 5' },
  { m: 'sis', t: 'Dışarıdaki bir şey canını sıkıyorsa, sıkıntı o şeyden değil, onun hakkındaki yargından gelir.', a: 'Marcus Aurelius', s: 'Düşünceler 8.47' },
  { m: 'sis', t: 'Ruh, düşüncelerinin rengine boyanır.', a: 'Marcus Aurelius', s: 'Düşünceler 5.16' },
  { m: 'sis', t: 'Gelecek seni korkutmasın; gerekirse ona, bugün kullandığın aklın aynısıyla varacaksın.', a: 'Marcus Aurelius', s: 'Düşünceler 7.8' },
  { m: 'sis', t: 'Çoğu zaman gerçekte olduğundan çok, hayalimizde acı çekeriz.', a: 'Seneca', s: 'Mektuplar 13' },
  { m: 'sis', t: 'Her yerde olan, hiçbir yerde değildir.', a: 'Seneca', s: 'Mektuplar 2' },
  { m: 'sis', t: 'Yer değiştirerek kendinden kaçamazsın; nereye gidersen git, kendini de götürürsün.', a: 'Seneca', s: 'Mektuplar 28' },

  // Yağmur: zorluk, dayanıklılık, engel
  { m: 'yagmur', t: 'Ateş altını sınar, zorluk da cesur insanı.', a: 'Seneca', s: 'Takdir-i İlahi Üzerine 5' },
  { m: 'yagmur', t: 'Dalgaların durmadan çarptığı kayalık burun gibi ol: o dimdik durur, çevresindeki sular durulur.', a: 'Marcus Aurelius', s: 'Düşünceler 4.49' },
  { m: 'yagmur', t: 'Bir şey senin için zorsa, insan için imkânsız sanma.', a: 'Marcus Aurelius', s: 'Düşünceler 6.19' },
  { m: 'yagmur', t: 'Hastalık bedenin engelidir, iradenin değil.', a: 'Epiktetos', s: 'El Kitabı 9' },
  { m: 'yagmur', t: 'Zorluklar, insanın kim olduğunu gösterir.', a: 'Epiktetos', s: 'Söylevler 1.24' },
  { m: 'yagmur', t: 'Öfkenin sonuçları, çoğu zaman nedenlerinden çok daha ağırdır.', a: 'Marcus Aurelius', s: 'Düşünceler 11.18' },
  { m: 'yagmur', t: 'En iyi karşılık, sana zarar verene benzememektir.', a: 'Marcus Aurelius', s: 'Düşünceler 6.6' },
  { m: 'yagmur', t: 'Olan her şey ya dayanabileceğin şekilde olur ya da dayanamayacağın; dayanabiliyorsan yakınma, dayan.', a: 'Marcus Aurelius', s: 'Düşünceler 10.3' },

  // Kar: sabır, dinginlik, azla yetinmek
  { m: 'kar', t: 'Hiçbir büyük şey bir anda oluşmaz.', a: 'Epiktetos', s: 'Söylevler 1.15' },
  { m: 'kar', t: 'Olayların istediğin gibi olmasını isteme; oldukları gibi olmalarını iste, huzur bulursun.', a: 'Epiktetos', s: 'El Kitabı 8' },
  { m: 'kar', t: 'Huzur istiyorsan az şey yap; ama yaptığını gereği gibi yap.', a: 'Marcus Aurelius', s: 'Düşünceler 4.24' },
  { m: 'kar', t: 'Az şeye sahip olan değil, çok şey arzulayan yoksuldur.', a: 'Seneca', s: 'Mektuplar 2' },
  { m: 'kar', t: 'Hayatı bir sofra gibi düşün: önüne gelenden ölçüyle al.', a: 'Epiktetos', s: 'El Kitabı 15' },
  { m: 'kar', t: 'İçine bak; iyiliğin kaynağı oradadır ve kazdıkça fışkırır.', a: 'Marcus Aurelius', s: 'Düşünceler 7.59' },
  { m: 'kar', t: 'İlerlemek istiyorsan, dış şeyler konusunda saf görünmeye razı ol.', a: 'Epiktetos', s: 'El Kitabı 13' },
  { m: 'kar', t: 'Bir dostu seçmeden önce uzun düşün; seçtikten sonra ona bütün kalbinle güven.', a: 'Seneca', s: 'Mektuplar 3' },

  // Gece: zaman, tefekkür, şimdiki an
  { m: 'gece', t: 'Elinde olanı en iyi şekilde kullan, gerisini geldiği gibi kabul et.', a: 'Epiktetos', s: 'Söylevler 1.1' },
  { m: 'gece', t: 'İnsan hiçbir yerde kendi ruhundan daha sakin bir sığınak bulamaz.', a: 'Marcus Aurelius', s: 'Düşünceler 4.3' },
  { m: 'gece', t: 'Kaybedebileceğin tek şey şimdiki andır, çünkü sahip olduğun tek şey odur.', a: 'Marcus Aurelius', s: 'Düşünceler 2.14' },
  { m: 'gece', t: 'Yıldızların gidişine, onlarla birlikte yürüyormuşsun gibi bak.', a: 'Marcus Aurelius', s: 'Düşünceler 7.47' },
  { m: 'gece', t: 'Zaman, olaylardan oluşan bir nehir, güçlü bir akıntıdır.', a: 'Marcus Aurelius', s: 'Düşünceler 4.43' },
  { m: 'gece', t: 'Hiçbir şey için "kaybettim" deme; "geri verdim" de.', a: 'Epiktetos', s: 'El Kitabı 11' },
  { m: 'gece', t: 'Bir oyundaki oyuncu olduğunu unutma: rolü seçmek senin işin değil, onu iyi oynamak senin işin.', a: 'Epiktetos', s: 'El Kitabı 17' },
  { m: 'gece', t: 'Hayat bir hikâye gibidir: önemli olan ne kadar uzun değil, ne kadar iyi olduğudur.', a: 'Seneca', s: 'Mektuplar 77' },
  { m: 'gece', t: 'Bize verilen hayat kısa değildir; biz onu kısaltırız.', a: 'Seneca', s: 'Hayatın Kısalığı Üzerine 1' },
];

// Mod değişiminde yeni söz; bir modun bütün sözleri gösterilmeden aynısı tekrar gelmez.
export function quoteFor(mode, slotId) {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const pool = QUOTES.map((q, i) => i).filter(i => QUOTES[i].m === mode);
  const curKey = `${mode}@${slotId}`;
  const cur = get('bestie-quote', null);
  if (cur && cur.key === curKey && QUOTES[cur.i]?.m === mode) return QUOTES[cur.i];
  let bag = get('bestie-qbag-' + mode, []).filter(i => pool.includes(i));
  if (!bag.length) {
    bag = [...pool].sort(() => Math.random() - .5);
    if (bag.length > 1 && bag[bag.length - 1] === cur?.i) bag.unshift(bag.pop());   // aynısı art arda gelmesin
  }
  const i = bag.pop();
  set('bestie-qbag-' + mode, bag);
  set('bestie-quote', { key: curKey, i });
  return QUOTES[i];
}
