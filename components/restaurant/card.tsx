import { Clock, Leaf, MapPin, MoreHorizontal, Phone, Star, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import ImageCarousel from "@/components/ui/carousel";
import { useConfigStore } from "@/store/config";
import { Restaurant } from "@/types/restaurant";
import { usePathname } from "next/navigation";
import { Switch } from "../ui/switch";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../request";
import { toast } from "sonner";

export const RestaurantCard = ({ restaurant }: { restaurant: Restaurant }) => {
  const { config } = useConfigStore()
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
  const path = usePathname()
  const route = path.split('/')[1]
  const showToggleButton = route === 'store_manager'
  const queryClient = useQueryClient()

  const openToggleMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(`/restaurants/restaurant/${restaurant.restaurant_id}/toggle-open`)
      return res.data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({queryKey: ['storeManagerRestaurants']})
    },
    onError: (error) => {
      toast.error("Failed to toggle restaurant status")
    }
  })
  const getBadgeColor = (status: string) => {
    const baseStyle = "px-2 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap border";
    switch (status.toLowerCase()) {
      case 'proprietary_outlet':
        return <span className={`${baseStyle} bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800`}>Owned</span>
      case 'licensed_franchise':
        return <span className={`${baseStyle} bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800`}>Franchise</span>
      case 'external_merchant':
        return <span className={`${baseStyle} bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-900/30 dark:text-teal-400 dark:border-teal-800`}>External</span>
      default:
        return <span className={`${baseStyle} bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900/30 dark:text-gray-400 dark:border-gray-800`}>{status.replace(/_/g, ' ')}</span>
    }
  }
  return (
    <div className="group relative w-80 flex flex-col bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      
      <ImageCarousel images={restaurant.images} className="h-24 w-full">
        <div className="absolute top-3 right-3 flex gap-2 pointer-events-auto">
          <span className={`px-2.5 py-0.5 bg-gray-800 text-xs font-semibold rounded-full border uppercase tracking-wide ${getStatusColor(restaurant.status)}`}>
            {restaurant.status}
          </span>
        </div>
        {restaurant.is_pure_veg && (
          <div className="absolute top-3 left-3 bg-white dark:bg-gray-900 p-1.5 rounded-full shadow-sm" title="Pure Veg">
            <Leaf size={16} className="text-green-600 fill-green-100" />
          </div>
        )}
      </ImageCarousel>

      {/* --- Card Body --- */}
      <div className="p-5 flex-1 flex flex-col">
        
        {/* Title & Rating */}
        <div className="flex justify-between items-start mb-2">
          <div>
            <Link href={`/${route}/restaurants/${restaurant?.restaurant_id}`} className="text-lg font-bold text-gray-900 dark:text-white leading-tight group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
              {restaurant.name}
            </Link>
            <div className="flex items-center gap-1 mt-1 text-sm text-gray-500 dark:text-gray-400">
              <Star size={14} className="text-yellow-400 fill-yellow-400" />
              <span className="font-medium text-gray-700 dark:text-gray-200">{restaurant.rating.toFixed(1)}</span>
              <span className="text-xs">({restaurant.review_count} reviews)</span>
            </div>
          </div>
          
          {showToggleButton &&
            <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md border
              ${restaurant.is_open 
                ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800' 
                : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
              }`}
            >
              Open <Switch checked={restaurant.is_open} onCheckedChange={() => openToggleMutation.mutate()} className="pointer-events-auto" />
            </div>
          }
          {route === 'admin' && restaurant.business_type && (
            <div className="flex items-center gap-1 text-[10px]">
              {getBadgeColor(restaurant.business_type)}
            </div>
          )}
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

      <div className="bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 p-3 flex items-center justify-between text-xs sm:text-sm">
        <div className="flex gap-3">
            {config?.table_booking_allowed &&
            <div className={`flex items-center gap-1 ${restaurant.allow_table_booking ? 'text-brand-600 dark:text-brand-400' : 'text-gray-400'}`} title="Table Booking">
                <UtensilsCrossed size={14} />
                <span className="hidden sm:inline font-medium">Dining</span>
            </div>
            }
            {config?.take_away_allowed && 
            <div className={`flex items-center gap-1 ${restaurant.allow_take_away ? 'text-brand-600 dark:text-brand-400' : 'text-gray-400'}`} title="Takeaway">
                <span className="font-bold text-lg leading-none">🥡</span>
                <span className="hidden sm:inline font-medium">Pickup</span>
            </div>
            }
        </div>

        <div className="flex items-center gap-3">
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