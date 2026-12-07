/* Eyad Store — static demo. Cart lives in localStorage; no server, no real orders. */
(function () {
  'use strict';

  var CART_KEY = 'eyad-demo-cart';
  var ORDER_KEY = 'eyad-demo-order';
  var CURRENCY = 'ج.م';

  function money(value) {
    return Number(value).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + ' ' + CURRENCY;
  }

  function productById(id) {
    return PRODUCTS.filter(function (p) { return String(p.id) === String(id); })[0] || null;
  }

  function categoryName(slug) {
    var c = CATEGORIES.filter(function (x) { return x.slug === slug; })[0];
    return c ? c.name : '';
  }

  function readCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch (e) { return {}; }
  }

  function writeCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderBadges();
  }

  function cartLines() {
    var cart = readCart();
    return Object.keys(cart).map(function (id) {
      var product = productById(id);
      return product ? { product: product, quantity: cart[id] } : null;
    }).filter(Boolean);
  }

  function cartCount() {
    return cartLines().reduce(function (sum, line) { return sum + line.quantity; }, 0);
  }

  function cartTotal() {
    return cartLines().reduce(function (sum, line) { return sum + line.product.price * line.quantity; }, 0);
  }

  function addToCart(id, quantity) {
    var product = productById(id);
    if (!product || product.stock < 1) return false;
    var cart = readCart();
    var current = cart[id] || 0;
    cart[id] = Math.min(current + (quantity || 1), product.stock);
    writeCart(cart);
    return true;
  }

  function setQuantity(id, quantity) {
    var product = productById(id);
    if (!product) return;
    var cart = readCart();
    if (quantity < 1) { delete cart[id]; }
    else { cart[id] = Math.min(quantity, product.stock); }
    writeCart(cart);
  }

  function removeFromCart(id) {
    var cart = readCart();
    delete cart[id];
    writeCart(cart);
  }

  function clearCart() {
    localStorage.removeItem(CART_KEY);
    renderBadges();
  }

  function renderBadges() {
    var count = cartCount();
    document.querySelectorAll('[data-cart-count]').forEach(function (node) {
      node.textContent = count;
      node.hidden = count === 0;
    });
  }

  function stockPill(product) {
    if (!product.stock) return '<span class="pill out">غير متوفر</span>';
    if (product.stock <= 3) return '<span class="pill low">آخر ' + product.stock + ' قطع</span>';
    return '<span class="pill ok">متوفر</span>';
  }

  function productCard(product) {
    return '' +
      '<article class="product-card">' +
        '<a class="thumb" href="product.html?id=' + product.id + '" tabindex="-1" aria-hidden="true">' +
          '<img src="' + product.image + '" alt="' + product.name + '" loading="lazy" width="800" height="600">' +
        '</a>' +
        '<div class="product-body">' +
          '<a class="name" href="product.html?id=' + product.id + '">' + product.name + '</a>' +
          stockPill(product) +
          '<div class="product-meta">' +
            '<span class="price num">' + money(product.price) + '</span>' +
            '<a class="btn btn-sm" href="product.html?id=' + product.id + '">تفاصيل</a>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function flash(message) {
    var box = document.getElementById('flash');
    if (!box) return;
    box.innerHTML = '<div class="flash success"><span>' + message + '</span>' +
      '<button type="button" aria-label="إغلاق">&times;</button></div>';
    box.querySelector('button').addEventListener('click', function () { box.innerHTML = ''; });
  }

  /* ---------- home page ---------- */
  function initHome() {
    var grid = document.getElementById('grid');
    if (!grid) return;
    var searchInput = document.getElementById('search-input');
    var sortSelect = document.getElementById('sort');
    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-category]'));
    var countNode = document.getElementById('result-count');
    var params = new URLSearchParams(location.search);
    var state = {
      q: params.get('q') || '',
      category: params.get('category') || '',
      sort: params.get('sort') || 'name'
    };

    if (searchInput) searchInput.value = state.q;
    if (sortSelect) sortSelect.value = state.sort;

    function syncUrl() {
      var next = new URLSearchParams();
      if (state.q) next.set('q', state.q);
      if (state.category) next.set('category', state.category);
      if (state.sort && state.sort !== 'name') next.set('sort', state.sort);
      var query = next.toString();
      history.replaceState(null, '', location.pathname + (query ? '?' + query : ''));
    }

    function render() {
      var items = PRODUCTS.slice();
      if (state.q) {
        var needle = state.q.trim().toLowerCase();
        items = items.filter(function (p) {
          return (p.name + ' ' + p.description).toLowerCase().indexOf(needle) !== -1;
        });
      }
      if (state.category) {
        items = items.filter(function (p) { return p.category === state.category; });
      }
      if (state.sort === 'price_asc') items.sort(function (a, b) { return a.price - b.price; });
      else if (state.sort === 'price_desc') items.sort(function (a, b) { return b.price - a.price; });
      else items.sort(function (a, b) { return a.name.localeCompare(b.name, 'ar'); });

      chips.forEach(function (chip) {
        var isActive = (chip.getAttribute('data-category') || '') === state.category;
        chip.classList.toggle('is-active', isActive);
      });

      var heading = document.getElementById('result-heading');
      if (heading) {
        heading.textContent = state.q ? 'نتائج البحث عن "' + state.q + '"'
          : state.category ? categoryName(state.category) : 'كل المنتجات';
      }
      if (countNode) countNode.textContent = items.length + ' منتج';

      if (!items.length) {
        grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' +
          '<h2>مفيش منتجات مطابقة</h2><p>جرّب كلمة بحث تانية أو شوف كل الأقسام.</p>' +
          '<a class="btn btn-primary" href="index.html">كل المنتجات</a></div>';
        return;
      }
      grid.innerHTML = items.map(productCard).join('');
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.q = searchInput.value;
        syncUrl();
        render();
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.sort = sortSelect.value;
        syncUrl();
        render();
      });
    }
    chips.forEach(function (chip) {
      chip.addEventListener('click', function (event) {
        event.preventDefault();
        state.category = chip.getAttribute('data-category') || '';
        syncUrl();
        render();
      });
    });

    render();
    renderBadges();
  }

  /* ---------- product page ---------- */
  function initProduct() {
    var root = document.getElementById('product-detail');
    if (!root) return;
    var id = new URLSearchParams(location.search).get('id');
    var product = productById(id);

    if (!product) {
      root.innerHTML = '<div class="empty"><h2>المنتج غير موجود</h2>' +
        '<p>الرابط ده مش مضبوط أو المنتج اتشال من المتجر.</p>' +
        '<a class="btn btn-primary" href="index.html">الرجوع للمتجر</a></div>';
      return;
    }

    document.title = product.name + ' — ' + STORE.name;
    var related = PRODUCTS.filter(function (p) {
      return p.category === product.category && p.id !== product.id;
    }).slice(0, 4);

    root.innerHTML = '' +
      '<div class="breadcrumb"><a href="index.html">الرئيسية</a> / ' +
        '<a href="index.html?category=' + product.category + '">' + categoryName(product.category) + '</a> / ' +
        product.name + '</div>' +
      '<div class="detail-layout">' +
        '<div class="detail-media"><img src="' + product.image + '" alt="' + product.name + '" width="800" height="600"></div>' +
        '<div class="card" style="padding:24px">' +
          '<h1>' + product.name + '</h1>' +
          '<div class="detail-price num">' + money(product.price) + '</div>' +
          stockPill(product) +
          '<p style="margin-top:16px;color:var(--ink-soft)">' + product.description + '</p>' +
          (product.stock
            ? '<form class="buy-form" id="buy-form">' +
                '<div class="qty-field"><label for="quantity">الكمية</label>' +
                '<input class="qty-input" id="quantity" type="number" name="quantity" value="1" min="1" max="' + product.stock + '" inputmode="numeric"></div>' +
                '<button class="btn btn-primary" type="submit">أضف للسلة</button>' +
                '<a class="btn btn-block" href="cart.html">السلة والدفع</a>' +
              '</form>'
            : '<p class="muted" style="margin-top:16px">المنتج خلص من المخزن. تقدر تشوف منتجات تانية من نفس القسم تحت.</p>') +
        '</div>' +
      '</div>' +
      (related.length
        ? '<section style="margin-top:32px"><div class="page-head"><div><h2>منتجات مشابهة</h2></div></div>' +
          '<div class="grid">' + related.map(productCard).join('') + '</div></section>'
        : '');

    var form = document.getElementById('buy-form');
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var qty = parseInt(document.getElementById('quantity').value, 10) || 1;
        addToCart(product.id, qty);
        flash('تمت إضافة ' + product.name + ' إلى السلة.');
      });
    }
    renderBadges();
  }

  /* ---------- cart page ---------- */
  function initCart() {
    var root = document.getElementById('cart-root');
    if (!root) return;

    function row(line) {
      var p = line.product;
      return '' +
        '<div class="cart-row" data-id="' + p.id + '">' +
          '<div class="thumb"><img src="' + p.image + '" alt="' + p.name + '" width="800" height="600"></div>' +
          '<div class="cart-main">' +
            '<a class="title" href="product.html?id=' + p.id + '">' + p.name + '</a>' +
            '<div class="unit num">سعر القطعة: ' + money(p.price) + '</div>' +
            '<div class="line-total num">' + money(p.price * line.quantity) + '</div>' +
          '</div>' +
          '<div class="cart-row-actions">' +
            '<div class="cart-qty">' +
              '<button class="btn btn-sm" type="button" data-step="-1" aria-label="تقليل">&minus;</button>' +
              '<input type="number" min="1" max="' + p.stock + '" value="' + line.quantity + '" inputmode="numeric" aria-label="الكمية">' +
              '<button class="btn btn-sm" type="button" data-step="1" aria-label="زيادة">+</button>' +
            '</div>' +
            '<button class="btn btn-sm btn-danger" type="button" data-remove>حذف</button>' +
          '</div>' +
        '</div>';
    }

    function render() {
      var lines = cartLines();
      if (!lines.length) {
        root.innerHTML = '<div class="empty"><h2>السلة فاضية</h2>' +
          '<p>ابدأ من المنتجات وارجع هنا لإتمام الطلب.</p>' +
          '<a class="btn btn-primary" href="index.html">تسوّق المنتجات</a></div>';
        return;
      }
      var count = lines.reduce(function (s, l) { return s + l.quantity; }, 0);
      var total = lines.reduce(function (s, l) { return s + l.product.price * l.quantity; }, 0);
      root.innerHTML = '' +
        '<div class="page-head"><div><h1>السلة</h1><p>عدد القطع: ' + count + '</p></div>' +
          '<a class="btn btn-ghost" href="index.html">متابعة التسوق</a></div>' +
        '<div class="cart-layout"><div class="cart-list">' + lines.map(row).join('') + '</div>' +
        '<aside class="card summary"><h2>ملخص الطلب</h2>' +
          '<div class="summary-row"><span>عدد القطع</span><span class="num">' + count + '</span></div>' +
          '<div class="summary-row"><span>الشحن</span><span>يحدد عند التأكيد</span></div>' +
          '<div class="summary-row total"><span>الإجمالي</span><span class="num">' + money(total) + '</span></div>' +
          '<a class="btn btn-primary btn-block" style="margin-top:16px" href="checkout.html">إتمام الطلب</a>' +
          '<p class="small muted" style="margin:12px 0 0">ده متجر تجريبي — مفيش دفع ولا شحن حقيقي.</p>' +
        '</aside></div>';

      root.querySelectorAll('[data-id]').forEach(function (rowNode) {
        var id = rowNode.getAttribute('data-id');
        var input = rowNode.querySelector('input[type=number]');
        rowNode.querySelectorAll('[data-step]').forEach(function (button) {
          button.addEventListener('click', function () {
            var step = parseInt(button.getAttribute('data-step'), 10);
            var next = (parseInt(input.value, 10) || 1) + step;
            setQuantity(id, next);
            render();
          });
        });
        input.addEventListener('change', function () {
          setQuantity(id, parseInt(input.value, 10) || 1);
          render();
        });
        rowNode.querySelector('[data-remove]').addEventListener('click', function () {
          removeFromCart(id);
          render();
        });
      });
    }

    render();
    renderBadges();
  }

  /* ---------- checkout page ---------- */
  function initCheckout() {
    var form = document.getElementById('checkout-form');
    if (!form) return;
    var summary = document.getElementById('checkout-summary');
    var lines = cartLines();

    if (!lines.length) {
      summary.innerHTML = '<div class="empty"><h2>السلة فاضية</h2>' +
        '<p>أضف منتجاً أولاً عشان تكمل الطلب.</p>' +
        '<a class="btn btn-primary" href="index.html">تسوّق المنتجات</a></div>';
      form.hidden = true;
      return;
    }

    var total = lines.reduce(function (s, l) { return s + l.product.price * l.quantity; }, 0);
    summary.innerHTML = '<h2>الطلب</h2>' + lines.map(function (l) {
      return '<div class="summary-row"><span>' + l.product.name + ' × ' + l.quantity + '</span>' +
        '<span class="num">' + money(l.product.price * l.quantity) + '</span></div>';
    }).join('') + '<div class="summary-row total"><span>الإجمالي</span><span class="num">' + money(total) + '</span></div>';

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = form.elements.customer_name.value.trim();
      var phone = form.elements.phone.value.trim();
      var address = form.elements.address.value.trim();
      var digits = phone.replace(/\D/g, '');
      var ok = true;

      document.getElementById('error-name').textContent = name.length < 3 ? 'اكتب الاسم بالكامل.' : '';
      document.getElementById('error-phone').textContent = digits.length < 8 ? 'رقم الهاتف غير صحيح.' : '';
      document.getElementById('error-address').textContent = address.length < 5 ? 'اكتب العنوان بالتفصيل.' : '';
      ok = name.length >= 3 && digits.length >= 8 && address.length >= 5;
      if (!ok) return;

      var reference = 'DEMO-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      var order = {
        reference: reference,
        name: name,
        phone: phone,
        address: address,
        notes: form.elements.notes.value.trim(),
        total: total,
        items: lines.map(function (l) {
          return { name: l.product.name, price: l.product.price, quantity: l.quantity };
        })
      };
      sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
      clearCart();
      location.href = 'success.html?ref=' + encodeURIComponent(reference);
    });

    renderBadges();
  }

  /* ---------- success page ---------- */
  function initSuccess() {
    var root = document.getElementById('order-root');
    if (!root) return;
    var order = null;
    try { order = JSON.parse(sessionStorage.getItem(ORDER_KEY)); } catch (e) { order = null; }
    var reference = new URLSearchParams(location.search).get('ref');

    if (!order || (reference && order.reference !== reference)) {
      root.innerHTML = '<div class="empty"><h2>مفيش طلب معروض</h2>' +
        '<p>ده متجر تجريبي، والطلبات بتتحفظ في المتصفح بس. اعمل طلب جديد من السلة.</p>' +
        '<a class="btn btn-primary" href="index.html">الرجوع للمتجر</a></div>';
      return;
    }

    root.innerHTML = '' +
      '<div class="page-head"><div><h1>تم إنشاء الطلب</h1>' +
        '<p>رقم الطلب <strong class="num">' + order.reference + '</strong> — تجريبي، مش هيتبعت حاجة.</p></div>' +
        '<span class="pill ok">تجريبي</span></div>' +
      '<div class="cart-layout">' +
        '<div class="card" style="overflow:hidden"><div class="order-lines">' +
          order.items.map(function (item) {
            return '<div class="order-line"><div><div class="title">' + item.name + '</div>' +
              '<div class="unit num">' + item.quantity + ' × ' + money(item.price) + '</div></div>' +
              '<span class="price num">' + money(item.price * item.quantity) + '</span></div>';
          }).join('') +
        '</div></div>' +
        '<aside class="card summary"><h2>بيانات التوصيل</h2>' +
          '<div class="summary-row"><span>الاسم</span><span id="order-name"></span></div>' +
          '<div class="summary-row"><span>الهاتف</span><span class="num" dir="ltr" id="order-phone"></span></div>' +
          '<div class="summary-row"><span>العنوان</span><span id="order-address"></span></div>' +
          (order.notes ? '<div class="summary-row"><span>ملاحظات</span><span id="order-notes"></span></div>' : '') +
          '<div class="summary-row total"><span>الإجمالي</span><span class="num">' + money(order.total) + '</span></div>' +
          '<a class="btn btn-primary btn-block" style="margin-top:16px" href="index.html">متابعة التسوق</a>' +
        '</aside>' +
      '</div>' +
      '<div class="demo-note">دي نسخة تجريبية للعرض فقط: مفيش دفع، ولا شحن، ولا طلب حقيقي. البيانات اللي كتبتها محفوظة في متصفحك ومش بتتبعت لأي مكان.</div>';

    document.getElementById('order-name').textContent = order.name;
    document.getElementById('order-phone').textContent = order.phone;
    document.getElementById('order-address').textContent = order.address;
    if (order.notes) document.getElementById('order-notes').textContent = order.notes;
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHome();
    initProduct();
    initCart();
    initCheckout();
    initSuccess();
    renderBadges();
  });
})();
