import React from "react";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";

import RootLayout from "./Layout/RootLayout";
import Home from "./components/Home";
import Setting from "./components/Setting";
import NotFound from "./components/NotFound";
import Catelog from "./components/Catelog";
import Aiibook, {
  catelogDataLoader,
  newReleaseDataLoader,
  popularDataLoader,
} from "./components/Aiibook";
import CategoryLayout from "./Layout/CategoryLayout";
import Showbook from "./components/Showbook";
import Showbookcate, { popularCategoryLoader } from "./components/showbookcate";
import Newbookadd from "./components/Newbookadd";
import SaveLayout from "./Layout/SaveLayout";
import Log_in from "./components/Log_in";
import Signin from "./components/Signin";
import Profile from "./components/Profile";
import BookDescription from "./Layout/BookDescription";
import SearchBar from "./Layout/SearchBar";
import BasketLayout from "./Layout/BasketLayout";

// ✅ Import the separate ProtectedRoute
import ProtectedRoute from "./components/ProtectedRoute";
import Order from "./components/Order";
import ViewBillLayout from "./Layout/ViewBillLayout";
import EditProfile from "./Layout/EditProfile";
import BookPage from "./components/bookpage";
import AdminRootlayout from "./Layout/AdminRootlayout";
import AdminDashboard from "./Layout/AdminDashboard";
import ManageBooks from "./Layout/ManageBooks";
import AdminLog_in from "./components/AdminLog_in";
import AdminSignin from "./components/AdminSignin";
// ✅ Import AdminProtectedRoute
import AdminProtectedRoute from "./components/AdminProtectedRoute";
import EditBook from "./components/EditBook";
import ManagerUser from "./Layout/ManagerUser";
import OrderSection from "./Layout/OrderSection";
import ManageStock from "./Layout/ManageStock";
import AdminProfile from "./Layout/AdminProfile";
import AdminReviews from "./Layout/AdminReviews";

const App = () => {
  const router = createBrowserRouter(
    createRoutesFromElements(
      <>
        <Route path="/" element={<RootLayout />}>
          <Route index element={<Home />} />

          {/* Catelog Routes */}
          <Route
            path="catelog"
            element={
              <ProtectedRoute>
                <Catelog />
              </ProtectedRoute>
            }
          >
            <Route index element={<Aiibook />} loader={catelogDataLoader} />
            <Route
              path="aii"
              element={<Aiibook />}
              loader={catelogDataLoader}
            />
            <Route
              path="newrelease"
              element={<Aiibook />}
              loader={newReleaseDataLoader}
            />
            <Route
              path="popular"
              element={<Aiibook />}
              loader={popularDataLoader}
            />
          </Route>

          {/* Category Routes */}
          <Route
            path="category"
            element={
              <ProtectedRoute>
                <CategoryLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={<Showbookcate />}
              loader={popularCategoryLoader}
            />
            <Route
              path=":name"
              element={
                <ProtectedRoute>
                  <Showbook />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Protected Pages */}
          <Route
            path="save"
            element={
              <ProtectedRoute>
                <SaveLayout />
              </ProtectedRoute>
            }
          />
          <Route
            path="basket"
            element={
              <ProtectedRoute>
                <BasketLayout />
              </ProtectedRoute>
            }
          />
          {/* profile */}
          <Route
            path="profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          >
            <Route
              path=":type"
              element={
                <ProtectedRoute>
                  <Order />
                </ProtectedRoute>
              }
            ></Route>
          </Route>

          <Route
            path="editprofile"
            element={
              <ProtectedRoute>
                <EditProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="setting"
            element={
              <ProtectedRoute>
                <Setting />
              </ProtectedRoute>
            }
          />
          

          {/* Public Pages */}
          <Route
            path="bookdescription/:id"
            element={
              <ProtectedRoute>
                <BookDescription />
              </ProtectedRoute>
            }
          />
          <Route
            path="viewbill/:refId"
            element={
              <ProtectedRoute>
                <ViewBillLayout />
              </ProtectedRoute>
            }
          />
          <Route path="login" element={<Log_in />} />
          <Route path="signin" element={<Signin />} />
          <Route
            path="search"
            element={
              <ProtectedRoute>
                <SearchBar />
              </ProtectedRoute>
            }
          />

          {/* 404 Page */}
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin/login" element={<AdminLog_in />} />
        <Route path="/admin/signin" element={<AdminSignin />} />

        <Route
          path="/admin/"
          element={
            <AdminProtectedRoute>
              <AdminRootlayout />
            </AdminProtectedRoute>
          }
        >
          <Route index element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
          <Route path="managerbook" element={<AdminProtectedRoute><ManageBooks /></AdminProtectedRoute>} />
          <Route path="managerusers" element={<AdminProtectedRoute><ManagerUser /></AdminProtectedRoute>} />
          <Route path="ordersection" element={<AdminProtectedRoute><OrderSection /></AdminProtectedRoute>} />
          <Route path="managestock" element={<AdminProtectedRoute><ManageStock /></AdminProtectedRoute>} />
          <Route path="profile" element={<AdminProtectedRoute><AdminProfile /></AdminProtectedRoute>} />
          <Route
            path="newbook"
            element={
              <AdminProtectedRoute>
                <Newbookadd />
              </AdminProtectedRoute>
            }
          />
          <Route path="/admin/reviews" element={<AdminProtectedRoute><AdminReviews /></AdminProtectedRoute>} />
          <Route path="details/:id" element={<BookPage />} />
          <Route path="Edit/:id" element={<EditBook />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </>
    )
  );

  return <RouterProvider router={router} />;
};

export default App;
