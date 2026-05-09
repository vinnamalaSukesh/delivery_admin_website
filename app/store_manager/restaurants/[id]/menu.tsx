'use client'

import api from "@/components/request"
import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faLeaf, faEgg, faFire, faImage, faBan } from "@fortawesome/free-solid-svg-icons"
import { useState, useEffect, useRef, useMemo } from "react"
import ProductDialog from "@/components/menu/dialog"
import { ChevronDown, Filter, X, Search, Edit, Trash, Trash2, Loader2 } from "lucide-react"
import { Switch } from "@/components/ui/switch"

const SpiceIndicator = ({ level }: { level: string }) => {
    if (!level || level === 'NONE') return null;
    
    const count = level === 'HIGH' ? 3 : level === 'MEDIUM' ? 2 : 1;
    const color = level === 'HIGH' ? 'text-red-600' : 'text-orange-500';
    
    return (
        <div className="flex gap-0.5" title={`Spice Level: ${level}`}>
            {Array.from({ length: count }).map((_, i) => (
                <FontAwesomeIcon key={i} icon={faFire} className={`w-3 h-3 ${color}`} />
            ))}
        </div>
    );
};

const DietBadge = ({ isVeg, hasEgg }: { isVeg: boolean, hasEgg: boolean }) => {
    if (hasEgg) {
        return (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                <FontAwesomeIcon icon={faEgg} className="mr-1 w-3 h-3" /> Contains Egg
            </span>
        );
    }
    if (isVeg) {
        return (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                <FontAwesomeIcon icon={faLeaf} className="mr-1 w-3 h-3" /> Veg
            </span>
        );
    }
    // Non-Veg fallback
    return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 border border-red-200">
            <FontAwesomeIcon icon={faLeaf} className="mr-1 w-3 h-3" /> Non-Veg
        </span>
    );
};

interface Categories{
    _id: string;
    name: string;
}

interface FilterState {
    search: string;
    is_veg: boolean;
    is_contains_egg: boolean;
    in_stock: boolean;
    selected_categories: string[];
    spice_level: string;
}

function MenuFilters({ filters, setFilters }: { filters: FilterState, setFilters: React.Dispatch<React.SetStateAction<FilterState>> }) {
    const [isFilterVisible, setIsFilterVisible] = useState(false);
    const {data: categories} = useQuery<Categories[]>({
        queryKey: ['menu-categories'],
        queryFn: async () => {
            const res = await api.get('/food/menu_categories/');
            if (res.status === 200) {
                return res.data
            }
        }
    })
    return (
        <div className="mt-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
            
            <div className="relative flex-1 min-w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input 
                type="text"
                placeholder="Search by item name..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:ring-2 focus:ring-teal-500 transition-all outline-none"
                onChange={(e) => setFilters({...filters, search: e.target.value})}
                />
            </div>

            <button 
                onClick={() => setFilters({...filters, in_stock: !filters.in_stock})}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                filters.in_stock 
                ? 'bg-teal-500 border-teal-500 text-white' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
            >
                In Stock Only
            </button>

            <button 
                onClick={() => setFilters({...filters, is_veg: !filters.is_veg})}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                filters.is_veg 
                ? 'bg-green-600 border-green-600 text-white' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
            >
                <div className={`w-2 h-2 rounded-full ${filters.is_veg ? 'bg-white' : 'bg-green-600'}`} />
                Veg Only
            </button>

            <button 
                onClick={() => setIsFilterVisible(!isFilterVisible)}
                className="px-4 py-2.5 bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-700 transition-all"
            >
                <Filter size={14} />
                More Filters
                <ChevronDown size={14} className={isFilterVisible ? "rotate-180" : ""} />
            </button>

            <button 
                onClick={() => setFilters({ search: "", is_veg: false, is_contains_egg: false, in_stock: false, selected_categories: [], spice_level: 'none' })}
                className="p-2.5 text-slate-500 hover:text-white transition-colors"
            >
                <X size={18} />
            </button>
            </div>

            {isFilterVisible && (
            <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2">
                <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Spice Intensity</label>
                <select 
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white"
                    onChange={(e) => setFilters({...filters, spice_level: e.target.value})}
                >
                    <option value="none">All Levels</option>
                    <option value="mild">Mild</option>
                    <option value="medium">Medium</option>
                    <option value="hot">Hot</option>
                </select>
                </div>
                <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Categories</label>
                <select 
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white"
                    onChange={(e) => setFilters({...filters, selected_categories: [e.target.value]})}
                >
                    {categories?.map((category: { _id: string; name: string }) => (
                    <option key={category._id} value={category._id}>{category.name}</option>
                    ))}
                </select>
                </div>
            </div>
            )}
        </div>
    )
}

