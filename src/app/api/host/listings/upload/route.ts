import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { uploadMultipleListingImages } from "@/lib/supabase/storage";
import { validateImageFiles } from "@/lib/validation/image";
import { ERROR_MESSAGES } from "@/constants/copy";

const FILES_FORM_KEY = "files";

export const POST = async (request: Request): Promise<NextResponse> => {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: ERROR_MESSAGES.requiresAuth },
      { status: 401 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: ERROR_MESSAGES.invalidInput },
      { status: 400 },
    );
  }

  const files = formData
    .getAll(FILES_FORM_KEY)
    .filter((value): value is File => value instanceof File);

  if (files.length === 0) {
    return NextResponse.json(
      { error: ERROR_MESSAGES.invalidInput },
      { status: 400 },
    );
  }

  const validationError = await validateImageFiles(files);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  try {
    const urls = await uploadMultipleListingImages(files, user.id);
    return NextResponse.json({ urls });
  } catch (error) {
    console.error("upload route failed:", error);
    return NextResponse.json(
      { error: ERROR_MESSAGES.uploadImageFailed },
      { status: 500 },
    );
  }
};
