import { Navigate, Route, Routes } from "react-router-dom";

import AdminLayout from "./components/layouts/AdminLayout";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

// Categories
import CategoryIndex from "./pages/Categories/Index";
import CategoryCreate from "./pages/Categories/Create";
import CategoryEdit from "./pages/Categories/Edit";

// Sub Categories
import SubCategoryIndex from "./pages/SubCategories/Index";
import SubCategoryCreate from "./pages/SubCategories/Create";
import SubCategoryEdit from "./pages/SubCategories/Edit";

// Countries
import CountryIndex from "./pages/Countries/Index";
import CountryCreate from "./pages/Countries/Create";
import CountryEdit from "./pages/Countries/Edit";

// States
import StateIndex from "./pages/States/Index";
import StateCreate from "./pages/States/Create";
import StateEdit from "./pages/States/Edit";

// Cities
import CityIndex from "./pages/Cities/Index";
import CityCreate from "./pages/Cities/Create";
import CityEdit from "./pages/Cities/Edit";

// Delivery Zones
import DeliveryZoneIndex from "./pages/DeliveryZones/Index";
import DeliveryZoneCreate from "./pages/DeliveryZones/Create";
import DeliveryZoneEdit from "./pages/DeliveryZones/Edit";

// Services
import ServiceIndex from "./pages/Services/Index";
import ServiceCreate from "./pages/Services/Create";
import ServiceEdit from "./pages/Services/Edit";

// Enquiries
import EnquiryIndex from "./pages/Enquiries/Index";
import EnquiryCreate from "./pages/Enquiries/Create";
import EnquiryEdit from "./pages/Enquiries/Edit";

// Vendors
import VendorIndex from "./pages/Vendors/Index";
import VendorCreate from "./pages/Vendors/Create";
import VendorEdit from "./pages/Vendors/Edit";

// Vendor Addresses
import VendorAddressIndex from "./pages/Vendors/Addresses/Index";
import VendorAddressCreate from "./pages/Vendors/Addresses/Create";
import VendorAddressEdit from "./pages/Vendors/Addresses/Edit";

// Vendor Bank Details
import VendorBankIndex from "./pages/Vendors/BankDetails/Index";
import VendorBankCreate from "./pages/Vendors/BankDetails/Create";
import VendorBankEdit from "./pages/Vendors/BankDetails/Edit";

// Sliders
import SliderIndex from "./pages/Sliders/Index";
import SliderCreate from "./pages/Sliders/Create";
import SliderEdit from "./pages/Sliders/Edit";

// Units
import UnitIndex from "./pages/Units/Index";

// Profile & Password
import Profile from "./pages/Profile/Index";
import ChangePassword from "./pages/Profile/ChangePassword";

// Manage User (Menus, Permissions, Roles, Users)
import MenuIndex from "./pages/Menus/Index";
import MenuCreate from "./pages/Menus/Create";
import MenuEdit from "./pages/Menus/Edit";

import PermissionIndex from "./pages/Permissions/Index";
import PermissionCreate from "./pages/Permissions/Create";
import PermissionEdit from "./pages/Permissions/Edit";

import RoleIndex from "./pages/Roles/Index";
import RoleCreate from "./pages/Roles/Create";
import RoleEdit from "./pages/Roles/Edit";

import UserIndex from "./pages/Users/Index";
import UserCreate from "./pages/Users/Create";
import UserEdit from "./pages/Users/Edit";

// SEO Pages
import SeoPageIndex from "./pages/SeoPages/Index";
import SeoPageCreate from "./pages/SeoPages/Create";
import SeoPageEdit from "./pages/SeoPages/Edit";

