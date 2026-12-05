import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CartProvider, useCart } from './CartContext';

describe('CartContext', () => {
  it('keeps guest cart items locally and calculates quantities', () => {
    const { result } = renderHook(() => useCart(), { wrapper: CartProvider });
    const product = { id: 7, price: '10.25', name: { en: 'Desk lamp' } };

    act(() => result.current.addItem(product, null, 2));
    expect(result.current.count).toBe(2);
    expect(result.current.subtotal).toBe(20.5);
    expect(JSON.parse(localStorage.getItem('store-cart-v1'))[0].product.id).toBe(7);
  });
});
