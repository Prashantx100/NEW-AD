import React from "react";
import { useTheme } from "../../context/ThemeContext";

const ServiceImage = ({ imageUrl, title, className = "" }) => {
  const { themeColors } = useTheme();

  const fallbackSrc = `https://placehold.co/500x300/${themeColors.PRIMARY_COLOR.substring(
    1
  )}/FFFFFF/png?text=${encodeURIComponent(title.replace(/\s/g, "+"))}`;

  return (
    <div className="p-6 md:p-10 flex justify-center items-center h-full">
      <img
        src={imageUrl}
        alt={`${title} illustration`}
        className={`w-[500px] h-[300px] object-cover rounded-2xl shadow-xl transition-transform duration-500 hover:scale-[1.03] hover:rotate-1 ${className}`}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = fallbackSrc;
          e.target.className =
            "w-[500px] h-[300px] object-contain p-8 rounded-2xl shadow-xl";
        }}
      />
    </div>
  );
};

export default ServiceImage;




