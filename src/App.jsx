import Signup from "./pages/signup";
import Login from "./pages/login";
import { Route, Routes } from "react-router-dom";
import Dashboard from "./pages/dashboard";
import AuthRoute from "./routes/authRoute";
import PrivateRoute from "./routes/privateRoute";
import Profile from "./pages/profile";

const App = () => {
  return (
    <Routes>
      <Route element={<AuthRoute />}>
        <Route path="login" element={<Login />} />
        <Route index element={<Signup />} />
      </Route>

      <Route element={<PrivateRoute />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  );
};

export default App;
