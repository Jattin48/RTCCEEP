
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

const AuthContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL;

const TOKEN_KEY = "shnoor_token";
const SESSION_KEY = "shnoor_session";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // ==========================================
  // CLEAR AUTHENTICATION SESSION
  // ==========================================

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }

  // ==========================================
  // VERIFY EXISTING USER SESSION
  // ==========================================

  useEffect(() => {
    async function verifySession() {
      const token = localStorage.getItem(TOKEN_KEY);

      if (!token) {
        clearSession();
        setIsAuthLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          clearSession();
          return;
        }

        const session = {
          id: data.user.id,
          name: data.user.full_name,
          email: data.user.email,
          system_role: data.user.system_role
        };

        localStorage.setItem(
          SESSION_KEY,
          JSON.stringify(session)
        );

        setUser(session);

      } catch (error) {
        console.error("Session verification error:", error);
        clearSession();

      } finally {
        setIsAuthLoading(false);
      }
    }

    verifySession();
  }, []);

  // ==========================================
  // SIGNUP USER
  // ==========================================

  async function signup(name, email, password) {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || "Registration failed."
        };
      }

      const session = {
        id: data.user.id,
        name: data.user.full_name,
        email: data.user.email,
        system_role: data.user.system_role
      };

      localStorage.setItem(TOKEN_KEY, data.token);

      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify(session)
      );

      setUser(session);

      return { success: true };

    } catch (error) {
      console.error("Signup error:", error);

      return {
        success: false,
        message: "Unable to connect to the server."
      };
    }
  }

  // ==========================================
  // LOGIN USER
  // ==========================================

  async function login(email, password) {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || "Login failed."
        };
      }

      const session = {
        id: data.user.id,
        name: data.user.full_name,
        email: data.user.email,
        system_role: data.user.system_role
      };

      localStorage.setItem(TOKEN_KEY, data.token);

      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify(session)
      );

      setUser(session);

      return { success: true };

    } catch (error) {
      console.error("Login error:", error);

      return {
        success: false,
        message: "Unable to connect to the server."
      };
    }
  }

  // ==========================================
  // LOGOUT USER
  // ==========================================

  function logout() {
    clearSession();
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthLoading,
        login,
        signup,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ==========================================
// AUTH CONTEXT HOOK
// ==========================================

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return value;
}
