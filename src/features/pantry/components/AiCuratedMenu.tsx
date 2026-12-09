import React, { useState, useEffect, useRef } from "react";
import { Heart, ChevronRight, Loader2 } from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";
import type { SaveRecipeRequest } from "../types/saveMenu";
import defaultRecipeImage from "../../../assets/Recipe_default_image.webp";
import { BASE_URL } from "../../../config/endpoints";
import { pantryService } from "../api/saveMenuService";
import { useToast } from "../../../shared/context/ToastContext";
import { fetchAiRecipes, getLatestGeneratedRecipes, generateDishImage, deleteGeneratedRecipe } from "../api/aicuratedMenuService";
import DeleteModal from "../../../components/modal/pages/DeleteModal";
import Pagination from "../../../shared/components/Pagination";
import type { Recipe, GeneratedRecipe } from "../types/aiCuratedMenu";
import { AxiosError } from "axios";
import { CookingLoader } from "../../chat/components/CookingLoader";
import { useAuth } from "../../auth/context/AuthContext";
import { motion } from "framer-motion";




const resolveImageUrl = (url?: string) => {
  if (!url) return defaultRecipeImage;
  if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('/assets/')) return url;
  return `${BASE_URL.replace(/\/$/, '')}/${url.replace(/^\/+/, '')}`;
};

const toRelativeImagePath = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('/assets/') || url.startsWith('/src/assets/')) return '';
  const idx = url.indexOf('/uploads/');
  if (idx !== -1) return url.slice(idx + 1);
  return url;
};

