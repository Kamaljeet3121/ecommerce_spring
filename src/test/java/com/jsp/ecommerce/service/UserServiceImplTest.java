package com.jsp.ecommerce.service;

import com.jsp.ecommerce.dto.UserResponse;
import com.jsp.ecommerce.dto.UserSignUpReq;
import com.jsp.ecommerce.entity.User;
import com.jsp.ecommerce.enums.Role;
import com.jsp.ecommerce.exception.UserAlreadyExists;
import com.jsp.ecommerce.repository.UserRepository;
import com.jsp.ecommerce.security.JwtService;
import com.jsp.ecommerce.service.imp.UserServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtService jwtService;
    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private UserServiceImpl userService;

    @Test
    void register_shouldEncodePasswordAndAssignCustomerRole() {
        UserSignUpReq req = new UserSignUpReq();
        req.setName("John Doe");
        req.setEmail("john@example.com");
        req.setPassword("Secret@123");
        req.setPhone("9876543210");

        when(userRepository.existsByEmail("john@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Secret@123")).thenReturn("encoded-pw");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(1L);
            return u;
        });

        UserResponse res = userService.register(req);

        assertEquals(1L, res.getId());
        assertEquals("John Doe", res.getName());
        assertEquals("john@example.com", res.getEmail());
        assertEquals(Role.CUSTOMER, res.getRole());
        verify(passwordEncoder).encode("Secret@123");
    }

    @Test
    void register_shouldThrowConflictWhenEmailExists() {
        UserSignUpReq req = new UserSignUpReq();
        req.setEmail("john@example.com");

        when(userRepository.existsByEmail("john@example.com")).thenReturn(true);

        assertThrows(UserAlreadyExists.class, () -> userService.register(req));
        verify(userRepository, never()).save(any());
    }
}
