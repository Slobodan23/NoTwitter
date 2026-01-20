import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateTweet } from './create-tweet';

describe('CreateTweet', () => {
  let component: CreateTweet;
  let fixture: ComponentFixture<CreateTweet>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateTweet]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateTweet);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
