package com.portfolio.gestor_finanzas.controller;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.portfolio.gestor_finanzas.model.Transaction;
import com.portfolio.gestor_finanzas.service.TransactionService;

@RestController
@RequestMapping("/api/transacciones")
public class TransactionController {
    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping
    public Transaction registrarTransaccion(@RequestBody Transaction nuevaTransaccion) {
        return transactionService.registrarTransaccion(nuevaTransaccion);
    }

    @GetMapping("/users/{id}")
    public List<Transaction> obtenerPorUsuario(@PathVariable Long id) {
        return transactionService.obtenerPorUsuario(id);
    }

    @PutMapping("/{id}")
    public Transaction actualizarTransaccion(@PathVariable Long id, @RequestBody Transaction nuevosDatos) {
        return transactionService.updateTransaction(id, nuevosDatos);
    }

}
