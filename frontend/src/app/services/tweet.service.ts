import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Tweet } from '../models/tweet.model';

@Injectable({
  providedIn: 'root'
})
export class TweetService {
  private apiUrl = 'http://localhost:8081/api/tweets';

  constructor(private http: HttpClient) { }

  getAllTweets(): Observable<Tweet[]> {
    return this.http.get<Tweet[]>(this.apiUrl);
  }

  getTweetById(id: string): Observable<Tweet> {
    return this.http.get<Tweet>(`${this.apiUrl}/${id}`);
  }

  getTweetsByAuthor(authorId: string): Observable<Tweet[]> {
    return this.http.get<Tweet[]>(`${this.apiUrl}/author/${authorId}`);
  }

  createTweet(tweet: Tweet): Observable<Tweet> {
    return this.http.post<Tweet>(this.apiUrl, tweet);
  }

  updateTweet(id: string, tweet: Tweet): Observable<Tweet> {
    return this.http.put<Tweet>(`${this.apiUrl}/${id}`, tweet);
  }

  deleteTweet(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getLikedTweetsByUser(userId: string): Observable<Tweet[]> {
    return this.http.get<Tweet[]>(`${this.apiUrl}/liked/${userId}`);
  }

  getLikedTweets(userId: string): Observable<Tweet[]> {
    return this.http.get<Tweet[]>(`${this.apiUrl}/liked/${userId}`);
  }

  likeTweet(tweetId: string, userId: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${tweetId}/like?userId=${userId}`, {});
  }

  unlikeTweet(tweetId: string, userId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${tweetId}/like?userId=${userId}`);
  }
}
