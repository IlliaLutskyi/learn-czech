"use client";
import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  return (
    <input
      type="file"
      onChange={(e) => {
        const files = e.target.files;

        if (!files) return;
        if (files.length == 0) return;
        console.log(files.item(0));
        setFile(files.item(0));
      }}
    />
  );
}
