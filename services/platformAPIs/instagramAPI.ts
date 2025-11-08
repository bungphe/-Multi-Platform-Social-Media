import { MediaFile } from '../../types';

// This is a mock API client. In a real application, this would use the Instagram Graph API.
export const post = (content: string, media: MediaFile[]): Promise<{ postId: string; message: string }> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      console.log('--- MOCK Instagram API ---');
      if (media.length === 0) {
        console.error('Instagram requires at least one media file.');
        console.log('-------------------------');
        return reject(new Error('Instagram posts must include at least one photo or video.'));
      }
      console.log('Content:', content);
      console.log('Media files:', media.map(m => m.name));
      const postId = `ig_${Date.now()}`;
      console.log('Generated Post ID:', postId);
      console.log('-------------------------');
      resolve({ postId, message: `Reel successfully posted with ID ${postId}` });
    }, 1500); // Simulate network delay
  });
};
