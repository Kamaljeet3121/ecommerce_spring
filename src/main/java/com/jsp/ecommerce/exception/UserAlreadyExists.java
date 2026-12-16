package com.jsp.ecommerce.exception;

public class UserAlreadyExists extends ConflictException {
    public UserAlreadyExists(String message) {
        super(message);
    }
}
