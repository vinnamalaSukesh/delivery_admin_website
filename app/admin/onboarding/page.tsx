'use client'
import { useEffect, useState } from 'react'
import AuthDetails from '@/components/restaurantForm/auth';
import dynamic from 'next/dynamic';
const BasicInfo = dynamic(() => import('../../../components/restaurantForm/basicInfo'))
const Location = dynamic(() => import('../../../components/restaurantForm/location'))
const AdditionalDetails = dynamic(() => import('../../../components/restaurantForm/additionalDetails'))
const Gallery = dynamic(() => import('../../../components/restaurantForm/Gallery'))
const BankDetails = dynamic(() => import('@/components/restaurantForm/bankDetails'))
const Tables = dynamic(() => import('@/components/restaurantForm/tables'));

import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import api from '@/components/request';
import {RestaurantForm, TRestaurantForm} from '@/forms/restaurant';
const STEPS = [ 'Authentication' ,'Basic Info', 'Location & Hours', 'Additional Details', 'Gallery', 'Payments', 'Tables for Booking' ];

function Page() {
  const [tab, setTab] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const progress = ((tab + 1) / STEPS.length) * 100;
  const router = useRouter();
  
  const [authForm, setAuthForm] = useState({ user_id: '', phone: '8688246389', name: '', email: '', password: '' }) 
  const [formDetails, setFormDetails] = useState<TRestaurantForm>({
    name: "Delhi Highway - The Royal Dhaba",
    description: "Experience the rich flavors of Punjab with our slow-cooked Dal Makhani, soft Naans, and spicy curries. A perfect family dining destination.",
    cuisine_types: ["North Indian", "Punjabi", "Tandoor", "Chinese"],
    search_tags: ["Dal Makhani", "Paneer Butter Masala", "Lassi", "Kulcha", "Thali"],
    is_pure_veg: false, // Changed to false for variety, though images are veg
    contact_no: "+91 80 2553 9876",

    full_address: "No. 45, 1st A Cross Rd, KHB Colony, 5th Block, Koramangala",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560095",
    landmark: "Behind Nexus Mall (Forum)",
    google_maps_link: "https://maps.app.goo.gl/KoramangalaExample",
    // Coordinates for Koramangala 5th Block (approx 1.2km from BTM location)
    location_coordinates: [77.6155, 12.9345], // [longitude, latitude]
    region_id: '',

    opening_time: "11:00",
    closing_time: "23:00",
    operating_days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],

    average_prep_time: 25,
    min_order_value: 200,
    packaging_charges: 25,
    pricing_for_two: 800, 
    
    fssai_number: "11223344556677",
    gst_number: "29AAAAA1234A1Z5",
    fssai_certificate: "https://collection.cloudinary.com/dgejnvhf2/025be7f8e44d05080fce8e62207de37a",

    cover_image: "https://res.cloudinary.com/dgejnvhf2/image/upload/v1769329654/Restaurant-Food-Promotion-Facebook-Cover-Design-scaled_uqy5cp.jpg",
    menu_images: [
      "https://res.cloudinary.com/dgejnvhf2/image/upload/v1769318283/menu-card-design-company-in-bangalore_hmo2cj.jpg",
      "https://res.cloudinary.com/dgejnvhf2/image/upload/v1769318283/whatsapp-image-2025-03-23-at-64519-pm-2_lbrfrw.jpg"
    ],
    food_images: [
      "https://res.cloudinary.com/dgejnvhf2/image/upload/v1769318493/alu_matar_dry_kmmex6.jpg",
      "https://res.cloudinary.com/dgejnvhf2/image/upload/v1769318494/chana_masala_tbcrx0.webp",
      "https://res.cloudinary.com/dgejnvhf2/image/upload/v1769318496/veg_jhalfreji_vziwvt.jpg",
      "https://res.cloudinary.com/dgejnvhf2/image/upload/v1769318493/alu_dum_qkiqhf.jpg"
    ],
    kitchen_images: [
      "https://res.cloudinary.com/dgejnvhf2/image/upload/v1769319088/professional-stainless-steel-kitchen-design-photo-was-made-restouraunt_613910-12332_sjrrj3.avif",
      "https://res.cloudinary.com/dgejnvhf2/image/upload/v1769319087/Kitchen-Slider.jpg_egbr68.webp"
    ],
    interior_images: [
      "https://res.cloudinary.com/dgejnvhf2/image/upload/v1769319231/the-veg-venjan-restaurant-ambience_cfvyhw.jpg",
      "https://res.cloudinary.com/dgejnvhf2/image/upload/v1769319230/images_w5v7pn.jpg"
    ],
    allow_take_away: true,
    allow_table_booking: true,

    tables_for_booking: [
      {
        tag: "Maharaja Family Suite",
        description: "Premium seating with traditional decor for large groups.",
        capacity: 10,
        booking_charges: 500,
        images: ["https://res.cloudinary.com/dgejnvhf2/image/upload/v1769402934/big-restaurant-chair-table-set_vwngf9.jpg"]
      },
      {
        tag: "Couple Corner",
        description: "Cozy 2-seater table near the window.",
        capacity: 2,
        booking_charges: 100,
        images: ["https://res.cloudinary.com/dgejnvhf2/image/upload/v1769402934/Hbfe3019aeb894f9daba25c69e65763d3P_lvkexw.avif"]
      }
    ],

    account_holder_name: "Delhi Highway Foods Pvt Ltd",
    account_number: "91502005678123",
    bank_name: "ICICI Bank",
    branch_name: "Koramangala 80 Feet Road",
    ifsc_code: "ICIC0000256",
    account_type: "current",
    upi_id: "delhihighway@okicici",
    bank_verified: true,

    commission_rate: 15,
    verified: true,
  });

  useEffect(() => {
    localStorage.getItem('formDetails') && setFormDetails(JSON.parse(localStorage.getItem('formDetails') || '{}'));
    localStorage.getItem('authForm') && setAuthForm(JSON.parse(localStorage.getItem('authForm') || '{}'));
  }, []);
  
  useEffect(() => {
    localStorage.setItem('formDetails', JSON.stringify(formDetails));
    localStorage.setItem('authForm', JSON.stringify(authForm));
  }, [formDetails, authForm]);

  const handleNext = () => {
    if (tab < STEPS.length - 1) setTab(tab + 1);
  };

  const handleBack = () => {
    if (tab > 0) setTab(tab - 1);
  };

  const registerMutation = useMutation({
    mutationFn: async (payload: TRestaurantForm) => {
      const response = await api.post('/food/restaurant/register', payload);
      return response
    },
    onSuccess: () => {
      // queryClient.invalidateQueries({ queryKey: ['adminRestaurants'] });
      router.push('/admin/restaurants');
    },
    onError: (error) => {
      console.error("Error registering restaurant:", error);
    },
  });

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const payload = {
      ...formDetails,
      user_id: authForm.user_id
    }
    registerMutation.mutate(payload)
  }
  return (
    <div className="max-w-5xl mx-auto">
      <div className="">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Register Restaurant</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Join our network and start growing your business.</p>
      </div>

      <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mb-8 overflow-hidden">
        <div 
          className="bg-brand-600 h-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto no-scrollbar mb-8">
        {STEPS.map((step, index) => (
          <button
            key={index}
            onClick={() => setTab(index)}
            className={`flex-shrink-0 px-6 py-4 text-sm font-bold border-b-2 transition-all duration-200 ${
              index === tab 
                ? 'border-brand-600 text-brand-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <span className={`inline-flex items-center justify-center w-6 h-6 mr-2 rounded-full text-xs ${
               index <= tab ? 'bg-brand-100 text-brand-600' : 'bg-gray-100 text-gray-400'
            }`}>
              {index + 1}
            </span>
            {step}
          </button>
        ))}
      </div>

      {tab === 0 ? <AuthDetails formDetails={authForm} setFormDetails={setAuthForm} />
      :tab === 1 ? <BasicInfo formDetails={formDetails} setFormDetails={setFormDetails} /> 
      :tab === 2 ? <Location formDetails={formDetails} setFormDetails={setFormDetails} /> 
      :tab === 3 ? <AdditionalDetails formDetails={formDetails} setFormDetails={setFormDetails} /> 
      :tab === 4 ? <Gallery formDetails={formDetails} setFormDetails={setFormDetails} />
      :tab === 5 ? <BankDetails formDetails={formDetails} setFormDetails={setFormDetails} /> 
      :tab === 6 ? <Tables formDetails={formDetails} setFormDetails={setFormDetails} />
      : null}

      <div className="mt-10 flex items-center justify-between bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-800 shadow-lg">
        <button
          onClick={handleBack}
          disabled={tab === 0}
          className={`flex items-center px-6 py-3 rounded-xl font-bold transition-all ${
            tab === 0 
              ? "opacity-0 cursor-default" 
              : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          }`}
        >
          <ChevronLeft className="mr-2 h-5 w-5" />
          Previous
        </button>

        <div className="hidden md:block text-sm text-gray-400 font-medium">
          Step {tab + 1} of {STEPS.length}: {STEPS[tab]}
        </div>

        {tab === STEPS.length - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center px-8 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-lg shadow-brand-200 dark:shadow-none transition-all transform hover:-translate-y-0.5 disabled:bg-gray-400"
          >
            {isSubmitting ? "Processing..." : "Submit Registration"}
            {!isSubmitting && <Check className="ml-2 h-5 w-5" />}
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="flex items-center px-8 py-3 bg-gray-900 dark:bg-brand-600 hover:bg-black dark:hover:bg-brand-700 text-white rounded-xl font-bold shadow-lg transition-all transform hover:-translate-y-0.5"
          >
            Next Step
            <ChevronRight className="ml-2 h-5 w-5" />
          </button>
        )}
      </div>

    </div>
  )
}
export default Page