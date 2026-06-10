import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Clock, Eye, Calendar, Edit3, Trash2 } from 'lucide-react';
import { useArticles } from '../hooks/useArticles';
import { useState } from 'react';

export default function ArticleView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { articles, removeArticle } = useArticles();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const article = articles.find(a => a.id === id);

  if (!article) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-lg font-bold text-white">المقال غير موجود</p>
        <button
          onClick={() => navigate('/articles')}
          className="flex items-center gap-2 px-5 py-2.5 accent-gradient text-white rounded-xl text-sm font-bold"
        >
          <ArrowRight size={16} />
          العودة للمقالات
        </button>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    published: 'bg-teal-500/15 text-teal-400',
    draft: 'bg-navy-500/15 text-navy-400',
    scheduled: 'bg-amber-500/15 text-amber-400',
  };
  const statusLabels: Record<string, string> = {
    published: 'منشور',
    draft: 'مسودة',
    scheduled: 'مجدول',
  };

  const handleDelete = async () => {
    await removeArticle(article.id);
    navigate('/articles');
  };

  // Convert plain text content to paragraphs
  const paragraphs = article.content.split('\n').filter(p => p.trim());

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/articles')}
          className="flex items-center gap-2 p-2 rounded-xl hover:bg-navy-50 transition-colors text-navy-300 hover:text-white"
        >
          <ArrowRight size={18} />
          <span className="text-xs font-semibold">المقالات</span>
        </button>
        <div className="flex items-center gap-2">
          <Link
            to={`/articles/${article.id}/edit`}
            className="flex items-center gap-1.5 px-3.5 py-2 accent-gradient text-white rounded-xl text-xs font-bold hover:opacity-90 transition-opacity"
          >
            <Edit3 size={13} />
            تعديل
          </Link>
          {showDeleteConfirm ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleDelete}
                className="px-3 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold"
              >
                تأكيد الحذف
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-3 py-2 glass-card text-navy-300 rounded-xl text-xs font-semibold"
              >
                إلغاء
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 rounded-xl hover:bg-red-500/10 text-navy-300 hover:text-red-400 transition-colors"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Cover Image */}
      {article.cover_image && (
        <div className="rounded-2xl overflow-hidden">
          <img
            src={article.cover_image}
            alt={article.title}
            className="w-full h-48 sm:h-64 object-cover"
          />
        </div>
      )}

      {/* Meta info */}
      <div className="flex flex-wrap items-center gap-3">
        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${statusColors[article.status]}`}>
          {statusLabels[article.status]}
        </span>
        <span className="text-[10px] font-medium text-teal-400 bg-teal-500/10 px-2.5 py-1 rounded-full">
          {article.category}
        </span>
        <div className="flex items-center gap-1 text-[11px] text-navy-300">
          <Calendar size={11} />
          {article.published_at
            ? new Date(article.published_at).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })
            : article.created_at
              ? new Date(article.created_at).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })
              : ''
          }
        </div>
        <div className="flex items-center gap-1 text-[11px] text-navy-300">
          <Clock size={11} />
          {article.read_time} دقائق قراءة
        </div>
        <div className="flex items-center gap-1 text-[11px] text-navy-300">
          <Eye size={11} />
          {article.views} مشاهدة
        </div>
      </div>

      {/* Title */}
      <h1 className="text-xl sm:text-2xl font-extrabold text-white leading-relaxed">
        {article.title}
      </h1>

      {/* Author */}
      <div className="flex items-center gap-3 glass-card rounded-xl p-3">
        <div className="w-9 h-9 rounded-full accent-gradient flex items-center justify-center text-white text-sm font-bold">
          م
        </div>
        <div>
          <p className="text-sm font-semibold text-white">المدوّن</p>
          <p className="text-[10px] text-navy-300">كاتب المقال</p>
        </div>
      </div>

      {/* Content */}
      <div className="glass-card rounded-2xl p-5 sm:p-7">
        <div className="prose prose-invert max-w-none space-y-4">
          {paragraphs.map((p, i) => (
            <p key={i} className="text-sm sm:text-base text-navy-100 leading-8">
              {p}
            </p>
          ))}
        </div>
      </div>

      {/* Bottom actions */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={() => navigate('/articles')}
          className="flex items-center gap-2 text-xs text-navy-300 hover:text-teal-400 transition-colors"
        >
          <ArrowRight size={14} />
          العودة للمقالات
        </button>
        <Link
          to={`/articles/${article.id}/edit`}
          className="flex items-center gap-1.5 px-4 py-2 accent-gradient text-white rounded-xl text-xs font-bold hover:opacity-90 transition-opacity"
        >
          <Edit3 size={13} />
          تعديل المقال
        </Link>
      </div>
    </div>
  );
}
