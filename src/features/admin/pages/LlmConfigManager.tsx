import React, { useState, useEffect, useMemo } from 'react';
import {
    Cpu,
    Plus,
    Search,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Edit2,
    Trash2,
    Zap,
    Eye,
    EyeOff,
    Loader2,
    X,
    Workflow,
    ChefHat,
    Utensils,
    MessageSquare,
    Sparkles,
    Image as ImageIcon,
    Save,
} from 'lucide-react';
import {
    adminLlmService,
    type LLMConfigItem,
    type LLMScenarioItem,
} from '../api/adminLlmService';

const SCENARIO_ICONS: Record<string, React.ReactNode> = {
    recipe_generation: <ChefHat className="w-4 h-4 text-amber-600" />,
    recipe_details: <Utensils className="w-4 h-4 text-emerald-600" />,
    doctor_foody_chat: <MessageSquare className="w-4 h-4 text-blue-600" />,
    cuisine_essentials: <Sparkles className="w-4 h-4 text-purple-600" />,
    image_prompt: <ImageIcon className="w-4 h-4 text-rose-600" />,
};

const PROVIDER_PRESETS: Record<string, { label: string; model: string; baseUrl: string }> = {
    gemini: { label: 'Google Gemini', model: 'gemini-3.5-flash-lite', baseUrl: '' },
    ollama: { label: 'Ollama (Local)', model: 'mistral:latest', baseUrl: 'http://localhost:11434/api/chat' },
    openai: { label: 'OpenAI', model: 'gpt-4o-mini', baseUrl: 'https://api.openai.com/v1/chat/completions' },
    groq: { label: 'Groq', model: 'llama-3.3-70b-versatile', baseUrl: 'https://api.groq.com/openai/v1/chat/completions' },
    mistral: { label: 'Mistral Cloud', model: 'mistral-small-latest', baseUrl: 'https://api.mistral.ai/v1/chat/completions' },
    claude: { label: 'Anthropic Claude', model: 'claude-3-5-sonnet-latest', baseUrl: 'https://api.anthropic.com/v1/messages' },
    openrouter: { label: 'OpenRouter', model: 'openai/gpt-4o-mini', baseUrl: 'https://openrouter.ai/api/v1/chat/completions' },
    deepseek: { label: 'DeepSeek', model: 'deepseek-chat', baseUrl: 'https://api.deepseek.com/v1/chat/completions' },
};

