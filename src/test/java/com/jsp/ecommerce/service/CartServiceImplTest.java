package com.jsp.ecommerce.service;

import com.jsp.ecommerce.dto.AddToCartRequest;
import com.jsp.ecommerce.dto.CartResponse;
import com.jsp.ecommerce.entity.Cart;
import com.jsp.ecommerce.entity.CartItem;
import com.jsp.ecommerce.entity.Product;
import com.jsp.ecommerce.entity.User;
import com.jsp.ecommerce.exception.BadRequestException;
import com.jsp.ecommerce.repository.CartItemRepository;
import com.jsp.ecommerce.repository.CartRepository;
import com.jsp.ecommerce.repository.ProductRepository;
import com.jsp.ecommerce.service.imp.CartServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartServiceImplTest {

    @Mock
    private CartRepository cartRepository;
    @Mock
    private CartItemRepository cartItemRepository;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private UserService userService;

    @InjectMocks
    private CartServiceImpl cartService;

    @Test
    void addToCart_shouldIncrementQuantityIfProductAlreadyInCart() {
        User user = User.builder().id(1L).build();
        Product product = Product.builder()
                .id(12L)
                .name("Wireless Mouse")
                .price(new BigDecimal("799.00"))
                .active(true)
                .build();

        Cart cart = Cart.builder().id(1L).user(user).items(new ArrayList<>()).build();
        CartItem existing = CartItem.builder().id(5L).cart(cart).product(product).quantity(1).build();
        cart.getItems().add(existing);

        when(productRepository.findById(12L)).thenReturn(Optional.of(product));
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));
        when(cartRepository.save(any(Cart.class))).thenAnswer(inv -> inv.getArgument(0));

        AddToCartRequest req = new AddToCartRequest();
        req.setProductId(12L);
        req.setQuantity(2);

        CartResponse response = cartService.addToCart(1L, req);

        assertEquals(1, response.getItems().size());
        assertEquals(3, response.getItems().get(0).getQuantity());
        assertEquals(new BigDecimal("2397.00"), response.getTotalAmount());
    }

    @Test
    void addToCart_shouldRejectInactiveProduct() {
        Product inactive = Product.builder().id(12L).active(false).build();
        when(productRepository.findById(12L)).thenReturn(Optional.of(inactive));

        AddToCartRequest req = new AddToCartRequest();
        req.setProductId(12L);
        req.setQuantity(1);

        assertThrows(BadRequestException.class, () -> cartService.addToCart(1L, req));
    }
}
