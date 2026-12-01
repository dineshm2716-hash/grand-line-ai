package com.grandline.service;

import com.grandline.dto.Dtos.*;
import com.grandline.exception.ApiException;
import com.grandline.model.User;
import com.grandline.repository.UserRepository;
import com.grandline.security.JwtService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class UserService {
    private static final Logger log = LoggerFactory.getLogger(UserService.class);

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final ObjectProvider<JavaMailSender> mailSender;

    @Value("${app.frontend-url}") private String frontendUrl;
    @Value("${app.mail.enabled:false}") private boolean mailEnabled;
    @Value("${app.mail.from}") private String mailFrom;

    public UserService(UserRepository users, PasswordEncoder encoder, JwtService jwt,
                       ObjectProvider<JavaMailSender> mailSender) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
        this.mailSender = mailSender;
    }

    public static UserResponse toResponse(User u) {
        return new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.getProfileImage(), u.getTheme(),
                u.isNotifyTaskReminders(), u.isNotifyStudyReminders(), u.getCreatedAt());
    }

    public User require(String userId) {
        return users.findById(userId).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Session expired."));
    }

    public AuthResponse register(RegisterRequest r) {
        String email = r.email().trim().toLowerCase();
        if (users.existsByEmail(email)) throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        User u = new User();
        u.setEmail(email);
        u.setFullName(r.fullName().trim());
        u.setPasswordHash(encoder.encode(r.password()));
        u = users.save(u);
        return new AuthResponse(jwt.generate(u.getId(), u.getEmail()), toResponse(u));
    }

    public AuthResponse login(LoginRequest r) {
        User u = users.findByEmail(r.email().trim().toLowerCase()).orElseThrow(() -> new BadCredentialsException("bad"));
        if (!encoder.matches(r.password(), u.getPasswordHash())) throw new BadCredentialsException("bad");
        return new AuthResponse(jwt.generate(u.getId(), u.getEmail()), toResponse(u));
    }

    public UserResponse update(String userId, UpdateProfileRequest r) {
        User u = require(userId);
        if (r.fullName() != null) u.setFullName(r.fullName().trim());
        if (r.profileImage() != null) {
            if (!r.profileImage().isEmpty() && !r.profileImage().startsWith("data:image/"))
                throw ApiException.badRequest("Profile image must be an image.");
            u.setProfileImage(r.profileImage().isEmpty() ? null : r.profileImage());
        }
        if (r.theme() != null) u.setTheme(r.theme());
        if (r.notifyTaskReminders() != null) u.setNotifyTaskReminders(r.notifyTaskReminders());
        if (r.notifyStudyReminders() != null) u.setNotifyStudyReminders(r.notifyStudyReminders());
        return toResponse(users.save(u));
    }

    public void changePassword(String userId, ChangePasswordRequest r) {
        User u = require(userId);
        if (!encoder.matches(r.currentPassword(), u.getPasswordHash()))
            throw ApiException.badRequest("Current password is incorrect.");
        u.setPasswordHash(encoder.encode(r.newPassword()));
        users.save(u);
    }

    /** Always succeeds from the caller's view so emails cannot be enumerated. */
    public void forgotPassword(String emailRaw) {
        users.findByEmail(emailRaw.trim().toLowerCase()).ifPresent(u -> {
            byte[] raw = new byte[32];
            new SecureRandom().nextBytes(raw);
            String token = Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
            u.setResetTokenHash(sha256(token));
            u.setResetTokenExpiry(Instant.now().plus(30, ChronoUnit.MINUTES));
            users.save(u);
            String link = frontendUrl + "/reset-password?token=" + token;
            JavaMailSender sender = mailSender.getIfAvailable();
            if (mailEnabled && sender != null) {
                try {
                    SimpleMailMessage m = new SimpleMailMessage();
                    m.setFrom(mailFrom);
                    m.setTo(u.getEmail());
                    m.setSubject("Reset your GRAND LINE AI password");
                    m.setText("Ahoy " + u.getFullName() + ",\n\nUse this link within 30 minutes to reset your password:\n"
                            + link + "\n\nIf you did not ask for this, ignore this email.");
                    sender.send(m);
                } catch (Exception e) {
                    log.error("Could not send reset email", e);
                }
            } else {
                log.warn("SMTP not enabled. Password reset link for {}: {}", u.getEmail(), link);
            }
        });
    }

    public void resetPassword(ResetPasswordRequest r) {
        User u = users.findByResetTokenHash(sha256(r.token()))
                .filter(x -> x.getResetTokenExpiry() != null && x.getResetTokenExpiry().isAfter(Instant.now()))
                .orElseThrow(() -> ApiException.badRequest("This reset link is invalid or has expired."));
        u.setPasswordHash(encoder.encode(r.password()));
        u.setResetTokenHash(null);
        u.setResetTokenExpiry(null);
        users.save(u);
    }

    private static String sha256(String s) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
