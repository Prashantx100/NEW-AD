import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { useTheme } from "../../context/ThemeContext";

const Layout = ({ children }) => {
  const { themeColors } = useTheme();

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: themeColors.BASE_BG }}
    >
      <Navbar />
      <main
        className="flex-grow pt-20"
        style={{ backgroundColor: themeColors.BASE_BG }}
      >
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;

