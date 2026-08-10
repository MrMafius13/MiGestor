package com.portfolio.gestor_finanzas.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.portfolio.gestor_finanzas.model.Transaction;
import com.portfolio.gestor_finanzas.repository.TransactionRepository;

@Service
public class TransactionService {
    private final TransactionRepository transactionRepository;

    public TransactionService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public Transaction registrarTransaccion(Transaction nuevaTransaccion) {
        if (nuevaTransaccion.getFechaTransaccion() == null) {
            nuevaTransaccion.setFechaTransaccion(java.time.LocalDate.now());
        }
        return transactionRepository.save(nuevaTransaccion);
    }

    public List<Transaction> obtenerPorUsuario(Long userId) {
        return transactionRepository.findByUserIdOrderByFechaTransaccionDesc(userId);
    }

    public Transaction updateTransaction(Long id, Transaction nuevosDatos) {
        Transaction existente = transactionRepository.findById(id).orElseThrow(() -> new RuntimeException("Transacción no encontrada"));
        existente.setCantidad(nuevosDatos.getCantidad());
        existente.setDescripcion(nuevosDatos.getDescripcion());
        existente.setTipo(nuevosDatos.getTipo());
        existente.setCategory(nuevosDatos.getCategory());
        if (nuevosDatos.getFechaTransaccion() != null) {
            existente.setFechaTransaccion(nuevosDatos.getFechaTransaccion());
        }
        return transactionRepository.save(existente);
    }

}
