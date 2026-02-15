package com.shopmart.controller;

import com.shopmart.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    private String userId(@AuthenticationPrincipal org.springframework.security.core.Authentication auth) {
        return auth != null ? auth.getName() : null;
    }

    @GetMapping
    public ResponseEntity<List<CartService.CartItemDto>> getCart(@AuthenticationPrincipal org.springframework.security.core.Authentication auth) {
        String uid = userId(auth);
        if (uid == null) return ResponseEntity.ok(List.of());
        return ResponseEntity.ok(cartService.getCart(uid));
    }

    @PostMapping
    public ResponseEntity<Void> add(@AuthenticationPrincipal org.springframework.security.core.Authentication auth,
                                     @RequestBody CartService.CartItemDto item) {
        String uid = userId(auth);
        if (uid != null) cartService.addToCart(uid, item);
        return ResponseEntity.ok().build();
    }

    @PatchMapping
    public ResponseEntity<Void> update(@AuthenticationPrincipal org.springframework.security.core.Authentication auth,
                                        @RequestBody Map<String, Object> body) {
        String uid = userId(auth);
        if (uid == null) return ResponseEntity.ok().build();
        Long productId = body.get("productId") != null ? Long.valueOf(body.get("productId").toString()) : null;
        String size = (String) body.get("size");
        int quantity = body.get("quantity") != null ? ((Number) body.get("quantity")).intValue() : 0;
        if (productId != null) cartService.updateQuantity(uid, productId, size, quantity);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> remove(@AuthenticationPrincipal org.springframework.security.core.Authentication auth,
                                        @RequestParam Long productId,
                                        @RequestParam(required = false) String size) {
        String uid = userId(auth);
        if (uid != null) cartService.removeFromCart(uid, productId, size);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/clear")
    public ResponseEntity<Void> clear(@AuthenticationPrincipal org.springframework.security.core.Authentication auth) {
        String uid = userId(auth);
        if (uid != null) cartService.clearCart(uid);
        return ResponseEntity.ok().build();
    }
}
