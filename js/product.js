/* ============================================
   FIRO Style - Product Details Logic
   منطق صفحة تفاصيل المنتج
   ============================================
   
   الملف ده بيعتمد على:
   - products.js (للبيانات: PRODUCTS, getProductById, formatPrice)
   - cart.js (لإضافة المنتج للسلة)
   - main.js (لـ createProductCard + getUrlParam)
   ============================================ */

document.addEventListener("DOMContentLoaded", () => {
    const productDetail = document.getElementById("productDetail");
    if (!productDetail) return; // إحنا مش في صفحة المنتج

    initProductPage();
});

/* ============================================
   1) تهيئة صفحة المنتج
   ============================================ */
function initProductPage() {
    const productId = getUrlParam("id");

    // لو مفيش id في الرابط
    if (!productId) {
        showProductNotFound();
        return;
    }

    const product = getProductById(productId);

    // لو المنتج مش موجود
    if (!product) {
        showProductNotFound();
        return;
    }

    renderProductDetails(product);
    renderRelatedProducts(product);
}

/* ============================================
   2) عرض تفاصيل المنتج
   ============================================ */
function renderProductDetails(product) {
    /* --- عنوان الصفحة --- */
    document.title = `${product.name} | FIRO Style`;

    /* --- تحديث الـ Meta Tags (SEO + OG) --- */
    updateMetaTags(product);

    /* --- Breadcrumb --- */
    const breadcrumbProduct = document.getElementById("breadcrumbProduct");
    if (breadcrumbProduct) breadcrumbProduct.textContent = product.name;

    /* --- الصورة --- */
    const productImage = document.getElementById("productImage");
    if (productImage) {
        productImage.style.backgroundImage = `url('${product.image}')`;
    }

    /* --- القسم --- */
    const productCategory = document.getElementById("productCategory");
    if (productCategory) {
        productCategory.textContent = CATEGORY_NAMES[product.category] || product.category;
        productCategory.style.cursor = "pointer";
        productCategory.addEventListener("click", () => {
            window.location.href = `shop.html?category=${product.category}`;
        });
    }

    /* --- الاسم --- */
    const productName = document.getElementById("productName");
    if (productName) productName.textContent = product.name;

    /* --- السعر --- */
    const productPrice = document.getElementById("productPrice");
    if (productPrice) productPrice.textContent = formatPrice(product.price);

    /* --- السعر القديم + نسبة الخصم --- */
    const productOldPrice = document.getElementById("productOldPrice");
    const productDiscount = document.getElementById("productDiscount");

    if (product.oldPrice && product.oldPrice > product.price) {
        const discountPercent = Math.round(
            ((product.oldPrice - product.price) / product.oldPrice) * 100
        );

        if (productOldPrice) {
            productOldPrice.textContent = formatPrice(product.oldPrice);
            productOldPrice.style.display = "inline";
        }
        if (productDiscount) {
            productDiscount.textContent = `خصم ${discountPercent}%`;
            productDiscount.style.display = "inline";
        }
    } else {
        if (productOldPrice) productOldPrice.style.display = "none";
        if (productDiscount) productDiscount.style.display = "none";
    }

    /* --- حالة المخزون --- */
    const productStock = document.getElementById("productStock");
    if (productStock) {
        if (product.inStock) {
            productStock.textContent = "متوفر في المخزون";
            productStock.className = "product-detail-stock stock-in";
        } else {
            productStock.textContent = "خلص من المخزون";
            productStock.className = "product-detail-stock stock-out";
        }
    }

    /* --- الوصف (innerHTML عشان الأسطر الجديدة تظهر) --- */
    const productDesc = document.getElementById("productDesc");
    if (productDesc) productDesc.innerHTML = product.description;

    /* --- أزرار الشراء --- */
    const addToCartBtn = document.getElementById("addToCartBtn");
    const whatsappBtn = document.getElementById("whatsappBtn");

    if (addToCartBtn) {
        if (product.inStock) {
            addToCartBtn.textContent = "أضف للسلة";
            addToCartBtn.disabled = false;
            addToCartBtn.classList.remove("btn-disabled");
            addToCartBtn.addEventListener("click", () => {
                addToCart(product.id);
            });
        } else {
            addToCartBtn.textContent = "خلص من المخزون";
            addToCartBtn.disabled = true;
            addToCartBtn.classList.add("btn-disabled");
        }
    }

    if (whatsappBtn) {
        whatsappBtn.addEventListener("click", () => {
            const message =
                `أهلاً FIRO Style 🧡\n\n` +
                `عايز أستفسر/أطلب المنتج ده:\n\n` +
                `📦 *${product.name}*\n` +
                `💰 السعر: ${formatPrice(product.price)}\n\n` +
                `ممكن تفاصيل أكتر؟`;
            openWhatsApp(message);
        });
    }
}

