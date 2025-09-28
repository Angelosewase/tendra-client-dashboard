"use client";
import { ToastContainer } from "react-toastify";
import { useTheme } from "next-themes";
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <>
      <ToastContainer
        position="top-center"
        autoClose={5000}
        hideProgressBar={true}
        newestOnTop={true}
        closeOnClick={true}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={theme.theme}
      />
      {children}
    </>
  );
}
