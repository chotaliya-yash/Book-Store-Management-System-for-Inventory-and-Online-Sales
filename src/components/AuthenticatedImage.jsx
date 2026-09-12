import React, { useState, useEffect } from 'react';

const AuthenticatedImage = ({ productId, alt, style }) => {
  const [imageSrc, setImageSrc] = useState("https://placehold.co/300x300?text=Loading...");

  // const getAuthHeader = () => {
  //   var token = localStorage.getItem("adminToken");
  //   if(token == null) 
  //     token = localStorage.getItem("userToken");
  //   if (!token) throw new Error("Please login again.");
  //   return {
  //     Authorization: `Bearer ${token}`,
  //   };
  // };

  useEffect(() => {
    const fetchImage = async () => {
      try {
        const response = await fetch(`http://localhost:8080/api/products/${productId}/productimage`, {
          method: "GET",
          // headers: getAuthHeader(), // Your auth headers function
        });

        if (!response.ok) throw new Error("Failed to fetch image");

        const blob = await response.blob();
        const objectURL = URL.createObjectURL(blob);
        setImageSrc(objectURL);

        // Clean up memory when component unmounts
        return () => URL.revokeObjectURL(objectURL);
      } catch (error) {
        console.error(error);
        setImageSrc("https://placehold.co/300x300?text=No+Image");
      }
    };

    fetchImage();
  }, [productId]);

  return (
    <img 
      src={imageSrc} 
      alt={alt} 
      style={style} 
      onError={(e) => {
        e.target.src = "https://placehold.co/300x300?text=No+Image";
      }}
    />
  );
};

export default AuthenticatedImage;