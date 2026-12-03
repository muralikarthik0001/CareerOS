import React, { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Info, MapPin, Search } from 'lucide-react';
import { SAMPLE_OPPORTUNITIES } from '../data/opportunities';
import { OpportunityCategory } from '../types';
import { useCareerOS } from '../context/CareerOSContext';

const CATEGORIES: ('All' | OpportunityCategory | 'Saved')[] = [
  'All',
  'Internships',
  'Scholarships',
  'Hackathons',
  'Workshops',
  'Online Courses',
  'Competitions',
  'Events',
  'Saved',
];

export const OpportunitiesPage: React.FC = () => {
  const { state, toggleSaveOpportunity } = useCareerOS();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | OpportunityCategory | 'Saved'>('All');

  const filtered = useMemo(() => {
    return SAMPLE_OPPORTUNITIES.filter((opp) => {
      if (category === 'Saved' && !state.savedOpportunityIds.includes(opp.id)) return false;
      if (category !== 'All' && category !== 'Saved' && opp.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${opp.title} ${opp.organization} ${opp.summary} ${opp.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, search, state.savedOpportunityIds]);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#153D36]">
          Discovery & Next Steps
        </p>
        <h1 className="font-serif text-3xl font-semibold mt-1">Opportunities Hub</h1>
        <p className="text-sm text-[#5C615A] mt-1">
          Explore internships, scholarships, hackathons, workshops, and open courses.
        </p>
      </div>

      {/* Honest Sample Listing Notice */}
      <div className="bg-[#E9E2D5]/55 border border-[#D9CFC0] rounded-2xl px-4 py-3 text-xs text-[#5C615A] flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#153D36] shrink-0 mt-0.5" />
        <span>
          <strong>Prototype Listings Notice:</strong> Listings marked <em>Sample</em> are
          illustrative examples to demonstrate filtering, eligibility matching, and saving—not live
          applications. Verified public educational portals are linked where genuinely available.
        </span>
      </div>

      {/* Search & Category Filters */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#5C615A] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search opportunities by keyword, skill, or topic..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D9CFC0] bg-white/70 text-sm focus:outline-none focus:border-[#153D36]"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`text-xs px-3 py-1.5 rounded-full border cursor-pointer transition-colors ${
              category === cat
                ? 'bg-[#153D36] text-[#F8F6EF] border-[#153D36]'
                : 'bg-[#F8F6EF] border-[#D9CFC0] text-[#5C615A] hover:bg-[#E9E2D5]'
            }`}
          >
            {cat}
            {cat === 'Saved' ? ` (${state.savedOpportunityIds.length})` : ''}
          </button>
        ))}
      </div>

      {/* Listings */}
      {filtered.length === 0 ? (
        <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-8 text-center text-sm text-[#5C615A]">
          No opportunities match your current search or filter.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((opp) => {
            const saved = state.savedOpportunityIds.includes(opp.id);
            return (
              <div
                key={opp.id}
                className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#DCE3D7] text-[#153D36] font-medium">
                      {opp.category}
                    </span>
                    <button
                      onClick={() => toggleSaveOpportunity(opp.id)}
                      className={`inline-flex items-center gap-1 text-xs cursor-pointer ${
                        saved ? 'text-[#C78368] font-medium' : 'text-[#5C615A]'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                      {saved ? 'Saved' : 'Save'}
                    </button>
                  </div>

                  <h3 className="font-serif text-lg font-semibold text-[#252824]">{opp.title}</h3>
                  <p className="text-xs font-medium text-[#153D36]">{opp.organization}</p>

                  <div className="flex flex-wrap gap-3 text-[11px] text-[#5C615A]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {opp.location} ({opp.mode})
                    </span>
                  </div>

                  <p className="text-xs text-[#252824] leading-relaxed">{opp.summary}</p>
                  <p className="text-[11px] text-[#5C615A]">
                    <strong>Eligibility:</strong> {opp.eligibility}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#D9CFC0]/80 flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#5C615A] italic">{opp.sampleNote}</span>
                  {opp.referenceUrl && (
                    <a
                      href={opp.referenceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#153D36] hover:underline shrink-0"
                    >
                      Official Portal <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

