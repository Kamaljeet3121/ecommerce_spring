package com.jsp.ecommerce.dto;

import com.jsp.ecommerce.enums.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {
    private Long id;
    private OrderStatus status;
    private AddressResponse shippingAddress;
    private List<OrderItemResponse> items;
    private BigDecimal totalAmount;
    private LocalDateTime orderDate;
}
