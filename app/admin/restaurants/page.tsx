'use client'

import api from "@/components/request"
import { RestaurantCard } from "@/components/restaurant/card";
import { Switch } from "@/components/ui/switch";
import { Restaurant } from "@/types/restaurant";
import { useInfiniteQuery } from "@tanstack/react-query"
import { useState, useEffect } from "react";
interface PayloadParams {
  offset: number;
  limit: number;
  status?: string;      
  is_pure_veg?: boolean;
}

function Page() {
  const [filters, setFilters] = useState({ status: 'all', is_pure_veg: false });
  const [role, setRole] = useState('');

  useEffect(() => {
    const storedRole = localStorage.getItem('userRole');
    setRole(storedRole || '');
  }, []);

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
      const res = await api.post(`/food/restaurants/${role}`, payload);
      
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
    },
    enabled: !!role,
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