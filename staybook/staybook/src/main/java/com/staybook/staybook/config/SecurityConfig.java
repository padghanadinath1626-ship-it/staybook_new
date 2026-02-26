package com.staybook.staybook.config;

import com.staybook.staybook.repository.UserRepository;
import com.staybook.staybook.security.JwtFilter;
import com.staybook.staybook.security.JwtUtil;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

import java.util.List;

@Configuration
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    @Bean
    public JwtFilter jwtFilter(JwtUtil util, UserRepository repo) {
        return new JwtFilter(util, repo);
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http,
            JwtFilter jwtFilter) throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/users/register").permitAll()
                        .requestMatchers("/api/users/login").permitAll()
                        .requestMatchers("/api/users/send-otp").permitAll()
                        .requestMatchers("/api/users/verify-otp-register").permitAll()
                        .requestMatchers("/api/notifications/**").permitAll()
                        .requestMatchers("GET", "/api/hotels/**").permitAll()
                        .requestMatchers("GET", "/api/rooms/**").permitAll()
                        .requestMatchers("POST", "/api/hotels/**").hasRole("ADMIN")
                        .requestMatchers("DELETE", "/api/hotels/**").hasRole("ADMIN")
                        .requestMatchers("PUT", "/api/hotels/**").hasRole("ADMIN")
                        .requestMatchers("POST", "/api/rooms/**").hasRole("ADMIN")
                        .requestMatchers("DELETE", "/api/rooms/**").hasRole("ADMIN")
                        .requestMatchers("PUT", "/api/rooms/**").hasRole("ADMIN")
                        .requestMatchers("/api/bookings/**").authenticated()
                        .requestMatchers("/api/payment/**").authenticated()
                        .anyRequest().authenticated())
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable());

        return http.build();
    }

    // 🔥 GLOBAL CORS CONFIG
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOrigins(List.of("http://localhost:5173"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", config);

        return source;
    }
}
