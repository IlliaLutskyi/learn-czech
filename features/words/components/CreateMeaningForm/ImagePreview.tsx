import { useEffect, useMemo } from "react";

const ImagePreview = ({ file }: { file: File }) => {
  const previewUrl = useMemo(() => {
    if (typeof URL.createObjectURL !== "function") {
      return undefined;
    }

    try {
      return URL.createObjectURL(file);
    } catch {
      return undefined;
    }
  }, [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <div className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- blob preview URLs are local and unoptimized */}
      <img
        src={previewUrl}
        alt="Meaning image preview"
        className="size-16 border border-border object-cover"
      />
      <span className="text-xs text-muted-foreground">{file.name}</span>
    </div>
  );
};

export default ImagePreview;
