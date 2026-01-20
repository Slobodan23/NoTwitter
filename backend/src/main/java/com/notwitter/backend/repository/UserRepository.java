package com.notwitter.backend.repository;

import com.arangodb.springframework.annotation.Query;
import com.arangodb.springframework.repository.ArangoRepository;
import com.notwitter.backend.model.User;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends ArangoRepository<User, String> {

    @Query("FOR u IN users FILTER u.username == @username RETURN u")
    Optional<User> findByUsername(@Param("username") String username);

    @Query("FOR u IN users FILTER u.email == @email RETURN u")
    Optional<User> findByEmail(@Param("email") String email);

    @Query("RETURN LENGTH(FOR u IN users FILTER u.username == @username RETURN 1) > 0")
    boolean existsByUsername(@Param("username") String username);

    @Query("RETURN LENGTH(FOR u IN users FILTER u.email == @email RETURN 1) > 0")
    boolean existsByEmail(@Param("email") String email);
}
