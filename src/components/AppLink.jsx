import { forwardRef } from "react";
import { useNavigation } from "@/context/NavigationContext";

const routes = {
  "/": "landing",
  "/auth": "auth",
  "/dashboard": "dashboard",
  "/appointments": "appointments",
  "/patients": "patients",
  "/doctors": "doctors",
  "/specialties": "specialties",
  "/visits": "visits",
};

const AppLink = forwardRef(function AppLink(
  { to, params, onClick, children, ...props },
  ref,
) {
  const { navigate } = useNavigation();

  function handleClick(event) {
    onClick?.(event);
    if (event.defaultPrevented) return;

    event.preventDefault();
    const page = to === "/patients/$id" ? "patientFile" : routes[to];
    if (page) navigate(page, params);
  }

  return (
    <a ref={ref} href={to} onClick={handleClick} {...props}>
      {children}
    </a>
  );
});

export default AppLink;
