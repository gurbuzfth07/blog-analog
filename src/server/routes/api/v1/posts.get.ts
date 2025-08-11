import { defineEventHandler } from 'h3';
import { readdir, readFile } from 'fs/promises';
import { join } from 'path';
import matter from 'gray-matter';
import { PostAttributes } from 'src/shared/types/post-attributes';
interface BlogPost extends PostAttributes {
  content: string;
  filename: string;
}

// MatterResult interface'ini kaldır ve double assertion kullan
export default defineEventHandler(async (event) => {
  try {
    const contentDir = join(process.cwd(), 'src/content');
    const files = await readdir(contentDir);
    const mdFiles = files.filter((file) => file.endsWith('.md'));

    const posts: BlogPost[] = await Promise.all(
      mdFiles.map(async (file): Promise<BlogPost> => {
        const filePath = join(contentDir, file);
        const fileContent = await readFile(filePath, 'utf-8');
        const { data, content } = matter(fileContent) as unknown as {
          data: PostAttributes;
          content: string;
        };

        return {
          title: data.title || '',
          slug: data.slug || '',
          description: data.description || '',
          coverImage: data.coverImage,
          publishDate: data.publishDate,
          author: data.author,
          tags: data.tags,
          content,
          filename: file,
        };
      })
    );
    console.log(posts);
    return {
      success: true,
      posts: posts
        .filter((post) =>  post.publishDate)
        .sort(
          (a, b) =>
            new Date(b.publishDate!).getTime() -
            new Date(a.publishDate!).getTime()
        ),
    };
  } catch (error) {
    console.log(error);
    return {
      success: false,
      error: 'Posts could not be loaded',
      details: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});
