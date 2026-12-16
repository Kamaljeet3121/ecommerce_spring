package com.jsp.ecommerce.service;

import com.jsp.ecommerce.dto.OrderResponse;
import com.jsp.ecommerce.dto.PlaceOrderRequest;
import com.jsp.ecommerce.entity.*;
import com.jsp.ecommerce.enums.OrderStatus;
import com.jsp.ecommerce.exception.BadRequestException;
import com.jsp.ecommerce.repository.AddressRepository;
import com.jsp.ecommerce.repository.CartRepository;
import com.jsp.ecommerce.repository.OrderRepository;
import com.jsp.ecommerce.service.imp.OrderServiceImpl;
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
class OrderServiceImplTest {

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private CartRepository cartRepository;
    @Mock
    private AddressRepository addressRepository;
    @Mock
    private UserService userService;

    @InjectMocks
    private OrderServiceImpl orderService;

    @Test
    void placeOrder_shouldCopyPriceAtPurchaseAndClearCart() {
        User user = User.builder().id(1L).build();
        Address address = Address.builder()
                .id(4L).street("12 MG Road").city("Bengaluru").state("Karnataka")
                .pincode("560001").country("India").user(user).build();
        Product product = Product.builder()
                .id(12L).name("Wireless Mouse").price(new BigDecimal("799.00")).active(true).build();

        Cart cart = Cart.builder().id(1L).user(user).items(new ArrayList<>()).build();
        cart.getItems().add(CartItem.builder().id(5L).cart(cart).product(product).quantity(2).build());

        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));
        when(addressRepository.findByIdAndUserId(4L, 1L)).thenReturn(Optional.of(address));
        when(userService.findById(1L)).thenReturn(user);
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(101L);
            return o;
        });

        PlaceOrderRequest req = new PlaceOrderRequest();
        req.setAddressId(4L);

        OrderResponse res = orderService.placeOrder(1L, req);

        assertEquals(101L, res.getId());
        assertEquals(OrderStatus.PENDING, res.getStatus());
        assertEquals(new BigDecimal("1598.00"), res.getTotalAmount());
        assertEquals(new BigDecimal("799.00"), res.getItems().get(0).getPriceAtPurchase());
        assertTrue(cart.getItems().isEmpty());
    }

    @Test
    void placeOrder_shouldThrowBadRequestWhenCartIsEmpty() {
        Cart emptyCart = Cart.builder().id(1L).items(new ArrayList<>()).build();
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(emptyCart));

        PlaceOrderRequest req = new PlaceOrderRequest();
        req.setAddressId(4L);

        assertThrows(BadRequestException.class, () -> orderService.placeOrder(1L, req));
    }

    @Test
    void cancelOrder_shouldRejectNonPendingOrder() {
        User user = User.builder().id(1L).build();
        Order shippedOrder = Order.builder().id(101L).user(user).status(OrderStatus.SHIPPED).build();
        when(orderRepository.findById(101L)).thenReturn(Optional.of(shippedOrder));

        assertThrows(BadRequestException.class, () -> orderService.cancelOrder(1L, 101L));
    }
}
