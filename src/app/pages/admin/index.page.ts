import {
  Component,
  inject,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { PostAttributes } from 'src/shared/types/post-attributes';
import { firstValueFrom } from 'rxjs';

interface BlogPost extends PostAttributes {
  content: string;
  filename: string;
}

interface ApiResponse {
  success: boolean;
  posts?: BlogPost[];
  error?: string;
  message?: string;
}

@Component({
  selector: 'blog-admin',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin.html', // Aynı klasördeki HTML dosyası
  styleUrl: './admin.css', // Aynı klasördeki CSS dosyası
})
export default class Admin implements OnInit {
  private cdr = inject(ChangeDetectorRef); // ChangeDetectorRef inject edin
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);

  showCreateForm = false;
  editingPost: BlogPost | null = null;
  savedPosts: BlogPost[] = [];
  isLoading = false;
  message = '';
  messageType: 'success' | 'error' | '' = '';
  // Loading state'ini track etmek için
  private loadingOperations = new Set<string>();
  postForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    coverImage: ['', Validators.pattern(/^https?:\/\/.+/)],
    publishDate: [new Date().toISOString().split('T')[0], Validators.required],
    author: [''],
    tags: [''],
    content: ['', [Validators.required, Validators.minLength(50)]],
  });

  async ngOnInit() {
    console.log('Component initializing...');
    await this.loadPosts();
    this.setupSlugGeneration(); // async kaldırıldı
    console.log('Component initialized. Loading state:', this.isLoading);
  }

  trackBySlug(index: number, post: BlogPost): string {
    return post.slug || index.toString();
  }
  private setLoading(operation: string, loading: boolean) {
    if (loading) {
      this.loadingOperations.add(operation);
    } else {
      this.loadingOperations.delete(operation);
    }

    const wasLoading = this.isLoading;
    this.isLoading = this.loadingOperations.size > 0;

    if (wasLoading !== this.isLoading) {
      console.log(`Loading state changed: ${this.isLoading} (${operation})`);
    }
    this.cdr.detectChanges(); // Manuel change detection
  }

  private setupSlugGeneration() {
    // async kaldırıldı
    this.postForm.get('title')?.valueChanges.subscribe((title) => {
      if (title && !this.editingPost) {
        const slug = this.generateSlug(title);
        this.postForm.get('slug')?.setValue(slug);
      }
    });
  }

  generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  async loadPosts() {
    this.setLoading('loadPosts', true);
    try {
      console.log('Starting to load posts...');
      const response = await firstValueFrom(
        this.http.get<ApiResponse>('/api/v1/posts')
      );

      if (response?.success && response.posts) {
        this.savedPosts = response.posts;
        console.log(`Loaded ${response.posts.length} posts`);
        this.showMessage('Posts loaded successfully', 'success');
      } else {
        this.showMessage('Failed to load posts', 'error');
      }
    } catch (error) {
      console.error('Error loading posts:', error);
      this.showMessage('Error loading posts', 'error');
    } finally {
      this.setLoading('loadPosts', false);
      console.log('loadPosts completed. Loading state:', this.isLoading);
    }
  }

  async savePost() {
    if (this.postForm.valid) {
      this.setLoading('savePost', true);
      const formData = this.postForm.value;
      const postData = {
        ...formData,
        tags: formData.tags
          ? formData.tags.split(',').map((tag: string) => tag.trim())
          : [],
      };

      try {
        let response: ApiResponse;

        if (this.editingPost) {
          response = await firstValueFrom(
            this.http.put<ApiResponse>(
              `/api/v1/posts/${this.editingPost.slug}`,
              {
                ...postData,
                newSlug: postData.slug,
              }
            )
          );
        } else {
          response = await firstValueFrom(
            this.http.post<ApiResponse>('/api/v1/posts', postData)
          );
        }

        if (response?.success) {
          await this.loadPosts(); // Bu da loading state'ini set edecek
          this.resetForm();
          this.showCreateForm = false;
          this.editingPost = null;
          this.showMessage('Post saved successfully', 'success');
        } else {
          this.showMessage('Failed to save post', 'error');
        }
      } catch (error) {
        console.error('Error saving post:', error);
        this.showMessage('Error saving post. Please try again.', 'error');
      } finally {
        this.setLoading('savePost', false);
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  editPost(post: BlogPost) {
    this.editingPost = post;
    this.showCreateForm = true;

    this.postForm.patchValue({
      ...post,
      tags: Array.isArray(post.tags) ? post.tags.join(', ') : post.tags || '',
    });
  }

  async deletePost(slug: string) {
    if (confirm('Are you sure you want to delete this post?')) {
      this.setLoading('deletePost', true);
      try {
        const response = await firstValueFrom(
          this.http.delete<ApiResponse>(`/api/v1/posts/${slug}`)
        );

        if (response?.success) {
          await this.loadPosts(); // Bu da loading state'ini set edecek
          this.showMessage('Post deleted successfully', 'success');
        } else {
          this.showMessage('Failed to delete post', 'error');
        }
      } catch (error) {
        console.error('Error deleting post:', error);
        this.showMessage('Error deleting post. Please try again.', 'error');
      } finally {
        this.setLoading('deletePost', false);
      }
    }
  }

  downloadMarkdown(post: BlogPost) {
    const frontmatter = `---
title: ${post.title}
slug: ${post.slug}
description: ${post.description}
${post.coverImage ? `coverImage: ${post.coverImage}` : ''}
publishDate: ${post.publishDate}
${post.author ? `author: ${post.author}` : ''}
${
  post.tags && post.tags.length > 0
    ? `tags: [${post.tags.map((tag: string) => `"${tag}"`).join(', ')}]`
    : ''
}
---

${post.content}`;

    this.downloadFile(`${post.slug}.md`, frontmatter);
  }

  downloadFile(filename: string, content: string) {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  resetForm() {
    this.postForm.reset({
      publishDate: new Date().toISOString().split('T')[0],
    });
    this.editingPost = null;
  }

  toggleCreateForm() {
    this.showCreateForm = !this.showCreateForm;
    if (!this.showCreateForm) {
      this.resetForm();
    }
  }

  private markFormGroupTouched() {
    Object.keys(this.postForm.controls).forEach((key) => {
      const control = this.postForm.get(key);
      control?.markAsTouched();
    });
  }

  private showMessage(message: string, type: 'success' | 'error') {
    this.message = message;
    this.messageType = type;

    // Timeout'u daha uzun yapın ve clear edin
    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 3000); // 3 saniye
  }

  getFieldError(fieldName: string): string {
    const field = this.postForm.get(fieldName);
    if (field?.errors && field?.touched) {
      if (field.errors['required']) return `${fieldName} is required`;
      if (field.errors['minlength']) return `${fieldName} is too short`;
      if (field.errors['pattern']) return `${fieldName} format is invalid`;
    }
    return '';
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  }
}
