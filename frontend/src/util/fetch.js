/**
 * Small wrapper around window.fetch for GET / POST / PUT requests to the
 * back end. It
 *  - adds the JSON headers,
 *  - adds "Authorization: Bearer <token>" for protected endpoints,
 *  - parses the JSON response,
 *  - throws an Error (with .status and the server's message) when the
 *    response is not OK, and
 *  - fires an "auth-expired" event when the server answers 401 to an
 *    authenticated request, so the app can log the user out.
 */

export const TOKEN_KEY = "access-token";
export const USER_KEY = "user-details";

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);

export const getLoggedInUser = () => {
  try {
    return JSON.parse(sessionStorage.getItem(USER_KEY));
  } catch (e) {
    return null;
  }
};

export const saveSession = (loginResponse) => {
  const { accessToken, ...user } = loginResponse;
  sessionStorage.setItem(TOKEN_KEY, accessToken);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearSession = () => {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
};

const request = async (method, url, body, authRequired) => {
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json;charset=UTF-8",
  };
  const token = getToken();
  if (authRequired && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = { message: text };
    }
  }

  if (!response.ok) {
    if (response.status === 401 && authRequired) {
      window.dispatchEvent(new Event("auth-expired"));
    }
    const error = new Error(
      (data && data.message) || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
};

export const getRequest = (url, authRequired = false) =>
  request("GET", url, undefined, authRequired);

export const postRequest = (url, body, authRequired = false) =>
  request("POST", url, body, authRequired);

export const putRequest = (url, body, authRequired = false) =>
  request("PUT", url, body, authRequired);
