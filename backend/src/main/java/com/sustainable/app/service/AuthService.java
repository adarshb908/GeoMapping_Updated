package com.sustainable.app.service;

import com.sustainable.app.model.*;
import com.sustainable.app.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MemberProfileRepository memberProfileRepository;

    @Autowired
    private OrganizerProfileRepository organizerProfileRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional
    public User register(User user, Double lat, Double lng) {
        // Check if email already exists for this role
        Optional<User> existing = userRepository.findByEmailAndRole(user.getEmail(), user.getRole());
        if (existing.isPresent()) {
            throw new RuntimeException("Email already registered for this role");
        }

        if (user.getUsername() == null || user.getUsername().isBlank()) {
            user.setUsername(user.getEmail());
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User savedUser = userRepository.save(user);

        // Store in separate table based on role
        if (savedUser.getRole() == Role.MEMBER) {
            MemberProfile member = new MemberProfile(savedUser);
            member.setLocationLat(lat);
            member.setLocationLng(lng);
            member.setRewardPoints(0);
            memberProfileRepository.save(member);
        } else if (savedUser.getRole() == Role.ORGANIZER) {
            OrganizerProfile organizer = new OrganizerProfile(savedUser);
            organizerProfileRepository.save(organizer);
        }

        return savedUser;
    }

    public User login(String email, String password, Role role) {
        Optional<User> userOpt;
        if (role == Role.ADMIN) {
            userOpt = userRepository.findByUsername(email);
        } else {
            // Try by email first
            userOpt = userRepository.findByEmailAndRole(email, role);
            // If not found, try by username
            if (userOpt.isEmpty()) {
                userOpt = userRepository.findByUsername(email)
                        .filter(u -> u.getRole() == role);
            }
        }

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            System.out.println("User found in DB: " + user.getEmail() + " (Role: " + user.getRole() + ")");
            boolean matches = passwordEncoder.matches(password, user.getPassword());
            System.out.println("Password match: " + matches);
            if (matches) {
                return user;
            }
        } else {
            System.out.println("User NOT found in DB for " + (role == Role.ADMIN ? "username: " : "email: ") + email
                    + " and role: " + role);
        }
        return null;
    }

    public boolean checkEmailExists(String email, Role role) {
        return userRepository.findByEmailAndRole(email, role).isPresent();
    }
}
