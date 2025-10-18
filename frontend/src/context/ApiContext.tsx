import React, { createContext, useContext } from "react";

// Simple context in case we later want to switch API base dynamically.
const ApiBaseContext = createContext<string>("/api");
export const useApiBase = () => useContext(ApiBaseContext);

export const ApiBaseProvider: React.FC<{
  base?: string;
  children: React.ReactNode;
}> = ({ base = "/api", children }) => {
  return (
    <ApiBaseContext.Provider value={base}>{children}</ApiBaseContext.Provider>
  );
};
