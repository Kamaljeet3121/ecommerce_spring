package com.jsp.ecommerce.service.imp;

import com.jsp.ecommerce.dto.AuthResponse;
import com.jsp.ecommerce.dto.UserLoginReq;
import com.jsp.ecommerce.dto.UserResponse;
import com.jsp.ecommerce.dto.UserSignUpReq;
import com.jsp.ecommerce.entity.User;
import com.jsp.ecommerce.enums.Role;
import com.jsp.ecommerce.exception.UserAlreadyExists;
import com.jsp.ecommerce.exception.UserNotFound;
import com.jsp.ecommerce.repository.UserRepository;
import com.jsp.ecommerce.security.CustomUserDetails;
import com.jsp.ecommerce.security.JwtService;
import com.jsp.ecommerce.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Override
    public User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new UserNotFound("User with id " + id + " not found"));
    }

    @Override
    @Transactional
    public UserResponse register(UserSignUpReq req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new UserAlreadyExists("User with email " + req.getEmail() + " already exists");
        }

        User user = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .phone(req.getPhone())
                .role(Role.CUSTOMER)
                .enabled(true)
                .build();

        User saved = userRepository.save(user);
        return UserResponse.builder()
                .id(saved.getId())
                .name(saved.getName())
                .email(saved.getEmail())
                .role(saved.getRole())
                .build();
    }

    @Override
    public AuthResponse login(UserLoginReq req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword())
        );

        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new UserNotFound("User with email " + req.getEmail() + " not found"));

        CustomUserDetails userDetails = new CustomUserDetails(user);
        String token = jwtService.generateToken(userDetails, Map.of("role", user.getRole().name()));

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .role(user.getRole())
                .build();
    }
}
