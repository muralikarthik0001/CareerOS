import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Check,
  Columns,
  Compass,
  ExternalLink,
  GitBranch,
  Info,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CAREER_PATHWAYS } from '../data/careers';
import { useCareerOS } from '../context/CareerOSContext';
import { CareerPathway } from '../types';

export const CareerNavigatorPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    state,
    toggleSaveCareer,
    markCareerExplored,
    toggleCompareCareer,
    askMentor,
  } = useCareerOS();

  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [showCompare, setShowCompare] = useState(false);

  const initialFocus = searchParams.get('focus');
  const [selectedId, setSelectedId] = useState<string>(
    initialFocus && CAREER_PATHWAYS.some((c) => c.id === initialFocus)
      ? initialFocus
      : CAREER_PATHWAYS[0].id
  );

  useEffect(() => {
    if (selectedId) {
      markCareerExplored(selectedId);
    }
  }, [selectedId, markCareerExplored]);

  const allSubjects = useMemo(() => {
    const set = new Set<string>();
    CAREER_PATHWAYS.forEach((c) => c.subjectTags.forEach((s) => set.add(s)));
    return ['All', ...Array.from(set).sort()];
  }, []);

  const filteredCareers = useMemo(() => {
    return CAREER_PATHWAYS.filter((c) => {
      if (savedOnly && !state.savedCareerIds.includes(c.id)) return false;
      if (subjectFilter !== 'All' && !c.subjectTags.includes(subjectFilter)) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${c.title} ${c.category} ${c.overview} ${c.subjectTags.join(' ')} ${c.interestTags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, savedOnly, state.savedCareerIds, subjectFilter]);

  const selectedCareer: CareerPathway =
    CAREER_PATHWAYS.find((c) => c.id === selectedId) || CAREER_PATHWAYS[0];

  const comparedCareers = CAREER_PATHWAYS.filter((c) =>
    state.compareCareerIds.includes(c.id)
  );

  const isSaved = state.savedCareerIds.includes(selectedCareer.id);
  const isCompared = state.compareCareerIds.includes(selectedCareer.id);

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#153D36]">
            Multi-Branch Exploration Engine
          </p>
          <h1 className="font-serif text-3xl font-semibold mt-1">Career Navigator</h1>
          <p className="text-sm text-[#5C615A] mt-1">
            Trace <strong className="text-[#252824]">Interests → Subjects → Choices → Degrees → Skills → Careers</strong>. Adapted for{' '}
            {state.profile?.country || 'your region'}.
          </p>
        </div>

        <button
          onClick={() => setShowCompare((s) => !s)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
            showCompare
              ? 'bg-[#153D36] text-[#F8F6EF] border-[#153D36]'
              : 'bg-[#F8F6EF] text-[#252824] border-[#D9CFC0] hover:bg-[#E9E2D5]'
          }`}
        >
          <Columns className="w-4 h-4" />
          Compare Pathways ({comparedCareers.length}/3)
        </button>
      </div>

      {/* Accuracy Notice */}
      <div className="bg-[#E9E2D5]/55 border border-[#D9CFC0] rounded-2xl px-4 py-3 text-xs text-[#5C615A] flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#153D36] shrink-0 mt-0.5" />
        <span>
          <strong>Guidance & Accuracy Note:</strong> Entrance exams, timelines, and salary ranges
          shown here are <em>illustrative and indicative</em> for exploration. Always verify official
          admission rules and dates on institutional portals.
        </span>
      </div>

      {/* Side-by-Side Comparison Panel */}
      {showCompare && (
        <div className="bg-[#F8F6EF] border-2 border-[#153D36]/30 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold">Side-by-Side Career Comparison</h2>
            <button
              onClick={() => setShowCompare(false)}
              className="p-1 text-[#5C615A] hover:text-[#252824] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {comparedCareers.length < 2 ? (
            <p className="text-sm text-[#5C615A]">
              Select at least 2 pathways using the <strong>“Add to Compare”</strong> button on any
              career below to compare degrees, skills, entrance routes, and indicative outcomes.
            </p>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              {comparedCareers.map((c) => (
                <div
                  key={c.id}
                  className="bg-[#E9E2D5]/35 border border-[#D9CFC0] rounded-xl p-4 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-base font-semibold text-[#153D36]">
                      {c.title}
                    </h3>
                    <button
                      onClick={() => toggleCompareCareer(c.id)}
                      className="text-[#5C615A] hover:text-[#252824] cursor-pointer"
                      aria-label="Remove from comparison"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div>
                    <p className="font-semibold text-[#252824]">Relevant Subjects</p>
                    <p className="text-[#5C615A]">{c.subjectTags.join(', ')}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#252824]">Degree Options</p>
                    <p className="text-[#5C615A]">{c.degreeOptions.slice(0, 2).join(' · ')}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#252824]">Core Skills</p>
                    <p className="text-[#5C615A]">{c.requiredSkills.slice(0, 3).join(', ')}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#252824]">Indicative Entry Range</p>
                    <p className="text-[#5C615A]">
                      {c.indicativeSalary[0]?.entry || 'Varies by region'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Search & Subject Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5C615A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by subject, interest, or role (e.g., Mathematics, Design, AI)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D9CFC0] bg-white/70 text-sm focus:outline-none focus:border-[#153D36]"
          />
        </div>
        <button
          onClick={() => setSavedOnly((s) => !s)}
          className={`px-4 py-2.5 rounded-xl text-xs font-medium border cursor-pointer ${
            savedOnly
              ? 'bg-[#153D36] text-[#F8F6EF] border-[#153D36]'
              : 'bg-[#F8F6EF] border-[#D9CFC0] text-[#252824]'
          }`}
        >
          Saved ({state.savedCareerIds.length})
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {allSubjects.map((subj) => (
          <button
            key={subj}
            onClick={() => setSubjectFilter(subj)}
            className={`text-xs px-3 py-1.5 rounded-full border cursor-pointer transition-colors ${
              subjectFilter === subj
                ? 'bg-[#153D36] text-[#F8F6EF] border-[#153D36]'
                : 'bg-[#F8F6EF] border-[#D9CFC0] text-[#5C615A] hover:bg-[#E9E2D5]'
            }`}
          >
            {subj}
          </button>
        ))}
      </div>

      {/* Main Split View: Branches List + Detailed Pathway Explorer */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 space-y-3">
          {filteredCareers.length === 0 ? (
            <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-6 text-center text-sm text-[#5C615A]">
              No career branches match your filter.
            </div>
          ) : (
            filteredCareers.map((career) => {
              const active = career.id === selectedCareer.id;
              const saved = state.savedCareerIds.includes(career.id);
              return (
                <button
                  key={career.id}
                  onClick={() => setSelectedId(career.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#153D36] text-[#F8F6EF] border-[#153D36] shadow-sm'
                      : 'bg-[#F8F6EF] border-[#D9CFC0] hover:bg-[#E9E2D5]/55'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[11px] font-medium ${
                        active ? 'text-[#A8B7A0]' : 'text-[#153D36]'
                      }`}
                    >
                      {career.category}
                    </span>
                    {saved && (
                      <Bookmark
                        className={`w-3.5 h-3.5 ${
                          active ? 'text-[#C78368] fill-[#C78368]' : 'text-[#C78368] fill-[#C78368]'
                        }`}
                      />
                    )}
                  </div>
                  <h3 className="font-serif text-lg font-semibold leading-snug">{career.title}</h3>
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {career.subjectTags.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className={`text-[10px] px-2 py-0.5 rounded-full ${
                          active
                            ? 'bg-[#F8F6EF]/15 text-[#F8F6EF]'
                            : 'bg-[#E9E2D5] text-[#252824]'
                        }`}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detailed Pathway */}
        <div className="lg:col-span-8 bg-[#F8F6EF] border border-[#D9CFC0] rounded-3xl p-6 sm:p-8 space-y-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D9CFC0] pb-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C78368]">
                {selectedCareer.category}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">
                {selectedCareer.title}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => toggleSaveCareer(selectedCareer.id)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-xl border cursor-pointer ${
                  isSaved
                    ? 'bg-[#F3E5DE] border-[#C78368] text-[#9E5A40]'
                    : 'border-[#D9CFC0] hover:bg-[#E9E2D5]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved' : 'Save Path'}
              </button>
              <button
                onClick={() => toggleCompareCareer(selectedCareer.id)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-xl border cursor-pointer ${
                  isCompared
                    ? 'bg-[#153D36] text-[#F8F6EF] border-[#153D36]'
                    : 'border-[#D9CFC0] hover:bg-[#E9E2D5]'
                }`}
              >
                {isCompared ? <Check className="w-3.5 h-3.5" /> : <Columns className="w-3.5 h-3.5" />}
                {isCompared ? 'In Compare' : 'Add to Compare'}
              </button>
            </div>
          </div>

          {/* Overview & Why Match */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-[#E9E2D5]/40 rounded-2xl p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5C615A] mb-1">
                Pathway Overview
              </p>
              <p className="text-sm text-[#252824] leading-relaxed">{selectedCareer.overview}</p>
            </div>
            <div className="bg-[#DCE3D7]/45 rounded-2xl p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#153D36] mb-1">
                Why This May Match You
              </p>
              <p className="text-sm text-[#252824] leading-relaxed">{selectedCareer.whyMatch}</p>
            </div>
          </div>

          {/* Interactive Progression Diagram */}
          <div>
            <h3 className="font-serif text-lg font-semibold mb-3 flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-[#153D36]" /> Progression Map
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {selectedCareer.journeyMap.map((node, i) => (
                <div
                  key={node.step}
                  className="bg-white/60 border border-[#D9CFC0] rounded-xl p-3.5 relative"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#153D36] mb-1">
                    <span>{i + 1}. {node.step}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#252824]">{node.title}</p>
                  <p className="text-[11px] text-[#5C615A] mt-1">{node.details[0]}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Education, Degrees & Entrance Exams */}
          <div className="grid sm:grid-cols-2 gap-5 text-sm">
            <div className="space-y-3">
              <h3 className="font-serif text-lg font-semibold">Academic & Degree Routes</h3>
              <ul className="space-y-1.5 text-xs text-[#252824] list-disc pl-4">
                {selectedCareer.streamsAndCourses.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="text-xs text-[#5C615A] bg-[#E9E2D5]/50 p-3 rounded-xl">
                <strong>Eligibility note:</strong> {selectedCareer.eligibilityNote}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-serif text-lg font-semibold">Entrance & Admission Context</h3>
              {selectedCareer.entranceExams.map((ex) => (
                <div key={ex.region} className="bg-white/60 border border-[#D9CFC0] rounded-xl p-3 text-xs">
                  <p className="font-semibold text-[#153D36] mb-1">{ex.region}</p>
                  <p className="text-[#252824]">{ex.exams.join(' · ')}</p>
                  <p className="text-[11px] text-[#5C615A] mt-1 italic">{ex.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Skills, Projects & Roles */}
          <div className="grid sm:grid-cols-2 gap-5 text-xs">
            <div className="space-y-2">
              <h3 className="font-serif text-base font-semibold text-[#252824]">Required Skills</h3>
              <div className="flex flex-wrap gap-1.5">
                {selectedCareer.requiredSkills.map((sk) => (
                  <span key={sk} className="px-2.5 py-1 rounded-lg bg-[#DCE3D7]/60 text-[#153D36] font-medium">
                    {sk}
                  </span>
                ))}
              </div>
              <h3 className="font-serif text-base font-semibold text-[#252824] pt-3">
                Recommended Starter Projects
              </h3>
              <ul className="space-y-1.5 text-[#5C615A] list-disc pl-4">
                {selectedCareer.recommendedProjects.map((pr) => (
                  <li key={pr}>{pr}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-base font-semibold text-[#252824]">
                Potential Job Roles & Further Study
              </h3>
              <p className="text-[#252824]">{selectedCareer.potentialJobRoles.join(' · ')}</p>
              <p className="text-[#5C615A] pt-1">
                <strong>Further Education:</strong> {selectedCareer.furtherEducation.join(', ')}
              </p>
              <p className="text-[#5C615A] pt-1">
                <strong>Alternative Routes:</strong> {selectedCareer.alternativeRoutes.join(' · ')}
              </p>

              {selectedCareer.indicativeSalary.map((sal) => (
                <div key={sal.region} className="mt-3 p-3 rounded-xl bg-[#E9E2D5]/50 border border-[#D9CFC0]">
                  <p className="font-semibold text-[#252824]">
                    Indicative Compensation ({sal.region})
                  </p>
                  <p className="text-[#153D36] mt-0.5">
                    Entry: {sal.entry} · Mid: {sal.mid}
                  </p>
                  <p className="text-[11px] text-[#5C615A] mt-0.5 italic">{sal.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Next Steps & References */}
          <div className="border-t border-[#D9CFC0] pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#5C615A]">References</p>
              <div className="flex flex-wrap gap-3">
                {selectedCareer.references.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#153D36] hover:underline"
                  >
                    {ref.label} <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>

            <button
              onClick={async () => {
                await askMentor(
                  `Tell me how to prepare for ${selectedCareer.title} given my current stage (${state.profile?.educationalStage}) and favourite subjects.`
                );
                navigate('/app/mentor');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#153D36] text-[#F8F6EF] text-xs font-semibold hover:bg-[#1F534A] cursor-pointer shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              Ask AI Mentor About This Path
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

