package com.jsp.ecommerce.service.imp;

import com.jsp.ecommerce.dto.CategoryRequest;
import com.jsp.ecommerce.dto.CategoryResponse;
import com.jsp.ecommerce.entity.Category;
import com.jsp.ecommerce.exception.BadRequestException;
import com.jsp.ecommerce.exception.ConflictException;
import com.jsp.ecommerce.exception.ResourceNotFoundException;
import com.jsp.ecommerce.repository.CategoryRepository;
import com.jsp.ecommerce.repository.ProductRepository;
import com.jsp.ecommerce.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Override
    @Transactional
    public CategoryResponse createCategory(CategoryRequest req) {
        if (categoryRepository.existsByNameIgnoreCase(req.getName())) {
            throw new ConflictException("Category with name '" + req.getName() + "' already exists");
        }

        Category parent = resolveParent(req.getParentId());
        Category category = Category.builder()
                .name(req.getName())
                .description(req.getDescription())
                .parent(parent)
                .build();

        return toResponse(categoryRepository.save(category));
    }

    @Override
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public CategoryResponse updateCategory(Long id, CategoryRequest req) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category with id " + id + " not found"));

        if (req.getParentId() != null && req.getParentId().equals(id)) {
            throw new BadRequestException("Category cannot be its own parent");
        }

        category.setName(req.getName());
        category.setDescription(req.getDescription());
        category.setParent(resolveParent(req.getParentId()));

        return toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category with id " + id + " not found"));

        if (productRepository.existsByCategoryId(id)) {
            throw new ConflictException("Cannot delete category with id " + id + " because it still has products");
        }

        if (!category.getSubcategories().isEmpty()) {
            throw new ConflictException("Cannot delete category with id " + id + " because it has subcategories");
        }

        categoryRepository.delete(category);
    }

    private Category resolveParent(Long parentId) {
        if (parentId == null) {
            return null;
        }
        return categoryRepository.findById(parentId)
                .orElseThrow(() -> new ResourceNotFoundException("Parent category with id " + parentId + " not found"));
    }

    private CategoryResponse toResponse(Category category) {
        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .parentId(category.getParent() != null ? category.getParent().getId() : null)
                .parentName(category.getParent() != null ? category.getParent().getName() : null)
                .build();
    }
}
