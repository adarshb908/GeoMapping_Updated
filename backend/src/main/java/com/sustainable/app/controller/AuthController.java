package com.sustainable.app.controller;

import com.sustainable.app.model.*;
import com.sustainable.app.service.AuthService;
import com.sustainable.app.service.ProjectService;
import com.sustainable.app.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectService projectService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> payload) {
        User user = new User();
        user.setName((String) payload.get("name"));
        user.setEmail((String) payload.get("email"));
        user.setPhoneNumber((String) payload.get("phoneNumber"));
        user.setPassword((String) payload.get("password"));
        user.setRole(Role.valueOf((String) payload.get("role")));

        Double lat = payload.get("locationLat") != null ? Double.valueOf(payload.get("locationLat").toString()) : null;
        Double lng = payload.get("locationLng") != null ? Double.valueOf(payload.get("locationLng").toString()) : null;

        try {
            User registered = authService.register(user, lat, lng);
            return ResponseEntity
                    .ok(Map.of("success", true, "message", "Registration successful", "userId", registered.getId()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> creds) {
        String email = creds.get("email");
        String password = creds.get("password");
        String roleStr = creds.get("role");

        if (roleStr == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Role is required"));
        }

        System.out.println("Login attempt for email: " + email + " with role: " + roleStr);
        Role role = Role.valueOf(roleStr);
        User user = authService.login(email, password, role);

        if (user != null) {
            System.out.println("Login success for user: " + user.getEmail());
            // Fetch profile for member/organizer
            if (user.getRole() == Role.MEMBER) {
                MemberProfile profile = projectService.getMemberProfile(user.getId());

                java.util.Map<String, Object> response = new java.util.HashMap<>();
                response.put("id", user.getId());
                response.put("name", user.getName() != null ? user.getName() : "Member");
                response.put("email", user.getEmail());
                response.put("role", user.getRole());
                response.put("phoneNumber", user.getPhoneNumber() != null ? user.getPhoneNumber() : "");
                response.put("locationLat", profile != null ? profile.getLocationLat() : 0);
                response.put("locationLng", profile != null ? profile.getLocationLng() : 0);
                response.put("rewardPoints", profile != null ? profile.getRewardPoints() : 0);

                return ResponseEntity.ok(response);
            }
            return ResponseEntity.ok(user);
        }
        System.out.println("Login failed for email: " + email);
        return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
    }

    @PostMapping("/check-email")
    public ResponseEntity<?> checkEmail(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String roleStr = body.get("role");
        Role role = Role.valueOf(roleStr);
        boolean exists = authService.checkEmailExists(email, role);
        return ResponseEntity.ok(Map.of("exists", exists));
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }
}
