import React from "react";
import { Link } from "react-router-dom";
import { Zap, DollarSign, CloudUpload, ArrowRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import Layout from "../../components/layout/Layout";

const ServicesPage = () => {
  const { themeColors } = useTheme();

  const coreServices = [
    {
      title: "Real-time Inventory",
      description: "Instantly check live availability and location data for all media assets across all regions. No waiting, no guesswork.",
      icon: Zap,
    },
    {
      title: "Secure Payment Gateway",
      description: "Fast, secure, and encrypted payment processing for single and bulk reservations, supporting major cards and bank transfers.",
      icon: DollarSign,
    },
    {
      title: "Dedicated Content Manager",
      description: "Use our simple workflow tool to upload, review, and get fast approval on your creative content assets.",
      icon: CloudUpload,
    }
  ];

  return (
    <Layout>
      <div className="py-24 transition-colors duration-300" style={{ backgroundColor: themeColors.BASE_BG }}>
        <div className="container mx-auto px-4 max-w-7xl">

          {/* Header Section */}
          <div className="text-center mb-20">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6" style={{ color: themeColors.DARK_TEXT }}>
              Our Core <span style={{ color: themeColors.PRIMARY_COLOR }}>Services</span>
            </h1>
            <p className="text-xl max-w-3xl mx-auto leading-relaxed" style={{ color: themeColors.MID_TEXT }}>
              A full-service platform covering every step of the outdoor advertising lifecycle.
            </p>
          </div>

          {/* Core Services Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {coreServices.map((service, index) => {
              const Icon = service.icon;
              return (
                <div
                  key={index}
                  className="p-10 rounded-2xl shadow-lg border transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl flex flex-col items-start h-full"
                  style={{
                    backgroundColor: themeColors.SECONDARY_COLOR, // Using Secondary (White/Dark-Gray) for card bg
                    borderColor: `${themeColors.MID_TEXT}15` // Subtle border
                  }}
                >
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mb-8"
                    style={{ backgroundColor: `${themeColors.PRIMARY_COLOR}15` }}
                  >
                    <Icon className="w-8 h-8" style={{ color: themeColors.PRIMARY_COLOR }} />
                  </div>

                  <h3 className="text-2xl font-bold mb-4" style={{ color: themeColors.DARK_TEXT }}>
                    {service.title}
                  </h3>

                  <p className="text-lg leading-relaxed" style={{ color: themeColors.MID_TEXT }}>
                    {service.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* CTA Section */}
          <div className="mt-24 text-center pb-12">
            <h2 className="text-3xl font-bold mb-6" style={{ color: themeColors.DARK_TEXT }}>Ready to Start Your Campaign?</h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto" style={{ color: themeColors.MID_TEXT }}>
              Browse our extensive inventory of premium hoardings and book your spot today.
            </p>
            <Link
              to="/customer"
              className="inline-flex items-center px-8 py-4 text-lg font-bold rounded-xl transition duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
              style={{
                backgroundColor: themeColors.PRIMARY_COLOR,
                color: themeColors.BASE_BG
              }}
            >
              Book Now
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ServicesPage;

