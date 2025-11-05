"use client";

import { useAuth } from "@/hooks/use-auth";
import React from "react";

function DashboardPage() {
  const { user, token } = useAuth();

  console.log(user);
  return (
    <div>
      <h1>Dashboard</h1>
      <p>
        Welcome {user?.firstName} {user?.lastName}
        user token: {token}
      </p>
    </div>
  );
}

export default DashboardPage;
