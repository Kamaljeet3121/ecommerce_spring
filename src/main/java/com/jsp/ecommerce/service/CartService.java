package com.jsp.ecommerce.service;

import com.jsp.ecommerce.dto.AddToCartRequest;
import com.jsp.ecommerce.dto.CartResponse;
import com.jsp.ecommerce.dto.UpdateCartItemRequest;

public interface CartService {
    CartResponse getCart(Long userId);

    CartResponse addToCart(Long userId, AddToCartRequest req);

    CartResponse updateCartItem(Long userId, Long itemId, UpdateCartItemRequest req);

    CartResponse removeCartItem(Long userId, Long itemId);

    void clearCart(Long userId);
}
