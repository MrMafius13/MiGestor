package com.portfolio.gestor_finanzas.controller;

import com.portfolio.gestor_finanzas.model.Category;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.portfolio.gestor_finanzas.service.CategoryService;

@RestController
@RequestMapping("/api/categorias")
public class CategoryController {
    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @PostMapping
    public Category crearCategoria(@RequestBody Category nuevaCategoria) {
        return categoryService.crearCategoria(nuevaCategoria);
    }

    @GetMapping("/users/{id}")
    public List<Category> obtenerPorUsuario(@PathVariable Long id) {
        return categoryService.obtenerPorUsuario(id);
    }

    @org.springframework.web.bind.annotation.PutMapping("/{id}")
    public Category updateCategory(@PathVariable Long id, @RequestBody Category nuevosDatos) {
        return categoryService.updateCategory(id, nuevosDatos);
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/{id}")
    public void deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategory(id);
    }

}
