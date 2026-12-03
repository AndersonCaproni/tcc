import { createBrowserRouter } from "react-router";
import ResetPassword from "../screens/ResetPassword.jsx";
import Failure from "../screens/Failure.jsx";
import Index from "../screens/Index.jsx";
import Contato from "../screens/Contato.jsx";
import Ajuda from "../screens/Ajuda.jsx";
import Privacidade from "../screens/Privacidade.jsx";
import Termos from "../screens/Termos.jsx";
import NotFound from "../screens/404.jsx";

const route = createBrowserRouter([
  {
    path: "/",
    element: <Index />,
  },
  {
    path: "/reset-password/:codigo",
    element: <ResetPassword />,
  },
  {
    path: "/failure",
    element: <Failure />,
  },
  {
    path: "/contato",
    element: <Contato />,
  },
  {
    path: "/ajuda",
    element: <Ajuda />,
  },
  {
    path: "/privacidade",
    element: <Privacidade />,
  },
  {
    path: "/termos",
    element: <Termos />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default route;
