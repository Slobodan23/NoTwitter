package com.notwitter.backend.repository;

import com.arangodb.springframework.annotation.Query;
import com.arangodb.springframework.repository.ArangoRepository;
import com.notwitter.backend.model.Follows;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FollowsRepository extends ArangoRepository<Follows, String> {

    @Query("FOR f IN follows FILTER f._from == @userId " +
            "FOR u IN users FILTER u._id == f._to RETURN u")
    List<com.notwitter.backend.model.User> findFollowingUsers(@Param("userId") String userId);

    @Query("FOR f IN follows FILTER f._to == @userId " +
            "FOR u IN users FILTER u._id == f._from RETURN u")
    List<com.notwitter.backend.model.User> findFollowerUsers(@Param("userId") String userId);

    @Query("FOR f IN follows FILTER f._from == @followerId AND f._to == @followedId LIMIT 1 RETURN f")
    Optional<Follows> findByFromAndTo(@Param("followerId") String followerId, @Param("followedId") String followedId);

    @Query("FOR f IN follows FILTER f._from == @followerId AND f._to == @followedId REMOVE f IN follows")
    void deleteByFromAndTo(@Param("followerId") String followerId, @Param("followedId") String followedId);

    @Query("UPSERT { _from: @fromKey, _to: @toKey } " +
            "INSERT { _from: @fromKey, _to: @toKey, createdAt: @createdAt } " +
            "UPDATE {} " +
            "IN follows")
    void insertFollow(@Param("fromKey") String fromKey, @Param("toKey") String toKey,
            @Param("createdAt") String createdAt);
}
