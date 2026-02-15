package com.shopmart.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class CreateOrderRequest {

    @NotEmpty
    @Valid
    private List<OrderItemRequest> items;

    @NotNull
    @DecimalMin("0")
    private BigDecimal totalAmount;

    private String couponCode;

    private Map<String, Object> shippingAddress;

    @Data
    public static class OrderItemRequest {
        private Long productId;
        private String name;
        private BigDecimal price;
        private Integer quantity;
    }
}
