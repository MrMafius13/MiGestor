package com.portfolio.gestor_finanzas.controller;

import com.portfolio.gestor_finanzas.model.User;
import com.portfolio.gestor_finanzas.service.UserService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<User> obtenerTodos() {
        return userService.obtenerTodos();
    }

    @GetMapping("/setup-status")
    public boolean checkSetupStatus() {
        return userService.hasOwner();
    }

    @PostMapping
    public User registrarUsuario(@RequestBody User nuevoUsuario) {
        return userService.registrarUsuario(nuevoUsuario);
    }

    @PostMapping("/login")
    public User login(@RequestBody com.portfolio.gestor_finanzas.model.LoginRequest request) {
        return userService.login(request.getEmail(), request.getPassword());
    }
}
