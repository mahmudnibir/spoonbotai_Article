

import React, { useState, useEffect, useCallback } from 'react';
import type { BlogPost, User, Comment } from '../types';
import type { Page } from '../App';
import { updatePageMetadata } from '../utils/seoUtils';
import { firestoreService } from '../services/firestoreService';
import { HeartIcon } from './icons/HeartIcon';
import { MessageSquareIcon } from './icons/MessageSquareIcon';
import { ArrowLeftIcon } from './icons/ArrowLeftIcon';
import Spinner from './Spinner';


interface BlogProps {
  onNavigateBack: () => void;
  currentUser: User | null;
  onNavigate: (page: Page) => void;
}

interface LikeData {
  count: number;
  userLiked: boolean;
}

interface InteractionCounts {
  likes: number;
  comments: number;
}

// Helper function to strip HTML for JSON-LD
const stripHtml = (html: string): string => {
  const tmp = document.createElement("DIV");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
};


const Blog: React.FC<BlogProps> = ({ onNavigateBack, currentUser, onNavigate }) => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [interactionCounts, setInteractionCounts] = useState<Record<string, InteractionCounts>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  
  // States for the detail view
  const [likes, setLikes] = useState<LikeData>({ count: 0, userLiked: false });
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isDetailLoading, setIsDetailLoading] = useState(true);


  const fetchPostsAndCounts = useCallback(async () => {
    setIsLoading(true);
    try {
        const fetchedPosts = await firestoreService.getBlogPosts();
        setPosts(fetchedPosts);

        const counts: Record<string, InteractionCounts> = {};
        for (const post of fetchedPosts) {
            const postCounts = await firestoreService.getInteractionCounts(post.id);
            counts[post.id] = postCounts;
        }
        setInteractionCounts(counts);

    } catch (e) {
        console.error("Failed to load posts:", e);
    } finally {
        setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPostsAndCounts();
  }, [fetchPostsAndCounts]);

  useEffect(() => {
    const fetchPostDetails = async () => {
        if (!selectedPost) return;

        setIsDetailLoading(true);
        try {
            const likesData = await firestoreService.getLikes(selectedPost.id, currentUser?.uid);
            setLikes(likesData);

            const commentsData = await firestoreService.getComments(selectedPost.id);
            setComments(commentsData);

        } catch (e) {
            console.error("Failed to fetch post details:", e);
        } finally {
            setIsDetailLoading(false);
        }
    };
    
    if (selectedPost) {
        fetchPostDetails();

        // SEO & Structured Data for the specific post
        const postJsonLd = {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: selectedPost.title,
            image: selectedPost.imageUrl,
            author: {
                '@type': 'Person',
                name: selectedPost.author,
            },
            publisher: {
                '@type': 'Organization',
                name: 'Spoonbot AI Blog',
                logo: {
                    '@type': 'ImageObject',
                    url: 'https://spoonbot.netlify.app/favicon.svg',
                },
            },
            datePublished: new Date(selectedPost.date).toISOString(),
            articleBody: stripHtml(selectedPost.content)
        };

        updatePageMetadata({
            title: `${selectedPost.title} | Spoonbot AI Blog`,
            description: selectedPost.summary,
            imageUrl: selectedPost.imageUrl,
            jsonLd: postJsonLd,
        });

        window.scrollTo(0, 0);
    } else {
        // SEO for the main blog list page
        updatePageMetadata({
            title: 'The Spoonbot AI Blog',
            description: 'Explore articles on AI in cooking, zero-waste kitchen tips, flavor science, and more from Spoonbot AI.',
        });
    }
  }, [selectedPost, currentUser]);

  const handleLike = async () => {
    if (!selectedPost || !currentUser) {
        alert("Please log in to like posts.");
        return;
    }
    const newLikedState = !likes.userLiked;
    const newLikeCount = newLikedState ? likes.count + 1 : likes.count - 1;

    // Optimistically update UI
    setLikes({ count: newLikeCount, userLiked: newLikedState });

    try {
        await firestoreService.toggleLike(selectedPost.id, currentUser.uid);
        // Also update the main list's counts
        setInteractionCounts(prev => ({
          ...prev,
          [selectedPost.id]: {
            ...prev[selectedPost.id],
            likes: newLikeCount
          }
        }))
    } catch (e) {
        console.error("Failed to update like:", e);
        // Revert UI on failure
        setLikes({ count: likes.count, userLiked: likes.userLiked });
        alert("Could not save your like. Please try again.");
    }
  };
  
  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost || !currentUser || !newComment.trim()) return;

    const commentData: Omit<Comment, 'id' | 'date'> = {
      userId: currentUser.uid,
      userEmail: currentUser.email,
      comment: newComment.trim(),
    };
    
    try {
      const savedComment = await firestoreService.addComment(selectedPost.id, commentData);
      setComments(prev => [...prev, savedComment]);
      setNewComment('');
      // Update comment count on main page
      setInteractionCounts(prev => ({
        ...prev,
        [selectedPost.id]: {
          ...prev[selectedPost.id],
          comments: (prev[selectedPost.id]?.comments || 0) + 1
        }
      }))
    } catch (e) {
      console.error("Failed to submit comment:", e);
      alert("Could not post your comment. Please try again.");
    }
  };
  
  const renderBlogList = () => (
    <>
      <div className="flex justify-between items-center mb-8 border-b border-stone-200 pb-4">
        <h2 className="text-4xl font-bold text-emerald-800 font-serif">The Spoonbot AI Blog</h2>
        <button
          onClick={onNavigateBack}
          className="text-sm text-emerald-600 font-semibold hover:text-emerald-800 transition-colors"
        >
          &larr; Back to Generator
        </button>
      </div>
      {isLoading ? (
        <div className="text-center py-20">
            <Spinner />
            <p className="mt-4 font-serif text-stone-600">Loading articles...</p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {posts.map((post) => {
          const { likes = 0, comments = 0 } = interactionCounts[post.id] || {};
          return (
            <div 
              key={post.id} 
              className="bg-white rounded-2xl shadow-lg overflow-hidden group border border-stone-200 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] cursor-pointer flex flex-col"
              onClick={() => setSelectedPost(post)}
            >
              <img src={post.imageUrl} alt={post.title} className="w-full h-48 object-cover" />
              <div className="p-6 flex flex-col flex-grow">
                <h3 className="text-xl font-bold text-stone-800 font-serif mb-2">{post.title}</h3>
                <p className="text-sm text-stone-600 mb-4 flex-grow">{post.summary}</p>
                <div className="flex justify-between items-center text-xs text-stone-500 pt-4 border-t border-stone-100">
                  <span>By {post.author} &bull; {post.date}</span>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1"><HeartIcon className="h-4 w-4 text-red-400" /> {likes}</span>
                    <span className="flex items-center gap-1"><MessageSquareIcon className="h-4 w-4 text-sky-500" /> {comments}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}
    </>
  );
  
  const renderPostDetail = () => {
    if (!selectedPost) return null;
    return (
      <div className="max-w-3xl mx-auto">
         <button
          onClick={() => setSelectedPost(null)}
          className="mb-6 bg-emerald-600 text-white font-bold py-2 px-6 rounded-full shadow-md hover:bg-emerald-700 transition-all duration-300 flex items-center gap-2"
        >
          <ArrowLeftIcon className="h-5 w-5" />
          Back to Blog
        </button>
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-stone-200">
          <img src={selectedPost.imageUrl} alt={selectedPost.title} className="w-full h-64 object-cover" />
          <div className="p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-bold text-emerald-800 font-serif mb-3">{selectedPost.title}</h1>
            <p className="text-sm text-stone-500 mb-6">By {selectedPost.author} on {selectedPost.date}</p>
            <div
              className="prose max-w-none text-stone-700 blog-content-view"
              dangerouslySetInnerHTML={{ __html: selectedPost.content }}
            />

            {isDetailLoading ? (
                <div className="py-10 text-center"><Spinner /></div>
            ) : (
             <>
                {/* Like Button */}
                <div className="mt-8 pt-6 border-t border-stone-200 flex items-center gap-4">
                <button
                    onClick={handleLike}
                    disabled={!currentUser}
                    className={`flex items-center gap-2 font-semibold py-2 px-4 rounded-full text-sm shadow-sm transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
                    likes.userLiked 
                    ? 'bg-red-500 text-white' 
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                >
                    <HeartIcon className={`h-5 w-5 ${likes.userLiked ? 'fill-white' : 'fill-none'}`} />
                    <span>{likes.userLiked ? 'Liked' : 'Like'} ({likes.count})</span>
                </button>
                </div>
                
                {/* Comments Section */}
                <div className="mt-8 pt-6 border-t border-stone-200">
                <h3 className="text-2xl font-bold text-stone-800 font-serif mb-4">Comments ({comments.length})</h3>
                <div className="space-y-4 mb-6">
                    {comments.length > 0 ? comments.map((c) => (
                    <div key={c.id} className="bg-stone-50 p-4 rounded-lg border border-stone-200">
                        <p className="font-semibold text-stone-800">{c.userEmail.split('@')[0]}</p>
                        <p className="text-xs text-stone-500 mb-2">{c.date}</p>
                        <p className="text-stone-700">{c.comment}</p>
                    </div>
                    )) : (
                    <p className="text-stone-500 italic">Be the first to comment!</p>
                    )}
                </div>
                
                <div className="mt-6">
                    {currentUser ? (
                    <form onSubmit={handleCommentSubmit} className="space-y-3">
                        <h4 className="font-semibold text-stone-700">Leave a comment as {currentUser.email.split('@')[0]}</h4>
                        <textarea
                        placeholder="Your Comment"
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        className="w-full p-2 bg-white border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 transition-all"
                        rows={3}
                        required
                        />
                        <button type="submit" className="bg-emerald-600 text-white font-semibold py-2 px-5 rounded-full text-sm shadow-sm hover:bg-emerald-700 transition-all">
                        Post Comment
                        </button>
                    </form>
                    ) : (
                    <div className="text-center p-4 bg-stone-50 rounded-lg border border-stone-200">
                        <p className="text-stone-700">
                        Please{' '}
                        <button onClick={() => onNavigate('login')} className="font-semibold text-emerald-600 hover:underline">log in</button>
                        {' '}or{' '}
                        <button onClick={() => onNavigate('register')} className="font-semibold text-emerald-600 hover:underline">create an account</button>
                        {' '}to leave a comment.
                        </p>
                    </div>
                    )}
                </div>

                </div>
             </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up">
      {selectedPost ? renderPostDetail() : renderBlogList()}
    </div>
  );
};

export default Blog;