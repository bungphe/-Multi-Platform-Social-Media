import { MediaFile } from '../../types';

// This is a mock API client. In a real application, this would use the YouTube Data API.
export const post = (content: string, media: MediaFile[]): Promise<{ postId: string; message: string }> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      console.log('--- MOCK YouTube API ---');
      const hasVideo = media.some(file => file.type.startsWith('video/'));
      if (hasVideo) {
         console.log('Uploading as YouTube Short...');
         console.log('Title/Content:', content.split('\n')[0]); // Use first line as title
         console.log('Media files:', media.map(m => m.name));
         const videoId = `yt_v_${Date.now()}`;
         console.log('Generated Video ID:', videoId);
         console.log('-------------------------');
         resolve({ postId: videoId, message: `Short successfully uploaded with ID ${videoId}` });
      } else {
        console.log('Creating Community Post...');
        console.log('Content:', content);
        console.log('Media files:', media.map(m => m.name));
        const postId = `yt_p_${Date.now()}`;
        console.log('Generated Post ID:', postId);
        console.log('-------------------------');
        resolve({ postId, message: `Community post created successfully with ID ${postId}` });
      }
    }, 2500); // Simulate network delay for video upload
  });
};
