let PRODUCTS = [
    { id: 1, name: "Ноутбук", price: 35000.00 },
    { id: 2, name: "Бездротова миша", price: 850.50 },
    { id: 3, name: "Механічна клавіатура", price: 2100.00 },
    { id: 4, name: "Веб-камера Full HD", price: 1500.00 },
    { id: 5, name: "Монітор 27 дюймів", price: 12500.00 },
];

function getCookie(name) {
    let matches = document.cookie.match(new RegExp(
        "(?:^|; )" + name.replace(/([\.$?*|{}\(\)\[\]\\\/\+^])/g, '\\$1') + "=([^;]*)"
    ));
    return matches ? decodeURIComponent(matches[1]) : undefined;
}

function setCookie(name, value, attributes = {}) {

    attributes = {
        path: '/',
        ...attributes
    };

    if (attributes.expires instanceof Date) {
        attributes.expires = attributes.expires.toUTCString();
    }

    let updatedCookie = encodeURIComponent(name) + "=" + encodeURIComponent(value);

    for (let attributeKey in attributes) {
        updatedCookie += "; " + attributeKey;
        let attributeValue = attributes[attributeKey];
        if (attributeValue !== true) {
            updatedCookie += "=" + attributeValue;
        }
    }

    document.cookie = updatedCookie;
}

function getCart() {
    let cartString = getCookie('cart');
    try {
        return cartString ? JSON.parse(cartString) : {};
    } catch (e) {
        return {};
    }
}

function saveCart(cart) {
    let oneWeekInSeconds = 7 * 24 * 60 * 60;
    setCookie('cart', JSON.stringify(cart), { 'max-age': oneWeekInSeconds });
}

function addToCart(productId) {
    let cart = getCart();
    let id = productId.toString();

    cart[id] = (cart[id] || 0) + 1;

    saveCart(cart);

    alert('Товар додано до кошика! Залишайтеся в Каталозі.');
}

function updateCart(productId, newQty) {
    let cart = getCart();
    let id = productId.toString();

    if (newQty > 0) {
        cart[id] = newQty;
    } else {
        delete cart[id];
    }

    saveCart(cart);

    if (document.getElementById('cart-items')) {
        window.location.reload();
    }
}

function renderCatalog() {
    let container = document.getElementById('product-container');
    if (!container) return;

    let html = '';

    PRODUCTS.forEach(product => {
        html += `
            <div class="product-card">
                <h3>${product.name}</h3>
                <p class="price">${product.price.toFixed(2)} грн</p>
                <button onclick="addToCart(${product.id})" class="buy-button">
                    Купити
                </button>
            </div>
        `;
    });

    container.innerHTML = html;
}

function renderCart() {
    let cartContainer = document.getElementById('cart-items');
    let totalPriceElement = document.getElementById('total-price');
    let emptyMessage = document.getElementById('empty-cart-message');
    let clearCartButton = document.getElementById('clear-cart-button');

    if (!cartContainer) return;

    let cart = getCart();
    let productMap = PRODUCTS.reduce((map, p) => { map[p.id] = p; return map; }, {});
    let total = 0;
    let itemsHtml = '';
    let productIdsInCart = Object.keys(cart);

    if (productIdsInCart.length === 0) {
        cartContainer.innerHTML = '';
        emptyMessage.classList.remove('hidden');
        clearCartButton.style.display = 'none';
        totalPriceElement.textContent = '0.00';
        return;
    }

    emptyMessage.classList.add('hidden');
    clearCartButton.style.display = 'block';

    productIdsInCart.forEach(id => {
        let product = productMap[id];
        let qty = cart[id];

        if (product) {
            let itemTotal = product.price * qty;
            total += itemTotal;

            itemsHtml += `
                <div class="cart-item" data-product-id="${id}">
                    <div class="item-details">
                        <h4>${product.name}</h4>
                        <p>Ціна за одиницю: ${product.price.toFixed(2)} грн</p>
                    </div>
                    <div class="item-controls">
                        <button onclick="updateCart(${id}, ${qty - 1})" class="qty-minus">-</button>
                        <span class="item-quantity">${qty}</span>
                        <button onclick="updateCart(${id}, ${qty + 1})" class="qty-plus">+</button>
                        <span class="item-total-price">${itemTotal.toFixed(2)} грн</span>
                        <button onclick="updateCart(${id}, 0)" class="remove-button">Видалити</button>
                    </div>
                </div>
            `;
        }
    });

    cartContainer.innerHTML = itemsHtml;
    totalPriceElement.textContent = total.toFixed(2);

    clearCartButton.onclick = () => {
        saveCart({});
        window.location.reload();
    };
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('product-container')) {
        renderCatalog();
    } else if (document.getElementById('cart-items')) {
        renderCart();
    }
});