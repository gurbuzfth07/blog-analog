import { Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { injectContent, MarkdownComponent } from '@analogjs/content';
import { PostAttributes } from 'src/shared/types/post-attributes';

@Component({
  selector: 'app-blog-post',
  imports: [AsyncPipe, MarkdownComponent],
  template: `
    @if (post$ | async; as post) {
    <article>
      <img class="post__image" [src]="post.attributes.coverImage" />
      <analog-markdown [content]="post.content" />
    </article>
    } @else {
    <div class="not-found">
      <h2>Post Not Found</h2>
    </div>
    }
  `,
  styles: `
    .post__image {
      max-height: 40vh;
    }
    
    .not-found {
      text-align: center;
      padding: 4rem 2rem;
      color: #6b7280;
    }
  `,
})
export default class BlogPostComponent {
  readonly post$ = injectContent<PostAttributes>('slug');
}
