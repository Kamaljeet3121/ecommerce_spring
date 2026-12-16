package com.jsp.ecommerce.service;

import com.jsp.ecommerce.dto.OrderResponse;
import com.jsp.ecommerce.dto.PlaceOrderRequest;
import com.jsp.ecommerce.enums.OrderStatus;

import java.util.List;

public interface OrderService {
    OrderResponse placeOrder(Long userId, PlaceOrderRequest req);

    List<OrderResponse> getMyOrders(Long userId);

    OrderResponse getOrderById(Long userId, Long orderId);

    OrderResponse cancelOrder(Long userId, Long orderId);

    List<OrderResponse> getAllOrders();

    OrderResponse updateOrderStatus(Long orderId, OrderStatus status);
}
