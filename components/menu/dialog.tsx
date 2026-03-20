'use client'

import { useEffect, useRef, useState } from "react";
import { FormInput } from "../formInput"; 
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUtensils, faTag, faLeaf, faEgg, faFire, faPercent, faBoxOpen, faTimes, faPlus, faLayerGroup, faDollarSign, faChevronDown, faCalendarDays } from "@fortawesome/free-solid-svg-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../request";
import { Loader2, Plus, X } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { toast } from "sonner";
import axios from "axios";

export function CategorySelect({ category, setCategory, categories }: { category: string, setCategory: (cat: string) => void, categories: any[] }) {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const categoryMutation = useMutation({
    mutationFn: async () => {
        return await api.post('/food/menu_categories/add', { name: newCategory }); 
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menuCategories'] });
      setNewCategory("");
      setIsAddOpen(false);
    },
    onError: (err) => {
      console.error("Failed to add category", err);
    }
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    categoryMutation.mutate();
  };

  useEffect(() => {
    function handleClickOutside(event: any) {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
            setIsDropdownOpen(false);
        }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCancel = () => {
    setIsAddOpen(false);
    setNewCategory("");
  }

  if(isAddOpen) {
    return (
      <div className="w-full space-y-1.5 animate-in fade-in zoom-in-95 duration-200">
        <label className="block text-sm font-medium text-brand-600 dark:text-brand-400">
            Create New Category
        </label>
        <div className="flex flex-col gap-2 h-[90px]">
          <Input 
            type="text"
            placeholder="Category Name..."
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="flex-1 h-full bg-white dark:bg-gray-800 border-brand-500 ring-1 ring-brand-500/20 dark:border-brand-500/50 rounded-lg focus-visible:ring-brand-500"
            autoFocus
            required
          />
          <div className="flex items-center gap-2">
            <Button 
              onClick={handleCreateSubmit}
              className="h-full bg-brand-600 hover:bg-brand-700 text-white px-4 rounded-lg shrink-0 transition-all"
              disabled={categoryMutation.isPending || !newCategory.trim()}
            >
              {categoryMutation.isPending ? (
                  <Loader2 className="animate-spin" size={18} />
              ) : (
                  <span className="flex items-center gap-1 font-semibold">Save</span>
              )}
            </Button>
            
            <Button 
              type="button" 
              variant="outline"
              className="h-full px-3 border-gray-200 dark:border-gray-700 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 dark:bg-gray-800 rounded-lg shrink-0 transition-colors"
              onClick={handleCancel}
            >
              <X size={18} />
            </Button>
          </div>
        </div>
      </div>
    );  
  }
  
  return (
    <div className="w-full space-y-1.5 transition-all duration-200">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category *</label>
      <div className="relative"> 
        
        <button 
            type="button" 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full pl-3 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-brand-600 dark:bg-gray-700 dark:text-white transition-all bg-white flex items-center justify-between text-left"
        >
            <div className="flex items-center gap-2 truncate">
                <FontAwesomeIcon icon={faTag} className="text-gray-400" />
                
                <span className={category ? "text-gray-900 dark:text-gray-100" : "text-gray-400"}>
                    {categories?.find(cat => cat._id === category)?.name || "Select category"}
                </span>
            </div>
            
            <FontAwesomeIcon 
                icon={faChevronDown} 
                className={`text-gray-400 text-xs transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} 
            />
        </button>

        {isDropdownOpen && (
            <div className="absolute mt-1 w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto">
                {categories && categories.length > 0 ? (
                    categories.map((cat) => (
                        <div 
                            key={cat._id} 
                            onClick={() => { setCategory(cat._id); setIsDropdownOpen(false); }} 
                            className={`px-4 py-2 text-sm cursor-pointer transition-colors
                                ${category === cat._id 
                                    ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600' 
                                    : 'hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200'
                                }`}
                        >
                            {cat.name}
                        </div>
                    ))
                ) : (
                    <div className="px-4 py-2 text-sm text-gray-400">No categories found</div>
                )}
                
                <div 
                    onClick={() => { setIsAddOpen(true); setIsDropdownOpen(false); }}
                    className="px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer text-brand-600 dark:text-brand-400 font-medium text-sm border-t border-gray-100 dark:border-gray-700 flex items-center gap-2 sticky bottom-0 bg-white dark:bg-slate-800"
                >
                    <span>+ Add New Category</span>
                </div>
            </div>
        )}
    </div>
    </div>
  );
}

interface MenuFormDetails {
    _id?: string;
    name: string;
    description: string;
    category: string | { id: string, name: string };
    is_veg: boolean;
    is_contains_egg: boolean;
    spice_level: string;
    images: string[];
    is_available: boolean;
    available_days: string[];
    available_times: Array<{ start_time: string; end_time: string }>;
    tax_rate: number;
    variants: Array<{
        name: string;
        price: number;
        discount_price: number;
        calories: number;
        preparation_time: number;
        in_stock: boolean;
        addon_groups: Array<{
            name: string;
            min: number;
            max: number;
            addons: Array<{
                name: string;
                price: number;
                is_veg: boolean;
                is_contains_egg: boolean;
            }>;
        }>;
    }>;
    global_menu?: string;
}

const variants = [
  {
    "name": "Half Plate (Bone-in, 4 Pcs)",
    "price": 289,
    "discount_price": 259,
    "calories": 520,
    "preparation_time": 20,
    "in_stock": true,
    "addon_groups": [
      {
        "name": "Best Paired With",
        "min": 0,
        "max": 4,
        "addons": [
          {
            "name": "Kerala Parotta",
            "price": 30,
            "is_veg": true,
            "is_contains_egg": false
          },
          {
            "name": "Chapati",
            "price": 15,
            "is_veg": true,
            "is_contains_egg": false
          }
        ]
      },
      {
        "name": "Sides",
        "min": 0,
        "max": 2,
        "addons": [
          {
            "name": "Steamed Rice (Half)",
            "price": 70,
            "is_veg": true,
            "is_contains_egg": false
          },
          {
            "name": "Masala Omelette",
            "price": 55,
            "is_veg": false,
            "is_contains_egg": true
          }
        ]
      }
    ]
  },
  {
    "name": "Full Plate (Bone-in, 8 Pcs)",
    "price": 549,
    "discount_price": 499,
    "calories": 1040,
    "preparation_time": 30,
    "in_stock": true,
    "addon_groups": [
      {
        "name": "Rice Combos",
        "min": 0,
        "max": 2,
        "addons": [
          {
            "name": "Ghee Rice (Full)",
            "price": 140,
            "is_veg": true,
            "is_contains_egg": false
          },
          {
            "name": "Jeera Rice (Full)",
            "price": 130,
            "is_veg": true,
            "is_contains_egg": false
          }
        ]
      },
      {
        "name": "Spice Balancers",
        "min": 0,
        "max": 3,
        "addons": [
          {
            "name": "Masala Buttermilk",
            "price": 40,
            "is_veg": true,
            "is_contains_egg": false
          },
          {
            "name": "Plain Curd",
            "price": 30,
            "is_veg": true,
            "is_contains_egg": false
          }
        ]
      }
    ]
  }
];

export default function ProductDialog({ onClose, restaurant_id, item, mode }: { onClose?: () => void, restaurant_id: string, item?: MenuFormDetails, mode: 'add' | 'edit' }) {
    const [imagesUploading, setImagesUploading] = useState(false);
    const initialFormDetails =   {   
        name: '',
        description: '',
        category: '',
        is_veg: true,
        is_contains_egg: false,
        spice_level: 'none', 
        images: [],
        is_available: true,
        available_days: [],
        available_times: [],
        tax_rate: 5.0,
        variants: []
    }
    const [formDetails, setFormDetails] = useState<MenuFormDetails>(
        mode === 'edit'
            ? {
                ...initialFormDetails,
                ...item,
                available_days: item?.available_days || [],
                available_times: item?.available_times || [],
                category: typeof item?.category === 'object' && item?.category !== null
                    ? (item.category as { id: string }).id
                    : (item?.category ?? '')
            }
            : initialFormDetails
    );
    const [searchQuery, setSearchQuery] = useState("");
    const [showSearchResults, setShowSearchResults] = useState(false);
    const searchContainerRef = useRef<HTMLDivElement>(null);
    const [selectedGlobalMenuId, setSelectedGlobalMenuId] = useState<string | null>(null);

    const uploadFile = async (file: File, setIsFileUploading: React.Dispatch<React.SetStateAction<boolean>>, type: string) => {
        setIsFileUploading(true);
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset",process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "");
        formData.append("resource_type", "auto");
        try {
        const response = await axios.post(
            process.env.NEXT_PUBLIC_CLOUDINARY_API_URL || "",
            formData
        );
        return response.data.secure_url;
        } catch (error) {
        console.error(`Error uploading file: ${file.name}`, error);
        throw new Error("File upload failed");
        }
    };
    const queryClient = useQueryClient();

    const { data: menuNames = [] } = useQuery({
        queryKey: ['global-menu-names', searchQuery],
        queryFn: async () => {
            const res = await api.post('/food/menu/global-menu-names', { query: searchQuery });
            return res.data;
        },
        staleTime: 1000 * 60 * 5,
    });

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
        setShowSearchResults(true);
    }

    useEffect(() => {
        function handleClickOutside(event: any) {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
                setShowSearchResults(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchMenuItemDetails = async (item_id: string) => {
        try {
            const res = await api.get(`/food/menu/global-menu/${item_id}`);
            if (res.status === 200) {
                setFormDetails({
                name: res.data.name,
                description: res.data.description,
                category: res.data.category._id,
                is_veg: res.data.is_veg,
                is_contains_egg: res.data.is_contains_egg,
                spice_level: res.data.spice_level,
                images: res.data.images,
                is_available: res.data.is_available,
                available_days: res.data.available_days || [],
                available_times: res.data.available_times || [],
                tax_rate: res.data.tax_rate,
                variants: variants});
                setSelectedGlobalMenuId(item_id);
            } else {
            toast.error("Failed to fetch menu item details");
            }
        } catch (error) {
            console.error("Error fetching menu item details:", error);
            toast.error("Error fetching menu item details");
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
        setFormDetails(prev => ({ ...prev, [name]: val }));
    };

    const addMenuMutation = useMutation({
        mutationFn: async (payload: any) => {
            const res = await api.post(`/food/menu/${restaurant_id}/add`, payload)
            if (res.status !== 200) {
                return res.data;
            }
        },
        onSuccess: () => {
            toast.success("Menu item added successfully!");
            onClose && onClose();
            queryClient.invalidateQueries({ queryKey: ['restaurant-menu', restaurant_id] });
        },
        onError: (err) => {
            console.error("Error adding menu item:", err);
        }
    });

    const updateMenuMutation = useMutation({
        mutationFn: async (payload: any) => {
            const res = await api.put(`/food/menu/${item?._id}`, payload)
            return res.data;
        },
        onSuccess: () => {
            toast.success("Menu item updated successfully!");
            onClose && onClose();
            queryClient.invalidateQueries({ queryKey: ['restaurant-menu', restaurant_id] });
        },
        onError: (err) => {
            console.error("Error updating menu item:", err);
            toast.error("Failed to update menu item");
        }
    });

    const categories = useQuery({
        queryKey: ['menuCategories'],
        queryFn: async () => {
            const res = await api.get('/food/menu_categories/');
            if (res.status === 200) {
                return res.data;
            }
        }
    })
    
    const handleSubmit = () => {
        const payload = { ...formDetails}
        if (typeof payload.category === 'object' && payload.category !== null) {
            payload.category = payload.category.id
        }
        payload.global_menu = selectedGlobalMenuId ?? undefined;
        if (mode === 'edit') {
            updateMenuMutation.mutate(payload);
        } else {
            addMenuMutation.mutate(payload);
        }
    }
    const handleFileChange = async (files: FileList | null) => {
        if (!files || files.length === 0) return;
        setImagesUploading(true);
        const uploadedUrls: string[] = [];
        for (let i = 0; i < files.length; i++) {
            try {
                const url = await uploadFile(files[i], setImagesUploading, 'images');
                uploadedUrls.push(url);
            } catch (error) {
                toast.error(`Failed to upload image: ${files[i].name}`);
            }
        }
        setFormDetails(p => ({...p, images: [...p.images, ...uploadedUrls]}));
        setImagesUploading(false);
    }

    const handleVariantChange = (index: number, field: string, value: any) => {
        setFormDetails(prev => {
            const newVariants = [...prev.variants];
            newVariants[index] = { ...newVariants[index], [field]: value };
            return { ...prev, variants: newVariants };
        });
    };

    const handleAddAddonGroup = (vIndex: number) => {
        setFormDetails(prev => {
            const newVariants = [...prev.variants];
            newVariants[vIndex].addon_groups.push({
                name: "",
                min: 0,
                max: 1,
                addons: []
            });
            return { ...prev, variants: newVariants };
        });
    }

    const handleAddAddon = (vIndex: number, gIndex: number) => {
        setFormDetails(prev => {
            const newVariants = [...prev.variants];
            newVariants[vIndex].addon_groups[gIndex].addons.push({
                name: "",
                price: 0,
                is_veg: true,
                is_contains_egg: false
            });
            return { ...prev, variants: newVariants };
        });
    }

    const handleAddonGroupChange = (vIndex: number, gIndex: number, field: string, value: any) => {
        setFormDetails(prev => {
            const newVariants = [...prev.variants];
            // @ts-ignore
            newVariants[vIndex].addon_groups[gIndex][field] = value;
            return { ...prev, variants: newVariants };
        });
    }

    const handleAddonChange = (vIndex: number, gIndex: number, aIndex: number, field: string, value: any) => {
        setFormDetails(prev => {
            const newVariants = [...prev.variants];
            // @ts-ignore
            newVariants[vIndex].addon_groups[gIndex].addons[aIndex][field] = value;
            return { ...prev, variants: newVariants };
        });
    }

    const handleDayToggle = (day: string) => {
        setFormDetails(prev => {
            const newDays = prev.available_days.includes(day)
                ? prev.available_days.filter(d => d !== day)
                : [...prev.available_days, day];
            return { ...prev, available_days: newDays };
        });
    };

    const handleTimeChange = (index: number, field: 'start_time' | 'end_time', value: string) => {
        setFormDetails(prev => {
            const newTimes = [...prev.available_times];
            newTimes[index] = { ...newTimes[index], [field]: value };
            return { ...prev, available_times: newTimes };
        });
    };

    const addTimeSlot = () => {
        setFormDetails(prev => ({
            ...prev,
            available_times: [...prev.available_times, { start_time: '09:00', end_time: '22:00' }]
        }));
    };

    const removeTimeSlot = (index: number) => {
        setFormDetails(prev => ({ ...prev, available_times: prev.available_times.filter((_, i) => i !== index) }));
    }
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 ml-15 animate-in fade-in duration-200">
            
            <div className="bg-white dark:bg-slate-900 w-full max-w-6xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800">
                
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-slate-900/50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                            {mode === 'add' ? 'Add New Product' : 'Edit Product'}
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Manage product details, variants, and addons.</p>
                    </div>
                    {mode === 'add' && 
                    <div className="relative" ref={searchContainerRef}>
                      <Input
                        type="search"
                        placeholder="Search by item name..."
                        className="w-64 bg-white dark:bg-slate-800 border border-gray-300 dark:border-gray-700 rounded-md py-2 px-3 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 transition-all outline-none"
                        onChange={handleSearch}
                        onFocus={() => setShowSearchResults(true)}
                      />
                       {showSearchResults && menuNames.length > 0 && (
                        <div className="absolute top-full left-0 mt-1 w-64 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-md z-10">
                            {menuNames.map((item: any) => (
                                <button
                                    key={item.id}
                                    className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-slate-700 dark:text-gray-200"
                                    onClick={() => {
                                        fetchMenuItemDetails(item.id);
                                        setShowSearchResults(false);
                                    }}
                                >
                                    {item.name}
                                </button>
                            ))}
                        </div>
                    )}
                    </div>
                    }
                    <div>
                        {formDetails.name ? (
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                {formDetails.name}
                            </h2>
                        ) : (
                             <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                             { 'New Product'}
                            </h2>
                        )}
                        <p className="text-sm text-gray-500 dark:text-gray-400">Manage product details, variants, and addons.</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-500 transition-colors">
                        <FontAwesomeIcon icon={faTimes} className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                    
                    <section>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
                            <FontAwesomeIcon icon={faBoxOpen} className="text-brand-600" />
                            Basic Details
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput label="Product Name" name="name" value={formDetails.name} onChange={handleChange as any} icon={faUtensils} placeholder="e.g. Margherita Pizza" />
                            <FormInput label="Tax Rate (%)" name="tax_rate" type="number" value={formDetails.tax_rate} onChange={handleChange as any} icon={faPercent} />
                            <div className="col-span-1">
                                <CategorySelect 
                                    category={typeof formDetails.category === 'string' ? formDetails.category : formDetails.category?.id || ''} 
                                    setCategory={(cat_id: string) => setFormDetails(p => ({...p, category: cat_id}))} 
                                    categories={categories.data} 
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                                <textarea 
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-brand-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white outline-none transition-all"
                                    rows={3}
                                    value={formDetails.description}
                                    onChange={handleChange}
                                    name="description"
                                />
                            </div>

                            <div className="flex flex-wrap gap-4 md:col-span-3 bg-gray-50 dark:bg-slate-800/30 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                                <label className="flex items-center space-x-3 cursor-pointer">
                                    <input type="checkbox" checked={formDetails.is_veg} onChange={() => setFormDetails(p => ({...p, is_veg: !p.is_veg}))} className="w-5 h-5 text-brand-600 rounded focus:ring-brand-500 border-gray-300" />
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300"><FontAwesomeIcon icon={faLeaf} className="text-green-500 mr-1"/> Veg</span>
                                </label>
                                <label className="flex items-center space-x-3 cursor-pointer">
                                    <input type="checkbox" checked={formDetails.is_contains_egg} onChange={() => setFormDetails(p => ({...p, is_contains_egg: !p.is_contains_egg}))} className="w-5 h-5 text-brand-600 rounded focus:ring-brand-500 border-gray-300" />
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300"><FontAwesomeIcon icon={faEgg} className="text-yellow-500 mr-1"/> Contains Egg</span>
                                </label>
                                <div className="ml-auto flex items-center gap-2">
                                    <span className="text-sm text-gray-500">Spice:</span>
                                    <select 
                                        value={formDetails.spice_level} 
                                        onChange={handleChange} 
                                        name="spice_level"
                                        className="bg-white dark:bg-slate-700 border border-gray-300 dark:border-gray-600 text-sm rounded-lg p-2 outline-none"
                                    >
                                        <option value="none">None</option>
                                        <option value="mild">Mild</option>
                                        <option value="medium">Medium</option>
                                        <option value="hot">Hot</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </section>

                    <hr className="border-gray-200 dark:border-gray-800" />

                    <section>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
                            <FontAwesomeIcon icon={faCalendarDays} className="text-brand-600" />
                            Availability
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Available Days</label>
                                <div className="flex flex-wrap gap-2">
                                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => (
                                        <button
                                            key={day}
                                            type="button"
                                            onClick={() => handleDayToggle(day)}
                                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                                                formDetails.available_days.includes(day)
                                                    ? 'bg-brand-600 text-white shadow'
                                                    : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'
                                            }`}
                                        >
                                            {day}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Available Times</label>
                                    <button type="button" onClick={addTimeSlot} className="text-xs text-brand-600 font-medium hover:underline">
                                        + Add Time Slot
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    {formDetails.available_times.map((time, index) => (
                                        <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-slate-800/50 rounded-lg">
                                            <Input type="time" value={time.start_time} onChange={(e) => handleTimeChange(index, 'start_time', e.target.value)} className="bg-white dark:bg-slate-700 border-gray-300 dark:border-gray-600" />
                                            <span className="text-gray-500 text-sm">to</span>
                                            <Input type="time" value={time.end_time} onChange={(e) => handleTimeChange(index, 'end_time', e.target.value)} className="bg-white dark:bg-slate-700 border-gray-300 dark:border-gray-600" />
                                            <button type="button" onClick={() => removeTimeSlot(index)} className="p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-900/20 text-red-500 transition-colors">
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ))}
                                    {formDetails.available_times.length === 0 && (
                                        <div className="text-center py-4 text-gray-400 text-sm border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
                                            Available all day
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>

                    <div className="flex flex-col items-start gap-4">
                        <h3>Images</h3>
                        <div className="flex items-start gap-2 justify-start">
                            {formDetails.images.map((img, idx) => (
                                <div key={idx} className="relative w-32 h-32 inline-block mr-4 mb-4">
                                    <img src={img} alt={`Product Image ${idx + 1}`} className="w-full h-full object-cover rounded-lg border border-gray-200 dark:border-gray-700" />
                                    <button 
                                        onClick={() => setFormDetails(p => ({...p, images: p.images.filter((_, i) => i !== idx)}))}
                                        className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                                    >
                                        <FontAwesomeIcon icon={faTimes} className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                            {imagesUploading && (
                                <div className="flex items-center justify-center aspect-square border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl bg-gray-100 dark:bg-gray-800 inline-block w-32 h-32 mr-4 mb-4">
                                    <span className="text-gray-500">Uploading...</span><Loader2 className="ml-2 h-5 w-5 text-gray-500 animate-spin" />
                                </div>
                            )}
                            
                            <label className="flex flex-col items-center justify-center aspect-square border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl cursor-pointer hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-brand-900/10 transition-all inline-flex w-32 h-32">
                                <Plus className="text-gray-400" />
                                <span className="text-xs text-gray-400 mt-1">Add</span>
                                <input type="file" multiple className="hidden" onChange={(e) => handleFileChange(e.target.files)} accept="image/*" />
                            </label>
                        </div>
                    </div>

                    <hr className="border-gray-200 dark:border-gray-800" />

                    <section>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                                <FontAwesomeIcon icon={faLayerGroup} className="text-brand-600" />
                                Variants & Addons
                            </h3>
                            <button 
                                onClick={() => setFormDetails(prev => ({
                                    ...prev,
                                    variants: [...prev.variants, {
                                        name: "",
                                        price: 0,
                                        discount_price: 0,
                                        calories: 0,
                                        preparation_time: 0,
                                        in_stock: true,
                                        addon_groups: []
                                    }]
                                }))}
                                className="text-sm bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 px-4 py-2 rounded-lg font-medium hover:bg-brand-100 transition-colors">
                                <FontAwesomeIcon icon={faPlus} className="mr-2" /> Add Variant
                            </button>
                        </div>

                        <div className="space-y-6">
                            {formDetails?.variants?.map((variant, vIndex) => (
                                <div key={vIndex} className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                                    
                                    {/* Variant Header */}
                                    <div className="bg-gray-50 dark:bg-slate-800/80 px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex flex-wrap gap-4 items-end">
                                        <div className="flex-1 min-w-[200px]">
                                            <FormInput label="Variant Name" name="name" value={variant.name} onChange={(e: any) => handleVariantChange(vIndex, 'name', e.target.value)} icon={faTag} />
                                        </div>
                                        <div className="w-32">
                                            <FormInput label="Price" name="price" type="number" value={variant.price} onChange={(e: any) => handleVariantChange(vIndex, 'price', e.target.value)} icon={faDollarSign} />
                                        </div>
                                        <div className="w-32">
                                            <FormInput label="Discount" name="discount_price" type="number" value={variant.discount_price} onChange={(e: any) => handleVariantChange(vIndex, 'discount_price', e.target.value)} icon={faDollarSign} />
                                        </div>
                                        <div className="w-32">
                                            <FormInput label="Calories" name="calories" type="number" value={variant.calories} onChange={(e: any) => handleVariantChange(vIndex, 'calories', e.target.value)} icon={faFire} />
                                        </div>
                                        <button 
                                            onClick={() => setFormDetails(prev => ({
                                                ...prev,
                                                variants: prev.variants.filter((_, i) => i !== vIndex)
                                            }))}
                                            className="mb-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition-colors">
                                            <FontAwesomeIcon icon={faTimes} />
                                        </button>
                                    </div>

                                    {/* Variant Content (Addon Groups) */}
                                    <div className="p-6 bg-white dark:bg-slate-900">
                                        <div className="mb-3 flex justify-between items-center">
                                            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Addon Groups</h4>
                                            <button onClick={() => handleAddAddonGroup(vIndex)} className="text-xs text-brand-600 font-medium hover:underline">+ New Group</button>
                                        </div>

                                        {variant.addon_groups.length === 0 ? (
                                            <div className="text-center py-4 text-gray-400 text-sm border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">No addon groups</div>
                                        ) : (
                                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                                {variant.addon_groups.map((group, gIndex) => (
                                                    <div key={gIndex} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-brand-200 dark:hover:border-brand-900 transition-colors">
                                                        {/* Group Header */}
                                                        <div className="flex justify-between items-start mb-3 pb-2 border-b border-gray-100 dark:border-gray-800 gap-2">
                                                            <div className="flex-1 space-y-2">
                                                                <input 
                                                                    type="text" 
                                                                    placeholder="Group Name" 
                                                                    className="w-full bg-transparent border-b border-gray-300 dark:border-gray-600 focus:border-brand-500 outline-none text-sm font-semibold text-gray-800 dark:text-gray-200"
                                                                    value={group.name}
                                                                    onChange={(e) => handleAddonGroupChange(vIndex, gIndex, 'name', e.target.value)}
                                                                />
                                                                <div className="flex gap-2 items-center">
                                                                    <span className="text-xs text-gray-500">Min:</span>
                                                                    <input 
                                                                        type="number" 
                                                                        className="w-12 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded px-1 text-xs"
                                                                        value={group.min}
                                                                        onChange={(e) => handleAddonGroupChange(vIndex, gIndex, 'min', parseInt(e.target.value))}
                                                                    />
                                                                    <span className="text-xs text-gray-500">Max:</span>
                                                                    <input 
                                                                        type="number" 
                                                                        className="w-12 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded px-1 text-xs"
                                                                        value={group.max}
                                                                        onChange={(e) => handleAddonGroupChange(vIndex, gIndex, 'max', parseInt(e.target.value))}
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div className="flex gap-2">
                                                                <button 
                                                                    onClick={() => {
                                                                        setFormDetails(prev => {
                                                                            const newVariants = [...prev.variants];
                                                                            newVariants[vIndex].addon_groups = newVariants[vIndex].addon_groups.filter((_, i) => i !== gIndex);
                                                                            return { ...prev, variants: newVariants };
                                                                        });
                                                                    }}
                                                                    className="text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1 rounded"
                                                                >
                                                                    <FontAwesomeIcon icon={faTimes} />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {/* Addons List inside Group */}
                                                        <div className="space-y-2">
                                                            {group.addons.map((addon, aIndex) => (
                                                                <div key={aIndex} className="flex justify-between items-center text-sm bg-gray-50 dark:bg-slate-800 px-2 py-2 rounded-md gap-2">
                                                                    <div className="flex-1">
                                                                        <input 
                                                                            type="text" 
                                                                            placeholder="Option Name"
                                                                            className="w-full bg-transparent border-none focus:ring-0 p-0 text-sm text-gray-700 dark:text-gray-300 placeholder-gray-400"
                                                                            value={addon.name}
                                                                            onChange={(e) => handleAddonChange(vIndex, gIndex, aIndex, 'name', e.target.value)}
                                                                        />
                                                                    </div>
                                                                    <div className="w-16">
                                                                        <input 
                                                                            type="number" 
                                                                            placeholder="Price"
                                                                            className="w-full bg-transparent border-b border-gray-300 dark:border-gray-600 focus:border-brand-500 p-0 text-sm text-right"
                                                                            value={addon.price}
                                                                            onChange={(e) => handleAddonChange(vIndex, gIndex, aIndex, 'price', parseFloat(e.target.value))}
                                                                        />
                                                                    </div>
                                                                    <div className="flex items-center gap-1">
                                                                        <button 
                                                                            onClick={() => handleAddonChange(vIndex, gIndex, aIndex, 'is_veg', !addon.is_veg)}
                                                                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${addon.is_veg ? 'border-green-500' : 'border-gray-300'}`}
                                                                            title="Veg"
                                                                        >
                                                                            <div className={`w-2 h-2 rounded-full ${addon.is_veg ? 'bg-green-500' : 'bg-transparent'}`}></div>
                                                                        </button>
                                                                        <button 
                                                                            onClick={() => {
                                                                                setFormDetails(prev => {
                                                                                    const newVariants = [...prev.variants];
                                                                                    newVariants[vIndex].addon_groups[gIndex].addons = newVariants[vIndex].addon_groups[gIndex].addons.filter((_, i) => i !== aIndex);
                                                                                    return { ...prev, variants: newVariants };
                                                                                });
                                                                            }}
                                                                            className="text-gray-400 hover:text-red-500 ml-1"
                                                                        >
                                                                            <FontAwesomeIcon icon={faTimes} className="w-3 h-3" />
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                            <button 
                                                                onClick={() => handleAddAddon(vIndex, gIndex)}
                                                                className="w-full py-2 text-xs text-center border border-dashed border-gray-300 dark:border-gray-600 rounded text-gray-500 hover:text-brand-600 hover:border-brand-300 transition-colors"
                                                            >
                                                                + Add Option
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-slate-900 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3">
                    <button 
                        onClick={onClose}
                        className="px-6 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
                    >
                        Cancel
                    </button>
                    <button className="px-6 py-2.5 rounded-lg text-sm font-medium bg-brand-600 text-white hover:bg-brand-700 shadow-lg shadow-brand-600/20 transition-all" onClick={() => handleSubmit()}>
                        {mode === 'add' ? 'Save' : 'Update'} Product
                    </button>
                </div>
            </div>
        </div>
    );
}