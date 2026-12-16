package com.jsp.ecommerce.controller;

import com.jsp.ecommerce.dto.AddToCartRequest;
import com.jsp.ecommerce.dto.CartResponse;
import com.jsp.ecommerce.dto.UpdateCartItemRequest;
import com.jsp.ecommerce.security.SecurityUtils;
import com.jsp.ecommerce.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Shopping Cart", description = "Manage current user's shopping cart")
public class CartController {

    private final CartService cartService;

    @GetMapping
    @Operation(summary = "View my cart")
    public ResponseEntity<CartResponse> getCart() {
        return ResponseEntity.ok(cartService.getCart(SecurityUtils.getCurrentUserId()));
    }

    @PostMapping("/items")
    @Operation(summary = "Add a product to the cart")
    public ResponseEntity<CartResponse> addToCart(@RequestBody @Valid AddToCartRequest request) {
        return ResponseEntity.ok(cartService.addToCart(SecurityUtils.getCurrentUserId(), request));
    }

    @PutMapping("/items/{itemId}")
    @Operation(summary = "Change cart item quantity")
    public ResponseEntity<CartResponse> updateCartItem(
            @PathVariable Long itemId,
            @RequestBody @Valid UpdateCartItemRequest request
    ) {
        return ResponseEntity.ok(cartService.updateCartItem(SecurityUtils.getCurrentUserId(), itemId, request));
    }

    @DeleteMapping("/items/{itemId}")
    @Operation(summary = "Remove an item from the cart")
    public ResponseEntity<CartResponse> removeCartItem(@PathVariable Long itemId) {
        return ResponseEntity.ok(cartService.removeCartItem(SecurityUtils.getCurrentUserId(), itemId));
    }

    @DeleteMapping
    @Operation(summary = "Clear the cart")
    public ResponseEntity<Void> clearCart() {
        cartService.clearCart(SecurityUtils.getCurrentUserId());
        return ResponseEntity.noContent().build();
    }
}
