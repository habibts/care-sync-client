"use client";

import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

/** While an admin reads the application. The doctor can still open the form (`children`) and change it. */
export function PendingApplication({ children }: { children: React.ReactNode }) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="grid gap-6">
      <EmptyState
        title="We're checking your application"
        description="An admin is checking your medical license. Your dashboard opens once it's approved."
      >
        <Button variant="outline" aria-expanded={isEditing} onClick={() => setIsEditing(!isEditing)}>
          {isEditing ? "Close the form" : "Change application"}
        </Button>
      </EmptyState>
      {isEditing && children}
    </div>
  );
}