const MenuCard = ({ item }: { item: any }) => {
    const queryClient = useQueryClient();
    const mainImage = item.images && item.images.length > 0 ? item.images[0] : null;
    const [openMenuDialog, setOpenMenuDialog] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [selectedEditItem, setSelectedEditItem] = useState<any | null>(null)
    const [isEditLoading, setIsEditLoading] = useState(false)

    const itemId = item.id || item._id;
    const restaurantId = item.restaurant_id || item?.restaurant?.id || item?.restaurant?.ref?.id;
    const variantCount = Array.isArray(item.variants)
        ? item.variants.length
        : (typeof item.variants === 'number' ? item.variants : 0);

    const prices = Array.isArray(item.variants)
        ? item.variants
            .map((v: any) => v.discount_price ?? v.price)
            .filter((p: any) => typeof p === 'number')
        : [];
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
    const fallbackPrice = typeof item.price === 'number' ? item.price : null;

    const toggleAvailability = useMutation({
        mutationFn: async (checked: boolean) => {
            const res = await api.put(`/food/menu/${itemId}`, { is_available: checked });
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['restaurant-menu'] });
        }
    });

    const deleteMenuItem = useMutation({
        mutationFn: async () => {
            const res = await api.delete(`/food/menu/${itemId}`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['restaurant-menu'] });
            setShowDeleteModal(false);
        }
    });

    const handleDelete = () => {
        setShowDeleteModal(true);
    }

    const handleOpenEdit = async () => {
        if (!itemId) return;

        setIsEditLoading(true);
        try {
            const res = await api.get(`/food/menu/menu/${itemId}`);
            if (res.status === 200 && res.data) {
                setSelectedEditItem({
                    ...res.data,
                    _id: res.data._id || res.data.id || itemId,
                    id: res.data.id || res.data._id || itemId,
                });
            } else {
                setSelectedEditItem(item);
            }
            setOpenMenuDialog(true);
        } catch {
            setSelectedEditItem(item);
            setOpenMenuDialog(true);
        } finally {
            setIsEditLoading(false);
        }
    }

    return (
        <div className={`group flex flex-col w-75 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 ${!item.is_available ? 'opacity-60 grayscale' : ''}`}>
            <div className="relative w-full h-40 flex-shrink-0 bg-gray-100 dark:bg-slate-700">
                {mainImage ? (
                    <img src={mainImage} alt={item.name} className="w-full h-full object-cover"
/>
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <FontAwesomeIcon icon={faImage} className="w-8 h-8" />
                    </div>
                )}
                
                {!item.is_available && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                            Sold Out
                        </span>
                    </div>
                )}
                <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <button 
                        onClick={handleOpenEdit}
                        disabled={isEditLoading}
                        className="p-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm hover:bg-brand-600 hover:text-white text-gray-700 dark:text-gray-200 rounded-lg shadow-sm transition-all"
                        title="Edit"
                    >
                        {isEditLoading ? <Loader2 size={16} className="animate-spin" /> : <Edit size={16} />}
                    </button>
                    <button 
                        className="p-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm hover:bg-red-600 hover:text-white text-red-500 rounded-lg shadow-sm transition-all"
                        title="Delete" onClick={handleDelete}
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            <div className="p-4 flex flex-col flex-1 justify-between w-full">
                <div className="w-full">
                    <div className="flex justify-between items-start mb-2 w-full">
                        <div className="w-full">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-brand-600 transition-colors">
                                {item.name}
                            </h3>
                            <div className="flex justify-between items-center w-full gap-2 mt-1.5 mb-2">
                                <div className="flex items-center gap-2">
                                    <DietBadge isVeg={item.is_veg} hasEgg={item.is_contains_egg} />
                                    <SpiceIndicator level={item.spice_level} />
                                </div>
                                <div className="flex items-center gap-1 text-sm">
                                    available
                                    <Switch checked={item.is_available} onCheckedChange={(checked) => toggleAvailability.mutate(checked)} disabled={toggleAvailability.isPending} className="data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-red-600" />
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {item.description}
                    </p>
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-gray-800">
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-slate-900/50 px-2 py-1 rounded-md border border-gray-100 dark:border-gray-800">
                            {variantCount} {variantCount === 1 ? 'Variant' : 'Variants'}
                        </span>
                        <span className="text-base font-bold text-gray-900 dark:text-white">
                            {prices.length > 0 ? (
                                minPrice === maxPrice ? `₹${minPrice}` : `₹${minPrice} - ₹${maxPrice}`
                            ) : fallbackPrice !== null ? (
                                `₹${fallbackPrice}`
                            ) : (
                                <span className="text-gray-400 text-sm font-normal">--</span>
                            )}
                        </span>
                    </div>
                </div>
            </div>
            {showDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md p-6 border border-gray-200 dark:border-gray-700">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Delete Item</h3>
                        <p className="text-gray-600 dark:text-gray-300 mb-6">
                            Are you sure you want to delete <span className="font-semibold">{item.name}</span>? This action cannot be undone.
                        </p>
                        <div className="flex justify-end gap-3">
                            <button 
                                onClick={() => setShowDeleteModal(false)} 
                                className="px-4 py-2 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={() => deleteMenuItem.mutate()}
                                disabled={deleteMenuItem.isPending}
                                className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                            >
                                {deleteMenuItem.isPending ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {openMenuDialog && restaurantId && (
                <ProductDialog
                    restaurant_id={restaurantId}
                    item={selectedEditItem || item}
                    mode="edit"
                    onClose={() => {
                        setOpenMenuDialog(false);
                        setSelectedEditItem(null);
                    }}
                />
            )}
        </div>
    )
}

