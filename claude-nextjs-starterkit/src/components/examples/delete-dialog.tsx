"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const initialFiles = ["기획서.pdf", "디자인.fig", "회의록.md"];

export function DeleteDialog() {
  const [files, setFiles] = useState(initialFiles);
  const [target, setTarget] = useState(initialFiles[0]);
  const [open, setOpen] = useState(false);
  const deletedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  function handleDelete() {
    deletedRef.current = true;
    setFiles((current) => current.filter((file) => file !== target));
    setOpen(false);
  }

  function handleReset() {
    setFiles(initialFiles);
    containerRef.current?.focus();
  }

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      role="group"
      aria-label="파일 목록"
      className="max-w-sm rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {/* 다이얼로그는 aria-live가 없는 바깥 요소를 숨기므로 명시해야 변경을 알립니다. */}
      <p
        role="status"
        aria-live="polite"
        className="text-sm text-muted-foreground"
      >
        {files.length > 0 ? `파일 ${files.length}개` : "파일이 없습니다."}
      </p>
      <Dialog open={open} onOpenChange={setOpen}>
        <ul className="mt-2 divide-y">
          {files.map((file) => (
            <li
              key={file}
              className="flex items-center justify-between py-2 text-sm"
            >
              {file}
              <Button
                variant="destructive"
                size="sm"
                aria-label={`${file} 삭제`}
                aria-haspopup="dialog"
                id={`delete-${file}`}
                onClick={() => {
                  deletedRef.current = false;
                  setTarget(file);
                  setOpen(true);
                }}
              >
                삭제
              </Button>
            </li>
          ))}
        </ul>
        <DialogContent
          showCloseButton={false}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            // 삭제하면 열었던 버튼이 사라지므로 목록 영역으로 포커스를 옮깁니다.
            const next = deletedRef.current
              ? containerRef.current
              : document.getElementById(`delete-${target}`);
            next?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>파일을 삭제할까요?</DialogTitle>
            <DialogDescription>
              {target} 파일이 목록에서 삭제됩니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">취소</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDelete}>
              삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {files.length < initialFiles.length && (
        <Button variant="outline" className="mt-4" onClick={handleReset}>
          되돌리기
        </Button>
      )}
    </div>
  );
}
