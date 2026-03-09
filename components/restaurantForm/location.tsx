'use client';

import { useQuery } from '@tanstack/react-query';
import api from '../request';
import React, { useState, useEffect } from 'react'
import { FormInput } from './basicInfo';
import { useAuthStore } from '@/store/auth';

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function Location({ formDetails, setFormDetails }: { formDetails: any; setFormDetails: React.Dispatch<React.SetStateAction<any>> }) {
    const { user } = useAuthStore()
    const [selectedRole, setSelectedRole] = useState('');

    const handleChange = (key: string, val: any) => {
        setFormDetails({ ...formDetails, [key]: val });
    }

    useEffect(() => {
        const storedRole = localStorage.getItem('userRole');
        setSelectedRole(storedRole || '');
    }, []);

    const toggleDay = (day: string) => {
        const currentDays = formDetails.operating_days || [];
        const newDays = currentDays.includes(day)
            ? currentDays.filter((d: string) => d !== day)
            : [...currentDays, day];
        handleChange("operating_days", newDays);
    };
    const { data: regions } = useQuery({
        queryKey: ['regions'],
        queryFn: async () => {
            const res = await api.get(`/admin/regions/${user?._id}`);
            if(res.status === 200){
                return res.data;
            }
            return [];
        },
    })
    return (
        <div className="space-y-10">
            {/* --- SECTION 1: PHYSICAL ADDRESS --- */}
            <div>
                <div className="border-b border-gray-100 dark:border-gray-700 pb-2 mb-6">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">Physical Location</h2>
                    <p className="text-sm text-gray-500">Where can customers find your delicious food?</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormInput
                        label="Full Address"
                        type="textarea"
                        className="md:col-span-2"
                        value={formDetails.full_address}
                        placeholder="House/Flat No., Building Name, Street..."
                        onChange={(e) => handleChange("full_address", e.target.value)}
                    />
                    <FormInput
                        label="Landmark"
                        type="text"
                        value={formDetails.landmark}
                        placeholder="e.g. Near City Mall"
                        onChange={(e) => handleChange("landmark", e.target.value)}
                    />
                    <FormInput
                        label="City"
                        type="text"
                        value={formDetails.city}
                        placeholder="e.g. Hyderabad"
                        onChange={(e) => handleChange("city", e.target.value)}
                    />
                    <FormInput
                        label="State"
                        type="text"
                        value={formDetails.state}
                        placeholder="e.g. Telangana"
                        onChange={(e) => handleChange("state", e.target.value)}
                    />
                    <FormInput
                        label="Pincode"
                        type="text"
                        value={formDetails.pincode}
                        placeholder="6-digit code"
                        onChange={(e) => handleChange("pincode", e.target.value)}
                    />
                    {selectedRole === 'admin' &&<select
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                        value={regions?.find((r: any) => r.id === formDetails.region_id)?.name || ''}
                        onChange={(e) => handleChange("region_id", e.target.value)}
                    >
                        <option value="" disabled>Select Region</option>
                        {regions && regions.map((region: any) => (
                            <option key={region.id} value={region.id}>{region.name}</option>
                        ))}
                    </select>}
                </div>
            </div>

            {/* --- SECTION 2: MAPS & CONTACT --- */}
            <div>
                <div className="border-b border-gray-100 dark:border-gray-700 pb-2 mb-6">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">Digital Presence</h2>
                    <p className="text-sm text-gray-500">Coordinates and contact for delivery tracking.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormInput
                        label="Google Maps Link"
                        type="text"
                        className="md:col-span-2"
                        value={formDetails.google_maps_link}
                        placeholder="Paste URL from Google Maps"
                        onChange={(e) => handleChange("google_maps_link", e.target.value)}
                    />
                    <FormInput
                        label="Latitude"
                        type="number"
                        value={formDetails.location_coordinates ? formDetails.location_coordinates[1] : ''}
                        placeholder="e.g. 17.3850"
                        onChange={(e) => handleChange("location_coordinates", [formDetails.location_coordinates ? formDetails.location_coordinates[0] : 0, parseFloat(e.target.value)])}
                    />
                    <FormInput
                        label="Longitude"
                        type="number"
                        value={formDetails.location_coordinates ? formDetails.location_coordinates[0] : ''}
                        placeholder="e.g. 78.4867"
                        onChange={(e) => handleChange("location_coordinates", [parseFloat(e.target.value), formDetails.location_coordinates ? formDetails.location_coordinates[1] : 0])}
                    />
                </div>
            </div>

            {/* --- SECTION 3: OPERATING HOURS --- */}
            <div>
                <div className="border-b border-gray-100 dark:border-gray-700 pb-2 mb-6">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">Operating Hours</h2>
                    <p className="text-sm text-gray-500">Set your opening times and weekly off days.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <FormInput
                        label="Opening Time"
                        type="time"
                        value={formDetails.opening_time}
                        onChange={(e) => handleChange("opening_time", e.target.value)}
                    />
                    <FormInput
                        label="Closing Time"
                        type="time"
                        value={formDetails.closing_time}
                        onChange={(e) => handleChange("closing_time", e.target.value)}
                    />
                </div>

                {/* Day Selector */}
                <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Operational Days
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {DAYS.map((day) => (
                            <button
                                key={day}
                                type="button"
                                onClick={() => toggleDay(day)}
                                className={`px-4 py-2 text-xs md:text-sm font-bold rounded-xl border-2 transition-all ${
                                    formDetails.operating_days.includes(day)
                                        ? "bg-brand-50 border-brand-600 text-brand-600 dark:bg-brand-900/30 shadow-sm"
                                        : "bg-white border-gray-200 text-gray-400 hover:border-brand-200 dark:bg-gray-800 dark:border-gray-700"
                                }`}
                            >
                                {day.substring(0, 3)}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Location;