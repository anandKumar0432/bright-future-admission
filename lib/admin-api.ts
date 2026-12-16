const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "https://bca-backend-pc6t.onrender.com/";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
};

export type AdmissionEnquiry = {
  _id: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  aadhaarNumber: string;
  courseInterestedIn: string;
  city: string;
  createdAt: string;
};

export type EnquiryListResponse = {
  success: true;
  count: number;
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    returnedItems: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  data: AdmissionEnquiry[];
};

type ApiError = {
  message?: string;
};

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      cache: "no-store",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Cannot connect to the server. Please try again.");
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "message" in payload &&
      typeof (payload as ApiError).message === "string"
        ? (payload as ApiError).message
        : "The request could not be completed.";
    throw new Error(message);
  }

  return payload as T;
}

export async function loginAdmin(
  email: string,
  password: string,
): Promise<{ success: true; admin: AdminUser }> {
  return request("/api/admin/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function logoutAdmin(): Promise<void> {
  await request("/api/admin/auth/logout", { method: "POST" });
}

export async function getAdminProfile(): Promise<{
  success: true;
  admin: AdminUser;
}> {
  return request("/api/admin/auth/me");
}

export async function getEnquiries(
  page: number,
  limit: number,
  search: string,
): Promise<EnquiryListResponse> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search.trim()) query.set("search", search.trim());
  return request(`/api/enquiries?${query.toString()}`);
}

export async function getEnquiry(
  id: string,
): Promise<{ success: true; data: AdmissionEnquiry }> {
  return request(`/api/enquiries/${encodeURIComponent(id)}`);
}

export async function deleteEnquiry(id: string): Promise<void> {
  await request(`/api/enquiries/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function createEnquiry(input: {
  fullName: string;
  mobileNumber: string;
  email: string;
  aadhaarNumber: string;
  courseInterestedIn: string;
  city: string;
}): Promise<{ success: true; data: { id: string; fullName: string } }> {
  return request("/api/enquiries", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
