import { Post, Platform, PostResult, PlatformPostResult } from '../types';
import * as facebookAPI from './platformAPIs/facebookAPI';
import * as instagramAPI from './platformAPIs/instagramAPI';
import * as tiktokAPI from './platformAPIs/tiktokAPI';
import * as xAPI from './platformAPIs/xAPI';
import * as threadsAPI from './platformAPIs/threadsAPI';
import * as youtubeAPI from './platformAPIs/youtubeAPI';

const platformAPIMap = {
  [Platform.Facebook]: facebookAPI,
  [Platform.Instagram]: instagramAPI,
  [Platform.TikTok]: tiktokAPI,
  [Platform.X]: xAPI,
  [Platform.Threads]: threadsAPI,
  [Platform.YouTube]: youtubeAPI,
};

export const postToPlatforms = async (post: Post): Promise<PostResult> => {
  const results: PlatformPostResult[] = [];

  for (const platform of post.platforms) {
    try {
      const api = platformAPIMap[platform];
      if (!api) {
        throw new Error(`API client for ${platform} not found.`);
      }
      const result = await api.post(post.content, post.media);
      results.push({
        platform,
        success: true,
        message: result.message,
        postId: result.postId,
      });
    } catch (error: any) {
      results.push({
        platform,
        success: false,
        message: error.message || 'An unknown error occurred.',
      });
    }
  }

  return {
    success: results.filter(r => r.success),
    error: results.filter(r => !r.success),
  };
};
