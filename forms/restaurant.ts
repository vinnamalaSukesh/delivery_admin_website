import { z } from "zod";

export const RestaurantForm = z.object({
    name: z.string().min(1, "Restaurant name is required"),
    description: z.string().min(1, "Description is required"),
    contact_no: z.string().min(1, "Contact number is required"),
    
    cuisine_types: z.array(z.string()),
    search_tags: z.array(z.string()),
    is_pure_veg: z.boolean(),
    
    full_address: z.string().min(1, "Full address is required"),
    landmark: z.string().min(1, "Landmark is required"),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    pincode: z.string().min(1, "Pincode is required"),
    google_maps_link: z.string().min(1, "Google Maps link is required"),
    location_coordinates: z.tuple([z.number(), z.number()]), 
    region_id: z.string().min(1, "Region ID is required"),
  
    opening_time: z.string().min(1, "Opening time is required"), 
    closing_time: z.string().min(1, "Closing time is required"), 
    operating_days: z.array(z.string()).min(1, "Operating days are required"),
  
    average_prep_time: z.number().min(1, "Average preparation time is required"),
    min_order_value: z.number().min(1, "Minimum order value is required"),
    packaging_charges: z.number().min(0, "Packaging charges are required"),
    pricing_for_two: z.number().min(1, "Pricing for two is required"), 
 
    fssai_number: z.string().min(1, "FSSAI number is required"),
    fssai_certificate: z.union([z.instanceof(File), z.string(), z.null()]),
    gst_number: z.string().min(1, "GST number is required"),
  
    cover_image: z.union([z.instanceof(File), z.string(), z.null()]),
    menu_images: z.array(z.union([z.instanceof(File), z.string()])),
    kitchen_images: z.array(z.union([z.instanceof(File), z.string()])),
    interior_images: z.array(z.union([z.instanceof(File), z.string()])),
    food_images: z.array(z.union([z.instanceof(File), z.string()])),
    allow_table_booking: z.boolean(),
    allow_take_away: z.boolean(),
    tables_for_booking: z.array(z.object({
      capacity: z.number().min(1, "Table capacity is required"),
      images: z.array(z.string()),
      tag: z.string().min(1, "Table tag is required"),
      description: z.string().min(1, "Table description is required"),
      booking_charges: z.number().min(0, "Booking charges are required"),
    })),
    account_holder_name: z.string().min(1, "Account holder name is required"),
    account_number: z.string().min(1, "Account number is required"),
    bank_name: z.string().min(1, "Bank name is required"),
    branch_name: z.string().min(1, "Branch name is required"),
    ifsc_code: z.string().min(1, "IFSC code is required"),
    account_type: z.string().min(1, "Account type is required"),
    upi_id: z.string().min(1, "UPI ID is required"),
    commission_rate: z.number().min(0, "Commission rate is required"),
    bank_verified: z.boolean().optional(),
    verified: z.boolean().optional(),
    age: z.number().min(18, "You must be 18+").optional(),

    }).refine((data) =>  {
        
});

export type TRestaurantForm = z.infer<typeof RestaurantForm>;