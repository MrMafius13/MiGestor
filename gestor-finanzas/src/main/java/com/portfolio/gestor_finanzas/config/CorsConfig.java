package com.portfolio.gestor_finanzas.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // Permitir todas las rutas (ej. /api/usuarios, /api/transacciones)
                .allowedOrigins("http://localhost:5173") // Permitir solo a nuestro Frontend de Vite
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS") // Métodos permitidos
                .allowedHeaders("*") // Permitir cualquier cabecera (necesario luego para JWT)
                .allowCredentials(true);
    }
}
