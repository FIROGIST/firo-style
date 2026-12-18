/* ============================================
   FIRO Style - Main Script
   السكريبت الرئيسي (منيو / عرض منتجات / بحث / روابط تواصل / فورم)
   ============================================
   
   ⚠️ بيعتمد على js/config.js (لروابط التواصل)
   ⚠️ بيعتمد على js/products.js (للبيانات)
   ⚠️ بيعتمد على js/cart.js (لـ showToast)
   ============================================ */

document.addEventListener("DOMContentLoaded", () => {
    initMobileMenu();
    initHeaderScroll();
    renderFeaturedProducts();
    initSearch();
    initContactLinks();
    initContactForm();
});

/* ============================================
   1) منيو الموبايل
   ============================================ */
function initMobileMenu() {
    const menuToggle = document.getElementById("menuToggle");
    const nav = document.getElementById("nav");

    if (!menuToggle || !nav) return;

    // إنشاء overlay خلف المنيو
    let overlay = document.querySelector(".nav-overlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.className = "nav-overlay";
        document.body.appendChild(overlay);
    }

    // فتح/قفل المنيو
    menuToggle.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");
        menuToggle.classList.toggle("active", isOpen);
        overlay.classList.toggle("active", isOpen);
        document.body.style.overflow = isOpen ? "hidden" : "";
    });

    // قفل المنيو لو دوس على الـ overlay
    overlay.addEventListener("click", closeMenu);

    // قفل المنيو لو دوس على أي لينك
    nav.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    // قفل المنيو لو الشاشة كبرت
    window.addEventListener("resize", () => {
        if (window.innerWidth > 768 && nav.classList.contains("open")) {
            closeMenu();
        }
    });

    // قفل المنيو لو دوس Escape
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && nav.classList.contains("open")) {
            closeMenu();
        }
    });

    function closeMenu() {
        nav.classList.remove("open");
        menuToggle.classList.remove("active");
        overlay.classList.remove("active");
        document.body.style.overflow = "";
    }
}

/* ============================================
   2) تأثير الهيدر عند التمرير
   ============================================ */
function initHeaderScroll() {
    const header = document.getElementById("header");
    if (!header) return;

    window.addEventListener("scroll", () => {
        if (window.scrollY > 20) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
    });
}

/* ============================================
   3) عرض المنتجات المميزة (index.html)
   ============================================ */
function renderFeaturedProducts() {
    const container = document.getElementById("featuredProducts");
    if (!container) return; // إحنا مش في الصفحة الرئيسية

    // تأكد إن products.js محمّل
    if (typeof getFeaturedProducts !== "function") {
        console.warn("products.js مش محمّل — مفيش منتجات مميزة");
        return;
    }

    const featured = getFeaturedProducts();

    if (featured.length === 0) {
        container.innerHTML = `<p class="empty-message">مفيش منتجات مميزة حالياً</p>`;
        return;
    }

    container.innerHTML = featured.map(product => createProductCard(product)).join("");
}

/* ============================================
   4) إنشاء كارت منتج (يُستخدم في كل مكان)
   ============================================ */
function createProductCard(product) {
    const badgeHTML = product.badge
        ? `<span class="product-badge ${product.inStock ? "" : "badge-out"}">${product.badge}</span>`
        : "";

    const oldPriceHTML = product.oldPrice
        ? `<span class="product-old-price">${formatPrice(product.oldPrice)}</span>`
        : "";

    const actionHTML = product.inStock
        ? `<button class="btn btn-primary" onclick="addToCart(${product.id})">أضف للسلة</button>`
        : `<button class="btn btn-disabled" disabled>خلص</button>`;

    return `
        <div class="product-card">
            <a href="product.html?id=${product.id}" class="product-card-link">
                <div class="product-card-img-wrap">
                    <div class="product-card-img" style="background-image: url('${product.image}');"></div>
                    ${badgeHTML}
                </div>
            </a>
            <div class="product-card-body">
                <a href="product.html?id=${product.id}">
                    <h3>${product.name}</h3>
                </a>
                <div class="product-price-wrap">
                    <span class="product-price">${formatPrice(product.price)}</span>
                    ${oldPriceHTML}
                </div>
                <div class="product-card-actions">
                    ${actionHTML}
                    <a href="product.html?id=${product.id}" class="btn btn-outline">التفاصيل</a>
                </div>
            </div>
        </div>
    `;
}

