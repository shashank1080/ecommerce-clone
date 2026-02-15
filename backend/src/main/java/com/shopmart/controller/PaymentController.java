package com.shopmart.controller;

import com.shopmart.dto.VerifyPaymentRequest;
import com.shopmart.service.OrderService;
import com.shopmart.service.RazorpayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final RazorpayService razorpayService;
    private final OrderService orderService;

    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verify(@RequestBody VerifyPaymentRequest req) {
        boolean valid = razorpayService.verifySignature(
                req.getRazorpay_order_id(),
                req.getRazorpay_payment_id(),
                req.getRazorpay_signature()
        );
        if (valid) {
            orderService.markPaid(req.getRazorpay_order_id(), req.getRazorpay_payment_id());
            return ResponseEntity.ok(Map.of("success", true, "orderId", req.getRazorpay_order_id()));
        }
        return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Invalid signature"));
    }
}
