package com.shopmart.dto;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;

@Data
public class VerifyPaymentRequest {

    @NotBlank
    private String razorpay_order_id;

    @NotBlank
    private String razorpay_payment_id;

    @NotBlank
    private String razorpay_signature;
}
