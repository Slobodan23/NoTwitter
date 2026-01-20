import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { TweetService } from '../../services/tweet.service';
import { User } from '../../models/user.model';
import { Tweet } from '../../models/tweet.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="home-container">
      <!-- Feed - uvek prikazan -->
      <div class="logged-in-layout">
        <!-- Left Sidebar - Following List -->
        <div class="left-sidebar" *ngIf="currentUser">
          <div class="sidebar-header">
            <h3>Following</h3>
            <span class="count">{{ followingUsers.length }}</span>
          </div>
          
          <div class="following-list">
            <div *ngIf="followingUsers.length === 0" class="empty-following">
              <p>You're not following anyone yet</p>
            </div>
            
            <div *ngFor="let user of followingUsers" class="following-user-card" (click)="goToProfile(user.username)">
              <div class="user-avatar">
                {{ user.displayName.charAt(0).toUpperCase() }}
              </div>
              <div class="user-info">
                <div class="display-name">{{ user.displayName }}</div>
                <div class="username">@{{ user.username }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Center Feed -->
        <div class="feed-section">
          <!-- Tab Navigation -->
          <div class="tab-navigation">
            <button 
              class="tab-btn" 
              [class.active]="activeTab === 'forYou'"
              (click)="switchTab('forYou')">
              For You
            </button>
            <button 
              class="tab-btn" 
              [class.active]="activeTab === 'followed'"
              (click)="switchTab('followed')">
              Followed
            </button>
          </div>

          <!-- Tab Content -->
          <div class="tab-content">
            <div *ngIf="activeTab === 'forYou'" class="feed-content">
              <!-- Loading State -->
              <div *ngIf="loadingTweets" class="loading-state">
                <p>Loading tweets...</p>
              </div>

              <!-- Empty State -->
              <div *ngIf="!loadingTweets && allTweets.length === 0" class="empty-state">
                <h3>No posts yet</h3>
                <p>Be the first to post something!</p>
              </div>

              <!-- Tweets List -->
              <div *ngIf="!loadingTweets && allTweets.length > 0" class="tweets-list">
                <div *ngFor="let tweet of allTweets" class="tweet-card">
                  <div class="tweet-header">
                    <div class="tweet-author" (click)="goToProfile(getTweetAuthorUsername(tweet))">
                      <div class="author-avatar">
                        {{ getTweetAuthorName(tweet).charAt(0).toUpperCase() }}
                      </div>
                      <div class="author-info-tweet">
                        <span class="author-name">{{ getTweetAuthorName(tweet) }}</span>
                        <span class="author-username">@{{ getTweetAuthorUsername(tweet) }}</span>
                      </div>
                    </div>
                    <div class="tweet-header-right">
                      <span class="tweet-time">{{ formatDate(tweet.createdAt) }}</span>
                      <!-- Follow button - prikaži samo ako tweet nije od trenutnog korisnika -->
                      <button 
                        *ngIf="currentUser && tweet.authorId !== currentUser.id"
                        class="follow-btn"
                        [class.following]="isFollowing(tweet.authorId)"
                        (click)="toggleFollow(tweet.authorId, $event)">
                        {{ isFollowing(tweet.authorId) ? 'Following' : 'Follow' }}
                      </button>
                    </div>
                  </div>
                  
                  <div class="tweet-content">
                    {{ tweet.content }}
                  </div>
                  
                  <div class="tweet-actions">
                    <button 
                      class="action-btn like"
                      [class.liked]="isLiked(tweet.id)"
                      (click)="toggleLike(tweet, $event)">
                      <svg viewBox="0 0 24 24" width="18" height="18">
                        <path fill="currentColor" d="M12 21.638h-.014C9.403 21.59 1.95 14.856 1.95 8.478c0-3.064 2.525-5.754 5.403-5.754 2.29 0 3.83 1.58 4.646 2.73.814-1.148 2.354-2.73 4.645-2.73 2.88 0 5.404 2.69 5.404 5.755 0 6.376-7.454 13.11-10.037 13.157H12z"/>
                      </svg>
                      <span>{{ tweet.likesCount || 0 }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div *ngIf="activeTab === 'followed'" class="feed-content">
              <!-- Loading State -->
              <div *ngIf="loadingTweets" class="loading-state">
                <p>Loading tweets...</p>
              </div>

              <!-- Empty State -->
              <div *ngIf="!loadingTweets && followedTweets.length === 0" class="empty-state">
                <h3>Following</h3>
                <p>Posts from people you follow will appear here</p>
              </div>

              <!-- Followed Tweets List -->
              <div *ngIf="!loadingTweets && followedTweets.length > 0" class="tweets-list">
                <div *ngFor="let tweet of followedTweets" class="tweet-card">
                  <div class="tweet-header">
                    <div class="tweet-author" (click)="goToProfile(getTweetAuthorUsername(tweet))">
                      <div class="author-avatar">
                        {{ getTweetAuthorName(tweet).charAt(0).toUpperCase() }}
                      </div>
                      <div class="author-info-tweet">
                        <span class="author-name">{{ getTweetAuthorName(tweet) }}</span>
                        <span class="author-username">@{{ getTweetAuthorUsername(tweet) }}</span>
                      </div>
                    </div>
                    <div class="tweet-header-right">
                      <span class="tweet-time">{{ formatDate(tweet.createdAt) }}</span>
                    </div>
                  </div>
                  
                  <div class="tweet-content">
                    {{ tweet.content }}
                  </div>
                  
                  <div class="tweet-actions">
                    <button 
                      class="action-btn like"
                      [class.liked]="isLiked(tweet.id)"
                      (click)="toggleLike(tweet, $event)">
                      <svg viewBox="0 0 24 24" width="18" height="18">
                        <path fill="currentColor" d="M12 21.638h-.014C9.403 21.59 1.95 14.856 1.95 8.478c0-3.064 2.525-5.754 5.403-5.754 2.29 0 3.83 1.58 4.646 2.73.814-1.148 2.354-2.73 4.645-2.73 2.88 0 5.404 2.69 5.404 5.755 0 6.376-7.454 13.11-10.037 13.157H12z"/>
                      </svg>
                      <span>{{ tweet.likesCount || 0 }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .home-container {
      width: 100%;
      min-height: calc(100vh - 125px); /* 60px navbar + 65px bottom nav */
      background-color: #15202b;
    }

    /* Logged In Layout */
    .logged-in-layout {
      display: flex;
      max-width: 1200px;
      margin: 0 auto;
      min-height: calc(100vh - 125px); /* 60px navbar + 65px bottom nav */
    }

    /* Left Sidebar - Following List */
    .left-sidebar {
      width: 300px;
      background: #192734;
      border-right: 1px solid #38444d;
      overflow-y: auto;
      position: sticky;
      top: 0;
      height: calc(100vh - 125px); /* 60px navbar + 65px bottom nav */
    }

    .sidebar-header {
      padding: 20px;
      border-bottom: 1px solid #38444d;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: sticky;
      top: 0;
      background: #192734;
      z-index: 10;
    }

    .sidebar-header h3 {
      color: #e7e9ea;
      font-size: 20px;
      font-weight: 700;
      margin: 0;
    }

    .sidebar-header .count {
      background: #1da1f2;
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 700;
    }

    .following-list {
      padding: 0;
    }

    .empty-following {
      padding: 40px 20px;
      text-align: center;
      color: #8899a6;
    }

    .empty-following p {
      font-size: 14px;
      margin: 0;
    }

    .following-user-card {
      display: flex;
      align-items: center;
      padding: 12px 20px;
      border-bottom: 1px solid #38444d;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .following-user-card:hover {
      background-color: rgba(29, 161, 242, 0.1);
    }

    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1da1f2, #0d8bd9);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 700;
      font-size: 16px;
      margin-right: 12px;
      flex-shrink: 0;
    }

    .user-info {
      flex: 1;
      min-width: 0;
    }

    .display-name {
      color: #e7e9ea;
      font-size: 15px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .username {
      color: #8899a6;
      font-size: 14px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Feed Section Styles */
    .feed-section {
      flex: 1;
      max-width: 600px;
      background: #192734;
      border-right: 1px solid #38444d;
    }

    /* Tab Navigation */
    .tab-navigation {
      display: flex;
      border-bottom: 1px solid #38444d;
      position: sticky;
      top: 0;
      background: #192734;
      z-index: 10;
    }

    .tab-btn {
      flex: 1;
      background: transparent;
      border: none;
      color: #8899a6;
      padding: 16px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s;
      position: relative;
    }

    .tab-btn:hover {
      background: rgba(29, 161, 242, 0.1);
      color: #e7e9ea;
    }

    .tab-btn.active {
      color: #e7e9ea;
    }

    .tab-btn.active::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: #1da1f2;
      border-radius: 2px 2px 0 0;
    }

    /* Tab Content */
    .tab-content {
      padding: 20px;
    }

    .feed-content {
      min-height: 300px;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #8899a6;
    }

    .empty-state h3 {
      color: #e7e9ea;
      font-size: 24px;
      margin-bottom: 10px;
      font-weight: 700;
    }

    .empty-state p {
      font-size: 15px;
      color: #8899a6;
    }

    .loading-state {
      text-align: center;
      padding: 40px 20px;
      color: #8899a6;
    }

    /* Tweets List */
    .tweets-list {
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    .tweet-card {
      background: #192734;
      border-bottom: 1px solid #38444d;
      padding: 16px 20px;
      transition: all 0.2s;
    }

    .tweet-card:hover {
      background: #1a2730;
    }

    .tweet-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
    }

    .tweet-header-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .tweet-author {
      display: flex;
      gap: 12px;
      cursor: pointer;
      flex: 1;
    }

    .author-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1da1f2 0%, #0d8bd9 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      font-weight: 700;
      color: white;
      flex-shrink: 0;
    }

    .author-info-tweet {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .author-name {
      color: #e7e9ea;
      font-weight: 700;
      font-size: 15px;
    }

    .follow-btn {
      background: transparent;
      border: 1px solid #1da1f2;
      color: #1da1f2;
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .follow-btn:hover {
      background: rgba(29, 161, 242, 0.1);
    }

    .follow-btn.following {
      background: #1da1f2;
      color: white;
    }

    .follow-btn.following:hover {
      background: #1a8cd8;
      border-color: #1a8cd8;
    }

    .author-username {
      color: #8899a6;
      font-size: 14px;
    }

    .tweet-time {
      color: #8899a6;
      font-size: 14px;
      flex-shrink: 0;
    }

    .tweet-content {
      color: #e7e9ea;
      font-size: 15px;
      line-height: 1.5;
      margin-bottom: 12px;
      word-wrap: break-word;
      margin-left: 52px;
    }

    .tweet-actions {
      display: flex;
      gap: 60px;
      padding-top: 8px;
      margin-left: 52px;
    }

    .action-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      background: transparent;
      border: none;
      color: #8899a6;
      cursor: pointer;
      transition: all 0.2s;
      padding: 4px 8px;
      border-radius: 6px;
    }

    .action-btn:hover {
      color: #1da1f2;
      background: rgba(29, 161, 242, 0.1);
    }

    .action-btn.like:hover {
      color: #f91880;
      background: rgba(249, 24, 128, 0.1);
    }

    .action-btn.like.liked {
      color: #f91880;
    }

    .action-btn.like.liked svg path {
      fill: #f91880;
    }

    .action-btn.retweet:hover {
      color: #17bf63;
      background: rgba(23, 191, 99, 0.1);
    }

    .action-btn span {
      font-size: 13px;
      font-weight: 500;
    }

    /* Guest Section Styles */
    .guest-section {
      width: 100%;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 125px); /* 60px navbar + 65px bottom nav */
    }

    .guest-card {
      background: #192734;
      border: 1px solid #38444d;
      border-radius: 16px;
      padding: 40px;
      text-align: center;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
      width: 100%;
    }

    h2 {
      color: #e7e9ea;
      font-size: 28px;
      margin-bottom: 15px;
      font-weight: 700;
    }

    .auth-btn {
      background: #1da1f2;
      color: white;
      border: none;
      padding: 12px 30px;
      border-radius: 9999px;
      font-size: 16px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.3s;
      margin-top: 20px;
    }

    .auth-btn:hover {
      background: #1a8cd8;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(29, 161, 242, 0.4);
    }

    .guest-card p {
      color: #8899a6;
      font-size: 16px;
      margin: 15px 0;
    }

    /* Responsive */
    @media (max-width: 1024px) {
      .left-sidebar {
        width: 250px;
      }
    }

    @media (max-width: 768px) {
      .left-sidebar {
        display: none;
      }
      
      .feed-section {
        max-width: 100%;
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  currentUser: User | null = null;
  activeTab: 'forYou' | 'followed' = 'forYou';
  followingUsers: User[] = [];
  likedTweetIds: Set<string> = new Set();
  allTweets: Tweet[] = [];
  loadingTweets: boolean = false;
  allUsers: Map<string, User> = new Map();
  private hasLoadedTweets: boolean = false;

  get followedTweets(): Tweet[] {
    if (this.followingUsers.length === 0) {
      return [];
    }
    const followingIds = new Set(this.followingUsers.map(user => user.id));
    return this.allTweets.filter(tweet => followingIds.has(tweet.authorId));
  }

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private tweetService: TweetService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    this.loadAllUsers();
  }

  loadAllUsers() {
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        users.forEach(user => {
          if (user.id) {
            this.allUsers.set(user.id, user);
          }
        });
        
        if (this.currentUser && this.currentUser.id) {
          this.loadFollowing(this.currentUser.id);
        }
        
        this.loadAllTweets();
      },
      error: (err) => {
        console.error('Error loading users:', err);
        this.loadAllTweets();
      }
    });
  }

  loadAllTweets() {
    this.loadingTweets = true;
    this.cdr.detectChanges();
    this.tweetService.getAllTweets().subscribe({
      next: (tweets) => {
        this.allTweets = tweets.sort((a, b) => {
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();
          return dateB - dateA;
        });
        this.hasLoadedTweets = true;
        this.loadingTweets = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading tweets:', err);
        this.allTweets = [];
        this.loadingTweets = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadFollowing(userId: string) {
    this.userService.getFollowing(userId).subscribe({
      next: (users) => {
        this.followingUsers = users;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('❌ Error loading following users:', err);
        this.followingUsers = [];
      }
    });

    this.tweetService.getLikedTweets(userId).subscribe({
      next: (tweets: Tweet[]) => {
        this.likedTweetIds = new Set(tweets.map((t: Tweet) => t.id).filter((id): id is string => id !== undefined));
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('❌ Error loading liked tweets:', err);
        this.likedTweetIds = new Set();
      }
    });
  }

  switchTab(tab: 'forYou' | 'followed') {
    this.activeTab = tab;
  }

  goToAuth() {
    this.router.navigate(['/auth']);
  }

  goToProfile(username: string) {
    this.router.navigate(['/profile', username]);
  }

  getTweetAuthorName(tweet: Tweet): string {
    const author = this.allUsers.get(tweet.authorId);
    return author?.displayName || 'Unknown';
  }

  getTweetAuthorUsername(tweet: Tweet): string {
    const author = this.allUsers.get(tweet.authorId);
    return author?.username || 'unknown';
  }

  isFollowing(userId: string): boolean {
    return this.followingUsers.some(user => user.id === userId);
  }

  toggleFollow(userId: string, event: Event): void {
    event.stopPropagation();
    
    if (!this.currentUser || !this.currentUser.id) {
      return;
    }

    const isCurrentlyFollowing = this.isFollowing(userId);

    if (isCurrentlyFollowing) {
      this.userService.unfollowUser(this.currentUser.id, userId).subscribe({
        next: () => {
          this.followingUsers = this.followingUsers.filter(user => user.id !== userId);
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('❌ Error unfollowing user:', err);
        }
      });
    } else {
      this.userService.followUser(this.currentUser.id, userId).subscribe({
        next: () => {
          const userToFollow = this.allUsers.get(userId);
          if (userToFollow) {
            this.followingUsers.push(userToFollow);
            this.cdr.detectChanges();
          }
        },
        error: (err) => {
          console.error('❌ Error following user:', err);
        }
      });
    }
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) {
      return 'unknown';
    }
    
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) {
      return 'just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes}m`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h`;
    } else if (diffInDays < 7) {
      return `${diffInDays}d`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  }

  isLiked(tweetId: string | undefined): boolean {
    if (!tweetId) return false;
    return this.likedTweetIds.has(tweetId);
  }

  toggleLike(tweet: Tweet, event: Event): void {
    event.stopPropagation();
    
    if (!this.currentUser || !this.currentUser.id || !tweet.id) {
      return;
    }

    const isCurrentlyLiked = this.isLiked(tweet.id);

    if (isCurrentlyLiked) {
      this.tweetService.unlikeTweet(tweet.id, this.currentUser.id).subscribe({
        next: () => {
          this.likedTweetIds.delete(tweet.id!);
          tweet.likesCount = Math.max(0, (tweet.likesCount || 0) - 1);
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('❌ Error unliking tweet:', err);
        }
      });
    } else {
      this.tweetService.likeTweet(tweet.id, this.currentUser.id).subscribe({
        next: () => {
          this.likedTweetIds.add(tweet.id!);
          tweet.likesCount = (tweet.likesCount || 0) + 1;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('❌ Error liking tweet:', err);
        }
      });
    }
  }
}
