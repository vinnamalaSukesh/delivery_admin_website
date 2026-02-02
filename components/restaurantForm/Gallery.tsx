'use client'
import React, { useState } from 'react'
import { Upload, X, Plus, Loader2 } from 'lucide-react'
import { uploadFile } from '@/lib/uploadFile';

function Gallery({ formDetails, setFormDetails }: { formDetails: any; setFormDetails: React.Dispatch<React.SetStateAction<any>> }) {
    const [isFileUploading, setIsFileUploading] = useState<{ [key: string]: boolean }>({ cover: false, menu: false, food: false, kitchen: false, interior: false});

    const handleSingleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            uploadFile(file, setIsFileUploading, 'cover').then((url) => {
                setFormDetails({ ...formDetails, cover_image: url });
            }).catch((err) => {
                console.error("File upload failed:", err);
            });
        }
    };

    const handleMultiFile = (e: React.ChangeEvent<HTMLInputElement>, key: string, type: string) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            
            Promise.all(newFiles.map(file => uploadFile(file, setIsFileUploading, type)))
                .then(urls => {
                    setFormDetails({ ...formDetails, [key]: [...formDetails[key], ...urls] });
                    setIsFileUploading(prev => ({ ...prev, [type]: false }));
                })
                .catch(err => {
                    console.error("One or more file uploads failed:", err);
                    setIsFileUploading(prev => ({ ...prev, [type]: false }));
                });
        }
    };

    const removeImage = (key: string, index: number) => {
        const filtered = formDetails[key].filter((_: any, i: number) => i !== index);
        setFormDetails({ ...formDetails, [key]: filtered });
    };

    // UI Component for Multiple Image Section
    const ImageSection = ({ title, desc, apiKey, type }: { title: string, desc: string, apiKey: string, type: string }) => (
        <div className="space-y-4">
            <div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-white">{title}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {/* Preview existing images */}
                {formDetails[apiKey].map((file: File, index: number) => (
                    <div key={index} className="relative aspect-square rounded-xl overflow-hidden border dark:border-gray-700 group">
                        <img 
                            src={typeof file === 'string' ? file : URL.createObjectURL(file)} 
                            alt="preview" 
                            className="w-full h-full object-cover"
                        />
                        <button 
                            onClick={() => removeImage(apiKey, index)}
                            className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <X size={14} />
                        </button>
                    </div>
                ))}

                {isFileUploading[type] && (
                    <div className="flex items-center justify-center aspect-square border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl bg-gray-100 dark:bg-gray-800">
                        <span className="text-gray-500">Uploading...</span><Loader2 className="ml-2 h-5 w-5 text-gray-500 animate-spin" />
                    </div>
                )}
                
                <label className="flex flex-col items-center justify-center aspect-square border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl cursor-pointer hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-brand-900/10 transition-all">
                    <Plus className="text-gray-400" />
                    <span className="text-xs text-gray-400 mt-1">Add</span>
                    <input type="file" multiple className="hidden" onChange={(e) => handleMultiFile(e, apiKey, type)} accept="image/*" />
                </label>
            </div>
        </div>
    );

    return (
        <div className="space-y-12">
           
            <div className="space-y-4">
                <div className="border-b border-gray-100 dark:border-gray-700 pb-2 mb-6">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">Cover Photo</h2>
                    <p className="text-sm text-gray-500">This is the main image users will see in search results.</p>
                </div>

                <div className="relative h-64 w-full group">
                    {isFileUploading.cover ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-2xl">
                            <span className="text-gray-500">Uploading...</span><Loader2 className="ml-2 h-5 w-5 text-gray-500 animate-spin" />
                        </div>
                    ) : formDetails.cover_image ? (
                        <div className="w-full h-full rounded-2xl overflow-hidden border-2 border-brand-500">
                            <img 
                                src={typeof formDetails.cover_image === 'string' ? formDetails.cover_image : URL.createObjectURL(formDetails.cover_image)} 
                                className="w-full h-full object-cover" 
                                alt="Cover" 
                            />
                            <button 
                                onClick={() => setFormDetails({...formDetails, cover_image: null})}
                                className="absolute top-4 right-4 p-2 bg-red-600 text-white rounded-xl shadow-lg"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    ) : (
                        <label className="w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-all">
                            <div className="flex flex-col items-center">
                                <Upload className="h-10 w-10 text-gray-400 mb-2" />
                                <span className="text-sm font-bold text-gray-600 dark:text-gray-400">Upload Cover Image</span>
                                <span className="text-xs text-gray-400 mt-1">Recommended size: 1200 x 600px</span>
                            </div>
                            <input type="file" className="hidden" onChange={handleSingleFile} accept="image/*" />
                        </label>
                    )}
                </div>
            </div>

            {/* --- SECTIONED GALLERIES --- */}
            <div className="space-y-10">
                <div className="border-b border-gray-100 dark:border-gray-700 pb-2">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">Additional Galleries</h2>
                    <p className="text-sm text-gray-500">Categorized photos help customers explore your menu and vibe.</p>
                </div>

                <ImageSection 
                    title="Menu Photos" 
                    desc="Upload photos of your physical menu card." 
                    apiKey="menu_images" 
                    type="menu"
                />

                <ImageSection 
                    title="Food Photos" 
                    desc="Showcase your best dishes to attract customers." 
                    apiKey="food_images" 
                    type="food"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <ImageSection 
                        title="Kitchen" 
                        desc="Show your clean cooking space." 
                        apiKey="kitchen_images" 
                        type="kitchen"
                    />
                    <ImageSection 
                        title="Interior" 
                        desc="Show tables and ambiance." 
                        apiKey="interior_images" 
                        type="interior"
                    />
                </div>
            </div>
        </div>
    )
}

export default Gallery;