package com.shopmart.controller;

import com.shopmart.dto.CreateOrderRequest;
import com.shopmart.dto.CreateOrderResponse;
import com.shopmart.dto.OrderDto;
import com.shopmart.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/create")
    public ResponseEntity<CreateOrderResponse> create(@AuthenticationPrincipal Authentication auth,
                                                      @Valid @RequestBody CreateOrderRequest req) {
        String email = auth != null ? auth.getName() : null;
        if (email == null) throw new IllegalArgumentException("Not authenticated");
        return ResponseEntity.ok(orderService.createOrder(email, req));
    }

    @GetMapping
    public ResponseEntity<java.util.List<OrderDto>> myOrders(@AuthenticationPrincipal Authentication auth) {
        String email = auth != null ? auth.getName() : null;
        if (email == null) throw new IllegalArgumentException("Not authenticated");
        return ResponseEntity.ok(orderService.getOrdersByUser(email));
    }
}
