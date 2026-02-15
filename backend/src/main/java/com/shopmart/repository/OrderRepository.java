package com.shopmart.repository;

import com.shopmart.entity.Order;
import com.shopmart.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Page<Order> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);

    Optional<Order> findByRazorpayOrderId(String razorpayOrderId);

    @Query("SELECT o FROM Order o WHERE o.status = 'PAID'")
    List<Order> findAllPaidOrders();

    @Query("SELECT SUM(o.totalAmount) FROM Order o WHERE o.status = 'PAID' AND o.createdAt >= :since")
    java.math.BigDecimal sumRevenueSince(Instant since);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = 'PAID' AND o.createdAt >= :since")
    long countOrdersSince(Instant since);
}
