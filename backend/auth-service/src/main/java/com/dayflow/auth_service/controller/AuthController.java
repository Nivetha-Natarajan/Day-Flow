package com.dayflow.auth_service.controller;

import com.dayflow.auth_service.model.User;
import com.dayflow.auth_service.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("error", "User not found. Please contact HR."));
        }

        User user = userOpt.get();

        // First-time login: if employee has no password set (or empty), save the password they enter
        if (user.getPassword() == null || user.getPassword().trim().isEmpty() || "PENDING_SETUP".equals(user.getPassword())) {
            user.setPassword(password);
            userRepository.save(user);
            return ResponseEntity.ok(Map.of(
                "message", "Password set successfully! Logged in.",
                "user", user,
                "firstLogin", true
            ));
        }

        // Standard login: verify existing password
        if (user.getPassword().equals(password)) {
            return ResponseEntity.ok(Map.of(
                "message", "Login successful",
                "user", user,
                "firstLogin", false
            ));
        }

        return ResponseEntity.status(401).body(Map.of("error", "Invalid email or password"));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User newUser) {
        if (userRepository.findByEmail(newUser.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email already exists"));
        }
        // If no password provided by HR, mark as PENDING_SETUP for first login
        if (newUser.getPassword() == null || newUser.getPassword().trim().isEmpty()) {
            newUser.setPassword("PENDING_SETUP");
        }
        User savedUser = userRepository.save(newUser);
        return ResponseEntity.ok(Map.of("message", "User created", "user", savedUser));
    }
}
