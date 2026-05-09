"use client";

import React, { useState } from "react";
import api from "@/components/request";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// --- TypeScript Enums (Mirroring Python Enums) ---

export enum CouponType {
  REGION_SPECIFIC = "REGION_SPECIFIC",
  CATEGORY_SPECIFIC = "CATEGORY_SPECIFIC",
  USER_SPECIFIC = "USER_SPECIFIC",
  ITEM_SPECIFIC = "ITEM_SPECIFIC",
}

export enum DiscountType {
  PERCENTAGE = "PERCENTAGE",
  FLAT_AMOUNT = "FLAT_AMOUNT",
  FREE_DELIVERY = "FREE_DELIVERY",
}

export enum CreatedByRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  SELLER = "SELLER",
}

export enum ItemTypes {
  FOOD = "FOOD",
  GROCERY = "GROCERY",
  PHARMACY = "PHARMACY",
  ALL = "ALL",
}

export enum UserSegments {
  NEW_USERS = "NEW_USERS",
  HIGH_SPENDERS = "HIGH_SPENDERS",
  ACTIVE_USERS = "ACTIVE_USERS",
  DORMANT_15DAYS = "DORMANT_15DAYS",
  CHURN_RISK_30_DAYS = "CHURN_RISK_30_DAYS",
  BUDGET_SHOPPERS = "BUDGET_SHOPPERS",
  FREQUENT_BUYERS = "FREQUENT_BUYERS",
  CART_ABANDONED = "CART_ABANDONED",
  ORDER_CANCELLED_VICTIMS = "ORDER_CANCELLED_VICTIMS",
  PREMIUM_MEMBERS = "PREMIUM_MEMBERS",
  BIRTHDAY_MONTHS = "BIRTHDAY_MOTH",
  STUDENTS = "STUDENTS",
}

// --- TypeScript Interfaces (Mirroring Python Models) ---

export interface CouponPayload {
  code: string;
  type: CouponType;
  discount_type: DiscountType;
  discount_value: number;
  min_order_value: number;
  max_discount_amount?: number | null;
  start_date: string;
  end_date: string;
  usage_limit_per_user: number;
  total_usage_limit: number;
  is_active: boolean;
  applicable_item_categories?: string[] | null;
  applicable_regions?: string[] | null;
  applicable_item_types?: ItemTypes[] | null;
  user_segments?: UserSegments[] | null;
}

export interface Coupon extends CouponPayload {
  _id: string;
  total_used: number;
  created_at: string;
  createdBy?: any; // Represents Link[User]
}

// --- Custom MultiSelect Component ---

const MultiSelectDropdown = ({
  options,
  selectedValues,
  onChange,
  name,
  label,
}: {
  options: { value: string; label: string }[];
  selectedValues: string[];
  onChange: (name: string, values: string[]) => void;
  name: string;
  label: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOption = (val: string) => {
    const newValues = selectedValues.includes(val)
      ? selectedValues.filter((v) => v !== val)
      : [...selectedValues, val];
    onChange(name, newValues);
  };

  return (
    <div className="relative">
      <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <div
        className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded p-2 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-sm cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        {selectedValues.length > 0 ? `${selectedValues.length} selected` : "Select options..."}
      </div>
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded shadow-lg max-h-60 overflow-auto">
          {options.length === 0 ? (
            <div className="px-4 py-2 text-sm text-slate-500">No options available</div>
          ) : (
            options.map((opt) => (
              <label key={opt.value} className="flex items-center px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedValues.includes(opt.value)}
                  onChange={() => toggleOption(opt.value)}
                  className="mr-2 rounded border-slate-300 dark:border-slate-600 text-brand-600 focus:ring-brand-500 bg-white dark:bg-slate-900"
                />
                <span className="text-sm text-slate-700 dark:text-slate-300">{opt.label}</span>
              </label>
            ))
          )}
        </div>
      )}
    </div>
  );
};

// --- React Component ---

