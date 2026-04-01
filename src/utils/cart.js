// This file stores shopping cart data in the browser local storage.
const CART_KEY = 'cartify_cart';

// This method reads the current cart from local storage.
export function readCart() {
  try {
    const rawCart = localStorage.getItem(CART_KEY);

    if (!rawCart) {
      return [];
    }

    return JSON.parse(rawCart);
  } catch (error) {
    console.error('Failed to read cart', error);
    return [];
  }
}

// This method saves the cart and tells the UI to refresh the cart count.
export function writeCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('cart-updated'));
}

// This method adds one product to the cart.
export function addCartItem(product) {
  const cartItems = readCart();
  let foundIndex = -1;

  for (let index = 0; index < cartItems.length; index += 1) {
    if (cartItems[index].id === product.id) {
      foundIndex = index;
    }
  }

  if (foundIndex === -1) {
    const newItem = { ...product, quantity: 1 };
    cartItems.push(newItem);
  } else {
    const currentItem = cartItems[foundIndex];
    let nextQuantity = currentItem.quantity + 1;

    if (product.stock !== null && product.stock !== undefined && nextQuantity > product.stock) {
      nextQuantity = product.stock;
    }

    cartItems[foundIndex] = {
      ...currentItem,
      ...product,
      quantity: nextQuantity,
    };
  }

  writeCart(cartItems);
}

// This method updates the quantity for one cart item.
export function updateCartQuantity(productId, quantity) {
  const currentCart = readCart();
  const nextCart = [];

  for (let index = 0; index < currentCart.length; index += 1) {
    const currentItem = currentCart[index];

    if (currentItem.id === productId) {
      if (quantity > 0) {
        nextCart.push({ ...currentItem, quantity });
      }
    } else {
      nextCart.push(currentItem);
    }
  }

  writeCart(nextCart);
}

// This method removes one item from the cart.
export function removeCartItem(productId) {
  const currentCart = readCart();
  const nextCart = [];

  for (let index = 0; index < currentCart.length; index += 1) {
    const currentItem = currentCart[index];

    if (currentItem.id !== productId) {
      nextCart.push(currentItem);
    }
  }

  writeCart(nextCart);
}

// This method clears the full cart.
export function clearCart() {
  writeCart([]);
}

// This method counts how many items are in the cart.
export function getCartCount() {
  const cartItems = readCart();
  let itemCount = 0;

  for (let index = 0; index < cartItems.length; index += 1) {
    itemCount = itemCount + cartItems[index].quantity;
  }

  return itemCount;
}

// This method calculates the full cart subtotal.
export function getCartSubtotal() {
  const cartItems = readCart();
  let subtotal = 0;

  for (let index = 0; index < cartItems.length; index += 1) {
    const currentItem = cartItems[index];
    subtotal = subtotal + (currentItem.price * currentItem.quantity);
  }

  return subtotal;
}
