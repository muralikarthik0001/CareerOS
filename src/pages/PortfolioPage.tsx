import React, { useState } from 'react';
import { Briefcase, Edit3, Eye, Plus, Trash2, X } from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';
import { PortfolioItem, PortfolioItemType } from '../types';

const ITEM_TYPES: { value: PortfolioItemType; label: string }[] = [
  { value: 'project', label: 'Project' },
  { value: 'skill', label: 'Technical Skill' },
  { value: 'certification', label: 'Certification' },
  { value: 'competition', label: 'Competition' },
  { value: 'achievement', label: 'Achievement' },
  { value: 'course', label: 'Course' },
  { value: 'milestone', label: 'Learning Milestone' },
];

export const PortfolioPage: React.FC = () => {
  const { state, addPortfolioItem, updatePortfolioItem, deletePortfolioItem } = useCareerOS();
  const [previewMode, setPreviewMode] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);

  const [type, setType] = useState<PortfolioItemType>('project');
  const [title, setTitle] = useState('');
  const [org, setOrg] = useState('');
  const [date, setDate] = useState('2026-12');
  const [description, setDescription] = useState('');
  const [tagsText, setTagsText] = useState('');

  const openNewForm = () => {
    setEditingItem(null);
    setType('project');
    setTitle('');
    setOrg('');
    setDate('2026-12');
    setDescription('');
    setTagsText('');
    setShowForm(true);
  };

  const openEditForm = (item: PortfolioItem) => {
    setEditingItem(item);
    setType(item.type);
    setTitle(item.title);
    setOrg(item.organizationOrContext);
    setDate(item.date);
    setDescription(item.description);
    setTagsText(item.tags.join(', '));
    setShowForm(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingItem) {
      updatePortfolioItem({
        ...editingItem,
        type,
        title: title.trim(),
        organizationOrContext: org.trim() || 'Independent',
        date,
        description: description.trim(),
        tags,
      });
    } else {
      addPortfolioItem({
        type,
        title: title.trim(),
        organizationOrContext: org.trim() || 'Independent',
        date,
        description: description.trim(),
        tags,
      });
    }
    setShowForm(false);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#153D36]">
            Proof of Growth
          </p>
          <h1 className="font-serif text-3xl font-semibold mt-1">Student Portfolio</h1>
          <p className="text-sm text-[#5C615A] mt-1">
            Document your projects, skills, certifications, competitions, and milestones over time.
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={() => setPreviewMode((p) => !p)}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-4 py-2.5 rounded-xl border cursor-pointer ${
              previewMode
                ? 'bg-[#153D36] text-[#F8F6EF] border-[#153D36]'
                : 'bg-[#F8F6EF] border-[#D9CFC0] text-[#252824]'
            }`}
          >
            <Eye className="w-4 h-4" />
            {previewMode ? 'Edit Mode' : 'Editorial Preview'}
          </button>
          <button
            onClick={openNewForm}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-4 py-2.5 rounded-xl bg-[#153D36] text-[#F8F6EF] hover:bg-[#1F534A] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Entry
          </button>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="bg-[#F8F6EF] border-2 border-[#153D36]/40 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold">
              {editingItem ? 'Edit Portfolio Entry' : 'Add Portfolio Entry'}
            </h2>
            <button onClick={() => setShowForm(false)} className="text-[#5C615A] cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSave} className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-[#5C615A] mb-1">Category</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as PortfolioItemType)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
              >
                {ITEM_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C615A] mb-1">Date (YYYY-MM)</label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5C615A] mb-1">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Campus Transit Delay Analysis"
                className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C615A] mb-1">
                Organization / Context
              </label>
              <input
                type="text"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                placeholder="e.g., Personal Project, University Lab"
                className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C615A] mb-1">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Python, Statistics, Visualization"
                className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5C615A] mb-1">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What did you build, learn, or achieve?"
                className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-xl border border-[#D9CFC0] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#153D36] text-[#F8F6EF] text-xs font-medium cursor-pointer"
              >
                Save Entry
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Editorial Preview Header */}
      {previewMode && (
        <div className="bg-[#153D36] text-[#F8F6EF] rounded-3xl p-7 space-y-2">
          <p className="text-xs uppercase tracking-wider text-[#A8B7A0]">Student Dossier</p>
          <h2 className="font-serif text-3xl font-semibold">{state.profile?.name}</h2>
          <p className="text-sm text-[#DCE3D7]">
            {state.profile?.currentClassOrYear} · {state.profile?.country} ·{' '}
            {state.gamification.xp} XP ({state.portfolio.length} verified entries)
          </p>
        </div>
      )}

      {/* Portfolio Items */}
      {state.portfolio.length === 0 ? (
        <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-10 text-center space-y-3">
          <Briefcase className="w-8 h-8 text-[#153D36] mx-auto" />
          <h3 className="font-serif text-xl font-semibold">Your portfolio is ready for its first entry</h3>
          <p className="text-xs text-[#5C615A] max-w-md mx-auto">
            Add a school project, technical skill, online course, or competition to start building
            visible proof of your growth.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {state.portfolio.map((item) => (
            <div
              key={item.id}
              className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-5 flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#DCE3D7] text-[#153D36] font-medium capitalize">
                    {item.type}
                  </span>
                  <span className="text-[#5C615A]">{item.date}</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#252824]">{item.title}</h3>
                <p className="text-xs text-[#C78368] font-medium mt-0.5">
                  {item.organizationOrContext}
                </p>
                <p className="text-xs text-[#5C615A] mt-2 leading-relaxed">{item.description}</p>
                {item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {item.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-[#E9E2D5] text-[#252824]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {!previewMode && (
                <div className="pt-3 border-t border-[#D9CFC0]/80 flex justify-end gap-2">
                  <button
                    onClick={() => openEditForm(item)}
                    className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-[#D9CFC0] hover:bg-[#E9E2D5] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => deletePortfolioItem(item.id)}
                    className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-[#D9CFC0] text-[#9E5A40] hover:bg-[#F3E5DE] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