export default function CouponsPage() {
  const queryClient = useQueryClient();

  // Fetch existing coupons
  const {
    data: coupons,
    isLoading,
    isError,
  } = useQuery<Coupon[]>({
    queryKey: ["coupons"],
    queryFn: async () => {
      const response = await api.post("/coupons/available", {});
      return response.data;
    },
  });

  // Fetch categories
  const { data: categories } = useQuery({
    queryKey: ["menu_categories"],
    queryFn: async () => {
      const response = await api.get("/food/menu_categories");
      return response.data;
    },
  });

  // Fetch regions
  const { data: regions } = useQuery({
    queryKey: ["regions"],
    queryFn: async () => {
      const response = await api.get("/admin/regions");
      return response.data;
    },
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCouponId, setEditingCouponId] = useState<string | null>(null);
  
  const defaultFormData: CouponPayload = {
    code: "SUMMER20",
    type: CouponType.USER_SPECIFIC,
    discount_type: DiscountType.PERCENTAGE,
    discount_value: 20,
    min_order_value: 100,
    max_discount_amount: 50,
    start_date: "2024-06-01T00:00",
    end_date: "2024-08-31T23:59",
    usage_limit_per_user: 1,
    total_usage_limit: 1000,
    is_active: true,
    applicable_item_categories: [],
    applicable_regions: [],
    applicable_item_types: [],
    user_segments: []
  };

  const [formData, setFormData] = useState<CouponPayload>(defaultFormData);

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingCouponId(null);
    setIsModalOpen(false);
  };

  const createCouponMutation = useMutation({
    mutationFn: async (newCoupon: CouponPayload) => {
      const response = await api.post("/coupons/create", newCoupon);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      resetForm();
      toast.success("Coupon created successfully!");
    },
    onError: (error) => {
      console.error("Error creating coupon:", error);
      toast.error("Failed to create coupon. Check console for details.");
    },
  });

  const updateCouponMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CouponPayload }) => {
      const response = await api.put(`/coupons/update/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      resetForm();
      toast.success("Coupon updated successfully!");
    },
    onError: (error) => {
      console.error("Error updating coupon:", error);
      toast.error("Failed to update coupon.");
    },
  });

  const deleteCouponMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/coupons/delete/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      toast.success("Coupon deleted successfully!");
    },
    onError: (error) => {
      console.error("Error deleting coupon:", error);
      toast.error("Failed to delete coupon.");
    },
  });

  const handleEdit = (coupon: Coupon) => {
    setFormData({
      code: coupon.code,
      type: coupon.type,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      min_order_value: coupon.min_order_value,
      max_discount_amount: coupon.max_discount_amount,
      start_date: coupon.start_date ? new Date(coupon.start_date).toISOString().slice(0, 16) : "",
      end_date: coupon.end_date ? new Date(coupon.end_date).toISOString().slice(0, 16) : "",
      usage_limit_per_user: coupon.usage_limit_per_user,
      total_usage_limit: coupon.total_usage_limit,
      is_active: coupon.is_active,
      applicable_item_categories: coupon.applicable_item_categories || [],
      applicable_regions: coupon.applicable_regions || [],
      applicable_item_types: coupon.applicable_item_types || [],
      user_segments: coupon.user_segments || []
    });
    setEditingCouponId(coupon._id);
    setIsModalOpen(true);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const parsedValue =
      type === "number"
        ? parseFloat(value) || 0
        : type === "checkbox"
        ? (e.target as HTMLInputElement).checked
        : value;

    // If coupon type changes, clear applicable fields
    if (name === "type") {
      setFormData((prev) => ({ 
        ...prev, 
        type: value as CouponType,
        applicable_item_categories: [],
        applicable_regions: [],
        applicable_item_types: [],
        user_segments: []
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: parsedValue }));
    }
  };

  const handleCustomMultiSelectChange = (name: string, values: string[]) => {
    setFormData((prev) => ({ ...prev, [name]: values }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate unique code only on create or if code has changed
    const isCodeDuplicate = coupons?.some((c) => c.code.toLowerCase() === formData.code.toLowerCase() && c._id !== editingCouponId);
    if (isCodeDuplicate) {
      toast.error("A coupon with this code already exists. Please use a unique code.");
      return;
    }

    // Format payload to send null if arrays are empty, per Python Optional schemas
    const payload = { ...formData };
    if (!payload.applicable_item_categories?.length) payload.applicable_item_categories = null;
    if (!payload.applicable_regions?.length) payload.applicable_regions = null;
    if (!payload.applicable_item_types?.length) payload.applicable_item_types = null;
    if (!payload.user_segments?.length) payload.user_segments = null;
    
    if (editingCouponId) {
      updateCouponMutation.mutate({ id: editingCouponId, data: payload });
    } else {
      createCouponMutation.mutate(payload);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-brand-900 dark:text-brand-100">Coupons Management</h1>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="bg-brand-600 text-white px-4 py-2 rounded hover:bg-brand-700 dark:bg-brand-600 dark:hover:bg-brand-500 transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add New Coupon
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={resetForm}>
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-brand-800 dark:text-brand-200">{editingCouponId ? "Edit Coupon" : "Create New Coupon"}</h2>
              <button
                onClick={resetForm}
                className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Code</label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleInputChange}
                className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded p-2 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Coupon Type</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded p-2 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors"
                required
              >
                {Object.values(CouponType).map((type) => (
                  <option key={type} value={type}>
                    {type.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Discount Type</label>
                <select
                  name="discount_type"
                  value={formData.discount_type}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded p-2 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors"
                >
                  {Object.values(DiscountType).map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Discount Value</label>
                <input
                  type="number"
                  name="discount_value"
                  value={formData.discount_value}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded p-2 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Min Order</label>
                <input
                  type="number"
                  name="min_order_value"
                  value={formData.min_order_value}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded p-2 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Max Discount</label>
                <input
                  type="number"
                  name="max_discount_amount"
                  value={formData.max_discount_amount || ""}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded p-2 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Start Date</label>
                <input
                  type="datetime-local"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded p-2 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">End Date</label>
                <input
                  type="datetime-local"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded p-2 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Usage Limit Per User</label>
                <input
                  type="number"
                  name="usage_limit_per_user"
                  value={formData.usage_limit_per_user}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded p-2 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Total Usage Limit</label>
                <input
                  type="number"
                  name="total_usage_limit"
                  value={formData.total_usage_limit}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded p-2 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors"
                  required
                />
              </div>
            </div>
            
            <div className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                name="is_active"
                id="is_active"
                checked={formData.is_active}
                onChange={handleInputChange}
                className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-brand-600 focus:ring-brand-500 bg-white dark:bg-slate-900"
              />
              <label htmlFor="is_active" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Is Active
              </label>
            </div>

            <hr className="my-2 border-slate-200 dark:border-slate-700" />
            
            {/* Conditional Fields Based on Coupon Type */}
            <div className="grid grid-cols-1 gap-4">
              {formData.type === CouponType.USER_SPECIFIC && (
                <MultiSelectDropdown
                  label="User Segments"
                  name="user_segments"
                  options={Object.values(UserSegments).map((seg) => ({ value: seg, label: seg.replace(/_/g, " ") }))}
                  selectedValues={formData.user_segments || []}
                  onChange={handleCustomMultiSelectChange}
                />
              )}
              
              {formData.type === CouponType.REGION_SPECIFIC && (
                <MultiSelectDropdown
                  label="Applicable Regions"
                  name="applicable_regions"
                  options={(regions || []).map((reg: any) => ({ value: reg._id || reg.id, label: reg.name }))}
                  selectedValues={formData.applicable_regions || []}
                  onChange={handleCustomMultiSelectChange}
                />
              )}
              
              {formData.type === CouponType.CATEGORY_SPECIFIC && (
                <MultiSelectDropdown
                  label="Applicable Categories"
                  name="applicable_item_categories"
                  options={(categories || []).map((cat: any) => ({ value: cat._id || cat.id, label: cat.name }))}
                  selectedValues={formData.applicable_item_categories || []}
                  onChange={handleCustomMultiSelectChange}
                />
              )}
              
              {formData.type === CouponType.ITEM_SPECIFIC && (
                <MultiSelectDropdown
                  label="Applicable Item Types"
                  name="applicable_item_types"
                  options={Object.values(ItemTypes).map((type) => ({ value: type, label: type }))}
                  selectedValues={formData.applicable_item_types || []}
                  onChange={handleCustomMultiSelectChange}
                />
              )}
            </div>

            <button
              type="submit"
              disabled={createCouponMutation.isPending || updateCouponMutation.isPending}
              className="mt-4 bg-brand-600 text-white py-2 px-4 rounded hover:bg-brand-700 dark:bg-brand-600 dark:hover:bg-brand-500 transition-colors disabled:opacity-50 w-full"
            >
              {editingCouponId 
                ? updateCouponMutation.isPending ? "Updating..." : "Update Coupon"
                : createCouponMutation.isPending ? "Creating..." : "Create Coupon"}
            </button>
          </form>
            </div>
          </div>
        </div>
      )}

      {/* Coupons List */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold mb-4 text-brand-800 dark:text-brand-200">Existing Coupons</h2>
          {isLoading ? (
            <p className="text-slate-600 dark:text-slate-400">Loading coupons...</p>
          ) : isError ? (
            <p className="text-red-500 dark:text-red-400">Failed to load coupons.</p>
          ) : coupons && coupons.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                    <th className="py-2 px-4">Code</th>
                    <th className="py-2 px-4">Coupon Type</th>
                    <th className="py-2 px-4">Discount</th>
                    <th className="py-2 px-4">Value</th>
                    <th className="py-2 px-4">Min Order</th>
                    <th className="py-2 px-4">Active</th>
                    <th className="py-2 px-4">Uses</th>
                    <th className="py-2 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((c) => (
                    <tr key={c._id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-300">
                      <td className="py-2 px-4 font-medium">{c.code}</td>
                      <td className="py-2 px-4 text-xs">{c.type?.replace(/_/g, " ") || "N/A"}</td>
                      <td className="py-2 px-4 text-xs">{c.discount_type}</td>
                      <td className="py-2 px-4">
                        {c.discount_type === DiscountType.PERCENTAGE
                          ? `${c.discount_value}%`
                          : `$${c.discount_value}`}
                      </td>
                      <td className="py-2 px-4">${c.min_order_value}</td>
                      <td className="py-2 px-4">
                        <span
                          className={`px-2 py-1 rounded text-xs ${
                            c.is_active ? "bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800" : "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"
                          }`}
                        >
                          {c.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-2 px-4">
                        {c.total_used} / {c.total_usage_limit}
                      </td>
                      <td className="py-2 px-4">
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleEdit(c)}
                            className="text-brand-600 hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300 font-medium text-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              if (confirm("Are you sure you want to delete this coupon?")) {
                                deleteCouponMutation.mutate(c._id);
                              }
                            }}
                            className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-medium text-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-slate-500 dark:text-slate-400">No coupons found.</p>
          )}
        </div>
    </div>
  );
}
