package com.shopmart.service;

import com.shopmart.entity.Coupon;
import com.shopmart.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CouponService {

    private final CouponRepository couponRepository;

    public BigDecimal applyCoupon(String code, BigDecimal orderTotal) {
        Optional<Coupon> opt = couponRepository.findByCodeIgnoreCase(code.trim());
        if (opt.isEmpty()) return orderTotal;
        Coupon c = opt.get();
        if (c.getExpiryDate() != null && c.getExpiryDate().isBefore(LocalDate.now())) {
            return orderTotal;
        }
        if (c.getUsageLimit() != null && c.getUsedCount() != null && c.getUsedCount() >= c.getUsageLimit()) {
            return orderTotal;
        }
        if (c.getMinOrderValue() != null && orderTotal.compareTo(c.getMinOrderValue()) < 0) {
            return orderTotal;
        }
        BigDecimal discount = BigDecimal.ZERO;
        if (c.getDiscountType() == Coupon.DiscountType.PERCENTAGE) {
            discount = orderTotal.multiply(c.getValue()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        } else {
            discount = c.getValue();
        }
        return orderTotal.subtract(discount).max(BigDecimal.ZERO);
    }
}
