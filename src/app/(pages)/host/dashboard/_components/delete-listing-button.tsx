"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HOST_DASHBOARD_COPY } from "@/constants/copy";
import { deleteListingAction } from "../actions";

type Props = {
  listingId: string;
};

const DeleteListingButton = ({ listingId }: Props) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClick = async () => {
    if (isDeleting) {
      return;
    }
    if (!window.confirm(HOST_DASHBOARD_COPY.deleteConfirm)) {
      return;
    }
    setIsDeleting(true);
    setErrorMessage(null);
    const result = await deleteListingAction(listingId);
    if (result?.error) {
      setErrorMessage(result.error);
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <Button
        type="button"
        onClick={handleClick}
        disabled={isDeleting}
        variant="outline"
        aria-label={HOST_DASHBOARD_COPY.deleteCta}
        className="rounded-none border-destructive/60 text-destructive"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
      {errorMessage && (
        <p className="font-body text-xs text-destructive">{errorMessage}</p>
      )}
    </div>
  );
};

export default DeleteListingButton;
