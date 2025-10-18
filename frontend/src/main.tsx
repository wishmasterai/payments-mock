import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { ApiBaseProvider } from "./context/ApiContext";

// Basic global styles
const root = document.getElementById("root")!;

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <ApiBaseProvider base="/api">
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ApiBaseProvider>
  </React.StrictMode>,
);
