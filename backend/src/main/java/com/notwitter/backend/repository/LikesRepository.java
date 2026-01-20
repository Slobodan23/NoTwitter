package com.notwitter.backend.repository;

import com.arangodb.springframework.annotation.Query;
import com.arangodb.springframework.repository.ArangoRepository;
import com.notwitter.backend.model.Likes;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LikesRepository extends ArangoRepository<Likes, String> {

    @Query("FOR l IN likes FILTER l._from == @userId AND l._to == @tweetId LIMIT 1 RETURN l")
    Optional<Likes> findByFromAndTo(@Param("userId") String userId, @Param("tweetId") String tweetId);

    @Query("FOR l IN likes FILTER l._from == @userId " +
            "FOR t IN tweets FILTER t._id == l._to RETURN t")
    List<com.notwitter.backend.model.Tweet> findLikedTweetsByUser(@Param("userId") String userId);

    @Query("UPSERT { _from: @fromKey, _to: @toKey } " +
            "INSERT { _from: @fromKey, _to: @toKey, createdAt: @createdAt } " +
            "UPDATE {} " +
            "IN likes")
    void insertLike(@Param("fromKey") String fromKey, @Param("toKey") String toKey,
            @Param("createdAt") String createdAt);

    @Query("FOR l IN likes FILTER l._from == @userId AND l._to == @tweetId REMOVE l IN likes")
    void deleteByFromAndTo(@Param("userId") String userId, @Param("tweetId") String tweetId);
}
