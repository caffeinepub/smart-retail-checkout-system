import { useMemo, useState } from "react";

export interface CartItem {
  productCode: string;
  name: string;
  price: number;
  quantity: number;
  availableStock: number;
}

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addItem = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productCode === item.productCode);
      if (existing) {
        return prev.map((i) =>
          i.productCode === item.productCode
            ? {
                ...i,
                quantity: Math.min(
                  i.quantity + item.quantity,
                  i.availableStock,
                ),
              }
            : i,
        );
      }
      return [...prev, item];
    });
  };

  const updateQuantity = (productCode: string, quantity: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.productCode === productCode
          ? {
              ...item,
              quantity: Math.max(1, Math.min(quantity, item.availableStock)),
            }
          : item,
      ),
    );
  };

  const removeItem = (productCode: string) => {
    setCart((prev) => prev.filter((item) => item.productCode !== productCode));
  };

  const clearCart = () => {
    setCart([]);
  };

  const total = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const itemCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  return {
    cart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    total,
    itemCount,
  };
}
