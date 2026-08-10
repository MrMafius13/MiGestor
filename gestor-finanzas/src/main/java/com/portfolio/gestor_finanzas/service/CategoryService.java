package com.portfolio.gestor_finanzas.service;

import java.util.List;
import com.portfolio.gestor_finanzas.model.Category;

import org.springframework.stereotype.Service;

import com.portfolio.gestor_finanzas.repository.CategoryRepository;

@Service
public class CategoryService {
    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public Category crearCategoria(Category nuevaCategoria) {
        // Lógica de negocio: Automatizar el color si el usuario no envía ninguno
        if (nuevaCategoria.getColor() == null || nuevaCategoria.getColor().isEmpty()) {
            if ("GASTO".equalsIgnoreCase(nuevaCategoria.getTipo())) {
                nuevaCategoria.setColor("#FF4C4C"); // Rojo pastel
            } else if ("INGRESO".equalsIgnoreCase(nuevaCategoria.getTipo())) {
                nuevaCategoria.setColor("#4CFF4C"); // Verde pastel
            } else {
                nuevaCategoria.setColor("#D3D3D3"); // Gris por defecto
            }
        }
        return categoryRepository.save(nuevaCategoria);
    }

    public List<Category> obtenerPorUsuario(Long userId) {
        return categoryRepository.findByUserId(userId);
    }

    public Category updateCategory(Long id, Category nuevosDatos) {
        Category existente = categoryRepository.findById(id).orElseThrow(() -> new RuntimeException("Categoría no encontrada"));
        existente.setNombre(nuevosDatos.getNombre());
        existente.setTipo(nuevosDatos.getTipo());
        existente.setColor(nuevosDatos.getColor());
        return categoryRepository.save(existente);
    }

    public void deleteCategory(Long id) {
        categoryRepository.deleteById(id);
    }

}
