package com.jsp.ecommerce.service;

import com.jsp.ecommerce.dto.AuthResponse;
import com.jsp.ecommerce.dto.UserLoginReq;
import com.jsp.ecommerce.dto.UserResponse;
import com.jsp.ecommerce.dto.UserSignUpReq;
import com.jsp.ecommerce.entity.User;

public interface UserService {
    User findById(Long id);

    UserResponse register(UserSignUpReq req);

    AuthResponse login(UserLoginReq req);
}
