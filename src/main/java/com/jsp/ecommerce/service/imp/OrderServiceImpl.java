package com.jsp.ecommerce.service.imp;

import com.jsp.ecommerce.dto.AddressResponse;
import com.jsp.ecommerce.dto.OrderItemResponse;
import com.jsp.ecommerce.dto.OrderResponse;
import com.jsp.ecommerce.dto.PlaceOrderRequest;
import com.jsp.ecommerce.entity.*;
import com.jsp.ecommerce.enums.OrderStatus;
import com.jsp.ecommerce.exception.BadRequestException;
import com.jsp.ecommerce.exception.ForbiddenException;
import com.jsp.ecommerce.exception.ResourceNotFoundException;
import com.jsp.ecommerce.repository.AddressRepository;
import com.jsp.ecommerce.repository.CartRepository;
import com.jsp.ecommerce.repository.OrderRepository;
import com.jsp.ecommerce.service.OrderService;
import com.jsp.ecommerce.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final AddressRepository addressRepository;
    private final UserService userService;

    @Override
    @Transactional
    public OrderResponse placeOrder(Long userId, PlaceOrderRequest req) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new BadRequestException("Cart is empty"));

        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cart is empty");
        }

        Address shippingAddress = addressRepository.findByIdAndUserId(req.getAddressId(), userId)
                .orElseThrow(() -> new BadRequestException("Shipping address does not exist or does not belong to you"));

        User user = userService.findById(userId);

        Order order = Order.builder()
                .user(user)
                .address(shippingAddress)
                .status(OrderStatus.PENDING)
                .orderDate(LocalDateTime.now())
                .build();

        BigDecimal totalAmount = BigDecimal.ZERO;
        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();
            if (!product.isActive()) {
                throw new BadRequestException("Product '" + product.getName() + "' is no longer active");
            }

            BigDecimal priceAtPurchase = product.getPrice();
            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(cartItem.getQuantity())
                    .priceAtPurchase(priceAtPurchase)
                    .build();
            order.getItems().add(orderItem);

            totalAmount = totalAmount.add(priceAtPurchase.multiply(BigDecimal.valueOf(cartItem.getQuantity())));
        }

        order.setTotalAmount(totalAmount);
        Order savedOrder = orderRepository.save(order);

        cart.getItems().clear();
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);

        return toOrderResponse(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(Long userId) {
        return orderRepository.findByUserIdOrderByOrderDateDesc(userId).stream()
                .map(this::toOrderResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long userId, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order with id " + orderId + " not found"));

        if (!order.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You do not have permission to view this order");
        }

        return toOrderResponse(order);
    }

    @Override
    @Transactional
    public OrderResponse cancelOrder(Long userId, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order with id " + orderId + " not found"));

        if (!order.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You do not have permission to cancel this order");
        }

        if (order.getStatus() != OrderStatus.PENDING) {
            throw new BadRequestException("Only PENDING orders can be cancelled");
        }

        order.setStatus(OrderStatus.CANCELLED);
        return toOrderResponse(orderRepository.save(order));
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByOrderDateDesc().stream()
                .map(this::toOrderResponse)
                .toList();
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order with id " + orderId + " not found"));

        if (order.getStatus() == OrderStatus.CANCELLED || order.getStatus() == OrderStatus.DELIVERED) {
            throw new BadRequestException("Cannot change status of a " + order.getStatus() + " order");
        }

        order.setStatus(newStatus);
        return toOrderResponse(orderRepository.save(order));
    }

    private OrderResponse toOrderResponse(Order order) {
        Address addr = order.getAddress();
        AddressResponse addressResponse = AddressResponse.builder()
                .id(addr.getId())
                .street(addr.getStreet())
                .city(addr.getCity())
                .state(addr.getState())
                .pincode(addr.getPincode())
                .country(addr.getCountry())
                .isDefault(addr.isDefault())
                .build();

        List<OrderItemResponse> itemResponses = order.getItems().stream()
                .map(item -> OrderItemResponse.builder()
                        .productId(item.getProduct().getId())
                        .productName(item.getProduct().getName())
                        .quantity(item.getQuantity())
                        .priceAtPurchase(item.getPriceAtPurchase())
                        .build())
                .toList();

        return OrderResponse.builder()
                .id(order.getId())
                .status(order.getStatus())
                .shippingAddress(addressResponse)
                .items(itemResponses)
                .totalAmount(order.getTotalAmount())
                .orderDate(order.getOrderDate())
                .build();
    }
}
