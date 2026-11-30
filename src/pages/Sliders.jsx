import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X, Check, Eye, EyeOff, Image as ImageIcon, ArrowRight, Layers } from 'lucide-react';
import { toast } from 'react-toastify';

const Sliders = () => {
  const [sliders, setSliders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const initialFormState = {
    badge: 'We are WNCoders',
    title: '',
    subtitle: '',
    description: '',
    imageUrl: '',
    buttonText: 'Explore Services',
    buttonLink: '/services',
    secondaryButtonText: 'Contact Now',
    secondaryButtonLink: 'tel:+97431175515',
    order: 0,
    isActive: true,
  };

  const [currentSlide, setCurrentSlide] = useState(initialFormState);

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const baseUrl = apiUrl.replace(/\/api$/, '');

  useEffect(() => {
    fetchSliders();
  }, []);

  const fetchSliders = async () => {
    try {
      setLoading(true);
      // Fetch all sliders (including inactive ones) for the admin panel
      const response = await fetch(`${apiUrl}/sliders?all=true`);
      if (response.ok) {
        const result = await response.json();
        setSliders(result);
      } else {
        toast.error('Failed to fetch sliders');
      }
    } catch (error) {
      console.error(error);
      toast.error('Error fetching sliders');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setIsEditing(false);
    setCurrentSlide({
      ...initialFormState,
      order: sliders.length + 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (slide) => {
    setIsEditing(true);
    setCurrentSlide(slide);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentSlide(initialFormState);
    setIsEditing(false);
  };

  // Toggle active/inactive
  const handleToggleActive = async (id, currentStatus) => {
    const token = localStorage.getItem('token') || '';
    try {
      const response = await fetch(`${apiUrl}/sliders/${id}/toggle`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const updated = await response.json();
        setSliders(sliders.map(s => s._id === id ? { ...s, isActive: updated.isActive } : s));
        toast.success(`Slide marked as ${updated.isActive ? 'Active' : 'Inactive'}`);
      } else {
        toast.error('Failed to toggle status');
      }
    } catch (error) {
      console.error(error);
      toast.error('Error toggling slider status');
    }
  };

  // Delete slide
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this slider?')) return;

    const token = localStorage.getItem('token') || '';
    try {
      const response = await fetch(`${apiUrl}/sliders/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setSliders(sliders.filter(item => item._id !== id));
        toast.success('Slider deleted successfully!');
      } else {
        toast.error('Failed to delete slider');
      }
    } catch (error) {
      console.error(error);
      toast.error('Error deleting slider');
    }
  };

  // Image Upload handler
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const token = localStorage.getItem('token') || '';
    const formDataObj = new FormData();
    formDataObj.append('image', file);

    try {
      const response = await fetch(`${apiUrl}/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formDataObj
      });

      const result = await response.json();
      if (response.ok) {
        setCurrentSlide(prev => ({ ...prev, imageUrl: result.image }));
        toast.success('Image uploaded successfully!');
      } else {
        toast.error(result.message || 'Image upload failed');
      }
    } catch (error) {
      console.error(error);
      toast.error('Error uploading image');
    }
  };

  // Save (Create or Update)
  const handleSave = async (e) => {
    e.preventDefault();
    if (!currentSlide.title || !currentSlide.imageUrl) {
      return toast.error('Please provide at least a title and an image');
    }

    const token = localStorage.getItem('token') || '';
    setSubmitting(true);

    try {
      const url = isEditing ? `${apiUrl}/sliders/${currentSlide._id}` : `${apiUrl}/sliders`;
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(currentSlide)
      });

      if (response.ok) {
        toast.success(isEditing ? 'Slider updated successfully!' : 'Slider created successfully!');
        handleCloseModal();
        fetchSliders();
      } else {
        const err = await response.json();
        toast.error(err.message || 'Failed to save slider');
      }
    } catch (error) {
      console.error(error);
      toast.error('Error saving slider');
    } finally {
      setSubmitting(false);
    }
  };

  const getFullImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Layers className="text-[#0ca356]" size={26} />
            Hero Banner Sliders
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage dynamic slides displayed in the home page hero section (Create, Edit, Delete, Toggle Active/Inactive)
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-[#0ca356] hover:bg-[#098244] text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-sm hover:shadow active:scale-95"
        >
          <Plus size={18} />
          <span>Add New Slide</span>
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-10 h-10 border-4 border-[#0ca356]/20 border-t-[#0ca356] rounded-full animate-spin" />
        </div>
      ) : sliders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-4">
            <ImageIcon size={32} />
          </div>
          <h3 className="text-lg font-semibold text-slate-800">No Hero Sliders Found</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-6">
            Get started by adding your first slide for the home page hero section.
          </p>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 bg-[#0ca356] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#098244] transition-all"
          >
            <Plus size={18} />
            Add First Slide
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sliders.map((slide) => (
            <div
              key={slide._id}
              className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col shadow-xs hover:shadow-md ${
                slide.isActive ? 'border-slate-200' : 'border-dashed border-slate-300 opacity-75'
              }`}
            >
              {/* Slide Preview Card Image */}
              <div className="relative aspect-video w-full bg-slate-900 overflow-hidden flex items-center justify-center">
                {slide.imageUrl ? (
                  <img
                    src={getFullImageUrl(slide.imageUrl)}
                    alt={slide.title}
                    className="w-full h-full object-contain p-2 transition-transform duration-300 hover:scale-105"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.src.includes(':3000')) {
                        img.src = `http://localhost:3000${slide.imageUrl.startsWith('/') ? '' : '/'}${slide.imageUrl}`;
                      }
                    }}
                  />
                ) : (
                  <ImageIcon size={40} className="text-slate-600" />
                )}

                {/* Badge Overlay */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-black/60 text-white backdrop-blur-md">
                    Order #{slide.order}
                  </span>
                  {slide.badge && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#0ca356] text-white shadow-xs">
                      {slide.badge}
                    </span>
                  )}
                </div>

                {/* Status Toggle on image top-right */}
                <button
                  onClick={() => handleToggleActive(slide._id, slide.isActive)}
                  title={slide.isActive ? 'Click to deactivate' : 'Click to activate'}
                  className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 backdrop-blur-md transition-all shadow-sm ${
                    slide.isActive
                      ? 'bg-emerald-500/90 text-white hover:bg-emerald-600'
                      : 'bg-slate-700/90 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {slide.isActive ? <Eye size={13} /> : <EyeOff size={13} />}
                  <span>{slide.isActive ? 'Active' : 'Inactive'}</span>
                </button>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base line-clamp-2 mb-2" title={slide.title}>
                    {slide.title}
                  </h3>
                  {slide.description && (
                    <p className="text-xs text-slate-500 line-clamp-3 mb-4 leading-relaxed">
                      {slide.description}
                    </p>
                  )}

                  {/* Buttons info */}
                  <div className="flex flex-wrap gap-2 text-[11px] mb-4">
                    {slide.buttonText && (
                      <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium">
                        CTA: {slide.buttonText} ({slide.buttonLink || '/'})
                      </span>
                    )}
                    {slide.secondaryButtonText && (
                      <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium">
                        Sec: {slide.secondaryButtonText}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">
                      Status:
                    </span>
                    <button
                      onClick={() => handleToggleActive(slide._id, slide.isActive)}
                      className={`text-xs font-semibold px-2 py-0.5 rounded transition-colors ${
                        slide.isActive
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {slide.isActive ? 'Visible' : 'Hidden'}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(slide)}
                      className="p-2 text-slate-500 hover:text-[#0ca356] hover:bg-emerald-50 rounded-lg transition-colors"
                      title="Edit Slide"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(slide._id)}
                      className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete Slide"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Slide Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl my-8 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Layers className="text-[#0ca356]" size={22} />
                {isEditing ? 'Edit Hero Slide' : 'Add New Hero Slide'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Image Upload Area */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Slide Image <span className="text-rose-500">*</span>
                </label>
                <div className="space-y-3">
                  {currentSlide.imageUrl ? (
                    <div className="relative aspect-[16/7] w-full bg-slate-900 rounded-xl overflow-hidden border border-slate-200">
                      <img
                        src={getFullImageUrl(currentSlide.imageUrl)}
                        alt="Preview"
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.src.includes(':3000')) {
                            img.src = `http://localhost:3000${currentSlide.imageUrl.startsWith('/') ? '' : '/'}${currentSlide.imageUrl}`;
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setCurrentSlide({ ...currentSlide, imageUrl: '' })}
                        className="absolute top-2 right-2 p-1.5 bg-rose-600 text-white rounded-full hover:bg-rose-700 transition-colors shadow-sm"
                        title="Remove Image"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-[#0ca356] transition-colors">
                      <input
                        type="file"
                        id="slideImageUpload"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <label htmlFor="slideImageUpload" className="cursor-pointer block">
                        <ImageIcon size={36} className="mx-auto text-slate-400 mb-2" />
                        <span className="text-sm font-semibold text-[#0ca356] hover:underline">
                          Click to upload an image
                        </span>
                        <p className="text-xs text-slate-400 mt-1">PNG, JPG, WEBP, or SVG</p>
                      </label>
                    </div>
                  )}

                  {/* Or Direct Image Path Input */}
                  <div>
                    <input
                      type="text"
                      placeholder="Or enter image URL / path (e.g. /wncoders-digital-solutions.png)"
                      value={currentSlide.imageUrl}
                      onChange={(e) => setCurrentSlide({ ...currentSlide, imageUrl: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0ca356]/20 focus:border-[#0ca356]"
                    />
                  </div>
                </div>
              </div>

              {/* Badge & Order Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Badge Text
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. We are WNCoders"
                    value={currentSlide.badge}
                    onChange={(e) => setCurrentSlide({ ...currentSlide, badge: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0ca356]/20 focus:border-[#0ca356]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0, 1, 2..."
                    value={currentSlide.order}
                    onChange={(e) => setCurrentSlide({ ...currentSlide, order: parseInt(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0ca356]/20 focus:border-[#0ca356]"
                  />
                </div>
              </div>

              {/* Main Title */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Main Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Software Development Company in Qatar"
                  value={currentSlide.title}
                  onChange={(e) => setCurrentSlide({ ...currentSlide, title: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0ca356]/20 focus:border-[#0ca356]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Description / Paragraph
                </label>
                <textarea
                  rows="3"
                  placeholder="Brief description for the slide..."
                  value={currentSlide.description}
                  onChange={(e) => setCurrentSlide({ ...currentSlide, description: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0ca356]/20 focus:border-[#0ca356]"
                />
              </div>

              {/* Primary Button Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Primary Button Text
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Explore Services"
                    value={currentSlide.buttonText}
                    onChange={(e) => setCurrentSlide({ ...currentSlide, buttonText: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0ca356]/20 focus:border-[#0ca356]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Primary Button Link
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. /services"
                    value={currentSlide.buttonLink}
                    onChange={(e) => setCurrentSlide({ ...currentSlide, buttonLink: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0ca356]/20 focus:border-[#0ca356]"
                  />
                </div>
              </div>

              {/* Secondary Button Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Secondary Button Text
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Contact Now"
                    value={currentSlide.secondaryButtonText}
                    onChange={(e) => setCurrentSlide({ ...currentSlide, secondaryButtonText: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0ca356]/20 focus:border-[#0ca356]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Secondary Button Link
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. tel:+97431175515"
                    value={currentSlide.secondaryButtonLink}
                    onChange={(e) => setCurrentSlide({ ...currentSlide, secondaryButtonLink: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0ca356]/20 focus:border-[#0ca356]"
                  />
                </div>
              </div>

              {/* Active Toggle Checkbox */}
              <div className="pt-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentSlide.isActive}
                    onChange={(e) => setCurrentSlide({ ...currentSlide, isActive: e.target.checked })}
                    className="w-4 h-4 text-[#0ca356] rounded border-slate-300 focus:ring-[#0ca356]"
                  />
                  <span className="text-sm font-semibold text-slate-800">
                    Active (Show this slide on the home page)
                  </span>
                </label>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 bg-[#0ca356] hover:bg-[#098244] text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95 disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Check size={16} />
                  )}
                  <span>{isEditing ? 'Save Changes' : 'Create Slide'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sliders;
