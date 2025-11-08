import { MediaFile } from '../../types';

// This is a mock API client. In a real application, this would use the X API.
export const post = (content: string, media: MediaFile[]): Promise<{ postId: string; message: string }> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      console.log('--- MOCK X API ---');
      if (content.length > 280) {
        console.error('X post content exceeds 280 characters.');
        console.log('-------------------------');
        return reject(new Error('Post exceeds 280 character limit.'));
      }
      console.log('Content:', content);
      console.log('Media files:', media.map(m => m.name));
      const postId = `x_${Date.now()}`;
      console.log('Generated Post ID:', postId);
      console.log('-------------------------');
      resolve({ postId, message: `Post sent successfully with ID ${postId}` });
    }, 800); // Simulate network delay
  });
};
