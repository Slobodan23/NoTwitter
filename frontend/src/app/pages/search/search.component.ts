import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import { TweetService } from '../../services/tweet.service';
import { User } from '../../models/user.model';
import { Tweet } from '../../models/tweet.model';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="search-container">
      <div class="search-header">
        <div class="search-input-wrapper">
          <svg class="search-icon" viewBox="0 0 24 24" width="20" height="20">
            <path fill="currentColor" d="M21.53 20.47l-3.66-3.66C19.195 15.24 20 13.214 20 11c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9c2.215 0 4.24-.804 5.808-2.13l3.66 3.66c.147.146.34.22.53.22s.385-.073.53-.22c.295-.293.295-.767.002-1.06zM3.5 11c0-4.135 3.365-7.5 7.5-7.5s7.5 3.365 7.5 7.5-3.365 7.5-7.5 7.5-7.5-3.365-7.5-7.5z"/>
          </svg>
          <input 
            type="text" 
            class="search-input" 
            placeholder="Search users with @ or search tweets..."
            [(ngModel)]="searchQuery"
            (input)="onSearchInput()"
            (keyup.enter)="performSearch()">
          <button 
            *ngIf="searchQuery" 
            class="clear-btn"
            (click)="clearSearch()">
            ✕
          </button>
        </div>
      </div>

      <div class="search-content">
        <!-- Empty State - No Search Yet -->
        <div *ngIf="!hasSearched" class="empty-state">
          <svg viewBox="0 0 24 24" width="64" height="64">
            <path fill="#8899a6" d="M21.53 20.47l-3.66-3.66C19.195 15.24 20 13.214 20 11c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9c2.215 0 4.24-.804 5.808-2.13l3.66 3.66c.147.146.34.22.53.22s.385-.073.53-.22c.295-.293.295-.767.002-1.06zM3.5 11c0-4.135 3.365-7.5 7.5-7.5s7.5 3.365 7.5 7.5-3.365 7.5-7.5 7.5-7.5-3.365-7.5-7.5z"/>
          </svg>
          <h3>Search NoTwitter</h3>
          <p>Use @ to search for users</p>
          <p>Type anything else to search tweets</p>
        </div>

        <!-- Loading State -->
        <div *ngIf="loading" class="loading-state">
          <p>Searching...</p>
        </div>

        <!-- Results -->
        <div *ngIf="hasSearched && !loading">
          <!-- User Results -->
          <div *ngIf="searchType === 'users' && userResults.length > 0" class="results-section">
            <h3 class="results-title">Users</h3>
            <div class="user-results">
              <div *ngFor="let user of userResults" class="user-card" (click)="goToProfile(user.username)">
                <div class="user-avatar">
                  {{ user.displayName.charAt(0).toUpperCase() }}
                </div>
                <div class="user-info">
                  <div class="display-name">{{ user.displayName }}</div>
                  <div class="username">@{{ user.username }}</div>
                  <div class="bio" *ngIf="user.bio">{{ user.bio }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Tweet Results -->
          <div *ngIf="searchType === 'tweets' && tweetResults.length > 0" class="results-section">
            <h3 class="results-title">Tweets</h3>
            <div class="tweet-results">
              <div *ngFor="let tweet of tweetResults" class="tweet-card">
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
                
                <div class="tweet-content" [innerHTML]="highlightSearchTerm(tweet.content)">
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
          </div>

          <!-- No Results -->
          <div *ngIf="userResults.length === 0 && tweetResults.length === 0" class="no-results">
            <h3>No results found</h3>
            <p *ngIf="searchType === 'users'">No users found for "@{{ searchQuery.substring(1) }}"</p>
            <p *ngIf="searchType === 'tweets'">No tweets found containing "{{ searchQuery }}"</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .search-container {
      max-width: 800px;
      margin: 0 auto;
      min-height: calc(100vh - 125px);
      background-color: #15202b;
    }

    .search-header {
      position: sticky;
      top: 0;
      background: #15202b;
      padding: 20px;
      border-bottom: 1px solid #38444d;
      z-index: 100;
    }

    .search-input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-icon {
      position: absolute;
      left: 16px;
      pointer-events: none;
    }

    .search-input {
      width: 100%;
      background: #192734;
      border: 1px solid #38444d;
      border-radius: 24px;
      padding: 12px 48px 12px 48px;
      color: #e7e9ea;
      font-size: 15px;
      outline: none;
      transition: all 0.2s;
    }

    .search-input:focus {
      border-color: #1da1f2;
      background: #1a2730;
    }

    .search-input::placeholder {
      color: #8899a6;
    }

    .clear-btn {
      position: absolute;
      right: 16px;
      background: #8899a6;
      color: #15202b;
      border: none;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      transition: all 0.2s;
    }

    .clear-btn:hover {
      background: #1da1f2;
      color: white;
    }

    .search-content {
      padding: 20px;
    }

    .empty-state {
      text-align: center;
      padding: 80px 20px;
      color: #8899a6;
    }

    .empty-state svg {
      margin-bottom: 20px;
      opacity: 0.5;
    }

    .empty-state h3 {
      color: #e7e9ea;
      font-size: 28px;
      margin-bottom: 12px;
    }

    .empty-state p {
      font-size: 15px;
      margin: 8px 0;
    }

    .loading-state {
      text-align: center;
      padding: 60px 20px;
      color: #8899a6;
    }

    .results-section {
      margin-bottom: 32px;
    }

    .results-title {
      color: #e7e9ea;
      font-size: 20px;
      font-weight: 700;
      margin-bottom: 16px;
      padding: 0 4px;
    }

    /* User Results */
    .user-results {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .user-card {
      background: #192734;
      border: 1px solid #38444d;
      border-radius: 12px;
      padding: 16px;
      display: flex;
      gap: 12px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .user-card:hover {
      background: #1a2730;
      border-color: #1da1f2;
    }

    .user-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1da1f2 0%, #0d8bd9 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      font-weight: 700;
      color: white;
      flex-shrink: 0;
    }

    .user-info {
      flex: 1;
      min-width: 0;
    }

    .display-name {
      color: #e7e9ea;
      font-weight: 700;
      font-size: 16px;
      margin-bottom: 2px;
    }

    .username {
      color: #8899a6;
      font-size: 14px;
      margin-bottom: 8px;
    }

    .bio {
      color: #e7e9ea;
      font-size: 14px;
      line-height: 1.4;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    /* Tweet Results */
    .tweet-results {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .tweet-card {
      background: #192734;
      border: 1px solid #38444d;
      border-radius: 12px;
      padding: 16px;
      transition: all 0.2s;
    }

    .tweet-card:hover {
      background: #1a2730;
      border-color: #38444d;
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

    .tweet-content :deep(.highlight) {
      background: #1da1f2;
      color: white;
      padding: 2px 4px;
      border-radius: 4px;
      font-weight: 600;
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
      color: #f91880;
      background: rgba(249, 24, 128, 0.1);
    }

    .action-btn span {
      font-size: 13px;
      font-weight: 500;
    }

    /* No Results */
    .no-results {
      text-align: center;
      padding: 60px 20px;
      color: #8899a6;
    }

    .no-results h3 {
      color: #e7e9ea;
      font-size: 24px;
      margin-bottom: 12px;
    }

    .no-results p {
      font-size: 15px;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .search-header {
        padding: 12px;
      }
      
      .search-content {
        padding: 12px;
      }
    }
  `]
})
export class SearchComponent implements OnInit {
  searchQuery: string = '';
  searchType: 'users' | 'tweets' = 'tweets';
  userResults: User[] = [];
  tweetResults: Tweet[] = [];
  allUsers: Map<string, User> = new Map();
  loading: boolean = false;
  hasSearched: boolean = false;

  constructor(
    private userService: UserService,
    private tweetService: TweetService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAllUsers();
  }

  loadAllUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        users.forEach(user => {
          if (user.id) {
            this.allUsers.set(user.id, user);
          }
        });
      },
      error: (err) => {
        console.error('Error loading users:', err);
      }
    });
  }

  onSearchInput(): void {
    if (this.searchQuery.startsWith('@')) {
      this.searchType = 'users';
    } else {
      this.searchType = 'tweets';
    }
  }

  performSearch(): void {
    const query = this.searchQuery.trim();
    
    if (!query) {
      this.clearSearch();
      return;
    }

    this.loading = true;
    this.hasSearched = true;
    this.userResults = [];
    this.tweetResults = [];

    if (this.searchType === 'users') {
      this.searchUsers(query.substring(1));
    } else {
      this.searchTweets(query);
    }
  }

  searchUsers(query: string): void {
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        const lowerQuery = query.toLowerCase();
        this.userResults = users.filter(user => 
          user.username.toLowerCase().includes(lowerQuery) ||
          user.displayName.toLowerCase().includes(lowerQuery) ||
          (user.bio && user.bio.toLowerCase().includes(lowerQuery))
        );
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error searching users:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  searchTweets(query: string): void {
    this.tweetService.getAllTweets().subscribe({
      next: (tweets) => {
        const lowerQuery = query.toLowerCase();
        this.tweetResults = tweets.filter(tweet => 
          tweet.content.toLowerCase().includes(lowerQuery)
        ).sort((a, b) => {
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();
          return dateB - dateA;
        });
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error searching tweets:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.userResults = [];
    this.tweetResults = [];
    this.hasSearched = false;
    this.cdr.detectChanges();
  }

  goToProfile(username: string): void {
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

  highlightSearchTerm(content: string): string {
    if (!this.searchQuery || this.searchType === 'users') {
      return content;
    }
    
    const regex = new RegExp(`(${this.searchQuery})`, 'gi');
    return content.replace(regex, '<span class="highlight">$1</span>');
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
}
