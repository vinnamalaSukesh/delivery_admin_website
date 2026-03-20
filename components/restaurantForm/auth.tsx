'use client'
import { useMutation } from '@tanstack/react-query';
import { RestaurantForm } from '../../types/restaurant';
import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { FormInput } from '../formInput';
import { faEdit, faEnvelope, faL, faPhone, faUser } from '@fortawesome/free-solid-svg-icons';
import { toast } from 'sonner';
import api from '../request';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useConfigStore } from '@/store/config';

function AuthDetails({ formDetails, setFormDetails }: { formDetails: {user_id: string, phone: string, name: string, email: string, password: string}, setFormDetails: React.Dispatch<React.SetStateAction<{user_id: string, phone: string, name: string, email: string, password: string}>> }) {
    const { config } = useConfigStore();
    const [otp, setOtp] = useState<string[]>(['1', '2', '3', '4', '5', '6']);
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [isVerified, setIsVerified] = useState(false);
    const [isEditing, setIsEditing] = useState(false); 
    const otpInputRefs = useRef<HTMLInputElement[]>([]);

    useEffect(() => {
        if(formDetails?.user_id){
            setIsOtpSent(true);
            setIsVerified(true);
        }
    }, [formDetails]);

    const fetchProfile = async () => {
        try {
            const res = await api.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/seller/profile`,{
                phone: formDetails.phone
            } );
            if (res.status === 200) {
                const data = res.data;
                
                // Update form data
                setFormDetails((prev) => ({
                    ...prev,
                    user_id: data._id || prev.user_id,
                    phone: data.phone || prev.phone,
                    name: data.name || "",
                    email: data.email || "",
                    password: "", // Password usually isn't returned for security, user sets a new one if needed
                }));

                setIsVerified(true); // Unlock form
                setIsOtpSent(false); // Hide OTP field to clean up UI

                // LOGIC: If any field is missing, force Edit Mode. Otherwise, Read-Only.
                if (!data.name || !data.email) {
                    setIsEditing(true);
                } else {
                    setIsEditing(false);
                }
            }
        } catch (error) {
            console.error("Error fetching profile", error);
        }
    }

    const sendOtpMutation = useMutation({
        mutationFn: async (phone: string) => {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`, { phone_number: phone });
            return res.data;
        },
        onSuccess: () => {
            setIsOtpSent(true);
            toast.success("OTP sent successfully!");
        },
        onError: (error) => {
            console.error("Failed to send OTP", error);
            toast.error("Failed to send OTP");
        }
    });

    const verifyOtpMutation = useMutation({
        mutationFn: async (data: { phone: string; otp: string }) => {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/verify-otp`,
                { phone_number: data.phone, otp_code: data.otp }, { withCredentials: true });
            return res.data;
        },
        onSuccess: () => {
            fetchProfile(); 
        },
        onError: (error) => {
            console.error("OTP verification failed", error);
            alert("Invalid OTP");
        }
    });

    const saveSellerMutation = useMutation({
        mutationFn: async (data: {phone: string, name: string, email: string, password: string}) => {
            const payload = {
                name: data.name,
                phone: data.phone,
                email: data.email,
                password: data.password,
                role: config?.food_delivery_model === "market_place" ? "seller" : "store_manager"
            };
            const res = await api.post(`/food/seller`, payload, { withCredentials: true });
            return res;
        },
        onSuccess: () => {
            alert("Seller details saved successfully!");
            setIsEditing(false);
        },
        onError: (error) => {
            console.error("Failed to save seller details", error);
            alert("Error saving details");
        }
    });

    const handleSendOtp = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        if (!formDetails?.phone) return alert("Please enter phone number");
        sendOtpMutation.mutate(formDetails.phone);
    };

    const handleVerifyOtp = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const otpCode = otp.join('');
        if (otpCode.length !== 6) return alert("Please enter a valid 6-digit OTP");
        verifyOtpMutation.mutate({ phone: formDetails.phone || '', otp: otpCode });
    }

    const handleSave = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        saveSellerMutation.mutate(formDetails);
    }

    const handleOtpChange = (index: number, value: string) => {
        if (isNaN(Number(value))) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        if (value && index < 5) {
            otpInputRefs.current[index + 1].focus();
        }
    };

    const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpInputRefs.current[index - 1]?.focus();
        }
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormDetails(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="w-full max-w-2xl mx-auto p-6 bg-white dark:bg-gray-900 shadow-md rounded-lg space-y-6">
            <h2 className="text-2xl font-bold mb-4">{config?.food_delivery_model === "market_place" ? "Seller": "Store Manager"} Authentication</h2>

            <div className="w-100">
                <div className="flex gap-2 items-center justify-between">
                    <FormInput
                        label='phone number'
                        name='phone'
                        type='text'
                        placeholder='Enter 10 digit number'
                        value={formDetails.phone || ''}
                        onChange={handleInputChange}
                        disabled={isVerified || isOtpSent}
                        icon={faPhone}
                    />
                    {!isVerified && (
                        <button
                            onClick={handleSendOtp}
                            disabled={sendOtpMutation.isPending || isOtpSent}
                            className="bg-brand-600 text-white px-4 py-2 h-10 mt-auto rounded hover:bg-brand-700 disabled:bg-brand-500"
                        >
                            {sendOtpMutation.isPending ? "Sending..." : isOtpSent ? "OTP Sent" : "Send OTP"}
                        </button>
                    )}
                </div>

                {isOtpSent && !isVerified && (
                    <div className="bg-gray-50 dark:bg-gray-900 p-4 mt-5 rounded-md border border-gray-200">
                        <label className="text-sm font-medium mb-2 block">Enter verification code</label>
                        <div className="flex justify-between gap-2 mb-4">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    ref={(el) => { if (el) otpInputRefs.current[index] = el }}
                                    type="text"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                    className="w-10 h-10 text-center border border-gray-300 rounded focus:border-brand-500 focus:outline-none"
                                />
                            ))}
                        </div>
                        <button
                            onClick={handleVerifyOtp}
                            disabled={verifyOtpMutation.isPending}
                            className="w-full bg-brand-600 text-white py-2 rounded hover:bg-brand-700 disabled:bg-brand-300"
                        >
                            {verifyOtpMutation.isPending ? "Verifying..." : "Verify OTP"}
                        </button>
                    </div>
                )}
            </div>

            {isVerified && (
                <div className="space-y-4 border-t pt-6 mt-6">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-semibold">Profile Details</h3>
                        {/* Show Edit button only if we are currently NOT editing */}
                        {!isEditing && (
                            <button
                                onClick={(e) => { e.preventDefault(); setIsEditing(true); }}
                                className="text-white font-semibold shadow-sm bg-yellow-600 p-0.5 px-3 rounded-sm text-sm hover:underline"
                            >
                                <FontAwesomeIcon icon={faEdit} /> Edit Details
                            </button>
                        )}
                    </div>

                    <FormInput
                        label='full name'
                        name='name'
                        type='text'
                        placeholder='Owner Name'
                        value={formDetails.name || ''}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        icon={faUser}
                    />

                    <FormInput
                        label='email address'
                        name='email'
                        type='email'
                        placeholder='email@example.com'
                        value={formDetails.email || ''}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        icon={faEnvelope}
                    />

                    {!formDetails.user_id || isEditing &&
                    <FormInput
                        label='password'
                        name='password'
                        type='password'
                        placeholder='Set a password'
                        value={formDetails.password || ''}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        icon={faUser}
                    />}

                    {/* Save Button - Only visible in Edit Mode */}
                    {isEditing && (
                        <div className="pt-4">
                            <button
                                onClick={handleSave}
                                disabled={saveSellerMutation.isPending}
                                className="w-full bg-brand-600 text-white font-bold py-3 rounded hover:bg-brand-700 transition disabled:opacity-50"
                            >
                                {saveSellerMutation.isPending ? "Saving..." : "Save & Continue"}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default AuthDetails;