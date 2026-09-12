import React from "react";
import { Link } from "react-router-dom";

export default function RedirectPageBox () {
    return (
        <div className="container w-100 text-center" >
            <Link to="/admin/productslist">
                Go To Product List Page
            </Link>
        </div>
    )
};

