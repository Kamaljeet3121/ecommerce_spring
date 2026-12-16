package com.jsp.ecommerce.controller;

import com.jsp.ecommerce.dto.AuthResponse;
import com.jsp.ecommerce.dto.UserLoginReq;
import com.jsp.ecommerce.dto.UserResponse;
import com.jsp.ecommerce.dto.UserSignUpReq;
import com.jsp.ecommerce.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "User registration and JWT login")
public class AuthController {

    private final UserService userService;

    @PostMapping("/register")
    @Operation(summary = "Register a new customer")
    public ResponseEntity<UserResponse> register(@RequestBody @Valid UserSignUpReq request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.register(request));
    }

    @PostMapping("/login")
    @Operation(summary = "Login and receive a JWT token")
    public ResponseEntity<AuthResponse> login(@RequestBody @Valid UserLoginReq request) {
        return ResponseEntity.ok(userService.login(request));
    }
}
