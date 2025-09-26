apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? '';
      if (!requestUrl.includes('/api/login')) {
        setAuthHeader(null);
        window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT));
      }
    }

    return Promise.reject(error);
  },
);
