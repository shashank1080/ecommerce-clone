package com.shopmart.controller;

import com.shopmart.repository.OrderRepository;
import com.shopmart.repository.UserRepository;
import com.shopmart.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final AdminService adminService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats(@RequestParam(defaultValue = "7") int days) {
        Instant since = Instant.now().minus(days, ChronoUnit.DAYS);
        var revenue = orderRepository.sumRevenueSince(since);
        var orderCount = orderRepository.countOrdersSince(since);
        var totalUsers = userRepository.count();

        Map<String, Object> map = new HashMap<>();
        map.put("totalSales", revenue != null ? revenue : 0);
        map.put("totalOrders", orderCount);
        map.put("totalUsers", totalUsers);
        map.put("avgOrderValue", orderCount > 0 && revenue != null ? revenue.doubleValue() / orderCount : 0);
        return ResponseEntity.ok(map);
    }

    @GetMapping("/revenue-daily")
    public ResponseEntity<List<Map<String, Object>>> revenueDaily(@RequestParam(defaultValue = "7") int days) {
        return ResponseEntity.ok(adminService.getRevenueDaily(days));
    }

    @GetMapping("/top-products")
    public ResponseEntity<List<Map<String, Object>>> topProducts(@RequestParam(defaultValue = "5") int limit) {
        return ResponseEntity.ok(adminService.getTopProducts(limit));
    }
}
