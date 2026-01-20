package com.notwitter.backend.controller;

import com.notwitter.backend.model.Tweet;
import com.notwitter.backend.repository.LikesRepository;
import com.notwitter.backend.repository.PostedRepository;
import com.notwitter.backend.repository.TweetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/tweets")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TweetController {

    private final TweetRepository tweetRepository;
    private final LikesRepository likesRepository;
    private final PostedRepository postedRepository;

    @GetMapping
    public List<Tweet> getAllTweets() {
        List<Tweet> tweets = new ArrayList<>();
        tweetRepository.findAll().forEach(tweets::add);
        return tweets;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Tweet> getTweetById(@PathVariable String id) {
        return tweetRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/author/{authorId}")
    public List<Tweet> getTweetsByAuthor(@PathVariable String authorId) {
        return tweetRepository.findByAuthorIdOrderByCreatedAtDesc(authorId);
    }

    @PostMapping
    public ResponseEntity<Tweet> createTweet(@RequestBody Tweet tweet) {
        String createdAt = Instant.now().toString();
        tweet.setCreatedAt(createdAt);
        tweet.setLikesCount(0);
        tweet.setRetweetsCount(0);
        tweet.setRepliesCount(0);
        Tweet savedTweet = tweetRepository.save(tweet);

        if (savedTweet.getId() != null && savedTweet.getAuthorId() != null) {
            String fromKey = "users/" + savedTweet.getAuthorId();
            String toKey = "tweets/" + savedTweet.getId();
            postedRepository.insertPosted(fromKey, toKey, createdAt);
        }

        return ResponseEntity.ok(savedTweet);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Tweet> updateTweet(@PathVariable String id, @RequestBody Tweet tweet) {
        if (!tweetRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        tweet.setId(id);
        Tweet updatedTweet = tweetRepository.save(tweet);
        return ResponseEntity.ok(updatedTweet);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTweet(@PathVariable String id) {
        if (!tweetRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        tweetRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{tweetId}/like")
    public ResponseEntity<Void> likeTweet(@PathVariable String tweetId, @RequestParam String userId) {
        String userKey = "users/" + userId;
        String tweetKey = "tweets/" + tweetId;
        String createdAt = Instant.now().toString();

        if (likesRepository.findByFromAndTo(userKey, tweetKey).isPresent()) {
            return ResponseEntity.ok().build();
        }

        likesRepository.insertLike(userKey, tweetKey, createdAt);

        tweetRepository.findById(tweetId).ifPresent(tweet -> {
            tweet.setLikesCount(tweet.getLikesCount() + 1);
            tweetRepository.save(tweet);
        });

        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{tweetId}/like")
    public ResponseEntity<Void> unlikeTweet(@PathVariable String tweetId, @RequestParam String userId) {
        String userKey = "users/" + userId;
        String tweetKey = "tweets/" + tweetId;

        likesRepository.deleteByFromAndTo(userKey, tweetKey);

        tweetRepository.findById(tweetId).ifPresent(tweet -> {
            tweet.setLikesCount(Math.max(0, tweet.getLikesCount() - 1));
            tweetRepository.save(tweet);
        });

        return ResponseEntity.ok().build();
    }

    @GetMapping("/liked/{userId}")
    public List<Tweet> getLikedTweetsByUser(@PathVariable String userId) {
        return likesRepository.findLikedTweetsByUser("users/" + userId);
    }
}
