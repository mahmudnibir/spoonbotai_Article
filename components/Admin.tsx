


import React, { useState, useEffect, useRef } from 'react';
import type { BlogPost } from '../types';
import { firestoreService } from '../services/firestoreService';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { EditIcon } from './icons/EditIcon';
import Spinner from './Spinner';

const ADMIN_PASSWORD = "spoonbotadmin";

// Form state will use string for content
interface PostFormData {
  id?: string;
  title: string;
  author: string;
  summary: string;
  imageUrl: string;
  content: string; // Will hold HTML content
  date?: string;
}

// --- Editor Icons ---
const BoldIcon = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z"></path></svg>;
const ItalicIcon = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z"></path></svg>;
const UnderlineIcon = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M12 17c3.31 0 6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3H6v8c0 3.31 2.69 6 6 6zm-7 2v2h14v-2H5z"></path></svg>;
const LinkIconAdmin = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"></path></svg>;
const ImageIconAdmin = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"></path></svg>;
const H2Icon = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-8 12H9V9h2v6zm6-6h-2v4h-2V9h-2V7h6v2z"></path></svg>;
const H3Icon = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-8 12H9V9h2v6zm6-6h-2v2h-2v2h2v2h-4V7h6v2z"></path></svg>;
const ListUlIcon = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z"></path></svg>;
const ListOlIcon = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 11.1V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z"></path></svg>;
const QuoteIcon = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z"></path></svg>;


// --- Robust HTML Tag Editor based on Textarea ---
const HtmlTagEditor: React.FC<{ value: string; onChange: (value: string) => void }> = ({ value, onChange }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const wrapSelection = (wrapperStart: string, wrapperEnd: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    const replacement = `${wrapperStart}${selectedText}${wrapperEnd}`;
    
    const newValue = textarea.value.substring(0, start) + replacement + textarea.value.substring(end);
    onChange(newValue);

    setTimeout(() => {
        if (textareaRef.current) {
            textareaRef.current.focus();
            const cursorAfterReplacement = start + wrapperStart.length + selectedText.length;
            textareaRef.current.setSelectionRange(cursorAfterReplacement, cursorAfterReplacement);
        }
    }, 0);
  };

  const insertText = (text: string, cursorPosOffset = 0) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    
    const newValue = textarea.value.substring(0, start) + text + textarea.value.substring(end);
    onChange(newValue);
    
    setTimeout(() => {
        if(textareaRef.current) {
            textareaRef.current.focus();
            const newCursorPos = start + text.length - cursorPosOffset;
            textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
        }
    }, 0);
  };

  const formatList = (type: 'ul' | 'ol') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);

    let replacement;
    if (selectedText.trim() === '') {
        // No selection, insert template
        replacement = `<${type}>\n  <li>List item</li>\n</${type}>`;
        insertText(replacement, `</${type}>`.length + 1);
    } else {
        const lines = selectedText.split('\n').filter(line => line.trim() !== '');
        const listItems = lines.map(line => `  <li>${line}</li>`).join('\n');
        replacement = `<${type}>\n${listItems}\n</${type}>`;
        const newValue = textarea.value.substring(0, start) + replacement + textarea.value.substring(end);
        onChange(newValue);
    }
  };
  
  const handleLink = () => {
    const url = prompt('Enter URL:', 'https://');
    if (!url) return;
    wrapSelection(`<a href="${url}" target="_blank" rel="noopener noreferrer">`, `</a>`);
  };

  const handleImage = () => {
    const url = prompt('Enter image URL:');
    if (url) {
      insertText(`\n<img src="${url}" alt="" />\n`);
    }
  };

  const ToolbarButton: React.FC<{ onClick: () => void; children: React.ReactNode, title: string }> = ({ onClick, children, title }) => (
    <button type="button" onClick={onClick} title={title} className="p-2 text-stone-700 hover:bg-stone-200 rounded-md transition-colors">
      {children}
    </button>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1 p-1.5 border border-b-0 border-stone-300 rounded-t-lg bg-stone-50">
        <ToolbarButton onClick={() => wrapSelection('<h2>', '</h2>')} title="Heading 2"><H2Icon /></ToolbarButton>
        <ToolbarButton onClick={() => wrapSelection('<h3>', '</h3>')} title="Heading 3"><H3Icon /></ToolbarButton>
        <div className="w-[1px] h-5 bg-stone-300 mx-1"></div>
        <ToolbarButton onClick={() => wrapSelection('<strong>', '</strong>')} title="Bold"><BoldIcon /></ToolbarButton>
        <ToolbarButton onClick={() => wrapSelection('<em>', '</em>')} title="Italic"><ItalicIcon /></ToolbarButton>
        <ToolbarButton onClick={() => wrapSelection('<u>', '</u>')} title="Underline"><UnderlineIcon /></ToolbarButton>
        <div className="w-[1px] h-5 bg-stone-300 mx-1"></div>
        <ToolbarButton onClick={() => formatList('ul')} title="Unordered List"><ListUlIcon /></ToolbarButton>
        <ToolbarButton onClick={() => formatList('ol')} title="Ordered List"><ListOlIcon /></ToolbarButton>
        <ToolbarButton onClick={() => wrapSelection('<blockquote><p>', '</p></blockquote>')} title="Blockquote"><QuoteIcon /></ToolbarButton>
        <div className="w-[1px] h-5 bg-stone-300 mx-1"></div>
        <ToolbarButton onClick={handleLink} title="Insert Link"><LinkIconAdmin /></ToolbarButton>
        <ToolbarButton onClick={handleImage} title="Insert Image"><ImageIconAdmin /></ToolbarButton>
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-h-[256px] p-3 font-mono text-sm border border-stone-300 rounded-b-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
        placeholder="Start writing your blog post here. Use the buttons above to format your text. You can use HTML tags directly."
      />
    </div>
  );
};


