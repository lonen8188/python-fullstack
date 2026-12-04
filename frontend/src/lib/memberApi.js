
const BASE_URL = "/api/members";

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

async function request(path = "", options = {}) {
  const headers = {
    Accept: "application/json",
    ...options.headers,
  };

  if (options.body) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (response.status === 204) {
    return null;
  }

  const contentType =
    response.headers.get("content-type") || "";

  const data = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    throw new ApiError(
      data?.message || "서버 요청에 실패했습니다.",
      response.status,
      data?.error || "request_error"
    );
  }

  if (data === null) {
    throw new ApiError(
      "올바른 JSON 응답이 아닙니다.",
      response.status,
      "invalid_response"
    );
  }

  return data;
}

export const memberApi = {
  getAll() {
    return request();
  },

  getById(id) {
    return request(`/${id}`);
  },

  create(data) {
    return request("", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(id, data) {
    return request(`/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  remove(id) {
    return request(`/${id}`, {
      method: "DELETE",
    });
  },
};
