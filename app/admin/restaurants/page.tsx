'use client'

import api from "@/components/request"
import { Switch } from "@/components/ui/switch";
import { Restaurant } from "@/types/restaurant";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query"
import { MapPin, Phone, Star, Leaf, Clock, MoreHorizontal, UtensilsCrossed } from 'lucide-react';
import Link from "next/link";
import { useState } from "react";

const RestaurantCard = ({ restaurant }: { restaurant: Restaurant }) => {
  
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-300 text-green-700 dark:bg-green-900 dark:text-green-400 border-green-200 dark:border-green-800';
      case 'pending':
        return 'bg-yellow-300 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
      case 'suspended':
        return 'bg-red-300 text-red-700 dark:bg-red-900 dark:text-red-400 border-red-200 dark:border-red-800';
      default:
        return 'bg-gray-300 text-gray-700 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700';
    }
  };

  return (
    <div className="group relative w-80 flex flex-col bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      
      <div className="h-24 bg-cover bg-center relative" style={{ backgroundImage: `url(${restaurant.cover_image})` }}>
        <div className="absolute top-3 right-3 flex gap-2">
          {/* Status Badge */}
          <span className={`px-2.5 py-0.5 bg-gray-800 text-xs font-semibold rounded-full border uppercase tracking-wide ${getStatusColor(restaurant.status)}`}>
            {restaurant.status}
          </span>
        </div>

        {restaurant.is_pure_veg && (
          <div className="absolute top-3 left-3 bg-white dark:bg-gray-900 p-1.5 rounded-full shadow-sm" title="Pure Veg">
            <Leaf size={16} className="text-green-600 fill-green-100" />
          </div>
        )}
      </div>

      {/* --- Card Body --- */}
      <div className="p-5 flex-1 flex flex-col">
        
        {/* Title & Rating */}
        <div className="flex justify-between items-start mb-2">
          <div>
            <Link href={`/admin/restaurants/${restaurant?.restaurant_id}`} className="text-lg font-bold text-gray-900 dark:text-white leading-tight group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
              {restaurant.name}
            </Link>
            <div className="flex items-center gap-1 mt-1 text-sm text-gray-500 dark:text-gray-400">
              <Star size={14} className="text-yellow-400 fill-yellow-400" />
              <span className="font-medium text-gray-700 dark:text-gray-200">{restaurant.rating.toFixed(1)}</span>
              <span className="text-xs">({restaurant.review_count} reviews)</span>
            </div>
          </div>
          
          {/* Open/Closed Indicator */}
          <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md border
            ${restaurant.is_open 
              ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800' 
              : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
            }`}
          >
            <Clock size={12} />
            {restaurant.is_open ? 'Open' : 'Closed'}
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
          {restaurant.description || "No description available."}
        </p>

        {/* Details Grid */}
        <div className="space-y-2 mt-auto">
          <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
            <MapPin size={16} className="mt-0.5 text-brand-500 shrink-0" />
            <span className="line-clamp-1 text-xs sm:text-sm">{restaurant.full_address}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <Phone size={16} className="text-brand-500 shrink-0" />
            <span className="text-xs sm:text-sm">{restaurant.contact_no}</span>
          </div>
        </div>
      </div>

      {/* --- Footer (Stats & Actions) --- */}
      <div className="bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 p-3 flex items-center justify-between text-xs sm:text-sm">
        
        {/* Features Icons */}
        <div className="flex gap-3">
            <div className={`flex items-center gap-1 ${restaurant.allow_table_booking ? 'text-brand-600 dark:text-brand-400' : 'text-gray-400'}`} title="Table Booking">
                <UtensilsCrossed size={14} />
                <span className="hidden sm:inline font-medium">Dining</span>
            </div>
            <div className={`flex items-center gap-1 ${restaurant.allow_take_away ? 'text-brand-600 dark:text-brand-400' : 'text-gray-400'}`} title="Takeaway">
                <span className="font-bold text-lg leading-none">🥡</span>
                <span className="hidden sm:inline font-medium">Pickup</span>
            </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-3">
            {/* Commission display for Admins */}
            <span className="text-gray-500 dark:text-gray-400 font-mono text-xs">
              {restaurant.commision_rate}% Comm.
            </span>
            
            <button className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-full text-gray-500 dark:text-gray-400 transition-colors shadow-sm border border-transparent hover:border-gray-200 dark:hover:border-gray-600">
              <MoreHorizontal size={18} />
            </button>
        </div>
      </div>
    </div>
  )
}

interface PayloadParams {
  offset: number;
  limit: number;
  status?: string;      
  is_pure_veg?: boolean;
}

function Page() {
  const [filters, setFilters] = useState({ status: 'all', is_pure_veg: false });
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['adminRestaurants', filters], 
    initialPageParam: 0,                    
    
    queryFn: async ({ pageParam = 0 }) => {
      let payload: PayloadParams = { 
          offset: pageParam, 
          limit: 10
      }
      if(filters.status && filters.status !== 'all') {
        payload['status'] = filters.status;
      }
      if(filters.is_pure_veg) {
        payload['is_pure_veg'] = true;
      }
      const res = await api.post(`/restaurant/restaurants`, payload);
      
      if (res.status === 200) {
        return res.data as Restaurant[];
      }
      throw new Error("Failed to fetch");
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < 10) {
        return undefined;
      }
      return allPages.length * 10;
    }
  });

const restaurants = data?.pages.flatMap((page) => page) || [];
  return (
    <div>
        <div>
          <h1 className="text-2xl font-bold mb-4">Restaurants</h1>
          <div className="mb-6 flex items-center gap-5">
            <div className="flex gap-3 items-center">
              {['all', 'pending', 'approved', 'rejected'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilters(prev => ({ ...prev, status }))}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors
                    ${filters.status === status 
                      ? 'bg-brand-600 text-white hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-500'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                    }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <label htmlFor="status" className="font-medium text-gray-700 dark:text-gray-300">Pure Veg Only:</label>
              <Switch
                checked={filters.is_pure_veg}
                onCheckedChange={(checked) => setFilters(prev => ({ ...prev, is_pure_veg: checked }))}
              />
            </div>
          </div>
        </div>
        {restaurants?.length > 0 ? (
          <div className="flex flex-wrap items-start justify-start gap-6">
            {restaurants.map((restaurant: Restaurant) => (
              <RestaurantCard key={restaurant.restaurant_id} restaurant={restaurant} />
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 dark:text-gray-400">No restaurants found.</p>
        )}
        {hasNextPage && (
          <button 
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="mt-4 px-4 py-2 bg-brand-600 text-white rounded"
          >
            {isFetchingNextPage ? 'Loading more...' : 'Load More'}
          </button>
        )}
    </div>
  )
}

export default Page