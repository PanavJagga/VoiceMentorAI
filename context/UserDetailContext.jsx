// UserDetailContext.jsx
import { createContext, useContext } from "react";

export const UserDetailContext = createContext();

// Optional cleaner hook
export const useUser = () => {
  return useContext(UserDetailContext);
};
