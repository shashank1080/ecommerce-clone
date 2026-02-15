package com.shopmart.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "coupons")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Coupon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String code;

    @Enumerated(EnumType.STRING)
    private DiscountType discountType;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal value;

    private LocalDate expiryDate;
    private Integer usageLimit;
    @Builder.Default
    private Integer usedCount = 0;

    @Column(precision = 12, scale = 2)
    private BigDecimal minOrderValue;

    public enum DiscountType {
        PERCENTAGE, FIXED
    }
}
