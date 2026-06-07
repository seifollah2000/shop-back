# 🛒 PoliceShop API — فروشگاه آنلاین

![Node](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript)
![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-8.7-47A248?logo=mongodb)
![License](https://img.shields.io/badge/License-MIT-yellow)

**PoliceShop** یک API کامل و مقیاس‌پذیر برای فروشگاه‌های آنلاین است که با معماری لایه‌ای (Layered Architecture) و الگوهای مدرن مثل Repository Pattern و Service Layer طراحی شده است.

---

## 📋 فهرست مطالب

- [معرفی](#-معرفی)
- [ویژگی‌ها](#-ویژگی‌ها)
- [پیش‌نیازها](#-پیش‌نیازها)
- [نصب و راه‌اندازی](#-نصب-و-راهاندازی)
- [متغیرهای محیطی](#-متغیرهای-محیطی)
- [معماری](#-معماری)
- [API Endpoints](#-api-endpoints)
- [نحوه تست](#-نحوه-تست)
- [ایندکس‌ها](#-ایندکسهای-دیتابیس)
- [امنیت](#-امنیت)
- [اسکریپت‌ها](#-اسکریپتها)

---

## 🚀 معرفی

این پروژه بک‌اند یک فروشگاه آنلاین مدرن را با استفاده از **Node.js**، **Express.js**، **MongoDB** و **TypeScript** پیاده‌سازی می‌کند. اهداف اصلی:

- احراز هویت امن با JWT و bcrypt
- مدیریت محصولات با دسته‌بندی و جستجو
- سبد خرید پویا با محاسبه خودکار قیمت
- ثبت سفارش با مدیریت موجودی
- پنل ادمین برای مدیریت کامل

---

## ✨ ویژگی‌ها

### معماری و کد
- **TypeScript strict mode** با تایپ‌سازی کامل
- **Layered Architecture**: Controller → Service → Repository → Model
- **Repository Pattern** با `BaseRepository<T>` generic
- **Custom Error Classes** با سلسله‌مراتب `AppError`
- **DTO Pattern** برای ورودی/خروجی مجزا
- **Dependency Injection** ساده و کارآمد
- **ApiResponse استاندارد** با پشتیبانی pagination

### کاربران و احراز هویت
- ثبت‌نام و ورود با validation پیشرفته
- رمز عبور هش شده با bcrypt (salt round 12)
- JWT با انقضای قابل تنظیم
- محافظت از مسیرها با middleware
- سطح دسترسی کاربر و ادمین

### محصولات
- CRUD کامل با validation
- Pagination با متادیتا (hasNextPage, hasPrevPage)
- فیلتر بر اساس دسته‌بندی، قیمت، جستجوی متنی
- مرتب‌سازی چندفیلدی (مثل `?sort=-price,name`)
- قیمت نهایی با احتساب تخفیف (virtual field)

### سبد خرید
- اضافه/حذف/بروزرسانی آیتم‌ها
- محاسبه خودکار totalPrice
- بررسی موجودی انبار
- قیمت لحظه‌ای محصول در زمان افزودن به سبد

### سفارشات
- تبدیل سبد خرید به سفارش نهایی
- کاهش خودکار موجودی محصولات
- خالی شدن خودکار سبد پس از ثبت سفارش
- محاسبه خودکار مالیات و هزینه حمل
- قابلیت پرداخت (برای درگاه‌های بعدی)

---

## 📦 پیش‌نیازها

- **Node.js** نسخه 18 یا بالاتر
- **MongoDB** (محلی یا MongoDB Atlas)
- **npm** یا **yarn**

---

## 🔧 نصب و راه‌اندازی

```bash
# 1. کلون کردن پروژه
git clone <repository-url>
cd police-shop-backend

# 2. نصب وابستگی‌ها
npm install

# 3. کپی فایل env و تنظیم مقادیر
cp .env.example .env
# فایل .env را ویرایش کنید

# 4. اجرا در محیط توسعه
npm run dev

# 5. build و اجرای production
npm run build
npm start
```

---

## 🔐 متغیرهای محیطی

| متغیر | مقدار پیش‌فرض | توضیح |
|-------|---------------|-------|
| `PORT` | `5000` | پورت سرور |
| `MONGO_URI` | `mongodb://localhost:27017/policeshop` | آدرس MongoDB |
| `JWT_SECRET` | (الزامی) | کلید امضای JWT |
| `JWT_EXPIRES_IN` | `30d` | مدت اعتبار توکن |
| `NODE_ENV` | `development` | محیط اجرا |
| `BCRYPT_SALT_ROUNDS` | `12` | تعداد salt rounds |
| `CORS_ORIGIN` | `*` | دامنه مجاز CORS |

> **نکته امنیتی**: در محیط production حتما `JWT_SECRET` را با یک مقدار امن و تصادفی تغییر دهید.

---

## 🏗 معماری

```
src/
├── config/              # پیکربندی و اعتبارسنجی env
│   ├── env.ts           # کلاس AppConfig با validation
│   └── database.ts      # Singleton برای اتصال MongoDB
├── types/               # تایپ‌های عمومی و augmenting Express
├── interfaces/          # اینترفیس‌های دامنه + DTOs
├── constants/           # مقادیر ثابت (HTTP_STATUS, ORDER, ...)
├── errors/              # کلاس‌های خطا (سلسله‌مراتب AppError)
├── utils/               # توابع کمکی
├── models/              # Mongoose schemas با تایپ IUser/IProduct/...
├── repositories/        # لایه دسترسی به داده
├── services/            # لایه бизнес логиک
├── controllers/         # مدیریت درخواست/پاسخ HTTP
├── validators/          # Validation chains با express-validator
├── middleware/           # میدلویرهای Express
├── routes/              # تعریف مسیرها
├── app.ts               # تنظیمات Express
└── server.ts            # نقطه ورود + graceful shutdown
```

### جریان داده

```
HTTP Request → Routes → Validators → Controllers → Services → Repositories → Models → MongoDB
                                        ↓
                              ApiResponse (JSON)
```

---

## 📡 API Endpoints

### احراز هویت (`/api/auth`)

| متد | مسیر | توضیح | نیاز به توکن |
|-----|------|-------|:----------:|
| `POST` | `/api/auth/register` | ثبت‌نام کاربر جدید | ❌ |
| `POST` | `/api/auth/login` | ورود کاربر | ❌ |
| `GET` | `/api/auth/me` | اطلاعات کاربر فعلی | ✅ |

**ثبت‌نام:**
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "کاربر نمونه",
  "email": "user@example.com",
  "password": "password123"
}
```

**پاسخ موفق:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "name": "کاربر نمونه",
      "email": "user@example.com",
      "isAdmin": false
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

### محصولات (`/api/products`)

| متد | مسیر | توضیح | ادمین |
|-----|------|-------|:----:|
| `GET` | `/api/products` | لیست محصولات (paginated) | ❌ |
| `GET` | `/api/products/:id` | جزئیات محصول | ❌ |
| `POST` | `/api/products` | ایجاد محصول جدید | ✅ |
| `PUT` | `/api/products/:id` | ویرایش محصول | ✅ |
| `DELETE` | `/api/products/:id` | حذف محصول | ✅ |

**پارامترهای GET /api/products:**
| پارامتر | مثال | توضیح |
|---------|------|-------|
| `page` | `?page=2` | شماره صفحه (پیش‌فرض: 1) |
| `limit` | `?limit=20` | تعداد در هر صفحه (پیش‌فرض: 10) |
| `category` | `?category=ID` | فیلتر بر اساس دسته |
| `search` | `?search=phone` | جستجو در نام و توضیحات |
| `minPrice` | `?minPrice=100` | حداقل قیمت |
| `maxPrice` | `?maxPrice=500` | حداکثر قیمت |
| `sort` | `?sort=-price,name` | مرتب‌سازی (پیشوند `-` برای نزولی) |

---

### سبد خرید (`/api/cart`)

| متد | مسیر | توضیح | نیاز به توکن |
|-----|------|-------|:----------:|
| `GET` | `/api/cart` | مشاهده سبد خرید | ✅ |
| `POST` | `/api/cart` | افزودن محصول به سبد | ✅ |
| `PUT` | `/api/cart/:itemId` | بروزرسانی تعداد | ✅ |
| `DELETE` | `/api/cart/:itemId` | حذف آیتم از سبد | ✅ |
| `DELETE` | `/api/cart` | خالی کردن سبد | ✅ |

**افزودن به سبد:**
```bash
POST /api/cart
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "60d...",
  "quantity": 2
}
```

---

### سفارشات (`/api/orders`)

| متد | مسیر | توضیح | نیاز به توکن | ادمین |
|-----|------|-------|:----------:|:----:|
| `POST` | `/api/orders` | ثبت سفارش جدید | ✅ | ❌ |
| `GET` | `/api/orders` | لیست سفارشات کاربر | ✅ | ❌ |
| `GET` | `/api/orders/:id` | جزئیات سفارش | ✅ | ❌ |
| `PUT` | `/api/orders/:id/pay` | بروزرسانی پرداخت | ✅ | ❌ |
| `GET` | `/api/orders/admin/all` | تمام سفارشات | ✅ | ✅ |

**ثبت سفارش:**
```bash
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "shippingAddress": {
    "address": "تهران، خیابان اصلی",
    "city": "تهران",
    "postalCode": "1234567890",
    "country": "ایران"
  },
  "paymentMethod": "COD"
}
```

---

## 🧪 نحوه تست

### با Postman یا Thunder Client:

1. **ثبت‌نام کاربر جدید:**
   ```
   POST /api/auth/register
   Body: { "name": "test", "email": "test@test.com", "password": "test1234" }
   ```

2. **دریافت توکن** را در Header قرار دهید:
   ```
   Authorization: Bearer <token>
   ```

3. **یک محصول ایجاد کنید** (ابتدا یک دسته‌بندی بسازید و ID آن را داشته باشید):
   ```
   POST /api/products (با هدر ادمین)
   ```

4. **محصول را به سبد اضافه کنید:**
   ```
   POST /api/cart
   Body: { "productId": "...", "quantity": 1 }
   ```

5. **سفارش نهایی را ثبت کنید:**
   ```
   POST /api/orders
   Body: { "shippingAddress": { ... } }
   ```

---

## 📊 ایندکس‌های دیتابیس

| کالکشن | ایندکس | نوع |
|--------|--------|:----:|
| `users` | `email` | unique |
| `categories` | `slug` | unique |
| `categories` | `name` | regular |
| `products` | `slug` | unique |
| `products` | `category` | regular |
| `products` | `price` | regular |
| `products` | `name, description` | text index |
| `carts` | `user` | unique |
| `orders` | `user` | regular |
| `orders` | `createdAt` | descending |
| `orders` | `isPaid` | regular |
| `orders` | `isDelivered` | regular |

---

## 🔒 امنیت

- **Helmet**: هدرهای امنیتی HTTP
- **CORS**: تنظیم دامنه‌های مجاز
- **bcryptjs**: hash رمز عبور با salt round 12
- **JWT**: توکن با امضای امن و انقضا
- **express-validator**: اعتبارسنجی کامل ورودی‌ها
- **Rate Limiting**: (قابل افزودن با `express-rate-limit`)
- **Body size limit**: محدودیت 10KB برای body
- **Password policy**: حداقل 6 کاراکتر + ترکیب حرف و عدد

---

## 📜 اسکریپت‌ها

```bash
npm run dev          # اجرا در محیط توسعه (با hot-reload)
npm run build        # کامپایل TypeScript به JavaScript
npm start            # اجرای نسخه build شده
npm run typecheck    # بررسی تایپ‌ها بدون کامپایل
npm run clean        # پاک کردن پوشه dist
```

---

## 📂 ساختار پوشه‌ها

```
police-shop-backend/
├── .env                   # متغیرهای محیطی
├── .gitignore
├── package.json
├── tsconfig.json          # تنظیمات TypeScript (strict)
├── tsconfig.build.json    # تنظیمات build
├── nodemon.json
├── README.md
└── src/
    ├── server.ts           # نقطه ورود
    ├── app.ts              # تنظیمات Express
    ├── config/
    ├── types/
    ├── interfaces/
    ├── constants/
    ├── errors/
    ├── utils/
    ├── models/
    ├── repositories/
    ├── services/
    ├── controllers/
    ├── validators/
    ├── middleware/
    └── routes/
```

---

## 🗺 قابلیت‌های آتی

- [ ] درگاه پرداخت آنلاین (زرین‌پال / Stripe)
- [ ] آپلود تصاویر با Cloudinary
- [ ] سیستم تخفیف و کدهای کوپن
- [ ] ارسال ایمیل (Nodemailer)
- [ ] محصولات مشابه
- [ ] ریویو و امتیازدهی
- [ ] احراز هویت دو مرحله‌ای
- [ ] Rate limiting
- [ ] مستندات Swagger/OpenAPI

---

## 📝 مجوز

این پروژه تحت مجوز **MIT** منتشر شده است.
