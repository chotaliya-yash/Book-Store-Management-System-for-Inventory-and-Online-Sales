import React, { useState } from "react";
import ReviewBox from "../components/ReviewBox";
import ReviewShow from "../components/ReviewShow";

const Review = ({ id }) => {
  const [refreshFlag, setRefreshFlag] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  return (
    <div className="w-100" style={{ height: "auto" }}>
      {/* Review input box */}
      <ReviewBox
        BookId={id}
        setcheck={setRefreshFlag}
        Process={isProcessing}
        setProcess={setIsProcessing}
      />

      {/* Review list */}
      <div style={{ maxHeight: "500px", overflow: "auto" }}>
        <ReviewShow
          BookId={id}
          check={refreshFlag}
          setProcess={setIsProcessing}
        />
      </div>
    </div>
  );
};

export default Review;
