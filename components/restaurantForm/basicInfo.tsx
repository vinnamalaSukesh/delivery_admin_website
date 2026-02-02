import React from 'react'

export const FormInput = ({ label, type, value, onChange, placeholder, className = "" }: 
    { label: string; type: string; value: any; onChange: (e: any) => void; placeholder?: string, className?: string }) => {
    return (
        <div className={className}>
            <label className="block mb-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">
                {label}
            </label>
            {type === "textarea" ? (
                <textarea
                    rows={3}
                    className="w-full border border-gray-300 p-2.5 rounded-xl transition-all outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                />
            ) : (
                <input
                    type={type}
                    className="w-full border border-gray-300 p-2.5 rounded-xl transition-all outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                />
            )}
        </div>
    )
}

function BasicInfo({ formDetails, setFormDetails }: { formDetails: any; setFormDetails: React.Dispatch<React.SetStateAction<any>> }) {
    const handleChange = (key: string, val: string) => {
        if (key === "cuisine_types" || key === "search_tags") {
            setFormDetails({ ...formDetails, [key]: val.split(",").map((item) => item.trim()) });
        } else {
            setFormDetails({ ...formDetails, [key]: val });
        }
    }
  return (
    <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Width Row */}
            <FormInput 
                label="Restaurant Name"
                type="text"
                className="md:col-span-1"
                value={formDetails.name}
                placeholder="e.g. The Green Kitchen"
                onChange={(e) => handleChange("name", e.target.value)}
            />

            <FormInput 
                label="Support Contact Number"
                type="tel"
                className="md:col-span-1"
                value={formDetails.contact_no}
                placeholder="e.g. +91 98765 43210"
                onChange={(e) => handleChange("support_contact_number", e.target.value)}
            />

            <FormInput 
                label="Restaurant Description"
                type="textarea"
                className="md:col-span-2"
                value={formDetails.description}
                placeholder="Tell customers about your heritage, specialty, and vibe..."
                onChange={(e) => handleChange("description", e.target.value)}
            />

            {/* Tags Row */}
            <FormInput 
                label="Cuisine Types"
                type="text"
                value={formDetails.cuisine_types.join(", ")}
                placeholder="Italian, Chinese, Street Food (comma separated)"
                onChange={(e) => handleChange("cuisine_types", e.target.value)}
            />

            <FormInput 
                label="Search Tags"
                type="text"
                value={formDetails.search_tags.join(", ")}
                placeholder="Spicy, Breakfast, Healthy, Family Friendly"
                onChange={(e) => handleChange("search_tags", e.target.value)}
            />

            {/* Pure Veg Switch */}
            <div className="md:col-span-2 flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-gray-100 dark:border-gray-800">
                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <label className="text-sm font-bold text-gray-700 dark:text-gray-300">
                            Pure Veg Restaurant?
                        </label>
                        {/* Visual Badge Indicator */}
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                            formDetails.is_pure_veg 
                            ? "bg-green-50 border-green-200 text-green-600" 
                            : "bg-red-50 border-red-200 text-red-600"
                        }`}>
                            {formDetails.is_pure_veg ? "Pure Veg" : "Veg & Non-Veg"}
                        </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Turn this on only if you do not serve meat or egg products in your kitchen.
                    </p>
                </div>

                {/* The Switch Component */}
                <button
                    type="button"
                    onClick={() => setFormDetails({ ...formDetails, is_pure_veg: !formDetails.is_pure_veg })}
                    className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors duration-300 focus:outline-none ${
                        formDetails.is_pure_veg ? 'bg-brand-600' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                >
                    <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${
                            formDetails.is_pure_veg ? 'translate-x-7' : 'translate-x-1'
                        }`}
                    />
                </button>
            </div>
        </div>
    </div>
  )
}

export default BasicInfo