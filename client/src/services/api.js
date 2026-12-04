
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function apiRequest(endpoint, options = {}, token = null) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const raw = await response.text();
  let result = {};

  try {
    result = raw ? JSON.parse(raw) : {};
  } catch {
    result = { message: raw };
  }

  if (!response.ok) {
    throw new Error(result.message || "Request failed.");
  }

  return result;
}

const post = (endpoint, data, token) =>
  apiRequest(
    endpoint,
    {
      method: "POST",
      body: JSON.stringify(data || {}),
    },
    token
  );

// Authentication
export const loginUser = (data) => post("/auth/login", data);

export const registerUser = (data) => post("/auth/register", data);

// Institutions
export const getInstitutions = () => apiRequest("/institutions");

// Applicant APIs

export const submitVerification = (
  data,
  files,
  documentTypes,
  token
) => {
  const formData = new FormData();

  // Send application details as JSON.
  formData.append("requestData", JSON.stringify(data));

  // Attach uploaded documents.
  Array.from(files || []).forEach((file) => {
    formData.append("documents", file);
  });

  // Send one document type for each uploaded file.
  formData.append(
    "documentTypes",
    JSON.stringify(documentTypes || [])
  );

  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return fetch(`${API_BASE_URL}/verifications`, {
    method: "POST",
    headers,
    body: formData,
  }).then(async (response) => {
    const raw = await response.text();
    let result = {};

    try {
      result = raw ? JSON.parse(raw) : {};
    } catch {
      result = { message: raw };
    }

    if (!response.ok) {
      throw new Error(
        result.message || "Verification submission failed."
      );
    }

    return result;
  });
};

export const getMyVerifications = (token) =>
  apiRequest("/verifications/me", {}, token);

export const getVerificationDetails = (id, token) =>
  apiRequest(`/verifications/${id}`, {}, token);

export const getVerificationHistory = (id, token) =>
  apiRequest(`/verifications/${id}/history`, {}, token);

export const updateVerification = (id, data, token) =>
  apiRequest(
    `/verifications/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
    token
  );

// Upload verification documents
export const uploadVerificationDocuments = (
  id,
  files,
  documentType,
  token
) => {
  const formData = new FormData();

  Array.from(files).forEach((file) => {
    formData.append("documents", file);
  });

  formData.append("documentType", documentType || "OTHER");

  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Do not set Content-Type manually.
  // The browser automatically adds the multipart boundary.
  return fetch(
    `${API_BASE_URL}/verifications/${encodeURIComponent(id)}/documents`,
    {
      method: "POST",
      headers,
      body: formData,
    }
  ).then(async (response) => {
    const raw = await response.text();
    let result = {};

    try {
      result = raw ? JSON.parse(raw) : {};
    } catch {
      result = { message: raw };
    }

    if (!response.ok) {
      throw new Error(result.message || "Document upload failed.");
    }

    return result;
  });
};


// View a verification document securely.
export const getVerificationDocument = async (
  verificationId,
  documentId,
  token
) => {
  const response = await fetch(
    `${API_BASE_URL}/verifications/${encodeURIComponent(
      verificationId
    )}/documents/${encodeURIComponent(documentId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    let message = "Unable to preview document.";

    try {
      const result = await response.json();
      message = result.message || message;
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  return response.blob();
};

// Download a verification document securely
export const downloadVerificationDocument = async (
  verificationId,
  documentId,
  token
) => {
  const response = await fetch(
    `${API_BASE_URL}/verifications/${encodeURIComponent(
      verificationId
    )}/documents/${encodeURIComponent(documentId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    let message = "Unable to download document.";

    try {
      const result = await response.json();
      message = result.message || message;
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  return response.blob();
};

// Admin / Reviewer APIs
export const getAdminVerifications = (filters, token) => {
  const params = new URLSearchParams();

  Object.entries(filters || {}).forEach(([key, value]) => {
    if (value !== "" && value != null) {
      params.set(key, value);
    }
  });

  return apiRequest(
    `/admin/verifications?${params.toString()}`,
    {},
    token
  );
};

export const getAdminVerificationDetails = (id, token) =>
  apiRequest(`/admin/verifications/${id}`, {}, token);

export const startVerificationReview = (id, token) =>
  post(`/admin/verifications/${id}/start-review`, {}, token);

export const approveVerification = (id, token) =>
  post(`/admin/verifications/${id}/approve`, {}, token);

export const rejectVerification = (id, reason, token) =>
  post(`/admin/verifications/${id}/reject`, { reason }, token);

export const requestMoreInformation = (id, reason, token) =>
  post(`/admin/verifications/${id}/request-info`, { reason }, token);
