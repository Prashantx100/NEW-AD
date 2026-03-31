import React, { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        try {
            const storedCart = localStorage.getItem('ams-cart');
            return storedCart ? JSON.parse(storedCart) : [];
        } catch (e) {
            console.error("Could not load cart from storage:", e);
            return [];
        }
    });

    // Persist to local storage whenever cart changes
    useEffect(() => {
        localStorage.setItem('ams-cart', JSON.stringify(cartItems));
    }, [cartItems]);

    const addToCart = (item) => {
        // Check for duplicates if needed, or allow multiple
        setCartItems((prev) => [...prev, item]);
    };

    const removeFromCart = (itemId) => {
        setCartItems((prev) => prev.filter((item) => item.id !== itemId));
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const cartSummary = {
        itemCount: cartItems.length,
        subtotal: cartItems.reduce((sum, item) => sum + (item.price || item.rate || 0), 0),
        get grandTotal() { return this.subtotal; } // Simple getter or just assign it
    };

    // Provide saveCart for compatibility or direct state manipulation if carefully used
    const saveCart = (newCart) => {
        setCartItems(newCart);
    };

    return (
        <CartContext.Provider
            value={{
                cartItems,
                addToCart,
                removeFromCart,
                clearCart,
                cartSummary,
                saveCart
            }}
        >
            {children}
        </CartContext.Provider>
    );
};
