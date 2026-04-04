import React from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const Footer = () => {
  const { themeColors } = useTheme();

  const currentYear = new Date().getFullYear();

  const contactInfo = [
    { Icon: MapPin, text: "5th Floor, Smart Walls, Circle, near Croma, Bhadaj, Ahmedabad, Gujarat 382722", label: "Address" },
    { Icon: Phone, text: "+91 70487 30696", label: "Phone" },
    { Icon: Mail, text: "adrenalineads10@gmail.com", label: "Email" },
  ];

  return (
    <footer
      className="py-16 md:py-20 border-t"
      style={{
        backgroundColor: themeColors.PRIMARY_COLOR,
        borderColor: `${themeColors.BASE_BG}33`,
      }}
    >
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          {/* 1. Brand Section */}
          <div className="space-y-4">
            <Link
              to="/"
              className="text-2xl font-black tracking-tight"
              style={{ color: themeColors.BASE_BG }}
            >
              Adrenaline <span style={{ color: themeColors.BASE_BG, opacity: 0.9 }}>ADS</span>
            </Link>
            <p
              className="text-sm max-w-sm leading-relaxed"
              style={{ color: themeColors.BASE_BG, opacity: 0.8 }}
            >
              Instantaneous Outdoor Media Booking. Maximize your visibility with zero friction.
            </p>
            <p className="text-sm mt-8" style={{ color: themeColors.BASE_BG, opacity: 0.6 }}>
              &copy; {currentYear} Adrenaline ADS. All rights reserved.
            </p>
          </div>

          {/* 2. Contact Section (Replaces Nav Links) */}
          <div className="md:pl-20">
            <h4 className="font-bold text-lg mb-6" style={{ color: themeColors.BASE_BG }}>
              Contact Us
            </h4>
            <div className="space-y-6">
              {contactInfo.map((item, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="mt-1 flex-shrink-0">
                    {/* Icons usually primary, but here must be base/white to stand out on primary */}
                    <item.Icon className="w-5 h-5" style={{ color: themeColors.BASE_BG }} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: themeColors.BASE_BG, opacity: 0.7 }}>
                      {item.label}
                    </p>
                    <p className="text-sm font-medium" style={{ color: themeColors.BASE_BG }}>
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