function Menu({restaurant_id, status}: { restaurant_id: string, status: string }) {
    const [openMenuDialog, setOpenMenuDialog] = useState(false)
    const refetchDetectRef = useRef<HTMLDivElement | null>(null);

    const [filters, setFilters] = useState<FilterState>({
        search: "",
        is_veg: false,
        is_contains_egg: false,
        in_stock: false,
        selected_categories: [],
        spice_level: 'none'
    });
    
    const { 
        data, 
        isLoading, 
        isError, 
        fetchNextPage, 
        hasNextPage, 
        isFetchingNextPage 
    } = useInfiniteQuery({
        queryKey: ['restaurant-menu', restaurant_id, filters],
        queryFn: async ({ pageParam = 0 }) => {
            const res = await api.post(`/food/menu/${restaurant_id}`, {
                ...filters,
                offset: pageParam,
                limit: 5
            });
            return res.data;
        },
        getNextPageParam: (lastPage, allPages) => {
            if (!lastPage?.menu_items || lastPage.menu_items.length === 0) return undefined;
            const totalLoaded = allPages.reduce((sum, page) => sum + (page.menu_items?.length || 0), 0);
            if (totalLoaded >= lastPage.count) return undefined;
            return totalLoaded;
        },
        initialPageParam: 0
    })

    const menu = useMemo(() => {
        return data?.pages?.flatMap(page => page.menu_items || []) || [];
    }, [data]);

    // Intersection Observer for infinite scroll
    useEffect(() => {
        if (!refetchDetectRef.current) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
                    fetchNextPage();
                }
            },
            { threshold: 0.1 }
        );

        observer.observe(refetchDetectRef.current);

        return () => observer.disconnect();
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex items-center justify-between w-full">
                <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Full Menu</h2> 
                <button onClick={() => setOpenMenuDialog(true)} disabled={status !== 'approved'} className="mb-4 disabled:bg-brand-400 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors">
                    Add New Menu Item
                </button>
            </div>
            {status !== 'approved' && (
                <p className="text-sm text-gray-500 dark:text-gray-400 w-full text-center">Menu Management is disabled when restaurant is not approved</p>
            )}
            <div className="flex flex-col items-start justify-between gap-5">
                <MenuFilters filters={filters} setFilters={setFilters} />
                <div className="flex flex-wrap items-start justify-start gap-6">
                    {menu?.map((item: any, index: number) => (
                        <MenuCard key={item.id || item._id || index} item={item} />
                    ))}
                </div>
                
                {/* Infinite scroll trigger */}
                <div ref={refetchDetectRef} className="h-10 w-full" />
                
                {/* Loading indicator for next page */}
                {isFetchingNextPage && (
                    <div className="flex justify-center items-center py-8 w-full">
                        <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
                    </div>
                )}
            </div>
            
            {isLoading &&
            <div className="flex flex-wrap items-start justify-start gap-6 p-4 animate-pulse">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-40 bg-gray-200 dark:bg-slate-800 rounded-xl"></div>
                ))}
            </div>
            }

            {isError &&
            <div className="text-center py-10 text-red-500">
                <FontAwesomeIcon icon={faBan} className="w-10 h-10 mb-2" />
                <p>Failed to load menu.</p>
             </div>
            }
            
            {!isLoading && menu && menu.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    <p>No menu items available at this time.</p>
                </div>
            )}
            {openMenuDialog && <ProductDialog restaurant_id={restaurant_id} mode="add" onClose={() => setOpenMenuDialog(false)} />}
        </div>
    )
}

export default Menu;