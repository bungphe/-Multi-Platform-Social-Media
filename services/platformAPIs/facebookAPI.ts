import { MediaFile } from '../../types';

// This is a mock API client. In a real application, this would use the Facebook Graph API.
export const post = (content: string, media: MediaFile[]): Promise<{ postId: string; message: string }> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('--- MOCK Facebook API ---');
      console.log('Content:', content);
      console.log('Media files:', media.map(m => m.name));
      const postId = `fb_${Date.now()}`;
      console.log('Generated Post ID:', postId);
      console.log('-------------------------');
      resolve({ postId, message: `Post successfully created with ID ${postId}` });
    }, 1200); // Simulate network delay
  });
};
