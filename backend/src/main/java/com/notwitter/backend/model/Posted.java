package com.notwitter.backend.model;

import com.arangodb.springframework.annotation.Edge;
import com.arangodb.springframework.annotation.From;
import com.arangodb.springframework.annotation.To;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;

@Edge("posted")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Posted {

    @Id
    private String id;

    @From
    private String from;

    @To
    private String to;

    private String createdAt;
}
