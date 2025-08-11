import { Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectContentFiles } from '@analogjs/content';

import { PostAttributes } from 'src/shared/types/post-attributes';

@Component({
  selector: 'app-blog',
  imports: [RouterLink],
  template: `
    <!-- Header Section -->
    <div class="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
      <div class="container mx-auto px-4 text-center">
        <h1 class="text-4xl md:text-5xl font-bold mb-4">Blog Archive</h1>
        <p class="text-xl opacity-90">
          Discover insights, tutorials, and stories
        </p>
      </div>
    </div>

    <!-- Blog Posts Grid -->
    <div class="container mx-auto px-4 py-12">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        @for (post of publishedPosts(); track post.attributes.slug) {
        <article
          class="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden group"
        >
          <a [routerLink]="['/blog/', post.attributes.slug]" class="block">
            <!-- Cover Image -->
            @if (post.attributes.coverImage) {
            <div
              class="h-48 bg-gradient-to-br from-gray-200 to-gray-300 overflow-hidden"
            >
              <img
                [src]="post.attributes.coverImage"
                [alt]="post.attributes.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            } @else {
            <div
              class="h-48 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center"
            >
              <svg
                class="w-16 h-16 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                ></path>
              </svg>
            </div>
            }

            <!-- Content -->
            <div class="p-6">
              <!-- Date Badge -->
              @if (post.attributes.publishDate) {
              <div class="mb-3">
                <span
                  class="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full"
                >
                  {{ formatDate(post.attributes.publishDate) }}
                </span>
              </div>
              }

              <!-- Title -->
              <h2
                class="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-200 line-clamp-2"
              >
                {{ post.attributes.title }}
              </h2>

              <!-- Description -->
              <p
                class="text-gray-600 text-sm leading-relaxed line-clamp-3 mb-4"
              >
                {{ post.attributes.description }}
              </p>

              <!-- Tags -->
              @if (post.attributes.tags && post.attributes.tags.length > 0) {
              <div class="flex flex-wrap gap-2 mb-4">
                @for (tag of post.attributes.tags.slice(0, 3); track tag) {
                <span
                  class="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-md"
                >
                  {{ tag }}
                </span>
                }
              </div>
              }

              <!-- Read More Button -->
              <div
                class="flex items-center text-blue-600 font-medium text-sm group-hover:text-blue-700"
              >
                <span>Read More</span>
                <svg
                  class="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform duration-200"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                  ></path>
                </svg>
              </div>
            </div>
          </a>
        </article>
        }
      </div>

      <!-- Empty State -->
      @if (publishedPosts.length === 0) {
      <div class="text-center py-16">
        <svg
          class="mx-auto h-24 w-24 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
          ></path>
        </svg>
        <h3 class="mt-4 text-lg font-medium text-gray-900">
          No blog posts yet
        </h3>
        <p class="mt-2 text-gray-500">Check back later for new content!</p>
      </div>
      }
    </div>
  `,
  styles: `
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .line-clamp-3 {
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `,
})
export default class BlogComponent {
  readonly posts = injectContentFiles<PostAttributes>();
  now = new Date(); // Dinamik olarak şu anki zaman
  // Published posts'ları filtreleyin
  readonly publishedPosts = computed(() => {
    const now = new Date(); // Dinamik olarak şu anki zaman

    return this.posts
      .filter((post) => {
        if (!post.attributes.publishDate) return false;

        const postDate = new Date(post.attributes.publishDate);

        // Publish date şimdi veya öncesiyse göster
        return postDate <= now;
      })
      .sort(
        (a, b) =>
          new Date(b.attributes.publishDate!).getTime() -
          new Date(a.attributes.publishDate!).getTime()
      );
  });

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  }
}
