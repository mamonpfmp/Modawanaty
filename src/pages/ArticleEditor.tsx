import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Save, Eye, Calendar, ImagePlus, X, Link as LinkIcon, Upload } from 'lucide-react';
import { useArticles } from '../hooks/useArticles';
import { uploadImage } from '../lib/supabase';

export default function ArticleEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { articles, categories, addArticle, editArticle } = useArticles();
  const isEditing = !!id;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<'draft' | 'published' | 'scheduled'>('draft');
  const [coverImage, setCoverImage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEditing) {
      const article = articles.find(a => a.id === id);
      if (article) {
        setTitle(article.title);
        setContent(article.content);
        setCategory(article.category);
        setStatus(article.status);
        setCoverImage(article.cover_image || '');
      }
    }
  }, [id, articles, isEditing]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      setUploadError('يرجى اختيار ملف صورة فقط');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('حجم الصورة يجب أن يكون أقل من 5 ميجابايت');
      return;
    }

    setUploading(true);
    setUploadError('');

    try {
      const url = await uploadImage(file);
      if (url) {
        setCoverImage(url);
        setUploadError('');
      } else {
        // Fallback: convert to base64 data URI
        const reader = new FileReader();
        reader.onload = (ev) => {
          const dataUrl = ev.target?.result as string;
          setCoverImage(dataUrl);
          setUploadError('');
        };
        reader.onerror = () => {
          setUploadError('فشل في قراءة الملف');
        };
        reader.readAsDataURL(file);
      }
    } catch (err) {
      // Fallback to base64
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        setCoverImage(dataUrl);
        setUploadError('');
      };
      reader.onerror = () => {
        setUploadError('فشل في رفع الصورة');
      };
      reader.readAsDataURL(file);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleUrlSubmit = () => {
    if (imageUrl.trim()) {
      setCoverImage(imageUrl.trim());
      setImageUrl('');
      setShowUrlInput(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const excerpt = content.substring(0, 150) + (content.length > 150 ? '...' : '');
      const readTime = Math.max(1, Math.ceil(content.split(/\s+/).length / 200));
      const data = {
        title, content, excerpt,
        category: category || 'عام',
        status,
        read_time: readTime,
        cover_image: coverImage,
        published_at: status === 'published' ? new Date().toISOString() : null,
      };
      if (isEditing) await editArticle(id!, data);
      else await addArticle(data);
      navigate('/articles');
    } finally { setSaving(false); }
  };

  const wordCount = content.split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-4 sm:space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-3">
          <button onClick={() => navigate(-1)} className="p-1.5 sm:p-2 rounded-xl hover:bg-navy-50 transition-colors">
            <ArrowRight size={18} className="text-navy-300" />
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-white">
              {isEditing ? 'تعديل المقال' : 'مقال جديد'}
            </h1>
            <p className="text-[10px] sm:text-xs text-navy-300">اكتب محتواك وانشره</p>
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || !title.trim()}
          className="flex items-center gap-1.5 px-4 py-2 accent-gradient text-white rounded-xl text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity disabled:opacity-40"
        >
          <Save size={14} />
          {saving ? 'جارٍ...' : 'حفظ'}
        </button>
      </div>

      {/* Cover Image Upload */}
      <div className="glass-card rounded-xl sm:rounded-2xl overflow-hidden">
        {coverImage ? (
          <div className="relative group">
            <img
              src={coverImage}
              alt="صورة الغلاف"
              className="w-full h-48 sm:h-56 object-cover"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-xl bg-white/20 backdrop-blur text-white hover:bg-white/30 transition-colors"
                title="تغيير الصورة"
              >
                <Upload size={18} />
              </button>
              <button
                onClick={() => setCoverImage('')}
                className="p-2.5 rounded-xl bg-red-500/40 backdrop-blur text-white hover:bg-red-500/60 transition-colors"
                title="حذف الصورة"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 sm:p-8">
            <div className="border-2 border-dashed border-navy-50 rounded-xl p-6 sm:p-8 flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-navy-500/10 flex items-center justify-center">
                <ImagePlus size={28} className="text-navy-400" />
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-white mb-1">أضف صورة الغلاف</p>
                <p className="text-[11px] text-navy-300">PNG, JPG, WebP — حد أقصى 5 ميجابايت</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex items-center gap-1.5 px-4 py-2 accent-gradient text-white rounded-xl text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-40"
                >
                  <Upload size={14} />
                  {uploading ? 'جارٍ الرفع...' : 'رفع صورة'}
                </button>
                <button
                  onClick={() => setShowUrlInput(!showUrlInput)}
                  className="flex items-center gap-1.5 px-4 py-2 glass-card text-white rounded-xl text-xs font-semibold hover:bg-navy-800/50 transition-colors"
                >
                  <LinkIcon size={14} />
                  رابط صورة
                </button>
              </div>
              {showUrlInput && (
                <div className="flex items-center gap-2 w-full max-w-sm">
                  <input
                    type="url"
                    placeholder="https://example.com/image.jpg"
                    value={imageUrl}
                    onChange={e => setImageUrl(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleUrlSubmit()}
                    dir="ltr"
                    className="flex-1 bg-navy-800/50 rounded-xl px-3 py-2 text-xs text-white border border-navy-50 focus:outline-none focus:ring-2 focus:ring-navy-500/40 placeholder-navy-200"
                  />
                  <button
                    onClick={handleUrlSubmit}
                    disabled={!imageUrl.trim()}
                    className="px-3 py-2 accent-gradient text-white rounded-xl text-xs font-bold disabled:opacity-40"
                  >
                    إضافة
                  </button>
                </div>
              )}
              {uploadError && (
                <p className="text-xs text-red-400 bg-red-500/10 px-3 py-1.5 rounded-lg">{uploadError}</p>
              )}
            </div>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>

      {/* Title */}
      <input
        type="text"
        placeholder="عنوان المقال..."
        value={title}
        onChange={e => setTitle(e.target.value)}
        className="w-full text-lg sm:text-2xl font-bold glass-card rounded-xl sm:rounded-2xl px-4 sm:px-6 py-3 sm:py-4 text-white placeholder-navy-200 focus:outline-none focus:ring-2 focus:ring-navy-500/30"
      />

      {/* Meta */}
      <div className="flex flex-wrap gap-2">
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="glass-card rounded-xl px-3 py-2 text-xs sm:text-sm text-navy-300 focus:outline-none focus:ring-2 focus:ring-navy-500/30 bg-transparent"
        >
          <option value="">اختر تصنيفاً</option>
          {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          <option value="عام">عام</option>
        </select>

        <div className="flex items-center gap-0.5 glass-card rounded-xl px-0.5">
          {(['draft', 'published', 'scheduled'] as const).map(s => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-colors ${
                status === s ? 'bg-navy-500/20 text-teal-400' : 'text-navy-300 hover:text-white'
              }`}
            >
              {s === 'draft' && 'مسودة'}
              {s === 'published' && <><Eye size={12} /> نشر</>}
              {s === 'scheduled' && <><Calendar size={12} /> جدولة</>}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <textarea
        placeholder="اكتب محتوى المقال هنا..."
        value={content}
        onChange={e => setContent(e.target.value)}
        rows={14}
        className="w-full glass-card rounded-xl sm:rounded-2xl px-4 sm:px-6 py-4 sm:py-5 text-sm text-white leading-8 placeholder-navy-200 focus:outline-none focus:ring-2 focus:ring-navy-500/30 resize-none"
      />

      <div className="flex items-center gap-3 text-[10px] sm:text-xs text-navy-300">
        <span>{wordCount} كلمة</span>
        <span>{Math.max(1, Math.ceil(wordCount / 200))} دقائق قراءة</span>
      </div>
    </div>
  );
}
