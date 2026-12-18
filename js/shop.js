/* ============================================
   FIRO Style - Shop Logic
   منطق صفحة المتجر (فلترة / بحث / ترتيب)
   ============================================ */

/* حالة الفلاتر الحالية */
let shopState = {
    category: "all",
    search: "",
    sort: "default"
};

/* ============================================
   تهيئة صفحة المتجر
   ============================================ */
document.addEventListener("DOMContentLoaded", () => {
    const shopGrid = document.getElementById("shopGrid");
    if (!shopGrid) return; // إحنا مش في صفحة المتجر

    initShopFilters();
    initShopSort();
    initCategoryFromUrl();
    filterAndRenderShop();
});

/* ============================================
   1) فلاتر الأقسام
   ============================================ */
function initShopFilters() {
    const filtersWrap = document.getElementById("shopFilters");
    if (!filtersWrap) return;

    filtersWrap.querySelectorAll(".filter-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            // إزالة active من كل الزراير
            filtersWrap.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
            // تفعيل الزرار اللي اتضغط
            btn.classList.add("active");

            shopState.category = btn.dataset.category;
            filterAndRenderShop();
        });
    });
}

/* ============================================
   2) الترتيب
   ============================================ */
function initShopSort() {
    const sortSelect = document.getElementById("shopSort");
    if (!sortSelect) return;

    sortSelect.addEventListener("change", (e) => {
        shopState.sort = e.target.value;
        filterAndRenderShop();
    });
}

/* ============================================
   3) قراءة القسم من الرابط (shop.html?category=macrame)
   ============================================ */
function initCategoryFromUrl() {
    const category = getUrlParam("category");
    if (!category) return;

    // تأكد إن القسم موجود في القائمة
    const validCategories = ["macrame", "handmade", "decor"];
    if (!validCategories.includes(category)) return;

    shopState.category = category;

    // فعّل الزرار المناسب
    const filtersWrap = document.getElementById("shopFilters");
    if (filtersWrap) {
        filtersWrap.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.category === category);
        });
    }
}

/* ============================================
   4) الفلترة والترتيب والرسم (الدالة الرئيسية)
   ============================================ */
function filterAndRenderShop(overrideState = {}) {
    const shopGrid = document.getElementById("shopGrid");
    if (!shopGrid) return;

    // دمج أي تعديلات جاية من برّه (زي البحث من main.js)
    const state = { ...shopState, ...overrideState };

    // لو فيه بحث جاي من main.js، حدّث الحقل
    if (overrideState.search !== undefined) {
        const searchInput = document.getElementById("shopSearch");
        if (searchInput) searchInput.value = overrideState.search;
        shopState.search = overrideState.search;
    }

    let products = [...PRODUCTS];

    /* --- فلترة القسم --- */
    if (state.category && state.category !== "all") {
        products = products.filter(p => p.category === state.category);
    }

    /* --- فلترة البحث --- */
    if (state.search) {
        const q = state.search.toLowerCase();
        products = products.filter(p =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
        );
    }

    /* --- الترتيب --- */
    switch (state.sort) {
        case "price-asc":
            products.sort((a, b) => a.price - b.price);
            break;
        case "price-desc":
            products.sort((a, b) => b.price - a.price);
            break;
        case "name-asc":
            products.sort((a, b) => a.name.localeCompare(b.name, "ar"));
            break;
        default:
            // الترتيب الافتراضي: المميز الأول ثم الباقي
            products.sort((a, b) => {
                if (a.featured === b.featured) return a.id - b.id;
                return b.featured - a.featured;
            });
    }

    /* --- رسم النتائج --- */
    renderShopResults(products);
}

/* ============================================
   5) رسم نتائج المتجر
   ============================================ */
function renderShopResults(products) {
    const shopGrid = document.getElementById("shopGrid");
    const shopEmpty = document.getElementById("shopEmpty");
    const resultsCount = document.getElementById("shopResultsCount");

    /* لا توجد نتائج */
    if (products.length === 0) {
        shopGrid.innerHTML = "";
        if (shopEmpty) shopEmpty.style.display = "block";
        if (resultsCount) resultsCount.textContent = "";
        return;
    }

    /* فيه نتائج */
    if (shopEmpty) shopEmpty.style.display = "none";
    if (resultsCount) {
        resultsCount.textContent = `عرض ${products.length} منتج`;
    }

    shopGrid.innerHTML = products.map(product => createProductCard(product)).join("");
}

/* ============================================
   6) إعادة تعيين الفلاتر
   ============================================ */
function resetShopFilters() {
    shopState = {
        category: "all",
        search: "",
        sort: "default"
    };

    // إعادة ضبط الحقول
    const searchInput = document.getElementById("shopSearch");
    if (searchInput) searchInput.value = "";

    const sortSelect = document.getElementById("shopSort");
    if (sortSelect) sortSelect.value = "default";

    // إعادة ضبط أزرار الأقسام
    const filtersWrap = document.getElementById("shopFilters");
    if (filtersWrap) {
        filtersWrap.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.category === "all");
        });
    }

    filterAndRenderShop();
}