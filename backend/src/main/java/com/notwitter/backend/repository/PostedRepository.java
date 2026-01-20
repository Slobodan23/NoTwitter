package com.notwitter.backend.repository;

import com.arangodb.springframework.annotation.Query;
import com.arangodb.springframework.repository.ArangoRepository;
import com.notwitter.backend.model.Posted;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface PostedRepository extends ArangoRepository<Posted, String> {

    @Query("UPSERT { _from: @fromKey, _to: @toKey } " +
            "INSERT { _from: @fromKey, _to: @toKey, createdAt: @createdAt } " +
            "UPDATE {} " +
            "IN posted")
    void insertPosted(@Param("fromKey") String fromKey, @Param("toKey") String toKey,
            @Param("createdAt") String createdAt);
}
