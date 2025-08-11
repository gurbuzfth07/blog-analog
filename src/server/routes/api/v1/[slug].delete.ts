import { defineEventHandler, getRouterParam } from 'h3';
import { unlink } from 'fs/promises';
import { join } from 'path';

export default defineEventHandler(async (event) => {
  try {
    const slug = getRouterParam(event, 'slug');
    const contentDir = join(process.cwd(), 'src/content');
    const filePath = join(contentDir, `${slug}.md`);

    await unlink(filePath);

    return {
      success: true,
      message: 'Post deleted successfully',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Post could not be deleted',
    };
  }
});
