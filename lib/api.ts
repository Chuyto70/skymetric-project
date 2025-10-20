"use server";
import axios from 'axios';
import { cookies } from 'next/headers';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

const cookieName = process.env.NEXT_COOKIE_NAME || 'skymetrics-auth-token';

const apiClient = axios.create({
  baseURL: apiUrl,
});


apiClient.interceptors.request.use(
  async (config) => {
    const cookiesRes = await cookies();

    const userData = cookiesRes.get(cookieName)?.value || '{}';
    const token = JSON.parse(userData)?.access_token;
    if(token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log("Authorization header set:", !!config.headers.Authorization);
    console.log("API URL being used:", config.baseURL);
    console.log("Full request URL:", `${config.baseURL}${config.url}`);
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
  async (error) => {
    if (error.response?.status === 401) {
      const cookieStore = await cookies();
      //cookieStore.delete(cookieName);
    }
    const { url, baseURL } = error.config ?? {};
    const { status, statusText, data } = error.response ?? {};
    console.log(
      `[API CLIENT ERROR] Request to ${baseURL}${url} failed with status ${status} ${statusText}. Response:`,
      data,
    );
    return Promise.reject(error.response?.data || error.response || error.message || error); // NOSONAR
  },
);


export default apiClient;