const LlmConfigManager: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'providers' | 'scenarios'>('providers');
    const [configs, setConfigs] = useState<LLMConfigItem[]>([]);
    const [scenarios, setScenarios] = useState<LLMScenarioItem[]>([]);
    const [scenarioEdits, setScenarioEdits] = useState<
        Record<string, { providerId: number | null; temperature: number; maxTokens: number }>
    >({});
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingConfig, setEditingConfig] = useState<LLMConfigItem | null>(null);
    const [showApiKey, setShowApiKey] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [savingScenarios, setSavingScenarios] = useState(false);

    // Form state
    const [formName, setFormName] = useState('');
    const [formProviderType, setFormProviderType] = useState('gemini');
    const [formModelName, setFormModelName] = useState('gemini-2.5-flash');
    const [formBaseUrl, setFormBaseUrl] = useState('');
    const [formApiKey, setFormApiKey] = useState('');
    const [formTimeoutSeconds, setFormTimeoutSeconds] = useState<number>(600);
    const [formIsActive, setFormIsActive] = useState<boolean>(true);

    // Action states
    const [testingId, setTestingId] = useState<number | null>(null);
    const [activatingId, setActivatingId] = useState<number | null>(null);
    const [testResults, setTestResults] = useState<
        Record<number, { success: boolean; latencyMs?: number; message?: string }>
    >({});
    const [alertBanner, setAlertBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const showAlert = (type: 'success' | 'error', message: string) => {
        setAlertBanner({ type, message });
        setTimeout(() => setAlertBanner(null), 5000);
    };

    const loadData = async () => {
        setLoading(true);
        try {
            const [provRes, scenRes] = await Promise.all([
                adminLlmService.getConfigs(),
                adminLlmService.getScenarios(),
            ]);
            setConfigs(provRes.configs || []);
            const scens = scenRes.scenarios || [];
            setScenarios(scens);

            const editsMap: Record<string, { providerId: number | null; temperature: number; maxTokens: number }> = {};
            scens.forEach((s) => {
                editsMap[s.scenario] = {
                    providerId: s.providerId,
                    temperature: s.temperature ?? 0.3,
                    maxTokens: s.maxTokens ?? 2048,
                };
            });
            setScenarioEdits(editsMap);
        } catch (err: any) {
            showAlert('error', err?.message || 'Failed to load LLM configurations');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredConfigs = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return configs;
        return configs.filter(
            (c) =>
                c.name.toLowerCase().includes(q) ||
                c.providerType.toLowerCase().includes(q) ||
                c.modelName.toLowerCase().includes(q) ||
                (c.baseUrl || '').toLowerCase().includes(q)
        );
    }, [configs, searchQuery]);

    const openAddModal = () => {
        setEditingConfig(null);
        setFormName('');
        setFormProviderType('gemini');
        setFormModelName('gemini-2.5-flash');
        setFormBaseUrl('');
        setFormApiKey('');
        setFormTimeoutSeconds(600);
        setFormIsActive(true);
        setShowApiKey(false);
        setIsModalOpen(true);
    };

    const openEditModal = (item: LLMConfigItem) => {
        setEditingConfig(item);
        setFormName(item.name || '');
        setFormProviderType(item.providerType || 'gemini');
        setFormModelName(item.modelName || '');
        setFormBaseUrl(item.baseUrl || '');
        setFormApiKey(''); // the server never returns the stored key; blank keeps it
        setFormTimeoutSeconds(item.timeoutSeconds || 600);
        setFormIsActive(item.isActive);
        setShowApiKey(false);
        setIsModalOpen(true);
    };

    const applyPreset = (presetKey: string) => {
        const preset = PROVIDER_PRESETS[presetKey];
        if (!preset) return;
        setFormProviderType(presetKey);
        if (!editingConfig) {
            setFormName(preset.label);
            setFormModelName(preset.model);
            setFormBaseUrl(preset.baseUrl);
        }
    };

    const handleSaveConfig = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formModelName.trim() || !formProviderType.trim()) {
            showAlert('error', 'Provider Type and Model Name are required.');
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                name: formName.trim() || undefined,
                providerType: formProviderType.trim().toLowerCase(),
                modelName: formModelName.trim(),
                baseUrl: formBaseUrl.trim() || undefined,
                apiKey: formApiKey.trim() || undefined,
                timeoutSeconds: Number(formTimeoutSeconds) || 600,
                isActive: formIsActive,
            };

            if (editingConfig) {
                await adminLlmService.updateConfig(editingConfig.id, payload);
                showAlert('success', 'LLM provider updated successfully.');
            } else {
                await adminLlmService.createConfig(payload);
                showAlert('success', 'LLM provider added successfully.');
            }
            setIsModalOpen(false);
            await loadData();
        } catch (err: any) {
            showAlert('error', err?.message || 'Failed to save LLM provider');
        } finally {
            setSubmitting(false);
        }
    };

    const handleTestConnection = async (id: number) => {
        setTestingId(id);
        try {
            const res = await adminLlmService.testConnection(id);
            if (res) {
                setTestResults((prev) => ({
                    ...prev,
                    [id]: {
                        success: !!res.success,
                        latencyMs: res.latencyMs,
                        message: res.message,
                    },
                }));
                showAlert(res.success ? 'success' : 'error', res.message);
            }
        } catch (err: any) {
            const msg = err?.message || 'Connection test failed.';
            setTestResults((prev) => ({
                ...prev,
                [id]: { success: false, message: msg },
            }));
            showAlert('error', msg);
        } finally {
            setTestingId(null);
        }
    };

    const handleActivate = async (id: number) => {
        setActivatingId(id);
        try {
            const res = await adminLlmService.activateConfig(id);
            showAlert('success', res?.message || 'Provider activated.');
            await loadData();
        } catch (err: any) {
            showAlert('error', err?.message || 'Failed to activate provider.');
        } finally {
            setActivatingId(null);
        }
    };

    const handleDelete = async (item: LLMConfigItem) => {
        if (!window.confirm(`Delete LLM provider "${item.name}"?`)) return;
        try {
            const res = await adminLlmService.deleteConfig(item.id);
            showAlert('success', res?.message || 'Provider deleted.');
            await loadData();
        } catch (err: any) {
            showAlert('error', err?.message || 'Failed to delete provider.');
        }
    };

    const handleSaveScenarios = async () => {
        const assignments = Object.entries(scenarioEdits)
            .filter(([, val]) => val.providerId !== null)
            .map(([scenario, val]) => ({
                scenario,
                providerId: val.providerId as number,
                temperature: Number(val.temperature),
                maxTokens: Number(val.maxTokens),
            }));

        if (assignments.length === 0) {
            showAlert('error', 'Please add at least one LLM provider before saving scenario assignments.');
            return;
        }

        setSavingScenarios(true);
        try {
            const res = await adminLlmService.updateScenarios(assignments);
            showAlert('success', res?.message || 'Scenario routing updated.');
            await loadData();
        } catch (err: any) {
            showAlert('error', err?.message || 'Failed to update scenario routing.');
        } finally {
            setSavingScenarios(false);
        }
    };

    return (
        <div className="h-full">
            <section className="p-6 lg:p-10">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-brand-dark flex items-center gap-2.5">
                        <Cpu className="w-6 h-6 text-brand-accent" />
                        Dynamic LLM Configuration
                    </h1>
                    <p className="text-sm text-brand-dark/60 mt-1">
                        Manage AI providers (Gemini, Ollama, OpenAI, Claude, Groq, OpenRouter, etc.) and scenario routing without touching .env.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={loadData}
                        className="px-3.5 py-2 rounded-xl border border-brand-primary/20 bg-white text-brand-dark hover:bg-brand-beige text-sm font-medium flex items-center gap-2 cursor-pointer"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>
                    {activeTab === 'providers' && (
                        <button
                            onClick={openAddModal}
                            className="px-4 py-2 rounded-xl bg-brand-accent text-white hover:opacity-90 text-sm font-semibold flex items-center gap-2 shadow-sm cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            Add Provider
                        </button>
                    )}
                </div>
            </div>

            {/* Alert Banner */}
            {alertBanner && (
                <div
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-sm font-medium ${
                        alertBanner.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                >
                    <div className="flex items-center gap-2">
                        {alertBanner.type === 'success' ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                            <XCircle className="w-4 h-4 shrink-0" />
                        )}
                        <span>{alertBanner.message}</span>
                    </div>
                    <button onClick={() => setAlertBanner(null)} className="cursor-pointer">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Tabs */}
            <div className="flex items-center gap-2 border-b border-brand-primary/15">
                <button
                    onClick={() => setActiveTab('providers')}
                    className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
                        activeTab === 'providers'
                            ? 'border-brand-accent text-brand-accent'
                            : 'border-transparent text-brand-dark/60 hover:text-brand-dark'
                    }`}
                >
                    <Cpu className="w-4 h-4" />
                    LLM Providers ({configs.length})
                </button>
                <button
                    onClick={() => setActiveTab('scenarios')}
                    className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
                        activeTab === 'scenarios'
                            ? 'border-brand-accent text-brand-accent'
                            : 'border-transparent text-brand-dark/60 hover:text-brand-dark'
                    }`}
                >
                    <Workflow className="w-4 h-4" />
                    Scenario Routing ({scenarios.length})
                </button>
            </div>

            {/* Tab 1: Providers */}
            {activeTab === 'providers' && (
                <div className="space-y-4">
                    <div className="relative max-w-md">
                        <Search className="w-4 h-4 text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search provider, model, or URL..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-primary/20 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent/30"
                        />
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-16 text-brand-dark/60 gap-2">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Loading providers...
                        </div>
                    ) : filteredConfigs.length === 0 ? (
                        <div className="bg-white border border-brand-primary/15 rounded-2xl p-10 text-center">
                            <Cpu className="w-10 h-10 text-brand-dark/30 mx-auto mb-3" />
                            <h3 className="text-base font-semibold text-brand-dark">No LLM Providers Configured Yet</h3>
                            <p className="text-sm text-brand-dark/60 mt-1 mb-4">
                                Add your first LLM provider (Gemini, Ollama, OpenAI, Groq, Claude, etc.) to manage AI dynamically. Until then, MyDishWizard falls back to .env.
                            </p>
                            <button
                                onClick={openAddModal}
                                className="px-4 py-2 rounded-xl bg-brand-accent text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                            >
                                <Plus className="w-4 h-4" />
                                Add First Provider
                            </button>
                        </div>
                    ) : (
                        <div className="bg-white border border-brand-primary/15 rounded-2xl overflow-hidden shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-brand-beige/60 text-brand-dark/70 text-xs uppercase tracking-wider">
                                        <tr>
                                            <th className="px-5 py-3.5">Provider</th>
                                            <th className="px-5 py-3.5">Model</th>
                                            <th className="px-5 py-3.5">Endpoint / Key</th>
                                            <th className="px-5 py-3.5">Status</th>
                                            <th className="px-5 py-3.5 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-brand-primary/10">
                                        {filteredConfigs.map((item) => {
                                            const testRes = testResults[item.id];
                                            return (
                                                <tr key={item.id} className="hover:bg-brand-beige/20 transition-colors">
                                                    <td className="px-5 py-4">
                                                        <div className="font-semibold text-brand-dark">{item.name}</div>
                                                        <span className="inline-block mt-1 px-2 py-0.5 text-[11px] font-mono rounded-md bg-brand-beige text-brand-dark/80 uppercase">
                                                            {item.providerType}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4 font-mono text-xs text-brand-dark">
                                                        {item.modelName}
                                                    </td>
                                                    <td className="px-5 py-4 text-xs text-brand-dark/70 space-y-1">
                                                        <div className="truncate max-w-xs" title={item.baseUrl || 'Default Cloud Endpoint'}>
                                                            {item.baseUrl || 'Default Cloud Endpoint'}
                                                        </div>
                                                        <div className="font-mono text-[11px] text-brand-dark/50">
                                                            Key: {item.hasApiKey ? item.apiKeyMasked : 'None (Local/No Key)'}
                                                        </div>
                                                        {testRes && (
                                                            <div
                                                                className={`text-[11px] font-medium ${
                                                                    testRes.success ? 'text-emerald-700' : 'text-red-600'
                                                                }`}
                                                            >
                                                                {testRes.message}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        {item.isActive ? (
                                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                                Active
                                                            </span>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleActivate(item.id)}
                                                                disabled={activatingId === item.id}
                                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-700 hover:bg-brand-accent/15 hover:text-brand-accent cursor-pointer"
                                                            >
                                                                {activatingId === item.id ? 'Activating...' : 'Set Active'}
                                                            </button>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-4 text-right">
                                                        <div className="inline-flex items-center gap-1.5">
                                                            <button
                                                                onClick={() => handleTestConnection(item.id)}
                                                                disabled={testingId === item.id}
                                                                title="Test Connection"
                                                                className="p-2 rounded-lg border border-brand-primary/20 text-brand-dark hover:bg-brand-beige cursor-pointer"
                                                            >
                                                                {testingId === item.id ? (
                                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                                ) : (
                                                                    <Zap className="w-4 h-4 text-amber-600" />
                                                                )}
                                                            </button>
                                                            <button
                                                                onClick={() => openEditModal(item)}
                                                                title="Edit"
                                                                className="p-2 rounded-lg border border-brand-primary/20 text-brand-dark hover:bg-brand-beige cursor-pointer"
                                                            >
                                                                <Edit2 className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(item)}
                                                                title="Delete"
                                                                className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Tab 2: Scenario Routing (EduJunction Grid Overview Layout) */}
            {activeTab === 'scenarios' && (
                <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
                    {/* Header Title Bar */}
                    <div className="px-5 py-3.5 border-b border-stone-200/80 bg-stone-50/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-stone-700 uppercase tracking-wider">
                            <Workflow className="w-4 h-4 text-stone-500" />
                            <span>Scenario Routing Overview</span>
                        </div>
                        <button
                            onClick={handleSaveScenarios}
                            disabled={savingScenarios || configs.length === 0}
                            className="px-4 py-2 rounded-xl bg-brand-accent text-white text-xs sm:text-sm font-semibold flex items-center gap-2 disabled:opacity-50 cursor-pointer self-start sm:self-auto"
                        >
                            {savingScenarios ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            Save Routing
                        </button>
                    </div>

                    {/* 4-Column Grid Table Layout */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 border-stone-200/80">
                        {scenarios.map((scen) => {
                            const edit = scenarioEdits[scen.scenario] || {
                                providerId: scen.providerId,
                                temperature: scen.temperature,
                                maxTokens: scen.maxTokens,
                            };

                            return (
                                <div
                                    key={scen.scenario}
                                    className="p-4 border-b border-r border-stone-200/80 hover:bg-stone-50/60 transition-colors flex flex-col justify-between space-y-2.5"
                                >
                                    {/* Top: Icon + Scenario Name */}
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="flex-shrink-0 text-stone-600">
                                            {SCENARIO_ICONS[scen.scenario] || <Cpu className="w-4 h-4 text-brand-accent" />}
                                        </span>
                                        <span className="text-sm font-bold text-stone-900 truncate" title={scen.label}>
                                            {scen.label}
                                        </span>
                                    </div>

                                    {/* Middle: Assigned Provider Selector in Blue */}
                                    <div className="relative">
                                        <select
                                            value={edit.providerId ?? ''}
                                            onChange={(e) =>
                                                setScenarioEdits((prev) => ({
                                                    ...prev,
                                                    [scen.scenario]: {
                                                        ...edit,
                                                        providerId: e.target.value ? Number(e.target.value) : null,
                                                    },
                                                }))
                                            }
                                            style={{ colorScheme: 'light' }}
                                            className="w-full text-sm font-bold text-blue-600 hover:text-blue-700 bg-transparent border-0 p-0 pr-4 focus:ring-0 focus:outline-none cursor-pointer truncate"
                                            title="Select Assigned LLM Engine"
                                        >
                                            {configs.length === 0 && (
                                                <option value="" className="bg-white text-stone-500 font-medium">
                                                    No providers added yet
                                                </option>
                                            )}
                                            {configs.map((p) => (
                                                <option key={p.id} value={p.id} className="bg-white text-stone-900 font-medium">
                                                    {p.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Bottom: Parameters (t=0.3 • 2048 tok) */}
                                    <div className="text-xs text-stone-500 font-mono tracking-tight flex items-center gap-1.5">
                                        <span>t={edit.temperature}</span>
                                        <span>•</span>
                                        <span>{edit.maxTokens} tok</span>
                                    </div>
                                </div>
                            );
                        })}

                        {/* Empty shaded placeholder cells for 4-column alignment */}
                        {scenarios.length % 4 !== 0 &&
                            Array.from({ length: 4 - (scenarios.length % 4) }).map((_, idx) => (
                                <div
                                    key={`empty-${idx}`}
                                    className="hidden lg:block p-4 border-b border-r border-stone-200/80 bg-stone-50/40"
                                />
                            ))}
                    </div>
                </div>
            )}

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
                        <div className="px-6 py-4 bg-brand-beige/60 border-b border-brand-primary/15 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-brand-dark">
                                {editingConfig ? 'Edit LLM Provider' : 'Add LLM Provider'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="p-1 text-brand-dark/60 hover:text-brand-dark cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveConfig} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                            {/* Quick Presets */}
                            <div>
                                <label className="block text-xs font-semibold text-brand-dark/70 mb-1.5">
                                    Quick Presets (Optional)
                                </label>
                                <div className="flex flex-wrap gap-1.5">
                                    {Object.entries(PROVIDER_PRESETS).map(([key, p]) => (
                                        <button
                                            key={key}
                                            type="button"
                                            onClick={() => applyPreset(key)}
                                            className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                                                formProviderType === key
                                                    ? 'bg-brand-accent text-white border-brand-accent'
                                                    : 'bg-brand-beige/40 text-brand-dark border-brand-primary/20 hover:bg-brand-beige'
                                            }`}
                                        >
                                            {p.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-brand-dark/70 mb-1">
                                        Display Name
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Gemini 2.5 Flash"
                                        value={formName}
                                        onChange={(e) => setFormName(e.target.value)}
                                        className="w-full px-3.5 py-2 rounded-xl border border-brand-primary/20 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-brand-dark/70 mb-1">
                                        Provider Type *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="gemini / ollama / openai / claude / groq"
                                        value={formProviderType}
                                        onChange={(e) => setFormProviderType(e.target.value)}
                                        className="w-full px-3.5 py-2 rounded-xl border border-brand-primary/20 text-sm font-mono"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-brand-dark/70 mb-1">
                                        Model Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="gemini-2.5-flash / mistral:latest / gpt-4o"
                                        value={formModelName}
                                        onChange={(e) => setFormModelName(e.target.value)}
                                        className="w-full px-3.5 py-2 rounded-xl border border-brand-primary/20 text-sm font-mono"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-brand-dark/70 mb-1">
                                        Timeout (seconds)
                                    </label>
                                    <input
                                        type="number"
                                        min="10"
                                        value={formTimeoutSeconds}
                                        onChange={(e) => setFormTimeoutSeconds(parseInt(e.target.value, 10) || 600)}
                                        className="w-full px-3.5 py-2 rounded-xl border border-brand-primary/20 text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-brand-dark/70 mb-1">
                                    Base URL (Required for Ollama/Local & Custom OpenAI-compatible APIs)
                                </label>
                                <input
                                    type="text"
                                    placeholder="http://localhost:11434/api/chat or https://api.groq.com/openai/v1/chat/completions"
                                    value={formBaseUrl}
                                    onChange={(e) => setFormBaseUrl(e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-xl border border-brand-primary/20 text-sm font-mono"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-brand-dark/70 mb-1">
                                    API Key (Optional for Local Ollama)
                                </label>
                                <div className="relative">
                                    <input
                                        type={showApiKey ? 'text' : 'password'}
                                        placeholder={editingConfig?.hasApiKey ? `Saved: ${editingConfig.apiKeyMasked || '••••'} — leave blank to keep` : 'Enter API key...'}
                                        value={formApiKey}
                                        onChange={(e) => setFormApiKey(e.target.value)}
                                        className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-brand-primary/20 text-sm font-mono"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowApiKey(!showApiKey)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-dark/50 hover:text-brand-dark cursor-pointer"
                                    >
                                        {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <label className="flex items-center gap-2 text-sm text-brand-dark cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formIsActive}
                                    onChange={(e) => setFormIsActive(e.target.checked)}
                                    className="rounded border-brand-primary/30"
                                />
                                Set as Active Provider
                            </label>

                            <div className="flex items-center justify-end gap-3 pt-2 border-t border-brand-primary/10">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-brand-primary/20 text-sm font-medium text-brand-dark cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-5 py-2 rounded-xl bg-brand-accent text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                                >
                                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                                    {editingConfig ? 'Update Provider' : 'Save Provider'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
                </div>
            </section>
        </div>
    );
};

export default LlmConfigManager;
