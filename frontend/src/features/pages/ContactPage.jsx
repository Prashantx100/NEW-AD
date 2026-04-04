import React, { useState } from "react";
import { Phone, Mail, MapPin } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import Layout from "../../components/layout/Layout";

const OFFICIAL_EMAIL = "adrenalineads10@gmail.com";

const ContactPage = () => {
  const { themeColors } = useTheme();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5006/api';
      const endpoint = baseUrl.endsWith('/api') ? `${baseUrl}/contact` : `${baseUrl}/api/contact`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg('✅ Message sent! We\'ll get back to you within 24–48 hours. Check your email for a confirmation.');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setErrorMsg(data.message || 'Something went wrong. Please try again.');
      }
    } catch {
      setErrorMsg('Unable to send message. Please email us directly at ' + OFFICIAL_EMAIL);
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = {
    backgroundColor: themeColors.HOVER_BG,
    color: themeColors.DARK_TEXT,
    borderColor: themeColors.MID_TEXT + '33',
    outlineColor: themeColors.PRIMARY_COLOR
  };

  const primaryButtonTextColor = themeColors.BASE_BG;

  return (
    <Layout>
      <section className="py-24 md:py-32" style={{ backgroundColor: themeColors.BASE_BG }}>
        <div className="container mx-auto px-4 max-w-7xl">
          <h1 className="text-5xl font-extrabold text-center mb-4" style={{ color: themeColors.DARK_TEXT }}>
            Get In <span style={{ color: themeColors.PRIMARY_COLOR }}>Touch</span>
          </h1>
          <p className="text-xl text-center mb-16 max-w-3xl mx-auto" style={{ color: themeColors.MID_TEXT }}>
            We're here to help you launch your next successful campaign.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="p-8 rounded-xl shadow-xl border h-full flex flex-col justify-center" style={{ backgroundColor: themeColors.SECONDARY_COLOR, borderColor: `${themeColors.PRIMARY_COLOR}33` }}>
              <h2 className="text-3xl font-bold mb-6" style={{ color: themeColors.DARK_TEXT }}>Send Us a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium mb-1" style={{ color: themeColors.MID_TEXT }}>Full Name</label>
                  <input id="name" type="text" required value={formData.name} onChange={handleChange}
                    className="w-full p-3 rounded-lg border focus:ring-1 transition" style={inputStyle} />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-1" style={{ color: themeColors.MID_TEXT }}>Email Address</label>
                  <input id="email" type="email" required value={formData.email} onChange={handleChange}
                    className="w-full p-3 rounded-lg border focus:ring-1 transition" style={inputStyle} />
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium mb-1" style={{ color: themeColors.MID_TEXT }}>Your Message</label>
                  <textarea id="message" rows="4" required value={formData.message} onChange={handleChange}
                    className="w-full p-3 rounded-lg border focus:ring-1 transition" style={inputStyle}></textarea>
                </div>
                {successMsg && (
                  <div className="p-4 rounded-lg text-sm font-medium" style={{ backgroundColor: '#f0fdf4', color: '#15803d', border: '1px solid #86efac' }}>
                    {successMsg}
                  </div>
                )}
                {errorMsg && (
                  <div className="p-4 rounded-lg text-sm font-medium" style={{ backgroundColor: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' }}>
                    {errorMsg}
                  </div>
                )}
                <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center space-x-2 px-4 py-3 text-lg font-bold rounded-lg transition hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{ backgroundColor: themeColors.PRIMARY_COLOR, color: primaryButtonTextColor, boxShadow: `0 4px 15px ${themeColors.PRIMARY_COLOR}60` }}>
                  {isLoading ? (
                    <><div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: primaryButtonTextColor, borderTopColor: 'transparent' }} /><span>Sending...</span></>
                  ) : (<span>Submit Inquiry</span>)}
                </button>
              </form>
            </div>

            <div className="p-8 rounded-xl shadow-xl border h-full flex flex-col justify-center" style={{ backgroundColor: themeColors.SECONDARY_COLOR, borderColor: `${themeColors.PRIMARY_COLOR}33` }}>
              <h2 className="text-3xl font-bold mb-6" style={{ color: themeColors.DARK_TEXT }}>Our Information</h2>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <Mail className="w-6 h-6 flex-shrink-0" style={{ color: themeColors.PRIMARY_COLOR }} />
                  <div>
                    <p className="font-semibold" style={{ color: themeColors.DARK_TEXT }}>Email Support</p>
                    <p className="text-sm" style={{ color: themeColors.MID_TEXT }}>For general inquiries and technical support.</p>
                    <a href="mailto:adrenalineads10@gmail.com" className="text-base font-medium hover:underline" style={{ color: themeColors.PRIMARY_COLOR }}>adrenalineads10@gmail.com</a>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <Phone className="w-6 h-6 flex-shrink-0" style={{ color: themeColors.PRIMARY_COLOR }} />
                  <div>
                    <p className="font-semibold" style={{ color: themeColors.DARK_TEXT }}>Phone (24/7)</p>
                    <p className="text-sm" style={{ color: themeColors.MID_TEXT }}>Contact our dedicated account managers.</p>
                    <a href="tel:+917048730696" className="text-base font-medium hover:underline" style={{ color: themeColors.PRIMARY_COLOR }}>+91 70487 30696</a>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <MapPin className="w-6 h-6 flex-shrink-0" style={{ color: themeColors.PRIMARY_COLOR }} />
                  <div>
                    <p className="font-semibold" style={{ color: themeColors.DARK_TEXT }}>Head Office</p>
                    <p className="text-sm" style={{ color: themeColors.MID_TEXT }}>5th Floor, Smart Walls, Circle, near Croma, Bhadaj, Ahmedabad, Gujarat 382722</p>
                  </div>
                </div>
              </div>


            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ContactPage;
