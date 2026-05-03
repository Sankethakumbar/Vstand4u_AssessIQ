package com.vstand4u.assessiq.controller;

import com.vstand4u.assessiq.model.User;
import com.vstand4u.assessiq.model.Role;
import com.vstand4u.assessiq.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public User login(@RequestBody Map<String, String> payload) {
        String name = payload.get("name");
        String email = payload.get("email"); // Fallback or VSN
        String batch = payload.get("batch");
        String vsn = payload.get("vsn");

        // Use VSN if available, otherwise email
        String identifier = (vsn != null && !vsn.isEmpty()) ? vsn : email;

        // Find existing user by vsn/email or create a new one
        return userRepository.findByEmail(identifier)
                .map(user -> {
                    // Update fields if they changed or were missing
                    if (batch != null) user.setBatch(batch);
                    if (vsn != null) user.setVsn(vsn);
                    return userRepository.save(user);
                })
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setName(name);
                    newUser.setEmail(identifier);
                    newUser.setBatch(batch);
                    newUser.setVsn(vsn);
                    newUser.setRole(Role.STUDENT);
                    newUser.setPassword("default_pass"); 
                    return userRepository.save(newUser);
                });
    }

    @PostMapping("/admin/login")
    public User adminLogin(@RequestBody User request) {
        String ADMIN_EMAIL = "admin@assessiq.com";
        String ADMIN_PASSWORD = "admin123";

        if (ADMIN_EMAIL.equals(request.getEmail()) && 
            ADMIN_PASSWORD.equals(request.getPassword())) {
            
            User admin = new User();
            admin.setId(0L);
            admin.setName("Admin");
            admin.setEmail(ADMIN_EMAIL);
            admin.setRole(Role.ADMIN); // Use the Role enum if possible, or string if that's what's there
            
            return admin;
        }

        throw new RuntimeException("Invalid Admin Credentials");
    }
}
