"use client";

import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // When the page opens, load the saved cart from this browser
  useEffect(() => {
    try {
      const saved = localStorage.getItem("iceland-cart");
      if (saved) setItems(JSON.parse(saved));
    } catch (error) {
      // if reading fails, we simply start with an empty cart
    }
    setLoaded(true);
  }, []);

  // Every time the cart changes, save it in this browser
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("iceland-cart", JSON.stringify(items));
    } catch (error) {
      // if saving fails, the cart still works until the page is closed
    }
  }, [items, loaded]);

  function addItem(product) {
    setItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...current,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image || null,
          quantity: 1,
        },
      ];
    });
  }

  function changeQuantity(id, change) {
    setItems((current) =>
      current
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + change } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  function clearCart() {
    setItems([]);
  }

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, count, total, addItem, changeQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}