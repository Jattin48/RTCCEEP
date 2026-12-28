import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext.jsx";
import AppRoutes from "./AppRoutes.jsx";
import "./styles.css";
import "./auth.css";
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode><BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter></React.StrictMode>
);
