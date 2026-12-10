
import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, ArrowLeft, Loader2, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import defaultRecipeImage from '../../../assets/Recipe_default_image.webp';
import { BASE_URL } from '../../../config/endpoints';
import { pantryService } from '../api/saveMenuService';
import { getRecipeDetails } from '../api/recipeDetailsService';
import { useToast } from '../../../shared/context/ToastContext';
import { AxiosError } from 'axios';
import type { RecipeDetailData, IngredientAnalysisItem } from '../types/recipeDetails';
import DailyDishLoader from '../../../components/feedback/DailyDishLoader';
import SuitabilityModal from '../../../components/modal/pages/SuitabilityModal';


export default function RecipeDetails() {
  const { showToast } = useToast();
  const [servings, setServings] = useState(4);
  const location = useLocation();
  const navigate = useNavigate();
  const { menu_name, cooking_time, description, details, image_url, from_saved, is_saved: stateIsSaved, is_in_meal_plan: stateIsInMealPlan } = location.state || {};
  const [recipeData, setRecipeData] = useState<RecipeDetailData | null>(details || null);
  const [loading, setLoading] = useState(!details);
  const [saving, setSaving] = useState(false);
  const [savingFavorite, setSavingFavorite] = useState(false);
  const [updatingServings, setUpdatingServings] = useState(false);
  const [isSaved, setIsSaved] = useState(Boolean(stateIsInMealPlan));
  const [isFavoriteSaved, setIsFavoriteSaved] = useState(Boolean(from_saved || stateIsSaved));
  const dataFetchedRef = useRef(!!details);

  // Suitability Modal State
  const [isSuitabilityModalOpen, setIsSuitabilityModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'adult' | 'child' | 'senior' | null>(null);

  const resolveImageUrl = (url?: string) => {
    if (!url) return defaultRecipeImage;
    if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('/assets/')) return url;
    return `${BASE_URL.replace(/\/$/, '')}/${url.replace(/^\/+/, '')}`;
  };

  useEffect(() => {
    const fetchRecipeDetails = async () => {
      if (!menu_name || dataFetchedRef.current) return;
      dataFetchedRef.current = true;

      try {
        setLoading(true);
        const response = await getRecipeDetails({
          menu_name,
          cooking_time: cooking_time || "10 minutes",
          image_url: image_url || defaultRecipeImage,
          from_saved: Boolean(from_saved)
        });

        if (response && response.status === 'success') {
          setRecipeData({
            ...response.details,
            image_url: resolveImageUrl((image_url && image_url !== defaultRecipeImage ? image_url : undefined) || response.details.image_url),
          });
          setServings(response.details.servings);
          if ((response as any).is_saved !== undefined) {
            setIsFavoriteSaved(Boolean((response as any).is_saved));
          }
          if ((response as any).is_in_meal_plan !== undefined) {
            setIsSaved(Boolean((response as any).is_in_meal_plan));
          }
        }
      } catch (error: any) {
        console.error("Failed to fetch recipe details", error);
        showToast("error", "Error", error?.message || "Failed to load recipe details.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecipeDetails();
  }, [menu_name, cooking_time, details]);

  const handleSaveToFavorites = async () => {
    if (!recipeData && !menu_name) return;
    if (savingFavorite || isFavoriteSaved) return;

    const resolvedName = menu_name || recipeData?.menu_name;
    if (!resolvedName) return;

    const resolvedTime =
      cooking_time ||
      recipeData?.time_breakdown?.cook_time ||
      recipeData?.time_breakdown?.prep_time ||
      '30 mins';
    const resolvedDesc =
      description ||
      `Prepared with ${recipeData?.servings || servings} servings`;
    const toRelativeImagePath = (url?: string) => {
      if (!url || url === defaultRecipeImage) return '';
      if (url.startsWith('/assets/') || url.startsWith('/src/assets/')) return '';
      const idx = url.indexOf('/uploads/');
      if (idx !== -1) return url.slice(idx + 1);
      return url;
    };

    const resolvedImg = toRelativeImagePath(
      (image_url && image_url !== defaultRecipeImage ? image_url : undefined) ||
      recipeData?.image_url
    );

    try {
      setSavingFavorite(true);
      const response = await pantryService.saveMenu({
        menu_name: resolvedName,
        cooking_time: resolvedTime,
        description: resolvedDesc,
        image_url: resolvedImg,
      });

      if (response && response.status === 'success') {
        showToast("success", "Success", "Recipe saved successfully!");
        setIsFavoriteSaved(true);
      } else {
        showToast("error", "Error", "Failed to save recipe.");
      }
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 409) {
        showToast("info", "Info", "This recipe is already in your saved list.");
        setIsFavoriteSaved(true);
      } else {
        console.error("Failed to save recipe", error);
        const errorMessage = (error as any).response?.data?.message || (error as any).message || "An error occurred while saving the recipe.";
        showToast("error", "Error", errorMessage);
      }
    } finally {
      setSavingFavorite(false);
    }
  };

  const handleSaveRecipe = async () => {
    if (!recipeData || !menu_name) return;

    try {
      setSaving(true);

      const rawImg = recipeData.image_url || image_url || '';
      const cleanImg = rawImg.includes('/uploads/')
        ? rawImg.slice(rawImg.indexOf('/uploads/') + 1)
        : (rawImg === defaultRecipeImage || rawImg.startsWith('/assets/') || rawImg.startsWith('/src/assets/') ? '' : rawImg);

      const payload = {
        details: {
          ...recipeData,
          image_url: cleanImg,
          ingredients_analysis: recipeData.ingredients_analysis,
        }
      };

      const response = await pantryService.saveMeal(payload);

      if (response && response.status === 'success') {
        showToast("success", "Success", "Added to Meal Planner successfully!");
        setIsSaved(true);
      } else {
        showToast("error", "Error", "Failed to add to Meal Planner.");
      }
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 409) {
        showToast("info", "Info", "Recipe is already in Meal Planner.");
        setIsSaved(true);
      } else {
        console.error("Failed to save meal", error);
        const errorMessage = (error as any).response?.data?.message || (error as any).message || "An error occurred while adding to Meal Planner.";
        showToast("error", "Error", errorMessage);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateServings = async (newServings: number) => {
    if (newServings < 1 || !recipeData || !menu_name) return;

    try {
      setUpdatingServings(true);
      const response = await pantryService.updateServings({
        new_servings: newServings,
        recipe_details: {
          menu_name: recipeData.menu_name,
          servings: recipeData.servings,
          time_breakdown: recipeData.time_breakdown,
          ingredients_analysis: recipeData.ingredients_analysis,
          ingredients_used: recipeData.ingredients_used,
          nutrition: recipeData.nutrition
        }
      });

      if (response && response.status === 'success') {
        const { details } = response;
        setServings(details.servings);
        setRecipeData(prev => prev ? ({
          ...prev,
          servings: details.servings,
          nutrition: details.nutrition,
          ingredients_analysis: details.ingredients_analysis,
          ingredients_used: details.ingredients_used,
          time_breakdown: details.time_breakdown
        }) : null);
        showToast("success", "Success", response.message || "Recipe servings updated successfully.");
      }
    } catch (error) {
      console.error("Failed to update servings", error);
      showToast("error", "Error", "Failed to update servings.");
    } finally {
      setUpdatingServings(false);
    }
  };

  const getSuitabilityColor = (item: string) => {
    const match = item.match(/(\d+)%/);
    if (match) {
      const value = parseInt(match[1]);
      if (value <= 35) return "bg-red-400";
      if (value <= 65) return "bg-orange-400";
      if (value <= 100) return "bg-brand-accent";
      return "bg-[#F48C06]";
    }
    return "bg-brand-accent";
  };

  // Combine ingredients for display
  let allIngredients: (IngredientAnalysisItem & { available: boolean })[] = [];
  if (recipeData?.ingredients_analysis) {
    allIngredients = [
      ...(recipeData.ingredients_analysis?.current || []).map(i => ({ ...i, available: true })),
      ...(recipeData.ingredients_analysis?.missing || []).map(i => ({ ...i, available: false }))
    ];
  } else if (recipeData?.ingredients_used) {
    allIngredients = recipeData.ingredients_used.map(i => ({ ...i, available: true }));
  }

  // Separate steps for display
  const cookingSteps = recipeData?.steps?.cooking || [];
  const prepSteps = recipeData?.steps?.preparation || [];

  return (
    <div className="w-full text-brand-dark min-h-full flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20, rotate: -5, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
        className="mb-6 relative z-10 shrink-0"
      >
        <button
          onClick={() => navigate(-1)}
          className="mb-4 flex items-center gap-2 text-brand-accent font-bold hover:text-brand-dark transition-colors cursor-pointer"
        >
          <ArrowLeft size={20} />
          Back to Menu
        </button>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-2xl font-bold">Recipe | {menu_name || recipeData?.menu_name}</h1>
            <p className="text-brand-accent font-medium text-sm">Delicious & Healthy Choice</p>
          </div>
          {recipeData && (
            <button
              type="button"
              onClick={handleSaveToFavorites}
              disabled={savingFavorite || isFavoriteSaved}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:cursor-default ${
                isFavoriteSaved
                  ? 'bg-[#FFF0E5] text-[#E85D04] border border-[#E85D04]/40'
                  : 'bg-[#E85D04] hover:bg-[#C2410C] text-white'
              }`}
            >
              {savingFavorite ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Heart size={16} fill={isFavoriteSaved ? 'currentColor' : 'none'} />
              )}
              <span>{isFavoriteSaved ? 'Saved' : 'Save Recipe'}</span>
            </button>
          )}
        </div>
      </motion.div>

      {/* Main Content Area */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center min-h-[50vh]">
          <DailyDishLoader />
        </div>
      ) : !recipeData ? (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
          <p className="text-xl text-[#9C6644] font-bold mb-4">Recipe details not found.</p>
          <button
            onClick={() => navigate("/ai-menu")}
            className="bg-brand-accent text-white px-6 py-2 rounded-xl font-bold"
          >
            Go Back
          </button>
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-8"
        >
          {/* Left Column */}
          <div className="flex flex-col gap-8">
            {/* Hero Image */}
            <motion.div
              layoutId={`image-container-${menu_name}`}
              className="relative h-60 md:h-90 rounded-3xl overflow-hidden group shadow-lg z-20"
              transition={{ duration: 0.5, ease: "easeInOut" }}
            >
              <div className="absolute inset-0 bg-slate-800 ">
                <motion.img
                  layoutId={`image-${menu_name}`}
                  src={resolveImageUrl((image_url && image_url !== defaultRecipeImage ? image_url : undefined) || recipeData.image_url)}
                  alt={recipeData.menu_name}
                  className="w-full h-full object-cover opacity-60"
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  onError={(e: any) => {
                    e.currentTarget.src = defaultRecipeImage;
                  }}
                />
              </div>

              <div className="absolute bottom-0 left-0 p-4 sm:p-6 md:p-8 w-full bg-linear-to-t from-black/80 to-transparent text-white">
                <motion.h2
                  layoutId={`title-${menu_name}`}
                  className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 text-brand-beige"
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                >
                  {recipeData.menu_name}
                </motion.h2>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  className="flex gap-4 text-sm font-medium"
                >
                  <span className="flex items-center gap-1">{recipeData.time_breakdown?.prep_time} prep</span>
                  <span className="flex items-center gap-1">{recipeData.time_breakdown?.cook_time} cook</span>
                </motion.div>
              </div>
            </motion.div>

            {/* Ingredients */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.35 }}
              className="h-fit"
            >
              <div className="bg-[#FFF9F4]/95 border border-[#23191514] rounded-3xl p-4 sm:p-6 md:p-8 h-fit shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8 pb-4 border-b border-[#23191514]">
                  <h3 className="text-xl font-bold">Ingredients <span className="text-sm font-medium text-brand-accent ml-2">(Suggested for {servings} {servings > 1 ? 'People' : 'Person'})</span></h3>
                  <div className="flex items-center bg-brand-light rounded-lg p-1">
                    <span className="text-xs font-bold px-2">Servings:</span>
                    <button
                      onClick={() => handleUpdateServings(servings - 1)}
                      disabled={updatingServings || servings <= 1}
                      className={`w-6 h-6 flex items-center justify-center bg-brand-beige rounded text-sm hover:bg-white ${updatingServings || servings <= 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >-</button>
                    <span className="w-8 text-center font-bold flex justify-center items-center">
                      {updatingServings ? <Loader2 size={12} className="animate-spin" /> : servings}
                    </span>
                    <button
                      onClick={() => handleUpdateServings(servings + 1)}
                      disabled={updatingServings}
                      className={`w-6 h-6 flex items-center justify-center bg-[#9C6644] text-white rounded text-sm hover:bg-[#687a54] ${updatingServings ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >+</button>
                  </div>
                </div>

                <div className="space-y-2 mb-8">
                  <div className="flex items-center justify-between pb-2 border-b border-[#23191514]">
                    <span className="text-sm font-bold text-brand-dark pl-2">Actual ingredients</span>
                    <span className="text-sm font-bold text-[#E85D04]">Recommended</span>
                  </div>
                  {allIngredients.map((ing, idx) => (
                    <div key={idx} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className={`min-w-6 h-6 rounded-full flex items-center justify-center text-white ${ing.available ? 'bg-[#F48C06]' : 'bg-orange-400'}`}>
                          <Check size={14} strokeWidth={4} />
                        </div>
                        <span className="font-bold text-sm lg:text-base">
                          {ing.name} <span className="text-[#9C6644] font-normal">({ing.qty})</span>
                        </span>
                      </div>
                      {ing.model_qty && (
                        <span className="text-sm font-medium opacity-70 whitespace-nowrap bg-[#FFF4EC] px-2 py-1 rounded text-[#E85D04] flex items-center text-center">
                          {ing.model_qty}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handleSaveRecipe}
                disabled={saving || isSaved}
                className={`w-full py-2 rounded-xl font-bold text-lg shadow-md transition-colors mt-6 flex items-center justify-center gap-2 cursor-pointer  ${isSaved
                  ? 'bg-[#FFF4EC] text-[#2E7D32] border border-[#2E7D32]'
                  : 'bg-brand-accent hover:bg-[#9C6644] text-brand-beige'
                  }`}
              >
                {saving ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : isSaved ? (
                  <>
                    <Check size={20} strokeWidth={2.5} />
                    Added
                  </>
                ) : (
                  <>
                    Add to Meal Planner
                  </>
                )}
              </button>
            </motion.div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-8">
            {/* Nutrition Dashboard */}
            {/* Right Column Content - Wrapper for sequential transition */}
            <div className="flex flex-col gap-8">
              {/* Nutrition Dashboard */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.35 }}
                className="bg-[#FFF9F4]/95 border border-[#23191514] rounded-3xl p-8 flex flex-col justify-between shadow-sm"
              >
                <h3 className="text-xl font-bold mb-4">Nutrition Dashboard</h3>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-[#FFF0E536] rounded-2xl p-6 text-center">
                    <div className="text-xs font-bold text-brand-accent mb-1">CALORIES</div>
                    <div className="text-3xl font-extrabold text-brand-accent">{recipeData.nutrition?.total_calories?.replace(' kcal', '')}</div>
                    <div className="text-xs text-brand-accent">Per Serving</div>
                  </div>
                  <div className="bg-[#FFF0E536] rounded-2xl p-6 text-center">
                    <div className="text-xs font-bold text-brand-accent mb-1">FIBER</div>
                    <div className="text-3xl font-extrabold text-brand-accent">{recipeData.nutrition?.fiber}</div>
                    <div className="text-xs text-brand-accent">{/* Daily Value not in API */}</div>
                  </div>
                </div>

                <div className="space-y-4 text-sm font-bold">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>Protein</span>
                      <span>{recipeData.nutrition?.protein}</span>
                    </div>
                    <div className="h-3 bg-[#FFF0E536] rounded-full overflow-hidden">
                      <div className="h-full bg-brand-accent w-[30%]"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>Carbohydrates</span>
                      <span>{recipeData.nutrition?.carbohydrates}</span>
                    </div>
                    <div className="h-3 bg-[#FFF0E536] rounded-full overflow-hidden">
                      <div className="h-full bg-brand-accent w-[65%]"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>Fats</span>
                      <span>{recipeData.nutrition?.fat}</span>
                    </div>
                    <div className="h-3 bg-[#FFF0E536] rounded-full overflow-hidden">
                      <div className="h-full bg-brand-accent w-[20%]"></div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Suitability */}
              {recipeData.suitability && recipeData.suitability.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.35 }}
                  className="bg-[#FFF9F4]/95 border border-[#23191514] rounded-3xl p-6 shadow-sm"
                >
                  <h3 className="text-lg font-bold mb-3">Suitability</h3>
                  <div className="flex flex-wrap gap-2">
                    {recipeData.suitability.map((item, idx) => {
                      const categoryMatch = item.toLowerCase().match(/(adult|child|senior)/);
                      const category = categoryMatch ? categoryMatch[0] as 'adult' | 'child' | 'senior' : null;

                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            if (category && recipeData.suitability_reasons) {
                              setSelectedCategory(category);
                              setIsSuitabilityModalOpen(true);
                            }
                          }}
                          className={`${getSuitabilityColor(item)} text-brand-beige px-3 py-1 rounded-full text-sm font-bold shadow-sm transition-all active:scale-95 ${category && recipeData.suitability_reasons ? 'cursor-pointer hover:brightness-110' : 'cursor-default'}`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* Preparation Steps */}
              {prepSteps.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.35 }}
                  className="bg-[#FFF9F4]/95 border border-[#23191514] rounded-3xl p-8 h-fit shadow-sm"
                >
                  <h3 className="text-xl font-bold pb-4">Preparation Steps</h3>
                  <div className="space-y-4">
                    {prepSteps.map((step, idx) => (
                      <div key={idx} className="flex gap-4">
                        <div className="shrink-0 w-8 h-8 rounded-full bg-brand-accent text-brand-beige flex items-center justify-center font-bold text-sm">
                          {idx + 1}
                        </div>
                        <div>
                          <p className="text-sm leading-relaxed">{step}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Cooking Steps */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.35 }}
                className="bg-[#FFF9F4]/95 border border-[#23191514] rounded-3xl p-8 h-fit shadow-sm"
              >
                <h3 className="text-xl font-bold pb-4">Cooking Steps</h3>
                <div className="space-y-4">
                  {cookingSteps.map((step, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="shrink-0 w-8 h-8 rounded-full bg-[#C2410C] text-brand-beige flex items-center justify-center font-bold text-sm">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="text-sm leading-relaxed">{step}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

          </div>
        </motion.div>
      )}

      {/* Suitability Modal */}
      <SuitabilityModal
        isOpen={isSuitabilityModalOpen}
        onClose={() => setIsSuitabilityModalOpen(false)}
        category={selectedCategory}
        reasons={selectedCategory && recipeData?.suitability_reasons ? recipeData.suitability_reasons[selectedCategory] : []}
      />
    </div>
  );
}
