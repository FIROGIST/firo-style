/* ============================================
   FIRO Style - Products Data
   بيانات المنتجات
   ============================================
   
   📌 إزاي تضيف منتج جديد؟
   1. انسخ أي منتج من اللي تحت
   2. غيّر الـ id (لازم يكون رقم جديد مختلف)
   3. غيّر الاسم والسعر والصورة والوصف
   4. حط صورة المنتج في: assets/images/products/
   5. احفظ الملف وارفعه على GitHub
   
   📌 الحقول المتاحة لكل منتج:
   - id: رقم فريد (مهم جداً - متكررش نفس الرقم)
   - name: اسم المنتج
   - category: القسم (macrame / handmade / decor)
   - price: السعر بالجنيه
   - oldPrice: السعر القديم قبل الخصم (اختياري - سيبه null لو مفيش خصم)
   - image: مسار الصورة
   - description: وصف المنتج (بيظهر في صفحة المنتج)
   - featured: true لو عايزه يظهر في الصفحة الرئيسية
   - inStock: true لو متوفر / false لو خلص
   - badge: شارة زي "جديد" أو "الأكثر مبيعاً" (اختياري)
   ============================================ */

const PRODUCTS = [
    {
        id: 1,
        name: "ستارة مكرمية بتصميم متناسق",
        category: "macrame",
        price: 1100,
        oldPrice: null,
        image: "assets/images/products/macrame-1.jpg",
        description: `ستارة مكرمية بتصميم متناسق، تفاصيل يدوية بتضيف دفء وأناقة لكل ركن في بيتك 🤍

✨ لمسة FiroStyle كفاية — مش لازم تغيّر بيتك كله علشان تحس بالفخامة.

🧵 الخامة: كردون أمريكي
📏 المقاس: عرض 1 متر × طول 2.25 متر

🚚 شحن لجميع المحافظات
📩 ابعتلنا رسالة لمعرفة التفاصيل والطلب`,
        featured: true,
        inStock: true,
        badge: null
    }
];

/* ============================================
   أسماء الأقسام (للعرض)
   ============================================ */
const CATEGORY_NAMES = {
    macrame: "مكرميات",
    handmade: "هاند ميد",
    decor: "ديكور"
};

/* ============================================
   ⚠️ لا تعدل تحت هذا السطر
   ============================================ */

/* دالة للحصول على منتج بالـ ID */
function getProductById(id) {
    return PRODUCTS.find(p => p.id === parseInt(id));
}

/* دالة للحصول على المنتجات المميزة */
function getFeaturedProducts() {
    return PRODUCTS.filter(p => p.featured);
}

/* دالة للحصول على منتجات قسم معين */
function getProductsByCategory(category) {
    return PRODUCTS.filter(p => p.category === category);
}

/* دالة لتنسيق السعر */
function formatPrice(price) {
    return price.toLocaleString('ar-EG') + " ج.م";
}