// 简易购物车（localStorage）
(function() {
	const STORAGE_KEY = 'cartItems';

	function readCart() {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			return raw ? JSON.parse(raw) : [];
		} catch (e) {
			return [];
		}
	}

	function writeCart(items) {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
		window.dispatchEvent(new CustomEvent('cart:changed', { detail: { items } }));
	}

	function findIndex(items, id) {
		return items.findIndex(it => String(it.id) === String(id));
	}

	function addToCart(product, qty = 1) {
		const items = readCart();
		const idx = findIndex(items, product.id);
		if (idx >= 0) {
			items[idx].qty += qty;
		} else {
			items.push({ id: product.id, title: product.title, price: product.price, image: product.image, qty });
		}
		writeCart(items);
	}

	function setQuantity(id, qty) {
		const items = readCart();
		const idx = findIndex(items, id);
		if (idx >= 0) {
			items[idx].qty = Math.max(1, qty);
			writeCart(items);
		}
	}

	function increment(id) {
		const items = readCart();
		const idx = findIndex(items, id);
		if (idx >= 0) { items[idx].qty += 1; writeCart(items); }
	}

	function decrement(id) {
		const items = readCart();
		const idx = findIndex(items, id);
		if (idx >= 0) { items[idx].qty = Math.max(1, items[idx].qty - 1); writeCart(items); }
	}

	function removeItem(id) {
		const items = readCart().filter(it => String(it.id) !== String(id));
		writeCart(items);
	}

	function clearCart() {
		writeCart([]);
	}

	function getCart() { return readCart(); }
	function getTotal() { return readCart().reduce((s, it) => s + it.price * it.qty, 0); }

	window.Cart = { addToCart, setQuantity, increment, decrement, removeItem, clearCart, getCart, getTotal };
})();


