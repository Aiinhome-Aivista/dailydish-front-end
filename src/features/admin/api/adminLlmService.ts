import axiosApi from '../../../lib/axiosApi';
import { API_ENDPOINTS } from '../../../config/endpoints';

export interface LLMConfigItem {
    id: number;
    name: string;
    providerType: string;
    modelName: string;
    baseUrl?: string;
    apiKey?: string;
    apiKeyMasked?: string;
    hasApiKey?: boolean;
    timeoutSeconds?: number;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface LLMScenarioItem {
    id: number | null;
    scenario: string;
    label: string;
    description: string;
    providerId: number | null;
    providerName: string;
    providerType: string;
    modelName: string;
    temperature: number;
    maxTokens: number;
}

export interface LLMConfigPayload {
    name?: string;
    providerType: string;
    modelName: string;
    baseUrl?: string;
    apiKey?: string;
    timeoutSeconds?: number;
    isActive?: boolean;
}

export const adminLlmService = {
    getConfigs: async (): Promise<{ status: string; configs: LLMConfigItem[] }> => {
        const res = await axiosApi<{ status: string; configs: LLMConfigItem[] }>(API_ENDPOINTS.ADMIN_LLM_CONFIG, {
            method: 'GET',
        });
        return res || { status: 'error', configs: [] };
    },

    createConfig: async (data: LLMConfigPayload) => {
        return await axiosApi<{ status: string; message: string; config: LLMConfigItem }>(
            API_ENDPOINTS.ADMIN_LLM_CONFIG,
            {
                method: 'POST',
                data,
            }
        );
    },

    updateConfig: async (id: number, data: Partial<LLMConfigPayload>) => {
        return await axiosApi<{ status: string; message: string; config: LLMConfigItem }>(
            `${API_ENDPOINTS.ADMIN_LLM_CONFIG}/${id}`,
            {
                method: 'PUT',
                data,
            }
        );
    },

    deleteConfig: async (id: number) => {
        return await axiosApi<{ status: string; message: string }>(
            `${API_ENDPOINTS.ADMIN_LLM_CONFIG}/${id}`,
            {
                method: 'DELETE',
            }
        );
    },

    activateConfig: async (id: number) => {
        return await axiosApi<{ status: string; message: string; config: LLMConfigItem }>(
            `${API_ENDPOINTS.ADMIN_LLM_CONFIG}/${id}/activate`,
            {
                method: 'POST',
            }
        );
    },

    testConnection: async (id: number) => {
        return await axiosApi<{
            status: string;
            success: boolean;
            latencyMs?: number;
            message: string;
            response?: string;
        }>(`${API_ENDPOINTS.ADMIN_LLM_CONFIG}/${id}/test`, {
            method: 'POST',
        });
    },

    getScenarios: async (): Promise<{
        status: string;
        scenarios: LLMScenarioItem[];
        providers: LLMConfigItem[];
    }> => {
        const res = await axiosApi<{
            status: string;
            scenarios: LLMScenarioItem[];
            providers: LLMConfigItem[];
        }>(API_ENDPOINTS.ADMIN_LLM_SCENARIOS, {
            method: 'GET',
        });
        return res || { status: 'error', scenarios: [], providers: [] };
    },

    updateScenarios: async (
        assignments: Array<{
            scenario: string;
            providerId: number;
            temperature?: number;
            maxTokens?: number;
        }>
    ) => {
        return await axiosApi<{ status: string; message: string; updatedCount: number }>(
            API_ENDPOINTS.ADMIN_LLM_SCENARIOS,
            {
                method: 'PUT',
                data: { assignments },
            }
        );
    },
};
