import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TweetService } from '../../services/tweet.service';
import { AuthService } from '../../services/auth.service';
import { Tweet } from '../../models/tweet.model';

@Component({
  selector: 'app-create-tweet',
  imports: [CommonModule, FormsModule],
  templateUrl: './create-tweet.html',
  styleUrl: './create-tweet.css',
})
export class CreateTweet implements OnInit {
  tweetContent: string = '';
  maxLength: number = 280;
  isSubmitting: boolean = false;
  currentUser: any = null;

  constructor(
    private router: Router,
    private tweetService: TweetService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (!user) {
        this.router.navigate(['/auth']);
      }
    });
  }

  get remainingChars(): number {
    return this.maxLength - this.tweetContent.length;
  }

  get canPost(): boolean {
    return this.tweetContent.trim().length > 0 && 
           this.tweetContent.length <= this.maxLength &&
           !this.isSubmitting;
  }

  postTweet(): void {
    if (!this.canPost || !this.currentUser?.id) return;

    this.isSubmitting = true;

    const newTweet: Tweet = {
      content: this.tweetContent.trim(),
      authorId: this.currentUser.id,
      createdAt: new Date().toISOString()
    };

    this.tweetService.createTweet(newTweet).subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Error creating tweet:', error);
        this.isSubmitting = false;
        alert('Failed to post tweet. Please try again.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/']);
  }
}

