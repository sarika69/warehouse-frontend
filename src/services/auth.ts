import api from "../api";

export interface User {
  id: number;
  username: string;
  email: string;
  role: "admin" | "auditor" | "technician" | null;
}

export const getCSRFToken = async () => {
  const response = await api.get("/api/auth/csrf/");
  return response.data;
};

export const loginUser = async (
  username: string,
  password: string
) => {
  await getCSRFToken();

  const response = await api.post("/api/auth/login/", {
    username,
    password,
  });

  return response.data;
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get("/api/auth/me/");
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post("/api/auth/logout/");
  return response.data;
};