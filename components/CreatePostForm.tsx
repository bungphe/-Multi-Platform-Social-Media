import React, { useState, useCallback } from 'react';
// FIX: Import PostStatus enum to use its members.
import { Platform, MediaFile, Post, PostStatus, PostResult as PostResultType } from '../types';
import PlatformIcon from './ui/PlatformIcon';
import Button from './ui/Button';
import Spinner from './ui/Spinner';
import PostResult from './PostResult';
import { generatePostContent, generateHashtags } from '../services/geminiService';
import { postToPlatforms } from '../services/postScheduler';


const allPlatforms = Object.values(Platform);

const MagicWandIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path d="M17.293 2.293a1 1 0 00-1.414 0l-1.06 1.06a1 1 0 000 1.414l5.656 5.657a1 1 0 001.414 0l1.06-1.06a1 1 0 000-1.414L17.293 2.293zM5.586 11.414a1 1 0 00-1.414 0L2.758 12.828a1 1 0 000 1.414l5.657 5.657a1 1 0 001.414 0l1.414-1.414a1 1 0 000-1.414L5.586 11.414zM12.707 3.707a1 1 0 00-1.414 0L5.636 9.364a1 1 0 000 1.414l4.243 4.243a1 1 0 001.414 0l5.657-5.657a1 1 0 000-1.414L12.707 3.707z" />
    </svg>
);

const CheckCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const CreatePostForm: React.FC = () => {
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>([]);
  const [content, setContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [scheduleDate, setScheduleDate] = useState('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [postResult, setPostResult] = useState<PostResultType | null>(null);

  const [connectedPlatforms, setConnectedPlatforms] = useState<Platform[]>([]);
  const [isConnecting, setIsConnecting] = useState<Partial<Record<Platform, boolean>>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const handleConnect = (platform: Platform) => {
    setIsConnecting(prev => ({ ...prev, [platform]: true }));
    // Simulate OAuth flow
    setTimeout(() => {
      setConnectedPlatforms(prev => [...prev, platform]);
      setIsConnecting(prev => ({ ...prev, [platform]: false }));
    }, 1500);
  };

  const togglePlatform = (platform: Platform) => {
    if (!connectedPlatforms.includes(platform)) return; // Can only select connected platforms
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      // FIX: Explicitly type 'file' as File to resolve property access errors on an 'unknown' type.
      const files = Array.from(e.target.files).map((file: File) => ({
        name: file.name,
        type: file.type,
        url: URL.createObjectURL(file),
        size: file.size,
      }));
      setMediaFiles(prev => [...prev, ...files]);
    }
  };

  const removeMedia = (url: string) => {
    setMediaFiles(prev => prev.filter(file => file.url !== url));
  };
  
  const handleGenerateContent = useCallback(async () => {
    if (!aiPrompt) return;
    setIsAiGenerating(true);
    const generatedContent = await generatePostContent(aiPrompt);
    setContent(prevContent => prevContent ? `${prevContent}\n\n${generatedContent}` : generatedContent);
    setIsAiGenerating(false);
  }, [aiPrompt]);

  const handleGenerateHashtags = useCallback(async () => {
    const topic = content.slice(0, 200) || aiPrompt;
    if (!topic) return;
    setIsAiGenerating(true);
    const generatedHashtags = await generateHashtags(topic);
    setContent(prevContent => `${prevContent}\n\n${generatedHashtags}`);
    setIsAiGenerating(false);
  }, [content, aiPrompt]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setPostResult(null);

    // Validation: Check if all selected platforms are connected.
    const unconnectedSelected = selectedPlatforms.filter(p => !connectedPlatforms.includes(p));
    if (unconnectedSelected.length > 0) {
      setFormError(`Please connect your ${unconnectedSelected.join(', ')} account(s) before posting.`);
      return;
    }
    
    setIsPosting(true);

    const post: Post = {
        id: new Date().toISOString(),
        platforms: selectedPlatforms,
        content,
        media: mediaFiles,
        // FIX: Use PostStatus enum members instead of string literals to satisfy the PostStatus type.
        status: scheduleDate ? PostStatus.Scheduled : PostStatus.Posted,
        scheduledAt: scheduleDate || new Date(),
    };

    console.log("Submitting post:", post);
    const result = await postToPlatforms(post);
    setPostResult(result);
    setIsPosting(false);
  };

  return (
    <div className="space-y-6">
       <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">1. Connect Accounts</h3>
          <p className="text-sm text-slate-400 mb-4">Simulate authorizing the app to post on your behalf.</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {allPlatforms.map(platform => {
              const isConnected = connectedPlatforms.includes(platform);
              const connecting = isConnecting[platform];
              return (
                <div key={platform} className="bg-slate-700 rounded-lg p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <PlatformIcon platform={platform} className="w-6 h-6" />
                    <span className="font-semibold">{platform}</span>
                  </div>
                  {isConnected ? (
                    <div className="flex items-center gap-1 text-sm text-green-400">
                      <CheckCircleIcon />
                      <span>Connected</span>
                    </div>
                  ) : (
                    <Button 
                      // FIX: Removed non-existent 'size' prop from Button component.
                      variant="secondary"
                      onClick={() => handleConnect(platform)}
                      isLoading={connecting}
                      disabled={connecting}
                      className="text-xs px-2 py-1"
                    >
                      {connecting ? 'Connecting...' : 'Connect'}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">2. Select Platforms</h3>
          <div className="flex flex-wrap gap-4">
            {allPlatforms.map(platform => (
              <button
                key={platform}
                type="button"
                onClick={() => togglePlatform(platform)}
                disabled={!connectedPlatforms.includes(platform)}
                className={`p-3 rounded-full transition-all duration-200 relative ${selectedPlatforms.includes(platform) ? 'bg-sky-500 scale-110' : 'bg-slate-700'} ${connectedPlatforms.includes(platform) ? 'hover:bg-slate-600 cursor-pointer' : 'opacity-50 cursor-not-allowed'}`}
                title={!connectedPlatforms.includes(platform) ? `Connect your ${platform} account first` : `Select ${platform}`}
              >
                <PlatformIcon platform={platform} className="w-7 h-7 text-white" />
                {!connectedPlatforms.includes(platform) && (
                  <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-red-500 ring-2 ring-slate-800" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">3. Create Your Content</h3>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="What's on your mind? Use the AI tools below to help you write..."
            className="w-full h-40 bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
            required
          />
          <div className="mt-4 p-4 bg-slate-900/50 rounded-lg border border-slate-700">
              <h4 className="font-semibold text-sky-400 mb-3 flex items-center"><MagicWandIcon /> AI Generation Tools</h4>
              <div className="flex flex-col md:flex-row gap-4">
                  <input
                      type="text"
                      value={aiPrompt}
                      onChange={e => setAiPrompt(e.target.value)}
                      placeholder="Enter a topic or idea for the AI..."
                      className="flex-grow bg-slate-700 border border-slate-600 rounded-md p-2 text-slate-300 focus:ring-1 focus:ring-sky-500"
                  />
                  <div className="flex gap-2">
                      <Button type="button" variant="secondary" onClick={handleGenerateContent} isLoading={isAiGenerating} disabled={!aiPrompt}>
                          Generate Post
                      </Button>
                      <Button type="button" variant="ghost" onClick={handleGenerateHashtags} isLoading={isAiGenerating} disabled={!content && !aiPrompt}>
                          Generate #
                      </Button>
                  </div>
              </div>
              {isAiGenerating && <Spinner className="w-5 h-5 mt-2" />}
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">4. Add Media (Optional)</h3>
          <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center">
              <label htmlFor="file-upload" className="cursor-pointer text-sky-400 hover:text-sky-300 font-medium">
                  <span>Upload a file</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple onChange={handleMediaUpload} />
              </label>
              <p className="text-xs text-slate-500 mt-1">PNG, JPG, GIF, MP4 up to 10MB</p>
          </div>
          {mediaFiles.length > 0 && (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {mediaFiles.map(file => (
                <div key={file.url} className="relative group">
                  {file.type.startsWith('image/') ? (
                    <img src={file.url} alt={file.name} className="rounded-md object-cover h-24 w-full" />
                  ) : (
                    <div className="bg-slate-700 rounded-md h-24 w-full flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.55a2 2 0 01.99 1.67V15a2 2 0 01-2 2h-11a2 2 0 01-2-2V8a2 2 0 012-2h3.5l2-2h3l2 2H15z" />
                      </svg>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeMedia(file.url)}
                    className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-800 rounded-lg p-6">
          <div>
              <h3 className="text-lg font-semibold text-white">5. Schedule or Post</h3>
              <p className="text-slate-400 text-sm mb-4">Choose a date and time or post immediately.</p>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <input
                  type="datetime-local"
                  value={scheduleDate}
                  onChange={e => setScheduleDate(e.target.value)}
                  className="bg-slate-700 border border-slate-600 rounded-md p-2 text-slate-300 focus:ring-1 focus:ring-sky-500 w-full md:w-auto"
              />
              <div className="flex-grow text-right">
                {formError && <p className="text-red-400 text-sm mb-2">{formError}</p>}
                <Button type="submit" variant="primary" isLoading={isPosting} disabled={selectedPlatforms.length === 0 || !content || isPosting}>
                    {isPosting ? 'Posting...' : (scheduleDate ? 'Schedule Post' : 'Post Now')}
                </Button>
              </div>
          </div>
        </div>
      </form>

      {postResult && (
        <PostResult result={postResult} />
      )}
    </div>
  );
};

export default CreatePostForm;