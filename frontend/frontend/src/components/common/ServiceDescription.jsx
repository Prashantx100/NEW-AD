import React from "react";
import { useTheme } from "../../context/ThemeContext";

const ServiceDescription = ({ title, description }) => {
  const { themeColors } = useTheme();
  return (
    <div className="p-6 md:p-10 flex flex-col justify-center h-full">
      <h3
        className="text-3xl font-bold mb-3"
        style={{ color: themeColors.PRIMARY_COLOR }}
      >
        {title}
      </h3>
      <p className="text-lg" style={{ color: themeColors.DARK_TEXT }}>
        {description}
      </p>
    </div>
  );
};

export default ServiceDescription;




