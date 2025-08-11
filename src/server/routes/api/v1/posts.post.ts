import { defineEventHandler, readBody } from 'h3';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const {
      title,
      slug,
      description,
      coverImage,
      publishDate,
      author,
      tags,
      content,
    } = body;

    // Frontmatter oluştur
    const frontmatter = `---
title: ${title}
slug: ${slug}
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

    // Dosya yolu
    const contentDir = join(process.cwd(), 'src/content');
    await mkdir(contentDir, { recursive: true });

    const filePath = join(contentDir, `${slug}.md`);
    await writeFile(filePath, frontmatter);

    return {
      success: true,
      message: 'Post created successfully',
      filename: `${slug}.md`,
    };
  } catch (error) {
    return {
      success: false,
      error: 'Post could not be created',
      details: error,
    };
  }
});
