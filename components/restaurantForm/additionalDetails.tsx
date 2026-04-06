import React from 'react'
import { UploadCloud, FileText, ExternalLink, Trash2, Loader2 } from 'lucide-react';
import { FormInput } from '../formInput';
import { faIdBadge, faIdCard, faRupeeSign, faTimes } from '@fortawesome/free-solid-svg-icons';
import { RestaurantForm } from '@/forms/restaurant';
import { z } from 'zod';
import { uploadFile } from '@/lib/uploadFile';

function AdditionalDetails({ formDetails, setFormDetails }: { formDetails: z.infer<typeof RestaurantForm>; setFormDetails: React.Dispatch<React.SetStateAction<z.infer<typeof RestaurantForm>>> }) {
    const [isFileUploading, setIsFileUploading] = React.useState<{ [key: string]: boolean }>({ fssai_certificate: false });

    const handleChange = (key: any, val: any) => {
        setFormDetails({ ...formDetails, [key]: val });
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setIsFileUploading(prev => ({ ...prev, fssai_certificate: true }));
            
            uploadFile(file, setIsFileUploading, 'fssai_certificate').then((url) => {
                setIsFileUploading(prev => ({ ...prev, fssai_certificate: false }));
                handleChange("fssai_certificate", url);
            }).catch((err) => {
                console.error("File upload failed:", err);
                setIsFileUploading(prev => ({ ...prev, fssai_certificate: false }));
            });
        }
    };

    return (
        <div className="space-y-10">
            <div>
                <div className="border-b border-gray-100 dark:border-gray-700 pb-2 mb-6">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">Operations & Pricing</h2>
                    <p className="text-sm text-gray-500">Help us calculate delivery times and customer expectations.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormInput
                        label="Average Prep Time (Minutes)"
                        type="number"
                        value={formDetails.average_prep_time}
                        placeholder="e.g. 30"
                        onChange={(e) => handleChange("average_prep_time", e.target.value)}
                        icon={faTimes}
                        name='average_prep_time'
                    />
                    <FormInput
                        label="Pricing for Two (₹)"
                        type="number"
                        value={formDetails.pricing_for_two}
                        placeholder="e.g. 500"
                        onChange={(e) => handleChange("pricing_for_two", e.target.value)}
                        icon={faRupeeSign}
                        name='pricing_for_two'
                    />
                    <FormInput
                        label="Minimum Order Value (₹)"
                        type="number"
                        value={formDetails.min_order_value}
                        placeholder="e.g. 100"
                        onChange={(e) => handleChange("min_order_value", e.target.value)}
                        icon={faRupeeSign}
                        name='min_order_value'
                    />
                    <FormInput
                        label="Packaging Charges (₹)"
                        type="number"
                        value={formDetails.packaging_charges}
                        placeholder="e.g. 20"
                        onChange={(e) => handleChange("packaging_charges", e.target.value)}
                        icon={faRupeeSign}
                        name='packaging_charges'
                    />
                </div>
            </div>

            {/* --- SECTION 2: LEGAL & COMPLIANCE --- */}
            <div>
                <div className="border-b border-gray-100 dark:border-gray-700 pb-2 mb-6">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">Legal & Compliance</h2>
                    <p className="text-sm text-gray-500">Official documentation required to activate your store.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormInput
                        label="FSSAI License Number"
                        type="text"
                        value={formDetails.fssai_number}
                        placeholder="14-digit license number"
                        onChange={(e) => handleChange("fssai_number", e.target.value)}
                        name='fssai_number'
                        icon={faIdBadge}
                    />
                    <FormInput
                        label="GST Number (Optional)"
                        type="text"
                        value={formDetails.gst_number}
                        placeholder="e.g. 22AAAAA0000A1Z5"
                        onChange={(e) => handleChange("gst_number", e.target.value)}
                        icon={faIdCard}
                        name='gst_number'
                    />

                    {/* FSSAI Certificate File Upload */}
                    <div className="md:col-span-2">
                        <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                            FSSAI Certificate (PDF or Image)
                        </label>
                        
                        <div className={`relative border-2 rounded-2xl p-6 transition-all ${
                            formDetails.fssai_certificate 
                            ? "border-brand-500 bg-brand-50/50 dark:bg-brand-900/10 border-solid" 
                            : "border-gray-300 border-dashed hover:border-brand-400 bg-gray-50 dark:bg-gray-700/50"
                        }`}>
                            
                            {isFileUploading.fssai_certificate ? (
                                /* --- STATE 0: UPLOADING --- */
                                <div className="flex flex-col items-center justify-center min-h-[120px] animate-pulse">
                                    <Loader2 className="h-8 w-8 text-gray-400 mb-2 transition-colors animate-spin" />
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400 text-center">
                                        Uploading...
                                    </p>
                                </div>
                            ) : !formDetails.fssai_certificate ? (
                                <div className="relative flex flex-col items-center justify-center min-h-[120px]">
                                    <input
                                        type="file"
                                        accept=".pdf,image/*"
                                        onChange={handleFileChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                                    />
                                    <UploadCloud className="h-8 w-8 text-gray-400 mb-2 transition-colors" />
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400 text-center">
                                        Click to upload or drag and drop
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">PDF, PNG, or JPG (max 5MB)</p>
                                </div>
                            ) : (
                                /* --- STATE 2: FILE PRESENT (Show Link & Delete) --- */
                                <div className="flex flex-col items-center justify-center min-h-[120px] animate-in fade-in zoom-in duration-300">
                                    <FileText className="h-10 w-10 text-brand-600 dark:text-brand-400 mb-3" />
                                    
                                    <div className="flex flex-col items-center gap-3">
                                        {typeof formDetails.fssai_certificate === 'string' ? (
                                            <div className="text-center">
                                                <p className="text-[10px] uppercase font-black text-gray-400 mb-1">Current Document</p>
                                                <a 
                                                    href={formDetails.fssai_certificate} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="text-sm font-bold text-brand-700 dark:text-brand-400 underline flex items-center gap-1 hover:text-brand-800"
                                                >
                                                    View Certificate <ExternalLink size={14} />
                                                </a>
                                            </div>
                                        ) : (
                                            <div className="text-center">
                                                <p className="text-[10px] uppercase font-black text-gray-400 mb-1">New Upload</p>
                                                <span className="font-bold text-sm text-brand-700 dark:text-brand-400 truncate max-w-[200px] block">
                                                    {formDetails.fssai_certificate instanceof File 
                                                        ? formDetails.fssai_certificate.name 
                                                        : typeof formDetails.fssai_certificate === 'string' 
                                                            ? formDetails.fssai_certificate 
                                                            : "No file selected"}
                                                </span>
                                            </div>
                                        )}

                                        {/* DELETE BUTTON: This brings back the upload state */}
                                        <button
                                            type="button"
                                            onClick={() => setFormDetails({ ...formDetails, fssai_certificate: null })}
                                            className="flex items-center gap-2 px-4 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-full text-xs font-bold transition-colors border border-red-100"
                                        >
                                            <Trash2 size={14} /> Remove & Replace
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AdditionalDetails;