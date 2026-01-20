package com.notwitter.backend.model;

import com.arangodb.springframework.annotation.Document;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;

@Document("tweets")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Tweet {

    @Id
    private String id;

    private String content;
    private String authorId;
    private String createdAt;
    private int likesCount;
    private int retweetsCount;
    private int repliesCount;
}