/* ============================================
   2.5) تحديث الـ Meta Tags ديناميكياً (SEO + OG)
   ============================================
   بيتحدث لما الصفحة تتحمل — عشان لو حد شارك
   رابط منتج معين، فيسبوك/تويتر يقرأوا العنوان
   والوصف والصح صح
   ============================================ */
function updateMetaTags(product) {
    const baseUrl = "https://firogist.github.io/firostyle/";
    const productUrl = `${baseUrl}product.html?id=${product.id}`;

    // الصورة: لو المسار نسبي، نضيف الـ baseUrl
    const productImage = product.image.startsWith("http")
        ? product.image
        : `${baseUrl}${product.image}`;

    // Title
    document.title = `${product.name} | FIRO Style`;

    // Meta description
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.content = product.description;

    // Canonical
    const canonical = document.getElementById("canonicalLink");
    if (canonical) canonical.href = productUrl;

    // Open Graph
    const ogTitle = document.getElementById("ogTitle");
    if (ogTitle) ogTitle.content = `${product.name} | FIRO Style`;

    const ogDesc = document.getElementById("ogDescription");
    if (ogDesc) ogDesc.content = product.description;

    const ogImage = document.getElementById("ogImage");
    if (ogImage) ogImage.content = productImage;

    const ogUrl = document.getElementById("ogUrl");
    if (ogUrl) ogUrl.content = productUrl;

    // Twitter Card
    const twTitle = document.getElementById("twitterTitle");
    if (twTitle) twTitle.content = `${product.name} | FIRO Style`;

    const twDesc = document.getElementById("twitterDescription");
    if (twDesc) twDesc.content = product.description;

    const twImage = document.getElementById("twitterImage");
    if (twImage) twImage.content = productImage;
}

/* ============================================
   3) عرض المنتجات المشابهة
   ============================================ */
function renderRelatedProducts(product) {
    const relatedSection = document.getElementById("relatedSection");
    const relatedGrid = document.getElementById("relatedProducts");

    if (!relatedSection || !relatedGrid) return;

    // نجيب منتجات نفس القسم، ما عدا المنتج الحالي
    let related = PRODUCTS.filter(
        p => p.category === product.category && p.id !== product.id
    );

    // لو مفيش كفاية في نفس القسم، نكمل من باقي المنتجات
    if (related.length < 3) {
        const others = PRODUCTS.filter(
            p => p.category !== product.category && p.id !== product.id
        );
        related = [...related, ...others];
    }

    // نعرض 4 منتجات بحد أقصى
    related = related.slice(0, 4);

    if (related.length === 0) {
        relatedSection.style.display = "none";
        return;
    }

    relatedSection.style.display = "block";
    relatedGrid.innerHTML = related.map(p => createProductCard(p)).join("");
}

/* ============================================
   4) حالة "المنتج غير موجود"
   ============================================ */
function showProductNotFound() {
    const productDetail = document.getElementById("productDetail");
    const productNotFound = document.getElementById("productNotFound");
    const relatedSection = document.getElementById("relatedSection");
    const breadcrumbProduct = document.getElementById("breadcrumbProduct");

    if (productDetail) productDetail.style.display = "none";
    if (relatedSection) relatedSection.style.display = "none";
    if (productNotFound) productNotFound.style.display = "block";
    if (breadcrumbProduct) breadcrumbProduct.textContent = "غير موجود";

    document.title = "المنتج غير موجود | FIRO Style";
}