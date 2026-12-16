package com.jsp.ecommerce.controller;

import com.jsp.ecommerce.dto.*;
import com.jsp.ecommerce.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@Tag(name = "Products", description = "Product catalog management and browsing")
public class ProductController {

    private final ProductService productService;

    @PostMapping
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create a product (Admin)")
    public ResponseEntity<ProductResponse> createProduct(@RequestBody @Valid ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createProduct(request));
    }

    @GetMapping
    @Operation(summary = "Browse and filter active products with pagination (Public)")
    public ResponseEntity<PagedResponse<ProductSummaryDto>> getProducts(
            @RequestParam(required = false) Long category,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id,asc") String sort
    ) {
        return ResponseEntity.ok(productService.getProducts(category, keyword, minPrice, maxPrice, page, size, sort));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product by ID (Public)")
    public ResponseEntity<ProductResponse> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    @PutMapping("/{id}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update a product (Admin)")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long id,
            @RequestBody @Valid ProductRequest request
    ) {
        return ResponseEntity.ok(productService.updateProduct(id, request));
    }

    @DeleteMapping("/{id}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Deactivate a product / soft delete (Admin)")
    public ResponseEntity<Void> deactivateProduct(@PathVariable Long id) {
        productService.deactivateProduct(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/images")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Add an image to a product (Admin)")
    public ResponseEntity<ProductImageResponse> addProductImage(
            @PathVariable Long id,
            @RequestBody @Valid ProductImageRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.addProductImage(id, request));
    }

    @DeleteMapping("/{id}/images/{imageId}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Remove a product image (Admin)")
    public ResponseEntity<Void> removeProductImage(
            @PathVariable Long id,
            @PathVariable Long imageId
    ) {
        productService.removeProductImage(id, imageId);
        return ResponseEntity.noContent().build();
    }
}
