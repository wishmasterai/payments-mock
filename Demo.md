# Демонстрація роботи системи виплат

## 🎯 Мета

Показати повний цикл роботи платіжної системи з частковими виплатами та тимчасовим блокуванням D.

---

## 📋 Початковий стан

Після запуску `docker compose up -d` у системі автоматично створюються тестові дані (seed):
- **Конфігурація:** A=1000 cents (10 грн), B=100 bps (1%), D=500 bps (5%)
- **Мерчант:** Shop1 з комісією C=50 bps (0.5%)
- **3 платежі:**
  - Payment 1: 1010 грн (PROCESSED)
  - Payment 2: 51 грн (COMPLETED)
  - Payment 3: 102 грн (COMPLETED)

---

## Крок 1: Конфігурація системи

**URL:** http://localhost:5173/

### Скріншот сторінки Config:
![img.png](screenshots/img.png)

**Що бачимо:**
- A (Fixed Fee): 1000 cents (10.00 ₴)
- B (Gateway %): 100 bps (1%)
- D (Temp Hold %): 500 bps (5%)

### Swagger endpoint for get config:
[ConfigController_getConfig](http://localhost:4000/api/docs#/config/ConfigController_getConfig)

---

## Крок 2: Мерчанти

**URL:** http://localhost:5173/merchants

### Скріншот сторінки Merchants:

![img_1.png](screenshots/img_1.png)

**Що бачимо:**
```
Shop1 — C=50 bps — Balance: 0.00 ₴ (0 cents) (shop1-seed-id)
```

**Початковий баланс:** 0.00 ₴

### Swagger endpoint for get merchants:
[MerchantsController_list](http://localhost:4000/api/docs#/merchants/MerchantsController_list)

---

## Крок 3: Платежі мерчанта

**URL:** http://localhost:5173/payments

**Дії:**
1. Вибрати мерчанта "Shop1" з dropdown
2. Натиснути кнопку **"Load"**

### Скріншот сторінки Payments (до виплати):

![img_2.png](screenshots/img_2.png)

**Що бачимо в таблиці:**
- Payment 1 у статусі **PROCESSED** → доступно Avail(PROC)=**940.00 ₴** (без D = 44.85 ₴)
- Payment 2 і 3 у статусі **COMPLETED** → доступно **повністю** (Avail(COMP), D вже розблоковано)
- Paid ще 0 ₴ для всіх платежів
---

### Swagger endpoint for get payments:
[PaymentsController_list](http://localhost:4000/api/docs#/payments/PaymentsController_list)


## Крок 4: Перша виплата (Run Payout #1)

**URL:** http://localhost:5173/payouts

**Дії:**
1. Вибрати мерчанта "Shop1" з dropdown
2. Натиснути кнопку **"Run payout"**

### Скріншот сторінки Payouts (після першої виплати):

![img_3.png](screenshots/img_3.png)

**Що сталося:**
- ✅ Payment 1 (PROCESSED): виплачено **940.00 ₴** (З D!)
- ✅ Payment 2 (COMPLETED): виплачено **50.13 ₴** (повністю без D)
- ✅ Payment 3 (COMPLETED): виплачено **100.37 ₴** (повністю без D)
- **Загалом виплачено:** 1090.50 ₴

**Статуси платежів після виплати:**
- Payment 1: **PROCESSED** (залишається!) → paidAmount = 940.00 ₴
- Payment 2: **PAID** (повністю виплачено)
- Payment 3: **PAID** (повністю виплачено)

### Swagger endpoint for run payout:
[PayoutsController_run](http://localhost:4000/api/docs#/payouts/PayoutsController_run)

---

## Крок 5: Стан після першої виплати

### Скріншот Payments (після першої виплати):

![img_4.png](screenshots/img_4.png)

**Що бачимо в таблиці:**
- Всього Оплачено на Баланс Мерчанта = 1090.50 ₴

**Важливо:**
- Payment 1: **Paid Amount = 940.00 ₴**, але **Payout = 984.85 ₴**
- **Залишилось виплатити:** 984.85 - 940.00 = **44.85 ₴** (це D!)

### Скріншот Merchants (оновлений баланс):

![img_5.png](screenshots/img_5.png)

**Що бачимо:**
```
Shop1 — C=50 bps — Balance: 1090.50 ₴ (109050 cents) (shop1-seed-id)
```

---

## Крок 6: Переведення PROCESSED → COMPLETED

**URL:** http://localhost:5173/payments

**Дії:**
1. Вибрати чекбокс біля Payment 1 (статус PROCESSED)
2. Натиснути кнопку **"→ COMPLETED"**

### Скріншот Payments (після зміни статусу):
![img_6.png](screenshots/img_6.png)

![img_7.png](screenshots/img_7.png)

**Що змінилось:**
- Payment 1: статус **PROCESSED** → **COMPLETED**
- Paid Amount залишається **940.00 ₴ (94000 копійок)** (ще не виплачено D)

### Swagger endpoint for changing status to COMPLETED:
[PaymentsController_toCompleted](http://localhost:4000/api/docs#/payments/PaymentsController_toCompleted)
---

## Крок 7: Друга виплата (Run Payout #2) - Виплата D

**URL:** http://localhost:5173/payouts

**Дії:**
1. Натиснути кнопку **"Run payout"** знову

### Скріншот Payouts (після другої виплати):

![img_8.png](screenshots/img_8.png)

**Що сталося:**
- ✅ Payment 1: виплачено **44.85 ₴** (D розблоковано!)
- Payment 1: **COMPLETED** → **PAID** (тепер повністю виплачено!)

---

## Крок 8: Фінальний стан

### Скріншот Payments (фінальний стан):

![img_9.png](screenshots/img_9.png)

**Підсумок:**
- ✅ Усі платежі у статусі **PAID**
- ✅ **Paid = Payout** для всіх платежів
- ✅ D повністю виплачено мерчанту

### Скріншот Merchants (фінальний баланс):

![img_10.png](screenshots/img_10.png)

**Що бачимо:**
```
Shop1 — C=50 bps — Balance: 1135.35 ₴ (113535 cents) (shop1-seed-id)
```

**Фінальний баланс:**
```
Після виплати #1: 1090.50 ₴
+ Виплата #2 (D): 44.85 ₴
= Фінальний баланс: 1135.35 ₴ ✅
```

### Скріншот Payouts (історія виплат):

![img_11.png](screenshots/img_11.png)


## ✅ Висновки

### Що продемонстровано:

1. ✅ **Часткові виплати працюють:**
   - Один платіж може бути у кількох виплатах
   - `paidAmount` відстежує скільки вже виплачено

2. ✅ **D (тимчасове блокування) працює правильно:**
   - У статусі PROCESSED: D блокує частину суми
   - У статусі COMPLETED: D розблоковується і виплачується мерчанту

3. ✅ **Баланс мерчанта працює:**
   - Накопичується з кожною виплатою
   - Відображається у копійках і гривнях

4. ✅ **Система транзакційна:**
   - Виплати створюються атомарно
   - `PayoutItem` зберігає зв'язок між Payout та Payment

---

## 🎯 Ключові особливості реалізації

1. **База даних:**
   - `Payout` - заголовок виплати (загальна сума, дата)
   - `PayoutItem` - деталі (які платежі включені, скільки з кожного)
   - Один платіж може бути у кількох `PayoutItem` (часткові виплати)

2. **Логіка вибору платежів:**
   - Детермінований алгоритм (oldest-first)
   - Враховує `paidAmount` (скільки вже виплачено)
   - Вибирає поки `sum(available) <= totalAvailable`

3. **Формули:**
   ```
   payoutAmount = S - A - B - C
   availableProcessed = payoutAmount - D
   availableCompleted = payoutAmount
   ```

4. **Frontend:**
   - Відображення у копійках і гривнях
   - Total рядки для підсумків
   - Paid Amount показує прогрес виплати

