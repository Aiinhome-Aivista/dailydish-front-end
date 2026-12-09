import axiosApi from '../../../lib/axiosApi';
import { API_ENDPOINTS } from '../../../config/endpoints';
import { chatRecipeConfiguration } from './recipeConfigurationService';
import type { ChatRequest } from '../types/recipeConfigurationChat';
import type { GeneratedRecipe } from '../types/aiCuratedMenu';

export const fetchAiRecipes = async (chatContext: ChatRequest): Promise<GeneratedRecipe[]> => {
    try {
        const response = await chatRecipeConfiguration(chatContext);
        if (response && response.status === 'success') {
            const respData = response.data as any;
            // Handle different possible response structures
            const generatedRecipes: GeneratedRecipe[] = respData?.recipes || respData?.data?.recipes || [];
            return generatedRecipes;
        }
        throw new Error(response?.message || "Failed to generate recipes.");
    } catch (error) {
        console.error("Fetch recipes error", error);
        throw error;
    }
};

export const getLatestGeneratedRecipes = async (): Promise<{ recipes: GeneratedRecipe[]; context: string }> => {
    const response = await axiosApi<{ status: string; data?: { recipes?: GeneratedRecipe[]; context?: string } }>(
        API_ENDPOINTS.GET_LATEST_GENERATED_RECIPES,
        { method: 'GET' }
    );
    if (response && response.status === 'success') {
        return {
            recipes: response.data?.recipes || [],
            context: response.data?.context || '',
        };
    }
    return { recipes: [], context: '' };
};

export const generateDishImage = async (menuName: string, generatedId?: number): Promise<string> => {
    try {
        const response = await axiosApi<{ status: string; image_url?: string }>(
            API_ENDPOINTS.GENERATE_DISH_IMAGE,
            {
                method: 'POST',
                data: { menu_name: menuName, generated_id: generatedId },
            }
        );
        if (response && response.status === 'success' && response.image_url) {
            return response.image_url;
        }
        return '';
    } catch (error) {
        console.error(`Sequential image generation failed for ${menuName}`, error);
        return '';
    }
};

export const deleteGeneratedRecipe = async (generatedId: number, menuName?: string): Promise<boolean> => {
    const response = await axiosApi<{ status: string }>(
        API_ENDPOINTS.DELETE_GENERATED_RECIPE,
        {
            method: 'POST',
            data: { generated_id: generatedId, menu_name: menuName },
        }
    );
    return response?.status === 'success';
};
