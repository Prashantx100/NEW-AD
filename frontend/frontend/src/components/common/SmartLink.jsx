import React from "react";
import { Link } from "react-router-dom";

// Helper function for smooth scrolling to anchor links
const handleAnchorClick = (e, to) => {
  if (to.startsWith("#")) {
    e.preventDefault();
    const id = to.substring(1);
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  }
};

// Custom Link component that handles both routes and anchors
const SmartLink = ({ to, children, className, style, onClick }) => {
  if (to && to.startsWith("#")) {
    return (
      <a
        href={to}
        onClick={(e) => {
          handleAnchorClick(e, to);
          if (onClick) onClick(e);
        }}
        className={className}
        style={style}
      >
        {children}
      </a>
    );
  }
  
  // Handle external URLs
  if (to && (to.startsWith("http://") || to.startsWith("https://"))) {
    return (
      <a
        href={to}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        style={style}
        onClick={onClick}
      >
        {children}
      </a>
    );
  }
  
  return (
    <Link to={to || "/"} className={className} style={style} onClick={onClick}>
      {children}
    </Link>
  );
};

export default SmartLink;




