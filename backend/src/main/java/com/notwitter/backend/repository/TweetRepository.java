package com.notwitter.backend.repository;

import com.arangodb.springframework.annotation.Query;
import com.arangodb.springframework.repository.ArangoRepository;
import com.notwitter.backend.model.Tweet;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TweetRepository extends ArangoRepository<Tweet, String> {

    @Query("FOR t IN tweets FILTER t.authorId == @authorId SORT t.createdAt DESC RETURN t")
    List<Tweet> findByAuthorIdOrderByCreatedAtDesc(@Param("authorId") String authorId);
}
