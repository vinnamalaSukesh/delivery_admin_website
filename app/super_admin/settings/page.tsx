'use client';

import api from '@/components/request';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {  ShoppingBag, CalendarCheck, Loader2, AlertCircle, Palette, Check, CreditCard, Mail, Phone, MessageCircle, Globe, Clock, Youtube, Instagram, Facebook, Settings2, DollarSign, MapPin, Twitter, Truck, ShoppingBasket, Pill, UploadCloud, Server, Database, HardDrive, Cloud, Key, FolderOpen, Bot, Smartphone, Languages, Flame } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useConfigStore } from '../../../store/config';
import { Modules } from '@/types/config';
import { uploadFile } from '@/lib/uploadFile';

const MODULE_CONFIG = [
    { key: 'food_delivery_allowed', label: 'Food Delivery', icon: Truck, color: 'text-green-500', disabledToggle: true },
    { key: 'grocery_delivery_allowed', label: 'Grocery Delivery', icon: ShoppingBasket, color: 'text-orange-500', disabledToggle: true },
    { key: 'pharmacy_delivery_allowed', label: 'Pharmacy Delivery', icon: Pill, color: 'text-red-500', disabledToggle: true },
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
    const [isUploading, setIsUploading] = useState(false);
    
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
        setConfig(updatedConfig);
    };

    const handleInputChange = (field: keyof Modules, value: string | number) => {
        if (!config) return;
        const updatedConfig = { ...config, [field]: value };
        setConfig(updatedConfig);
    };

    const handleColorSave = (newColor: string) => {
        if (!config || newColor === config.theme) return;
        if (/^#[0-9A-F]{6}$/i.test(newColor)) {
            const updatedConfig = { ...config, theme: newColor };
            setConfig(updatedConfig);
        }
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        setIsUploading(true);
        try {
            const file = e.target.files[0];
            const url = await uploadFile(file);
            if (url && typeof url === 'string' && config) {
                setConfig({ ...config, app_logo: url });
            }
        } catch (error) {
            console.error('Upload failed', error);
            alert("Failed to upload logo.");
        } finally {
            setIsUploading(false);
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
        <div className="p-6 max-w-7xl mx-auto space-y-8">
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

                <div className="flex flex-col gap-8">
                    {/* App Name and Logo */}
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                        <div className="relative w-24 h-24 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 flex items-center justify-center overflow-hidden hover:border-brand-500 transition-colors">
                            {isUploading ? (
                                <Loader2 className="animate-spin text-brand-500" size={24} />
                            ) : config.app_logo ? (
                                <img src={config.app_logo} alt="App Logo" className="w-full h-full object-contain p-1" />
                            ) : (
                                <UploadCloud className="text-slate-400" size={24} />
                            )}
                            <input type="file" accept="image/*" onChange={handleLogoUpload} disabled={isUploading} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" title="Upload Logo" />
                        </div>
                        <div className="flex-1 space-y-2 w-full md:max-w-md">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">App Name</label>
                            <input 
                                type="text" 
                                value={config.app_name || ''} 
                                onChange={(e) => handleInputChange('app_name', e.target.value)} 
                                onBlur={(e) => handleInputChange('app_name', e.target.value)}
                                placeholder="Enter app name"
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-slate-50"
                            />
                        </div>
                    </div>

                    {/* Color and Presets */}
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
                </div>
            </section>

            {/* --- SECTION 2: MODULES --- */}
            <section>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4 px-1">Service Modules</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {MODULE_CONFIG.map((module) => {
                        const isEnabled = config[module.key as keyof Modules] as boolean;
                        const Icon = module.icon;
                    const isDisabledToggle = 'disabledToggle' in module && module.disabledToggle;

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
                                        onClick={() => !isDisabledToggle && handleToggle(module.key as keyof Modules)}
                                        disabled={mutation.isPending || isDisabledToggle}
                                        className={`
                                            relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2
                                        ${(mutation.isPending || isDisabledToggle) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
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
                            Payment Gateway
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <CreditCard className="text-brand-400" size={18} />
                            </div>

                            <select
                                name="payment_gateway"
                                value={config.payment_gateway || ''}
                                onChange={(e) => setConfig({ ...config, payment_gateway: e.target.value })}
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

                {config.payment_gateway === 'razorpay' && (
                    <div className="mt-6 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Key className="text-blue-500" size={18} />
                            <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Razorpay Credentials</h5>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Key ID</label>
                                <input
                                    type="text"
                                    value={config.razorpay_key_id || ''}
                                    onChange={(e) => handleInputChange('razorpay_key_id', e.target.value)}
                                    onBlur={(e) => handleInputChange('razorpay_key_id', e.target.value)}
                                    placeholder="rzp_live_xxxxxxxx"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Key Secret</label>
                                <input
                                    type="password"
                                    value={config.razorpay_key_secret || ''}
                                    onChange={(e) => handleInputChange('razorpay_key_secret', e.target.value)}
                                    onBlur={(e) => handleInputChange('razorpay_key_secret', e.target.value)}
                                    placeholder="Your Razorpay key secret"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Webhook Secret</label>
                                <input
                                    type="password"
                                    value={config.razorpay_webhook_secret || ''}
                                    onChange={(e) => handleInputChange('razorpay_webhook_secret', e.target.value)}
                                    onBlur={(e) => handleInputChange('razorpay_webhook_secret', e.target.value)}
                                    placeholder="Secret shown when you create the webhook in Razorpay"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    In Razorpay Dashboard &rarr; Settings &rarr; Webhooks, add a webhook with URL{' '}
                                    <code className="font-mono">{`${process.env.NEXT_PUBLIC_API_URL || ''}/webhooks/razorpay`}</code>,
                                    subscribe to the <code className="font-mono">order.paid</code> event, and paste the secret it gives you here.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {config.payment_gateway === 'stripe' && (
                    <div className="mt-6 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Key className="text-violet-500" size={18} />
                            <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Stripe Credentials</h5>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Publishable Key</label>
                                <input
                                    type="text"
                                    value={config.stripe_key_id || ''}
                                    onChange={(e) => handleInputChange('stripe_key_id', e.target.value)}
                                    onBlur={(e) => handleInputChange('stripe_key_id', e.target.value)}
                                    placeholder="pk_live_xxxxxxxx"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Secret Key</label>
                                <input
                                    type="password"
                                    value={config.stripe_key_secret || ''}
                                    onChange={(e) => handleInputChange('stripe_key_secret', e.target.value)}
                                    onBlur={(e) => handleInputChange('stripe_key_secret', e.target.value)}
                                    placeholder="sk_live_xxxxxxxx"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Webhook Secret</label>
                                <input
                                    type="password"
                                    value={config.stripe_webhook_secret || ''}
                                    onChange={(e) => handleInputChange('stripe_webhook_secret', e.target.value)}
                                    onBlur={(e) => handleInputChange('stripe_webhook_secret', e.target.value)}
                                    placeholder="Secret shown when you create the endpoint in Stripe"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    In Stripe Dashboard &rarr; Developers &rarr; Webhooks, add an endpoint with URL{' '}
                                    <code className="font-mono">{`${process.env.NEXT_PUBLIC_API_URL || ''}/webhooks/stripe`}</code>,
                                    subscribe to the <code className="font-mono">payment_intent.succeeded</code> event, and paste the signing secret it gives you here.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {config.payment_gateway === 'paypal' && (
                    <div className="mt-6 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Key className="text-sky-500" size={18} />
                            <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">PayPal Credentials</h5>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Client ID</label>
                                <input
                                    type="text"
                                    value={config.paypal_key_id || ''}
                                    onChange={(e) => handleInputChange('paypal_key_id', e.target.value)}
                                    onBlur={(e) => handleInputChange('paypal_key_id', e.target.value)}
                                    placeholder="Your PayPal live client ID"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Client Secret</label>
                                <input
                                    type="password"
                                    value={config.paypal_key_secret || ''}
                                    onChange={(e) => handleInputChange('paypal_key_secret', e.target.value)}
                                    onBlur={(e) => handleInputChange('paypal_key_secret', e.target.value)}
                                    placeholder="Your PayPal live client secret"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Webhook ID</label>
                                <input
                                    type="text"
                                    value={config.paypal_webhook_id || ''}
                                    onChange={(e) => handleInputChange('paypal_webhook_id', e.target.value)}
                                    onBlur={(e) => handleInputChange('paypal_webhook_id', e.target.value)}
                                    placeholder="ID shown when you create the webhook in PayPal"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    In PayPal Developer Dashboard &rarr; your app &rarr; Webhooks, add a webhook with URL{' '}
                                    <code className="font-mono">{`${process.env.NEXT_PUBLIC_API_URL || ''}/webhooks/paypal`}</code>,
                                    subscribe to the <code className="font-mono">PAYMENT.CAPTURE.COMPLETED</code> event, and paste the webhook ID it gives you here.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {/* --- SECTION 3: SUPPORT CONTACT --- */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-blue-500">
                        <Phone size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">Support Contact</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Configure customer support contact information
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Support Email
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="text-slate-400" size={18} />
                            </div>
                            <input
                                type="email"
                                value={config.support_email || ''}
                                onChange={(e) => handleInputChange('support_email', e.target.value)}
                                onBlur={(e) => handleInputChange('support_email', e.target.value)}
                                placeholder="support@example.com"
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Support Phone
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Phone className="text-slate-400" size={18} />
                            </div>
                            <input
                                type="tel"
                                value={config.support_phone || ''}
                                onChange={(e) => handleInputChange('support_phone', e.target.value)}
                                onBlur={(e) => handleInputChange('support_phone', e.target.value)}
                                placeholder="+1 234 567 890"
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            WhatsApp Number
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <MessageCircle className="text-slate-400" size={18} />
                            </div>
                            <input
                                type="tel"
                                value={config.whatsapp_number || ''}
                                onChange={(e) => handleInputChange('whatsapp_number', e.target.value)}
                                onBlur={(e) => handleInputChange('whatsapp_number', e.target.value)}
                                placeholder="+1 234 567 890"
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SECTION 4: REGIONAL SETTINGS --- */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-green-500">
                        <Globe size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">Regional Settings</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Configure currency and timezone for your application
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Currency
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <DollarSign className="text-slate-400" size={18} />
                            </div>
                            <input
                                type="text"
                                value={config.currency || 'INR'}
                                onChange={(e) => handleInputChange('currency', e.target.value)}
                                onBlur={(e) => handleInputChange('currency', e.target.value)}
                                placeholder="INR"
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Timezone
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Clock className="text-slate-400" size={18} />
                            </div>
                            <input
                                type="text"
                                value={config.timezone || 'Asia/Kolkata'}
                                onChange={(e) => handleInputChange('timezone', e.target.value)}
                                onBlur={(e) => handleInputChange('timezone', e.target.value)}
                                placeholder="Asia/Kolkata"
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Enabled Languages
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Languages className="text-slate-400" size={18} />
                            </div>
                            <input
                                type="text"
                                value={(config.enabled_languages || []).join(', ')}
                                onChange={(e) => setConfig({
                                    ...config,
                                    enabled_languages: e.target.value.split(',').map((l) => l.trim()).filter(Boolean),
                                })}
                                placeholder="en, es, ar"
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Comma-separated ISO language codes.</p>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Default Language
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Globe className="text-slate-400" size={18} />
                            </div>
                            <select
                                value={config.default_language || 'en'}
                                onChange={(e) => handleInputChange('default_language', e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none appearance-none cursor-pointer"
                            >
                                {(config.enabled_languages && config.enabled_languages.length > 0
                                    ? config.enabled_languages
                                    : [config.default_language || 'en']
                                ).map((lang) => (
                                    <option key={lang} value={lang}>{lang}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SECTION 5: SOCIAL MEDIA LINKS --- */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-purple-500">
                        <Instagram size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">Social Media</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Add your social media links
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            YouTube Link
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Youtube className="text-red-500" size={18} />
                            </div>
                            <input
                                type="url"
                                value={config.youtube_link || ''}
                                onChange={(e) => handleInputChange('youtube_link', e.target.value)}
                                onBlur={(e) => handleInputChange('youtube_link', e.target.value)}
                                placeholder="https://youtube.com/@channel"
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Instagram Link
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Instagram className="text-pink-500" size={18} />
                            </div>
                            <input
                                type="url"
                                value={config.instagram_link || ''}
                                onChange={(e) => handleInputChange('instagram_link', e.target.value)}
                                onBlur={(e) => handleInputChange('instagram_link', e.target.value)}
                                placeholder="https://instagram.com/username"
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Facebook Link
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Facebook className="text-blue-600" size={18} />
                            </div>
                            <input
                                type="url"
                                value={config.facebook_link || ''}
                                onChange={(e) => handleInputChange('facebook_link', e.target.value)}
                                onBlur={(e) => handleInputChange('facebook_link', e.target.value)}
                                placeholder="https://facebook.com/page"
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Twitter Link
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Twitter className="text-blue-400" size={18} />
                            </div>
                            <input
                                type="url"
                                value={config.twitter_link || ''}
                                onChange={(e) => handleInputChange('twitter_link', e.target.value)}
                                onBlur={(e) => handleInputChange('twitter_link', e.target.value)}
                                placeholder="https://twitter.com/username"
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SECTION 6: SERVER CONFIGURATION (Redis & Celery) --- */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-cyan-500">
                        <Server size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">Server Configuration</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Configure Redis cache and Celery worker settings. Default is localhost for easy setup.
                        </p>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Redis Configuration */}
                    <div className="border-b border-slate-200 dark:border-slate-700 pb-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Database className="text-red-500" size={20} />
                            <h4 className="font-semibold text-slate-800 dark:text-slate-200">Redis Cache</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Redis Location
                                </label>
                                <select
                                    value={config.redis_location || 'docker'}
                                    onChange={(e) => handleInputChange('redis_location', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                >
                                    <option value="docker">Docker</option>
                                    <option value="external">External Server</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Redis Host
                                </label>
                                <input
                                    type="text"
                                    value={config.redis_host || 'localhost'}
                                    onChange={(e) => handleInputChange('redis_host', e.target.value)}
                                    onBlur={(e) => handleInputChange('redis_host', e.target.value)}
                                    placeholder="localhost"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Redis Port
                                </label>
                                <input
                                    type="number"
                                    value={config.redis_port || 6379}
                                    onChange={(e) => handleInputChange('redis_port', parseInt(e.target.value) || 6379)}
                                    onBlur={(e) => handleInputChange('redis_port', parseInt(e.target.value) || 6379)}
                                    placeholder="6379"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Redis Username (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={config.redis_username || ''}
                                    onChange={(e) => handleInputChange('redis_username', e.target.value)}
                                    onBlur={(e) => handleInputChange('redis_username', e.target.value)}
                                    placeholder="Leave empty if none"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Redis Password (Optional)
                                </label>
                                <input
                                    type="password"
                                    value={config.redis_password || ''}
                                    onChange={(e) => handleInputChange('redis_password', e.target.value)}
                                    onBlur={(e) => handleInputChange('redis_password', e.target.value)}
                                    placeholder="Leave empty if none"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Use TLS/SSL
                                </label>
                                <div className="flex items-center h-[42px]">
                                    <button
                                        onClick={() => handleToggle('redis_ssl')}
                                        disabled={mutation.isPending}
                                        className={`
                                            relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2
                                            ${mutation.isPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                            ${config.redis_ssl ? 'bg-red-500' : 'bg-slate-300 dark:bg-slate-600'}
                                        `}
                                    >
                                        <span
                                            className={`
                                                inline-block h-5 w-5 transform rounded-full bg-white transition-transform
                                                ${config.redis_ssl ? 'translate-x-6' : 'translate-x-1'}
                                            `}
                                        />
                                    </button>
                                    <span className="ml-3 text-xs text-slate-500 dark:text-slate-400">Required for Upstash, Redis Cloud, etc.</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Celery Configuration */}
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <Settings2 className="text-green-500" size={20} />
                            <h4 className="font-semibold text-slate-800 dark:text-slate-200">Celery Worker</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Celery Location
                                </label>
                                <select
                                    value={config.celery_location || 'docker'}
                                    onChange={(e) => handleInputChange('celery_location', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                >
                                    <option value="docker">Docker Container</option>
                                    <option value="external">External Server</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Custom Broker URL (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={config.celery_broker_url || ''}
                                    onChange={(e) => handleInputChange('celery_broker_url', e.target.value)}
                                    onBlur={(e) => handleInputChange('celery_broker_url', e.target.value)}
                                    placeholder="redis://host:port/0"
                                    disabled={config.celery_location !== 'external'}
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                            </div>
                        </div>
                        <div className="mt-4 p-4 bg-cyan-50 dark:bg-cyan-900/20 border border-cyan-200 dark:border-cyan-800 rounded-xl">
                            <p className="text-sm text-cyan-800 dark:text-cyan-200">
                                <strong>Note:</strong> After changing these settings, restart your Celery worker and beat processes for changes to take effect.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SECTION 7: FILE STORAGE --- */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-violet-500">
                        <HardDrive size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">File Storage</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Configure where uploaded files (images, documents) are stored.
                        </p>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Location toggle */}
                    <div className="flex gap-3">
                        {(['docker', 'external'] as const).map((loc) => (
                            <button
                                key={loc}
                                onClick={() => {
                                    if (config.file_storage_location === loc) return;
                                    setConfig({
                                        ...config,
                                        file_storage_location: loc,
                                        file_storage_cloud_provider: loc === 'docker' ? null : config.file_storage_cloud_provider,
                                    });
                                }}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                                    config.file_storage_location === loc
                                        ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300'
                                        : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                                }`}
                            >
                                {loc === 'docker' ? <HardDrive size={16} /> : <Cloud size={16} />}
                                {loc === 'docker' ? 'Docker / Local' : 'External Cloud'}
                            </button>
                        ))}
                    </div>

                    {config.file_storage_location === 'external' && (
                        <div className="space-y-6">
                            {/* Cloud provider selector */}
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Cloud Provider
                                </label>
                                <select
                                    value={config.file_storage_cloud_provider || ''}
                                    onChange={(e) => setConfig({
                                        ...config,
                                        file_storage_cloud_provider: e.target.value as Modules['file_storage_cloud_provider'] || null,
                                    })}
                                    className="w-full max-w-xs px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                >
                                    <option value="" disabled>Select a provider</option>
                                    <option value="aws_s3">AWS S3</option>
                                    <option value="cloudflare_r2">Cloudflare R2</option>
                                    <option value="digital_ocean">DigitalOcean Spaces</option>
                                    <option value="google_cloud">Google Cloud Storage</option>
                                    <option value="azure_blob">Azure Blob Storage</option>
                                    <option value="cloudinary">Cloudinary</option>
                                </select>
                            </div>

                            {/* AWS S3 / S3-compatible (Cloudflare R2, DigitalOcean) */}
                            {['aws_s3', 'cloudflare_r2', 'digital_ocean'].includes(config.file_storage_cloud_provider || '') && (
                                <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Key className="text-yellow-500" size={18} />
                                        <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                                            {config.file_storage_cloud_provider === 'aws_s3' ? 'AWS S3' : config.file_storage_cloud_provider === 'cloudflare_r2' ? 'Cloudflare R2' : 'DigitalOcean Spaces'} Credentials
                                        </h5>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Access Key ID</label>
                                            <input
                                                type="password"
                                                value={config.cloud_provider_api_key || ''}
                                                onChange={(e) => handleInputChange('cloud_provider_api_key', e.target.value)}
                                                onBlur={(e) => handleInputChange('cloud_provider_api_key', e.target.value)}
                                                placeholder="Your access key ID"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Secret Access Key</label>
                                            <input
                                                type="password"
                                                value={config.cloud_provider_secret_key || ''}
                                                onChange={(e) => handleInputChange('cloud_provider_secret_key', e.target.value)}
                                                onBlur={(e) => handleInputChange('cloud_provider_secret_key', e.target.value)}
                                                placeholder="Your secret access key"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Bucket Name</label>
                                            <input
                                                type="text"
                                                value={config.cloud_provider_bucket_name || ''}
                                                onChange={(e) => handleInputChange('cloud_provider_bucket_name', e.target.value)}
                                                onBlur={(e) => handleInputChange('cloud_provider_bucket_name', e.target.value)}
                                                placeholder="my-bucket"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Region</label>
                                            <input
                                                type="text"
                                                value={config.cloud_provider_region || ''}
                                                onChange={(e) => handleInputChange('cloud_provider_region', e.target.value)}
                                                onBlur={(e) => handleInputChange('cloud_provider_region', e.target.value)}
                                                placeholder="us-east-1"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        {config.file_storage_cloud_provider !== 'aws_s3' && (
                                            <div className="space-y-2 md:col-span-2">
                                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                                    Custom Endpoint URL
                                                </label>
                                                <input
                                                    type="url"
                                                    value={config.cloud_provider_endpoint_url || ''}
                                                    onChange={(e) => handleInputChange('cloud_provider_endpoint_url', e.target.value)}
                                                    onBlur={(e) => handleInputChange('cloud_provider_endpoint_url', e.target.value)}
                                                    placeholder="https://<account>.r2.cloudflarestorage.com"
                                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Google Cloud Storage */}
                            {config.file_storage_cloud_provider === 'google_cloud' && (
                                <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Key className="text-blue-500" size={18} />
                                        <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Google Cloud Storage Credentials</h5>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">GCP Project ID</label>
                                            <input
                                                type="text"
                                                value={config.gcp_project_id || ''}
                                                onChange={(e) => handleInputChange('gcp_project_id', e.target.value)}
                                                onBlur={(e) => handleInputChange('gcp_project_id', e.target.value)}
                                                placeholder="my-gcp-project"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Bucket Name</label>
                                            <input
                                                type="text"
                                                value={config.cloud_provider_bucket_name || ''}
                                                onChange={(e) => handleInputChange('cloud_provider_bucket_name', e.target.value)}
                                                onBlur={(e) => handleInputChange('cloud_provider_bucket_name', e.target.value)}
                                                placeholder="my-bucket"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Service Account JSON</label>
                                            <textarea
                                                value={config.gcp_service_account_json || ''}
                                                onChange={(e) => handleInputChange('gcp_service_account_json', e.target.value)}
                                                onBlur={(e) => handleInputChange('gcp_service_account_json', e.target.value)}
                                                rows={6}
                                                placeholder={'{\n  "type": "service_account",\n  "project_id": "...",\n  ...\n}'}
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none font-mono text-xs resize-y"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Azure Blob Storage */}
                            {config.file_storage_cloud_provider === 'azure_blob' && (
                                <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Key className="text-sky-500" size={18} />
                                        <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Azure Blob Storage Credentials</h5>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Storage Account Name</label>
                                            <input
                                                type="text"
                                                value={config.azure_account_name || ''}
                                                onChange={(e) => handleInputChange('azure_account_name', e.target.value)}
                                                onBlur={(e) => handleInputChange('azure_account_name', e.target.value)}
                                                placeholder="Your storage account name"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Container Name</label>
                                            <input
                                                type="text"
                                                value={config.azure_container_name || ''}
                                                onChange={(e) => handleInputChange('azure_container_name', e.target.value)}
                                                onBlur={(e) => handleInputChange('azure_container_name', e.target.value)}
                                                placeholder="my-container"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Account Key</label>
                                            <input
                                                type="password"
                                                value={config.azure_account_key || ''}
                                                onChange={(e) => handleInputChange('azure_account_key', e.target.value)}
                                                onBlur={(e) => handleInputChange('azure_account_key', e.target.value)}
                                                placeholder="Base64 encoded key"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                                Connection String <span className="text-slate-400 font-normal">(alternative)</span>
                                            </label>
                                            <input
                                                type="password"
                                                value={config.azure_connection_string || ''}
                                                onChange={(e) => handleInputChange('azure_connection_string', e.target.value)}
                                                onBlur={(e) => handleInputChange('azure_connection_string', e.target.value)}
                                                placeholder="DefaultEndpointsProtocol=https;..."
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Cloudinary */}
                            {config.file_storage_cloud_provider === 'cloudinary' && (
                                <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Key className="text-purple-500" size={18} />
                                        <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Cloudinary Credentials</h5>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Cloud Name</label>
                                            <input
                                                type="text"
                                                value={config.cloudinary_cloud_name || ''}
                                                onChange={(e) => handleInputChange('cloudinary_cloud_name', e.target.value)}
                                                onBlur={(e) => handleInputChange('cloudinary_cloud_name', e.target.value)}
                                                placeholder="your-cloud-name"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">API Key</label>
                                            <input
                                                type="password"
                                                value={config.cloud_provider_api_key || ''}
                                                onChange={(e) => handleInputChange('cloud_provider_api_key', e.target.value)}
                                                onBlur={(e) => handleInputChange('cloud_provider_api_key', e.target.value)}
                                                placeholder="Your API key"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">API Secret</label>
                                            <input
                                                type="password"
                                                value={config.cloud_provider_secret_key || ''}
                                                onChange={(e) => handleInputChange('cloud_provider_secret_key', e.target.value)}
                                                onBlur={(e) => handleInputChange('cloud_provider_secret_key', e.target.value)}
                                                placeholder="Your API secret"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {!config.file_storage_cloud_provider && (
                                <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                                    <FolderOpen className="text-amber-500 shrink-0" size={18} />
                                    <p className="text-sm text-amber-800 dark:text-amber-200">Select a cloud provider above to configure its credentials.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {config.file_storage_location === 'docker' && (
                        <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
                            <HardDrive className="text-slate-400 shrink-0" size={18} />
                            <p className="text-sm text-slate-600 dark:text-slate-400">Files will be stored locally inside the Docker volume. No external credentials needed.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* --- SECTION 7b: AI / LLM CONFIGURATION --- */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-indigo-500">
                        <Bot size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">AI / LLM Configuration</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Configure the text and vision models powering the AI assistant.
                        </p>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Location toggle */}
                    <div className="flex gap-3">
                        {(['docker', 'external'] as const).map((loc) => (
                            <button
                                key={loc}
                                onClick={() => {
                                    if (config.llm_location === loc) return;
                                    setConfig({
                                        ...config,
                                        llm_location: loc,
                                        llm_provider: loc === 'docker' ? null : config.llm_provider,
                                    });
                                }}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                                    config.llm_location === loc
                                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300'
                                        : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                                }`}
                            >
                                {loc === 'docker' ? <Server size={16} /> : <Cloud size={16} />}
                                {loc === 'docker' ? 'Docker / Local' : 'External Provider'}
                            </button>
                        ))}
                    </div>

                    {config.llm_location === 'docker' && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
                                <Server className="text-slate-400 shrink-0" size={18} />
                                <p className="text-sm text-slate-600 dark:text-slate-400">Uses a self-hosted OpenAI-compatible endpoint (e.g. Ollama). No API key required.</p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Base URL (Optional)</label>
                                    <input
                                        type="text"
                                        value={config.llm_base_url || ''}
                                        onChange={(e) => handleInputChange('llm_base_url', e.target.value)}
                                        onBlur={(e) => handleInputChange('llm_base_url', e.target.value)}
                                        placeholder="http://localhost:11434/v1"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Text Model</label>
                                    <input
                                        type="text"
                                        value={config.llm_text_model || ''}
                                        onChange={(e) => handleInputChange('llm_text_model', e.target.value)}
                                        onBlur={(e) => handleInputChange('llm_text_model', e.target.value)}
                                        placeholder="qwen2.5:7b-instruct"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Vision Model</label>
                                    <input
                                        type="text"
                                        value={config.llm_image_model || ''}
                                        onChange={(e) => handleInputChange('llm_image_model', e.target.value)}
                                        onBlur={(e) => handleInputChange('llm_image_model', e.target.value)}
                                        placeholder="qwen2.5vl:7b"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {config.llm_location === 'external' && (
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Provider</label>
                                <select
                                    value={config.llm_provider || ''}
                                    onChange={(e) => setConfig({
                                        ...config,
                                        llm_provider: (e.target.value as Modules['llm_provider']) || null,
                                    })}
                                    className="w-full max-w-xs px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                >
                                    <option value="" disabled>Select a provider</option>
                                    <option value="groq">Groq</option>
                                    <option value="openrouter">OpenRouter</option>
                                    <option value="gemini">Google Gemini</option>
                                    <option value="openai">OpenAI</option>
                                </select>
                            </div>

                            {config.llm_provider && (
                                <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Key className="text-indigo-500" size={18} />
                                        <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                                            {config.llm_provider === 'groq' ? 'Groq' : config.llm_provider === 'openrouter' ? 'OpenRouter' : config.llm_provider === 'gemini' ? 'Google Gemini' : 'OpenAI'} Credentials
                                        </h5>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2 md:col-span-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">API Key</label>
                                            <input
                                                type="password"
                                                value={config.llm_api_key || ''}
                                                onChange={(e) => handleInputChange('llm_api_key', e.target.value)}
                                                onBlur={(e) => handleInputChange('llm_api_key', e.target.value)}
                                                placeholder="Your provider API key"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Text Model</label>
                                            <input
                                                type="text"
                                                value={config.llm_text_model || ''}
                                                onChange={(e) => handleInputChange('llm_text_model', e.target.value)}
                                                onBlur={(e) => handleInputChange('llm_text_model', e.target.value)}
                                                placeholder="e.g. gemini-2.5-flash"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Vision Model</label>
                                            <input
                                                type="text"
                                                value={config.llm_image_model || ''}
                                                onChange={(e) => handleInputChange('llm_image_model', e.target.value)}
                                                onBlur={(e) => handleInputChange('llm_image_model', e.target.value)}
                                                placeholder="e.g. gemini-2.5-flash"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                                Base URL Override <span className="text-slate-400 font-normal">(optional)</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={config.llm_base_url || ''}
                                                onChange={(e) => handleInputChange('llm_base_url', e.target.value)}
                                                onBlur={(e) => handleInputChange('llm_base_url', e.target.value)}
                                                placeholder="Leave empty to use the provider's default endpoint"
                                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {!config.llm_provider && (
                                <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                                    <AlertCircle className="text-amber-500 shrink-0" size={18} />
                                    <p className="text-sm text-amber-800 dark:text-amber-200">Select a provider above to configure its API key and models.</p>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-xl">
                        <p className="text-sm text-indigo-800 dark:text-indigo-200">
                            <strong>Note:</strong> After changing these settings, restart the server for the new model configuration to take effect.
                        </p>
                    </div>
                </div>
            </section>

            {/* --- SECTION 7c: EMAIL CONFIGURATION --- */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-teal-500">
                        <Mail size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">Email Configuration</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Configure the provider used to send transactional emails.
                        </p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Provider</label>
                            <select
                                value={config.email_provider || 'smtp'}
                                onChange={(e) => setConfig({ ...config, email_provider: e.target.value as Modules['email_provider'] })}
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            >
                                <option value="smtp">SMTP</option>
                                <option value="sendgrid">SendGrid</option>
                                <option value="ses">AWS SES</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                From Address <span className="text-slate-400 font-normal">(optional)</span>
                            </label>
                            <input
                                type="email"
                                value={config.email_from_address || ''}
                                onChange={(e) => handleInputChange('email_from_address', e.target.value)}
                                onBlur={(e) => handleInputChange('email_from_address', e.target.value)}
                                placeholder="no-reply@example.com"
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                From Name <span className="text-slate-400 font-normal">(optional)</span>
                            </label>
                            <input
                                type="text"
                                value={config.email_from_name || ''}
                                onChange={(e) => handleInputChange('email_from_name', e.target.value)}
                                onBlur={(e) => handleInputChange('email_from_name', e.target.value)}
                                placeholder={config.app_name || 'Your app name'}
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>

                    {config.email_provider === 'smtp' && (
                        <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Key className="text-teal-500" size={18} />
                                <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">SMTP Credentials</h5>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Host</label>
                                    <input
                                        type="text"
                                        value={config.smtp_host || ''}
                                        onChange={(e) => handleInputChange('smtp_host', e.target.value)}
                                        onBlur={(e) => handleInputChange('smtp_host', e.target.value)}
                                        placeholder="smtp.gmail.com"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Port</label>
                                    <input
                                        type="number"
                                        value={config.smtp_port || 587}
                                        onChange={(e) => handleInputChange('smtp_port', parseInt(e.target.value) || 587)}
                                        onBlur={(e) => handleInputChange('smtp_port', parseInt(e.target.value) || 587)}
                                        placeholder="587"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Username</label>
                                    <input
                                        type="text"
                                        value={config.smtp_username || ''}
                                        onChange={(e) => handleInputChange('smtp_username', e.target.value)}
                                        onBlur={(e) => handleInputChange('smtp_username', e.target.value)}
                                        placeholder="your@email.com"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                                    <input
                                        type="password"
                                        value={config.smtp_password || ''}
                                        onChange={(e) => handleInputChange('smtp_password', e.target.value)}
                                        onBlur={(e) => handleInputChange('smtp_password', e.target.value)}
                                        placeholder="App password or SMTP password"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Use TLS</label>
                                    <div className="flex items-center h-[42px]">
                                        <button
                                            onClick={() => handleToggle('smtp_use_tls')}
                                            disabled={mutation.isPending}
                                            className={`
                                                relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2
                                                ${mutation.isPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                                ${config.smtp_use_tls ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'}
                                            `}
                                        >
                                            <span
                                                className={`
                                                    inline-block h-5 w-5 transform rounded-full bg-white transition-transform
                                                    ${config.smtp_use_tls ? 'translate-x-6' : 'translate-x-1'}
                                                `}
                                            />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {config.email_provider === 'sendgrid' && (
                        <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Key className="text-teal-500" size={18} />
                                <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">SendGrid Credentials</h5>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">API Key</label>
                                <input
                                    type="password"
                                    value={config.sendgrid_api_key || ''}
                                    onChange={(e) => handleInputChange('sendgrid_api_key', e.target.value)}
                                    onBlur={(e) => handleInputChange('sendgrid_api_key', e.target.value)}
                                    placeholder="SG.xxxxxxxx"
                                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                />
                            </div>
                        </div>
                    )}

                    {config.email_provider === 'ses' && (
                        <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Key className="text-teal-500" size={18} />
                                <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">AWS SES Credentials</h5>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Access Key</label>
                                    <input
                                        type="password"
                                        value={config.ses_access_key || ''}
                                        onChange={(e) => handleInputChange('ses_access_key', e.target.value)}
                                        onBlur={(e) => handleInputChange('ses_access_key', e.target.value)}
                                        placeholder="Your SES access key"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Secret Key</label>
                                    <input
                                        type="password"
                                        value={config.ses_secret_key || ''}
                                        onChange={(e) => handleInputChange('ses_secret_key', e.target.value)}
                                        onBlur={(e) => handleInputChange('ses_secret_key', e.target.value)}
                                        placeholder="Your SES secret key"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Region</label>
                                    <input
                                        type="text"
                                        value={config.ses_region || ''}
                                        onChange={(e) => handleInputChange('ses_region', e.target.value)}
                                        onBlur={(e) => handleInputChange('ses_region', e.target.value)}
                                        placeholder="us-east-1"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* --- SECTION 7d: OTP / SMS CONFIGURATION --- */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-emerald-500">
                        <Smartphone size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">OTP / SMS Configuration</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Configure the provider used to send OTP verification codes.
                        </p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Provider</label>
                            <select
                                value={config.otp_provider || 'twilio'}
                                onChange={(e) => setConfig({ ...config, otp_provider: e.target.value as Modules['otp_provider'] })}
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            >
                                <option value="twilio">Twilio</option>
                                <option value="msg91">MSG91</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Default Country Code</label>
                            <input
                                type="text"
                                value={config.default_country_code || '+91'}
                                onChange={(e) => handleInputChange('default_country_code', e.target.value)}
                                onBlur={(e) => handleInputChange('default_country_code', e.target.value)}
                                placeholder="+91"
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">OTP Expiration (seconds)</label>
                            <input
                                type="number"
                                value={config.otp_expiration_seconds || 300}
                                onChange={(e) => handleInputChange('otp_expiration_seconds', parseInt(e.target.value) || 300)}
                                onBlur={(e) => handleInputChange('otp_expiration_seconds', parseInt(e.target.value) || 300)}
                                placeholder="300"
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>

                    {config.otp_provider === 'twilio' && (
                        <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Key className="text-emerald-500" size={18} />
                                <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Twilio Credentials</h5>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Account SID</label>
                                    <input
                                        type="password"
                                        value={config.twilio_account_sid || ''}
                                        onChange={(e) => handleInputChange('twilio_account_sid', e.target.value)}
                                        onBlur={(e) => handleInputChange('twilio_account_sid', e.target.value)}
                                        placeholder="ACxxxxxxxx"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Auth Token</label>
                                    <input
                                        type="password"
                                        value={config.twilio_auth_token || ''}
                                        onChange={(e) => handleInputChange('twilio_auth_token', e.target.value)}
                                        onBlur={(e) => handleInputChange('twilio_auth_token', e.target.value)}
                                        placeholder="Your Twilio auth token"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Phone Number</label>
                                    <input
                                        type="text"
                                        value={config.twilio_phone_number || ''}
                                        onChange={(e) => handleInputChange('twilio_phone_number', e.target.value)}
                                        onBlur={(e) => handleInputChange('twilio_phone_number', e.target.value)}
                                        placeholder="+15551234567"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {config.otp_provider === 'msg91' && (
                        <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Key className="text-emerald-500" size={18} />
                                <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">MSG91 Credentials</h5>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Auth Key</label>
                                    <input
                                        type="password"
                                        value={config.msg91_auth_key || ''}
                                        onChange={(e) => handleInputChange('msg91_auth_key', e.target.value)}
                                        onBlur={(e) => handleInputChange('msg91_auth_key', e.target.value)}
                                        placeholder="Your MSG91 auth key"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Template ID <span className="text-slate-400 font-normal">(optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={config.msg91_template_id || ''}
                                        onChange={(e) => handleInputChange('msg91_template_id', e.target.value)}
                                        onBlur={(e) => handleInputChange('msg91_template_id', e.target.value)}
                                        placeholder="Your MSG91 OTP template ID"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Sender ID <span className="text-slate-400 font-normal">(optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={config.msg91_sender_id || ''}
                                        onChange={(e) => handleInputChange('msg91_sender_id', e.target.value)}
                                        onBlur={(e) => handleInputChange('msg91_sender_id', e.target.value)}
                                        placeholder="Your MSG91 sender ID"
                                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* --- SECTION 7e: FIREBASE (DELIVERY OFFERS & LIVE TRACKING) --- */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-amber-500">
                        <Flame size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">Firebase (Delivery Offers & Live Tracking)</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Powers real-time delivery-partner offer notifications and live order tracking via Firebase Realtime Database.
                        </p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="flex items-center justify-between border border-slate-200 dark:border-slate-700 rounded-xl p-4">
                        <div>
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Enable Firebase</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Turns on delivery-partner offer push + live tracking. Leave off until the fields below are filled in, otherwise offers will silently fail to send.
                            </p>
                        </div>
                        <button
                            onClick={() => handleToggle('firebase_enabled')}
                            disabled={mutation.isPending}
                            className={`
                                relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 shrink-0
                                ${mutation.isPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                ${config.firebase_enabled ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-600'}
                            `}
                        >
                            <span
                                className={`
                                    inline-block h-5 w-5 transform rounded-full bg-white transition-transform
                                    ${config.firebase_enabled ? 'translate-x-6' : 'translate-x-1'}
                                `}
                            />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Realtime Database URL</label>
                            <input
                                type="url"
                                value={config.firebase_database_url || ''}
                                onChange={(e) => handleInputChange('firebase_database_url', e.target.value)}
                                onBlur={(e) => handleInputChange('firebase_database_url', e.target.value)}
                                placeholder="https://<project>-default-rtdb.<region>.firebasedatabase.app/"
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                            <p className="text-xs text-slate-400">
                                console.firebase.google.com → your project → Build → Realtime Database → Create database. The URL is shown at the top of that page once it&apos;s created.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Project ID <span className="text-slate-400 font-normal">(optional)</span>
                            </label>
                            <input
                                type="text"
                                value={config.firebase_project_id || ''}
                                onChange={(e) => handleInputChange('firebase_project_id', e.target.value)}
                                onBlur={(e) => handleInputChange('firebase_project_id', e.target.value)}
                                placeholder="my-firebase-project"
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                            <p className="text-xs text-slate-400">
                                ⚙️ Project settings → General tab → &quot;Project ID&quot;.
                            </p>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Service Account JSON</label>
                            <textarea
                                value={config.firebase_service_account_json || ''}
                                onChange={(e) => handleInputChange('firebase_service_account_json', e.target.value)}
                                onBlur={(e) => handleInputChange('firebase_service_account_json', e.target.value)}
                                rows={6}
                                placeholder={'{\n  "type": "service_account",\n  "project_id": "...",\n  "private_key": "...",\n  ...\n}'}
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none font-mono text-xs resize-y"
                            />
                            <p className="text-xs text-slate-400">
                                ⚙️ Project settings → Service accounts tab → &quot;Generate new private key&quot;. Paste the entire contents of the downloaded .json file here.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SECTION 7f: GOOGLE MAPS (OFFER MAP & ROUTE/ETA) --- */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-red-500">
                        <MapPin size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">Google Maps (Offer Map &amp; Route/ETA)</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Powers the map, route line, and ETA shown to delivery partners when an order is offered to them.
                        </p>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">API Key</label>
                    <input
                        type="password"
                        value={config.google_maps_api_key || ''}
                        onChange={(e) => handleInputChange('google_maps_api_key', e.target.value)}
                        onBlur={(e) => handleInputChange('google_maps_api_key', e.target.value)}
                        placeholder="AIza..."
                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                    />
                    <p className="text-xs text-slate-400">
                        Get one free, no credit card required, at developers.google.com/maps/demo-key. Upgrade to a production key later by pasting a new value here - no code changes needed.
                    </p>
                </div>
            </section>

            {/* --- SECTION 8: ADVANCED SETTINGS --- */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-orange-500">
                        <Settings2 size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">Advanced Settings</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Configure operational parameters and delivery settings
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Minimum Order Value
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <DollarSign className="text-slate-400" size={18} />
                            </div>
                            <input
                                type="number"
                                step="0.01"
                                value={config.min_order_value || 0}
                                onChange={(e) => handleInputChange('min_order_value', parseFloat(e.target.value) || 0)}
                                onBlur={(e) => handleInputChange('min_order_value', parseFloat(e.target.value) || 0)}
                                placeholder="0.00"
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Max Delivery Distance (km)
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <MapPin className="text-slate-400" size={18} />
                            </div>
                            <input
                                type="number"
                                step="0.1"
                                value={config.max_delivery_distance_km || 5}
                                onChange={(e) => handleInputChange('max_delivery_distance_km', parseFloat(e.target.value) || 5)}
                                onBlur={(e) => handleInputChange('max_delivery_distance_km', parseFloat(e.target.value) || 5)}
                                placeholder="5"
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Maintenance Mode
                        </label>
                        <div className="flex items-center h-[42px]">
                            <button
                                onClick={() => handleToggle('maintenance_mode')}
                                disabled={mutation.isPending}
                                className={`
                                    relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2
                                    ${mutation.isPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                    ${config.maintenance_mode ? 'bg-orange-500' : 'bg-slate-300 dark:bg-slate-600'}
                                `}
                            >
                                <span
                                    className={`
                                        inline-block h-5 w-5 transform rounded-full bg-white transition-transform
                                        ${config.maintenance_mode ? 'translate-x-6' : 'translate-x-1'}
                                    `}
                                />
                            </button>
                            <span className={`ml-3 text-sm font-medium ${config.maintenance_mode ? 'text-orange-500' : 'text-slate-500'}`}>
                                {config.maintenance_mode ? 'Enabled' : 'Disabled'}
                            </span>
                        </div>
                    </div>
                </div>
            </section>
            
            {mutation.isPending ? (
                <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 text-sm z-50 animate-in fade-in slide-in-from-bottom-5">
                    <Loader2 className="animate-spin" size={16} />
                    Saving changes...
                </div>
            ) : 
                <button className="mt-6 w-full md:w-auto px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => mutation.mutate(config)}
                    disabled={mutation.isPending}
                >
                    Save Changes
                </button>
            }
        </div>
    );
}