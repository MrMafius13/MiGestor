package com.portfolio.gestor_finanzas.model;

import lombok.Data;

@Data
public class LoginRequest {
    private String email;
    private String password;
}
