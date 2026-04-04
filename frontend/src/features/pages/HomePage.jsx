import React, { useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import Layout from "../../components/layout/Layout";
import SmartLink from "../../components/common/SmartLink";
import ReviewCard from "../../components/common/ReviewCard";
import image1 from "../../assets/main.png";
import image2 from "../../assets/image1.png";
import image3 from "../../assets/image2.png";
import image4 from "../../assets/image3.png";
import {
  BarChart3,
  UploadCloud,
  Phone,
  Mail,
  MapPin,
  MapPin as MapIcon,
  CheckCircle,
  ArrowRight,
  Monitor,
  Layout as LayoutIcon,
  Megaphone
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

// --- HOME PAGE SECTIONS ---

const HeroSection = () => {
  const { themeColors } = useTheme();

  return (
    <section
      id="home"
      className="relative flex items-center overflow-hidden min-h-[90vh] py-6"
      style={{ backgroundColor: themeColors.BASE_BG }}
    >
      <div className="container mx-auto px-4 max-w-7xl w-full">
        <div
          className="grid grid-cols-1 lg:grid-cols-2 w-full rounded-2xl shadow-xl overflow-hidden min-h-[500px] lg:min-h-[auto] lg:h-[80vh] lg:max-h-[800px]"
          style={{ backgroundColor: themeColors.SECONDARY_COLOR }}
        >
          {/* LEFT IMAGE */}
          <div className="hidden lg:block w-full h-full overflow-hidden">
            <img
              src={image1}
              alt="Hero"
              className="w-full h-full object-cover"
            />
          </div>

          {/* RIGHT CONTENT */}
          <div
            className="flex flex-col justify-center p-6 md:p-8 lg:p-10 space-y-3 md:space-y-4 lg:space-y-5"
            style={{ backgroundColor: themeColors.BASE_BG }}
          >
            <h4
              className="text-sm md:text-base lg:text-lg font-semibold uppercase tracking-widest"
              style={{ color: themeColors.PRIMARY_COLOR }}
            >
              Just One Campaign Away
            </h4>

            <h1
              className="text-2xl md:text-3xl lg:text-4xl font-extrabold leading-snug"
              style={{ color: themeColors.DARK_TEXT }}
            >
              Digital Advertisement Company That Grow Your Sales
            </h1>

            <p
              className="text-sm md:text-base lg:text-lg leading-relaxed"
              style={{ color: themeColors.MID_TEXT }}
            >
              Build your brand visibility with premium hoardings and seamless booking.
            </p>

            <div className="pt-2 md:pt-4">
              <SmartLink
                to="https://wa.me/+917048730696"
                onClick={(e) => {
                  e.preventDefault();
                  window.open("https://wa.me/+917048730696", "_blank");
                }}
                className="inline-flex items-center justify-center px-6 py-2 md:px-8 md:py-3 text-sm md:text-base font-bold rounded-lg shadow-md hover:-translate-y-1 transition duration-300"
                style={{
                  backgroundColor: themeColors.PRIMARY_COLOR,
                  color: themeColors.BASE_BG,
                }}
              >
                Contact Us
              </SmartLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const AboutSummarySection = () => {
  const { themeColors } = useTheme();
  const stats = [
    { value: "10,000+", label: "Available Hoardings" },
    { value: "500+", label: "Cities Covered" },
    { value: "99.9%", label: "Platform Uptime" },
    { value: "24/7", label: "Dedicated Support" },
  ];

  return (
    <section
      id="about"
      className="py-20"
      style={{ backgroundColor: themeColors.BASE_BG }}
    >
      <div className="container mx-auto px-4 max-w-6xl">
        <h2
          className="text-3xl lg:text-4xl font-bold text-center mb-12"
          style={{ color: themeColors.DARK_TEXT }}
        >
          About{" "}
          <span style={{ color: themeColors.PRIMARY_COLOR }}>
            Adrenaline ADS
          </span>
        </h2>

        <div
          className="p-8 md:p-12 rounded-2xl shadow-2xl border"
          style={{
            backgroundColor: themeColors.SECONDARY_COLOR,
            borderColor: `${themeColors.MID_TEXT}33`,
          }}
        >
          <p
            className="text-lg text-center mb-10 max-w-3xl mx-auto"
            style={{ color: themeColors.MID_TEXT }}
          >
            Adrenaline ADS is built on the philosophy of instant access and
            absolute transparency. We connect advertisers directly with an
            extensive network of premium outdoor media inventory, cutting out
            complexity and time delays.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-4 rounded-xl transition duration-300 hover:scale-105"
                style={{ backgroundColor: `${themeColors.PRIMARY_COLOR}11` }}
              >
                <p
                  className="text-3xl font-extrabold mb-1"
                  style={{ color: themeColors.PRIMARY_COLOR }}
                >
                  {stat.value}
                </p>
                <p className="text-sm" style={{ color: themeColors.MID_TEXT }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};



const ServicesSection = () => {
  const { themeColors } = useTheme();

  return (
    <section
      id="services"
      className="py-24"
      style={{ backgroundColor: themeColors.BASE_BG }}
    >
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-20">
          <h2 className="text-4xl lg:text-5xl font-extrabold mb-6" style={{ color: themeColors.DARK_TEXT }}>
            Our <span style={{ color: themeColors.PRIMARY_COLOR }}>Services</span>
          </h2>
          <p className="text-xl max-w-3xl mx-auto leading-relaxed" style={{ color: themeColors.MID_TEXT }}>
            The full suite of tools designed for modern outdoor advertising management.
          </p>
        </div>

        <div className="space-y-24">
          {/* 1. Real-time Hoarding Availability - Image Left (simulated by flex-row if index is odd? No, screenshot 2 shows Image Left) */}
          {/* Actually, let's explicit define them to match screenshots */}

          {/* Item 1: Real-time - Image Left, Text Right */}
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            <div className="w-full lg:w-1/2 overflow-hidden rounded-2xl shadow-2xl transform transition hover:scale-[1.02] duration-500">
              <img src={image2} alt="Real-time Availability" className="w-full h-auto object-cover" />
            </div>
            <div className="w-full lg:w-1/2 text-left">
              <h3 className="text-3xl font-bold mb-4" style={{ color: themeColors.PRIMARY_COLOR }}>Real-time Hoarding Availability</h3>
              <p className="text-lg leading-relaxed" style={{ color: themeColors.MID_TEXT }}>
                Instantly view what's available in your desired location with live inventory updates.
                Filter by size, price, and location to find the perfect spot for your campaign.
              </p>
            </div>
          </div>

          {/* Item 2: Online Booking - Text Left, Image Right */}
          <div className="flex flex-col-reverse lg:flex-row items-center gap-12 lg:gap-20">
            <div className="w-full lg:w-1/2 text-left">
              <h3 className="text-3xl font-bold mb-4" style={{ color: themeColors.PRIMARY_COLOR }}>Online Booking & Payments</h3>
              <p className="text-lg leading-relaxed" style={{ color: themeColors.MID_TEXT }}>
                Secure, one-click reservations and instant payment processing via integrated gateway.
                Book your hoardings in minutes without the hassle of traditional paperwork.
              </p>
            </div>
            <div className="w-full lg:w-1/2 overflow-hidden rounded-2xl shadow-2xl transform transition hover:scale-[1.02] duration-500">
              <img src={image3} alt="Online Booking" className="w-full h-auto object-cover" />
            </div>
          </div>

          {/* Item 3: Tracking Dashboard - Image Left, Text Right */}
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            <div className="w-full lg:w-1/2 overflow-hidden rounded-2xl shadow-2xl transform transition hover:scale-[1.02] duration-500">
              <img src={image4} alt="Tracking Dashboard" className="w-full h-auto object-cover" />
            </div>
            <div className="w-full lg:w-1/2 text-left">
              <h3 className="text-3xl font-bold mb-4" style={{ color: themeColors.PRIMARY_COLOR }}>Tracking Dashboard Access</h3>
              <p className="text-lg leading-relaxed" style={{ color: themeColors.MID_TEXT }}>
                Monitor campaign performance, optimize ad spend, and view analytics in one place.
                Get real-time insights into your hoarding's visibility and engagement.
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};



const ReviewsSection = () => {
  const { themeColors } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);

  const reviews = [
    {
      text: "Adrenaline ADS revolutionized our campaign planning. The real-time booking feature saved us weeks of manual work!",
      author: "Jane Doe, CMO at TechCorp",
      rating: 5,
    },
    {
      text: "The tracking dashboard is incredibly intuitive and provides deep insights. Highly recommended for modern advertisers.",
      author: "Alex Smith, Media Buyer",
      rating: 5,
    },
    {
      text: "Provides top-tier service and reliable availability data. The platform is truly next-gen.",
      author: "Sarah Lee, Head of Marketing",
      rating: 4,
    },
    {
      text: "Seamless creative upload and quick approval process. Made our out-of-home campaign launch effortless.",
      author: "David Chen, Startup Founder",
      rating: 5,
    },
  ];

  const nextReview = () =>
    setCurrentIndex((prev) => (prev + 1) % reviews.length);
  const prevReview = () =>
    setCurrentIndex((prev) => (prev - 1 + reviews.length) % reviews.length);

  const displayReviews = () => {
    return reviews[currentIndex];
  };

  return (
    <section
      id="reviews"
      className="py-20"
      style={{ backgroundColor: themeColors.BASE_BG }}
    >
      <div className="container mx-auto px-4 max-w-6xl">
        <h2
          className="text-4xl font-bold text-center mb-4"
          style={{ color: themeColors.DARK_TEXT }}
        >
          What Our{" "}
          <span style={{ color: themeColors.PRIMARY_COLOR }}>Clients Say</span>
        </h2>
        <p
          className="text-lg text-center mb-12"
          style={{ color: themeColors.MID_TEXT }}
        >
          Trusted by industry leaders and innovative agencies.
        </p>

        <div className="relative flex justify-center items-center">
          <button
            onClick={prevReview}
            type="button"
            className="hidden md:block absolute left-0 z-10 p-4 rounded-full transition duration-300 hover:scale-110"
            style={{
              backgroundColor: `${themeColors.PRIMARY_COLOR}33`,
              color: themeColors.PRIMARY_COLOR,
            }}
            aria-label="Previous review"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M15 18l-6-6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div className="w-full sm:w-2/3 lg:w-1/2 flex justify-center">
            <div
              key={currentIndex}
              className="transition-opacity duration-500 opacity-100"
            >
              <ReviewCard {...displayReviews()} />
            </div>
          </div>

          <button
            onClick={nextReview}
            type="button"
            className="hidden md:block absolute right-0 z-10 p-4 rounded-full transition duration-300 hover:scale-110"
            style={{
              backgroundColor: `${themeColors.PRIMARY_COLOR}33`,
              color: themeColors.PRIMARY_COLOR,
            }}
            aria-label="Next review"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 18l6-6-6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div className="flex md:hidden justify-center space-x-4 absolute bottom-[-40px] w-full">
            <button
              onClick={prevReview}
              type="button"
              className="p-3 rounded-full"
              style={{
                backgroundColor: `${themeColors.PRIMARY_COLOR}33`,
                color: themeColors.PRIMARY_COLOR,
              }}
              aria-label="Previous review"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 18l-6-6 6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              onClick={nextReview}
              type="button"
              className="p-3 rounded-full"
              style={{
                backgroundColor: `${themeColors.PRIMARY_COLOR}33`,
                color: themeColors.PRIMARY_COLOR,
              }}
              aria-label="Next review"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 18l6-6-6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

const ContactSection = () => {
  const { themeColors } = useTheme();
  return (
    <section
      id="contact"
      className="py-20"
      style={{ backgroundColor: themeColors.SECONDARY_COLOR }}
    >
      <div className="container mx-auto px-4 max-w-6xl text-center">
        <h2
          className="text-4xl font-bold mb-4"
          style={{ color: themeColors.DARK_TEXT }}
        >
          Get In <span style={{ color: themeColors.PRIMARY_COLOR }}>Touch</span>
        </h2>
        <p className="text-lg mb-12" style={{ color: themeColors.MID_TEXT }}>
          Our dedicated team is ready to help accelerate your outdoor campaigns.
        </p>

        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 rounded-2xl shadow-xl"
          style={{ backgroundColor: themeColors.BASE_BG }}
        >
          <div
            className="flex flex-col items-center space-y-3 p-4 rounded-xl"
            style={{ border: `1px solid ${themeColors.MID_TEXT}20` }}
          >
            <Phone
              className="w-8 h-8"
              style={{ color: themeColors.PRIMARY_COLOR }}
            />
            <span
              className="text-lg font-semibold"
              style={{ color: themeColors.DARK_TEXT }}
            >
              Call Us
            </span>
            <a
              href="tel:+917048730696"
              className="text-md hover:underline"
              style={{ color: themeColors.MID_TEXT }}
            >
              +91 70487 30696
            </a>
          </div>

          <div
            className="flex flex-col items-center space-y-3 p-4 rounded-xl"
            style={{ border: `1px solid ${themeColors.MID_TEXT}20` }}
          >
            <Mail
              className="w-8 h-8"
              style={{ color: themeColors.PRIMARY_COLOR }}
            />
            <span
              className="text-lg font-semibold"
              style={{ color: themeColors.DARK_TEXT }}
            >
              Email Support
            </span>
            <a
              href="mailto:adrenalineads10@gmail.com"
              className="text-md hover:underline"
              style={{ color: themeColors.MID_TEXT }}
            >
              adrenalineads10@gmail.com
            </a>
          </div>

          <div
            className="flex flex-col items-center space-y-3 p-4 rounded-xl"
            style={{ border: `1px solid ${themeColors.MID_TEXT}20` }}
          >
            <MapPin
              className="w-8 h-8"
              style={{ color: themeColors.PRIMARY_COLOR }}
            />
            <span
              className="text-lg font-semibold"
              style={{ color: themeColors.DARK_TEXT }}
            >
              Visit Us
            </span>
            <p className="text-md" style={{ color: themeColors.MID_TEXT }}>
              5th Floor, Smart Walls, Circle, near Croma, Bhadaj, Ahmedabad, Gujarat 382722
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

// --- MAIN HOME PAGE COMPONENT ---
const HomePage = () => {
  return (
    <Layout>
      <HeroSection />
      <AboutSummarySection />
      <ServicesSection />

      <ReviewsSection />
      <ContactSection />
    </Layout>
  );
};

export default HomePage;
