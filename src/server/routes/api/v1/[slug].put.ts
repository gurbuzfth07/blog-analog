import { defineEventHandler, readBody, getRouterParam } from 'h3';
import { writeFile, unlink } from 'fs/promises';
import { join } from 'path';

export default defineEventHandler(async (event) => {
  try {
    const slug = getRouterParam(event, 'slug');
    const body = await readBody(event);
    const {
      title,
      newSlug,
      description,
      coverImage,
      publishDate,
      author,
      tags,
      content,
    } = body;

    const contentDir = join(process.cwd(), 'src/content');

    // Eski dosyayı sil (slug değiştiyse)
    if (newSlug && newSlug !== slug) {
      const oldFilePath = join(contentDir, `${slug}.md`);
      await unlink(oldFilePath);
    }

    // Yeni frontmatter oluştur
    const frontmatter = `---
title: ${title}
slug: ${newSlug || slug}
description: ${description}
${coverImage ? `coverImage: ${coverImage}` : ''}
publishDate: ${publishDate}
${author ? `author: ${author}` : ''}
${
  tags && tags.length > 0
    ? `tags: [${tags.map((tag: string) => `"${tag}"`).join(', ')}]`
    : ''
}
---

${content}`;

    const filePath = join(contentDir, `${newSlug || slug}.md`);
    await writeFile(filePath, frontmatter);

    return {
      success: true,
      message: 'Post updated successfully',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Post could not be updated',
    };
  }
});
