package com.shopmart.service;

import com.shopmart.dto.ProductDto;
import com.shopmart.entity.Product;
import com.shopmart.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public Page<ProductDto> getProducts(String search, String category, int page, int size, String sort) {
        Pageable pageable = toPageable(page, size, sort);
        Page<Product> result;
        if ((search == null || search.isBlank()) && (category == null || category.isBlank() || "All".equals(category))) {
            result = productRepository.findAll(pageable);
        } else {
            String q = search != null && !search.isBlank() ? search.trim() : null;
            String cat = category != null && !category.isBlank() && !"All".equals(category) ? category : null;
            if (cat != null && q != null) {
                result = productRepository.searchWithCategory(q, cat, pageable);
            } else if (cat != null) {
                result = productRepository.findByCategory(cat, pageable);
            } else {
                result = productRepository.search(q, pageable);
            }
        }
        return result.map(ProductDto::from);
    }

    public ProductDto getById(Long id) {
        Product p = productRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Product not found"));
        return ProductDto.from(p);
    }

    public List<String> getCategories() {
        return productRepository.findAll().stream()
                .map(Product::getCategory)
                .distinct()
                .sorted()
                .collect(Collectors.toList());
    }

    private Pageable toPageable(int page, int size, String sort) {
        Sort s = Sort.by("id");
        if (sort != null) {
            switch (sort) {
                case "price_asc" -> s = Sort.by("price").ascending();
                case "price_desc" -> s = Sort.by("price").descending();
                case "name" -> s = Sort.by("name").ascending();
            }
        }
        return PageRequest.of(page, size, s);
    }
}
