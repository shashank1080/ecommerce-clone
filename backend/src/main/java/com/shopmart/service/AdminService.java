package com.shopmart.service;

import com.shopmart.entity.Order;
import com.shopmart.entity.OrderItem;
import com.shopmart.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final OrderRepository orderRepository;

    public List<Map<String, Object>> getRevenueDaily(int days) {
        Instant since = Instant.now().minus(days, ChronoUnit.DAYS);
        List<Order> paid = orderRepository.findAllPaidOrders().stream()
                .filter(o -> o.getCreatedAt() != null && !o.getCreatedAt().isBefore(since))
                .toList();
        Map<LocalDate, double[]> byDay = new TreeMap<>();
        ZoneId zone = ZoneId.systemDefault();
        for (Order o : paid) {
            LocalDate d = o.getCreatedAt().atZone(zone).toLocalDate();
            byDay.putIfAbsent(d, new double[]{0, 0});
            byDay.get(d)[0] += o.getTotalAmount().doubleValue();
            byDay.get(d)[1]++;
        }
        return byDay.entrySet().stream()
                .map(e -> Map.<String, Object>of(
                        "date", e.getKey().toString(),
                        "revenue", e.getValue()[0],
                        "orders", (int) e.getValue()[1]
                ))
                .collect(Collectors.toList());
    }

    public List<Map<String, Object>> getTopProducts(int limit) {
        List<Order> paid = orderRepository.findAllPaidOrders();
        Map<String, Integer> sales = new HashMap<>();
        for (Order o : paid) {
            for (OrderItem item : o.getItems()) {
                String name = item.getProductName() != null ? item.getProductName() : "Unknown";
                sales.merge(name, item.getQuantity(), Integer::sum);
            }
        }
        return sales.entrySet().stream()
                .sorted((a, b) -> Integer.compare(b.getValue(), a.getValue()))
                .limit(limit)
                .map(e -> Map.<String, Object>of("name", e.getKey(), "sales", e.getValue()))
                .collect(Collectors.toList());
    }
}