const AiMenuDashboard: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { userId } = useAuth();
  const [selectedId, setSelectedId] = useState<number>(0);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [savedRecipeIds, setSavedRecipeIds] = useState<Set<number>>(new Set());
  const [generatingImageIds, setGeneratingImageIds] = useState<Set<number>>(new Set());
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; generated_id?: number; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [generationContext, setGenerationContext] = useState<string>("");
  const dataFetchedRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const runSequentialImageQueue = async (items: Array<Recipe & { generated_id?: number }>) => {
    for (let i = 0; i < items.length; i++) {
      if (!isMountedRef.current) break;
      const item = items[i];
      if (!item || item.image !== defaultRecipeImage) continue;

      setGeneratingImageIds((prev) => new Set(prev).add(item.id));
      const newUrl = await generateDishImage(item.title, item.generated_id);
      if (!isMountedRef.current) break;

      if (newUrl) {
        const resolved = resolveImageUrl(newUrl);
        setRecipes((prev) =>
          prev.map((r) => (r.id === item.id ? { ...r, image: resolved } : r))
        );
      }
      setGeneratingImageIds((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  };

  useEffect(() => {
    const init = async () => {
      if (dataFetchedRef.current) return;
      let chatContext = location.state?.chatContext;
      const waitingForRecipes = location.state?.waitingForRecipes;

      // Check localStorage if not in state
      if (!chatContext) {
        const pendingContext = localStorage.getItem('pending_chat_context');
        if (pendingContext) {
          try {
            chatContext = JSON.parse(pendingContext);
            // Add user_id if missing or if it's guest_user
            if (!chatContext.user_id || chatContext.user_id === 'guest_user') {
              const currentUserId = userId || localStorage.getItem('user_id');
              if (currentUserId) {
                chatContext.user_id = currentUserId;
              }
            }
            localStorage.removeItem('pending_chat_context');
          } catch (e) {
            console.error("Error parsing pending chat context", e);
          }
        }
      } else {
        // If state is passed but user_id is guest_user (e.g. direct navigation which shouldn't happen for login flow usually, but good for safety)
        if (chatContext.user_id === 'guest_user') {
          const currentUserId = userId || localStorage.getItem('user_id');
          if (currentUserId) {
            chatContext.user_id = currentUserId;
          }
        }
      }

      // Extract context for display
      if (chatContext && chatContext.collected_data) {
        const data = chatContext.collected_data;
        const parts = [];

        if (data.ingredients && Array.isArray(data.ingredients) && data.ingredients.length > 0) {
          // Handle both simple string arrays or object arrays if the type definition varies, 
          // but based on types it's {name, qty}[]
          const ingredientsList = data.ingredients.map((i: any) => i.name || i).join(", ");
          if (ingredientsList) parts.push(ingredientsList);
        }

        if (data.cuisine || data.cuisine_preference) {
          parts.push(data.cuisine || data.cuisine_preference);
        }

        if (parts.length > 0) {
          setGenerationContext(parts.join(" + "));
        }
      }


      const hasRecipes = location.state?.recipes && Array.isArray(location.state.recipes) && location.state.recipes.length > 0;

      if ((waitingForRecipes && chatContext) || (!hasRecipes && chatContext)) { // Fetch only if waiting or no recipes exist
        dataFetchedRef.current = true;
        setIsLoading(true);
        try {
          const generatedRecipes = await fetchAiRecipes(chatContext);

          if (generatedRecipes.length > 0) {
            const mappedRecipes: Array<Recipe & { generated_id?: number; batch_context?: string; cuisine?: string }> = generatedRecipes.map((rec: any, index) => ({
              id: index + 1,
              title: rec.menu_name,
              description: rec.description,
              time: rec.cooking_time,
              image: resolveImageUrl(rec.image_url),
              generated_id: rec.generated_id,
              batch_context: rec.batch_context,
              cuisine: rec.cuisine,
            }));
            setRecipes(mappedRecipes);
            setSelectedId(0);
            runSequentialImageQueue(mappedRecipes);

            try {
              sessionStorage.setItem('last_ai_menu', JSON.stringify({
                recipes: generatedRecipes,
                context: generationContext
              }));
            } catch {}

            // SAVE STATE TO HISTORY SO IT PERSISTS ON BACK NAVIGATION
            navigate(location.pathname, {
              replace: true,
              state: {
                recipes: generatedRecipes,
                chatContext: chatContext
              }
            });
          } else {
            // Handle case where success but empty recipes? or just treat as error?
            // Original logic showed error toast on non-success status. 
            // Service returns empty array on failure or no recipes. 
            // We can check length.
            if (generatedRecipes.length === 0) {
              showToast("error", "Error", "No recipes were found.");
            }
          }
        } catch (error: any) {
          console.error("Fetch recipes error", error);
          const msg = error.response?.data?.message || error.message || "An error occurred while fetching recipes.";
          showToast("error", "Error", msg);
        } finally {
          setIsLoading(false);
        }
      } else if (hasRecipes) {
        const generatedRecipes: GeneratedRecipe[] = location.state.recipes;

        const mappedRecipes: Array<Recipe & { generated_id?: number; batch_context?: string; cuisine?: string }> = generatedRecipes.map((rec: any, index) => {
          return {
            id: index + 1,
            title: rec.menu_name,
            description: rec.description,
            time: rec.cooking_time,
            image: resolveImageUrl(rec.image_url),
            generated_id: rec.generated_id,
            batch_context: rec.batch_context,
            cuisine: rec.cuisine,
          };
        });
        setRecipes(mappedRecipes);
        setSelectedId(0);
        runSequentialImageQueue(mappedRecipes);
        try {
          sessionStorage.setItem('last_ai_menu', JSON.stringify({
            recipes: generatedRecipes,
            context: generationContext
          }));
        } catch {}
      } else {
        setIsLoading(true);
        try {
          const latest = await getLatestGeneratedRecipes();
          if (latest.recipes.length > 0) {
            const savedIds = new Set<number>();
            const mappedRecipes: Array<Recipe & { generated_id?: number; batch_context?: string; cuisine?: string; is_saved?: boolean; is_in_meal_plan?: boolean; full_details?: any }> = latest.recipes.map((rec: any, index: number) => {
              const id = index + 1;
              if (rec.is_saved) savedIds.add(id);
              return {
                id,
                title: rec.menu_name,
                description: rec.description,
                time: rec.cooking_time,
                image: resolveImageUrl(rec.image_url),
                generated_id: rec.generated_id,
                batch_context: rec.batch_context,
                cuisine: rec.cuisine,
                is_saved: Boolean(rec.is_saved),
                is_in_meal_plan: Boolean(rec.is_in_meal_plan),
                full_details: rec.full_details,
              };
            });
            setRecipes(mappedRecipes);
            setSavedRecipeIds(savedIds);
            if (latest.context) setGenerationContext(latest.context);
            setSelectedId(0);
            runSequentialImageQueue(mappedRecipes);
            try {
              sessionStorage.setItem('last_ai_menu', JSON.stringify({
                recipes: latest.recipes,
                context: latest.context,
              }));
            } catch {}
            return;
          }
        } catch (err) {
          console.error("Failed to fetch latest generated recipes", err);
        } finally {
          setIsLoading(false);
        }

        try {
          const cached = sessionStorage.getItem('last_ai_menu');
          if (cached) {
            const parsed = JSON.parse(cached);
            if (Array.isArray(parsed.recipes) && parsed.recipes.length > 0) {
              const mappedRecipes: Recipe[] = parsed.recipes.map((rec: GeneratedRecipe, index: number) => ({
                id: index + 1,
                title: rec.menu_name,
                description: rec.description,
                time: rec.cooking_time,
                image: resolveImageUrl(rec.image_url),
              }));
              setRecipes(mappedRecipes);
              if (parsed.context) setGenerationContext(parsed.context);
              setSelectedId(0);
              return;
            }
          }
        } catch {}
        setRecipes([]);
      }
    };
    init();
  }, []);

  const handleSaveRecipe = async (e: React.MouseEvent, recipe: Recipe) => {
    e.stopPropagation();
    if (savingId) return;

    try {
      setSavingId(recipe.id);
      const cleanImg = toRelativeImagePath(recipe.image);
      const payload: SaveRecipeRequest = {
        menu_name: recipe.title,
        cooking_time: recipe.time,
        description: recipe.description,
        image_url: cleanImg
      };

      const response = await pantryService.saveMenu(payload);

      if (response && response.status === 'success') {
        showToast("success", "Success", "Recipe saved successfully!");
        setSavedRecipeIds(prev => new Set(prev).add(recipe.id));
      } else {
        showToast("error", "Error", "Failed to save recipe.");
      }
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 409) {
        showToast("info", "Info", "This recipe is already in your saved list.");
        setSavedRecipeIds(prev => new Set(prev).add(recipe.id));
      } else {
        console.error("Failed to save recipe", error);
        const errorMessage = (error as any).response?.data?.message || (error as any).message || "An error occurred while saving the recipe.";
        showToast("error", "Error", errorMessage);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      if (deleteTarget.generated_id) {
        const ok = await deleteGeneratedRecipe(deleteTarget.generated_id, deleteTarget.title);
        if (!ok) {
          showToast("error", "Error", "Failed to remove dish.");
          return;
        }
      }
      setRecipes((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      showToast("success", "Removed", `"${deleteTarget.title}" removed from My Dish.`);
      setDeleteTarget(null);
    } catch (err: any) {
      showToast("error", "Error", err?.message || "Failed to remove dish.");
    } finally {
      setIsDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(recipes.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRecipes = recipes.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  // Group paginated recipes by batch (preserving newest-first order)
  const groupedBatches: Array<{ key: string; context: string; items: any[] }> = [];
  paginatedRecipes.forEach((rec: any) => {
    const key = String(rec.generated_id || rec.batch_context || 'latest');
    const context = rec.batch_context || generationContext || 'Your preferences';
    let existing = groupedBatches.find((b) => b.key === key);
    if (!existing) {
      existing = { key, context, items: [] };
      groupedBatches.push(existing);
    }
    existing.items.push(rec);
  });

  return (
    <div className="h-full">
      {/* Header Section */}
      <div className="max-w-full mb-8">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/recipe-configuration-chat")}
            className=" rounded-xl font-bold cursor-pointer"
          >
            <span className="material-symbols-outlined text-brand-dark">
              arrow_back
            </span>
          </button>
          <h1 className="text-3xl font-bold text-brand-dark">
            Welcome to Your kitchen
          </h1>
        </div>
        <p className="text-base text-brand-accent font-medium ml-9">
          Your generated dishes grouped by each session
        </p>
      </div >

      {/* Grid Section */}
      {
        isLoading ? (
          <div className="flex flex-col items-center justify-center py-6">
            <CookingLoader subtitle={generationContext || "Crafting your personalized recipes"} />
          </div>
        ) : groupedBatches.length > 0 ? (
          <div className="max-w-7xl space-y-10 pb-8">
            {groupedBatches.map((batch, batchIdx) => (
              <div key={batch.key} className="space-y-4">
                <div className="flex flex-wrap items-center gap-2.5 px-1">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      batchIdx === 0
                        ? 'bg-[#E85D04] text-white'
                        : 'bg-[#FFF0E5] text-[#9C6644] border border-[#E85D04]/25'
                    }`}
                  >
                    {batchIdx === 0 && safePage === 1 ? 'Latest' : 'Previous'}
                  </span>
                  <span className="text-sm font-semibold text-[#6B5344]">
                    Based on: <span className="text-[#3B281E]">{batch.context}</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {batch.items.map((recipe) => (
                <motion.div
                  key={recipe.id}
                  layoutId={`card-${recipe.title}`}
                  onClick={() => setSelectedId(recipe.id)}
                  className={`
                group relative flex flex-col p-4 rounded-4xl cursor-pointer transition-all duration-500 bg-[#FFF0E5B2] border border-white/30
                ${selectedId === recipe.id
                      ? "ring-[3px] ring-brand-accent shadow-lg scale-[1.02]"
                      : "hover:shadow-xl hover:scale-[1.01]"
                    }

                `}
                >
                  {/* Top-Right Delete Button (Matching SavedRecipes) */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTarget({
                        id: recipe.id,
                        generated_id: recipe.generated_id,
                        title: recipe.title,
                      });
                    }}
                    title="Remove dish"
                    className="absolute top-6 right-6 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-brand-accent hover:text-red-600 shadow-md flex items-center justify-center transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      delete
                    </span>
                  </button>

                  {/* Image Container */}
                  <motion.div
                    layoutId={`image-container-${recipe.title}`}
                    className="relative h-40 w-full mb-5 overflow-hidden rounded-2xl"
                  >
                    <motion.img
                      layoutId={`image-${recipe.title}`}
                      src={recipe.image}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = defaultRecipeImage;
                      }}
                    />
                    {generatingImageIds.has(recipe.id) && (
                      <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-full bg-black/65 text-white text-[10px] font-semibold flex items-center gap-1.5">
                        <Loader2 size={11} className="animate-spin" />
                        <span>Generating photo...</span>
                      </div>
                    )}
                  </motion.div>

                  {/* Content */}
                  <div className="flex flex-col grow">
                    <motion.h3
                      layoutId={`title-${recipe.title}`}
                      className="text-xl font-bold mb-2 text-[#231915]"
                    >
                      {recipe.title}
                    </motion.h3>

                    <p className="text-sm leading-relaxed text-[#6B5344] mb-6 line-clamp-3">
                      {recipe.description}
                    </p>

                    {/* Footer: Meta & Action */}
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex flex-col gap-3">
                        <span className="text-xs font-bold text-[#231915]">
                          {recipe.time}
                        </span>
                        {/* Save / Heart Button */}
                        <button
                          type="button"
                          onClick={(e) => handleSaveRecipe(e, recipe)}
                          disabled={savingId === recipe.id || savedRecipeIds.has(recipe.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer disabled:cursor-default ${
                            savedRecipeIds.has(recipe.id)
                              ? 'bg-[#FFF0E5] text-[#E85D04] border border-[#E85D04]/30'
                              : 'bg-white/80 text-[#9C6644] border border-[#E85D04]/20 hover:bg-[#FFF0E5] hover:text-[#E85D04]'
                          }`}
                        >
                          {savingId === recipe.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : savedRecipeIds.has(recipe.id) ? (
                            <Heart size={14} fill="#E85D04" className="text-[#E85D04]" />
                          ) : (
                            <Heart size={14} />
                          )}
                          <span>{savedRecipeIds.has(recipe.id) ? 'Saved' : 'Save'}</span>
                        </button>
                      </div>

                      <div
                        className="flex items-center gap-1 text-xs font-bold text-[#F48C06] group-hover:text-[#7a9d63] transition-colors cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate('/recipe-details', {
                            state: {
                              menu_name: recipe.title,
                              cooking_time: recipe.time,
                              description: recipe.description,
                              image_url: recipe.image,
                              is_saved: savedRecipeIds.has(recipe.id),
                              is_in_meal_plan: Boolean((recipe as any).is_in_meal_plan),
                              details: (recipe as any).full_details || undefined,
                              recipeId: recipe.title // Using title as unique key for animation
                            }
                          });
                        }}
                      >
                        <span>View Recipe</span>
                        <ChevronRight size={16} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
                </div>
              </div>
            ))}
            <Pagination
              currentPage={safePage}
              totalItems={recipes.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
            />
          </div>
            ) : (
              <div className="max-w-7xl flex flex-col justify-center items-center py-28 gap-4 text-center">
                <p className="text-xl text-brand-dark font-bold">No dishes generated yet</p>
                <p className="text-sm text-[#6B5344]">Start a quick chat with Dr. Foodie to craft your personalized menu.</p>
                <button
                  type="button"
                  onClick={() => navigate("/recipe-configuration-chat")}
                  className="px-5 py-2.5 rounded-xl bg-[#E85D04] hover:bg-[#C2410C] text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
                >
                  Ask Dr. Foodie
                </button>
              </div>
            )
      }

      <DeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Remove Generated Dish"
        message={deleteTarget ? `Remove "${deleteTarget.title}" from My Dish?` : ''}
        description="This only removes it from your generated list. Your Saved Recipes and Meal Plan won't be affected."
        isLoading={isDeleting}
      />
    </div>

  );
};

export default AiMenuDashboard;
