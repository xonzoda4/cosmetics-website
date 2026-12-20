# Do‘konni ishga tushirish va boshqarish

## Birinchi sozlash

1. Telegram botga `/id` yuboring. Do‘kon egasining raqami serverdagi `OWNER_TELEGRAM_IDS` ro‘yxatida bo‘lishi kerak. Saytga Telegram orqali kiring va profil menyusidan admin panelini oching.
2. Sozlamalarda do‘kon nomi, telefon, karta raqami, karta egasi va to‘lov izohini kiriting. Karta raqamini bank ilovasi bilan solishtiring. Yetkazish hududi, narxi va muddatini to‘lov izohida ko‘rsating. Sayt yetkazish haqini avtomatik qo‘shmaydi.
3. Kategoriyalarni yarating. Har bir mahsulotga o‘z rasmini, tavsifini, narxini va ombordagi sonini kiriting. Rang yoki hajm farq qilsa, har biri uchun alohida variant yarating. Saytda ko‘rinishi uchun kategoriya, mahsulot va variant faol bo‘lsin.
4. Bosh sahifada ko‘rsatmoqchi bo‘lgan mahsulotlarga “Mashhur” yoki “Yangi” belgisini qo‘ying. Sinov mahsulotlarini haqiqiy katalogga kiritmang.
5. Xodimni adminlar bo‘limidan taklif qiling. Bir martalik havolani faqat o‘sha xodimga yuboring. Havola 24 soat amal qiladi.

## Xaridor uchun

1. Mahsulotni ochib, rang yoki hajmni va miqdorni tanlang. Bir nechta mahsulot uchun “Savatga qo‘shish”, faqat shu mahsulot uchun “Buyurtma berish” tugmasini bosing.
2. Savat shu brauzerda saqlanadi. Unda 20 xil variant, har biridan 10 donagacha bo‘lishi mumkin. Miqdor va narxlarni to‘lovdan oldin tekshiring.
3. Telegram orqali kiring. Ism, telefon va manzilni kiriting, xaritada yetkazish nuqtasini belgilang. To‘lovni tasdiqlovchi chek rasmini yuklab, buyurtmani yuboring.
4. Holatni “Buyurtmalarim” bo‘limidan kuzating. Telefon raqamini “Profilim” bo‘limida saqlasangiz, keyingi xaridda u avtomatik kiritiladi.

## Har bir buyurtma uchun

1. Telegram xabarida “Men olaman” tugmasini bosing. Admin panelida buyurtma raqami, variant, miqdor, mijoz telefoni va manzilini tekshiring.
2. Chekdagi summa va vaqtni bankdagi haqiqiy tushum bilan solishtiring. Takroriy chek ogohlantirishi chiqsa, oldingi buyurtmani ham tekshiring.
3. To‘lov kelganidan keyin buyurtmani tasdiqlang. Kuryerga berganda va mijoz olganda holatni yangilang. Rad etishda sababini yozing. Mahsulot qoldig‘i avtomatik tiklanadi.
4. Qoldiq buyurtma yuborilganda band qilinadi. Xaridor pul o‘tkazib, buyurtmani yakunlay olmasa, qayta to‘lov talab qilishdan avval bank tushumini va qoldiqni tekshiring.

## Kundalik nazorat

- Boshqaruv panelida yetkazilgan buyurtmalar summasi va har bir holatdagi buyurtmalar sonini kuzating. “Hech kim olmagan” filtri mas’ul xodim tayinlanmagan buyurtmalarni ko‘rsatadi.
- Tahrirlash vaqtida qoldiq o‘zgarsa, sahifani yangilang va yangi qoldiq asosida o‘zgarishlarni kiriting. Sotuvdan olingan mahsulotni “Arxiv” holatiga o‘tkazing.
- Do‘kon egasi “Jurnal” orqali o‘zgarishlarni ko‘radi va “Adminlar” bo‘limida xodimlarni boshqaradi. Telegram orqali yangi buyurtma xabarlarini “Profilim” bo‘limida sozlash mumkin.

## Saytni ochishdan oldingi tekshiruv

- [ ] Haqiqiy domenlar, bot, do‘kon egasi va fayl saqlash joylarini [deploy qo‘llanmasi](../README.md) bo‘yicha sozlang. Sayt sarlavhasidagi `NEXT_PUBLIC_SHOP_NAME` ham do‘kon nomiga mos bo‘lsin.
- [ ] Avval API, keyin web xizmatini yangilang. Telefon orqali Telegram login va tanlangan mahsulotga qaytishni sinang.
- [ ] Sinov buyurtmasi bilan karta, summa, chek, xaritadagi nuqta, admin xabari va mijozga keladigan holat xabarlarini tekshiring. Chek havolasini tizimga kirmasdan ochib bo‘lmasligini tekshiring.
- [ ] Sinov buyurtmasini rad etib, qoldiq tiklanganini tekshiring. Haqiqiy karta, aloqa raqami, katalog va yetkazish shartlarini do‘kon egasi bilan tasdiqlang.
