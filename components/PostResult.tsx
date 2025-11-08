import React from 'react';
import { PostResult as PostResultType } from '../types';
import PlatformIcon from './ui/PlatformIcon';

interface PostResultProps {
  result: PostResultType;
}

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
);

const XIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.697a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const PostResult: React.FC<PostResultProps> = ({ result }) => {
    const hasSuccess = result.success.length > 0;
    const hasError = result.error.length > 0;

    return (
        <div className="bg-slate-800 rounded-lg p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white">Posting Results</h3>
            
            {hasSuccess && (
                <div>
                    <h4 className="font-semibold text-green-400 flex items-center gap-2 mb-2">
                        <CheckIcon />
                        Successfully Posted To:
                    </h4>
                    <ul className="space-y-2 pl-7">
                        {result.success.map(res => (
                            <li key={res.platform} className="flex items-center gap-3 text-slate-300">
                                <PlatformIcon platform={res.platform} className="w-5 h-5" />
                                <span className="font-medium">{res.platform}</span>
                                <span className="text-sm text-slate-400">- {res.message}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {hasError && (
                 <div>
                    <h4 className="font-semibold text-red-400 flex items-center gap-2 mb-2">
                        <XIcon />
                        Failed to Post To:
                    </h4>
                    <ul className="space-y-2 pl-7">
                        {result.error.map(res => (
                            <li key={res.platform} className="flex items-center gap-3 text-slate-300">
                                <PlatformIcon platform={res.platform} className="w-5 h-5" />
                                <span className="font-medium">{res.platform}</span>
                                <span className="text-sm text-slate-400">- {res.message}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default PostResult;
