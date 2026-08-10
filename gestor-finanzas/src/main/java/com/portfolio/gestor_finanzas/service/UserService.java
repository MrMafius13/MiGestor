package com.portfolio.gestor_finanzas.service;

import com.portfolio.gestor_finanzas.model.User;
import com.portfolio.gestor_finanzas.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final com.portfolio.gestor_finanzas.repository.CategoryRepository categoryRepository;

    public UserService(UserRepository userRepository,
            com.portfolio.gestor_finanzas.repository.CategoryRepository categoryRepository) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional
    public User registrarUsuario(User nuevoUsuario) {
        User usuarioExistente = userRepository.findByEmail(nuevoUsuario.getEmail());

        if (usuarioExistente != null) {
            throw new RuntimeException("Error: El email ya está registrado.");
        }

        User guardado = userRepository.save(nuevoUsuario);

        com.portfolio.gestor_finanzas.model.Category catAlimentacion = new com.portfolio.gestor_finanzas.model.Category();
        catAlimentacion.setNombre("Alimentación");
        catAlimentacion.setTipo("GASTO");
        catAlimentacion.setColor("#ef4444");
        catAlimentacion.setUser(guardado);
        categoryRepository.save(catAlimentacion);

        com.portfolio.gestor_finanzas.model.Category catOcio = new com.portfolio.gestor_finanzas.model.Category();
        catOcio.setNombre("Ocio");
        catOcio.setTipo("GASTO");
        catOcio.setColor("#3b82f6");
        catOcio.setUser(guardado);
        categoryRepository.save(catOcio);

        com.portfolio.gestor_finanzas.model.Category catIngresos = new com.portfolio.gestor_finanzas.model.Category();
        catIngresos.setNombre("Nómina/Ingresos");
        catIngresos.setTipo("INGRESO");
        catIngresos.setColor("#10b981");
        catIngresos.setUser(guardado);
        categoryRepository.save(catIngresos);

        return guardado;
    }

    public List<User> obtenerTodos() {
        return userRepository.findAll();
    }

    public boolean hasOwner() {
        return userRepository.count() > 0;
    }

    // Método para iniciar sesión
    public User login(String email, String password) {
        User usuario = userRepository.findByEmail(email);

        if (usuario == null) {
            throw new RuntimeException("Error: Usuario no encontrado.");
        }

        if (!usuario.getPassword().equals(password)) {
            throw new RuntimeException("Error: Contraseña incorrecta.");
        }

        return usuario;
    }
}
