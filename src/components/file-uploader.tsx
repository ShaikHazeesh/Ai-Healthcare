'use client';

import { Upload } from 'lucide-react';

export function FileUploader({
  onFileSelect,
  acceptedTypes,
  description,
  id = 'dropzone-file',
}: {
  onFileSelect: (file: File) => void;
  acceptedTypes: string;
  description: string;
  id?: string;
}) {
  return (
    <div className="flex items-center justify-center w-full">
      <label
        htmlFor={id}
        className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80"
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
          <p className="mb-2 text-sm text-muted-foreground">
            <span className="font-semibold">Click to upload</span> or drag and
            drop
          </p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        <input
          id={id}
          type="file"
          className="hidden"
          accept={acceptedTypes}
          onChange={(e) => e.target.files && onFileSelect(e.target.files[0])}
        />
      </label>
    </div>
  );
}
