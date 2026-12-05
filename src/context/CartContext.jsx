import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const CART_KEY = 'store-cart-v1';

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);
  useEffect(() => localStorage.setItem(CART_KEY, JSON.stringify(items)), [items]);

  const addItem = (product, variant, quantity = 1) =>
    setItems((current) => {
      const key = `${product.id}:${variant?.id || 'default'}`;
      const found = current.find((item) => item.key === key);
      if (found)
        return current.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item,
        );
      return [...current, { key, product, variant, quantity }];
    });
  const updateQuantity = (key, quantity) =>
    setItems((current) =>
      current.map((item) =>
        item.key === key ? { ...item, quantity: Math.max(1, Math.min(30, quantity)) } : item,
      ),
    );
  const removeItem = (key) => setItems((current) => current.filter((item) => item.key !== key));
  const clear = () => setItems([]);
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) => total + Number(item.variant?.price ?? item.product.price) * item.quantity,
    0,
  );
  const value = useMemo(
    () => ({ items, count, subtotal, addItem, updateQuantity, removeItem, clear }),
    [items, count, subtotal],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
