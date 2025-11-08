import { MediaFile } from '../../types';

// This is a mock API client. In a real application, this would use the TikTok API.
export const post = (content: string, media: MediaFile[]): Promise<{ postId: string; message: string }> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      console.log('--- MOCK TikTok API ---');
      const hasVideo = media.some(file => file.type.startsWith('video/'));
      if (!hasVideo) {
        console.error('TikTok requires a video file.');
        console.log('-------------------------');
        return reject(new Error('TikTok posts must be videos.'));
      }
      console.log('Content:', content);
      console.log('Media files:', media.map(m => m.name));
      const postId = `tt_${Date.now()}`;
      console.log('Generated Post ID:', postId);
      console.log('-------------------------');
      resolve({ postId, message: `Video uploaded successfully with ID ${postId}` });
    }, 2000); // Simulate network delay
  });
};
