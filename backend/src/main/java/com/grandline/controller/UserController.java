package com.grandline.controller;

import com.grandline.dto.Dtos.*;
import com.grandline.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/me")
public class UserController {
    private final UserService users;

    public UserController(UserService users) {
        this.users = users;
    }

    @GetMapping
    public UserResponse me(Authentication auth) {
        return UserService.toResponse(users.require(auth.getName()));
    }

    @PutMapping
    public UserResponse update(Authentication auth, @Valid @RequestBody UpdateProfileRequest r) {
        return users.update(auth.getName(), r);
    }

    @PutMapping("/password")
    public MessageResponse password(Authentication auth, @Valid @RequestBody ChangePasswordRequest r) {
        users.changePassword(auth.getName(), r);
        return new MessageResponse("Password changed.");
    }
}
