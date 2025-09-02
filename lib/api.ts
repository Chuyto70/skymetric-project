"use server";
import axios from 'axios';
import { cookies } from 'next/headers';
import { logout } from './auth.actions';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

const apiClient = axios.create({
  baseURL: apiUrl,
});


apiClient.interceptors.request.use(
  async (config) => {
    const cookieName = process.env.NEXT_COOKIE_NAME || 'skymetrics-auth-token';
    const cookiesRes = await cookies();

    const userData = cookiesRes.get(cookieName)?.value || '{}';
    const token = JSON.parse(userData)?.access_token;
    if(token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Validamos si el error es 401 para refresacar token o deslogear
    if (error.response?.status === 401) {
      
      //logout();
    }
    console.log("**** ERROR FROM API ****", error.response?.data || error.response);
    
    return Promise.reject(error.response.data || error.response || error.message || error);
  },
);


export default apiClient;