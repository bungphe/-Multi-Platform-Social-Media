export enum Platform {
  Facebook = 'Facebook',
  Instagram = 'Instagram',
  TikTok = 'TikTok',
  X = 'X',
  Threads = 'Threads',
  YouTube = 'YouTube',
}

export enum PostStatus {
  Draft = 'Draft',
  Scheduled = 'Scheduled',
  Posted = 'Posted',
  Error = 'Error',
}

export type MediaFile = {
  name: string;
  type: string;
  url: string;
  size: number;
};

export type Post = {
  id: string;
  platforms: Platform[];
  content: string;
  media: MediaFile[];
  status: PostStatus;
  scheduledAt: Date | string;
  postedAt?: Date;
  platformSpecificContent?: Partial<Record<Platform, { content: string; title?: string }>>;
};

export type PlatformPostResult = {
  platform: Platform;
  success: boolean;
  message: string;
  postId?: string;
};

export type PostResult = {
  success: PlatformPostResult[];
  error: PlatformPostResult[];
};