/* ============================================
   5) البحث (في الهيدر أو صفحة المتجر)
   ============================================ */
function initSearch() {
    const searchInputs = document.querySelectorAll(".search-input");

    searchInputs.forEach(input => {
        // debounce بسيط عشان مايتنفذش مع كل حرف
        let debounceTimer;

        input.addEventListener("input", (e) => {
            clearTimeout(debounceTimer);

            debounceTimer = setTimeout(() => {
                const query = e.target.value.trim().toLowerCase();

                // لو إحنا في صفحة المتجر
                if (typeof filterAndRenderShop === "function" && document.getElementById("shopGrid")) {
                    filterAndRenderShop({ search: query });
                }
            }, 200);
        });
    });
}

/* ============================================
   6) دالة مساعدة: الحصول على باراميتر من الرابط
   مثال: product.html?id=5  →  getUrlParam("id") = "5"
   ============================================ */
function getUrlParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

/* ============================================
   7) زر "اطلب عبر واتساب" العام (في الصفحات)
   ============================================
   بيستخدم getWhatsAppLink() من js/config.js
   ============================================ */
function openWhatsApp(message = "") {
    const defaultMessage = "أهلاً FIRO Style، عايز أستفسر عن منتجاتكم 🧡";
    const finalMessage = message || defaultMessage;
    window.open(getWhatsAppLink(finalMessage), "_blank");
}

/* ============================================
   8) تظبيط روابط التواصل في كل الصفحات
   ============================================
   بيدور على أي عنصر فيه data-contact="whatsapp"
   أو data-contact="facebook" ويحطله الرابط الصح
   من js/config.js — يعني مفيش روابط ثابتة في HTML
   ============================================ */
function initContactLinks() {
    // روابط الواتساب
    document.querySelectorAll('[data-contact="whatsapp"]').forEach(el => {
        const customMessage = el.dataset.message || "";
        const href = getWhatsAppLink(customMessage);

        if (el.tagName === "A") {
            el.setAttribute("href", href);
            el.setAttribute("target", "_blank");
            el.setAttribute("rel", "noopener");
        } else {
            el.addEventListener("click", () => window.open(href, "_blank"));
        }
    });

    // روابط الفيسبوك
    document.querySelectorAll('[data-contact="facebook"]').forEach(el => {
        const href = getFacebookLink();

        if (el.tagName === "A") {
            el.setAttribute("href", href);
            el.setAttribute("target", "_blank");
            el.setAttribute("rel", "noopener");
        } else {
            el.addEventListener("click", () => window.open(href, "_blank"));
        }
    });
}

/* ============================================
   9) فورم التواصل (contact.html)
   ============================================
   بياخد بيانات الفورم ويبعت رسالة منسقة على واتساب
   ============================================ */
function initContactForm() {
    const contactForm = document.getElementById("contactForm");
    if (!contactForm) return; // إحنا مش في صفحة تواصل معنا

    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = document.getElementById("contactName").value.trim();
        const phone = document.getElementById("contactPhone").value.trim();
        const message = document.getElementById("contactMessage").value.trim();

        // تحقق من الحقول
        if (!name || !phone || !message) {
            showToast("من فضلك املأ كل الحقول", "error");
            return;
        }

        // تحقق من رقم الموبايل (مصري: 11 رقم يبدأ بـ 01)
        const phoneRegex = /^01[0125][0-9]{8}$/;
        if (!phoneRegex.test(phone)) {
            showToast("من فضلك اكتب رقم موبايل مصري صحيح (11 رقم يبدأ بـ 01)", "error");
            return;
        }

        // بناء الرسالة
        const fullMessage =
            `📩 *رسالة جديدة من FIRO Style*\n\n` +
            `👤 الاسم: ${name}\n` +
            `📱 الموبايل: ${phone}\n\n` +
            `💬 الرسالة:\n${message}\n\n` +
            `━━━━━━━━━━━━━━━`;

        // فتح واتساب
        window.open(getWhatsAppLink(fullMessage), "_blank");

        // إفراغ الفورم
        contactForm.reset();
        showToast("تم فتح واتساب، ابعت الرسالة وهنرد عليك ✅", "success");
    });
}