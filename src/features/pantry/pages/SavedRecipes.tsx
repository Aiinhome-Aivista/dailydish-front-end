import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { pantryService } from "../api/saveMenuService";
import type { SavedMenuItem } from "../types/saveMenu";
import defaultRecipeImage from '../../../assets/Recipe_default_image.webp';
import { BASE_URL } from '../../../config/endpoints';
import { useToast } from "../../../shared/context/ToastContext";
import DeleteModal from "../../../components/modal/pages/DeleteModal";
import DailyDishLoader from "../../../components/feedback/DailyDishLoader";
import Pagination from "../../../shared/components/Pagination";


const SavedRecipes = () => {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [recipes, setRecipes] = useState<SavedMenuItem[]>([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedRecipe, setSelectedRecipe] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 12;

    const resolveRecipeImage = (url?: string) => {
        if (!url) return defaultRecipeImage;
        if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('/assets/')) return url;
        return `${BASE_URL.replace(/\/$/, '')}/${url.replace(/^\/+/, '')}`;
    };

    const confirmDelete = (e: React.MouseEvent, menu_name: string) => {
        e.stopPropagation();
        setSelectedRecipe(menu_name);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        if (!selectedRecipe) return;

        try {
            setIsDeleting(true);
            const response = await pantryService.deleteMenu({ menu_name: selectedRecipe });
            if (response && response.status === 'success') {
                showToast("success", "Deleted", response.message || "Recipe deleted successfully");
                navigate("/saved-recipes");
                setRecipes(prev => prev.filter(r => r.menu_name !== selectedRecipe));
                setIsDeleteModalOpen(false);
            } else {
                showToast("error", "Error", "Failed to delete recipe");
            }
        } catch (error) {
            console.error("Failed to delete recipe", error);
            showToast("error", "Error", "An error occurred while deleting the recipe");
        } finally {
            setIsDeleting(false);

        }
    };

    useEffect(() => {
        const fetchSavedRecipes = async () => {
            try {
                setLoading(true);
                const response = await pantryService.getSavedMenus();
                if (response && response.status === 'success') {
                    setRecipes(response.data || []);
                }
            } catch (error: any) {
                console.error("Failed to fetch saved recipes", error);
                showToast("error", "Error", error?.message || "Failed to load saved recipes.");
            } finally {
                setLoading(false);
            }
        };

        fetchSavedRecipes();
    }, []);

    if (loading) {
        return <DailyDishLoader />;
    }

    const totalPages = Math.max(1, Math.ceil(recipes.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const paginatedRecipes = recipes.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE
    );

    return (
        <div className="h-full">
            {/* Header Section */}
            <div className="w-full flex items-start gap-2 mb-4">
                <button
                    onClick={() => navigate('/ai-menu')}
                    className="mt-1 -ml-1 hover:bg-black/5 rounded-full text-brand-dark transition-colors cursor-pointer"

                >
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-brand-dark leading-tight">
                        Saved Recipes
                    </h1>
                    <p className="text-sm text-brand-accent font-medium mt-1">
                        Your favorite dishes
                    </p>
                </div>
            </div>

            {/* Grid Section */}
            <div className="max-w-7xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {paginatedRecipes.length > 0 ? (
                    paginatedRecipes.map((recipe) => (
                        <motion.div
                            key={recipe.id}
                            layoutId={`card-${recipe.menu_name}`}
                            onClick={() => navigate('/recipe-details', {
                                state: {
                                    menu_name: recipe.menu_name,
                                    cooking_time: recipe.cooking_time,
                                    description: recipe.description,
                                    image_url: resolveRecipeImage(recipe.image_url),
                                    details: (recipe as any).full_details || undefined,
                                    recipeId: recipe.menu_name,
                                    from_saved: true
                                }
                            })}
                            className="group relative flex flex-col p-4 rounded-4xl cursor-pointer transition-all duration-500 bg-[#FFF0E5B2] backdrop-blur-xl border border-white/30 hover:shadow-xl hover:scale-[1.01]"
                        >
                            {/* Delete Button (Top-Right Corner) */}
                            <button
                                onClick={(e) => confirmDelete(e, recipe.menu_name)}
                                className="absolute top-6 right-6 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-brand-accent hover:text-red-600 shadow-md backdrop-blur-sm flex items-center justify-center transition-all cursor-pointer"
                                title="Delete Recipe"
                            >
                                <span className="material-symbols-outlined text-[18px]">
                                    delete
                                </span>
                            </button>

                            {/* Image Container */}
                            <motion.div
                                layoutId={`image-container-${recipe.menu_name}`}
                                className="h-40 w-full mb-5 overflow-hidden rounded-2xl"
                            >
                                <motion.img
                                    layoutId={`image-${recipe.menu_name}`}
                                    src={resolveRecipeImage(recipe.image_url)}
                                    loading="lazy"
                                    alt={recipe.menu_name}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    onError={(e) => {
                                        e.currentTarget.src = defaultRecipeImage;
                                    }}
                                />
                            </motion.div>

                            {/* Content */}
                            <div className="flex flex-col grow">
                                <motion.h3
                                    layoutId={`title-${recipe.menu_name}`}
                                    className="text-xl font-bold mb-2 text-[#231915]"
                                >
                                    {recipe.menu_name}
                                </motion.h3>

                                <p className="text-sm leading-relaxed text-[#6B5344] mb-6 line-clamp-3">
                                    {recipe.description}
                                </p>

                                {/* Footer: Meta & Action */}
                                <div className="mt-auto flex items-center justify-between">
                                    <div className="flex flex-col gap-3">
                                        <span className="text-xs font-bold text-[#231915]">
                                            {recipe.cooking_time}
                                        </span>
                                    </div>

                                    <div className="flex flex-row items-center gap-1 text-xs font-bold text-[#F48C06] group-hover:text-[#7a9d63] transition-colors">
                                        <span>View Recipe</span>
                                        <ChevronRight size={16} />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))
                ) : (
                    <div className="col-span-full flex justify-center items-center py-45 backdrop-opacity-100">
                        <p className="text-xl text-brand-dark font-bold ml-60">
                            No saved recipes found
                        </p>
                    </div>

                )}
            </div>

            <Pagination
                currentPage={safePage}
                totalItems={recipes.length}
                itemsPerPage={ITEMS_PER_PAGE}
                onPageChange={setCurrentPage}
            />

            <DeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                title="Delete Recipe"
                message={`Are you sure you want to delete "${selectedRecipe}"?`}
                description="This action cannot be undone. The recipe will be permanently removed from your saved list."
                isLoading={isDeleting}
            />
        </div>
    );
};

export default SavedRecipes;
