'use client';
import { uploadFile } from '@/lib/uploadFile';
import { RestaurantForm } from '@/forms/restaurant'
import { TableForBooking } from '@/types/restaurant'
import { z } from 'zod'
import { useState, useEffect } from 'react'
import { Trash2, Plus, Image as ImageIcon, X, Users, DollarSign, Tag } from 'lucide-react';
import { Switch } from '../ui/switch';
import { useConfigStore } from '@/store/config';

function Tables({ formDetails, setFormDetails }: { formDetails: z.infer<typeof RestaurantForm>, setFormDetails: React.Dispatch<React.SetStateAction<z.infer<typeof RestaurantForm>>> }) {
    const [isFileUploading, setIsFileUploading] = useState<{ [key: string]: boolean }>({ images: false });
    const { config } = useConfigStore()
    const [role, setRole] = useState('');

    const [newTable, setNewTable] = useState<TableForBooking>({
        capacity: 2,
        images: [],
        tag: '',
        description: '',
        booking_charges: 0,
    })

    useEffect(() => {
        const storedRole = localStorage.getItem('userRole');
        setRole(storedRole || '');
    }, []);

    const addTable = () => {
        if (!newTable.tag || newTable.capacity < 1) {
            alert("Please provide at least a Tag name and Capacity.");
            return;
        }

        setFormDetails({
            ...formDetails,
            tables_for_booking: [...(formDetails.tables_for_booking || []), newTable]
        })
        
        // Reset form
        setNewTable({
            capacity: 2,
            images: [],
            tag: '',
            description: '',
            booking_charges: 0,
        })
    }

    const removeTable = (index: number) => {
        const updatedTables = formDetails.tables_for_booking?.filter((_, i) => i !== index) || []
        setFormDetails({
            ...formDetails,
            tables_for_booking: updatedTables
        })
    }

    const handleChange = (key: keyof TableForBooking, val: any) => {
        setNewTable(prev => ({
            ...prev,
            [key]: val
        }))
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setIsFileUploading(prev => ({ ...prev, images: true }));

            uploadFile(file, setIsFileUploading, 'images').then((url) => {
                setIsFileUploading(prev => ({ ...prev, images: false }));
                if (typeof url === 'string') {
                    handleChange("images", [...newTable.images, url]);
                }
            }).catch((err) => {
                console.error("File upload failed:", err);
                setIsFileUploading(prev => ({ ...prev, images: false }));
            });
        }
    };

    const removeImageFromNewTable = (indexToRemove: number) => {
        handleChange("images", newTable.images.filter((_, i) => i !== indexToRemove));
    }

    // Common Styles
    const inputClass = "w-full p-2.5 rounded-md border text-sm bg-white dark:bg-gray-950 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all";
    const labelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

    return (
        <div className="space-y-8 animate-in fade-in">
            <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Table Management</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Add tables available for booking at your restaurant.</p>
            </div>

            <div className='flex items-center gap-5'>
                {config?.table_booking_allowed &&
                <div>
                    <Switch checked={formDetails.allow_table_booking || false}
                        onCheckedChange={(checked) => setFormDetails({
                            ...formDetails,
                            allow_table_booking: checked
                        })}
                    />
                    <span className="ml-3 text-sm font-medium text-brand-700 dark:text-brand-300">Enable Table Booking</span>
                </div>
                }
                {config?.take_away_allowed &&
                <div>
                    <Switch checked={formDetails.allow_take_away || false}
                        onCheckedChange={(checked) => setFormDetails({
                            ...formDetails,
                            allow_take_away: checked
                        })}
                    />
                    <span className="ml-3 text-sm font-medium text-brand-700 dark:text-brand-300">Enable Take Away</span>
                </div>
                }
                {role === 'admin' && <div>
                    <Switch checked={formDetails.verified || false}
                        onCheckedChange={(checked) => setFormDetails({
                            ...formDetails,
                            verified: checked
                        })}
                    />
                    <span className="ml-3 text-sm font-medium text-brand-700 dark:text-brand-300">Enable Verified Status</span>
                </div>}
            </div>

            {formDetails.allow_table_booking && 
            <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {formDetails.tables_for_booking?.map((table, index) => (
                        <div key={index} className="relative group border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/50 hover:shadow-md transition-all">
                            <button
                                onClick={() => removeTable(index)}
                                className="absolute top-2 right-2 p-1.5 bg-red-100 text-red-600 rounded-full hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors"
                                title="Remove Table"
                            >
                                <Trash2 size={16} />
                            </button>

                            <div className="flex items-center gap-2 mb-2">
                                <span className="bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300 text-xs font-bold px-2 py-1 rounded uppercase">
                                    {table.tag}
                                </span>
                                {table.booking_charges > 0 ? (
                                    <span className="text-green-600 dark:text-green-400 text-xs font-semibold flex items-center">
                                        <DollarSign size={12} className="mr-0.5" /> {table.booking_charges}
                                    </span>
                                ) : (
                                    <span className="text-gray-500 text-xs">Free</span>
                                )}
                            </div>

                            <div className="text-sm text-gray-600 dark:text-gray-300 mb-2 flex items-center gap-1">
                                <Users size={14} /> Capacity: <span className="font-semibold">{table.capacity}</span>
                            </div>

                            {table.description && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">
                                    {table.description}
                                </p>
                            )}

                            <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
                                {table.images.map((img, i) => (
                                    <img key={i} src={img} alt="Table" className="w-12 h-12 rounded object-cover border border-gray-200 dark:border-gray-700" />
                                ))}
                            </div>
                        </div>
                    ))}

                    {(!formDetails.tables_for_booking || formDetails.tables_for_booking.length === 0) && (
                        <div className="col-span-full py-8 text-center border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400">
                            No tables added yet. Use the form below to create one.
                        </div>
                    )}
                </div>

                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm">
                    <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Plus size={20} className="text-brand-600" /> Add New Table
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        {/* Tag / Name */}
                        <div>
                            <label className={labelClass}>Table Tag / Name</label>
                            <div className="relative">
                                <Tag className="absolute left-3 top-3 text-gray-400" size={16} />
                                <input
                                    type="text"
                                    value={newTable.tag}
                                    onChange={(e) => handleChange('tag', e.target.value)}
                                    className={`${inputClass} pl-10`}
                                    placeholder="e.g. T-1, Window Seat, VIP"
                                />
                            </div>
                        </div>

                        {/* Capacity */}
                        <div>
                            <label className={labelClass}>Seating Capacity</label>
                            <div className="relative">
                                <Users className="absolute left-3 top-3 text-gray-400" size={16} />
                                <input
                                    type="number"
                                    min="1"
                                    value={newTable.capacity}
                                    onChange={(e) => handleChange('capacity', parseInt(e.target.value) || 0)}
                                    className={`${inputClass} pl-10`}
                                    placeholder="2"
                                />
                            </div>
                        </div>

                        {/* Booking Charges */}
                        <div>
                            <label className={labelClass}>Booking Charge (Optional)</label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-3 text-gray-400" size={16} />
                                <input
                                    type="number"
                                    min="0"
                                    value={newTable.booking_charges}
                                    onChange={(e) => handleChange('booking_charges', parseFloat(e.target.value) || 0)}
                                    className={`${inputClass} pl-10`}
                                    placeholder="0.00"
                                />
                            </div>
                        </div>
                        
                        {/* Description */}
                        <div className="md:col-span-2">
                            <label className={labelClass}>Description</label>
                            <textarea
                                value={newTable.description}
                                onChange={(e) => handleChange('description', e.target.value)}
                                className={inputClass}
                                rows={2}
                                placeholder="e.g. Quiet corner table with a view."
                            />
                        </div>
                    </div>

                    {/* Image Upload */}
                    <div className="mb-6">
                        <label className={labelClass}>Table Images</label>
                        <div className="flex flex-wrap gap-3 items-center">
                            
                            {/* Preview Images */}
                            {newTable.images.map((img, idx) => (
                                <div key={idx} className="relative w-20 h-20 group">
                                    <img src={img} alt="Preview" className="w-full h-full object-cover rounded-md border border-gray-300 dark:border-gray-600" />
                                    <button
                                        onClick={() => removeImageFromNewTable(idx)}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                    >
                                        <X size={12} />
                                    </button>
                                </div>
                            ))}

                            {/* Upload Button */}
                            <label className={`cursor-pointer w-20 h-20 flex flex-col items-center justify-center border-2 border-dashed rounded-md transition-colors
                                ${isFileUploading['images'] 
                                    ? 'border-brand-300 bg-brand-50 dark:bg-brand-900/20' 
                                    : 'border-gray-300 dark:border-gray-600 hover:border-brand-500 hover:bg-gray-50 dark:hover:bg-gray-800'
                                }`}
                            >
                                {isFileUploading['images'] ? (
                                    <div className="w-5 h-5 border-2 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <ImageIcon size={20} className="text-gray-400 mb-1" />
                                        <span className="text-[10px] text-gray-500">Upload</span>
                                    </>
                                )}
                                <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" disabled={isFileUploading['images']} />
                            </label>
                        </div>
                    </div>

                    {/* Add Button */}
                    <button
                        onClick={addTable}
                        disabled={isFileUploading['images'] || !newTable.tag}
                        className="w-full bg-brand-600 text-white py-2.5 rounded-md font-medium hover:bg-brand-700 transition active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                    >
                        Add Table
                    </button>
                </div>
            </>
            }
        </div>
    )
}

export default Tables;