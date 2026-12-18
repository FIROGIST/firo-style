/* ============================================
   FIRO Style - Cart Logic
   منطق السلة (إضافة / حذف / حساب / واتساب)
   ============================================
   
   السلة بتتحفظ في localStorage بتاع المتصفح
   يعني لو المستخدم قفل الصفحة ورجع، هيلاقي سلته زي ما هي
   
   ⚠️ بيعتمد على js/config.js (لرقم الواتساب)
   ============================================ */

const CART_KEY = "firo_cart";

/* ============================================
   الوظائف الأساسية للسلة
   ============================================ */

/* قراءة السلة من localStorage */
function getCart() {
    try {
        const cart = localStorage.getItem(CART_KEY);
        return cart ? JSON.parse(cart) : [];
    } catch (e) {
        console.error("خطأ في قراءة السلة:", e);
        return [];
    }
}

/* حفظ السلة في localStorage */
function saveCart(cart) {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        updateCartCount();
    } catch (e) {
        console.error("خطأ في حفظ السلة:", e);
    }
}

/* إضافة منتج للسلة */
function addToCart(productId, quantity = 1) {
    const product = getProductById(productId);
    if (!product) {
        console.warn("المنتج غير موجود:", productId);
        return;
    }

    if (!product.inStock) {
        showToast("عذراً، المنتج ده خلص من المخزون", "error");
        return;
    }

    const cart = getCart();
    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: quantity
        });
    }

    saveCart(cart);
    showToast(`تمت إضافة "${product.name}" للسلة ✅`, "success");
}

/* حذف منتج من السلة */
function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    renderCartPage(); // لو إحنا في صفحة السلة
    showToast("تم حذف المنتج من السلة", "info");
}

/* تحديث كمية منتج */
function updateQuantity(productId, newQuantity) {
    const cart = getCart();
    const item = cart.find(i => i.id === productId);

    if (!item) return;

    if (newQuantity <= 0) {
        removeFromCart(productId);
        return;
    }

    item.quantity = newQuantity;
    saveCart(cart);
    renderCartPage();
}

/* تفريغ السلة */
function clearCart() {
    if (confirm("هل أنت متأكد إنك عايز تفرّغ السلة؟")) {
        saveCart([]);
        renderCartPage();
        showToast("تم تفريغ السلة", "info");
    }
}

/* حساب الإجمالي */
function getCartTotal() {
    return getCart().reduce((total, item) => total + (item.price * item.quantity), 0);
}

/* عدد القطع في السلة */
function getCartItemsCount() {
    return getCart().reduce((count, item) => count + item.quantity, 0);
}

/* ============================================
   تحديث العداد في الهيدر
   ============================================ */
function updateCartCount() {
    const countEl = document.getElementById("cartCount");
    if (countEl) {
        const count = getCartItemsCount();
        countEl.textContent = count;
        countEl.style.display = count > 0 ? "flex" : "none";
    }
}

/* ============================================
   رسم صفحة السلة (cart.html)
   ============================================ */
function renderCartPage() {
    const cartContainer = document.getElementById("cartItems");
    const cartSummary = document.getElementById("cartSummary");
    const cartEmpty = document.getElementById("cartEmpty");
    const cartLayout = document.getElementById("cartLayout");

    if (!cartContainer) return; // إحنا مش في صفحة السلة

    const cart = getCart();

    /* لو السلة فاضية */
    if (cart.length === 0) {
        cartContainer.innerHTML = "";
        if (cartLayout) cartLayout.style.display = "none";
        if (cartEmpty) cartEmpty.style.display = "block";
        return;
    }

    /* لو فيه منتجات */
    if (cartEmpty) cartEmpty.style.display = "none";
    if (cartLayout) cartLayout.style.display = "grid";
    if (cartSummary) cartSummary.style.display = "block";

    cartContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <div class="cart-item-img" style="background-image: url('${item.image}');"></div>
            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p class="cart-item-price">${formatPrice(item.price)}</p>
            </div>
            <div class="cart-item-qty">
                <button onclick="updateQuantity(${item.id}, ${item.quantity - 1})" aria-label="تقليل">−</button>
                <span>${item.quantity}</span>
                <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})" aria-label="زيادة">+</button>
            </div>
            <div class="cart-item-total">
                ${formatPrice(item.price * item.quantity)}
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})" aria-label="حذف">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
            </button>
        </div>
    `).join("");

    /* تحديث الأرقام */
    const total = getCartTotal();
    const count = getCartItemsCount();

    const totalEl = document.getElementById("cartTotal");
    const grandTotalEl = document.getElementById("cartGrandTotal");
    const countEl = document.getElementById("cartItemsCount");

    if (totalEl) totalEl.textContent = formatPrice(total);
    if (grandTotalEl) grandTotalEl.textContent = formatPrice(total);
    if (countEl) countEl.textContent = count;
}

/* ============================================
   إرسال الطلب على واتساب
   ============================================
   بيستخدم getWhatsAppLink() من js/config.js
   ============================================ */
function checkoutViaWhatsApp() {
    const cart = getCart();

    if (cart.length === 0) {
        showToast("السلة فاضية! ضيف منتجات الأول", "error");
        return;
    }

    let message = "🛍️ *طلب جديد من FIRO Style*\n\n";
    message += "📋 *تفاصيل الطلب:*\n";
    message += "━━━━━━━━━━━━━━━\n\n";

    cart.forEach((item, index) => {
        message += `${index + 1}. *${item.name}*\n`;
        message += `   الكمية: ${item.quantity} × ${formatPrice(item.price)}\n`;
        message += `   الإجمالي: ${formatPrice(item.price * item.quantity)}\n\n`;
    });

    message += "━━━━━━━━━━━━━━━\n";
    message += `💰 *الإجمالي الكلي: ${formatPrice(getCartTotal())}*\n\n`;
    message += "📝 *بياناتي:*\n";
    message += "الاسم: \n";
    message += "العنوان: \n";
    message += "رقم الموبايل: \n\n";
    message += "شكراً ليكم 🧡";

    // ⚠️ الرقم جاي من js/config.js
    window.open(getWhatsAppLink(message), "_blank");
}

/* ============================================
   Toast Notifications
   ============================================ */
function showToast(message, type = "info") {
    // إزالة أي toast قديم
    const oldToast = document.querySelector(".toast");
    if (oldToast) oldToast.remove();

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // أنيميشن دخول
    requestAnimationFrame(() => toast.classList.add("show"));

    // إخفاء بعد 3 ثواني
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/* ============================================
   تهيئة أولية
   ============================================ */
document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    renderCartPage();
});