// CMS Pages
import PageIndex from "./pages/Pages/Index";
import PageCreate from "./pages/Pages/Create";
import PageEdit from "./pages/Pages/Edit";

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <p className="text-sm text-slate-400">
        Admin Panel
      </p>

      <h1 className="mt-2 text-2xl font-bold text-slate-800">
        {title}
      </h1>

      <p className="mt-2 text-sm text-slate-500">
        This page will be developed next.
      </p>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* ================= LOGIN ================= */}
      <Route
        path="/login"
        element={<Login />}
      />

      {/* ================= DASHBOARD ================= */}
      <Route
        path="/dashboard"
        element={
          <AdminLayout>
            <Dashboard />
          </AdminLayout>
        }
      />

      {/* ================= CATEGORIES ================= */}

      {/* Category Index */}
      <Route
        path="/categories"
        element={
          <AdminLayout>
            <CategoryIndex />
          </AdminLayout>
        }
      />

      {/* Add Category */}
      <Route
        path="/categories/create"
        element={
          <AdminLayout>
            <CategoryCreate />
          </AdminLayout>
        }
      />

      {/* Edit Category */}
      <Route
        path="/categories/:id/edit"
        element={
          <AdminLayout>
            <CategoryEdit />
          </AdminLayout>
        }
      />

      {/* ================= SUB CATEGORIES ================= */}

      {/* SubCategory Index */}
      <Route
        path="/sub-categories"
        element={
          <AdminLayout>
            <SubCategoryIndex />
          </AdminLayout>
        }
      />

      {/* SubCategory Index Alias */}
      <Route
        path="/subcategories"
        element={<Navigate to="/sub-categories" replace />}
      />

      {/* Add SubCategory */}
      <Route
        path="/sub-categories/create"
        element={
          <AdminLayout>
            <SubCategoryCreate />
          </AdminLayout>
        }
      />

      {/* Edit SubCategory */}
      <Route
        path="/sub-categories/:id/edit"
        element={
          <AdminLayout>
            <SubCategoryEdit />
          </AdminLayout>
        }
      />

      {/* ================= COUNTRIES ================= */}

      {/* Country Index */}
      <Route
        path="/countries"
        element={
          <AdminLayout>
            <CountryIndex />
          </AdminLayout>
        }
      />

      {/* Add Country */}
      <Route
        path="/countries/create"
        element={
          <AdminLayout>
            <CountryCreate />
          </AdminLayout>
        }
      />

      {/* Edit Country */}
      <Route
        path="/countries/:id/edit"
        element={
          <AdminLayout>
            <CountryEdit />
          </AdminLayout>
        }
      />

      {/* ================= STATES ================= */}

      {/* State Index */}
      <Route
        path="/states"
        element={
          <AdminLayout>
            <StateIndex />
          </AdminLayout>
        }
      />

      {/* Add State */}
      <Route
        path="/states/create"
        element={
          <AdminLayout>
            <StateCreate />
          </AdminLayout>
        }
      />

      {/* Edit State */}
      <Route
        path="/states/:id/edit"
        element={
          <AdminLayout>
            <StateEdit />
          </AdminLayout>
        }
      />

      {/* ================= CITIES ================= */}

      {/* City Index */}
      <Route
        path="/cities"
        element={
          <AdminLayout>
            <CityIndex />
          </AdminLayout>
        }
      />

      {/* Add City */}
      <Route
        path="/cities/create"
        element={
          <AdminLayout>
            <CityCreate />
          </AdminLayout>
        }
      />

      {/* Edit City */}
      <Route
        path="/cities/:id/edit"
        element={
          <AdminLayout>
            <CityEdit />
          </AdminLayout>
        }
      />

      {/* ================= DELIVERY ZONES ================= */}

      {/* Delivery Zone Index */}
      <Route
        path="/delivery-zones"
        element={
          <AdminLayout>
            <DeliveryZoneIndex />
          </AdminLayout>
        }
      />

      {/* Add Delivery Zone */}
      <Route
        path="/delivery-zones/create"
        element={
          <AdminLayout>
            <DeliveryZoneCreate />
          </AdminLayout>
        }
      />

      {/* Edit Delivery Zone */}
      <Route
        path="/delivery-zones/:id/edit"
        element={
          <AdminLayout>
            <DeliveryZoneEdit />
          </AdminLayout>
        }
      />

      {/* ================= SERVICES ================= */}

      {/* Service Index */}
      <Route
        path="/services"
        element={
          <AdminLayout>
            <ServiceIndex />
          </AdminLayout>
        }
      />

      {/* Add Service */}
      <Route
        path="/services/create"
        element={
          <AdminLayout>
            <ServiceCreate />
          </AdminLayout>
        }
      />

      {/* Edit Service */}
      <Route
        path="/services/:id/edit"
        element={
          <AdminLayout>
            <ServiceEdit />
          </AdminLayout>
        }
      />

      {/* ================= VENDORS ================= */}

      {/* Vendor Index */}
      <Route
        path="/vendors"
        element={
          <AdminLayout>
            <VendorIndex />
          </AdminLayout>
        }
      />

      {/* Add Vendor */}
      <Route
        path="/vendors/create"
        element={
          <AdminLayout>
            <VendorCreate />
          </AdminLayout>
        }
      />

      {/* Edit Vendor */}
      <Route
        path="/vendors/:id/edit"
        element={
          <AdminLayout>
            <VendorEdit />
          </AdminLayout>
        }
      />

      {/* ================= VENDOR ADDRESSES ================= */}

      {/* Vendor Address Index */}
      <Route
        path="/vendor-addresses"
        element={
          <AdminLayout>
            <VendorAddressIndex />
          </AdminLayout>
        }
      />

      {/* Add Vendor Address */}
      <Route
        path="/vendor-addresses/create"
        element={
          <AdminLayout>
            <VendorAddressCreate />
          </AdminLayout>
        }
      />

      {/* Edit Vendor Address */}
      <Route
        path="/vendor-addresses/:id/edit"
        element={
          <AdminLayout>
            <VendorAddressEdit />
          </AdminLayout>
        }
      />

      {/* ================= VENDOR BANK DETAILS ================= */}

      {/* Vendor Bank Index */}
      <Route
        path="/vendor-bank"
        element={
          <AdminLayout>
            <VendorBankIndex />
          </AdminLayout>
        }
      />

      {/* Add Vendor Bank */}
      <Route
        path="/vendor-bank/create"
        element={
          <AdminLayout>
            <VendorBankCreate />
          </AdminLayout>
        }
      />

      {/* Edit Vendor Bank */}
      <Route
        path="/vendor-bank/:id/edit"
        element={
          <AdminLayout>
            <VendorBankEdit />
          </AdminLayout>
        }
      />

      {/* ================= SLIDERS ================= */}

      {/* Slider Index */}
      <Route
        path="/sliders"
        element={
          <AdminLayout>
            <SliderIndex />
          </AdminLayout>
        }
      />

      {/* Add Slider */}
      <Route
        path="/sliders/create"
        element={
          <AdminLayout>
            <SliderCreate />
          </AdminLayout>
        }
      />

      {/* Edit Slider */}
      <Route
        path="/sliders/:id/edit"
        element={
          <AdminLayout>
            <SliderEdit />
          </AdminLayout>
        }
      />

      {/* Backward-compat for /banners */}
      <Route
        path="/banners"
        element={<Navigate to="/sliders" replace />}
      />

      {/* ================= UNITS ================= */}

      {/* Unit Index */}
      <Route
        path="/units"
        element={
          <AdminLayout>
            <UnitIndex />
          </AdminLayout>
        }
      />

      {/* ================= MANAGE USER MODULES ================= */}

      {/* Menus */}
      <Route
        path="/menus"
        element={
          <AdminLayout>
            <MenuIndex />
          </AdminLayout>
        }
      />
      <Route
        path="/menus/create"
        element={
          <AdminLayout>
            <MenuCreate />
          </AdminLayout>
        }
      />
      <Route
        path="/menus/:id/edit"
        element={
          <AdminLayout>
            <MenuEdit />
          </AdminLayout>
        }
      />

      {/* Permissions */}
      <Route
        path="/permissions"
        element={
          <AdminLayout>
            <PermissionIndex />
          </AdminLayout>
        }
      />
      <Route
        path="/permissions/create"
        element={
          <AdminLayout>
            <PermissionCreate />
          </AdminLayout>
        }
      />
      <Route
        path="/permissions/:id/edit"
        element={
          <AdminLayout>
            <PermissionEdit />
          </AdminLayout>
        }
      />

      {/* Roles */}
      <Route
        path="/roles"
        element={
          <AdminLayout>
            <RoleIndex />
          </AdminLayout>
        }
      />
      <Route
        path="/roles/create"
        element={
          <AdminLayout>
            <RoleCreate />
          </AdminLayout>
        }
      />
      <Route
        path="/roles/:id/edit"
        element={
          <AdminLayout>
            <RoleEdit />
          </AdminLayout>
        }
      />

      {/* Users */}
      <Route
        path="/users"
        element={
          <AdminLayout>
            <UserIndex />
          </AdminLayout>
        }
      />
      <Route
        path="/users/create"
        element={
          <AdminLayout>
            <UserCreate />
          </AdminLayout>
        }
      />
      <Route
        path="/users/:id/edit"
        element={
          <AdminLayout>
            <UserEdit />
          </AdminLayout>
        }
      />

      {/* ================= CMS PAGES ================= */}
      <Route
        path="/pages"
        element={
          <AdminLayout>
            <PageIndex />
          </AdminLayout>
        }
      />
      <Route
        path="/pages/create"
        element={
          <AdminLayout>
            <PageCreate />
          </AdminLayout>
        }
      />
      <Route
        path="/pages/:id/edit"
        element={
          <AdminLayout>
            <PageEdit />
          </AdminLayout>
        }
      />

      {/* ================= SEO PAGES ================= */}
      <Route
        path="/seo-pages"
        element={
          <AdminLayout>
            <SeoPageIndex />
          </AdminLayout>
        }
      />
      <Route
        path="/seo-pages/create"
        element={
          <AdminLayout>
            <SeoPageCreate />
          </AdminLayout>
        }
      />
      <Route
        path="/seo-pages/:id/edit"
        element={
          <AdminLayout>
            <SeoPageEdit />
          </AdminLayout>
        }
      />

      {/* ================= ENQUIRIES ================= */}

      {/* Enquiry Index */}
      <Route
        path="/enquiries"
        element={
          <AdminLayout>
            <EnquiryIndex />
          </AdminLayout>
        }
      />

      {/* Add Enquiry */}
      <Route
        path="/enquiries/create"
        element={
          <AdminLayout>
            <EnquiryCreate />
          </AdminLayout>
        }
      />

      {/* Edit Enquiry */}
      <Route
        path="/enquiries/:id/edit"
        element={
          <AdminLayout>
            <EnquiryEdit />
          </AdminLayout>
        }
      />

      <Route
        path="/enquiries/new"
        element={
          <AdminLayout>
            <PlaceholderPage title="New Enquiries" />
          </AdminLayout>
        }
      />

      <Route
        path="/enquiries/assigned"
        element={
          <AdminLayout>
            <PlaceholderPage title="Assigned Enquiries" />
          </AdminLayout>
        }
      />

      {/* ================= SETTINGS ================= */}

      <Route
        path="/settings"
        element={
          <AdminLayout>
            <PlaceholderPage title="General Settings" />
          </AdminLayout>
        }
      />

      <Route
        path="/settings/profile"
        element={
          <AdminLayout>
            <Profile />
          </AdminLayout>
        }
      />

      <Route
        path="/profile"
        element={
          <AdminLayout>
            <Profile />
          </AdminLayout>
        }
      />

      {/* ================= CHANGE PASSWORD ================= */}

      <Route
        path="/change-password"
        element={
          <AdminLayout>
            <ChangePassword />
          </AdminLayout>
        }
      />

      <Route
        path="/settings/password"
        element={
          <AdminLayout>
            <ChangePassword />
          </AdminLayout>
        }
      />

      {/* ================= DEFAULT ================= */}

      <Route
        path="/"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />

      <Route
        path="*"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />
    </Routes>
  );
}