package com.jsp.ecommerce.service;

import com.jsp.ecommerce.dto.CategoryRequest;
import com.jsp.ecommerce.dto.CategoryResponse;

import java.util.List;

public interface CategoryService {
    CategoryResponse createCategory(CategoryRequest req);

    List<CategoryResponse> getAllCategories();

    CategoryResponse updateCategory(Long id, CategoryRequest req);

    void deleteCategory(Long id);
}
