import React, { useState } from "react";

export default function CategoriesView({
  category,
  removeCategory,
  renameCategory,
}) {
  const [renameBtn, setRenameBtn] = useState(false);
  const [rename, setRename] = useState(category.name);
  return (
    <>
      {renameBtn ? (
        <div className="d-flex justify-content-between w-100">
          <div className="d-flex align-items-center h-100 w-100">
            <input
              type="text"
              name="size"
              placeholder="Size"
              value={rename}
              onChange={() => setRename(event.target.value)}
            />
          </div>
          <div className="d-flex gap-2">
            <button
              onClick={() => renameCategory(category.id, rename)}
              style={{
                backgroundColor: "#9e9e9e",
                color: "white",
                border: "none",
                padding: "5px 10px",
                cursor: "pointer",
              }}
            >
              Rename
            </button>
            <button
              onClick={() => setRenameBtn(false)}
              style={{
                backgroundColor: "#ff4d4d",
                color: "white",
                border: "none",
                padding: "5px 10px",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="d-flex justify-content-between w-100">
            <div className="d-flex align-items-center h-100 w-100">
              <span>{category.name}</span>
            </div>
            <div className="d-flex gap-2">
              <button
                onClick={() => setRenameBtn(true)}
                style={{
                  backgroundColor: "#9e9e9e",
                  color: "white",
                  border: "none",
                  padding: "5px 10px",
                  cursor: "pointer",
                }}
              >
                Rename
              </button>
              <button
                onClick={() => removeCategory(category.id)}
                style={{
                  backgroundColor: "#ff4d4d",
                  color: "white",
                  border: "none",
                  padding: "5px 10px",
                  cursor: "pointer",
                }}
              >
                Remove
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
