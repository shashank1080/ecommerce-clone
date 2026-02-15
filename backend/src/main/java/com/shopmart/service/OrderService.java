package com.shopmart.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopmart.dto.CreateOrderRequest;
import com.shopmart.dto.CreateOrderResponse;
import com.shopmart.entity.*;
import com.shopmart.repository.OrderRepository;
import com.shopmart.repository.ProductRepository;
import com.shopmart.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final RazorpayService razorpayService;
    private final CouponService couponService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional
    public CreateOrderResponse createOrder(String userEmail, CreateOrderRequest req) {
        User user = userRepository.findByEmail(userEmail).orElseThrow(() -> new IllegalArgumentException("User not found"));

        BigDecimal total = req.getTotalAmount();
        if (req.getCouponCode() != null && !req.getCouponCode().isBlank()) {
            total = couponService.applyCoupon(req.getCouponCode(), total);
        }

        String orderNumber = "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        long amountPaise = total.multiply(BigDecimal.valueOf(100)).longValue();
        if (amountPaise < 100) amountPaise = 100;

        String razorpayOrderId = null;
        try {
            razorpayOrderId = razorpayService.createOrder(amountPaise, orderNumber);
        } catch (Exception e) {
            // continue without Razorpay if not configured
        }

        Order order = Order.builder()
                .orderNumber(orderNumber)
                .user(user)
                .totalAmount(total)
                .status(Order.OrderStatus.PAYMENT_PENDING)
                .razorpayOrderId(razorpayOrderId)
                .shippingAddressJson(toJson(req.getShippingAddress()))
                .build();

        for (CreateOrderRequest.OrderItemRequest it : req.getItems()) {
            Product product = productRepository.findById(it.getProductId()).orElse(null);
            OrderItem item = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .productName(it.getName())
                    .quantity(it.getQuantity() != null ? it.getQuantity() : 1)
                    .price(it.getPrice() != null ? it.getPrice() : BigDecimal.ZERO)
                    .build();
            order.getItems().add(item);
        }

        order = orderRepository.save(order);

        return CreateOrderResponse.builder()
                .orderId(order.getOrderNumber())
                .razorpayOrderId(order.getRazorpayOrderId())
                .amount(order.getTotalAmount())
                .build();
    }

    @Transactional
    public void markPaid(String razorpayOrderId, String razorpayPaymentId) {
        Order order = orderRepository.findByRazorpayOrderId(razorpayOrderId).orElse(null);
        if (order != null) {
            order.setStatus(Order.OrderStatus.PAID);
            order.setRazorpayPaymentId(razorpayPaymentId);
            orderRepository.save(order);
            for (OrderItem item : order.getItems()) {
                if (item.getProduct() != null) {
                    Product p = item.getProduct();
                    p.setStock(Math.max(0, p.getStock() - item.getQuantity()));
                    productRepository.save(p);
                }
            }
        }
    }

    public List<com.shopmart.dto.OrderDto> getOrdersByUser(String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow(() -> new IllegalArgumentException("User not found"));
        return orderRepository.findByUserOrderByCreatedAtDesc(user, org.springframework.data.domain.PageRequest.of(0, 50))
                .stream()
                .map(com.shopmart.dto.OrderDto::from)
                .collect(Collectors.toList());
    }

    private String toJson(Object o) {
        if (o == null) return null;
        try {
            return objectMapper.writeValueAsString(o);
        } catch (JsonProcessingException e) {
            return null;
        }
    }
}
