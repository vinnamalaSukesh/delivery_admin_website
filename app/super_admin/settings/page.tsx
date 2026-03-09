'use client';

import api from '@/components/request';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {  ShoppingBag, CalendarCheck, Loader2, AlertCircle, Palette, Check, CreditCard } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useConfigStore } from '../../../store/config';
import { Modules } from '@/types/config';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBriefcase } from '@fortawesome/free-solid-svg-icons';

const MODULE_CONFIG = [
    { key: 'take_away_allowed', label: 'Take Away', icon: ShoppingBag, color: 'text-blue-500' },
    { key: 'table_booking_allowed', label: 'Table Booking', icon: CalendarCheck, color: 'text-purple-500' },
] as const;

const PRESET_COLORS = [
    '#0D9488', // brand (Default)
    '#E23744', // Red (Zomato-ish)
    '#FC8019', // Orange (Swiggy-ish)
    '#000000', // Black (UberEats-ish)
    '#2563EB', // Blue
    '#7C3AED', // Purple
];

export default function ModuleConfigPage() {
    const queryClient = useQueryClient();
    const { config, setConfig } = useConfigStore()
    const [localColor, setLocalColor] = useState<string>(config?.theme || '');
    
    const { data, isLoading, isError } = useQuery<Modules>({
        queryKey: ['modules'],
        queryFn: async () => {
            const res = await api.get('/config');
            return res.data;
        },
    });

    useEffect(() => {
        if(data){
            setConfig(data);
        }
    }, [data, setConfig]);

    const mutation = useMutation({
        mutationFn: async (updatedConfig: Modules) => {
            return await api.put('/config', updatedConfig);
        },
        onSuccess: (data) => {
            queryClient.setQueryData(['modules'], data);
            queryClient.invalidateQueries({ queryKey: ['modules'] });
        },
        onError: (error) => {
            console.error("Failed to update config", error);
            alert("Failed to update settings. Please try again.");
        }
    });

    const handleToggle = (key: keyof Modules) => {
        if (!config) return;
        const updatedConfig = { ...config, [key]: !config[key] };
        mutation.mutate(updatedConfig);
    };

    const handleColorSave = (newColor: string) => {
        if (!config || newColor === config.theme) return;
        if (/^#[0-9A-F]{6}$/i.test(newColor)) {
            const updatedConfig = { ...config, theme: newColor };
            mutation.mutate(updatedConfig);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[50vh]">
                <Loader2 className="animate-spin text-brand-600" size={32} />
            </div>
        );
    }

    if (isError || !config) {
        return (
            <div className="flex flex-col items-center justify-center h-[50vh] text-red-500">
                <AlertCircle size={48} className="mb-2" />
                <p>Failed to load configuration.</p>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">App Configuration</h1>
                <p className="text-slate-500 dark:text-slate-400">Manage global settings, branding, and service availability.</p>
            </div>

            {/* --- SECTION 1: BRANDING & THEME --- */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-pink-500">
                        <Palette size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">Branding & Theme</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Set the primary color for buttons, highlights, and icons across the user app.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-8">
                    {/* Color Input Controls */}
                    <div className="flex items-center gap-3">
                        <div className="relative overflow-hidden w-16 h-16 rounded-xl shadow-inner border border-slate-200 dark:border-slate-600">
                            <input 
                                type="color" 
                                value={localColor}
                                onChange={(e) => setLocalColor(e.target.value)}
                                onBlur={(e) => handleColorSave(e.target.value)} // Save when picker closes/loses focus
                                className="absolute -top-2 -left-2 w-24 h-24 cursor-pointer p-0 border-0"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Primary Hex</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">#</span>
                                <input 
                                    type="text" 
                                    value={localColor.replace('#', '')}
                                    onChange={(e) => setLocalColor(`#${e.target.value}`)}
                                    onBlur={() => handleColorSave(localColor)} // Save when typing finishes
                                    className="pl-7 w-32 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 font-mono text-sm focus:ring-2 focus:ring-brand-500 outline-none uppercase"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Presets */}
                    <div className="flex-1">
                        <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Quick Presets</label>
                        <div className="flex flex-wrap gap-3">
                            {PRESET_COLORS.map((color) => (
                                <button
                                    key={color}
                                    onClick={() => {
                                        setLocalColor(color);
                                        handleColorSave(color);
                                    }}
                                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-sm border-2 ${localColor.toLowerCase() === color.toLowerCase() ? 'border-slate-400 dark:border-white' : 'border-transparent'}`}
                                    style={{ backgroundColor: color }}
                                    title={color}
                                >
                                    {localColor.toLowerCase() === color.toLowerCase() && (
                                        <Check size={16} className="text-white drop-shadow-md" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SECTION 2: MODULES --- */}
            <section>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4 px-1">Service Modules</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {MODULE_CONFIG.map((module) => {
                        const isEnabled = config[module.key as keyof Modules] as boolean;
                        const Icon = module.icon;

                        return (
                            <div 
                                key={module.key} 
                                className={`
                                    relative p-6 rounded-2xl border transition-all duration-200
                                    ${isEnabled 
                                        ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm' 
                                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-75'
                                    }
                                `}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-4">
                                        <div 
                                            className={`p-3 rounded-xl bg-slate-100 dark:bg-slate-900 transition-colors duration-300`}
                                            style={{ color: isEnabled ? localColor : undefined }} // Use dynamic color for icon wrapper if enabled
                                        >
                                            {/* Fallback to default class colors if disabled, else use primary color */}
                                            <Icon size={24} className={!isEnabled ? module.color : ''} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-800 dark:text-slate-200">
                                                {module.label}
                                            </h3>
                                            <span className={`text-xs font-semibold ${isEnabled ? 'text-green-500' : 'text-slate-400'}`}>
                                                {isEnabled ? 'Active' : 'Disabled'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Custom Toggle Switch */}
                                    <button
                                        onClick={() => handleToggle(module.key as keyof Modules)}
                                        disabled={mutation.isPending}
                                        className={`
                                            relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2
                                            ${mutation.isPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                            ${!isEnabled ? 'bg-slate-300 dark:bg-slate-600' : ''}
                                        `}
                                        style={{ backgroundColor: isEnabled ? localColor : undefined }} // Dynamic Toggle Color
                                    >
                                        <span
                                            className={`
                                                inline-block h-5 w-5 transform rounded-full bg-white transition-transform
                                                ${isEnabled ? 'translate-x-6' : 'translate-x-1'}
                                            `}
                                        />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-brand-900 dark:text-brand-100">
                            Business Model
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FontAwesomeIcon icon={faBriefcase} className="text-brand-400" />
                            </div>

                            <select
                            name="business_model"
                            value={config.food_delivery_model}
                            onChange={(e) => {
                                const updatedConfig = { ...config, food_delivery_model: e.target.value };
                                mutation.mutate(updatedConfig);
                            }}
                            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-brand-900/50 
                                        border border-brand-200 dark:border-brand-800 
                                        text-brand-900 dark:text-brand-50 
                                        rounded-xl focus:ring-2 focus:ring-brand-600 focus:border-transparent 
                                        transition-all outline-none appearance-none cursor-pointer"
                            >
                            <option value="" disabled>Select Model</option>
                            <option value="market_place" className="dark:bg-brand-900">Marketplace</option>
                            <option value="inventory" className="dark:bg-brand-900">Inventory</option>
                            </select>

                            {/* Custom Arrow Icon (Select tags hide the default arrow when using appearance-none) */}
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <svg className="h-4 w-4 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-brand-900 dark:text-brand-100">
                            Payment Gateway
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <CreditCard className="text-brand-400" size={18} />
                            </div>

                            <select
                                name="payment_gateway"
                                value={config.payment_gateway || ''}
                                onChange={(e) => {
                                    const updatedConfig = { ...config, payment_gateway: e.target.value };
                                    mutation.mutate(updatedConfig);
                                }}
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-brand-900/50 
                                            border border-brand-200 dark:border-brand-800 
                                            text-brand-900 dark:text-brand-50 
                                            rounded-xl focus:ring-2 focus:ring-brand-600 focus:border-transparent 
                                            transition-all outline-none appearance-none cursor-pointer"
                            >
                                <option value="" disabled>Select Gateway</option>
                                <option value="razorpay">Razorpay</option>
                                <option value="stripe">Stripe</option>
                                <option value="paypal">Paypal</option>
                            </select>

                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                <svg className="h-4 w-4 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            
            {mutation.isPending && (
                <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 text-sm z-50 animate-in fade-in slide-in-from-bottom-5">
                    <Loader2 className="animate-spin" size={16} />
                    Saving changes...
                </div>
            )}
        </div>
    );
}