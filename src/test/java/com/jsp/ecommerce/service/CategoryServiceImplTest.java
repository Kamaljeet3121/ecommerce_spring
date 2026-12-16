package com.jsp.ecommerce.service;

import com.jsp.ecommerce.entity.Category;
import com.jsp.ecommerce.exception.ConflictException;
import com.jsp.ecommerce.repository.CategoryRepository;
import com.jsp.ecommerce.repository.ProductRepository;
import com.jsp.ecommerce.service.imp.CategoryServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CategoryServiceImplTest {

    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private CategoryServiceImpl categoryService;

    @Test
    void deleteCategory_shouldThrowConflictWhenProductsExist() {
        Category category = Category.builder().id(3L).name("Electronics").subcategories(new ArrayList<>()).build();
        when(categoryRepository.findById(3L)).thenReturn(Optional.of(category));
        when(productRepository.existsByCategoryId(3L)).thenReturn(true);

        assertThrows(ConflictException.class, () -> categoryService.deleteCategory(3L));
    }
}
