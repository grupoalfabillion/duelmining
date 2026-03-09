import React, { useState } from 'react';
import { Heart, MessageSquare, Send, Plus, User, Clock, ChevronRight, Share2, Swords, ThumbsUp, ThumbsDown, Flag } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { formatTimeAgo } from '../utils';
import { SubHeader } from '../components/SubHeader';
import { useTranslation } from '../hooks/useTranslation';

export const ForumView = () => {
  const { appState, setAppState, setCurrentView, addNotification } = useGame();
  const { t } = useTranslation();
  const [view, setView] = useState('list'); // 'list', 'create', 'detail'
  const [selectedTopic, setSelectedTopic] = useState(null);
  
  // Form states
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicContent, setNewTopicContent] = useState('');
  const [newComment, setNewComment] = useState('');

  const handleCreateTopic = () => {
    if (!newTopicTitle.trim() || !newTopicContent.trim()) return;
    
    const newTopic = {
      id: Date.now(),
      title: newTopicTitle,
      author: appState.profile.username,
      avatarSeed: appState.profile.username,
      country: 'BR', // Default or from profile
      time: new Date().toISOString(),
      content: newTopicContent,
      likes: 0,
      dislikes: 0,
      comments: [],
      category: "General"
    };
    
    setAppState(prev => ({ ...prev, forum: [newTopic, ...prev.forum] }));
    setNewTopicTitle('');
    setNewTopicContent('');
    setView('list');
    addNotification(t('forum.posted_success'), 'SYSTEM');
  };

  const handleAddComment = () => {
    if (!newComment.trim() || !selectedTopic) return;
    
    const comment = {
      id: Date.now(),
      author: appState.profile.username,
      text: newComment,
      time: new Date().toISOString()
    };
    
    // Update local state for immediate feedback
    const updatedTopic = { 
      ...selectedTopic, 
      comments: [comment, ...(selectedTopic.comments || [])] 
    };
    setSelectedTopic(updatedTopic);
    
    // Update global state
    setAppState(prev => ({
      ...prev,
      forum: prev.forum.map(t => t.id === selectedTopic.id ? updatedTopic : t)
    }));
    
    setNewComment('');
    addNotification(t('forum.comment_success'), 'SYSTEM');
  };

  const handleReaction = (e, topicId, type) => {
    e.stopPropagation();
    setAppState(prev => ({
      ...prev,
      forum: prev.forum.map(t => {
          if (t.id === topicId) {
              if (type === 'like') return { ...t, likes: (t.likes || 0) + 1 };
              if (type === 'dislike') return { ...t, dislikes: (t.dislikes || 0) + 1 };
          }
          return t;
      })
    }));
    
    if (selectedTopic && selectedTopic.id === topicId) {
      if (type === 'like') setSelectedTopic(prev => ({ ...prev, likes: (prev.likes || 0) + 1 }));
      if (type === 'dislike') setSelectedTopic(prev => ({ ...prev, dislikes: (prev.dislikes || 0) + 1 }));
    }
  };

  const handleChallenge = (e, user) => {
      e.stopPropagation();
      alert(`Desafio enviado para ${user}!`);
      // Logic to start PVP or send notification
  };

  const getTopicData = (topic) => {
    // Handle legacy data structure
    return {
      id: topic.id,
      title: topic.title || topic.text?.substring(0, 50) + (topic.text?.length > 50 ? '...' : '') || 'Sem título',
      content: topic.content || topic.text || '',
      author: topic.author || topic.user || 'Anon',
      country: topic.country || 'BR',
      avatarSeed: topic.avatarSeed || topic.user || 'Anon',
      time: topic.time,
      likes: topic.likes || 0,
      dislikes: topic.dislikes || 0,
      comments: topic.comments || []
    };
  };

  // --- RENDER FUNCTIONS ---

  const renderTopicList = () => (
    <div className="space-y-4 animate-in fade-in">
      <SubHeader title="Fórum da Comunidade" onBack={() => setCurrentView('home')} />
      
      <button 
        onClick={() => setView('create')}
        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 p-4 rounded-xl flex items-center justify-center gap-2 font-bold shadow-lg shadow-purple-500/20 active:scale-95 transition-all"
      >
        <Plus size={20} />
        {t('forum.new_topic')}
      </button>

      <div className="space-y-3 mt-4 pb-20">
        {appState.forum.map(rawTopic => {
          const topic = getTopicData(rawTopic);
          return (
            <div 
              key={topic.id} 
              onClick={() => { setSelectedTopic(topic); setView('detail'); }}
              className="bg-[#18181b] p-4 rounded-xl border border-white/5 active:bg-white/5 transition-colors cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gray-700 overflow-hidden border border-white/10">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${topic.avatarSeed}`} alt="Avatar" />
                    </div>
                    <div>
                        <div className="flex items-center gap-1">
                            <span className="font-bold text-sm text-white">{topic.author}</span>
                            <img src={`https://flagcdn.com/w20/${topic.country.toLowerCase()}.png`} className="w-4 h-3 rounded-[2px]" alt={topic.country} />
                        </div>
                        <span className="text-[10px] text-gray-500">{formatTimeAgo(topic.time)}</span>
                    </div>
                </div>
                {topic.author !== appState.profile.username && (
                    <button 
                        onClick={(e) => handleChallenge(e, topic.author)}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-500 px-2 py-1 rounded text-[10px] font-bold border border-red-500/30 flex items-center gap-1"
                    >
                        <Swords size={12} /> DUELO
                    </button>
                )}
              </div>
              
              <h3 className="font-bold text-white group-hover:text-purple-400 transition-colors line-clamp-1 mb-1">{topic.title}</h3>
              <p className="text-xs text-gray-400 line-clamp-2 mb-3">{topic.content}</p>
              
              <div className="flex justify-between items-center text-xs text-gray-500 border-t border-white/5 pt-3">
                <div className="flex gap-4">
                  <button 
                    onClick={(e) => handleReaction(e, topic.id, 'like')}
                    className="flex items-center gap-1 hover:text-green-400 transition-colors"
                  >
                    <ThumbsUp size={14} /> {topic.likes}
                  </button>
                  <button 
                    onClick={(e) => handleReaction(e, topic.id, 'dislike')}
                    className="flex items-center gap-1 hover:text-red-400 transition-colors"
                  >
                    <ThumbsDown size={14} /> {topic.dislikes}
                  </button>
                  <span className="flex items-center gap-1">
                    <MessageSquare size={14} /> {topic.comments.length}
                  </span>
                </div>
                <button className="hover:text-white transition-colors"><Share2 size={14}/></button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderCreateTopic = () => (
    <div className="animate-in slide-in-from-right">
      <SubHeader title={t('forum.create_topic')} onBack={() => setView('list')} />
      
      <div className="space-y-4">
        <input
          type="text"
          placeholder={t('forum.topic_title_placeholder')}
          className="w-full bg-[#18181b] border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 outline-none focus:border-purple-500 transition-colors"
          value={newTopicTitle}
          onChange={(e) => setNewTopicTitle(e.target.value)}
        />
        
        <textarea
          rows="8"
          placeholder={t('forum.topic_content_placeholder')}
          className="w-full bg-[#18181b] border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 outline-none focus:border-purple-500 transition-colors resize-none"
          value={newTopicContent}
          onChange={(e) => setNewTopicContent(e.target.value)}
        />
        
        <div className="flex gap-3 pt-4">
          <button 
            onClick={() => setView('list')}
            className="flex-1 bg-white/5 py-3 rounded-xl text-sm font-bold text-gray-400 hover:bg-white/10 transition-colors"
          >
            {t('forum.cancel')}
          </button>
          <button 
            onClick={handleCreateTopic}
            disabled={!newTopicTitle.trim() || !newTopicContent.trim()}
            className="flex-1 bg-purple-600 py-3 rounded-xl text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-600/20 active:scale-95 transition-all"
          >
            {t('forum.publish')}
          </button>
        </div>
      </div>
    </div>
  );

  const renderTopicDetail = () => {
    if (!selectedTopic) return null;
    
    return (
      <div className="animate-in slide-in-from-right pb-24">
        <SubHeader title={t('forum.comments')} onBack={() => setView('list')} />
        
        {/* Original Post */}
        <div className="bg-[#18181b] p-5 rounded-2xl border border-white/10 mb-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-blue-500" />
          
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gray-700 overflow-hidden border-2 border-purple-500/20">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedTopic.avatarSeed}`} alt="Avatar" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg leading-tight">{selectedTopic.title}</h3>
              <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                <User size={12} />
                <span>{selectedTopic.author}</span>
                <span className="w-1 h-1 bg-gray-600 rounded-full" />
                <Clock size={12} />
                <span>{formatTimeAgo(selectedTopic.time)}</span>
              </div>
            </div>
          </div>
          
          <div className="text-gray-300 text-sm leading-relaxed mb-4 whitespace-pre-wrap">
            {selectedTopic.content}
          </div>
          
          <div className="flex items-center gap-4 pt-4 border-t border-white/5">
            <button 
              onClick={(e) => handleLike(e, selectedTopic.id)}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-pink-500 transition-colors"
            >
              <Heart size={16} /> {selectedTopic.likes} Likes
            </button>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <MessageSquare size={16} /> {selectedTopic.comments.length} Comments
            </div>
          </div>
        </div>
        
        {/* Comments Section */}
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Respostas</h4>
          
          {selectedTopic.comments.length === 0 ? (
            <div className="text-center py-10 text-gray-500 bg-white/5 rounded-xl border border-dashed border-white/10">
              <MessageSquare size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">{t('forum.no_comments')}</p>
            </div>
          ) : (
            selectedTopic.comments.map(comment => (
              <div key={comment.id} className="bg-[#18181b] p-4 rounded-xl border border-white/5 ml-4 relative">
                 <div className="absolute -left-4 top-6 w-4 h-[1px] bg-white/10" />
                 <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gray-700 overflow-hidden">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author}`} alt="Avatar" />
                      </div>
                      <span className="text-xs font-bold text-white">{comment.author}</span>
                    </div>
                    <span className="text-[10px] text-gray-500">{formatTimeAgo(comment.time)}</span>
                 </div>
                 <p className="text-xs text-gray-300 pl-8">{comment.text}</p>
              </div>
            ))
          )}
        </div>

        {/* Add Comment Fixed Bottom */}
        <div className="fixed bottom-20 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/90 to-transparent z-20">
          <div className="max-w-md mx-auto relative">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={t('forum.write_comment')}
              className="w-full bg-[#27272a] border border-white/10 rounded-full py-3 pl-4 pr-12 text-sm text-white focus:border-purple-500 outline-none shadow-lg"
              onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
            />
            <button 
              onClick={handleAddComment}
              disabled={!newComment.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-purple-600 rounded-full text-white disabled:opacity-50 disabled:bg-gray-600 transition-colors"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      {view === 'list' && renderTopicList()}
      {view === 'create' && renderCreateTopic()}
      {view === 'detail' && renderTopicDetail()}
    </div>
  );
};
