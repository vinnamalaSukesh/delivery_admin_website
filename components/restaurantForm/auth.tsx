'use client'
import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { FormInput } from '../formInput';
import { faEdit, faEnvelope, faPhone, faUser } from '@fortawesome/free-solid-svg-icons';
import { toast } from 'sonner';
import api from '../request';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { RestaurantForm } from '@/forms/restaurant';
import { z } from 'zod';

function AuthDetails({ formDetails, setFormDetails }: {
    formDetails: z.infer<typeof RestaurantForm>,
    setFormDetails: React.Dispatch<React.SetStateAction<z.infer<typeof RestaurantForm>>>,
}) {
    const [sellerForm, setSellerForm] = useState({
        user_id: '',
        phone: '1111111111',
        name: '',
        email: '',
        password: ''
    });

    // Seller form state (OTP and verification)
    const [sellerOtp, setSellerOtp] = useState<string[]>(['1', '2', '3', '4', '5', '6']);
    const [sellerIsOtpSent, setSellerIsOtpSent] = useState(true);
    const [sellerIsVerified, setSellerIsVerified] = useState(false);
    const [sellerIsEditing, setSellerIsEditing] = useState(false);
    const sellerOtpInputRefs = useRef<HTMLInputElement[]>([]);

    useEffect(() => {
        if(formDetails?.user_id){
            setSellerIsOtpSent(true);
            setSellerIsVerified(true);
        }
    }, [formDetails]);

    const fetchSellerProfile = async () => {
        try {
            const res = await api.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/seller/profile`,{
                phone: sellerForm.phone
            } );
            if (res.status === 200) {
                const data = res.data;

                // Update form data
                setSellerForm((prev) => ({
                    ...prev,
                    phone: data.phone || prev.phone,
                    name: data.name || "",
                    email: data.email || "",
                    password: "", // Password usually isn't returned for security, user sets a new one if needed
                }));
                setFormDetails(prev => ({...prev, user_id: data._id || data.user_id}))

                setSellerIsVerified(true); // Unlock form
                setSellerIsOtpSent(false); // Hide OTP field to clean up UI

                // LOGIC: If any field is missing, force Edit Mode. Otherwise, Read-Only.
                if (!data.name || !data.email) {
                    setSellerIsEditing(true);
                } else {
                    setSellerIsEditing(false);
                }
            }
        } catch (error) {
            console.error("Error fetching seller profile", error);
        }
    }

    const sendSellerOtpMutation = useMutation({
        mutationFn: async (phone: string) => {
            const res = await api.post('/auth/send-otp', { phone_number: phone });
            return res.data;
        },
        onSuccess: () => {
            setSellerIsOtpSent(true);
            toast.success("Seller OTP sent successfully!");
        },
        onError: (error) => {
            console.error("Failed to send seller OTP", error);
            toast.error("Failed to send seller OTP");
        }
    });

    const verifySellerOtpMutation = useMutation({
        mutationFn: async (data: { phone: string; otp: string }) => {
            const res = await api.post('/auth/verify-otp', { phone_number: data.phone, otp_code: data.otp });
            return res.data;
        },
        onSuccess: () => {
            fetchSellerProfile();
        },
        onError: (error) => {
            console.error("Seller OTP verification failed", error);
            alert("Invalid Seller OTP");
        }
    });

    const saveSellerMutation = useMutation({
        mutationFn: async (data: {phone: string, name: string, email: string, password: string}) => {
            const payload = {
                name: data.name,
                phone: data.phone,
                email: data.email,
                password: data.password,
                role: "seller"
            };
            const res = await api.post(`/food/seller`, payload);
            return res;
        },
        onSuccess: () => {
            toast.success("Seller details saved successfully!");
            setSellerIsEditing(false);
        },
        onError: (error) => {
            console.error("Failed to save seller details", error);
            alert("Error saving seller details");
        }
    });

    // Seller handlers
    const handleSendSellerOtp = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        if (!sellerForm?.phone) return alert("Please enter seller phone number");
        sendSellerOtpMutation.mutate(sellerForm.phone);
    };

    const handleVerifySellerOtp = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const otpCode = sellerOtp.join('');
        if (otpCode.length !== 6) return alert("Please enter a valid 6-digit OTP");
        verifySellerOtpMutation.mutate({ phone: sellerForm.phone || '', otp: otpCode });
    }

    const handleSaveSeller = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        saveSellerMutation.mutate(sellerForm);
    }

    const handleSellerOtpChange = (index: number, value: string) => {
        if (isNaN(Number(value))) return;
        const newOtp = [...sellerOtp];
        newOtp[index] = value;
        setSellerOtp(newOtp);
        if (value && index < 5) {
            sellerOtpInputRefs.current[index + 1].focus();
        }
    };

    const handleSellerOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !sellerOtp[index] && index > 0) {
            sellerOtpInputRefs.current[index - 1]?.focus();
        }
    }

    const handleSellerInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSellerForm(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="w-full max-w-4xl mx-auto p-6 bg-white dark:bg-gray-900 shadow-md rounded-lg space-y-8">
            <div className="w-full max-w-2xl mx-auto p-6 bg-blue-50 dark:bg-gray-800 shadow-md rounded-lg space-y-6">
                <h2 className="text-2xl font-bold mb-4">
                    Seller Authentication
                </h2>

                <div className="w-100">
                    <div className="flex gap-2 items-center justify-between">
                        <FormInput
                            label='phone number'
                            name='phone'
                            type='text'
                            placeholder='Enter 10 digit number'
                            value={sellerForm.phone || ''}
                            onChange={handleSellerInputChange}
                            disabled={sellerIsVerified || sellerIsOtpSent}
                            icon={faPhone}
                        />
                        {!sellerIsVerified && (
                            <button
                                onClick={handleSendSellerOtp}
                                disabled={sendSellerOtpMutation.isPending || sellerIsOtpSent}
                                className="bg-brand-600 text-white px-4 py-2 h-10 mt-auto rounded hover:bg-brand-700 disabled:bg-brand-500"
                            >
                                {sendSellerOtpMutation.isPending ? "Sending..." : sellerIsOtpSent ? "OTP Sent" : "Send OTP"}
                            </button>
                        )}
                    </div>

                    {sellerIsOtpSent && !sellerIsVerified && (
                        <div className="bg-gray-50 dark:bg-gray-900 p-4 mt-5 rounded-md border border-gray-200">
                            <label className="text-sm font-medium mb-2 block">Enter verification code</label>
                            <div className="flex justify-between gap-2 mb-4">
                                {sellerOtp.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={(el) => { if (el) sellerOtpInputRefs.current[index] = el }}
                                        type="text"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleSellerOtpChange(index, e.target.value)}
                                        onKeyDown={(e) => handleSellerOtpKeyDown(index, e)}
                                        className="w-10 h-10 text-center border border-gray-300 rounded focus:border-brand-500 focus:outline-none"
                                    />
                                ))}
                            </div>
                            <button
                                onClick={handleVerifySellerOtp}
                                disabled={verifySellerOtpMutation.isPending}
                                className="w-full bg-brand-600 text-white py-2 rounded hover:bg-brand-700 disabled:bg-brand-300"
                            >
                                {verifySellerOtpMutation.isPending ? "Verifying..." : "Verify OTP"}
                            </button>
                        </div>
                    )}
                </div>

                {sellerIsVerified && (
                    <div className="space-y-4 border-t pt-6 mt-6">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-lg font-semibold">Seller Profile Details</h3>
                            {/* Show Edit button only if we are currently NOT editing */}
                            {!sellerIsEditing && (
                                <button
                                    onClick={(e) => { e.preventDefault(); setSellerIsEditing(true); }}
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
                            value={sellerForm.name || ''}
                            onChange={handleSellerInputChange}
                            disabled={!sellerIsEditing}
                            icon={faUser}
                        />

                        <FormInput
                            label='email address'
                            name='email'
                            type='email'
                            placeholder='email@example.com'
                            value={sellerForm.email || ''}
                            onChange={handleSellerInputChange}
                            disabled={!sellerIsEditing}
                            icon={faEnvelope}
                        />

                        {(!formDetails.user_id || sellerIsEditing) &&
                        <FormInput
                            label='password'
                            name='password'
                            type='password'
                            placeholder='Set a password'
                            value={sellerForm.password || ''}
                            onChange={handleSellerInputChange}
                            disabled={!sellerIsEditing}
                            icon={faUser}
                        />}

                        {/* Save Button - Only visible in Edit Mode */}
                        {sellerIsEditing && (
                            <div className="pt-4">
                                <button
                                    onClick={handleSaveSeller}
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
        </div>
    )
}

export default AuthDetails;
