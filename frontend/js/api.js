/**
 * API client for Personal Notes Manager
 * Communicates with the Express REST API via fetch().
 */
const NotesAPI = (() => {
  const BASE_URL =
    window.location.protocol === "file:"
      ? "http://localhost:5000/api/notes"
      : "/api/notes";

  async function request(endpoint = "", options = {}) {
    const config = {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    };

    const response = await fetch(`${BASE_URL}${endpoint}`, config);

    let payload = null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      payload = await response.json();
    }

    if (!response.ok) {
      const message =
        payload?.message ||
        payload?.error ||
        `Request failed with status ${response.status}`;
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }

    return payload;
  }

  return {
    getAll(query = "") {
      const qs = query ? `?q=${encodeURIComponent(query)}` : "";
      return request(qs, { method: "GET" });
    },

    getById(id) {
      return request(`/${encodeURIComponent(id)}`, { method: "GET" });
    },

    create(data) {
      return request("", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },

    update(id, data) {
      return request(`/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },

    remove(id) {
      return request(`/${encodeURIComponent(id)}`, { method: "DELETE" });
    },
  };
})();
