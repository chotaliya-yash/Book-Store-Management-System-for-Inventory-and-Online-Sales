import React, { useState } from "react";
// 1. Import the separate dialog component
import DeleteConfirmationDialog from "./DeleteConfirmationDialog";

const BooksTable = ({ books = [], onEdit, onDelete, onDetail }) => {
  // State to manage the Delete Confirmation Dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [bookToDeleteId, setBookToDeleteId] = useState(null);
  const [bookToDeleteName, setBookToDeleteName] = useState("");

  // 1. Function to open the dialog and set the book ID
  const confirmDelete = (bookId) => {
    setBookToDeleteId(bookId);
    setIsDeleteDialogOpen(true);
  };

  // 2. Function to close the dialog (used by the 'Cancel' button)
  const cancelDelete = () => {
    setIsDeleteDialogOpen(false);
    setBookToDeleteId(null);
  };

  // 3. Function to perform the deletion (used by the 'Delete' button)
  const executeDelete = () => {
    if (bookToDeleteId !== null) {
      // Call the onDelete function passed from the parent component
      onDelete(bookToDeleteId);
      cancelDelete(); // Close the dialog after execution
    }
  };

  return (
    <>
      {/* 4. Render the imported Dialog Component and pass state/handlers as props */}
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={cancelDelete}
        onConfirm={executeDelete}
        itemId={bookToDeleteId}
        bookName={bookToDeleteName} // Pass the book name
      />

      {/* Main Table Content */}
      <div className="overflow-x-auto bg-white shadow rounded">
        <table className="w-full table-auto">
          <thead style={{ backgroundColor: "#f3f4f6" }}>
            <tr>
              <th className="text-left p-3 px-2" style={{ width: "1%" }}>
                No.
              </th>
              <th className="text-left p-3" style={{ width: "10%" }}>
                Cover
              </th>
              <th className="text-left p-3" style={{ width: "24%" }}>
                Book Name
              </th>
              <th className="text-left p-3" style={{ width: "20%" }}>
                Author
              </th>

              <th className="text-right p-3" style={{ width: "5%" }}>
                Rank
              </th>
              <th className="text-left p-3" style={{ width: "15%" }}>
                Category
              </th>
              <th className="text-right p-3" style={{ width: "10%" }}>
                Price
              </th>
              <th className="text-left p-3" style={{ width: "10%" }}>
                Discount Price
              </th>
              <th className="text-center p-3" style={{ width: "5%" }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {books.map((book) => (
              <tr key={book.id} className="border-bottom">
                <td className="p-3 x-2">{book.id}</td>
                <td className="p-3 w-24">
                  <div className="bg-gray-100 rounded overflow-hidden flex items-center justify-center">
                    {book.image_path ? (
                      <img
                        src={book.image_path}
                        alt={book.book_name}
                        className="object-cover"
                        style={{ width: "100px", height: "auto" }}
                      />
                    ) : (
                      <span className="text-xs text-gray-500 px-1">
                        No Cover
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-3">{book.book_name}</td>
                <td className="p-3">{book.author_name}</td>
                <td className="p-3 text-right">{book.rank}</td>
                <td className="p-3">{book.category}</td>
                <td className="p-3 text-right">₹{book.price}</td>
                <td className="p-3 text-right">₹{book.discount == null ? 0 : book.discount}</td>
                <td className="p-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onEdit(book.id)}
                      className="px-3 py-1 border rounded text-sm btn btn-primary"
                    >
                      Edit
                    </button>
                    <button
                      // This button calls the function that opens the dialog
                      onClick={() => {
                        confirmDelete(book.id);
                        setBookToDeleteName(book.book_name);
                      }}
                      className="px-3 py-1 border rounded text-sm text-red-600 btn btn-danger"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => onDetail(book.id)}
                      className="px-3 py-1 border rounded text-sm text-red-600 btn btn-success"
                    >
                      Details
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {books.length === 0 && (
              <tr>
                <td colSpan={10} className="p-6 text-center text-gray-500">
                  No books found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default BooksTable;
