import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  Fuel,
  Gauge,
  MapPin,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ROYAL_ENFIELD_MODELS,
  SERVICE_CENTERS,
  SERVICE_SCHEDULE,
  TCLOCS_CHECKLIST,
} from '../data/models';
import { KBCategory, KnowledgeArticle } from '../types';

type KBSubTab = 'models' | 'guides' | 'maintenance' | 'dealers';

export const KnowledgeBaseView: React.FC = () => {
  const { kbArticles, currentRole, addKBArticle, deleteKBArticle, pushToast } = useApp();

  const [subTab, setSubTab] = useState<KBSubTab>('models');
  const [engineFilter, setEngineFilter] = useState<'all' | '450cc Sherpa' | '650cc Twin' | '350cc J-Series'>('all');
  const [guideSearch, setGuideSearch] = useState('');
  const [guideCategory, setGuideCategory] = useState<'ทั้งหมด' | KBCategory>('ทั้งหมด');
  const [expandedGuideId, setExpandedGuideId] = useState<string | null>(kbArticles[0]?.id ?? null);

  // Interactive Pre-Ride T-CLOCS Checklist State
  const [checkedIds, setCheckedIds] = useState<string[]>(['tires', 'oil']);

  // Admin Add Article Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState<KBCategory>('การดูแลรักษา');
  const [newApplies, setNewApplies] = useState('Himalayan 450, ทุกรุ่น');
  const [newDiff, setNewDiff] = useState<KnowledgeArticle['difficulty']>('พื้นฐาน');
  const [newSummary, setNewSummary] = useState('');
  const [newStepsText, setNewStepsText] = useState('');
  const [newProTip, setNewProTip] = useState('');

  const filteredModels = useMemo(() => {
    if (engineFilter === 'all') return ROYAL_ENFIELD_MODELS;
    return ROYAL_ENFIELD_MODELS.filter((m) => m.engineFamily === engineFilter);
  }, [engineFilter]);

  const filteredGuides = useMemo(() => {
    const q = guideSearch.trim().toLowerCase();
    return kbArticles.filter((a) => {
      if (guideCategory !== 'ทั้งหมด' && a.category !== guideCategory) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.appliesTo.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [kbArticles, guideCategory, guideSearch]);

  const toggleChecklist = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      if (next.length === TCLOCS_CHECKLIST.length) {
        pushToast('เช็กรถครบ 100% ตามมาตรฐาน T-CLOCS พร้อมออกเดินทางปลอดภัยครับ!', 'success');
      }
      return next;
    });
  };

  const handlePublishKB = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) return;
    const steps = newStepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const ok = addKBArticle({
      title: newTitle.trim(),
      category: newCat,
      appliesTo: newApplies
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      difficulty: newDiff,
      readMinutes: Math.max(3, steps.length + 1),
      summary: newSummary.trim(),
      steps: steps.length > 0 ? steps : ['ตรวจสอบคู่มือประจำรถและดำเนินการตามขั้นตอนมาตรฐาน Royal Enfield'],
      proTip: newProTip.trim() || 'บันทึกข้อมูลการซ่อมบำรุงลงในสมุดเช็คระยะทุกครั้ง',
    });
    if (ok) {
      setShowAddModal(false);
      setNewTitle('');
      setNewSummary('');
      setNewStepsText('');
      setNewProTip('');
    }
  };

  const readinessPct = Math.round((checkedIds.length / TCLOCS_CHECKLIST.length) * 100);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="text-xs font-display uppercase tracking-widest text-[#DA291C] font-bold">
            ROYAL ENFIELD THAILAND KNOWLEDGE BASE
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-0.5">
            คลังความรู้สำหรับคนรักรถ Royal Enfield
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            รวมสเปกรถทุกรุ่นในไทย คู่มือแต่งทัวร์ริ่ง ตารางเช็คระยะ Checklist เช็กรถก่อนออกทริป และศูนย์บริการแนะนำ
          </p>
        </div>

        {currentRole === 'admin' && (
          <button
            type="button"
            onClick={() => {
              setSubTab('guides');
              setShowAddModal(true);
            }}
            className="re-btn-primary px-4 py-2 rounded-sm text-xs sm:text-sm flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            เพิ่มบทความคลังความรู้ (Admin)
          </button>
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar border-b border-[#262626] pb-2">
        {[
          { id: 'models' as KBSubTab, label: 'สเปก & ไลน์อัพรถไทย', icon: <Gauge className="w-4 h-4" /> },
          { id: 'guides' as KBSubTab, label: `คู่มือ & เทคนิค (${kbArticles.length})`, icon: <BookOpen className="w-4 h-4" /> },
          { id: 'maintenance' as KBSubTab, label: 'ตารางเช็คระยะ & T-CLOCS', icon: <Wrench className="w-4 h-4" /> },
          { id: 'dealers' as KBSubTab, label: 'ศูนย์บริการ & อู่นอกแนะนำ', icon: <MapPin className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-3.5 py-2 rounded-sm text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap border transition ${
              subTab === tab.id
                ? 'bg-[#DA291C] text-white border-[#DA291C]'
                : 'bg-[#141414] text-zinc-300 border-[#2B2B2B] hover:border-zinc-500'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Royal Enfield Thailand Model Specs */}
      {subTab === 'models' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {(['all', '450cc Sherpa', '650cc Twin', '350cc J-Series'] as const).map((fam) => (
                <button
                  key={fam}
                  type="button"
                  onClick={() => setEngineFilter(fam)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xs border whitespace-nowrap transition ${
                    engineFilter === fam
                      ? 'bg-[#C9A45C] text-black border-[#C9A45C]'
                      : 'bg-[#141414] text-zinc-300 border-[#2B2B2B] hover:text-white'
                  }`}
                >
                  {fam === 'all' ? 'ทุกรุ่นในไทย' : fam}
                </button>
              ))}
            </div>
            <span className="text-xs text-zinc-400">
              แสดง {filteredModels.length} รุ่น • อ้างอิงไลน์อัพ Royal Enfield Thailand
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredModels.map((model) => {
              const estTankRange = Math.round(model.tankCapacityL * model.avgKmPerLiter);
              return (
                <div
                  key={model.id}
                  className="bg-[#141414] border border-[#282828] hover:border-[#DA291C]/70 rounded-sm overflow-hidden transition flex flex-col justify-between"
                >
                  <div>
                    <div className="px-4 py-3.5 bg-gradient-to-r from-black via-[#161616] to-[#1D1212] border-b border-[#252525] flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-display font-bold uppercase tracking-wider px-2 py-0.5 rounded-xs bg-[#222222] text-[#C9A45C] border border-[#343434]">
                            {model.engineFamily}
                          </span>
                          {model.goatNickname && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-xs bg-[#DA291C]/20 text-[#ff786e] border border-[#DA291C]/40">
                              {model.goatNickname}
                            </span>
                          )}
                        </div>
                        <h2 className="text-lg sm:text-xl font-display font-extrabold text-white mt-1.5 uppercase tracking-wide">
                          {model.name}
                        </h2>
                        <p className="text-xs text-zinc-400 mt-0.5">{model.thaiTagline}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] text-zinc-500">ราคาอ้างอิงไทย</div>
                        <div className="text-xs sm:text-sm font-bold text-[#ff786e]">{model.priceThb}</div>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono-num">
                        <div className="bg-[#0C0C0C] border border-[#232323] rounded-xs p-2">
                          <div className="text-[10px] text-zinc-500">ความสูงเบาะ</div>
                          <div className="text-xs font-bold text-white">{model.seatHeightMm} มม.</div>
                        </div>
                        <div className="bg-[#0C0C0C] border border-[#232323] rounded-xs p-2">
                          <div className="text-[10px] text-zinc-500">ใต้ท้องรถ</div>
                          <div className="text-xs font-bold text-[#C9A45C]">{model.groundClearanceMm} มม.</div>
                        </div>
                        <div className="bg-[#0C0C0C] border border-[#232323] rounded-xs p-2">
                          <div className="text-[10px] text-zinc-500">ความจุถัง</div>
                          <div className="text-xs font-bold text-sky-400">{model.tankCapacityL} ลิตร</div>
                        </div>
                        <div className="bg-[#0C0C0C] border border-[#232323] rounded-xs p-2">
                          <div className="text-[10px] text-zinc-500">วิ่งได้/ถัง</div>
                          <div className="text-xs font-bold text-emerald-400">~{estTankRange} กม.</div>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-zinc-300 bg-[#0F0F0F] border border-[#232323] rounded-xs p-3">
                        <div>
                          <span className="text-zinc-500">เครื่องยนต์:</span> {model.displacement} • {model.horsepower} / {model.torque}
                        </div>
                        <div>
                          <span className="text-zinc-500">น้ำมันเครื่องแนะนำ:</span> {model.oilSpec}
                        </div>
                        <div>
                          <span className="text-zinc-500">ลมยางมาตรฐาน:</span> {model.tirePressurePsi}
                        </div>
                        <div>
                          <span className="text-zinc-500">น้ำหนักตัวรถ:</span> {model.kerbWeightKg} กก. (เฉลี่ย ~{model.avgKmPerLiter} กม./ลิตร)
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {model.bestFor.map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] px-2 py-0.5 rounded-xs bg-[#1C1C1C] text-zinc-200 border border-[#2E2E2E]"
                          >
                            ✓ {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Deep Knowledge Guides */}
      {subTab === 'guides' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={guideSearch}
                onChange={(e) => setGuideSearch(e.target.value)}
                placeholder="ค้นหาคู่มือ เช่น Tripper Dash, แต่ง Himalayan 450, Engine Brake, สตาร์ทไม่ติด..."
                className="w-full bg-[#141414] border border-[#2E2E2E] focus:border-[#DA291C] rounded-xs pl-9 pr-3 py-2 text-xs sm:text-sm text-white outline-none"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {(['ทั้งหมด', 'การดูแลรักษา', 'แนวทางแต่งทัวร์ริ่ง', 'เทคนิคขี่ทางเขา', 'แก้ปัญหาเฉพาะหน้า'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGuideCategory(cat)}
                    className={`px-3 py-2 text-xs font-medium rounded-xs border whitespace-nowrap transition ${
                      guideCategory === cat
                        ? 'bg-[#DA291C] text-white border-[#DA291C]'
                        : 'bg-[#141414] text-zinc-300 border-[#2C2C2C]'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-3">
            {filteredGuides.map((article) => {
              const expanded = expandedGuideId === article.id;
              return (
                <article
                  key={article.id}
                  className="bg-[#141414] border border-[#282828] rounded-sm overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedGuideId(expanded ? null : article.id)}
                    className="w-full text-left p-4 sm:p-5 flex items-start justify-between gap-3 hover:bg-[#191919] transition"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded-xs bg-[#DA291C]/20 text-[#ff786e] border border-[#DA291C]/40 font-semibold">
                          {article.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-xs bg-[#1E1E1E] text-[#C9A45C] border border-[#303030]">
                          {article.difficulty}
                        </span>
                        <span className="flex items-center gap-1 text-zinc-400">
                          <Clock className="w-3 h-3" /> อ่าน {article.readMinutes} นาที
                        </span>
                        {article.verified && (
                          <span className="flex items-center gap-0.5 text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" /> ตรวจทานโดยช่าง/Admin
                          </span>
                        )}
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-white">{article.title}</h3>
                      <p className="text-xs sm:text-sm text-zinc-400">{article.summary}</p>
                    </div>
                    <div className="shrink-0 text-zinc-400 pt-1">
                      {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </button>

                  {expanded && (
                    <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-[#242424] bg-[#0F0F0F] space-y-4">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="text-zinc-500">ใช้ได้กับรุ่น:</span>
                        {article.appliesTo.map((m) => (
                          <span
                            key={m}
                            className="px-2 py-0.5 bg-[#1B1B1B] border border-[#2F2F2F] rounded-xs text-zinc-200"
                          >
                            {m}
                          </span>
                        ))}
                      </div>

                      <div className="space-y-2.5">
                        {article.steps.map((step, i) => (
                          <div
                            key={i}
                            className="bg-[#161616] border-l-2 border-[#DA291C] px-3.5 py-2.5 text-xs sm:text-sm text-zinc-200 leading-relaxed"
                          >
                            {step}
                          </div>
                        ))}
                      </div>

                      <div className="bg-[#1C170D] border border-[#C9A45C]/45 rounded-xs p-3.5 text-xs sm:text-sm text-[#f3dba0] flex items-start gap-2.5">
                        <Sparkles className="w-4 h-4 text-[#C9A45C] shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-[#C9A45C]">Pro Tip จากชาว #เด็กเลี้ยงแพะ: </strong>
                          {article.proTip}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1">
                        <span>
                          เขียนโดย {article.authorName} • อัปเดตล่าสุด {article.updatedAt}
                        </span>
                        {currentRole === 'admin' && (
                          <button
                            type="button"
                            onClick={() => deleteKBArticle(article.id)}
                            className="text-red-400 hover:text-red-300 flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> ลบบทความนี้
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Service Schedule + Interactive Pre-Ride T-CLOCS Checklist */}
      {subTab === 'maintenance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Maintenance Schedule */}
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#DA291C]" />
              ตารางเช็คระยะมาตรฐาน Royal Enfield (350 / 450 / 650cc)
            </h2>
            {SERVICE_SCHEDULE.map((item) => (
              <div
                key={item.km}
                className="bg-[#141414] border border-[#282828] rounded-sm p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-[#DA291C] text-white font-display font-bold text-xs rounded-xs">
                      {item.km}
                    </span>
                    <h3 className="font-bold text-sm sm:text-base text-white">{item.label}</h3>
                  </div>
                  <span className="text-xs font-semibold text-[#C9A45C] font-mono-num">
                    งบประมาณ {item.estimatedCostThb}
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm text-zinc-300">
                  {item.tasks.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <span className="text-[#DA291C] mt-0.5">•</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
                <div className="text-[11px] text-amber-300/90 bg-amber-950/30 border border-amber-700/30 rounded-xs px-3 py-1.5">
                  หมายเหตุ: {item.criticalNote}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Pre-Ride Checklist */}
          <div className="lg:col-span-5">
            <div className="bg-[#141414] border border-[#2C2C2C] rounded-sm p-4 sm:p-5 space-y-4 sticky top-28 xl:top-20">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-display uppercase tracking-widest text-[#C9A45C] font-bold">
                    PRE-RIDE SAFETY CHECKLIST
                  </span>
                  <span className="text-xs font-mono-num font-bold text-white">{readinessPct}% พร้อม</span>
                </div>
                <h2 className="text-lg font-bold text-white mt-1">เช็กรถก่อนล้อหมุน (T-CLOCS)</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  กดติ๊กทีละข้อเพื่อตรวจความพร้อมรถก่อนออกทริปขึ้นดอย (ใช้งานได้ทั้ง Guest และสมาชิก)
                </p>
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden mt-3">
                  <div
                    className={`h-full transition-all duration-300 ${
                      readinessPct === 100 ? 'bg-emerald-500' : 'bg-[#DA291C]'
                    }`}
                    style={{ width: `${readinessPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                {TCLOCS_CHECKLIST.map((item) => {
                  const checked = checkedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleChecklist(item.id)}
                      className={`w-full text-left p-3 rounded-xs border flex items-start gap-3 transition ${
                        checked
                          ? 'bg-emerald-950/25 border-emerald-700/50'
                          : 'bg-[#0E0E0E] border-[#262626] hover:border-zinc-500'
                      }`}
                    >
                      <div className="pt-0.5 shrink-0">
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Square className="w-4 h-4 text-zinc-500" />
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                          <span className="w-5 h-5 inline-flex items-center justify-center rounded-xs bg-[#DA291C]/20 text-[#ff786e] font-display text-[11px]">
                            {item.code}
                          </span>
                          <span className={checked ? 'line-through text-zinc-400' : ''}>{item.title}</span>
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-relaxed">{item.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setCheckedIds([])}
                className="w-full py-2 text-xs font-semibold text-zinc-400 hover:text-white bg-[#1B1B1B] border border-[#2C2C2C] rounded-xs"
              >
                รีเซ็ต Checklist ใหม่
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Service Centers & Trusted Biker Mechanics */}
      {subTab === 'dealers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SERVICE_CENTERS.map((sc) => (
            <div
              key={sc.id}
              className="bg-[#141414] border border-[#282828] rounded-sm p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-xs border ${
                      sc.type.includes('อย่างเป็นทางการ')
                        ? 'bg-[#DA291C]/20 text-[#ff786e] border-[#DA291C]/40'
                        : 'bg-[#C9A45C]/20 text-[#e8ca85] border-[#C9A45C]/40'
                    }`}
                  >
                    {sc.type}
                  </span>
                  <span className="text-[11px] text-zinc-400">{sc.region}</span>
                </div>
                <h3 className="text-base font-bold text-white">{sc.name}</h3>
                <p className="text-xs text-zinc-400 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#DA291C] shrink-0 mt-0.5" />
                  <span>{sc.address}</span>
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {sc.specialties.map((s) => (
                    <span
                      key={s}
                      className="text-[10px] px-2 py-0.5 rounded-xs bg-[#1C1C1C] text-zinc-300 border border-[#2D2D2D]"
                    >
                      • {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#242424] flex items-center justify-between text-xs">
                <span className="text-zinc-400">{sc.openHours}</span>
                <span className="text-[#C9A45C] font-semibold flex items-center gap-1 font-mono-num">
                  <Phone className="w-3.5 h-3.5" /> {sc.phone}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Admin Add Knowledge Base Article Modal */}
      {showAddModal && currentRole === 'admin' && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#141414] border border-[#303030] rounded-sm overflow-hidden shadow-2xl my-auto">
            <div className="px-5 py-4 bg-black/80 border-b border-[#262626] flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-bold">
                <ShieldCheck className="w-4 h-4 text-[#DA291C]" />
                เพิ่มบทความคลังความรู้ Royal Enfield
              </div>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handlePublishKB} className="p-5 space-y-3 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-xs text-zinc-300 mb-1">ชื่อบทความ *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="เช่น คู่มือตั้งความตึงโซ่ Himalayan 450 ฉบับพกพา"
                  className="w-full bg-[#0C0C0C] border border-[#323232] focus:border-[#DA291C] rounded-xs px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">หมวดหมู่</label>
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as KBCategory)}
                    className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-sm text-white outline-none"
                  >
                    <option value="การดูแลรักษา">การดูแลรักษา</option>
                    <option value="แนวทางแต่งทัวร์ริ่ง">แนวทางแต่งทัวร์ริ่ง</option>
                    <option value="เทคนิคขี่ทางเขา">เทคนิคขี่ทางเขา</option>
                    <option value="แก้ปัญหาเฉพาะหน้า">แก้ปัญหาเฉพาะหน้า</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">ระดับความยาก</label>
                  <select
                    value={newDiff}
                    onChange={(e) => setNewDiff(e.target.value as KnowledgeArticle['difficulty'])}
                    className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-sm text-white outline-none"
                  >
                    <option value="พื้นฐาน">พื้นฐาน</option>
                    <option value="ระดับกลาง">ระดับกลาง</option>
                    <option value="ช่าง/สายลุย">ช่าง/สายลุย</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-zinc-300 mb-1">รุ่นที่รองรับ (คั่นด้วยจุลภาค)</label>
                <input
                  type="text"
                  value={newApplies}
                  onChange={(e) => setNewApplies(e.target.value)}
                  className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-300 mb-1">สรุปย่อ *</label>
                <textarea
                  rows={2}
                  required
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-300 mb-1">ขั้นตอน / เนื้อหา (ขึ้นบรรทัดใหม่ต่อ 1 ข้อ)</label>
                <textarea
                  rows={4}
                  value={newStepsText}
                  onChange={(e) => setNewStepsText(e.target.value)}
                  placeholder={'1. ขั้นตอนแรก...\n2. ขั้นตอนที่สอง...'}
                  className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-300 mb-1">Pro Tip แนะนำพิเศษ</label>
                <input
                  type="text"
                  value={newProTip}
                  onChange={(e) => setNewProTip(e.target.value)}
                  className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <button type="submit" className="w-full re-btn-primary py-2.5 rounded-sm text-sm">
                เผยแพร่ลงคลังความรู้
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
