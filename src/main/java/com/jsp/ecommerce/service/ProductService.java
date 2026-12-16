package com.jsp.ecommerce.service;

import com.jsp.ecommerce.dto.*;

import java.math.BigDecimal;

public interface ProductService {
    ProductResponse createProduct(ProductRequest req);

    ProductResponse updateProduct(Long id, ProductRequest req);

    void deactivateProduct(Long id);

    ProductResponse getProductById(Long id);

    PagedResponse<ProductSummaryDto> getProducts(
            Long categoryId,
            String keyword,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            int page,
            int size,
            String sort
    );

    PagedResponse<ProductSummaryDto> getProductsByCategory(Long categoryId, int page, int size);

    ProductImageResponse addProductImage(Long productId, ProductImageRequest req);

    void removeProductImage(Long productId, Long imageId);
}
