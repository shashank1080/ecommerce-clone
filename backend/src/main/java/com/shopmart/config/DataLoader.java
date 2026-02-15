package com.shopmart.config;

import com.shopmart.entity.Coupon;
import com.shopmart.entity.Product;
import com.shopmart.entity.User;
import com.shopmart.repository.CouponRepository;
import com.shopmart.repository.ProductRepository;
import com.shopmart.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (productRepository.count() == 0) {
            loadProducts();
        }
        if (couponRepository.count() == 0) {
            loadCoupons();
        }
        if (userRepository.count() == 0) {
            loadAdminUser();
        }
    }

    private static final String[] IMAGES = {
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400",
            "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400",
            "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=400",
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
            "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400",
            "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400",
            "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400"
    };

    private void loadProducts() {
        List<String[]> data = List.of(
                new String[]{"Wireless Headphones", "Premium noise-cancelling wireless headphones", "2999", "Electronics", "50"},
                new String[]{"Smart Watch Pro", "Track fitness and stay connected", "8999", "Electronics", "30"},
                new String[]{"Running Shoes", "Lightweight and comfortable for daily runs", "4999", "Fashion", "100"},
                new String[]{"Leather Backpack", "Durable laptop backpack with multiple compartments", "2499", "Fashion", "75"},
                new String[]{"Bluetooth Speaker", "Portable waterproof speaker", "1999", "Electronics", "80"},
                new String[]{"Mechanical Keyboard", "RGB mechanical keyboard for gamers", "6999", "Electronics", "45"},
                new String[]{"Cotton T-Shirt", "Comfortable premium cotton t-shirt", "799", "Fashion", "200"},
                new String[]{"Desk Lamp", "LED desk lamp with adjustable brightness", "1299", "Home", "60"},
                new String[]{"Water Bottle", "Insulated stainless steel 1L bottle", "999", "Home", "150"},
                new String[]{"Wireless Mouse", "Ergonomic wireless mouse", "1499", "Electronics", "120"}
        );
        for (int i = 0; i < data.size(); i++) {
            String[] row = data.get(i);
            productRepository.save(Product.builder()
                    .name(row[0])
                    .description(row[1])
                    .price(new BigDecimal(row[2]))
                    .category(row[3])
                    .stock(Integer.parseInt(row[4]))
                    .imageUrl(IMAGES[i % IMAGES.length])
                    .build());
        }
    }

    private void loadCoupons() {
        couponRepository.save(Coupon.builder()
                .code("SAVE10")
                .discountType(Coupon.DiscountType.PERCENTAGE)
                .value(BigDecimal.TEN)
                .expiryDate(LocalDate.now().plusMonths(3))
                .usageLimit(100)
                .minOrderValue(BigDecimal.valueOf(500))
                .build());
        couponRepository.save(Coupon.builder()
                .code("FLAT100")
                .discountType(Coupon.DiscountType.FIXED)
                .value(BigDecimal.valueOf(100))
                .expiryDate(LocalDate.now().plusMonths(1))
                .usageLimit(50)
                .minOrderValue(BigDecimal.valueOf(1000))
                .build());
    }

    private void loadAdminUser() {
        userRepository.save(User.builder()
                .name("Admin")
                .email("admin@shopmart.com")
                .password(passwordEncoder.encode("admin123"))
                .role(User.Role.ADMIN)
                .build());
    }
}
