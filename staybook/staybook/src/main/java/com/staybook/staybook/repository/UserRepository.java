package com.staybook.staybook.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.staybook.staybook.model.User;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
}