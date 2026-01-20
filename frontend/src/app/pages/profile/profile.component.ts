import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import { TweetService } from '../../services/tweet.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';
import { Tweet } from '../../models/tweet.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="profile-container">
      <!-- Loading State -->
      <div *ngIf="loading" class="loading-state">
        <p>Loading profile...</p>
      </div>

      <!-- Profile Content -->
      <div *ngIf="!loading && user" class="profile-content">
        <!-- Profile Header -->
        <div class="profile-header">
          <div class="profile-avatar">
            {{ user.displayName.charAt(0).toUpperCase() }}
          </div>
          <div class="profile-info">
            <div class="profile-info-top">
              <div>
                <h1 class="display-name">{{ user.displayName }}</h1>
                <p class="username">@{{ user.username }}</p>
              </div>
              <!-- Follow button - prikaži samo ako profil nije trenutnog korisnika -->
              <button 
                *ngIf="currentUser && user.id !== currentUser.id"
                class="follow-btn-profile"
                [class.following]="isFollowing(user.id || '')"
                (click)="toggleFollow()">
                {{ isFollowing(user.id || '') ? 'Following' : 'Follow' }}
              </button>
            </div>
            <p class="bio" *ngIf="user.bio">{{ user.bio }}</p>
            <p class="bio empty" *ngIf="!user.bio">No bio yet</p>
          </div>
        </div>

        <!-- Posts Section Header -->
        <div class="tab-navigation">
          <button 
            class="tab-btn" 
            [class.active]="activeTab === 'posts'"
            (click)="switchTab('posts')">
            Posts
            <span class="count">{{ userTweets.length }}</span>
          </button>
          <button 
            class="tab-btn" 
            [class.active]="activeTab === 'liked'"
            (click)="switchTab('liked')">
            Liked
            <span class="count">{{ likedTweets.length }}</span>
          </button>
        </div>

        <!-- Tab Content -->
        <div class="tab-content">
          <!-- Posts Tab -->
          <div *ngIf="activeTab === 'posts'" class="tweets-list">
            <div *ngIf="userTweets.length === 0" class="empty-state">
              <p>No posts yet</p>
            </div>
          
          <div *ngFor="let tweet of userTweets" class="tweet-card">
            <div class="tweet-header">
              <div class="tweet-author" (click)="goToProfile(user.username)">
                <div class="author-avatar">
                  {{ user.displayName.charAt(0).toUpperCase() }}
                </div>
                <div class="author-info">
                  <span class="author-name">{{ user.displayName }}</span>
                  <span class="author-username">@{{ user.username }}</span>
                </div>
              </div>
              <span class="tweet-time">{{ formatDate(tweet.createdAt) }}</span>
            </div>
            
            <div class="tweet-content">
              {{ tweet.content }}
            </div>
              
              <div class="tweet-actions">
                <button class="action-btn like">
                  <svg viewBox="0 0 24 24" width="18" height="18">
                    <path fill="currentColor" d="M12 21.638h-.014C9.403 21.59 1.95 14.856 1.95 8.478c0-3.064 2.525-5.754 5.403-5.754 2.29 0 3.83 1.58 4.646 2.73.814-1.148 2.354-2.73 4.645-2.73 2.88 0 5.404 2.69 5.404 5.755 0 6.376-7.454 13.11-10.037 13.157H12z"/>
                  </svg>
                  <span>{{ tweet.likesCount || 0 }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Liked Tab -->
          <div *ngIf="activeTab === 'liked'" class="tweets-list">
            <div *ngIf="likedTweets.length === 0" class="empty-state">
              <p>No liked posts yet</p>
            </div>
            
            <div *ngFor="let tweet of likedTweets" class="tweet-card">
              <div class="tweet-header">
                <div class="tweet-author" (click)="goToProfile(getTweetAuthorUsername(tweet))">
                  <div class="author-avatar">
                    {{ getTweetAuthorName(tweet).charAt(0).toUpperCase() }}
                  </div>
                  <div class="author-info">
                    <span class="author-name">{{ getTweetAuthorName(tweet) }}</span>
                    <span class="author-username">@{{ getTweetAuthorUsername(tweet) }}</span>
                  </div>
                </div>
                <span class="tweet-time">{{ formatDate(tweet.createdAt) }}</span>
              </div>
              
              <div class="tweet-content">
                {{ tweet.content }}
              </div>
              
              <div class="tweet-actions">
                <button class="action-btn like liked">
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

      <!-- Error State -->
      <div *ngIf="!loading && !user" class="error-state">
        <h2>User not found</h2>
        <button class="back-btn" (click)="goBack()">Go Back</button>
      </div>
    </div>
  `,
  styles: [`
    .profile-container {
      max-width: 800px;
      margin: 0 auto;
      min-height: calc(100vh - 125px);
      background-color: #15202b;
      padding: 20px;
    }

    .profile-content {
      background: #192734;
      border-radius: 16px;
      overflow: hidden;
    }

    /* Profile Header */
    .profile-header {
      padding: 30px;
      border-bottom: 1px solid #38444d;
      display: flex;
      gap: 20px;
      align-items: flex-start;
    }

    .profile-avatar {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1da1f2 0%, #0d8bd9 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 40px;
      font-weight: 700;
      color: white;
      flex-shrink: 0;
    }

    .profile-info {
      flex: 1;
    }

    .profile-info-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 15px;
    }

    .display-name {
      color: #e7e9ea;
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 5px 0;
    }

    .username {
      color: #8899a6;
      font-size: 16px;
      margin: 0;
    }

    .follow-btn-profile {
      background: transparent;
      border: 1px solid #1da1f2;
      color: #1da1f2;
      padding: 10px 24px;
      border-radius: 24px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .follow-btn-profile:hover {
      background: rgba(29, 161, 242, 0.1);
    }

    .follow-btn-profile.following {
      background: #1da1f2;
      color: white;
    }

    .follow-btn-profile.following:hover {
      background: #1a8cd8;
      border-color: #1a8cd8;
    }

    .bio {
      color: #e7e9ea;
      font-size: 15px;
      line-height: 1.5;
      margin: 0;
    }

    .bio.empty {
      color: #8899a6;
      font-style: italic;
    }

    /* Tab Navigation */
    .tab-navigation {
      display: flex;
      border-bottom: 1px solid #38444d;
      background: #192734;
    }

    .tab-btn {
      flex: 1;
      padding: 16px;
      background: transparent;
      border: none;
      color: #8899a6;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .tab-btn:hover {
      background: rgba(29, 161, 242, 0.1);
      color: #1da1f2;
    }

    .tab-btn.active {
      color: #1da1f2;
    }

    .tab-btn.active::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: #1da1f2;
      border-radius: 4px 4px 0 0;
    }

    .tab-btn .count {
      background: rgba(29, 161, 242, 0.1);
      color: #1da1f2;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 13px;
    }

    .tab-btn.active .count {
      background: #1da1f2;
      color: white;
    }

    /* Tab Content */
    .tab-content {
      padding: 20px;
    }

    /* Tweets List */
    .tweets-list {
      display: flex;
      flex-direction: column;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #8899a6;
    }

    .empty-state p {
      font-size: 16px;
      margin: 0;
    }

    /* Tweet Cards */
    .tweet-card {
      background: #15202b;
      border-radius: 12px;
      padding: 16px;
      transition: all 0.2s;
      margin-bottom: 16px;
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

    .author-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .author-name {
      color: #e7e9ea;
      font-weight: 700;
      font-size: 15px;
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
    }

    .tweet-actions {
      display: flex;
      gap: 60px;
      padding-top: 8px;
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

    /* Error State */
    .error-state {
      text-align: center;
      padding: 60px 20px;
      color: #8899a6;
    }

    .error-state h2 {
      color: #e7e9ea;
      margin-bottom: 20px;
    }

    .back-btn {
      background: #1da1f2;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 24px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s;
    }

    .back-btn:hover {
      background: #0d8bd9;
    }

    /* Loading State */
    .loading-state {
      text-align: center;
      padding: 60px 20px;
      color: #8899a6;
    }
  `]
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  userTweets: Tweet[] = [];
  likedTweets: Tweet[] = [];
  activeTab: 'posts' | 'liked' = 'posts';
  loading = true;
  allUsers: Map<string, User> = new Map();
  private loadedUsername: string = '';
  currentUser: User | null = null;
  followingUsers: User[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private tweetService: TweetService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user && user.id) {
        this.loadFollowing(user.id);
      }
    });

    this.route.paramMap.subscribe(params => {
      const username = params.get('username');
      if (!username) return;
      
      if (this.loadedUsername === username && this.user) {
        this.loading = false;
        this.cdr.detectChanges();
        return;
      }
      
      this.user = null;
      this.userTweets = [];
      this.likedTweets = [];
      this.loading = true;
      this.cdr.detectChanges();
      
      if (this.allUsers.size === 0) {
        this.userService.getAllUsers().subscribe({
          next: (users) => {
            users.forEach(user => {
              if (user.id) {
                this.allUsers.set(user.id, user);
              }
            });
            this.loadUserProfile(username);
          },
          error: (error) => {
            console.error('Error loading users:', error);
            this.loading = false;
            this.cdr.detectChanges();
          }
        });
      } else {
        this.loadUserProfile(username);
      }
    });
  }

  loadUserProfile(username: string): void {
    this.userService.getUserByUsername(username).subscribe({
      next: (user) => {
        this.user = user;
        this.loadedUsername = username;
        if (user.id) {
          this.loadUserTweets(user.id);
          this.loadLikedTweets(user.id);
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading user profile:', error);
        this.user = null;
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadUserTweets(userId: string): void {
    this.tweetService.getTweetsByAuthor(userId).subscribe({
      next: (tweets) => {
        this.userTweets = tweets.sort((a, b) => {
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();
          return dateB - dateA;
        });
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading user tweets:', error);
        this.userTweets = [];
        this.cdr.detectChanges();
      }
    });
  }

  loadLikedTweets(userId: string): void {
    this.tweetService.getLikedTweetsByUser(userId).subscribe({
      next: (tweets) => {
        this.likedTweets = tweets.sort((a, b) => {
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();
          return dateB - dateA;
        });
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading liked tweets:', error);
        this.likedTweets = [];
        this.cdr.detectChanges();
      }
    });
  }

  switchTab(tab: 'posts' | 'liked'): void {
    this.activeTab = tab;
  }

  goToProfile(username: string): void {
    this.router.navigate(['/profile', username]);
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  loadFollowing(userId: string): void {
    this.userService.getFollowing(userId).subscribe({
      next: (users) => {
        this.followingUsers = users;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading following users:', err);
        this.followingUsers = [];
      }
    });
  }

  isFollowing(userId: string): boolean {
    return this.followingUsers.some(user => user.id === userId);
  }

  toggleFollow(): void {
    if (!this.currentUser || !this.currentUser.id || !this.user || !this.user.id) {
      return;
    }

    const isCurrentlyFollowing = this.isFollowing(this.user.id);

    if (isCurrentlyFollowing) {
      this.userService.unfollowUser(this.currentUser.id, this.user.id).subscribe({
        next: () => {
          this.followingUsers = this.followingUsers.filter(user => user.id !== this.user?.id);
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('❌ Error unfollowing user:', err);
        }
      });
    } else {
      this.userService.followUser(this.currentUser.id, this.user.id).subscribe({
        next: () => {
          if (this.user) {
            this.followingUsers.push(this.user);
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

  getTweetAuthorName(tweet: Tweet): string {
    const author = this.allUsers.get(tweet.authorId);
    return author?.displayName || 'Unknown';
  }

  getTweetAuthorUsername(tweet: Tweet): string {
    const author = this.allUsers.get(tweet.authorId);
    return author?.username || 'unknown';
  }
}
