const TOKEN_KEY = "career_ai_token";
const USER_KEY = "career_ai_user";

const getStorages = () => {
  if (typeof window === "undefined") {
    return {
      active: null,
      legacy: null
    };
  }

  return {
    active: window.sessionStorage,
    legacy: window.localStorage
  };
};

export const readSession = () => {
  const { active, legacy } = getStorages();

  try {
    // Clear older persisted auth so a fresh browser session starts at login.
    legacy?.removeItem(TOKEN_KEY);
    legacy?.removeItem(USER_KEY);

    const token = active?.getItem(TOKEN_KEY) || "";
    const user = active?.getItem(USER_KEY);
    let parsedUser = null;

    if (user) {
      try {
        parsedUser = JSON.parse(user);
      } catch {
        active?.removeItem(USER_KEY);
      }
    }

    return {
      token,
      user: parsedUser
    };
  } catch {
    return {
      token: "",
      user: null
    };
  }
};

export const saveSession = ({ token, user }) => {
  const { active, legacy } = getStorages();

  try {
    if (!active || !token || !user) {
      active?.removeItem(TOKEN_KEY);
      active?.removeItem(USER_KEY);
      legacy?.removeItem(TOKEN_KEY);
      legacy?.removeItem(USER_KEY);
      return;
    }

    active.setItem(TOKEN_KEY, token);
    active.setItem(USER_KEY, JSON.stringify(user));
    legacy?.removeItem(TOKEN_KEY);
    legacy?.removeItem(USER_KEY);
  } catch {
    active?.removeItem(TOKEN_KEY);
    active?.removeItem(USER_KEY);
  }
};

export const clearSession = () => {
  const { active, legacy } = getStorages();

  try {
    active?.removeItem(TOKEN_KEY);
    active?.removeItem(USER_KEY);
    legacy?.removeItem(TOKEN_KEY);
    legacy?.removeItem(USER_KEY);
  } catch {
    // Ignore storage cleanup errors so logout still completes in memory.
  }
};
