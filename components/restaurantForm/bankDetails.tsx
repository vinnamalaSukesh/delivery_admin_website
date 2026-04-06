'use client'
import { RestaurantForm } from '@/forms/restaurant'
import { z } from 'zod'
import React, { useState, useEffect } from 'react'
import { FormInput } from '../formInput'
import { faUser, faIdCard, faUniversity, faCodeBranch, faBuilding, faWallet, faMobileAlt, faPercent } from '@fortawesome/free-solid-svg-icons'
import { Switch } from '../ui/switch'

function BankDetails({ 
    formDetails, 
    setFormDetails 
}: { 
    formDetails: z.infer<typeof RestaurantForm>, 
    setFormDetails: React.Dispatch<React.SetStateAction<z.infer<typeof RestaurantForm>>> 
}) {
    const [role, setRole] = useState('');

    useEffect(() => {
        const storedRole = localStorage.getItem('userRole');
        setRole(storedRole || '');
    }, []);
    const handleBankChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormDetails(prev => ({ ...prev, [name]: value }));
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormDetails(prev => ({
            ...prev,
            [name]: name === 'commission_rate' ? parseFloat(value) || 0 : value
        }));
    };
    
    return (
        <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 border-b pb-2">
                Banking Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                    label="Account Holder Name"
                    name="account_holder_name"
                    type="text"
                    placeholder="As per bank records"
                    value={formDetails?.account_holder_name}
                    onChange={handleBankChange}
                    icon={faUser}
                />

                <FormInput
                    label="Account Number"
                    name="account_number"
                    type="text"
                    placeholder="Enter bank account number"
                    value={formDetails?.account_number}
                    onChange={handleBankChange}
                    icon={faIdCard}
                />

                <FormInput
                    label="Bank Name"
                    name="bank_name"
                    type="text"
                    placeholder="e.g. HDFC Bank"
                    value={formDetails?.bank_name}
                    onChange={handleBankChange}
                    icon={faUniversity}
                />

                <FormInput
                    label="Branch Name"
                    name="branch_name"
                    type="text"
                    placeholder="Branch location"
                    value={formDetails?.branch_name}
                    onChange={handleBankChange}
                    icon={faCodeBranch}
                />

                <FormInput
                    label="IFSC Code"
                    name="ifsc_code"
                    type="text"
                    placeholder="e.g. HDFC0001234"
                    value={formDetails?.ifsc_code}
                    onChange={handleBankChange}
                    icon={faBuilding}
                />

                <FormInput
                    label="Account Type"
                    name="account_type"
                    type="text"
                    placeholder="savings or current"
                    value={formDetails?.account_type}
                    onChange={handleBankChange}
                    icon={faWallet}
                />

                <FormInput
                    label="UPI ID"
                    name="upi_id"
                    type="text"
                    placeholder="username@bank"
                    value={formDetails?.upi_id}
                    onChange={handleBankChange}
                    icon={faMobileAlt}
                />
                {role === 'admin' && <div className='flex items-center justify-center'>
                    <Switch checked={formDetails.bank_verified || false}
                        onCheckedChange={(checked) => setFormDetails({
                            ...formDetails,
                            bank_verified: checked
                        })}
                    />
                    <span className="ml-3 text-sm font-medium text-brand-700 dark:text-brand-300">Bank Verified</span>
                </div>}
            </div>

            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 border-b pb-2 mt-8">
                Platform Settings
            </h3>

            {role === 'admin' && <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                    label="Commission Rate (%)"
                    name="commission_rate"
                    type="number"
                    placeholder="10"
                    value={formDetails?.commission_rate?.toString()}
                    onChange={handleInputChange}
                    icon={faPercent}
                />
            </div>
            }
        </div>
    )
}

export default BankDetails