package com.shopmart.dto;

import com.shopmart.entity.Order;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Data
@Builder
public class OrderDto {

    private Long id;
    private String orderNumber;
    private BigDecimal totalAmount;
    private String status;
    private Instant createdAt;
    private List<OrderItemDto> items;

    @Data
    @Builder
    public static class OrderItemDto {
        private String productName;
        private Integer quantity;
        private BigDecimal price;
    }

    public static OrderDto from(Order o) {
        return OrderDto.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .totalAmount(o.getTotalAmount())
                .status(o.getStatus().name())
                .createdAt(o.getCreatedAt())
                .items(o.getItems().stream()
                        .map(i -> OrderItemDto.builder()
                                .productName(i.getProductName())
                                .quantity(i.getQuantity())
                                .price(i.getPrice())
                                .build())
                        .collect(Collectors.toList()))
                .build();
    }
}
