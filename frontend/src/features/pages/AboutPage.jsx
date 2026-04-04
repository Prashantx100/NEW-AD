import React from "react";
import { useTheme } from "../../context/ThemeContext";
import Layout from "../../components/layout/Layout";
import { motion } from "framer-motion";
import aboutUsImage from "../../assets/aboutus.png";

const AboutPage = () => {
  const { themeColors } = useTheme();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.8, staggerChildren: 0.2 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <Layout>
      <div
        style={{ backgroundColor: themeColors.BASE_BG, color: themeColors.DARK_TEXT }}
        className="min-h-screen transition-colors duration-300"
      >

        {/* HERO */}
        <section className="relative py-20 px-4 overflow-hidden">
          <div
            className="absolute top-0 left-0 w-full h-full opacity-10"
            style={{
              background: `radial-gradient(circle at 10% 20%, ${themeColors.PRIMARY_COLOR}, transparent 40%)`
            }}
          />

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="relative z-10 max-w-5xl mx-auto text-center"
          >
            <motion.h1
              variants={itemVariants}
              className="text-5xl md:text-7xl font-extrabold mb-8"
            >
              Reimagining <br />
              <span style={{ color: themeColors.PRIMARY_COLOR }}>
                Outdoor Advertising
              </span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-xl md:text-2xl max-w-3xl mx-auto"
              style={{ color: themeColors.MID_TEXT }}
            >
              Adrenaline ADS simplifies hoarding booking with a digital-first,
              transparent and fast platform.
            </motion.p>
          </motion.div>
        </section>

        {/* STATS */}
        <section className="py-12 border-y" style={{ backgroundColor: themeColors.SECONDARY_COLOR }}>
          <div className="grid grid-cols-2 md:grid-cols-4 text-center">
            {[
              { value: "500+", label: "Locations" },
              { value: "12M+", label: "Reach" },
              { value: "20+", label: "Cities" },
              { value: "100%", label: "Transparency" },
            ].map((stat, i) => (
              <div key={i} className="p-6">
                <h3 className="text-3xl font-bold" style={{ color: themeColors.PRIMARY_COLOR }}>
                  {stat.value}
                </h3>
                <p style={{ color: themeColors.MID_TEXT }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* VISION */}
        <section className="py-24 px-4">
          <div className="grid md:grid-cols-2 gap-16 max-w-6xl mx-auto items-center">

            {/* TEXT */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
            >
              <h2 className="text-3xl font-bold mb-6">Our Vision</h2>
              <p className="mb-6" style={{ color: themeColors.MID_TEXT }}>
                Traditional hoarding booking is slow, opaque, and offline.
                We are building a transparent ecosystem where brands can
                discover, compare, and book hoardings instantly.
              </p>

              <ul className="space-y-3">
                <li>✔ Real-time availability</li>
                <li>✔ Verified traffic data</li>
                <li>✔ Instant booking</li>
              </ul>
            </motion.div>

            {/* IMAGE SECTION (FIXED) */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="relative rounded-2xl overflow-hidden shadow-2xl group"
            >
              <img
                src={aboutUsImage}
                alt="Billboard Advertising"
                className="w-full h-96 object-cover group-hover:scale-105 transition duration-500"
              />

              <div className="absolute inset-0 bg-black/50" />

              <div className="absolute bottom-0 p-6 text-white">
                <h3 className="text-2xl font-bold">Real Impact</h3>
                <p className="text-sm opacity-80">
                  Premium hoardings in high-traffic zones
                </p>
              </div>
            </motion.div>

          </div>
        </section>

        {/* WHY US */}
        <section className="py-20" style={{ backgroundColor: themeColors.SECONDARY_COLOR }}>
          <div className="max-w-6xl mx-auto text-center mb-12">
            <h2 className="text-3xl font-bold">Why Choose Us?</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 px-4">
            {[
              {
                title: "Premium Locations",
                desc: "Top visibility hoardings in prime areas",
              },
              {
                title: "Smart Insights",
                desc: "Data-driven decisions for better ROI",
              },
              {
                title: "Fast Booking",
                desc: "Book campaigns in minutes",
              },
            ].map((card, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -10 }}
                className="p-6 rounded-xl shadow-lg bg-white"
              >
                <h3 className="font-bold text-lg mb-2">{card.title}</h3>
                <p>{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 text-center px-4">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Launch Your Campaign?
          </h2>
          <p className="mb-8" style={{ color: themeColors.MID_TEXT }}>
            Book premium hoardings across cities in just a few clicks.
          </p>

          <button
            className="px-8 py-4 rounded-lg text-white font-semibold"
            style={{ backgroundColor: themeColors.PRIMARY_COLOR }}
          >
            Get Started
          </button>
        </section>

      </div>
    </Layout>
  );
};

export default AboutPage;