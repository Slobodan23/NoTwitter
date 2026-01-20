package com.notwitter.backend.controller;

import com.notwitter.backend.model.Follows;
import com.notwitter.backend.model.User;
import com.notwitter.backend.repository.FollowsRepository;
import com.notwitter.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UserController {

    private final UserRepository userRepository;
    private final FollowsRepository followsRepository;

    @GetMapping
    public List<User> getAllUsers() {
        List<User> users = new ArrayList<>();
        userRepository.findAll().forEach(users::add);
        return users;
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable String id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/username/{username}")
    public ResponseEntity<User> getUserByUsername(@PathVariable String username) {
        return userRepository.findByUsername(username)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody User user) {
        try {
            if (userRepository.findByUsername(user.getUsername()).isPresent()) {
                return ResponseEntity.status(409).build();
            }
        } catch (Exception e) {
        }

        user.setCreatedAt(Instant.now().toString());
        User savedUser = userRepository.save(user);
        return ResponseEntity.ok(savedUser);
    }

    @PutMapping("/{id}")
    public ResponseEntity<User> updateUser(@PathVariable String id, @RequestBody User user) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        user.setId(id);
        User updatedUser = userRepository.save(user);
        return ResponseEntity.ok(updatedUser);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable String id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{userId}/following")
    public ResponseEntity<List<User>> getFollowing(@PathVariable String userId) {
        try {
            String userKey = "users/" + userId;
            List<User> followingUsers = followsRepository.findFollowingUsers(userKey);
            return ResponseEntity.ok(followingUsers);
        } catch (Exception e) {
            return ResponseEntity.ok(new ArrayList<>());
        }
    }

    @GetMapping("/{userId}/followers")
    public ResponseEntity<List<User>> getFollowers(@PathVariable String userId) {
        try {
            String userKey = "users/" + userId;
            List<User> followers = followsRepository.findFollowerUsers(userKey);
            return ResponseEntity.ok(followers);
        } catch (Exception e) {
            return ResponseEntity.ok(new ArrayList<>());
        }
    }

    @PostMapping("/{followerId}/follow/{followedId}")
    public ResponseEntity<Void> followUser(@PathVariable String followerId, @PathVariable String followedId) {
        try {
            String fromKey = "users/" + followerId;
            String toKey = "users/" + followedId;

            if (!userRepository.existsById(followerId)) {
                return ResponseEntity.notFound().build();
            }

            if (!userRepository.existsById(followedId)) {
                return ResponseEntity.notFound().build();
            }

            Optional<Follows> existingFollow = followsRepository.findByFromAndTo(fromKey, toKey);

            if (existingFollow.isPresent()) {
                return ResponseEntity.ok().build();
            }

            String createdAt = Instant.now().toString();
            followsRepository.insertFollow(fromKey, toKey, createdAt);

            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @DeleteMapping("/{followerId}/unfollow/{followedId}")
    public ResponseEntity<Void> unfollowUser(@PathVariable String followerId, @PathVariable String followedId) {
        try {
            String fromKey = "users/" + followerId;
            String toKey = "users/" + followedId;

            followsRepository.deleteByFromAndTo(fromKey, toKey);

            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
