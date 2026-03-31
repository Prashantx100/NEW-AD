import React from "react";
import { useTheme } from "../../context/ThemeContext";

const FeatureCard = ({ title, description, Icon }) => {
  const { themeColors } = useTheme();
  return (
    <div
      className="p-6 rounded-2xl shadow-xl border flex flex-col items-start space-y-4 transition-transform duration-300 hover:scale-[1.02] hover:shadow-2xl"
      style={{
        backgroundColor: themeColors.SECONDARY_COLOR,
        borderColor: `${themeColors.PRIMARY_COLOR}33`,
        transform: "translateZ(0)",
      }}
    >
      <div
        className="p-3 rounded-full shadow-md"
        style={{
          backgroundColor: `${themeColors.PRIMARY_COLOR}33`,
          transition: "background-color .3s",
        }}
      >
        <Icon
          className="w-8 h-8"
          style={{ color: themeColors.PRIMARY_COLOR }}
        />
      </div>
      <h3
        className="text-xl font-semibold"
        style={{ color: themeColors.DARK_TEXT }}
      >
        {title}
      </h3>
      <p className="text-sm" style={{ color: themeColors.MID_TEXT }}>
        {description}
      </p>
    </div>
  );
};

export default FeatureCard;




