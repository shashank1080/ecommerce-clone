package com.shopmart.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class CartService {

    private static final String CART_PREFIX = "cart:";
    private static final long CART_TTL_MINUTES = 30;

    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @SuppressWarnings("unchecked")
    public List<CartItemDto> getCart(String userId) {
        String key = CART_PREFIX + userId;
        Object val = redisTemplate.opsForValue().get(key);
        if (val == null) return new ArrayList<>();
        try {
            List<CartItemDto> list = objectMapper.convertValue(val, new TypeReference<List<CartItemDto>>() {});
            return list != null ? list : new ArrayList<>();
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    public void addToCart(String userId, CartItemDto item) {
        List<CartItemDto> cart = getCart(userId);
        boolean found = false;
        for (CartItemDto c : cart) {
            if (c.getProductId().equals(item.getProductId()) && equals(c.getSize(), item.getSize())) {
                c.setQuantity(c.getQuantity() + item.getQuantity());
                found = true;
                break;
            }
        }
        if (!found) cart.add(item);
        saveCart(userId, cart);
    }

    public void updateQuantity(String userId, Long productId, String size, int quantity) {
        List<CartItemDto> cart = getCart(userId);
        CartItemDto existing = cart.stream()
                .filter(c -> c.getProductId().equals(productId) && equals(c.getSize(), size))
                .findFirst().orElse(null);
        if (existing != null) {
            if (quantity <= 0) {
                cart.remove(existing);
            } else {
                existing.setQuantity(quantity);
            }
        }
        saveCart(userId, cart);
    }

    public void removeFromCart(String userId, Long productId, String size) {
        List<CartItemDto> cart = getCart(userId);
        cart.removeIf(c -> c.getProductId().equals(productId) && equals(c.getSize(), size));
        saveCart(userId, cart);
    }

    public void clearCart(String userId) {
        redisTemplate.delete(CART_PREFIX + userId);
    }

    private void saveCart(String userId, List<CartItemDto> cart) {
        String key = CART_PREFIX + userId;
        redisTemplate.opsForValue().set(key, cart, CART_TTL_MINUTES, TimeUnit.MINUTES);
    }

    private boolean equals(String a, String b) {
        return (a == null && b == null) || (a != null && a.equals(b));
    }

    @lombok.Data
    public static class CartItemDto {
        private Long productId;
        private String name;
        private java.math.BigDecimal price;
        private String image;
        private int quantity;
        private String size;
    }
}
