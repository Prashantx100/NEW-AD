import React from "react";
import { Star } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const ReviewCard = ({ text, author, rating }) => {
  const { themeColors } = useTheme();

  return (
    <div
      className="min-w-[300px] p-6 rounded-2xl border shadow-lg transition duration-500 opacity-100"
      style={{
        backgroundColor: themeColors.SECONDARY_COLOR,
        borderColor: `${themeColors.PRIMARY_COLOR}33`,
      }}
    >
      <div className="flex mb-3">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className="w-5 h-5 mr-1"
            fill="currentColor"
            style={{
              color:
                i < rating ? themeColors.PRIMARY_COLOR : themeColors.MID_TEXT,
            }}
          />
        ))}
      </div>
      <p className="italic mb-4" style={{ color: themeColors.DARK_TEXT }}>
        "{text}"
      </p>
      <p
        className="text-sm font-semibold"
        style={{ color: themeColors.PRIMARY_COLOR }}
      >
        {author}
      </p>
    </div>
  );
};

export default ReviewCard;