const Admin: React.FC<{ onNavigateBack: () => void }> = ({ onNavigateBack }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [currentPost, setCurrentPost] = useState<PostFormData | null>(null);
  const [managedContent, setManagedContent] = useState<'blog' | 'article'>('blog');

  useEffect(() => {
    // Check session storage on initial component mount
    const sessionAuth = sessionStorage.getItem('spoonbot-admin-auth');
    if (sessionAuth === 'true') {
      setIsAuthenticated(true);
    } else {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadPosts();
    }
  }, [isAuthenticated, managedContent]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem('spoonbot-admin-auth', 'true');
      setIsAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Incorrect password. Please try again.');
      setPassword('');
    }
  };

  const loadPosts = async () => {
    setIsLoading(true);
    try {
      const fetchFunction = managedContent === 'blog' ? firestoreService.getBlogPosts : firestoreService.getArticles;
      const fetchedPosts = await fetchFunction();
      setPosts(fetchedPosts);
    } catch (e) {
      console.error(`Failed to load ${managedContent} posts from Firestore`, e);
      setPosts([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleEdit = (post: BlogPost) => {
    setCurrentPost({
      ...post,
      content: post.content, // content is now an HTML string
    });
    setIsFormVisible(true);
  };
  
  const handleCreateNew = () => {
    const contentName = managedContent === 'blog' ? 'Post' : 'Article';
    setCurrentPost({
        id: undefined,
        title: '',
        author: '',
        summary: '',
        imageUrl: '',
        content: `<p>Start writing your ${contentName} here...</p>`,
    });
    setIsFormVisible(true);
  };

  const handleDelete = async (postId: string) => {
    const contentName = managedContent === 'blog' ? 'blog post' : 'article';
    if (window.confirm(`Are you sure you want to delete this ${contentName}? This action cannot be undone.`)) {
      try {
        const deleteFunction = managedContent === 'blog' ? firestoreService.deleteBlogPost : firestoreService.deleteArticle;
        await deleteFunction(postId);
        setPosts(posts.filter(p => p.id !== postId));
      } catch (e) {
        console.error(`Failed to delete ${contentName}:`, e);
        alert(`An error occurred while deleting the ${contentName}.`);
      }
    }
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!currentPost) return;
    setCurrentPost({
      ...currentPost,
      [e.target.name]: e.target.value,
    });
  };

  const handleEditorChange = (newContent: string) => {
    if (!currentPost) return;
    setCurrentPost({
        ...currentPost,
        content: newContent,
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPost) return;
    
    const { id, title, author, summary, imageUrl, content, date } = currentPost;

    if (!title || !author || !summary || !imageUrl || !content) {
        alert('Please fill out all fields.');
        return;
    }
    
    const postDate = date || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const postData: Omit<BlogPost, 'id'> = {
        date: postDate,
        title,
        author,
        summary,
        imageUrl,
        content: content, // content is now an HTML string
    };

    try {
        if (id) {
            const updateFunction = managedContent === 'blog' ? firestoreService.updateBlogPost : firestoreService.updateArticle;
            await updateFunction(id, postData);
        } else {
            const createFunction = managedContent === 'blog' ? firestoreService.createBlogPost : firestoreService.createArticle;
            await createFunction(postData);
        }
        setIsFormVisible(false);
        setCurrentPost(null);
        await loadPosts(); // Refresh the list
    } catch (err) {
        console.error(`Error saving ${managedContent}:`, err);
        alert(`An error occurred while saving the ${managedContent}.`);
    }
  };
  
  const cancelForm = () => {
    setIsFormVisible(false);
    setCurrentPost(null);
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-sm mx-auto bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 md:p-8 border border-stone-200 animate-fade-in-up">
        <h2 className="text-2xl font-bold text-center text-emerald-800 mb-6">Admin Login</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="password-admin" className="block text-sm font-medium text-stone-700">Password</label>
            <input 
              type="password" 
              id="password-admin"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full rounded-lg border-stone-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
              required
              autoFocus
            />
          </div>
          {loginError && <p className="text-sm text-red-600 animate-fade-in">{loginError}</p>}
          <div className="flex justify-between items-center pt-2">
             <button type="button" onClick={onNavigateBack} className="text-sm text-emerald-600 font-semibold hover:text-emerald-800 transition-colors">
                 &larr; Back to App
            </button>
            <button type="submit" className="bg-emerald-600 text-white font-bold py-2 px-4 rounded-full hover:bg-emerald-700 transition-colors">
              Login
            </button>
          </div>
        </form>
      </div>
    );
  }
  
  if (isFormVisible && currentPost) {
    const contentName = managedContent === 'blog' ? 'Post' : 'Article';
    return (
        <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 md:p-8 border border-stone-200 animate-fade-in-up">
            <h2 className="text-3xl font-bold text-emerald-800 mb-6">{currentPost.id ? `Edit ${contentName}` : `Create New ${contentName}`}</h2>
            <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-stone-700">Title</label>
                    <input type="text" name="title" id="title" value={currentPost.title} onChange={handleFormChange} className="mt-1 block w-full rounded-lg border-stone-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500" required />
                </div>
                 <div>
                    <label htmlFor="author" className="block text-sm font-medium text-stone-700">Author</label>
                    <input type="text" name="author" id="author" value={currentPost.author} onChange={handleFormChange} className="mt-1 block w-full rounded-lg border-stone-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500" required />
                </div>
                 <div>
                    <label htmlFor="summary" className="block text-sm font-medium text-stone-700">Summary</label>
                    <textarea name="summary" id="summary" value={currentPost.summary} onChange={handleFormChange} rows={3} className="mt-1 block w-full rounded-lg border-stone-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500" required />
                </div>
                 <div>
                    <label htmlFor="imageUrl" className="block text-sm font-medium text-stone-700">Image URL</label>
                    <input type="url" name="imageUrl" id="imageUrl" value={currentPost.imageUrl} onChange={handleFormChange} className="mt-1 block w-full rounded-lg border-stone-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500" required />
                </div>
                <div>
                    <label htmlFor="content" className="block text-sm font-medium text-stone-700 mb-1">Content</label>
                    <HtmlTagEditor value={currentPost.content} onChange={handleEditorChange} />
                </div>
                <div className="flex justify-end gap-4 pt-4">
                    <button type="button" onClick={cancelForm} className="bg-stone-200 text-stone-800 font-bold py-2 px-4 rounded-full hover:bg-stone-300 transition-colors">Cancel</button>
                    <button type="submit" className="bg-emerald-600 text-white font-bold py-2 px-4 rounded-full hover:bg-emerald-700 transition-colors">{currentPost.id ? 'Save Changes' : `Create ${contentName}`}</button>
                </div>
            </form>
        </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 md:p-8 border border-stone-200 animate-fade-in-up">
        <div className="flex justify-between items-center mb-2 border-b border-stone-200 pb-4">
            <h2 className="text-3xl font-bold text-emerald-800">Manage Content</h2>
            <div className="flex items-center gap-4">
                <button onClick={handleCreateNew} className="bg-emerald-600 text-white font-bold py-2 px-4 rounded-full shadow-md hover:bg-emerald-700 transition-all flex items-center gap-2">
                    <PlusIcon className="h-5 w-5" /> New {managedContent === 'blog' ? 'Post' : 'Article'}
                </button>
                 <button onClick={onNavigateBack} className="text-sm text-emerald-600 font-semibold hover:text-emerald-800 transition-colors">
                     &larr; Back to App
                </button>
            </div>
        </div>
        
        {/* Tabs */}
        <div className="flex border-b border-stone-200 mb-6">
            <button
                onClick={() => setManagedContent('blog')}
                className={`py-2 px-4 text-sm font-semibold transition-colors ${managedContent === 'blog' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-stone-500 hover:text-stone-800'}`}
            >
                Blog Posts
            </button>
            <button
                onClick={() => setManagedContent('article')}
                className={`py-2 px-4 text-sm font-semibold transition-colors ${managedContent === 'article' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-stone-500 hover:text-stone-800'}`}
            >
                Articles
            </button>
        </div>

        {isLoading ? (
             <div className="text-center py-12"><Spinner /></div>
        ) : (
            <div className="space-y-4">
                {posts.length > 0 ? posts.map(post => (
                    <div key={post.id} className="p-4 border border-stone-200 rounded-lg flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-stone-800">{post.title}</h3>
                            <p className="text-sm text-stone-500">{post.author} &bull; {post.date}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={() => handleEdit(post)} aria-label={`Edit ${post.title}`} className="p-2 text-stone-500 hover:bg-amber-100 hover:text-amber-600 rounded-full transition-colors"><EditIcon className="h-5 w-5" /></button>
                            <button onClick={() => handleDelete(post.id)} aria-label={`Delete ${post.title}`} className="p-2 text-stone-500 hover:bg-red-100 hover:text-red-600 rounded-full transition-colors"><TrashIcon className="h-5 w-5" /></button>
                        </div>
                    </div>
                )) : (
                <p className="text-center text-stone-500 py-8">No {managedContent === 'blog' ? 'blog posts' : 'articles'} found. Click the button above to get started.</p>
                )}
            </div>
        )}
    </div>
  );
};

export default Admin;