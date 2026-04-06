'use client'

import { RestaurantCard } from "@/components/restaurant/card";
import api from "@/components/request"
import { Restaurant } from "@/types/restaurant";
import { useQuery } from "@tanstack/react-query"

function Page() {
  const { data: restaurants } = useQuery({
      queryKey: ['storeManagerRestaurants'],
      queryFn: async () => {
          const res = await api.post('/food/restaurants/store_manager', {})
          return res.data
      },
      staleTime: 1000 * 60 * 5
  })
  
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Restaurants</h1>
      <div className="flex flex-wrap items-start justify-start gap-6">
        {restaurants?.map((restaurant: Restaurant) => (
          <RestaurantCard key={restaurant.restaurant_id} restaurant={restaurant} />
        ))}
      </div>
    </div>
  )
}

export default Page