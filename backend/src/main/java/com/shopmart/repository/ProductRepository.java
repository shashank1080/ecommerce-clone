package com.shopmart.repository;

import com.shopmart.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Page<Product> findByCategory(String category, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%'))")
    Page<Product> search(@Param("q") String q, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE (:category IS NULL OR p.category = :category) AND (LOWER(p.name) LIKE LOWER(CONCAT('%', COALESCE(:q, ''), '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', COALESCE(:q, ''), '%')))")
    Page<Product> searchWithCategory(@Param("q") String q, @Param("category") String category, Pageable pageable);
}
