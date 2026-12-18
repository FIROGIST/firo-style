/* ============================================
   FIRO Style - Configuration
   إعدادات التواصل (واتساب + فيسبوك)
   ============================================
   
   📌 ده الملف الوحيد اللي فيه بيانات التواصل
   لو عايز تغير رقمك أو رابط الفيسبوك،
   عدّل هنا وخلاص — كل الصفحات هتتحدث تلقائياً
   ============================================ */

const FIRO_CONFIG = {
    // ⚠️ رقم الواتساب بصيغة دولية (بدون + وبدون مسافات)
    whatsapp: "201557671143",

    // رابط صفحة الفيسبوك
    facebook: "https://www.facebook.com/FIROSTYLE1",

    // اسم البراند (يظهر في بعض الرسائل)
    brandName: "FIRO Style"
};

/* ============================================
   دوال مساعدة (بتستخدم في كل الصفحات)
   ============================================ */

/* رابط واتساب جاهز برسالة افتراضية */
function getWhatsAppLink(message = "") {
    const defaultMessage = "أهلاً FIRO Style، عايز أستفسر عن منتجاتكم 🧡";
    const finalMessage = message || defaultMessage;
    return `https://wa.me/${FIRO_CONFIG.whatsapp}?text=${encodeURIComponent(finalMessage)}`;
}

/* رابط الفيسبوك */
function getFacebookLink() {
    return FIRO_CONFIG.facebook;
}