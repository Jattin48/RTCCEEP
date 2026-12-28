import { Navigate, Route, Routes } from "react-router-dom";
import App from "./App.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import { useAuth } from "./auth/AuthContext.jsx";
export default function AppRoutes() {
  const { user } = useAuth();
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/dashboard" replace/> : <Login/>}/>
    <Route path="/signup" element={user ? <Navigate to="/dashboard" replace/> : <Signup/>}/>
    <Route path="/dashboard" element={<ProtectedRoute><App/></ProtectedRoute>}/>
    <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} replace/>}/>
    <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} replace/>}/>
  </Routes>;
}
