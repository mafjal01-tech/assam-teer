import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchPosts } from '../lib/api';
import { Post } from '../types';
import { format } from 'date-fns';
import { Calendar } from 'lucide-react';

export default function Blog() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts().then(data => {
      setPosts(data);
      setLoading(false);
    }).catch(console.error);
  }, []);

  if (loading) {
    return <div className="text-center py-20">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">Teer Blog & News</h1>
      
      <div className="grid gap-8">
        {posts.map((post) => (
          <article key={post.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            {post.image_url && (
              <img src={post.image_url} alt={post.title} className="w-full h-64 object-cover" />
            )}
            <div className="p-8">
              <div className="flex items-center text-sm text-gray-500 mb-4">
                <Calendar className="w-4 h-4 mr-2" />
                {format(new Date(post.publish_date), 'MMMM d, yyyy')}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                <Link to={`/blog/${post.slug}`} className="hover:text-red-600 transition-colors">
                  {post.title}
                </Link>
              </h2>
              <p className="text-gray-600 mb-6 line-clamp-3">
                {post.seo_description || post.content.substring(0, 150) + '...'}
              </p>
              <Link to={`/blog/${post.slug}`} className="inline-flex items-center font-medium text-red-600 hover:text-red-800">
                Read more &rarr;
              </Link>
            </div>
          </article>
        ))}

        {posts.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
            <p className="text-gray-500 text-lg">No posts available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
