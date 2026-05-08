package com.medtrack.controller;

import com.medtrack.entity.User;
import com.medtrack.service.UserService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/{id}")
    public User getUser(@PathVariable Long id) {
        return userService.getUser(id);
    }

    @PutMapping("/{id}")
    public User updateProfile(@PathVariable Long id,
                              @RequestBody User user) {
        return userService.updateProfile(id, user);
    }
}
