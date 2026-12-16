package com.jsp.ecommerce.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UserLoginReq {
    @NotBlank(message = "Email is required")
    @Email(message = "Please enter a valid Email Id")
    private String email;

    @NotBlank(message = "Provide Password to Login")
    private String password;
}
